/* Background Jingle Bells, made by the browser itself (no audio file needed). */
(() => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;

  const NOTE = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
  const BEAT = 0.28; // seconds, raise to slow the tune down
  const VOLUME = 0.2; // 0 is silent, 1 is loudest
  // note + length in beats
  const TUNE = ("E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 " +
    "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 " +
    "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 " +
    "F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4")
    .split(" ").map((n) => [NOTE[n[0]], Number(n.slice(1))]);

  let ctx, gain, timer, wanted = true;

  const button = document.createElement("button");
  button.className = "music";
  document.body.append(button);
  const label = () => {
    button.textContent = wanted ? "🔔" : "🔕";
    button.setAttribute("aria-label", wanted ? "Turn music off" : "Turn music on");
  };

  function loop() {
    let time = ctx.currentTime + 0.1;
    TUNE.forEach(([freq, beats]) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      env.gain.setValueAtTime(0.001, time);
      env.gain.exponentialRampToValueAtTime(1, time + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, time + beats * BEAT);
      osc.connect(env).connect(gain);
      osc.start(time);
      osc.stop(time + beats * BEAT);
      time += beats * BEAT;
    });
    // suspending the context freezes its clock, so check the clock instead of trusting one timeout
    const next = () => {
      if (ctx.currentTime >= time) loop();
      else timer = setTimeout(next, 250);
    };
    next();
  }

  // Play only when wanted, the tab is visible and no recording is playing
  function update() {
    if (!ctx) return;
    const recording = [...document.querySelectorAll("audio")].some((a) => !a.paused);
    if (wanted && !recording && !document.hidden) ctx.resume();
    else ctx.suspend();
  }

  // Browsers only allow sound after she taps something
  function start() {
    if (!ctx) {
      ctx = new Ctx();
      gain = ctx.createGain();
      gain.gain.value = VOLUME;
      gain.connect(ctx.destination);
      loop();
    }
    update();
  }

  button.onclick = (e) => {
    e.stopPropagation();
    wanted = ctx ? !wanted : true;
    label();
    start();
  };
  document.addEventListener("click", (e) => { if (wanted && e.target !== button) start(); }, true);
  ["play", "pause", "ended"].forEach((type) => document.addEventListener(type, update, true));
  document.addEventListener("visibilitychange", update);
  label();
})();

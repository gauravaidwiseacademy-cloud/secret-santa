const $ = (id) => document.getElementById(id);
const KEY = "secret-santa-opened";
let opened = load();
let cleanup = () => {};

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch { /* private mode: progress just isn't kept */ }
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
const shuffle = (list) => list
  .map((v) => [Math.random(), v])
  .sort((a, b) => a[0] - b[0])
  .map((pair) => pair[1]);

/* ---------- home ---------- */
function renderHome() {
  $("greeting").textContent = `Merry Christmas, ${CONFIG.herName}`;
  $("gifts").replaceChildren(...CONFIG.years.map((item, i) => {
    const done = opened.includes(item.year);
    const locked = !done && i > 0 && !opened.includes(CONFIG.years[i - 1].year);
    const button = el("button", done ? "gift opened" : "gift");
    button.append(el("span", "", done ? "💝" : locked ? "🔒" : "🎁"), el("b", "", item.year),
      el("small", "", locked ? "Wrapped" : item.title));
    button.disabled = locked;
    button.onclick = () => openGift(item);
    return button;
  }));
  const count = CONFIG.years.filter((y) => opened.includes(y.year)).length;
  $("progress").textContent = `${count} of ${CONFIG.years.length} gifts opened`;
  $("final").hidden = count < CONFIG.years.length;
  $("letter").textContent = CONFIG.finalLetter;
  $("signature").textContent = `— ${CONFIG.yourName}`;
}

/* ---------- one gift ---------- */
function openGift(item) {
  $("final-audio").pause();
  cleanup();
  cleanup = () => {};
  $("m-title").textContent = `${item.year} · ${item.title}`;
  $("m-santa").textContent = `🎅 ${item.santa}`;
  $("m-message").textContent = item.message;
  $("m-reward").hidden = true;

  loadAlbum(item.year);
  $("m-line").textContent = item.photoLine || "";
  $("m-polaroid").hidden = !item.noPhoto;
  $("m-caption").textContent = item.noPhoto || "";

  const audio = $("m-audio");
  audio.hidden = true;
  audio.onloadedmetadata = () => { audio.hidden = false; };
  audio.src = `audio/${item.year}.mp3`;

  const box = $("m-game");
  box.replaceChildren();
  $("modal").hidden = false;

  const win = () => {
    if (!opened.includes(item.year)) { opened.push(item.year); save(); }
    $("m-reward").hidden = false;
    renderHome();
    $("m-reward").scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  games[item.game.type](box, item.game, win);
}

function closeGift() {
  cleanup();
  cleanup = () => {};
  $("m-audio").pause();
  $("modal").hidden = true;
}

/* ---------- photos: photos/<year>/1.jpg, 2.jpg, ... ---------- */
let photos = [], shown = 0, album = 0;

// A static site can't list a folder, so try 1.jpg, 2.jpg... until one is missing.
function loadAlbum(year) {
  const current = ++album;
  photos = [];
  shown = 0;
  $("m-album").hidden = true;
  const probe = (n) => {
    const image = new Image();
    image.onload = () => {
      if (current !== album) return; // another gift was opened meanwhile
      photos.push(image.src);
      showPhoto(shown);
      probe(n + 1);
    };
    image.src = `photos/${year}/${n}.jpg`;
  };
  probe(1);
}

function showPhoto(index) {
  shown = (index + photos.length) % photos.length;
  $("m-photo").src = photos[shown];
  $("m-count").textContent = `${shown + 1} / ${photos.length}`;
  $("m-nav").hidden = photos.length < 2;
  $("m-album").hidden = false;
  $("m-polaroid").hidden = true;
}

/* ---------- games ---------- */
const games = {
  scratch(box, game, win) {
    const area = el("div", "scratch", game.secret);
    const canvas = el("canvas");
    area.append(canvas);
    box.append(el("p", "", "Scratch the card with your finger"), area);

    canvas.width = area.clientWidth;
    canvas.height = area.clientHeight;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#9aa0a8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "destination-out";

    // the card counts as scratched once about half of these cells have been touched
    const cells = new Set();
    let down = false, finished = false;
    const scratch = (e) => {
      if (!down || finished) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      cells.add(`${Math.floor(x / r.width * 8)},${Math.floor(y / r.height * 4)}`);
      if (cells.size >= 16) { finished = true; canvas.remove(); win(); }
    };
    canvas.onpointerdown = (e) => { down = true; canvas.setPointerCapture(e.pointerId); scratch(e); };
    canvas.onpointermove = scratch;
    canvas.onpointerup = canvas.onpointercancel = () => { down = false; };
  },

  quiz(box, game, win) {
    let index = 0;
    const show = () => {
      const { q, options, answer } = game.questions[index];
      const list = el("div", "options");
      const note = el("p", "", "");
      options.forEach((option, i) => {
        const button = el("button", "btn", option);
        button.onclick = () => {
          if (i !== answer) {
            button.classList.add("wrong");
            note.textContent = "Santa raises an eyebrow. Try again!";
            return;
          }
          button.classList.add("right");
          list.querySelectorAll("button").forEach((b) => { b.disabled = true; });
          index++;
          if (index === game.questions.length) { note.textContent = "All correct! 🎉"; win(); return; }
          const next = el("button", "btn", "Next ➜");
          next.onclick = show;
          box.append(next);
        };
        list.append(button);
      });
      box.replaceChildren(el("p", "", q), list, note);
    };
    show();
  },

  match(box, game, win) {
    const grid = el("div", "grid");
    let first = null, busy = false, pairs = 0, timer;
    shuffle([...game.icons, ...game.icons]).forEach((icon) => {
      const tile = el("button", "tile");
      tile.setAttribute("aria-label", "Hidden tile");
      tile.onclick = () => {
        if (busy || tile.classList.contains("up")) return;
        tile.textContent = icon;
        tile.classList.add("up");
        tile.setAttribute("aria-label", icon);
        if (!first) { first = tile; return; }
        const other = first;
        first = null;
        if (other.textContent === icon) {
          if (++pairs === game.icons.length) win();
          return;
        }
        busy = true;
        timer = setTimeout(() => {
          [tile, other].forEach((t) => {
            t.textContent = "";
            t.classList.remove("up");
            t.setAttribute("aria-label", "Hidden tile");
          });
          busy = false;
        }, 700);
      };
      grid.append(tile);
    });
    cleanup = () => clearTimeout(timer);
    box.append(el("p", "", "Find all the pairs"), grid);
  },

  unscramble(box, game, win) {
    const word = game.word.toUpperCase();
    const slots = el("p", "slots");
    const letters = el("div");
    let typed = "";
    const draw = () => { slots.textContent = typed + "_".repeat(word.length - typed.length); };
    const deal = () => {
      typed = "";
      draw();
      letters.replaceChildren(...shuffle([...word]).map((letter) => {
        const button = el("button", "btn", letter);
        button.onclick = () => {
          typed += letter;
          button.disabled = true;
          button.classList.add("wrong");
          draw();
          if (typed === word) win();
          else if (typed.length === word.length) setTimeout(deal, 700);
        };
        return button;
      }));
    };
    const clear = el("button", "link", "Start over");
    clear.style.color = "#a3202f";
    clear.onclick = () => { if (typed !== word) deal(); };
    box.append(el("p", "", `Hint: ${game.hint}`), slots, letters, clear);
    deal();
  },

  catch(box, game, win) {
    let score = 0, timer;
    const prompt = game.label || "Tap the hearts";
    const label = el("p", "", `${prompt}: 0 / ${game.target}`);
    const field = el("div", "field");
    const start = el("button", "btn", "Start");
    const drop = () => {
      const heart = el("button", "heart", game.icon || "❤️");
      heart.style.left = `${Math.random() * 85}%`;
      heart.onpointerdown = () => {
        heart.remove();
        label.textContent = `${prompt}: ${++score} / ${game.target}`;
        if (score === game.target) { clearInterval(timer); field.replaceChildren(); win(); }
      };
      heart.onanimationend = () => heart.remove();
      field.append(heart);
    };
    start.onclick = () => { start.remove(); drop(); timer = setInterval(drop, 650); };
    cleanup = () => clearInterval(timer);
    box.append(label, field, start);
  },

  jar(box, game, win) {
    let index = 0;
    const note = el("p", "", "");
    const jar = el("button", "btn", "🫙 Pull out a reason");
    jar.onclick = () => {
      note.textContent = `${index + 1}. ${game.reasons[index]}`;
      if (++index === game.reasons.length) { jar.remove(); win(); }
    };
    box.append(note, jar);
  },

  stars(box, game, win) {
    let lit = 0;
    box.append(...game.words.map((word) => {
      const button = el("button", "btn", "⭐");
      button.onclick = () => {
        button.textContent = `🌟 ${word}`;
        button.disabled = true;
        if (++lit === game.words.length) win();
      };
      return button;
    }));
  },

  pick(box, game, win) {
    let packed = 0;
    const note = el("p", "", `Packed: 0 / ${game.good.length}`);
    const items = el("div");
    items.append(...shuffle([...game.good, ...game.bad]).map((name) => {
      const button = el("button", "btn", name);
      button.onclick = () => {
        if (!game.good.includes(name)) {
          button.classList.add("wrong");
          button.disabled = true;
          note.textContent = "Bubu's eyes say NO. Try something else!";
          return;
        }
        button.classList.add("right");
        button.disabled = true;
        note.textContent = `Packed: ${++packed} / ${game.good.length}`;
        if (packed === game.good.length) {
          items.querySelectorAll("button").forEach((b) => { b.disabled = true; });
          win();
        }
      };
      return button;
    }));
    box.append(note, items);
  },

  breathe(box, game, win) {
    const circle = el("div", "breath", "🧘");
    const note = el("p", "", "");
    const start = el("button", "btn", "Sit with me");
    let step = 0, timer;
    const next = () => {
      if (step === game.breaths * 2) {
        box.replaceChildren();
        games.ask(box, game, win);
        return;
      }
      const inhale = step % 2 === 0;
      note.textContent = inhale ? "Breathe in..." : "Breathe out...";
      circle.classList.toggle("in", inhale);
      step++;
      timer = setTimeout(next, 3500);
    };
    start.onclick = () => { start.remove(); next(); };
    cleanup = () => clearTimeout(timer);
    box.append(circle, note, start);
  },

  ask(box, game, win) {
    const yes = el("button", "btn", game.yes);
    const no = el("button", "btn", game.no);
    let size = 1;
    const dodge = () => {
      size += 0.15;
      yes.style.fontSize = `${Math.min(size, 2.2)}rem`;
      no.style.transform = `translate(${Math.random() * 160 - 80}px, ${Math.random() * 80 - 20}px)`;
    };
    no.onpointerenter = dodge;
    no.onclick = dodge;
    yes.onclick = () => {
      no.remove();
      yes.disabled = true;
      yes.classList.add("right");
      win();
    };
    box.append(el("p", "", game.question), yes, no);
  }
};

/* ---------- start ---------- */
$("m-prev").onclick = () => showPhoto(shown - 1);
$("m-next").onclick = () => showPhoto(shown + 1);
$("song-title").textContent = CONFIG.songTitle;
$("final-audio").onloadedmetadata = () => { $("final-audio").hidden = $("song-title").hidden = false; };
$("final-audio").src = "audio/final.m4a";
$("close").onclick = closeGift;
$("m-done").onclick = closeGift;
$("modal").onclick = (e) => { if (e.target === $("modal")) closeGift(); };
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeGift(); });
$("reset").onclick = () => {
  if (!confirm("Wrap all the gifts again?")) return;
  $("final-audio").pause();
  opened = [];
  save();
  renderHome();
};

for (let i = 0; i < 40; i++) {
  const flake = el("span", "flake", "❄");
  flake.style.left = `${Math.random() * 100}vw`;
  flake.style.fontSize = `${8 + Math.random() * 14}px`;
  flake.style.animationDuration = `${7 + Math.random() * 10}s`;
  flake.style.animationDelay = `-${Math.random() * 15}s`;
  $("snow").append(flake);
}

renderHome();

/*  THIS IS THE FILE TO EDIT FOR WORDS AND GAMES.
    Keep the quotes and commas as they are.

    Photos: photos/2018/, photos/2019/ ... named 1.jpg, 2.jpg, 3.jpg with no gaps.
    Final recording: audio/final.m4a plays from the last letter.
    Optional clip per year: audio/2018.mp3, audio/2019.mp3 ...
*/
const CONFIG = {
  herName: "Bubu",
  yourName: "Your Secret Santa",

  years: [
    {
      year: 2018,
      title: "Just getting to know you",
      santa: "Santa opened his oldest file. Two people, a lot of after-office talks, and no idea what was coming.",
      message: "दो दिल मिल रहे हैं, मगर चुपके चुपके ❤️",
      noPhoto: "2018: the photos hadn't started yet. The story had.",
      game: { type: "scratch", secret: "It all started with a \"kash\" and one more talk after office hours. And the rest is the SAGA ❤️" }
    },
    {
      year: 2019,
      title: "Where we really began",
      santa: "January 2019. Santa's alarm went off: hugs are in short supply. Collect them all!",
      message: "That's when you stopped being someone I liked talking to and became my Bubu. Cutest, sweetest, kindest, most huggable and kissable.",
      photoLine: "Fell in love before I touched your skin 💌",
      game: { type: "catch", target: 10, icon: "🤗", label: "Tap the hugs" }
    },
    {
      year: 2020,
      title: "Far, but not gone",
      santa: "Even Santa had to stay home. Match the things we were missing.",
      message: "The world shut its doors, and I learnt how much I could miss one person.",
      photoLine: "बात अगर सुकून की करूँ,\nतो उसका दिख जाना ही काफ़ी है।",
      game: { type: "match", icons: ["☕", "🤗", "📞", "🍕", "🎬", "🚶"] }
    },
    {
      year: 2021,
      title: "Screens in between",
      santa: "A secret word is hiding in Santa's sack.",
      message: "Masks on, screens in between, and you were still the best part of my day.",
      game: { type: "unscramble", word: "VIDEOCALL", hint: "How I got to see your face" }
    },
    {
      year: 2022,
      title: "Partner in food",
      santa: "Santa is packing Bubu's nashta box. Pick only what deserves to go in!",
      message: "काय झाडी, काय डोंगार, काय हाटेल... ओक्के मधे आहे सगळं!",
      game: {
        type: "pick",
        // good = belongs in the box, bad = does not
        good: ["☕ Chai", "🍚 Poha", "🍛 Biryani", "🍪 Little Hearts", "🥟 Dumplings", "🍫 Hot chocolate"],
        bad: ["🥒 Karela juice", "🥣 Plain boiled lauki", "🧊 Cold, leftover chai"]
      }
    },
    {
      year: 2023,
      title: "Those eyes",
      santa: "Santa can't understand a word. Bubu is only using her eyes. Translate, please!",
      message: "You don't need to say a word. Your eyes say it all, drama included.",
      photoLine: "My \"आँखों में तेरी अजब सी, अजब सी अदाएँ हैं,\nदिल को बना दे जो पतंग, वो हवाएँ हैं\" girl",
      game: {
        type: "quiz",
        // "answer" is the position of the right option: 0 = first, 1 = second, 2 = third
        questions: [
          { q: "🙄", options: ["Wow, so interesting", "Seriously? You did that again?", "I'm sleepy"], answer: 1 },
          { q: "🥺", options: ["I want something, and you already know you'll say yes", "I'm angry", "I'm bored"], answer: 0 },
          { q: "🤩", options: ["Traffic!", "Monday again", "Dumplings have arrived"], answer: 2 }
        ]
      }
    },
    {
      year: 2024,
      title: "Snow baby",
      santa: "Bubu has been waiting so long for snow. Catch the snowflakes for her!",
      message: "What a roller coaster year! 🎢\n'Ye Dooriyan' playing on loop in my head...\nand there you were, achieving it all.\nYou made us all so proud.\nMy Bubu, our proud snow baby ❄️",
      photoLine: "मेरे दिल से कोई तुम्हें निकाल सके,\nइतना हक़ तो मैंने खुद को भी नहीं दिया..!!",
      game: { type: "catch", target: 12, icon: "❄️", label: "Catch the snow" }
    },
    {
      year: 2025,
      title: "Born leader",
      santa: "The North Pole newspaper printed a story about you. Tap to light up each star.",
      message: "Smartest in the room, yet so innocent sometimes. People learn from you. I do, every day.\n\nSPA-rk of the year ✨\nBubu walked in as a human and came out as a marshmallow. She liked it sooo much... and we were like ❤️",
      game: { type: "stars", words: ["Born leader", "Smart", "Innocent", "Curious kid", "Strong", "Multi-talented", "God's own", "Foodie", "Sundar", "Gondas bal majha", "Pilludi", "Softbaaby"] }
    },
    {
      year: 2026,
      title: "My favourite part of the day",
      santa: "The last box. No running and no jogging. Just sit with me and breathe.",
      message: "I may not meditate properly. I'm just happy sitting next to you.",
      photoLine: "हासिल है, मगर\nआज भी ख्वाब सा लगता है।",
      game: { type: "breathe", breaths: 3, question: "I want to be your Santa for your whole life, and keep that happy smile and laughter of yours intact. You are precious. I want to keep giving you santa-stic surprises, and give you everything you deserve, and more...\n\nWill you let me be your Secret Santa for life?", yes: "Yes ❤️", no: "No" }
    }
  ],

  // Shown above your recording, under the final letter
  songTitle: "And a song I dedicate to you. These lyrics feel so true, so close to my heart 🎤",

  // Shown after all the gifts are opened
  finalLetter: "It's been a long journey.\n\nAs your Santa, I wish you, and grant you, everything you wish for. I would trade anything to bring you that smile.\n\nYou may not know it, but if you saw yourself through your Secret Santa's eyes, you'd know how precious you are. The fluffiest, cutest Bubu mera.\n\nA very Merry Christmas to you.\nYou are the secret superstar to my Secret Santa 🌟"
};

/* ============================================================
   RACKETHEADS KOCHI — SITE CONTENT
   Edit the text in this file to update the website.
   Anything marked  EDIT ME  is placeholder text to replace.
   ============================================================ */

window.SITE = {
  // ---------- FEEDBACK ----------
  // After a session, set open: true to show a "Share your feedback" button
  // that goes to the live feedback survey.
  feedback: {
    open: false,
    formUrl: "/feedback/form",
  },

  // ---------- BOOKING ----------
  // When a new session opens, set open: true. The Book Now page then shows a
  // "Register for a session" button that goes to the live registration & payment page.
  booking: {
    open: false,
    registerUrl: "/register",
  },

  links: {
    book: "/book",
    whatsappGroup: "https://chat.whatsapp.com/FboiKzrHqxU2E07rWwstnz",
    instagram: "https://www.instagram.com/racketheadskochi__/",
    email: "racketheadskochi@gmail.com",
    phones: ["+91 90374 98391", "+91 97454 77798"],
    feedback: "/feedback",
    terms: "/terms",
    privacy: "/privacy",
    refunds: "/refunds",
  },

  // ---------- ABOUT US ----------
  about: {
    // EDIT ME: tell your real story — who started it, when, why.
    paragraphs: [
      "RacketHeads Kochi started with a simple idea: weekends are better with a racket in hand. What began as a few friends booking a court together has grown into a community of players from every corner of Kochi.",
      "Beginners rally next to seasoned smashers. Strangers become doubles partners, and doubles partners become friends. We bring the courts, the shuttles and the matchmaking — you bring the energy.",
    ],
    founders: "EDIT ME — founders' names",
    since: "EDIT ME — year",
  },

  // ---------- STATS (only real numbers please) ----------
  stats: [
    { value: 526, suffix: "+", label: "Instagram family" },
    { value: 3, suffix: " hrs", label: "Max court time / session" },
    { value: 6, suffix: "", label: "Phases every session" },
    { value: 100, suffix: "%", label: "Weekend energy" },
  ],

  // ---------- WHAT WE'VE DONE (timeline) ----------
  // EDIT ME: replace with your real events, newest first.
  journey: [
    { title: "Warm up together", text: "We start as a group: light jogging, stretches and a few easy rallies to shake off the week and loosen up." },
    { title: "Game sessions", text: "Doubles and friendly matches across the courts. Everyone gets to play, improve their game and meet someone new." },
    { title: "Refreshments & catch-up", text: "Refreshments and a breather between games. This is where strangers become friends and plans for next weekend are made." },
    { title: "Cool down", text: "Easy stretches to unwind and recover after the final game." },
  ],

  // ---------- A SESSION, STEP BY STEP ----------
  session: [
    { title: "Arrive & Check-in", text: "Show your digital ticket QR at the desk and get your court allocation." },
    { title: "Warm-up", text: "A guided warm-up to loosen up and get ready to play." },
    { title: "Game sessions", text: "Doubles and open play across the courts. The format can change each week depending on the group and whoever is running the session." },
    { title: "Cool down", text: "Easy stretches to finish the session." },
  ],

  inclusions: [
    "2 to 3 hrs court time",
    "Tournament shuttles included",
    "Opponent matchmaking by skill",
    "Access to the WhatsApp community",
    "High-res match photos & highlights",
  ],

  // ---------- GALLERY ----------
  // Put files in the photos/ and videos/ folders, then list them here.
  // type: "photo" or "video".  For videos, "poster" is an optional cover image.
  // While this list is empty, placeholder tiles are shown.
  // ratio = height ÷ width (e.g. 1.78 for an upright phone video, 0.56 for a landscape one).
  // If you leave it out, the page measures the file itself.
  gallery: [
    // Captions are placeholders — change them to anything you like.
    { type: "photo", src: "/gallery/photos/photo-04.jpg", thumb: "/gallery/thumbs/photo-04.jpg", ratio: 1.0, caption: "Full house" },
    { type: "video", src: "/gallery/videos/reel-02.mp4", poster: "/gallery/posters/reel-02.jpg", ratio: 1.7778, caption: "Rally time" },
    { type: "photo", src: "/gallery/photos/photo-01.jpg", thumb: "/gallery/thumbs/photo-01.jpg", ratio: 0.6665, caption: "Weekend squad" },
    { type: "photo", src: "/gallery/photos/photo-05.jpg", thumb: "/gallery/thumbs/photo-05.jpg", ratio: 0.5625, caption: "The whole crew" },
    { type: "video", src: "/gallery/videos/reel-01.mp4", poster: "/gallery/posters/reel-01.jpg", ratio: 1.7778, caption: "Net play" },
    { type: "photo", src: "/gallery/photos/photo-02.jpg", thumb: "/gallery/thumbs/photo-02.jpg", ratio: 0.6685, caption: "Team RacketHeads" },
    { type: "video", src: "/gallery/videos/reel-04.mp4", poster: "/gallery/posters/reel-04.jpg", ratio: 1.7778, caption: "Point won" },
    { type: "photo", src: "/gallery/photos/photo-03.jpg", thumb: "/gallery/thumbs/photo-03.jpg", ratio: 0.75, caption: "Game face on" },
    { type: "video", src: "/gallery/videos/reel-03.mp4", poster: "/gallery/posters/reel-03.jpg", ratio: 1.7778, caption: "Quick exchange" },
    { type: "photo", src: "/gallery/photos/photo-06.jpg", thumb: "/gallery/thumbs/photo-06.jpg", ratio: 0.75, caption: "Squad on court" },
    { type: "video", src: "/gallery/videos/reel-05.mp4", poster: "/gallery/posters/reel-05.jpg", ratio: 1.7778, caption: "Smash rally" },
    { type: "photo", src: "/gallery/photos/photo-07.jpg", thumb: "/gallery/thumbs/photo-07.jpg", ratio: 0.75, caption: "Badminton action" },
    { type: "video", src: "/gallery/videos/reel-06.mp4", poster: "/gallery/posters/reel-06.jpg", ratio: 1.7778, caption: "Court highlights" },
  ],
};

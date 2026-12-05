/*
  BLACKHORRORFILMS — film list
  ---------------------------------------------
  To add a new film, copy one block below and change:
    id        -> the part after youtu.be/ (or after watch?v=) in the YouTube link
    title     -> the film's name
    kind      -> a short label shown under the title
    released  -> upload date, YYYY-MM-DD (newest film becomes the featured one)
    runtime   -> length shown on the card
    tagline   -> one creepy line
    synopsis  -> a short description
    tags      -> a few labels
*/
window.FILMS = [
  {
    id: "i6VT6vVqQ1Q",
    title: "The Backrooms",
    kind: "Live Action Short Film",
    released: "2026-04-15",
    runtime: "8:27",
    tagline: "Slip through reality in the wrong place, and you never slip back.",
    synopsis:
      "Endless yellow halls. The hum of fluorescent lights. Something else is in here with you. " +
      "Our first film with a green‑screen creature, and the first of several new projects on the way.",
    tags: ["Short Film", "Creature", "Liminal"]
  },
  {
    id: "naP67B8sMWg",
    title: "Slender",
    kind: "Horror Movie",
    released: "2025-11-18",
    runtime: "8:33",
    tagline: "He gets in your head like a virus.",
    synopsis:
      "Like a computer virus that infects your hard drive, but instead of your hard drive, it's your brain. " +
      "Once you've seen him, you can't stop seeing him.",
    tags: ["Short Film", "Slender Man", "Psychological"]
  }
];

window.CHANNEL = {
  name: "BlackHorrorFilms",
  url: "https://www.youtube.com/@BlackHorrorFilms",
  subscribeUrl: "https://www.youtube.com/@BlackHorrorFilms?sub_confirmation=1"
};

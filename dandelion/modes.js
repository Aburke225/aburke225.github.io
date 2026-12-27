"use strict";
/* The three levels. Each has its own dandelion every day. Easy blows through the meadow's four seasons, medium through five terrains and hard through six countries,
   and every stop adds a clue. On each of them, a seed that holds on all the way is worth 100. */
const Modes = (() => {
  const LIST = [
    { id: "easy", name: "Easy", what: "seasons", stop: "season", stops: ["spring", "summer", "fall", "winter"], points: [10, 20, 30, 40] },
    { id: "medium", name: "Medium", what: "terrains", stop: "terrain", stops: ["beach", "forest", "swamp", "desert", "tundra"], points: [10, 15, 20, 25, 30] },
    { id: "hard", name: "Hard", what: "countries", stop: "country", stops: ["uk", "france", "egypt", "china", "japan", "brazil"], points: [5, 10, 15, 20, 20, 30] },
  ];
  /* base: added to a puzzle's number wherever scores are kept together, so easy's #5 and hard's #5 don't mix. tail: the same for what this browser remembers. */
  LIST.forEach((w, i) => { w.base = 1000 * i; w.tail = i ? "-" + w.id : ""; w.rounds = w.stops.length; });
  const EMOJI = { spring: "🌸", summer: "☀️", fall: "🍂", winter: "❄️", beach: "🌴", forest: "🌲", desert: "🌵", swamp: "🐊", tundra: "🏔️", uk: "🇬🇧", france: "🇫🇷", egypt: "🇪🇬", china: "🇨🇳", japan: "🇯🇵", brazil: "🇧🇷" };
  const FIRST = LIST[1], by = id => LIST.find(w => w.id === id) ?? FIRST, KEY = "dandelion-level";       // FIRST: the level the plain address opens on
  let last = null;
  try { last = localStorage.getItem(KEY); } catch {}
  return { LIST, FIRST, by, EMOJI, last: by(last), known: !!last, remember(w) { try { localStorage.setItem(KEY, w.id); } catch {} },
    name: s => (s === "uk" ? "UK" : s[0].toUpperCase() + s.slice(1)) };
})();

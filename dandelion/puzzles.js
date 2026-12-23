"use strict";
/* One dandelion a day. Each has an opening, four clues that arrive one per gust, and the words that belong to it.
   no is what the game says when a new word doesn't fit a clue that is already showing. answer is the word everyone is told at the end; its variations count too. */
const once = make => { let made; return () => (made ??= make()); };
/* The food list is grouped by what is true of each food, so a word blows away at the first clue it fails. */
const foods = tags => ({
  read(typed) { const r = Foods.read(typed); return r && (r.drink ? r : { label: r.label, fate: [...tags, null].findIndex(t => !r.tags.has(t)) }); },
  suggest: Foods.suggest,
});

const PUZZLES = [
  { number: 1, open: "Name a food", answer: "s’mores", unknown: "That’s not on our food list.", drink: "That’s a drink. Name a food.",
    clues: [
      { text: "that’s sweet", no: "That one isn’t sweet." },
      { text: "eaten with your hands", no: "That’s not eaten by hand." },
      { text: "eaten warm", no: "That one isn’t eaten warm." },
      { text: "made with marshmallow", no: "There’s no marshmallow in that." }],
    words: once(() => foods(["sweet", "hands", "warm", "marshmallow"])) },
  { number: 2, open: "Name an animal", answer: "penguin", unknown: "That’s not on our animal list.",
    clues: [
      { text: "that lays eggs", no: "That one doesn’t lay eggs." },
      { text: "has feathers", no: "That one doesn’t have feathers." },
      { text: "can’t fly", no: "That one can fly." },
      { text: "dives for fish", no: "That one doesn’t dive for fish." }],
    words: once(() => Words.sorted(ANIMALS, { never: "hot dog, corn dog, chili dog, gummy bear, teddy bear, care bear, gummy worm, stuffed animal, chocolate bunny, rubber duck, rubber ducky, computer mouse, piggy bank, chicken nugget, fried chicken, egg, card shark, loan shark, pool shark, computer bug, ford mustang" })) },
  { number: 3, open: "Name a job", answer: "firefighter", unknown: "That’s not on our job list.",
    clues: [
      { text: "that needs a uniform", no: "That one doesn’t need a uniform." },
      { text: "saves lives", no: "That job isn’t about saving lives." },
      { text: "uses a siren", no: "That job doesn’t use a siren." },
      { text: "carries a hose", no: "That job doesn’t carry a hose." }],
    words: once(() => Words.sorted(JOBS)) },
  { number: 4, open: "Name something in a kitchen", answer: "toaster", unknown: "That’s not on our kitchen list.",
    clues: [
      { text: "that plugs in", no: "That one doesn’t plug in." },
      { text: "gets hot", no: "That one doesn’t get hot." },
      { text: "has no lid", no: "That one has a lid." },
      { text: "pops up when it’s done", no: "That one doesn’t pop up." }],
    // any food or drink could be in a kitchen too
    words: once(() => Words.sorted(KITCHEN, { more: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 0 }; } })) },
  { number: 5, open: "Name a sport", answer: "surfing", unknown: "That’s not on our sports list.",
    clues: [
      { text: "that can be done alone", no: "That one needs other people." },
      { text: "happens in or on water", no: "That one isn’t in or on water." },
      { text: "is done standing up", no: "You don’t do that standing up." },
      { text: "needs waves", no: "That one doesn’t need waves." }],
    words: once(() => Words.sorted(SPORTS, { never: "couch surfing, channel surfing, crowd surfing, web surfing, internet surfing, train surfing, car surfing" })) },
  { number: 6, open: "Name a place", answer: "airport", unknown: "That’s not on our list of places.",
    clues: [
      { text: "that has a roof", no: "That one doesn’t have a roof." },
      { text: "stays open all night", no: "That’s not open all night." },
      { text: "sells food", no: "That one doesn’t sell food." },
      { text: "has a runway", no: "That one doesn’t have a runway." }],
    // "Austin, TX" is Austin, and a lake, a mountain or a hotel counts whatever its name is
    words: once(() => Words.sorted(PLACES, {
      drop: / (a[klrz]|c[aot]|d[ce]|fl|ga|hi|i[adln]|k[sy]|la|m[adeinost]|n[cdehjmvy]|o[hkr]|pa|ri|s[cd]|t[nx]|ut|v[at]|w[aivy]|us|usa|uk)$/,
      starts: { lake: 0, mount: 0, mt: 0, camp: 0, cape: 0, gulf: 0, bay: 0, isle: 0, island: 0, planet: 0, port: 0, st: 0, saint: 0, san: 0, santa: 0, fort: 1, chateau: 1, hotel: 3, club: 2 },
      ends: { place: 1, joint: 1, agency: 1, area: 0, spot: 0 } })) },
  { number: 7, open: "Name something you wear", answer: "flip flops", unknown: "That’s not on our clothes list.",
    clues: [
      { text: "that comes in pairs", no: "That one doesn’t come in pairs." },
      { text: "goes on your feet", no: "Those don’t go on your feet." },
      { text: "shows your toes", no: "Those don’t show your toes." },
      { text: "is named for its sound", no: "That’s not named for its sound." }],
    words: once(() => Words.sorted(WEAR)) },
];
/* The puzzle being played. While we're testing, Play again moves on to the next one. */
let PUZZLE = PUZZLES[0];

if (typeof module !== "undefined") { module.exports = { PUZZLES }; }

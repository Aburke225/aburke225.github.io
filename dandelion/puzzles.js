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
  { number: 8, open: "Name something cold", answer: "snowman", unknown: "That’s not on our cold list.",
    clues: [
      { text: "that melts", no: "That one doesn’t melt." },
      { text: "isn’t food", no: "You can eat that one." },
      { text: "is made by hand", no: "That one isn’t made by hand." },
      { text: "has a carrot nose", no: "That one has no carrot nose." }],
    // any drink that isn't served hot can be cold
    words: once(() => Words.sorted(COLD, { never: "hot dog, coffee, hot coffee, tea, hot tea, hot chocolate, hot cocoa, espresso, soup, hot soup, hot water, boiling water, hot sauce, hot pepper",
      starts: { cold: 0, frozen: 0, iced: 0, chilled: 0, freezing: 0 },
      spare: typed => { const f = Foods.read(typed); return f?.drink ? { label: f.label, fate: 0 } : null; } })) },
  { number: 9, open: "Name a vehicle", answer: "ice cream truck", unknown: "That’s not on our vehicle list.",
    clues: [
      { text: "that drives on roads", no: "That one doesn’t drive on roads." },
      { text: "is used for work", no: "That one isn’t used for work." },
      { text: "goes slowly down your street", no: "That one doesn’t go by slowly." },
      { text: "plays a tune", no: "That one doesn’t play a tune." }],
    // any model of car counts
    words: once(() => Words.sorted(VEHICLES, { starts: Object.fromEntries("toyota honda ford chevy chevrolet nissan hyundai kia mazda subaru volkswagen vw bmw mercedes audi lexus acura infiniti porsche tesla dodge jeep chrysler buick cadillac lincoln gmc volvo jaguar pontiac harley yamaha ducati".split(" ").map(make => [make, 1])) })) },
  { number: 10, open: "Name something in the sky", answer: "fireworks", unknown: "That’s not on our sky list.",
    clues: [
      { text: "that lights up at night", no: "That one doesn’t light up at night." },
      { text: "makes noise", no: "That one doesn’t make noise." },
      { text: "is gone fast", no: "That one isn’t gone fast." },
      { text: "rings in the new year", no: "That won’t ring in the new year." }],
    words: once(() => Words.sorted(SKY)) },
  { number: 11, open: "Name a plant", answer: "dandelion", unknown: "That’s not on our plant list.",
    clues: [
      { text: "that has flowers", no: "That’s not known for its flowers." },
      { text: "is shorter than your knee", no: "That one’s taller than your knee." },
      { text: "grows wild", no: "That one doesn’t grow wild." },
      { text: "grants wishes", no: "That one doesn’t grant wishes." }],
    words: once(() => Words.sorted(PLANTS, { tail: / (plant|flower|bush|vine|tree|blossom|shrub|herb|leaf|field)(e?s)?$/, ends: { plant: 0, houseplant: 0, blossom: 1, blossoms: 1 } })) },
  { number: 12, open: "Name a body part", answer: "knee", unknown: "That’s not on our body part list.",
    clues: [
      { text: "that comes in twos", no: "That one doesn’t come in twos." },
      { text: "is below your neck", no: "That one isn’t below your neck." },
      { text: "bends", no: "That one doesn’t bend." },
      { text: "hits the ground when you propose", no: "You don’t propose on that one." }],
    words: once(() => Words.sorted(BODY, { tail: / (bone|muscle|joint|tendon|skin)s?$/ })) },
  { number: 13, open: "Name something with buttons", answer: "elevator", unknown: "That’s not on our button list.",
    clues: [
      { text: "that isn’t clothing", no: "That one is clothing." },
      { text: "is bigger than you", no: "That one isn’t bigger than you." },
      { text: "stays indoors", no: "That one doesn’t stay indoors." },
      { text: "takes you up", no: "That one doesn’t take you up." }],
    // anything in a kitchen that plugs in has buttons
    words: once(() => { const kitchen = Words.sorted(KITCHEN); return Words.sorted(BUTTONS, { spare: typed => { const k = kitchen.read(typed); return k?.fate > 0 ? { label: k.label, fate: 1 } : null; } }); }) },
  { number: 14, open: "Name something at school", answer: "backpack", unknown: "That’s not on our school list.",
    clues: [
      { text: "that’s brought from home", no: "That one isn’t brought from home." },
      { text: "opens up", no: "That one doesn’t open up." },
      { text: "holds things", no: "That one doesn’t hold things." },
      { text: "is worn on your back", no: "That one isn’t worn on your back." }],
    // anything you can eat, drink or wear could come from home
    words: once(() => { const wear = Words.sorted(WEAR); return Words.sorted(SCHOOL, { spare: typed => { const f = Foods.read(typed) ?? wear.read(typed); return f && { label: f.label, fate: 1 }; } }); }) },
];
/* The puzzle being played. While we're testing, Play again moves on to the next one. */
let PUZZLE = PUZZLES[0];

if (typeof module !== "undefined") { module.exports = { PUZZLES }; }

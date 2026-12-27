"use strict";
/* Some puzzles gave their word away too soon: after a clue or two there was only one thing left to say. They have another word now, or other clues.
   A new version still goes by what the game already knows about a word: how many clues it got past the first time, and in the topic's other puzzles. by() turns that into how many of the
   new clues it gets past, and RETOLD (lists5.js, loaded behind the title like the other long lists) settles what only the new clues can tell apart: its 3 holds the words that get past exactly 3 of them.
   This file is written by a script (levels/again/write.js). */
{
  const LISTS = { e: PUZZLES, m: MORE_PUZZLES.medium, h: MORE_PUZZLES.hard }, was = {};
  for (const [level, list] of Object.entries(LISTS)) for (const p of list) was[level + p.number] = p;
  const sorted = (id, by, own) => {
    const first = was[id].words(), place = new Map(), bare = name => Words.letters(Words.tidy(name).text) || Words.letters(name);      // without its "a" or "the"
    for (const [n, names] of Object.entries(own)) for (const name of Words.list(names)) if (!place.has(bare(name))) place.set(bare(name), +n);
    const placed = name => Words.lookup(place, bare(name))?.hit;                    // one or many, it's the same thing
    const fate = (typed, r) => placed(r.at ?? r.label) ?? placed(r.label) ?? by(other => (other === id ? r.fate : was[other].words().read(typed)?.fate ?? -1), r);
    return {
      read(typed) {
        const r = first.read(typed); if (r) return r.drink ? r : { ...r, fate: fate(typed, r) };
        const n = placed(typed); return n === undefined ? null : { label: Words.tidy(typed).show, fate: n };      // a word only the new clues brought in
      },
      suggest: first.suggest,
      get known() { return new Map([...first.known].map(([k, m]) => [k, m.drink ? m : { ...m, fate: fate(m.name, { ...m, label: m.name, at: m.name }) }])); },
    };
  };
  /* A new opening question, for which the game has no list of its own. from says where to look: the puzzles whose words belong here too, if they get past that many clues there (at least, at most), and rest is what those get past here. */
  const gathered = (from, rest, own) => {
    const piles = Array.from({ length: Math.max(...Object.keys(own)) + 1 }, (_, n) => own[n] ?? "");
    return Words.sorted(piles, { spare(typed) {
      for (const [id, least, most = 9] of from) { const r = was[id].words().read(typed); if (r && !r.drink && r.fate >= least && r.fate <= most) return { label: r.label, fate: rest, at: r.at }; }
      return null;
    } });
  };
  /* since: a puzzle that has been played already changes at a midnight, so everyone had the same one on its day. The new one counts its players under a number of its own (id), and first is the one before it. */
  const retell = (name, { by, from, rest, since, id, ...more }) => {
    if (since && new Date() < new Date(...since)) return;
    const list = LISTS[name[0]], old = was[name]; list[list.indexOf(old)] = { ...old, ...more, ...(id && { id, first: old }), words: once(() => (from ? gathered(from, rest, RETOLD[name]) : sorted(name, by, RETOLD[name]))) };
  };
  retell("h7", { answer: "parachute",
    clues: [
      { text: "that you see in the daytime", no: "That one isn’t up there by day." },
      { text: "was made by people", no: "Nobody made that one." },
      { text: "has no engine", no: "That one has an engine." },
      { text: "can carry a person", no: "That one can’t carry a person." },
      { text: "only goes down", no: "That one goes up too." },
      { text: "opens when you pull the cord", no: "That one has no cord to pull." }],
    by: f => (f("m12") === 0 ? 0 : f("h7") === 0 ? 1 : f("h7") === 1 ? 2 : 3) });
  retell("h8", { answer: "judge",
    clues: [
      { text: "that’s done indoors", no: "That one’s done outdoors." },
      { text: "needs a college degree", no: "That one doesn’t need a degree." },
      { text: "isn’t about people’s health", no: "That one’s about people’s health." },
      { text: "isn’t done at a school", no: "That one’s done at a school." },
      { text: "comes with a robe", no: "That one doesn’t come with a robe." },
      { text: "bangs a little hammer", no: "That one doesn’t bang a hammer." }],
    by: f => (f("h18") === 0 ? 0 : f("h8") === 0 ? 1 : f("h8") >= 2 ? 2 : 4) });
  retell("h9", { answer: "armpit",
    clues: [
      { text: "that isn’t on your head", no: "That one’s on your head." },
      { text: "you have two of", no: "You don’t have two of those." },
      { text: "doesn’t bend", no: "That one bends." },
      { text: "is above your waist", no: "That one’s below your waist." },
      { text: "shows when you raise your hand", no: "Raising your hand doesn’t show that one." },
      { text: "gets deodorant", no: "Nobody puts deodorant there." }],
    by: f => (f("m27") <= 1 ? Math.max(f("m27"), 0) : f("m27") > 2 ? 2 : 4) });
  retell("h10", { answer: "crayon",
    clues: [
      { text: "that fits in a school bag", no: "That won’t fit in a school bag." },
      { text: "makes a mark", no: "That one doesn’t make a mark." },
      { text: "comes in lots of colors", no: "That one doesn’t come in lots of colors." },
      { text: "has no ink in it", no: "That one has ink in it." },
      { text: "gets smaller as you use it", no: "That one doesn’t get smaller." },
      { text: "is wrapped in paper", no: "That one isn’t wrapped in paper." }],
    by: f => (f("h10") <= 1 ? (f("h10") === 1 || f("h22") >= 2 ? 1 : 0) : f("h10") === 2 ? 2 : f("h10") <= 4 ? 3 : f("h10")) });
  retell("h12", { unknown: "That’s not on our clothes list.", answer: "contact lenses",
    clues: [
      { text: "that isn’t made of fabric", no: "That one’s made of fabric." },
      { text: "isn’t jewelry", no: "That one’s jewelry." },
      { text: "isn’t for your feet", no: "That one’s for your feet." },
      { text: "goes on your face", no: "That one doesn’t go on your face." },
      { text: "nobody can see", no: "Everybody can see that one." },
      { text: "you’d crawl around on the floor to find", no: "You wouldn’t crawl around for that one." }],
    by: f => (f("m11") <= 1 ? Math.max(f("m11"), 0) : f("e7") >= 2 ? 2 : 3) });
  retell("h17", { answer: "Q-tip",
    clues: [
      { text: "that you could pick up with one hand", no: "You can’t pick that up one-handed." },
      { text: "you use on your body", no: "You don’t use that on your body." },
      { text: "doesn’t come in a bottle or tube", no: "That comes in a bottle or tube." },
      { text: "gets thrown away after one use", no: "You’d use that one again." },
      { text: "comes in a box", no: "That one doesn’t come in a box." },
      { text: "you’re not supposed to stick in your ear", no: "Nobody sticks that in their ear." }],
    by: f => Math.min(f("h17"), 3) });
  retell("h19", { answer: "wallpaper",
    clues: [
      { text: "that isn’t thrown away after one use", no: "That gets thrown away after one use." },
      { text: "doesn’t fit in your pocket", no: "That one fits in your pocket." },
      { text: "isn’t for reading", no: "That one’s for reading." },
      { text: "goes on a wall", no: "That one doesn’t go on a wall." },
      { text: "covers the whole room", no: "That one doesn’t cover the whole room." },
      { text: "goes up with paste", no: "You don’t put that up with paste." }],
    by: f => (f("h19") <= 0 ? 0 : f("h19") >= 3 ? 1 : 3) });
  retell("h23", { answer: "jack-in-the-box",
    clues: [
      { text: "that doesn’t have wheels", no: "That one has wheels." },
      { text: "doesn’t need batteries", no: "That one needs batteries." },
      { text: "has a face", no: "That one has no face." },
      { text: "isn’t soft", no: "That one’s soft." },
      { text: "makes you jump", no: "That one doesn’t make you jump." },
      { text: "pops out when you turn the crank", no: "That one has no crank." }],
    by: f => (f("h23") <= 1 ? Math.max(f("h23"), 0) : f("h23") <= 3 ? 2 : f("h23") >= 5 ? 3 : 4) });
  retell("h25", { answer: "sunburn",
    clues: [
      { text: "that isn’t alive", no: "That one is alive." },
      { text: "you didn’t bring from home", no: "You bring that one from home." },
      { text: "goes home with you", no: "That one stays at the beach." },
      { text: "you never wanted", no: "People want that one." },
      { text: "hurts for days", no: "That one doesn’t hurt for days." },
      { text: "turns you red", no: "That one doesn’t turn you red." }],
    by: f => (f("e18") <= 1 ? Math.max(f("e18"), 0) : 2) });
  retell("h27", { answer: "guitar",
    clues: [
      { text: "that you can’t eat or drink", no: "You can eat or drink that one." },
      { text: "you don’t wear", no: "You wear that one." },
      { text: "doesn’t fit in your pocket", no: "That one fits in your pocket." },
      { text: "isn’t soft", no: "That one is soft." },
      { text: "is just for fun", no: "That one isn’t just for fun." },
      { text: "you strum around the fire", no: "You don’t strum that one." }],
    by: f => (f("h27") <= 3 ? Math.max(f("h27"), 0) + (f("h27") === 3 ? 1 : 0) : 3) });
  retell("h28", { answer: "poison ivy",
    clues: [
      { text: "that isn’t a tree", no: "That one is a tree." },
      { text: "isn’t grown for food", no: "That one’s grown for food." },
      { text: "isn’t known for its flowers", no: "That one’s known for its flowers." },
      { text: "nobody keeps indoors", no: "People keep that one indoors." },
      { text: "you don’t want in your yard", no: "That one’s fine in your yard." },
      { text: "makes you itch for a week", no: "You won’t itch from that one." }],
    by: f => (f("h28") <= 1 ? Math.max(f("h28"), 0) : f("h28") >= 3 ? 2 : f("e24") >= 1 ? 3 : 4) });
  retell("h30", { answer: "driver’s license",
    clues: [
      { text: "that isn’t makeup", no: "That’s makeup." },
      { text: "never runs out", no: "That one runs out." },
      { text: "you’d hate to lose", no: "You could easily replace that one." },
      { text: "isn’t made of metal", no: "That one’s made of metal." },
      { text: "fits in your wallet", no: "That one doesn’t fit in your wallet." },
      { text: "has a terrible photo of you on it", no: "That one has no photo of you." }],
    by: f => (f("h30") <= 2 ? Math.max(f("h30"), 0) : f("h30") >= 4 ? 3 : 4) });
  retell("h34", { answer: "jellyfish",
    clues: [
      { text: "that’s alive", no: "That one isn’t alive." },
      { text: "isn’t a fish", no: "That’s a fish." },
      { text: "never goes on land", no: "That one goes on land." },
      { text: "is smaller than you", no: "That one isn’t smaller than you." },
      { text: "hurts if you touch it", no: "That one doesn’t hurt you." },
      { text: "you can see right through", no: "You can’t see through that one." }],
    by: f => (f("e29") <= 1 ? Math.max(f("e29"), 0) : f("m38") >= 4 ? 2 : f("h34") >= 3 ? 3 : 4) });
  retell("h38", { answer: "windshield wipers",
    clues: [
      { text: "that came with the car", no: "That didn’t come with the car." },
      { text: "isn’t inside with you", no: "That one’s inside with you." },
      { text: "you don’t need on every drive", no: "You need that one on every drive." },
      { text: "you turn on from your seat", no: "You don’t turn that on from your seat." },
      { text: "comes in twos", no: "There’s only one of those." },
      { text: "goes swish in the rain", no: "That one doesn’t go swish in the rain." }],
    by: f => (f("h38") <= 0 ? 0 : f("h38") >= 2 ? 1 : 2) });
  retell("h40", { answer: "goldfish",
    clues: [
      { text: "that isn’t a ride", no: "That one is a ride." },
      { text: "you can’t eat or drink", no: "You can eat or drink that one." },
      { text: "you could carry around", no: "You couldn’t carry that one around." },
      { text: "you have to win", no: "You don’t have to win that one." },
      { text: "needs to be fed", no: "Nobody feeds that one." },
      { text: "comes in a bag of water", no: "That one doesn’t come in a bag of water." }],
    by: f => (f("h40") <= 0 ? 0 : f("e35") === 0 ? 1 : f("h40") === 3 ? 3 : 2) });
  retell("h42", { answer: "refrigerator magnets",
    clues: [
      { text: "that you could hold in one hand", no: "You couldn’t hold that in one hand." },
      { text: "isn’t a toy", no: "That one’s a toy." },
      { text: "isn’t made of paper", no: "That one’s made of paper." },
      { text: "people bring back from vacation", no: "Nobody brings that back from vacation." },
      { text: "ends up in the kitchen", no: "That one doesn’t end up in the kitchen." },
      { text: "sticks to the fridge", no: "That one doesn’t stick to the fridge." }],
    by: f => Math.max(0, Math.min(f("h42"), 3)) });
  retell("m6", { open: "Name something that uses electricity", unknown: "That’s not on our electricity list.", since: [2026,11,28], id: 1906, answer: "refrigerator",
    clues: [
      { text: "that you don’t hold in your hand", no: "You hold that one in your hand." },
      { text: "has no screen", no: "That one has a screen." },
      { text: "has a door", no: "That one doesn’t have a door." },
      { text: "is in the kitchen", no: "That one isn’t in the kitchen." },
      { text: "is covered in magnets", no: "That one isn’t covered in magnets." }],
    from: [["e4",1],["m1",2],["h11",1],["h24",3],["h31",1,1],["e34",1,1],["h33",0,0],["m28",0,0]], rest: 2 });
  retell("m8", { answer: "library",
    clues: [
      { text: "that’s indoors", no: "That one isn’t indoors." },
      { text: "anyone can walk into for free", no: "You can’t walk in there for free." },
      { text: "closes at night", no: "That one stays open at night." },
      { text: "is full of shelves", no: "That one isn’t full of shelves." },
      { text: "lets you borrow things", no: "That one doesn’t lend you things." }],
    by: f => (f("m8") <= 1 ? Math.max(f("m8"), 0) : f("m8") === 5 ? 5 : f("e6") >= 2 ? 2 : f("m8") === 2 ? 3 : 4) });
  retell("m9", { answer: "donut",
    clues: [
      { text: "that’s sweet", no: "That one isn’t sweet." },
      { text: "is eaten with your hands", no: "That’s not eaten by hand." },
      { text: "people have for breakfast", no: "Nobody has that for breakfast." },
      { text: "comes by the dozen", no: "That one doesn’t come by the dozen." },
      { text: "has a hole in the middle", no: "That one has no hole." }],
    by: f => (f("e1") <= 0 ? 0 : f("e1") === 1 ? 1 : f("m19") >= 3 ? 3 : 2) });
  retell("m11", { 
    by: f => f("m11") });
  retell("m12", { answer: "rainbow",
    clues: [
      { text: "that you see in the daytime", no: "That one isn’t up there by day." },
      { text: "you can look straight at", no: "Don’t look straight at that one." },
      { text: "isn’t alive or man-made", no: "That one is alive or man-made." },
      { text: "isn’t there every day", no: "That one’s there most days." },
      { text: "is full of colors", no: "That one isn’t full of colors." }],
    by: f => (f("m12") <= 0 ? 0 : f("m12") === 1 ? 2 : f("m12") === 2 ? 3 : f("m12") === 5 ? 5 : 4) });
  retell("m28", { answer: "water gun",
    clues: [
      { text: "that doesn’t need batteries", no: "That one needs batteries." },
      { text: "you play with outside", no: "You’d mostly play with that inside." },
      { text: "is for hot days", no: "That one’s for any day." },
      { text: "you have to fill up", no: "You don’t fill that one up." },
      { text: "squirts when you pull the trigger", no: "That one has no trigger." }],
    by: f => (f("m28") <= 0 ? 0 : f("m28") === 1 ? 2 : 1) });
  retell("m30", { answer: "bumper cars",
    clues: [
      { text: "that isn’t alive", no: "That one is alive." },
      { text: "you can’t eat or drink", no: "You can eat or drink that one." },
      { text: "you can sit in", no: "You can’t sit in that one." },
      { text: "stays on the ground", no: "That one leaves the ground." },
      { text: "you’re supposed to crash", no: "You’re not supposed to crash that one." }],
    by: f => (f("m30") <= 2 ? Math.max(f("m30"), 0) : 3) });
  retell("m32", { answer: "seashells",
    clues: [
      { text: "that you could hold in one hand", no: "You couldn’t hold that in one hand." },
      { text: "isn’t made of paper", no: "That one’s made of paper." },
      { text: "wasn’t made by people", no: "People made that one." },
      { text: "you find at the beach", no: "You don’t find that at the beach." },
      { text: "you can hear the ocean in", no: "You can’t hear the ocean in that one." }],
    by: f => (f("h42") <= 0 ? 0 : f("h42") === 2 ? 1 : 2) });
  retell("e14", { answer: "backpack",
    clues: [
      { text: "that isn’t a person or a place", no: "That one’s a person or a place." },
      { text: "is brought from home", no: "That one isn’t brought from home." },
      { text: "opens up", no: "That one doesn’t open up." },
      { text: "is worn on your back", no: "That one isn’t worn on your back." }],
    by: f => (f("m3") <= 0 ? 0 : f("e14") <= 0 ? 1 : f("e14") === 1 ? 2 : f("e14") === 4 ? 4 : 3) });
  retell("e23", { answer: "spaghetti",
    clues: [
      { text: "that’s served hot", no: "That one isn’t served hot." },
      { text: "has no meat or fish in it", no: "That one has meat or fish in it." },
      { text: "you need a fork for", no: "You don’t need a fork for that." },
      { text: "gets twirled before you eat it", no: "Nobody twirls that." }],
    by: f => (f("e23") <= 0 ? 0 : f("h15") === 1 ? 1 : f("e23") === 1 ? 2 : f("e23") === 4 ? 4 : 3) });
  retell("e36", { answer: "DJ",
    clues: [
      { text: "that’s a person", no: "That one isn’t a person." },
      { text: "gets paid to be there", no: "That one doesn’t get paid." },
      { text: "works at the reception", no: "That one doesn’t work at the reception." },
      { text: "plays your song if you ask", no: "That one doesn’t play songs." }],
    by: f => (f("e36") === 0 ? 1 : 0) });
  retell("e39", { answer: "chapstick",
    clues: [
      { text: "that you put on your body", no: "You don’t put that on your body." },
      { text: "isn’t makeup", no: "That’s makeup." },
      { text: "goes on your face", no: "That one doesn’t go on your face." },
      { text: "you use when your lips are dry", no: "That one’s not for dry lips." }],
    by: f => (f("e39") <= 0 ? 0 : f("m34") === 0 ? 1 : f("e39") === 1 ? 2 : 3) });
}

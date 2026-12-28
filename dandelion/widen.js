"use strict";
/* What a puzzle can look through when a word isn't on its own topic's list: every word of another topic, with how many clues it gets past in one of that topic's puzzles. */
const Lend = (() => {
  const whole = (piles, topic) => once(() => { const words = Words.sorted(piles()); for (const line of WIDER[topic]?.[1] ?? []) { const [kind, list] = line.replace("!", "").split("|"); for (const name of Words.list(list)) Words.learn(words.known, name.replace("~", ""), { fate: +kind[0] }); } return words; });
  const day = (list, number) => { const p = list.find(p => p.number === number); return () => p.words(); }, { medium, hard } = MORE_PUZZLES;      // the first version of a puzzle, even if retold.js has another one for that day
  const was = {}; for (const [level, list] of [["e", PUZZLES], ["m", medium], ["h", hard]]) for (const p of list) was[level + p.number] = p;
  /* What another topic makes of a word, if it knows it and it gets past at least low and at most high clues there. "FOODS:sweet" is only the sweet ones, and "m13" what a puzzle's own words say. */
  function look(from, typed, low, high) {
    const [topic, tag] = from.split(":"), found = (was[topic]?.words() ?? Lend[topic]()).read(typed);
    return found && !found.drink && (tag ? found.tags.has(tag) : found.fate === undefined || (found.fate >= low && found.fate <= high)) ? found : null;
  }
  return { look, FOODS: () => Foods, WEAR: whole(() => WEAR, "WEAR"), TOYS: whole(() => TOYS, "TOYS"), KITCHEN: day(hard, 2), DRINKS: day(PUZZLES, 16), ANIMALS: day(PUZZLES, 2), JOBS: day(PUZZLES, 3), SPORTS: day(PUZZLES, 5), PLANTS: day(PUZZLES, 11), INSTRUMENTS: day(PUZZLES, 19), BATHROOM: day(PUZZLES, 26), VEHICLES: day(medium, 13), PAPER: day(medium, 16), CAMPING: day(medium, 17), POCKET: day(hard, 27) };
})();
/* Every topic got many more words later on. They're in wider.js, which loads behind the title like the other long lists: each line there is a kind of word, with how many clues it gets past in every puzzle on the topic.
   Here they join a puzzle's own words, the first time someone plants one. */
{
  const TOPICS = Object.entries({ FOODS: /^Name a food/, ANIMALS: /^Name an animal/, JOBS: /^Name a job/, KITCHEN: /in a kitchen/, SPORTS: /^Name a sport/, PLACES: /^Name a place/, WEAR: /you wear$/, COLD: /something cold/, VEHICLES: /^Name a vehicle/, SKY: /in the sky/,
    PLANTS: /^Name a plant/, BODY: /^Name a body part/, BUTTONS: /with buttons/, SCHOOL: /at school|in a classroom/, GAMES: /^Name a game/, DRINKS_BY: /^Name a drink/, TOYS: /^Name a toy/, BEACH: /at the beach/, INSTRUMENTS: /instrument/, WHEELS: /with wheels/, PARTY: /birthday party/,
    BATHROOM: /in a bathroom/, PAPER: /made of paper/, CAMPING: /camping/ });
  function join(words, [puzzles, lines], id) {
    const at = puzzles.split(" ").indexOf(id);
    if (at >= 0 && words.known) for (const line of lines) {
      const [kind, list] = line.replace("!", "").split("|"), fate = +kind[at], moves = line[0] === "!";
      for (const name of Words.list(list)) {
        const word = name.replace("~", ""), k = Words.letters(word), more = { name: word, fate, ...(name[0] === "~" && { slip: true }) };
        if (moves || !words.known.has(k)) words.known.set(k, more);
      }
    }
    return words;
  }
  /* Some things belong to a second topic: anything you can eat could be in a kitchen, and any toy at a birthday party. This is where to look when a puzzle's own words don't have it,
     and how many clues it gets past there, one number per puzzle in the order of the topic's list. Some topics only take part of another: kitchen things that plug in have buttons, and drinks that aren't served hot are cold. */
  const LENT = {
    KITCHEN: [["FOODS", "005"], ["DRINKS", "005"]], SCHOOL: [["WEAR", "1102"], ["DRINKS", "1102"]], PARTY: [["TOYS", "13"], ["WEAR", "13"], ["DRINKS", "02"]], BEACH: [["WEAR", "14"], ["TOYS", "13"], ["DRINKS", "13"]],
    CAMPING: [["WEAR", "21"], ["TOYS", "33"], ["DRINKS", "00"]], BATHROOM: [["WEAR", "25"]], BUTTONS: [["KITCHEN", "1112", thing => !thing.fate]], COLD: [["DRINKS", "030", drink => drink.fate < 3 && !/^(hot|warm) /i.test(drink.label)]] };
  function lend(words, topic, id) {
    const lent = LENT[topic], at = WIDER[topic]?.[0].split(" ").indexOf(id) ?? -1, { read } = words;
    if (topic === "FOODS") words.read = typed => { const mine = read(typed); if (mine) return mine; const found = Lend.DRINKS().read(typed); return found && !found.drink ? { label: found.label, drink: true } : null; };   // "that's a drink"
    if (!lent || at < 0) return words;
    words.read = typed => {
      const mine = read(typed);
      if (mine) return mine;
      for (const [from, fates, some] of lent) { const found = Lend[from]().read(typed); if (found && !(from === "DRINKS" && found.drink) && (some?.(found) ?? true)) return { label: found.label, fate: +fates[at] }; }
      return null;
    };
    return words;
  }
  for (const [level, puzzles] of [["e", PUZZLES], ["m", MORE_PUZZLES.medium], ["h", MORE_PUZZLES.hard]]) for (const p of puzzles) {
    const topic = TOPICS.find(([, open]) => open.test(p.open))?.[0], own = p.words;
    if (topic) p.words = once(() => { const more = WIDER[topic]; return more ? lend(join(own(), more, level + p.number), topic, level + p.number) : own(); });
  }
}

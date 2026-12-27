"use strict";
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
     and how many clues it gets past there, one number per puzzle in the order of the topic's list. "plug" is for the kitchen things that plug in, because those have buttons. */
  const LENT = { KITCHEN: [["FOODS", "005"]], SCHOOL: [["WEAR", "1102"]], PARTY: [["TOYS", "13"], ["WEAR", "13"]], BEACH: [["WEAR", "14"], ["TOYS", "13"]], CAMPING: [["WEAR", "21"], ["TOYS", "33"]], BATHROOM: [["WEAR", "25"]], BUTTONS: [["KITCHEN", "1112", "plug"]] };
  const whole = (piles, topic) => once(() => { const words = Words.sorted(piles()); for (const line of WIDER[topic]?.[1] ?? []) { const [kind, list] = line.replace("!", "").split("|"); for (const name of Words.list(list)) Words.learn(words.known, name.replace("~", ""), { fate: +kind[0] }); } return words; });
  const READ = { WEAR: whole(() => WEAR, "WEAR"), TOYS: whole(() => TOYS, "TOYS"), KITCHEN: whole(() => KITCHEN, "KITCHEN"), FOODS: () => Foods };
  function lend(words, topic, id) {
    const lent = LENT[topic], at = WIDER[topic]?.[0].split(" ").indexOf(id) ?? -1;
    if (!lent || at < 0) return words;
    const { read } = words;
    words.read = typed => {
      const mine = read(typed);
      if (mine) return mine;
      for (const [from, fates, plug] of lent) { const found = READ[from]().read(typed); if (found && !(plug && !found.fate)) return { label: found.label, fate: +fates[at] }; }
      return null;
    };
    return words;
  }
  for (const [level, puzzles] of [["e", PUZZLES], ["m", MORE_PUZZLES.medium], ["h", MORE_PUZZLES.hard]]) for (const p of puzzles) {
    const topic = TOPICS.find(([, open]) => open.test(p.open))?.[0], own = p.words;
    if (topic) p.words = once(() => { const more = WIDER[topic]; return more ? lend(join(own(), more, level + p.number), topic, level + p.number) : own(); });
  }
}

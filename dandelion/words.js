"use strict";
/* Reading what the player typed. The same for every topic: plurals, spaces, apostrophes, accents and capital letters never matter. */
const Words = (() => {
  const FOREIGN = /[^\x00-\x7f]/;
  const plain = s => { s = s.toLowerCase(); if (FOREIGN.test(s)) s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); return s.includes("&") ? s.replace(/&/g, " and ") : s; };
  const letters = s => plain(s).replace(/[^a-z0-9]+/g, "");
  const spaced = s => plain(s).replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const list = s => s.split(",").map(x => x.trim().replace(/\s+/g, " ")).filter(Boolean);
  const learn = (known, name, more) => { const k = letters(name); if (k && !known.has(k)) known.set(k, { name, ...more }); };

  const ODD = Object.entries({ mice: "mouse", oxen: "ox", geese: "goose", octopi: "octopus", platypi: "platypus", hippopotami: "hippopotamus", cacti: "cactus", people: "person", children: "child", feet: "foot", teeth: "tooth" });
  // "cookies" finds cookie, "berries" finds berry, "radishes" finds radish
  function lookup(known, text) {
    const k = letters(text);
    const tries = [k];
    for (const [many, one] of ODD) if (k.endsWith(many)) tries.push(k.slice(0, -many.length) + one);
    if (k.endsWith("ies")) tries.push(k.slice(0, -3) + "y", k.slice(0, -1));
    if (k.endsWith("es")) tries.push(k.slice(0, -2));
    if (k.endsWith("ves")) tries.push(k.slice(0, -3) + "f", k.slice(0, -3) + "fe");
    if (k.endsWith("men")) tries.push(k.slice(0, -3) + "man");
    if (k.endsWith("s")) tries.push(k.slice(0, -1));
    tries.push(k + "s");
    for (const t of tries) if (t.length > 1 && known.has(t)) return { hit: known.get(t), exact: t === k };
    return null;
  }

  /* Drops the small words around the answer. show is what the player sees, text is what gets looked up. */
  function tidy(typed) {
    const text = spaced(typed).replace(/^(a|an|the|some|my|your|our)\s+/, "").replace(/^(slice|piece|bowl|bag|plate|cup|box|bite|stick|scoop|handful|pair)s? of\s+/, "");
    const show = typed.trim().replace(/\s+/g, " ").replace(/^(a|an|the|some)\s+/i, "");
    return { text, show };
  }
  /* The list's own spelling, unless the player added something of their own, like a hyphen. */
  const label = (found, show) => (found.exact && !/[^\x00-\x7f’‘]|-/.test(show) ? found.hit.name : show);
  /* The parts of a longer answer that could be the thing itself: "cookie with marshmallows" is a cookie. */
  function parts(text) {
    const thing = text.split(/ (?:with|without|on|in|over|from) /)[0];
    return [...new Set([thing, thing.split(" and ")[0]])].map(p => p.split(" ")).filter(w => w.length <= 6);
  }

  function distance(a, b, max) {           // letters to add, drop, change or swap
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let two = null, one = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        let v = Math.min(row[j - 1] + 1, one[j] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, two[j - 2] + 1);
        row.push(v);
        low = Math.min(low, v);
      }
      if (low > max) return max + 1;
      two = one; one = row;
    }
    return one[b.length];
  }
  /* Real words that people mix up when they spell. Anything else that is a real word is left alone: nobody typing "chair" meant "char". */
  const ALIKE = new Map(`dessert desert, stake steak, stakes steaks, serial cereal, muscle mussel, muscles mussels, flour flower, dear deer, bare bear, bares bears, hoarse horse, flee flea,
    bore boar, links lynx, principle principal, counselor councilor, caret carrot, carat carrot, sunday sundae, meet meat, role roll, bred bread, pi pie, leak leek, beat beet, beats beets,
    chilly chili, seller cellar, ally alley, aisle isle, capital capitol, loin lion, sale sail, plain plane, wear ware, sole soul, clause claws, wail whale, wale whale, guerrilla gorilla,
    guerilla gorilla, bass base, toe tow, mousse moose, bowel bowl, pane pan, brows browse, close clothes, cloths clothes, manger manager, mince mints, sweet suite, roots routes, neckless necklace, sandles sandals, beech beach, sox socks, tomatoe tomato, potatoe potato`
    .split(",").flatMap(p => { const [a, b] = p.trim().split(" "); return [[a, b], [b, a]]; }).reverse());
  const sound = s => s.replace(/ph/g, "f").replace(/ck/g, "k").replace(/(.)\1+/g, "$1");
  const everyday = new Set(typeof EVERYDAY === "undefined" ? [] : EVERYDAY.split(" "));
  /* A near miss gets a suggestion, never a silent change. */
  function suggest(known, typed) {
    const k = letters(typed), twin = known.get(ALIKE.get(k));
    if (twin && !twin.drink && !twin.slip) return twin.name;
    if (k.length < 4 || everyday.has(k)) return null;
    const max = k.length >= 8 ? 2 : 1, heard = sound(k);
    let best = null;
    for (const [key, f] of known) {
      if (f.drink || f.slip || key.length < 4 || Math.abs(key.length - k.length) > max + 2) continue;
      let d = distance(k, key, max);
      if (d > max && (f.heard ??= sound(key)) === heard) d = max;                             // "elefant" sounds like elephant
      if (d <= max && (!best || d < best.d || (d === best.d && key[0] === k[0] && best.key[0] !== k[0]))) best = { d, key, name: f.name };
    }
    return best && best.name;
  }

  /* What read() gives: label is the word as the player sees it, fate how many clues it gets past, and at the name on the list that settled it. */
  /* A topic whose words are already sorted into five piles by when they blow away: 0 is spring, 3 is winter, and 4 holds on to the end.
     never: longer names that only sound like they belong, such as "hot dog" for animals.  more: somewhere else to look.
     drop: an ending to ignore.  tail: an ending that adds nothing if the rest is known, such as "bush" in "rose bush".
     starts, ends: first and last words that settle a longer name, whatever the rest of it is.
     spare: the last place to look, once nothing else has worked. */
  function sorted(piles, { never = "", more, drop, tail, starts = {}, ends = {}, spare } = {}) {
    const known = new Map(), not = new Set(list(never).map(letters));
    // a ~ marks a common misspelling: it counts, but it's never what the game suggests
    piles.forEach((pile, fate) => { for (const name of list(pile)) learn(known, name.replace("~", ""), name[0] === "~" ? { fate, slip: true } : { fate }); });
    for (const { name, ...more } of [...known.values()]) if (/^the /.test(name)) learn(known, name.slice(4), more);      // "the rockies" is read without its "the"
    const fake = text => not.has(letters(text)) || not.has(letters(text).replace(/s$/, ""));
    function read(typed) {
      const { text: all, show } = tidy(typed);
      if (!all) return null;
      const whole = lookup(known, show) ?? lookup(known, all);                    // "box of crayons" can be on the list itself
      if (whole) return { label: label(whole, show), fate: whole.hit.fate, at: whole.hit.name };
      const other = more?.(typed);
      if (other) return other;
      if (tail?.test(all)) { const rest = read(all.replace(tail, "")); if (rest) return { label: show, fate: rest.fate }; }
      const text = drop ? all.replace(drop, "") : all, first = text.split(/ (?:with|without|on|in|over|from|at|near|by|under|behind|inside|outside|for) /)[0];
      // the thing itself comes first: "bank of america" is a bank, "house on the beach" is a house
      for (const part of new Set([first.split(" of ")[0], first, first.split(" and ")[0], text])) {
        const w = part.split(" ");
        if (w.length > 6) continue;
        for (let i = 0; i < w.length; i++) {                                    // "my baby elephant" is an elephant
          const end = w.slice(i).join(" "), found = lookup(known, end);
          if (fake(end)) return null;
          if (!found) continue;
          // "garabge truck" is a slip for something else on the list, not just any truck: better to ask
          const meant = i && w.slice(0, i).some(x => x.length > 3 && !everyday.has(x)) && suggest(known, part);
          return meant && lookup(known, meant).hit.fate !== found.hit.fate ? null : { label: show, fate: found.hit.fate, at: found.hit.name };
        }
      }
      const w = text.split(" "), settled = w.length > 1 ? starts[w[0]] ?? ends[w.at(-1)] : undefined;
      return settled === undefined ? spare?.(typed) ?? null : { label: show, fate: settled };
    }
    // "taco trcuk" isn't on the list with either spelling, but its last word is one slip away from "truck"
    const guess = typed => {
      const w = tidy(typed).show.split(" ");
      for (let i = 0; i < w.length; i++) { const end = suggest(known, w.slice(i).join(" ")); if (end) return [...w.slice(0, i), end].join(" "); }
      return null;
    };
    return { known, read, suggest: guess };
  }

  /* The same words, sorted again for other clues. by[n] holds the words that get past exactly n of them. A longer name goes where its last words go,
     unless it has a place of its own. rest: where a word goes that nobody placed, by the pile it was in. */
  function resort(piles, by, rest = []) {
    const place = new Map(), used = new Set(), out = by.map(() => []);
    by.forEach((pile, n) => { for (const name of list(pile)) place.set(letters(name), n); });
    piles.forEach((pile, was) => { for (const name of list(pile)) {
      const w = name.replace("~", "").split(/[ -]/);
      let n = rest[was] ?? 0;
      for (let i = 0; i < w.length; i++) {
        const k = letters(w.slice(i).join(" ")), found = place.get(k) ?? (k.endsWith("s") ? place.get(k.slice(0, -1)) : undefined);
        if (found !== undefined) { n = found; break; }
      }
      used.add(letters(name)); out[n].push(name);
    } });
    by.forEach((pile, n) => { for (const name of list(pile)) if (!used.has(letters(name))) out[n].push(name); });      // words the old list never had
    return out.map(p => p.join(","));
  }

  return { letters, list, learn, lookup, tidy, label, parts, suggest, sorted, resort, everyday };
})();

if (typeof module !== "undefined") { module.exports = { Words }; globalThis.Words = Words; }

"use strict";
/* Shows the words friends typed. The words sit behind a private key at the end of this page's link, so the page on its own shows nothing. */
{
const FROM = "https://dandelion-words.andrewburke225.workers.dev/games", key = decodeURIComponent(location.hash.slice(1));
const $ = s => document.querySelector(s);
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const SEASONS = ["spring", "summer", "fall", "winter"], POINTS = [10, 20, 30, 40], TONE = ["#FFD23F", "#6FCBEE", "#F6A545", "#D2DBF3", "#A8DA64"];
const TOPIC = { 1: "Food", 2: "Animal", 3: "Job", 4: "Kitchen", 5: "Sport", 6: "Place", 7: "Wear", 8: "Cold", 9: "Vehicle", 10: "Sky", 11: "Plant", 12: "Body", 13: "Buttons", 14: "School" };
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;
let games = [], P = PUZZLES[0];

/* Plays a saved game back: which seeds were up when the wind blew, and which held on. */
function replay(g) {
  const planted = g.words.filter(w => w[2] === "planted"), blows = [];
  for (let k = 0; k < g.gusts; k++) { const seed = planted.filter(w => w[1] <= k).at(-1); if (seed) blows.push([k, seed[3] > k]); }
  return { planted, blows, done: g.gusts === 4, score: blows.reduce((sum, [k, held]) => sum + (held ? POINTS[k] : 0), 0) };
}
/* The same word typed by several people is one line, most typed first. Plurals and spelling differences stay as people typed them. */
function count(list) {
  const seen = new Map();
  for (const w of list) { const k = w[0].toLowerCase().replace(/\s+/g, " ").trim(), row = seen.get(k) ?? { word: k, times: 0, more: w[3] }; row.times++; seen.set(k, row); }
  return [...seen.values()].sort((a, b) => b.times - a.times);
}
function rank(id, rows, tag, none) {
  const box = $(id); box.nextElementSibling?.matches(".more") && box.nextElementSibling.remove();
  const line = r => { const li = make("li"), b = make("b", r.word); if (r.times > 1) b.append(make("small", `${r.times} times`)); li.append(b, tag(r)); return li; };
  box.replaceChildren(...rows.slice(0, 15).map(line));
  if (!rows.length) box.append(make("li", none));
  if (rows.length > 15) { const more = make("button", `Show all ${rows.length}`, "more"); more.onclick = () => { box.replaceChildren(...rows.map(line)); more.remove(); }; box.after(more); }
}
const fateTag = r => { const s = make("span", r.more > 3 ? "holds on to the end" : `blows away in ${SEASONS[r.more]}`); s.style.setProperty("--tone", TONE[r.more]); return s; };

function guess() {                                       // how many of the likely words hold on each season, out of those that reach it
  const fates = LIKELY[P.number].split(",").map(w => P.words().read(w.trim())?.fate ?? 0);
  return SEASONS.map((_, k) => { const up = fates.filter(f => f >= k).length; return fates.filter(f => f > k).length / up; });
}
function draw() {
  const mine = games.filter(g => g.puzzle === P.number), first = mine.filter(g => !g.again), played = first.map(replay), done = played.filter(g => g.done);
  $("#line").textContent = `${P.open} ${P.clues.slice(0, 3).map(c => c.text).join(", ")}, and ${P.clues[3].text}.`;
  $("#answer").textContent = `Answer: ${P.answer}`;
  const repeats = mine.length - first.length;
  $("#games").textContent = !mine.length ? "No one has played this one yet."
    : [first.length ? `${many(first.length, "game")}, ${done.length} finished.` : "Only repeats so far.", done.length ? `Average score: ${Math.round(done.reduce((s, g) => s + g.score, 0) / done.length)} out of 100.` : "", repeats ? `${many(repeats, "repeat")} not counted.` : ""].filter(Boolean).join(" ");
  $("#stats").hidden = !mine.length;
  const ours = guess();
  $("#split").replaceChildren(...SEASONS.map((s, k) => {
    const blows = played.flatMap(g => g.blows).filter(b => b[0] === k), held = blows.filter(b => b[1]).length, li = make("li"), bar = make("div", "", "bar"), i = make("i"), u = make("u");
    bar.style.setProperty("--tone", TONE[k]); i.style.width = (blows.length ? held / blows.length * 100 : 0) + "%"; u.style.left = ours[k] * 100 + "%"; bar.append(i, u);
    li.append(make("span", s[0].toUpperCase() + s.slice(1)), bar, make("b", blows.length ? `${held} of ${blows.length}` : "none yet"));
    return li;
  }));
  rank("#firsts", count(played.flatMap(g => g.planted.slice(0, 1))), fateTag, "None yet.");
  rank("#laters", count(played.flatMap(g => g.planted.slice(1))), fateTag, "None yet.");
  const typed = got => count(mine.flatMap(g => g.words.filter(w => w[2] === got)));
  rank("#unknown", typed("unknown"), r => { const now = P.words().read(r.word); return make("span", now ? "on the list now" : r.more ? `it asked: ${r.more}?` : "no suggestion", "plain"); }, "None. Every word was on the list.");
  rank("#made", PRACTICE[P.number].map(([word, score]) => ({ word, times: 1, score })), r => make("span", String(r.score), "plain"), "");
  rank("#misfit", typed("misfit"), r => make("span", `fails “${P.clues[r.more].text.replace(/^that(’s)? /, "")}”`, "plain"), "None yet.");
}
function show() {
  $("#week").replaceChildren(...PUZZLES.map(p => {
    const l = make("label", "", "chip"), r = make("input"), n = games.filter(g => g.puzzle === p.number && !g.again).length;
    r.type = "radio"; r.name = "week"; r.checked = p === P; r.onchange = () => { P = p; draw(); };
    l.append(r, make("small", "#" + p.number), document.createTextNode(TOPIC[p.number] ?? p.open), make("span", many(n, "game"))); return l;
  }));
  draw(); $("#page").hidden = false;
}
async function load() {
  if (!key) return void ($("#sum").textContent = "This page only works from its private link.");
  try {
    const r = await fetch(FROM, { headers: { Authorization: `Bearer ${key}` } });
    if (r.status === 403) return void ($("#sum").textContent = "This link’s key isn’t right.");
    if (!r.ok) throw r.status;
    games = await r.json();
  } catch { return void ($("#sum").textContent = "The words didn’t load. Refresh to try again."); }
  const first = games.filter(g => !g.again), words = games.reduce((n, g) => n + g.words.length, 0);
  $("#sum").textContent = games.length ? `${many(first.length, "game")} so far, and ${many(words, "word")} typed. Refresh for the latest.` : "No one has played yet. Send the game to a friend, then refresh.";
  P = PUZZLES.map(p => [games.filter(g => g.puzzle === p.number).length, p]).sort((a, b) => b[0] - a[0])[0][1];      // open on the busiest puzzle
  show();
}
load();
}

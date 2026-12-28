"use strict";
/* Shows the words friends typed. The words sit behind a private key at the end of this page's link, so the page on its own shows nothing. */
{
const FROM = "https://dandelion-words.andrewburke225.workers.dev/games", key = decodeURIComponent(location.hash.slice(1));
const $ = s => document.querySelector(s);
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
/* Only the days that have come: the rest would give their words away. */
const come = p => p.number - Today.FIRST <= (Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) - Date.UTC(...Today.FROM)) / 864e5;
const NEW = []; for (let n = Days.FIRST; n <= Today.LAST && come({ number: n }); n++) NEW.push(n);      // the days that have files of their own
const collect = () => Modes.LIST.map(l => ({ ...l, puzzles: [...(l.id === "easy" ? PUZZLES : MORE_PUZZLES[l.id]).flatMap(p => (p.first ? [p.first, p] : [p])).filter(come), ...NEW.map(n => Days.puzzle(l.id, n))] }));      // saved games keep them apart by number: medium's #5 is 1005 and hard's is 2005
let LEVELS = collect();
const TONES = { easy: ["#FFD23F", "#6FCBEE", "#F6A545", "#D2DBF3", "#A8DA64"], medium: ["#6FCBEE", "#7DBB5A", "#C79BE0", "#F6A545", "#D2DBF3", "#A8DA64"], hard: ["#9FB6D8", "#D8A6E0", "#F6CE7A", "#F28A6A", "#FFB4CC", "#6FCBEE", "#A8DA64"] };
const TOPICS = { easy: "Food Animal Job Kitchen Sport Place Wear Cold Vehicle Sky Plant Body Buttons School Game Drink Toy Beach Music Animal Wheels Body Food Plant Party Bathroom Sport Sky Ocean Restaurant Backyard Baby Car Office Carnival Wedding Collecting Loud Purse Hotel Farm Tool",
  medium: "Buttons Cold School Plant Animal Kitchen Job Place Food Sport Wear Sky Vehicle Body Wheels Paper Camping Party Food Place Sport Job Wear Music Game Animal Body Toy Office Carnival Wedding Collecting Loud Purse Hotel Farm Tool Ocean Restaurant Backyard Baby Car",
  hard: "Vehicle Kitchen Place Cold Food Animal Sky Job Body School Buttons Wear Sport Plant Food Animal Bathroom Job Paper Game Drink School Toy Buttons Beach Wear Camping Plant Loud Purse Hotel Farm Tool Ocean Restaurant Backyard Baby Car Office Carnival Wedding Collecting" };
let L = LEVELS[0];
const idOf = (p, l = L) => p.id ?? l.base + p.number, topicOf = p => (p.topic ?? (p.id ? "New clues" : TOPICS[L.id].split(" ")[p.number - 1] ?? p.open)), more = () => DAY_WORDS[P.number]?.[L.id];      // a puzzle that got other clues after its day is there twice. more: what a newer day's own file has
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;
let games = [], P = L.puzzles[0];

/* Plays a saved game back: which seeds were up when the wind blew, and which held on. */
function replay(g) {
  const planted = g.words.filter(w => w[2] === "planted"), blows = [];
  for (let k = 0; k < g.gusts; k++) { const seed = planted.filter(w => w[1] <= k).at(-1); if (seed) blows.push([k, seed[3] > k]); }
  return { planted, blows, done: g.gusts === L.rounds, score: blows.reduce((sum, [k, held]) => sum + (held ? L.points[k] : 0), 0) };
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
const fateTag = r => { const s = make("span", r.more >= L.rounds ? "holds on to the end" : `blows away in ${L.id === "easy" ? L.stops[r.more] : "round " + (r.more + 1)}`); s.style.setProperty("--tone", TONES[L.id][r.more]); return s; };

function guess() {                                       // how many of the likely words hold on each round, out of those that reach it
  const fates = (more()?.likely ?? LIKELY[idOf(P)]).split(",").map(w => P.words().read(w.trim())?.fate ?? 0);
  return L.stops.map((_, k) => { const up = fates.filter(f => f >= k).length; return fates.filter(f => f > k).length / up; });
}
async function draw() {
  const now = P; await Days.words(P.number); if (now !== P) return;
  const mine = games.filter(g => g.puzzle === idOf(P)), first = mine.filter(g => !g.again), played = first.map(replay), done = played.filter(g => g.done);
  $("#line").textContent = `${P.open} ${P.clues.slice(0, -1).map(c => c.text).join(", ")}, and ${P.clues.at(-1).text}.`;
  $("#answer").textContent = `Answer: ${P.answer}`;
  const repeats = mine.length - first.length;
  $("#games").textContent = !mine.length ? "No one has played this one yet."
    : [first.length ? `${many(first.length, "game")}, ${done.length} finished.` : "Only repeats so far.", done.length ? `Average score: ${Math.round(done.reduce((s, g) => s + g.score, 0) / done.length)} out of 100.` : "", repeats ? `${many(repeats, "repeat")} not counted.` : ""].filter(Boolean).join(" ");
  $("#stats").hidden = !mine.length;
  const ours = guess();
  $("#split").replaceChildren(...L.stops.map((s, k) => {
    const blows = played.flatMap(g => g.blows).filter(b => b[0] === k), held = blows.filter(b => b[1]).length, li = make("li"), bar = make("div", "", "bar"), i = make("i"), u = make("u");
    bar.style.setProperty("--tone", TONES[L.id][k]); i.style.width = (blows.length ? held / blows.length * 100 : 0) + "%"; u.style.left = ours[k] * 100 + "%"; bar.append(i, u);
    li.append(make("span", Modes.name(s)), bar, make("b", blows.length ? `${held} of ${blows.length}` : "none yet"));
    return li;
  }));
  rank("#firsts", count(played.flatMap(g => g.planted.slice(0, 1))), fateTag, "None yet.");
  rank("#laters", count(played.flatMap(g => g.planted.slice(1))), fateTag, "None yet.");
  const typed = got => count(mine.flatMap(g => g.words.filter(w => w[2] === got)));
  rank("#unknown", typed("unknown"), r => { const now = P.words().read(r.word); return make("span", now ? "on the list now" : r.more ? `it asked: ${r.more}?` : "no suggestion", "plain"); }, "None. Every word was on the list.");
  rank("#made", (more()?.players ?? PRACTICE[idOf(P)]).map(([word, score]) => ({ word, times: 1, score })), r => make("span", String(r.score), "plain"), "");
  rank("#misfit", typed("misfit"), r => make("span", `fails “${P.clues[r.more].text.replace(/^that(’s)? /, "")}”`, "plain"), "None yet.");
}
const chip = (name, on, pick, ...inside) => { const l = make("label", "", "chip"), r = make("input"); r.type = "radio"; r.name = name; r.checked = on; r.onchange = pick; l.append(r, ...inside); return l; };
const played = (p, l) => games.filter(g => g.puzzle === idOf(p, l) && !g.again).length;
function show() {
  $("#levels").replaceChildren(...LEVELS.map(l => chip("levels", l === L, () => { L = l; P = busiest(l)[1]; show(); $("#levels :checked").focus(); }, document.createTextNode(l.name), make("span", many(l.puzzles.reduce((n, p) => n + played(p, l), 0), "game")))));
  $("#week").replaceChildren(...L.puzzles.map(p => chip("week", p === P, () => { P = p; draw(); }, make("small", "#" + p.number), document.createTextNode(topicOf(p)), make("span", many(played(p, L), "game")))));
  draw().then(() => { $("#page").hidden = false; });
}
const busiest = l => l.puzzles.map(p => [games.filter(g => g.puzzle === idOf(p, l)).length, p]).sort((a, b) => b[0] - a[0])[0];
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
  await Promise.all(NEW.map(Days.bring)); LEVELS = collect();
  [L, P] = LEVELS.map(l => [l, ...busiest(l)]).sort((a, b) => b[1] - a[1]).map(([l, , p]) => [l, p])[0];      // open on the busiest puzzle
  show();
}
load();
}

"use strict";
/* Draws the meadow: four seasons of scenery, the dandelion, its seeds and the wind.
   One art pixel is one canvas pixel, and the canvas is enlarged on screen, so everything stays crisp.

   The world is a row of 130-wide stretches of hills. Every other stretch is mirrored so the hills join up.
   Stretch 0 is the title, stretch HOME is where the rounds are played. */
const Meadow = (() => {
  const canvas = document.getElementById("meadow"), ctx = canvas.getContext("2d");
  const WIDE = 130, TALL = 110, HOME = 3, TITLE_TOP = 104;
  const DARK = "#2B2118", CX = 43, CY = 44, SLOTS = 24, TAU = Math.PI * 2;
  const SEASONS = ["spring", "summer", "fall", "winter"];
  const TITLE_B = 67, ROUND_B = 48;                      // how far the hills sit above the bottom edge
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  let t = 0;                                             // seconds, set by frame()
  const view = { u: 3, left: 0, cw: 132, ch: 283, all: 283 };   // ch: the rows of the picture. all: those, and the extra ground under them
  const cam = { x: 0, b: TITLE_B };
  const mod = (a, n) => ((a % n) + n) % n;
  const ease = (v, a, b) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };

  // ---------- small bitmaps
  const make = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); return c; };
  const mirrored = c => make(c.width, c.height, g => { g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); });
  const pair = c => [mirrored(c), c];                    // [even stretches, odd stretches]
  const shape = (g, parts, dx = 0, dy = 0) => {
    for (const [color, opacity, runs] of parts) {
      g.globalAlpha = opacity; g.fillStyle = color;
      for (let i = 0; i < runs.length; i += 3) g.fillRect(runs[i] + dx, runs[i + 1] + dy, runs[i + 2], 1);
    }
    g.globalAlpha = 1;
  };
  const SKY = ["#FFD23F", "#FFDC62", "#FFE68A", "#FFF0B5", "#E2A92A"];
  const open = [];                                       // true where the far wind can be seen: plain sky, no cloud or mountain
  const land = {}, planted = {}, strewn = {}, dressing = {}, sign = {};
  /* Paints the puzzle's number on the wooden sign: fresh wood first, then the digits, each pixel following the plank's slant. */
  const DIGITS = {"0":[56,76,198,198,198,100,56,0],"1":[24,56,24,24,24,24,126,0],"2":[124,198,14,60,120,224,254,0],"3":[126,12,24,60,6,198,124,0],"4":[28,60,108,204,254,12,12,0],"5":[252,192,252,6,6,198,124,0],"6":[60,96,192,252,198,198,124,0],"7":[254,198,12,24,48,48,48,0],"8":[120,196,228,120,158,134,124,0],"9":[124,198,198,126,6,12,120,0]};
  function numberOn(g, n) {
    const dot = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y + Math.round((x - 29.5) / 20 + 1e-9), 1, 1); };
    for (let x = 17; x < 43; x++) for (let y = 213; y < 220; y++) dot(x, y, "#C99455");
    const add = (rows, at, top, wide) => rows.forEach((r, y) => { for (let x = 0; x < wide; x++) if (r >> (wide - 1 - x) & 1) dot(at + x, top + y, "#4A2C14"); });
    const text = String(n), from = text.length > 2 ? 11 : 18 + (2 - text.length) * 4;
    if (text.length < 3) add([10, 31, 10, 31, 10], from, 214, 5);           // the #, smaller than the digits. Past 99 the number needs its room
    [...text].forEach((c, i) => add(DIGITS[c], from + 7 + 8 * i, 213, 8));
  }
  for (const s of SEASONS) {
    const colors = ART.colors[s].map((c, i) => (ART.colors.spring[i] === "#E2A92A" ? ART.sky[s] : c));
    land[s] = pair(make(WIDE, TALL, g => {
      let i = 0;
      const { rle } = ART.meadow;
      for (let n = 0; n < rle.length; n += 2) {
        let run = rle[n + 1];
        if (rle[n] >= 0) g.fillStyle = colors[rle[n]];
        while (run > 0) {
          const x = i % WIDE, w = Math.min(run, WIDE - x);
          if (rle[n] >= 0) g.fillRect(x, (i / WIDE) | 0, w, 1);
          if (s === "spring") for (let k = 0; k < w; k++) open.push(rle[n] < 0 || SKY.includes(ART.colors.spring[rle[n]]));
          i += w; run -= w;
        }
      }
    }));
    planted[s] = pair(make(WIDE, TALL, g => { shape(g, ART.leaves); if (s === "fall") shape(g, ART.litter); }));
    if (s === "fall") strewn[s] = pair(make(WIDE, TALL, g => shape(g, ART.litterFar)));
    dressing[s] = make(WIDE, 281, g => shape(g, ART.dressing[s]));
    sign[s] = make(WIDE, 281, g => shape(g, ART.sign[s]));
  }
  /* More ground, for screens that go on below the picture, like an iPhone's behind Safari's bottom bar. It carries on the way
     the picture does: the same flowers the other way round, a few more leaves in fall, and the snow's little marks in winter. */
  const under = {};
  const BITS = { fall: [[9, 9], [31, 21], [48, 6], [66, 26], [83, 12], [104, 19], [121, 8]], winter: [[14, 12], [43, 23], [71, 8], [98, 20], [118, 11]] };
  for (const s of SEASONS) under[s] = make(WIDE, 60, g => {
    if (BITS[s]) return BITS[s].forEach(([x, y], n) => {
      const [, , px, , , color] = ART.drift.fall[n % ART.drift.fall.length];
      g.fillStyle = s === "fall" ? color : "#BFCDEB";
      for (const [qx, qy] of s === "fall" ? px : [[0, 0], [2, 0], [1, 1]]) g.fillRect(x + qx, y + qy, 1, 1);
    });
    g.translate(WIDE, 0); g.scale(-1, 1); g.drawImage(dressing[s], 0, -216);
  });
  const sun = make(WIDE, TALL, g => shape(g, ART.sun));
  const streaks = make(60, 281, g => shape(g, [["#FFFFFF", 1, ART.front[0][2]]]));

  /* A single drifting seed, tilted into the wind, at any size. */
  const wisps = {};
  const wisp = size => (wisps[size] ||= make(Math.ceil(11 * size), Math.ceil(12 * size), g => {
    const on = new Set(ART.seed.map(([x, y]) => `${x},${y}`)), a = -38 * Math.PI / 180, w = 11 * size, h = 12 * size;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - w / 2) / size, dy = (y + 0.5 - h / 2) / size;
      const sx = Math.floor(dx * Math.cos(a) - dy * Math.sin(a) + 3.5), sy = Math.floor(dx * Math.sin(a) + dy * Math.cos(a) + 4);
      if (on.has(`${sx},${sy}`)) g.fillStyle = "#FFFFFF"; else if (sx === 3 && sy >= 4 && sy < 8) g.fillStyle = "#8A6A3A"; else continue;
      g.fillRect(x, y, 1, 1);
    }
  }));

  // ---------- the dandelion's seeds, worked out pixel by pixel
  const id = (x, y) => y * 1000 + x, xOf = k => k % 1000, yOf = k => (k / 1000) | 0;
  const HW = "#FFFFFF", H1 = "#EEE8F5", H2 = "#D3C9E6";
  const disk = (cx, cy, r) => { const out = new Set(); for (let y = Math.floor(cy - r) - 1; y <= cy + r + 2; y++) for (let x = Math.floor(cx - r) - 1; x <= cx + r + 2; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) out.add(id(x, y)); return out; };
  const shade = (x, y, R) => { const s = ((x + 0.5 - CX) * 0.55 + (y + 0.5 - CY) * 0.83) / R, even = (x + y) % 2 === 0; return s > 0.62 ? H2 : s > 0.5 ? (even ? H2 : H1) : s > 0.3 ? H1 : s > 0.22 ? (even ? H1 : HW) : HW; };
  const heart = disk(CX, CY, 2.4), ball = disk(CX, CY, 13);
  const slot = k => TAU * k / SLOTS;
  const near4 = k => [k + 1, k - 1, k + 1000, k - 1000];

  /* One seed at angle a: its stalk, its tuft, and the soft gaps inside a big tuft. The player's seed is the big one. */
  function seed(a, big) {
    const stalk = new Set(), tuft = new Set(), at = (r, b) => id(Math.floor(CX + r * Math.cos(b)), Math.floor(CY + r * Math.sin(b)));
    for (let r = 2.6; r <= 9; r += 0.3) stalk.add(at(r, a));
    const bx = CX + 9 * Math.cos(a), by = CY + 9 * Math.sin(a), px = (r, b) => id(Math.floor(bx + r * Math.cos(b)), Math.floor(by + r * Math.sin(b)));
    const long = big ? 7.6 : 6;
    for (const d of big ? [-0.95, -0.48, 0, 0.48, 0.95] : [-0.8, 0, 0.8]) {
      for (let r = 0; r <= long; r += 0.3) tuft.add(px(r, a + d));
      const e = px(long, a + d);
      tuft.add(e + 1).add(e + 1000);
      if (big) tuft.add(e - 1).add(e - 1000);
    }
    const gaps = new Set();
    if (big) for (let i = 0; i <= 40; i++) for (let r = 0; r <= 5.4; r += 0.3) { const k = px(r, a - 0.95 + 1.9 * i / 40); if (!tuft.has(k)) gaps.add(k); }
    for (const k of gaps) tuft.add(k);
    for (const k of tuft) stalk.delete(k);
    return { stalk, tuft, gaps };
  }
  const paint = px => make(WIDE, TALL, g => { for (const [k, c] of px) { g.fillStyle = c; g.fillRect(xOf(k), yOf(k), 1, 1); } });

  function drawMine(px, a) {
    const { stalk, tuft, gaps } = seed(a, true);
    for (const part of [stalk, tuft]) for (const k of part) for (const n of near4(k)) if (!stalk.has(n) && !tuft.has(n)) px.set(n, DARK);
    for (const k of stalk) px.set(k, "#FFF6D6");
    for (const k of tuft) px.set(k, gaps.has(k) ? "#CFC4E4" : HW);
  }
  /* Loose fluff near the middle, while the head is still fairly full. */
  function fluff(px, slots) {
    for (const k of slots) {
      if (k % 2 && k % 3) continue;
      const bx = CX + 5.6 * Math.cos(slot(k)), by = CY + 5.6 * Math.sin(slot(k));
      for (const d of [-0.7, 0, 0.7]) for (let r = 0; r <= 3.6; r += 0.4) {
        const x = Math.floor(bx + r * Math.cos(slot(k) + d)), y = Math.floor(by + r * Math.sin(slot(k) + d));
        px.set(id(x, y), shade(x, y, 14.5) === HW ? HW : H1);
      }
    }
  }
  const mineSlot = a => mod(Math.round(a / TAU * SLOTS), SLOTS);
  const full = (px, gold) => { for (const [c, , runs] of ART.head) for (let i = 0; i < runs.length; i += 3) for (let n = 0; n < runs[i + 2]; n++) px.set(id(runs[i] + n, runs[i + 1]), c === "#D99E22" ? gold : c); };

  function headPixels(f, season) {
    const px = new Map(), gold = ART.seedShade[season];
    if (f.packed) full(px, gold);
    else {
      const seeds = [...f.others].sort((a, b) => a - b).map(k => seed(slot(k), false)), solid = new Set();
      for (const s of seeds) { for (const k of s.stalk) solid.add(k); for (const k of s.tuft) solid.add(k); }
      for (const k of solid) if (!solid.has(k + 1001)) px.set(k + 1001, isSky(xOf(k) + 1, yOf(k) + 1) ? gold : "#4A3B6C");
      for (const s of seeds) for (const k of s.stalk) px.set(k, H2);
      if (f.others.size + (f.mine ? 1 : 0) > 12) fluff(px, f.mine ? [...f.others, mineSlot(f.mine.a)].sort((a, b) => a - b) : [...f.others].sort((a, b) => a - b));
      for (const s of seeds) for (const k of s.tuft) px.set(k, shade(xOf(k), yOf(k), 14.5) === HW ? HW : H1);
    }
    if (f.mine && !f.mine.hidden) drawMine(px, f.mine.a);
    for (const k of heart) { const d = xOf(k) + yOf(k) + 1 - CX - CY; px.set(k, d < -1.5 ? "#E2C892" : d > 1 ? "#A88446" : "#C9A86A"); }
    return px;
  }
  const isSky = (x, y) => { let n = 0, on = true; for (const run of ART.skyRuns[y] || [WIDE]) { n += run; if (x < n) return on; on = !on; } return on; };

  /* A seed turned to face angle b, spun about its own middle. */
  function loose(a, b, mine, flying, packed) {
    const mx = Math.round(9 * (Math.cos(a) - Math.cos(b))), my = Math.round(9 * (Math.sin(a) - Math.sin(b))), move = my * 1000 + mx;
    const s = seed(b, mine), px = new Map(), shift = set => new Set([...set].map(k => k + move));
    const stalk = packed && !flying && !mine ? new Set() : shift(s.stalk), tuft = shift(s.tuft), gaps = shift(s.gaps), body = new Set([...stalk, ...tuft]);
    if (mine) { for (const k of body) for (const n of near4(k)) if (!body.has(n)) px.set(n, DARK); }
    else if (flying) for (const k of body) if (!body.has(k + 1001)) px.set(k + 1001, "#7D63B8");
    for (const k of stalk) px.set(k, mine ? "#FFF6D6" : flying ? "#8A7F6A" : H2);
    for (const k of tuft) px.set(k, mine ? (gaps.has(k) ? "#CFC4E4" : HW) : flying || packed || shade(xOf(k), yOf(k), 14.5) === HW ? HW : H1);
    if (flying) for (const r of [2.6, 3.4, 4.2]) { const k = id(Math.floor(CX + r * Math.cos(b)), Math.floor(CY + r * Math.sin(b))) + move; px.set(k, "#6B4A2E").set(k + 1, "#6B4A2E"); }
    return paint(px);
  }

  // ---------- the flower itself
  const flower = { others: new Set(), mine: null, packed: true };
  let head = null, headFor = "", gust = null, landing = null;
  const season = () => layers[layers.length - 1].s;
  const touchHead = () => { headFor = ""; };
  function headNow() {
    const s = season();
    if (headFor !== s) { head = paint(headPixels(flower, s)); headFor = s; }
    return head;
  }
  const titleHead = make(WIDE, TALL, g => { for (const [c, , runs] of ART.head) { const shadow = c === "#D99E22" || c === "#4A3B6C"; g.globalAlpha = shadow ? 0.28 : 1; g.fillStyle = shadow ? DARK : c; for (let i = 0; i < runs.length; i += 3) g.fillRect(runs[i], runs[i + 1], runs[i + 2], 1); } });

  const OUT = "#1F4419", STEM = [[41, OUT], [42, "#7CC850"], [43, "#3E7D2E"], [44, OUT]];
  const drop = b => (b >= 6 ? 1 : 0);
  let calmFrom = 0;
  const calm = () => (still.matches ? 2 : ART.calm[Math.floor(mod(t - calmFrom, 3.8) / 3.8 * 12)]);
  const gustStep = () => Math.floor((t - gust.t0) * 10);
  const lean = () => (gust ? (still.matches ? 2 : ART.gust[Math.min(gustStep(), 59)]) : calm());

  /* Where a loose seed is, n steps after it let go. The wind gets hold of it slowly, then takes it. */
  function flight(go, i, step) {
    if (step < go) return [ART.gust[step], drop(ART.gust[step])];
    const n = step - go + 1, b = ART.gust[go];
    return [Math.round(b + 1.6 * n + 0.22 * n * n), Math.round(drop(b) - (0.55 + 0.12 * (i % 4)) * n + 2.2 * Math.sin(n * 0.55 + i) - 2.2 * Math.sin(i))];
  }

  function reset() {
    flower.others = new Set(Array.from({ length: SLOTS }, (_, k) => k));
    flower.mine = null; flower.packed = true; gust = null; landing = null;
    touchHead();
  }
  reset();

  /* Seeds land on a diagonal: 7 times in 10 up high, at 45 degrees give or take 10; otherwise down low, at 30 give or take 5. */
  function spot() {
    const high = Math.random() < 0.7, right = Math.random() < 0.5, wobble = (Math.random() * 2 - 1) * (high ? 10 : 5);
    const a = (high ? 45 + wobble : 30 + wobble) * Math.PI / 180;
    return mod(high ? (right ? -a : Math.PI + a) : (right ? a : Math.PI - a), TAU);
  }
  function plant(a) {
    flower.mine = { a };
    if (flower.packed) flower.others.delete(mineSlot(a));
    landing = still.matches ? null : { t0: t, art: loose(a, a, true, false, false) };
    if (landing) flower.mine.hidden = true;
    touchHead();
  }

  /* Which ordinary seeds go in this gust: the ones crowding the spot that has to stay clear, then whichever are packed closest. */
  function leavers(clearAt, gap, keep) {
    const apart = k => { const d = Math.abs(mod(slot(k) - clearAt + Math.PI, TAU) - Math.PI) * 360 / TAU; return d; };
    const go = [...flower.others].filter(k => apart(k) < gap), stay = [...flower.others].filter(k => apart(k) >= gap);
    while (stay.length > keep) {
      const tight = stay.map((k, i) => mod(stay[(i + 1) % stay.length] - stay[mod(i - 1, stay.length)], SLOTS) + Math.random() * 0.9);
      go.push(...stay.splice(tight.indexOf(Math.min(...tight)), 1));
    }
    return go;
  }

  /* Starts a gust. holds: does the player's seed stay on? nextSpot: where a new seed will land if it doesn't. */
  function blow({ holds, nextSpot, round }) {
    const before = { others: new Set(flower.others), mine: flower.mine, packed: flower.packed };
    const go = leavers(holds ? flower.mine.a : nextSpot ?? 0, [35, 50, 50, 360][round], [17, 11, 4, 0][round]).sort((a, b) => Math.cos(slot(b)) - Math.cos(slot(a)));
    const order = go.map(k => ({ a: slot(k), mine: false }));
    if (!holds) order.splice(2, 0, { a: before.mine.a, mine: true });
    // the packed middle loosens as the first seeds leave
    let inner = null;
    const count = before.others.size + 1;
    for (const k of go) flower.others.delete(k);
    flower.packed = false;
    if (!holds) flower.mine = null;
    if (count > 12) {
      const px = new Map(), clear = new Set(heart), mine = seed(before.mine.a, true);
      if (before.packed) { full(px, HW); for (const k of px.keys()) if (!ball.has(k)) px.delete(k); for (const k of flower.others) for (const q of seed(slot(k), false).tuft) px.set(q, HW); }
      else { fluff(px, [...before.others, mineSlot(before.mine.a)].sort((a, b) => a - b)); for (const k of flower.others) for (const q of seed(slot(k), false).tuft) clear.add(q); }
      for (const part of [mine.stalk, mine.tuft]) for (const k of part) { clear.add(k); for (const n of near4(k)) clear.add(n); }
      for (const k of clear) px.delete(k);
      inner = paint(px);
    }
    const flyers = order.map((s, i) => {
      const from = s.a / TAU * SLOTS, turn = mod(20 - from + 12, 24) - 12;
      return { ...s, i, go: 12 + 2 * i, faces: [0, 0.34, 0.67, 1].map((f, n) => loose(s.a, s.mine ? s.a + turn * f / SLOTS * TAU : slot(from + Math.round(turn * f)), s.mine, n > 0, before.packed)) };
    });
    gust = { t0: t, flyers, inner, phase: 0 };
    touchHead();
  }
  function settle() { gust = null; calmFrom = t - 3.8 / 12; }

  // ---------- the seasons, laid over one another as the wind sweeps them in
  let layers = [{ s: "spring" }];
  const HOW = { title: { steps: 16, fps: 16 / 1.4 }, ride: { steps: 15, fps: 12 }, gust: { steps: 14, fps: 10, slow: true } };
  const sweep = (s, how) => { layers.push({ s, how, t0: t }); touchHead(); };
  const stand = s => { layers = [{ s }]; touchHead(); };
  function edge(L) {                                     // how far a sweeping season has got, or null once it's here
    if (!L.how) return null;
    const h = HOW[L.how], step = Math.floor((t - L.t0) * h.fps);
    if (step >= h.steps || still.matches) return null;
    const k = step / h.steps, f = h.slow ? k * k * (3 - 2 * k) * 0.6 + k * 0.4 : k;
    return { x: -20 + (view.cw + 44) * f, step };
  }
  function clipTo(e) {
    const h = Math.ceil(view.ch / 21);
    ctx.beginPath();
    for (let q = 0; q * h < view.all; q++) { const x = Math.round((e.x + ART.jag[(q + e.step) % 22] / 3) / 2) * 2; if (x > 0) ctx.rect(0, q * h, x, h); }
    ctx.clip();
  }

  // ---------- drawing
  let onTitle = true, ride = null, resting = 0, dip = 0;       // dip: how much shorter the title's stem is, on short screens
  function drawLand(s, camX, top) {
    const { cw, ch, left } = view;
    ctx.fillStyle = ART.sky[s]; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = ART.ground[s]; ctx.fillRect(0, top + TALL - 1, cw, view.all);
    for (let k = Math.floor((camX - left) / WIDE); k <= Math.floor((camX - left + cw) / WIDE); k++) {
      const x = left + WIDE * k - camX, odd = mod(k, 2), titleHere = k === 0 && (onTitle || ride);
      ctx.drawImage(land[s][odd], x, top);
      if (k === HOME && s === "summer" && !onTitle && !ride) { drawFar(s, x, top); ctx.drawImage(sun, x, top); }
      if (titleHere || (k === HOME && !onTitle)) ctx.drawImage(planted[s][odd], x, top);
      else if (strewn[s]) ctx.drawImage(strewn[s][odd], x, top);
      if (k !== HOME || onTitle) ctx.drawImage(dressing[s], x, top - TITLE_TOP);
      if (titleHere) ctx.drawImage(sign[s], x, top - TITLE_TOP);
      if (view.all > ch) ctx.drawImage(under[s], x, top - TITLE_TOP + 281);
    }
    if (!onTitle && !ride) drawFar(s, left - camX + WIDE * HOME, top);
  }
  /* Gusty little curls: the far ones behind the mountains, the near ones in front. */
  let windAt = 0;
  const STREAKS = { far: [["long", 0, 19, 0.1], ["short", 4, 27, 0.35], ["long", 0, 32, 0.6], ["short", 2, 23, 0.8]], near: [["long", 0, 40, 0.25], ["short", 3, 56, 0.7]], extra: [["short", 6, 48, 0.5], ["long", 0, 64, 0.95]] };
  function curls(list, home, top, color, opacity, behind) {
    ctx.fillStyle = color; ctx.globalAlpha = opacity;
    const span = Math.max(160, view.cw + 40);
    for (let n = 0; n < Math.ceil(span / 160); n++) for (const [kind, x, y, f] of list) {
      const at = Math.floor(mod((windAt + f) * 160 + n * 160 + n * 37, span)) - 24 + x - (view.cw > 160 ? view.left : 0);
      for (const [px, py] of ART[kind]) {
        const sx = at + px, sy = y + py;
        if (behind) { const k = Math.floor(sx / WIDE), lx = mod(sx, WIDE); if (!open[sy * WIDE + (mod(k, 2) ? WIDE - 1 - lx : lx)]) continue; }
        ctx.fillRect(home + sx, top + sy, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  const drawFar = (s, home, top) => curls(STREAKS.far, home, top, ART.windFar[s], 1, true);

  function drawFalling(s, top) {                         // leaves in fall, snow in winter
    const list = ART.drift[s];
    if (!list || still.matches) return;
    const spread = view.cw > 150 ? Math.ceil(view.left / WIDE) : 0;
    for (const [k, delay, px, x, y, color] of list) {
      const long = 7 + 1.3 * k, dx = 18 + 9 * k;
      for (let n = -spread; n <= spread; n++) {
        const p = mod(t + delay + n * 2.3, long) / long, a = Math.min(1, p / 0.12, (1 - p) / 0.12);
        ctx.globalAlpha = a; ctx.fillStyle = color;
        const ox = view.left + n * WIDE + x + Math.round(-dx + 2 * dx * p), oy = top + y + Math.round(-60 + 120 * p);
        for (const [qx, qy] of px) ctx.fillRect(ox + qx, oy + qy, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  const drawStreaks = (x, y = 0, opacity = 0.85) => { ctx.globalAlpha = opacity; for (let q = y - 281; q < view.all; q += 281) if (q + 281 > 0) ctx.drawImage(streaks, Math.round(x), Math.round(q)); ctx.globalAlpha = 1; };

  function stemAt(x, top, b) {
    for (let y = 46 + drop(b); y < 80; y++) { const dx = Math.round(b * ((80 - y) / 34) ** 2); for (const [sx, c] of STEM) { ctx.fillStyle = c; ctx.fillRect(x + sx + dx, top + y, 1, 1); } }
  }
  function drawFlower(x, top) {
    const b = lean(), art = headNow();
    stemAt(x, top, b);
    ctx.drawImage(art, x + b, top + drop(b));
    if (landing) {
      const step = Math.floor((t - landing.t0) * 12);
      const [ox, oy] = [[-15, -13], [-9, -8], [-5, -4], [-2, -2]][step] || [0, 0];
      ctx.drawImage(landing.art, x + b + ox, top + drop(b) + oy);
    }
    if (!gust || still.matches) return;
    const step = gustStep();
    if (gust.inner && step < 19) { ctx.globalAlpha = step < 13 ? 1 : [0.75, 0.5, 0.25][(step - 13) >> 1]; ctx.drawImage(gust.inner, x + b, top + drop(b)); ctx.globalAlpha = 1; }
    for (const f of gust.flyers) {
      const [dx, dy] = flight(f.go, f.i, step);
      if (x + dx < view.cw + 60) ctx.drawImage(f.faces[step <= f.go ? 0 : Math.min(3, 1 + Math.floor((step - f.go - 1) / 3))], x + dx, top + dy);
    }
  }
  function drawTitleFlower(x, top) {                     // the long stem that ends in the o of Dandelion
    const b = calm(), hy = -18 + dip, foot = 92, bend = 12;
    for (let y = hy; y < foot; y++) { const dx = Math.round((b + bend) * ((foot - y) / (foot - hy)) ** 2); for (const [sx, c] of STEM) { ctx.fillStyle = c; ctx.fillRect(x + sx + 44 + dx, top + y, 1, 1); } }
    ctx.drawImage(titleHead, x + 87 + bend - 43 + b, top + hy - 44 + drop(b));
  }
  const DRIFT = [[0, -14, 10], [0.3, 32, 2], [0.55, 70, 8], [1, 146, -10]];
  function drawDrifters(top) {                           // a few seeds always crossing the title's sky
    if (still.matches) return;
    const low = Math.max(0, 282 - view.ch);              // on a short screen they keep below its top edge, which would slice them
    for (const [y, long, delay] of [[24, 15, 2], [40, 19, 11], [10, 22, 17]]) {
      const p = mod(t + delay, long) / long, i = DRIFT.findIndex(q => q[0] > p) - 1, [a, b] = [DRIFT[i], DRIFT[i + 1]], k = (p - a[0]) / (b[0] - a[0]);
      ctx.drawImage(wisp(1), view.left + Math.round(a[1] + (b[1] - a[1]) * k), top - TITLE_TOP + low + y + Math.round(a[2] + (b[2] - a[2]) * k));
    }
  }

  // ---------- the ride from the title into round 1
  const RIDE = 3.92;
  const curve = x => { let a = 0, b = 1, m = x; const f = (u, p, q) => 3 * (1 - u) ** 2 * u * p + 3 * (1 - u) * u * u * q + u ** 3; for (let i = 0; i < 24; i++) { m = (a + b) / 2; if (f(m, 0.4, 0.3) < x) a = m; else b = m; } return f(m, 0, 1); };
  function startRide(done) { ride = { t0: t, done, swept: season() === "spring", from: season() }; onTitle = false; }
  function moveCamera() {
    if (!ride) return;
    const k = Math.min(1, (t - ride.t0) / RIDE), e = still.matches ? 1 : curve(k);
    cam.x = WIDE * HOME * e; cam.b = TITLE_B - (TITLE_B - ROUND_B) * e;
    if (!ride.swept && t - ride.t0 > 1.08) { ride.swept = true; sweep("spring", "ride"); }
    if (k >= 1 || still.matches) { const { done } = ride; resting = t; ride = null; cam.x = WIDE * HOME; cam.b = ROUND_B; if (season() !== "spring") stand("spring"); done(); }
  }
  let lead = null;
  const FLOCK = [[0, 0, 14, 6], [-70, -80, 16, 3], [40, 70, 18, 3], [-110, 110, 20, 4], [60, -120, 22, 3], [-20, 190, 26, 3]];
  function drawFlock() {                                 // the seeds that ride along with you
    const since = ride ? t - ride.t0 : t - resting + RIDE;
    if (still.matches || since > RIDE + 1.2 || (!ride && !resting)) return;
    const s = since * 12 + 14, out = (view.cw - view.left) * 3 + 60;
    FLOCK.forEach(([dx, dy, from, size], m) => {
      if (s < from) return;
      const q = ease(s, from, from + 26);
      const x = 300 + (dx - 115) * q + 26 * Math.sin(s / (7 + m)) * q + out * ease(s, 53, 73), y = 250 + (20 + dy) * q + 22 * Math.sin(s / (4.5 + m * 0.6) + m) * q;
      const left = view.left + Math.round(x / 3), down = view.ch - 282 + Math.round(y / 3);
      if (size > 5) ctx.drawImage(lead ||= loose(slot(20), slot(20), false, true, false), left - 38, down - 22);   // the big one is a real dandelion seed
      else ctx.drawImage(wisp(size / 3), left, down);
    });
  }

  let lift = 0, lifting = null;                          // the camera tips down for the score, which raises the hills
  function raise(px, done) { lifting = { from: lift, to: Math.round(px / 3), t0: t, done }; }
  function moveLift() {
    if (!lifting) return;
    const k = still.matches ? 1 : Math.min(1, (t - lifting.t0) / 0.55);
    lift = lifting.from + (lifting.to - lifting.from) * ease(k, 0, 1);
    if (k >= 1) { const { done } = lifting; lifting = null; done?.(); }
  }

  /* The color of the very top of the sky, for the part of the screen only the browser can paint. It turns as the next season blows past the middle. */
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  function sky() {
    let c = rgb(ART.sky[layers[0].s]);
    for (const L of layers.slice(1)) { const e = edge(L), k = e ? ease(e.x / view.cw, 0.25, 0.75) : 1, to = rgb(ART.sky[L.s]); c = c.map((v, i) => v + (to[i] - v) * k); }
    return c.map(Math.round);
  }

  let last = 0;
  function frame(now) {
    const dt = now - last;
    last = t = now;
    windAt = mod(windAt + (still.matches ? 0 : dt / (gust && gustStep() < 34 ? 2.6 : 6)), 1000);
    moveCamera(); moveLift();
    if (landing && t - landing.t0 > 4 / 12) { landing = null; if (flower.mine) delete flower.mine.hidden; touchHead(); }
    while (layers.length > 1 && layers.some((L, i) => i && !edge(L))) layers = layers.slice(layers.findLastIndex((L, i) => i && !edge(L))).map((L, i) => (i ? L : { s: L.s }));

    // whole pixels go into the drawing, the leftover fraction moves the canvas itself, so the ride is smooth
    const camX = Math.floor(cam.x), b = cam.b + lift, fb = Math.floor(b), top = view.ch - 1 - fb - TALL, home = view.left - camX + WIDE * HOME;
    canvas.style.transform = `translate(${-(cam.x - camX) * view.u}px, ${-(b - fb) * view.u}px)`;
    layers.forEach((L, i) => {
      const e = i ? edge(L) : null;
      ctx.save();
      if (e) clipTo(e);
      drawLand(L.s, camX, top);
      ctx.restore();
    });
    const fronts = layers.map((L, i) => (i ? edge(L) : null)).filter(Boolean);
    if (!ride) for (const e of fronts) drawStreaks(e.x - 38);
    if (onTitle || ride) { if (onTitle) drawDrifters(top); drawTitleFlower(view.left - camX, top); }
    if (!onTitle) {
      if (!ride) { curls(STREAKS.near, home, top, "#FFFFFF", 0.55); if (gust) curls(STREAKS.extra, home, top, "#FFFFFF", 0.55); }
      drawFlower(home, top);
    }
    layers.forEach((L, i) => { const e = i ? edge(L) : null; if (!ART.drift[L.s] || (i < layers.length - 1 && !fronts.length)) return; ctx.save(); if (e) clipTo(e); drawFalling(L.s, top); ctx.restore(); });
    if (ride && !still.matches) {
      const s = Math.floor((t - ride.t0) * 12);
      if (s < 43) drawStreaks((-200 + (view.cw * 3 + 230) * (s % 13) / 13) / 3, (-60 + 37 * (Math.floor(s / 13) % 4)) / 3, 0.45);
      for (const e of fronts) drawStreaks(e.x - 43);
    }
    drawFlock();
  }

  /* height: where the picture's bottom edge goes. below: how much more ground there is under it. */
  function resize({ u, stageLeft, width, height, shorten, below = 0 }) {
    dip = shorten;
    const left = Math.ceil(stageLeft / u) + 1, ch = Math.ceil(height / u) + 2;
    Object.assign(view, { u, left, cw: left + Math.ceil((width - stageLeft) / u) + 2, ch, all: ch + Math.ceil(below / u) });
    canvas.width = view.cw; canvas.height = view.all;
    Object.assign(canvas.style, { width: view.cw * u + "px", height: view.all * u + "px", left: stageLeft - left * u + "px", top: height - (ch - 1) * u + "px" });
  }

  /* The picture on the share card: the flower as it stands, in the spring sun. */
  function photo(c) {
    const g = c.getContext("2d"), art = paint(headPixels({ ...flower, mine: flower.mine }, "spring"));
    g.fillStyle = ART.sky.spring; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(land.spring[1], 0, -3); g.drawImage(planted.spring[1], 0, -3);
    for (let y = 46; y < 80; y++) { const dx = Math.round(3 * ((80 - y) / 34) ** 2); for (const [sx, col] of STEM) { g.fillStyle = col; g.fillRect(sx + dx, y - 3, 1, 1); } }
    g.drawImage(art, 3, -3);
  }

  /* The picture on top of the vault's calendar: the meadow in any season, with the flower in full bloom and a little of whatever is falling. */
  function postcard(c, s, at = c.width / 2, from = 14) {
    const g = c.getContext("2d"), home = Math.round(at) - CX, head = paint(headPixels({ others: new Set(), mine: null, packed: true }, s));
    g.fillStyle = ART.sky[s]; g.fillRect(0, 0, c.width, c.height);
    for (let k = -1; k <= 1; k++) {
      const x = home + WIDE * k, odd = mod(k + 1, 2);
      g.drawImage(land[s][odd], x, -from);
      if (s === "summer" && !k) g.drawImage(sun, x, 5 - from);
      if (k) { if (strewn[s]) g.drawImage(strewn[s][odd], x, -from); g.drawImage(dressing[s], x, -from - TITLE_TOP); }
      else g.drawImage(planted[s][odd], x, -from);
    }
    for (let y = 46; y < 80; y++) for (const [sx, col] of STEM) { g.fillStyle = col; g.fillRect(home + sx, y - from, 1, 1); }
    g.drawImage(head, home, -from);
    for (const [n, , px, x, y, color] of ART.drift[s] ?? []) { g.fillStyle = color; for (const [qx, qy] of px) g.fillRect(mod(home + x + n * 47, c.width) + qx, mod(y + n * 23, c.height) + qy, 1, 1); }
  }

  return {
    number(n) { for (const s in sign) numberOn(sign[s].getContext("2d"), n); },
    frame, resize, reset, spot, plant, blow, settle, sweep, stand, startRide, raise, photo, postcard,
    get season() { return season(); },
    get sky() { return sky(); },
    get sweeping() { return layers.length > 1; },
    /* How far the title's words have ridden, in stage pixels. */
    get travel() { return [-cam.x * 3, (TITLE_B - cam.b) * 3]; },
    /* How far the head has leaned, in stage pixels, and where the player's own loose seed is. */
    get sway() { const b = lean(); return [b * 3, drop(b) * 3]; },
    get lost() { const f = gust?.flyers.find(q => q.mine); if (!f) return null; const [x, y] = flight(f.go, f.i, gustStep()); return [x * 3, y * 3]; },
    get step() { return gust ? gustStep() : 0; },
    get landed() { return !landing; },
    home() { onTitle = true; ride = null; resting = 0; lift = 0; lifting = null; cam.x = 0; cam.b = TITLE_B; reset(); },
    arrive(s) { onTitle = false; ride = null; cam.x = WIDE * HOME; cam.b = ROUND_B; stand(s); },
    flower, touchHead,
  };
})();

"use strict";
/* Draws the meadow: four seasons of scenery, the dandelion, its seeds and the wind. The other levels' places are pictures of their own (places.js), put in its stead.
   One art pixel is one canvas pixel, and the canvas is enlarged on screen, so everything stays crisp.

   The world is a row of 130-wide stretches of hills. Every other stretch is mirrored so the hills join up.
   Stretch 0 is the title, stretch HOME is where the rounds are played.

   How it all looks is up to the look being worn: the meadow's own, or a skin's. Where things are, when they move and how the flower
   behaves is the same in every look. A look may use finer pixels than the art's (fine), and then its pictures say how big they are (wide, tall). */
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
  let look = null;                                       // the one being worn
  /* Draws a picture. pad: how much room it has around it for a glow. takes: a few versions of the same drawing that take turns, so a hand-drawn line can live a little. */
  function put(img, x, y, g = ctx) {
    if (img.takes) img = img.takes[still.matches ? 0 : Math.floor(t * 3.4) % img.takes.length];
    const pad = img.pad ?? 0;
    g.drawImage(img, x - pad, y - pad, img.wide ?? img.width, img.tall ?? img.height);
  }
  const make = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); return c; };
  const mirrored = c => make(c.width, c.height, g => { g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); });
  const pair = c => [mirrored(c), c];                    // [even stretches, odd stretches]
  /* A picture for every season, each drawn the first time it's needed. */
  const perSeason = draw => { const o = {}; for (const s of SEASONS) { let made; Object.defineProperty(o, s, { enumerable: true, get: () => (made ??= draw(s)) }); } return o; };
  const shape = (g, parts, dx = 0, dy = 0) => {
    for (const [color, opacity, runs] of parts) {
      g.globalAlpha = opacity; g.fillStyle = color;
      for (let i = 0; i < runs.length; i += 3) g.fillRect(runs[i] + dx, runs[i + 1] + dy, runs[i + 2], 1);
    }
    g.globalAlpha = 1;
  };
  const SKY = ["#FFD23F", "#FFDC62", "#FFE68A", "#FFF0B5", "#E2A92A"];
  const open = [];                                       // true where the far wind can be seen: plain sky, no cloud or mountain
  /* Which part of the scenery each pixel of a stretch belongs to: 0 4 9 14 6 sky, 1 2 3 cloud, 1 5 snow (from row 17), 7 10 light and 8 dark mountain face behind,
     12 13 15 light and 11 dark in front, 16 17 18 far hill, 19 to 22 middle hill, 23 24 25 ground, 26 to 29 flowers. */
  const parts = [];
  for (let n = 0, { rle } = ART.meadow; n < rle.length; n += 2) for (let k = 0; k < rle[n + 1]; k++) { parts.push(rle[n]); open.push(rle[n] < 0 || SKY.includes(ART.colors.spring[rle[n]])); }
  /* Paints the puzzle's number on the wooden sign: fresh wood first, then the digits, each pixel following the plank's slant. */
  const DIGITS = {"0":[56,76,198,198,198,100,56,0],"1":[24,56,24,24,24,24,126,0],"2":[124,198,14,60,120,224,254,0],"3":[126,12,24,60,6,198,124,0],"4":[28,60,108,204,254,12,12,0],"5":[252,192,252,6,6,198,124,0],"6":[60,96,192,252,198,198,124,0],"7":[254,198,12,24,48,48,48,0],"8":[120,196,228,120,158,134,124,0],"9":[124,198,198,126,6,12,120,0]};
  function numberOn(g, n, wood = "#C99455", ink = "#4A2C14") {
    const dot = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y + Math.round((x - 29.5) / 20 + 1e-9), 1, 1); };
    for (let x = 17; x < 43; x++) for (let y = 213; y < 220; y++) dot(x, y, wood);
    const add = (rows, at, top, wide) => rows.forEach((r, y) => { for (let x = 0; x < wide; x++) if (r >> (wide - 1 - x) & 1) dot(at + x, top + y, ink); });
    const text = String(n), from = text.length > 2 ? 11 : 18 + (2 - text.length) * 4;
    if (text.length < 3) add([10, 31, 10, 31, 10], from, 214, 5);           // the #, smaller than the digits. Past 99 the number needs its room
    [...text].forEach((c, i) => add(DIGITS[c], from + 7 + 8 * i, 213, 8));
  }
  /* More ground, for screens that go on below the picture, like an iPhone's behind Safari's bottom bar. It carries on the way
     the picture does: the same flowers the other way round, a few more leaves in fall, and the snow's little marks in winter. */
  const BITS = { fall: [[9, 9], [31, 21], [48, 6], [66, 26], [83, 12], [104, 19], [121, 8]], winter: [[14, 12], [43, 23], [71, 8], [98, 20], [118, 11]] };
  /* A look made of pixels. As it is, this is the meadow's own. A skin can bring
     tint(color, part, season): other colors for the same shapes, finish(picture, part): something to do to each finished picture, such as a glow,
     hills(season): its own scenery, and anything else to put in place of what's here. */
  function pixels({ tint = c => c, finish = c => c, hills, ...own } = {}) {
    const shapes = (g, list, part, s) => shape(g, list.map(([c, o, runs]) => [tint(c, part, s), o, runs]));
    const land = perSeason(s => {
      const colors = ART.colors[s].map((c, i) => (ART.colors.spring[i] === "#E2A92A" ? ART.sky[s] : c));
      return hills?.(s) ?? pair(make(WIDE, TALL, g => parts.forEach((p, i) => { if (p >= 0) { g.fillStyle = colors[p]; g.fillRect(i % WIDE, (i / WIDE) | 0, 1, 1); } })));
    });
    const planted = perSeason(s => pair(make(WIDE, TALL, g => { shapes(g, ART.leaves, "leaves", s); if (s === "fall") shapes(g, ART.litter, "litter", s); })).map(c => finish(c, "leaves", s)));
    const strewn = perSeason(s => (s === "fall" ? pair(make(WIDE, TALL, g => shapes(g, ART.litterFar, "litter", s))).map(c => finish(c, "litter", s)) : null));
    const plain = perSeason(s => make(WIDE, 281, g => shapes(g, ART.dressing[s], "dressing", s))), dressing = perSeason(s => finish(plain[s], "dressing", s));
    const under = perSeason(s => finish(make(WIDE, 60, g => {
      if (BITS[s]) return BITS[s].forEach(([x, y], n) => {
        const [, , px, , , color] = ART.drift.fall[n % ART.drift.fall.length];
        g.fillStyle = tint(s === "fall" ? color : "#BFCDEB", "litter", s);
        for (const [qx, qy] of s === "fall" ? px : [[0, 0], [2, 0], [1, 1]]) g.fillRect(x + qx, y + qy, 1, 1);
      });
      g.translate(WIDE, 0); g.scale(-1, 1); g.drawImage(plain[s], 0, -216);
    }), "dressing", s));
    /* The sign, with the day's number on it. */
    const bare = perSeason(s => make(WIDE, 281, g => shapes(g, ART.sign[s], "sign", s)));
    const numbered = n => perSeason(s => { numberOn(bare[s].getContext("2d"), n, tint("#C99455", "sign", s), tint("#4A2C14", "sign", s)); return finish(bare[s], "sign", s); });
    let sign = numbered(1);
    /* A single drifting seed, tilted into the wind, at any size. */
    const wisps = {};
    const wisp = size => (wisps[size] ||= finish(make(Math.ceil(11 * size), Math.ceil(12 * size), g => {
      const on = new Set(ART.seed.map(([x, y]) => `${x},${y}`)), a = -38 * Math.PI / 180, w = 11 * size, h = 12 * size;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x + 0.5 - w / 2) / size, dy = (y + 0.5 - h / 2) / size;
        const sx = Math.floor(dx * Math.cos(a) - dy * Math.sin(a) + 3.5), sy = Math.floor(dx * Math.sin(a) + dy * Math.cos(a) + 4);
        if (on.has(`${sx},${sy}`)) g.fillStyle = tint("#FFFFFF", "wisp"); else if (sx === 3 && sy >= 4 && sy < 8) g.fillStyle = tint("#8A6A3A", "wisp"); else continue;
        g.fillRect(x, y, 1, 1);
      }
    }), "wisp"));
    const paint = (px, part = "seed") => finish(make(WIDE, TALL, g => { for (const [k, c] of px) { g.fillStyle = tint(c, part); g.fillRect(xOf(k), yOf(k), 1, 1); } }), part);
    return {
      fine: () => 1, sky: ART.sky, ground: ART.ground, windFar: ART.windFar, windNear: "#FFFFFF",
      land, planted, strewn, dressing, under, wisp,
      get sign() { return sign; }, number(n) { sign = numbered(n); },
      sun: finish(make(WIDE, TALL, g => shapes(g, ART.sun, "sun", "summer")), "sun"),
      streaks: finish(make(60, 281, g => shape(g, [[tint("#FFFFFF", "streaks"), 1, ART.front[0][2]]])), "streaks"),
      head: (flower, s) => paint(headPixels(flower, s)),
      titleHead: finish(make(WIDE, TALL, g => { for (const [c, , runs] of ART.head) { const shadow = c === "#D99E22" || c === "#4A3B6C"; g.globalAlpha = shadow ? 0.28 : 1; g.fillStyle = shadow ? tint(DARK, "titleShadow") : tint(c, "seed"); for (let i = 0; i < runs.length; i += 3) g.fillRect(runs[i], runs[i + 1], runs[i + 2], 1); } }), "seed"),
      loose: (...how) => paint(loosePixels(...how), "loose"),
      inner: (...how) => paint(innerPixels(...how)),
      /* The stem, from one row down to the foot. bow(row): how far the wind bends it there. */
      stem(g, x, top, from, foot, bow) { for (let y = from; y < foot; y++) { const dx = Math.round(bow(y)); for (const [sx, c] of STEM) { g.fillStyle = tint(c, "stem"); g.fillRect(x + sx + dx, top + y, 1, 1); } } },
      /* One leaf or snowflake. */
      bit(g, s, px, color, x, y) { g.fillStyle = tint(color, "drift", s); for (const [qx, qy] of px) g.fillRect(x + qx, y + qy, 1, 1); },
      ...own,
    };
  }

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
  const full = (px, gold, plum = "#4A3B6C") => { for (const [c, , runs] of ART.head) for (let i = 0; i < runs.length; i += 3) for (let n = 0; n < runs[i + 2]; n++) px.set(id(runs[i] + n, runs[i + 1]), c === "#D99E22" ? gold : c === "#4A3B6C" ? plum : c); };

  function headPixels(f, season) {
    const px = new Map(), place = look.places ? null : Places.of(season), gold = place?.shade ?? ART.seedShade[season] ?? ART.seedShade.spring, plum = place?.shade ?? "#4A3B6C";
    if (f.packed) full(px, gold, plum);
    else {
      const seeds = [...f.others].sort((a, b) => a - b).map(k => seed(slot(k), false)), solid = new Set();
      for (const s of seeds) { for (const k of s.stalk) solid.add(k); for (const k of s.tuft) solid.add(k); }
      for (const k of solid) if (!solid.has(k + 1001)) px.set(k + 1001, isSky(xOf(k) + 1, yOf(k) + 1) ? gold : plum);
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
  function loosePixels(a, b, mine, flying, packed) {
    const mx = Math.round(9 * (Math.cos(a) - Math.cos(b))), my = Math.round(9 * (Math.sin(a) - Math.sin(b))), move = my * 1000 + mx;
    const s = seed(b, mine), px = new Map(), shift = set => new Set([...set].map(k => k + move));
    const stalk = packed && !flying && !mine ? new Set() : shift(s.stalk), tuft = shift(s.tuft), gaps = shift(s.gaps), body = new Set([...stalk, ...tuft]);
    if (mine) { for (const k of body) for (const n of near4(k)) if (!body.has(n)) px.set(n, DARK); }
    else if (flying) for (const k of body) if (!body.has(k + 1001)) px.set(k + 1001, "#7D63B8");
    for (const k of stalk) px.set(k, mine ? "#FFF6D6" : flying ? "#8A7F6A" : H2);
    for (const k of tuft) px.set(k, mine ? (gaps.has(k) ? "#CFC4E4" : HW) : flying || packed || shade(xOf(k), yOf(k), 14.5) === HW ? HW : H1);
    if (flying) for (const r of [2.6, 3.4, 4.2]) { const k = id(Math.floor(CX + r * Math.cos(b)), Math.floor(CY + r * Math.sin(b))) + move; px.set(k, "#6B4A2E").set(k + 1, "#6B4A2E"); }
    return px;
  }

  // ---------- the flower itself
  const flower = { others: new Set(), mine: null, packed: true };
  let head = null, headFor = "", gust = null, landing = null;
  const season = () => layers[layers.length - 1].s;
  const touchHead = () => { headFor = ""; };
  function headNow() {
    const s = season();
    if (headFor !== s) { head = look.head(flower, s); headFor = s; }
    return head;
  }

  const OUT = "#1F4419", STEM = [[41, OUT], [42, "#7CC850"], [43, "#3E7D2E"], [44, OUT]];
  const drop = b => (b >= 6 ? 1 : 0);
  let calmFrom = 0;
  const calm = () => (still.matches ? 2 : ART.calm[Math.floor(mod(t - calmFrom, 3.8) / 3.8 * 12)]);
  const gustStep = () => Math.floor((t - gust.t0) * 10);
  const lean = () => (gust ? (still.matches ? 2 : ART.gust[Math.min(gustStep(), 59)]) : calm());
  /* The same wind, a moment ago: it gets to things farther along a little later. */
  function leaned(late) { const q = t - late; return gust && q >= gust.t0 ? ART.gust[Math.min(Math.floor((q - gust.t0) * 10), 59)] : ART.calm[Math.floor(mod(q - calmFrom, 3.8) / 3.8 * 12)]; }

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
    landing = still.matches ? null : { t0: t, art: look.loose(a, a, true, false, false) };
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

  /* The packed middle, which loosens as the first seeds leave. before: the flower as it was. stay: the ordinary seeds that hold on. */
  function innerPixels(before, stay) {
    const px = new Map(), clear = new Set(heart), mine = seed(before.mine.a, true);
    if (before.packed) { full(px, HW); for (const k of px.keys()) if (!ball.has(k)) px.delete(k); for (const k of stay) for (const q of seed(slot(k), false).tuft) px.set(q, HW); }
    else { fluff(px, [...before.others, mineSlot(before.mine.a)].sort((a, b) => a - b)); for (const k of stay) for (const q of seed(slot(k), false).tuft) clear.add(q); }
    for (const part of [mine.stalk, mine.tuft]) for (const k of part) { clear.add(k); for (const n of near4(k)) clear.add(n); }
    for (const k of clear) px.delete(k);
    return px;
  }

  /* How many ordinary seeds each gust leaves, and how much room it clears around the player's, in games of four, five and six rounds. */
  const LEFT = { 4: [17, 11, 4, 0], 5: [19, 14, 9, 4, 0], 6: [20, 16, 12, 8, 4, 0] }, ROOM = { 4: [35, 50, 50, 360], 5: [32, 42, 50, 50, 360], 6: [30, 36, 46, 50, 50, 360] };
  /* Starts a gust. holds: does the player's seed stay on? nextSpot: where a new seed will land if it doesn't. of: how many rounds there are. */
  function blow({ holds, nextSpot, round, of = 4 }) {
    const before = { others: new Set(flower.others), mine: flower.mine, packed: flower.packed };
    const go = leavers(holds ? flower.mine.a : nextSpot ?? 0, ROOM[of][round], LEFT[of][round]).sort((a, b) => Math.cos(slot(b)) - Math.cos(slot(a)));
    const order = go.map(k => ({ a: slot(k), mine: false }));
    if (!holds) order.splice(2, 0, { a: before.mine.a, mine: true });
    const count = before.others.size + 1;
    for (const k of go) flower.others.delete(k);
    flower.packed = false;
    if (!holds) flower.mine = null;
    const inner = count > 12 ? look.inner(before, flower.others) : null;
    const flyers = order.map((s, i) => {
      const from = s.a / TAU * SLOTS, turn = mod(20 - from + 12, 24) - 12;
      return { ...s, i, go: 12 + 2 * i, faces: [0, 0.34, 0.67, 1].map((f, n) => look.loose(s.a, s.mine ? s.a + turn * f / SLOTS * TAU : slot(from + Math.round(turn * f)), s.mine, n > 0, before.packed)) };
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
  /* The edge is ragged: a row of steps, each this tall, and this far across. */
  const stepTall = () => Math.ceil(view.ch / 21), stepWide = (e, q) => Math.round((e.x + ART.jag[(q + e.step) % 22] / 3) / 2) * 2;
  function clipTo(e) {
    if (look.edge) { ctx.beginPath(); look.edge(ctx, e, view); return ctx.clip(); }
    const h = stepTall();
    ctx.beginPath();
    for (let q = 0; q * h < view.all; q++) { const x = stepWide(e, q); if (x > 0) ctx.rect(0, q * h, x, h); }
    ctx.clip();
  }

  // ---------- drawing
  let onTitle = true, ride = null, resting = 0, dip = 0;       // dip: how much shorter the title's stem is, on short screens
  let petOut = true;                                     // each place has a small animal
  const skyOf = s => look.sky[s] ?? Places.of(s)?.sky;
  /* A place's own picture, put up side by side, every other one mirrored. camX, top and v say where, the way a skin's backdrop is told. Until it has arrived there's its sky and its ground.
     between: something to draw after the sky and before the picture, for skins whose pictures leave the sky open. */
  function putPlace(s, camX, top, v, g = ctx, between = null) {
    const x = v.left - camX + WIDE * HOME - Places.ROUNDS, y = top - Places.OVER, pics = Places.drawn(s)?.pics;
    g.fillStyle = skyOf(s); g.fillRect(0, 0, v.cw, v.all);
    g.fillStyle = look.ground[s] ?? Places.of(s).ground; g.fillRect(0, y + Places.TALL - 1, v.cw, v.all);
    if (look.places) look.backdrop(g, s, camX, top, v);
    between?.();
    if (pics) for (let k = Math.floor(-x / Places.WIDE); x + Places.WIDE * k < v.cw; k++) {
      const at = x + Places.WIDE * k, odd = mod(k, 2);
      if (!odd || pics[1]) { put(pics[odd], at, y, g); continue; }
      const c = pics[0], q = c.width / Places.WIDE;       // a skin's are big, so there's only the one, turned over as it's drawn. Its lettering is turned back
      g.save(); g.translate(at + Places.WIDE, 0); g.scale(-1, 1); put(c, 0, y, g); g.restore();
      for (const [fx, fy, w, h] of Places.of(s).flips ?? []) if (fy + h <= c.tall) g.drawImage(c, fx * q, fy * q, w * q, h * q, at + Places.WIDE - fx - w, y + fy, w, h);
    }
    if (v !== view) hang(s, x, y, v, g);
  }
  /* China's lanterns, in front of everything that far back. Only the wind in the game itself moves them, not in a small picture. */
  function hang(s, x, y, v, g) { for (let k = Math.floor(-x / Places.WIDE); x + Places.WIDE * k < v.cw; k++) Places.hang(g, s, x + Places.WIDE * k, y, v, mod(k, 2), v === view && !still.matches ? leaned : null, look.smooth); }
  function drawPlace(s, camX, top) {
    const p = Places.of(s), home = view.left - camX + WIDE * HOME, x = home - Places.ROUNDS, y = top - Places.OVER, far = !onTitle && !ride, wind = look.places && look.windFar[s];
    putPlace(s, camX, top, view, ctx, far && wind ? () => curls(STREAKS.far, home, top, wind, 1) : null);
    const pet = petOut && Places.drawn(s)?.pet;
    if (pet) { put(pet, x + p.beast[3], y + p.beast[4]); Places.flutter(ctx, s, x + p.beast[3], y + p.beast[4], still.matches ? null : leaned, windAt, look.smooth ? view.fine : 0); }
    if (!onTitle) put(look.planted.spring[1], home, top);
    if (onTitle || ride) { put(look.planted.spring[0], view.left - camX, top); const sign = Places.sign(s, number, look.numbered); if (sign) put(sign, view.left - camX + 8, top - TITLE_TOP + 200); }
    if (far && p.open && !look.places) curls(STREAKS.far, home, top, p.curl, 0.8, (sx, sy) => { const w = Places.WIDE, at = sx + Places.ROUNDS, k = Math.floor(at / w), lx = mod(at, w), ly = sy + Places.OVER; return ly >= 0 && ly < Places.TALL && p.open[ly * w + (mod(k, 2) ? w - 1 - lx : lx)]; });
    hang(s, x, y, view, ctx);
  }
  function drawLand(s, camX, top) {
    if (Places.of(s)) return drawPlace(s, camX, top);
    const { cw, ch, left } = view;
    ctx.fillStyle = look.sky[s]; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = look.ground[s]; ctx.fillRect(0, top + TALL - 1, cw, view.all);
    look.backdrop?.(ctx, s, camX, top, view);            // what a skin keeps behind the hills
    for (let k = Math.floor((camX - left) / WIDE); k <= Math.floor((camX - left + cw) / WIDE); k++) {
      const x = left + WIDE * k - camX, odd = mod(k, 2), titleHere = k === 0 && (onTitle || ride);
      put(look.land[s][odd], x, top);
      if (k === HOME && s === "summer" && !onTitle && !ride && look.sun) { drawFar(s, x, top); put(look.sun, x, top); }
      if (titleHere || (k === HOME && !onTitle)) put(look.planted[s][odd], x, top);
      else if (look.strewn[s]) put(look.strewn[s][odd], x, top);
      if (k !== HOME || onTitle) put(look.dressing[s], x, top - TITLE_TOP);
      if (titleHere) put(look.sign[s], x, top - TITLE_TOP);
      if (view.all > ch) put(look.under[s], x, top - TITLE_TOP + 281);
    }
    if (!onTitle && !ride) drawFar(s, left - camX + WIDE * HOME, top);
  }
  /* Gusty little curls: the far ones behind the mountains, the near ones in front. */
  let windAt = 0;
  const STREAKS = { far: [["long", 0, 19, 0.1], ["short", 4, 27, 0.35], ["long", 0, 32, 0.6], ["short", 2, 23, 0.8]], near: [["long", 0, 40, 0.25], ["short", 3, 56, 0.7]], extra: [["short", 6, 48, 0.5], ["long", 0, 64, 0.95]] };
  function curls(list, home, top, color, opacity, behind) {
    if (look.curls) return look.curls(ctx, list, home, top, opacity, behind, windAt, view);
    ctx.fillStyle = color; ctx.globalAlpha = opacity;
    const span = Math.max(160, view.cw + 40);
    for (let n = 0; n < Math.ceil(span / 160); n++) for (const [kind, x, y, f] of list) {
      const at = Math.floor(mod((windAt + f) * 160 + n * 160 + n * 37, span)) - 24 + x - (view.cw > 160 ? view.left : 0);
      for (const [px, py] of ART[kind]) {
        const sx = at + px, sy = y + py;
        if (behind instanceof Function) { if (!behind(sx, sy)) continue; }
        else if (behind) { const k = Math.floor(sx / WIDE), lx = mod(sx, WIDE); if (!open[sy * WIDE + (mod(k, 2) ? WIDE - 1 - lx : lx)]) continue; }
        ctx.fillRect(home + sx, top + sy, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
  const drawFar = (s, home, top) => curls(STREAKS.far, home, top, look.windFar[s], 1, true);

  function drawFalling(s, top) {                         // leaves in fall, snow in winter
    (look.air ?? Places.air)(ctx, s, t, view.left - Math.floor(cam.x) + WIDE * HOME - Places.ROUNDS, top - Places.OVER, view, still.matches);
    const list = ART.drift[s] ?? Places.falls(s);
    if (!list || still.matches) return;
    const spread = view.cw > 150 ? Math.ceil(view.left / WIDE) : 0;
    for (const [k, delay, px, x, y, color] of list) {
      const long = 7 + 1.3 * k, dx = 18 + 9 * k;
      for (let n = -spread; n <= spread; n++) {
        const p = mod(t + delay + n * 2.3, long) / long, a = Math.min(1, p / 0.12, (1 - p) / 0.12);
        ctx.globalAlpha = a;
        look.bit(ctx, s, px, color, view.left + n * WIDE + x + Math.round(-dx + 2 * dx * p), top + y + Math.round(-60 + 120 * p), p);
      }
    }
    ctx.globalAlpha = 1;
  }
  const drawStreaks = (x, y = 0, opacity = 0.85) => { ctx.globalAlpha = opacity; for (let q = y - 281; q < view.all; q += 281) if (q + 281 > 0) put(look.streaks, Math.round(x), Math.round(q)); ctx.globalAlpha = 1; };

  function drawFlower(x, top) {
    const b = lean(), art = headNow();
    look.stem(ctx, x, top, 46 + drop(b), 80, y => b * ((80 - y) / 34) ** 2);
    put(art, x + b, top + drop(b));
    if (landing) {
      const step = Math.floor((t - landing.t0) * 12);
      const [ox, oy] = [[-15, -13], [-9, -8], [-5, -4], [-2, -2]][step] || [0, 0];
      put(landing.art, x + b + ox, top + drop(b) + oy);
    }
    if (!gust || still.matches) return;
    const step = gustStep();
    if (gust.inner && step < 19) { ctx.globalAlpha = step < 13 ? 1 : [0.75, 0.5, 0.25][(step - 13) >> 1]; put(gust.inner, x + b, top + drop(b)); ctx.globalAlpha = 1; }
    for (const f of gust.flyers) {
      const [dx, dy] = flight(f.go, f.i, step);
      if (x + dx < view.cw + 60) put(f.faces[step <= f.go ? 0 : Math.min(3, 1 + Math.floor((step - f.go - 1) / 3))], x + dx, top + dy);
    }
  }
  function drawTitleFlower(x, top) {                     // the long stem that ends in the o of Dandelion
    const b = calm(), hy = -18 + dip, foot = 92, bend = 12;
    look.stem(ctx, x + 44, top, hy, foot, y => (b + bend) * ((foot - y) / (foot - hy)) ** 2);
    put(look.titleHead, x + 87 + bend - 43 + b, top + hy - 44 + drop(b));
  }
  const DRIFT = [[0, -14, 10], [0.3, 32, 2], [0.55, 70, 8], [1, 146, -10]];
  function drawDrifters(top) {                           // a few seeds always crossing the title's sky
    if (still.matches) return;
    const low = Math.max(0, 282 - view.ch);              // on a short screen they keep below its top edge, which would slice them
    for (const [y, long, delay] of [[24, 15, 2], [40, 19, 11], [10, 22, 17]]) {
      const p = mod(t + delay, long) / long, i = DRIFT.findIndex(q => q[0] > p) - 1, [a, b] = [DRIFT[i], DRIFT[i + 1]], k = (p - a[0]) / (b[0] - a[0]);
      put(look.wisp(1), view.left + Math.round(a[1] + (b[1] - a[1]) * k), top - TITLE_TOP + low + y + Math.round(a[2] + (b[2] - a[2]) * k));
    }
  }

  // ---------- the ride from the title into round 1
  const RIDE = 3.92;
  const curve = x => { let a = 0, b = 1, m = x; const f = (u, p, q) => 3 * (1 - u) ** 2 * u * p + 3 * (1 - u) * u * u * q + u ** 3; for (let i = 0; i < 24; i++) { m = (a + b) / 2; if (f(m, 0.4, 0.3) < x) a = m; else b = m; } return f(m, 0, 1); };
  function startRide(done, to = "spring") { ride = { t0: t, done, to, swept: season() === to, from: season() }; onTitle = false; }
  function moveCamera() {
    if (!ride) return;
    const k = Math.min(1, (t - ride.t0) / RIDE), e = still.matches ? 1 : curve(k);
    cam.x = WIDE * HOME * e; cam.b = TITLE_B - (TITLE_B - ROUND_B) * e;
    if (!ride.swept && t - ride.t0 > 1.08) { ride.swept = true; sweep(ride.to, "ride"); }
    if (k >= 1 || still.matches) { const { done, to } = ride; resting = t; ride = null; cam.x = WIDE * HOME; cam.b = ROUND_B; if (season() !== to) stand(to); done(); }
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
      if (size > 5) put(lead ||= look.loose(slot(20), slot(20), false, true, false), left - 38, down - 22);   // the big one is a real dandelion seed
      else put(look.wisp(size / 3), left, down);
    });
  }

  /* The color of the very top of the sky, for the part of the screen only the browser can paint. It turns as the next season blows past the middle. */
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  function sky() {
    let c = rgb(skyOf(layers[0].s));
    for (const L of layers.slice(1)) { const e = edge(L), k = e ? ease(e.x / view.cw, 0.25, 0.75) : 1, to = rgb(skyOf(L.s)); c = c.map((v, i) => v + (to[i] - v) * k); }
    return c.map(Math.round);
  }

  let last = 0;
  function frame(now) {
    ctx.setTransform(fine, 0, 0, fine, 0, 0); ctx.imageSmoothingEnabled = !!look.smooth;
    const dt = now - last;
    last = t = now;
    windAt = mod(windAt + (still.matches ? 0 : dt / (gust && gustStep() < 34 ? 2.6 : 6)), 1000);
    moveCamera();
    if (landing && t - landing.t0 > 4 / 12) { landing = null; if (flower.mine) delete flower.mine.hidden; touchHead(); }
    while (layers.length > 1 && layers.some((L, i) => i && !edge(L))) layers = layers.slice(layers.findLastIndex((L, i) => i && !edge(L))).map((L, i) => (i ? L : { s: L.s }));

    // whole pixels go into the drawing, the leftover fraction moves the canvas itself, so the ride is smooth
    const camX = Math.floor(cam.x), b = cam.b, fb = Math.floor(b), top = view.ch - 1 - fb - TALL, home = view.left - camX + WIDE * HOME;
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
      if (!ride) { curls(STREAKS.near, home, top, look.windNear, 0.55); if (gust) curls(STREAKS.extra, home, top, look.windNear, 0.55); }
      drawFlower(home, top);
    }
    layers.forEach((L, i) => { const e = i ? edge(L) : null; if (!(ART.drift[L.s] || Places.moves(L.s)) || (i < layers.length - 1 && !fronts.length)) return; ctx.save(); if (e) clipTo(e); drawFalling(L.s, top); ctx.restore(); });
    if (ride && !still.matches) {
      const s = Math.floor((t - ride.t0) * 12);
      if (s < 43) drawStreaks((-200 + (view.cw * 3 + 230) * (s % 13) / 13) / 3, (-60 + 37 * (Math.floor(s / 13) % 4)) / 3, 0.45);
      for (const e of fronts) drawStreaks(e.x - 43);
    }
    drawFlock();
  }

  /* height: where the picture's bottom edge goes. below: how much more ground there is under it. */
  let fine = 1, size = null;                             // fine: canvas pixels to one of the art's
  function resize(to) {
    size = to;
    const { u, stageLeft, width, height, shorten, below = 0 } = to;
    dip = shorten;
    const left = Math.ceil(stageLeft / u) + 1, ch = Math.ceil(height / u) + 2;
    Object.assign(view, { u, left, cw: left + Math.ceil((width - stageLeft) / u) + 2, ch, all: ch + Math.ceil(below / u) });
    fine = look.fine(u); view.fine = fine;
    canvas.width = view.cw * fine; canvas.height = view.all * fine;
    Object.assign(canvas.style, { width: view.cw * u + "px", height: view.all * u + "px", left: stageLeft - left * u + "px", top: height - (ch - 1) * u + "px" });
  }
  /* A small picture of the meadow on a canvas of its own, w by h of the art's pixels. */
  function picture(c, w, h, draw) {
    const k = look.fine(3), g = c.getContext("2d");
    if (c.width !== w * k || c.height !== h * k) { c.width = w * k; c.height = h * k; }
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = !!look.smooth; g.globalAlpha = 1;
    draw(g);
  }

  /* The picture on the share card: the flower as it stands, in the spring sun. */
  const photo = (c, s = "spring") => picture(c, 102, 83, g => {
    if (Places.of(s)) { putPlace(s, WIDE * HOME, -3, { cw: 102, ch: 83, all: 83, left: 0, small: true, plain: true }, g); put(look.planted.spring[1], 0, -3, g); look.stem(g, 0, -3, 46, 80, y => 3 * ((80 - y) / 34) ** 2); return put(look.head({ ...flower }, s), 3, -3, g); }
    g.fillStyle = look.sky.spring; g.fillRect(0, 0, 102, 83);
    look.backdrop?.(g, "spring", WIDE * HOME, -3, { cw: 102, ch: 83, all: 83, left: 0, small: true, plain: true });     // plain: the name goes on it, so nothing else up there
    put(look.land.spring[1], 0, -3, g); put(look.planted.spring[1], 0, -3, g);
    look.stem(g, 0, -3, 46, 80, y => 3 * ((80 - y) / 34) ** 2);
    put(look.head({ ...flower }, "spring"), 3, -3, g);
  });

  /* The picture on top of the vault's calendar: the meadow in any season, with the flower in full bloom and a little of whatever is falling. The flower is in the same spot on every one of them.
     A place with something tall in it shows more of its sky, and only its scenery moves for that. */
  const postcard = (c, s, w = 151, h = 68, at = w / 2, from = 14) => picture(c, w, h, g => {
    const home = Math.round(at) - CX;
    if (Places.of(s)) { putPlace(s, WIDE * HOME, -(Places.of(s).high ?? from), { cw: w, ch: h, all: h, left: home, small: true }, g); put(look.planted.spring[1], home, -from, g); look.stem(g, home, -from, 46, 80, () => 0); return put(look.head({ others: new Set(), mine: null, packed: true }, s), home, -from, g); }
    g.fillStyle = look.sky[s]; g.fillRect(0, 0, w, h);
    look.backdrop?.(g, s, WIDE * HOME, -from, { cw: w, ch: h, all: h, left: home, small: true });
    for (let k = -1; k <= 1; k++) {
      const x = home + WIDE * k, odd = mod(k + 1, 2);
      put(look.land[s][odd], x, -from, g);
      if (s === "summer" && !k && look.sun) put(look.sun, x, 5 - from, g);
      if (k) { if (look.strewn[s]) put(look.strewn[s][odd], x, -from, g); put(look.dressing[s], x, -from - TITLE_TOP, g); }
      else put(look.planted[s][odd], x, -from, g);
    }
    look.stem(g, home, -from, 46, 80, () => 0);
    put(look.head({ others: new Set(), mine: null, packed: true }, s), home, -from, g);
    for (const [n, , px, x, y, color] of ART.drift[s] ?? []) look.bit(g, s, px, color, mod(home + x + n * 47, w), mod(y + n * 23, h), 0.5);
  });

  // ---------- looks to choose from
  const makers = { meadow: () => pixels() }, made = {};
  const kit = { WIDE, TALL, HOME, TITLE_TOP, CX, CY, SLOTS, TAU, DARK, SEASONS, STEM, parts, make, mirrored, pair, perSeason, shape, pixels, seed, slot, mineSlot, mod, ease, still, put, get t() { return t; }, get wind() { return windAt; }, get landed() { return !onTitle && !ride; } };
  let number = 1;
  /* A look's own sun and stars for a place take a moment to make, so it's told as soon as the place's picture is here. */
  const ahead = s => { if (look.places) look.ahead?.(s); };
  function wear(name) {
    const first = !made[name];
    look = made[name] ??= makers[name](kit);
    // the other seasons are drawn while nothing much is going on, so they're ready when the wind brings them
    if (first) { const mine = look; SEASONS.forEach((s, i) => setTimeout(() => { for (const part of ["land", "planted", "strewn", "dressing", "under", "sign"]) mine[part][s]; mine.ahead?.(s); }, 300 + 250 * i)); }
    look.number(number); lead = null; touchHead();
    if (size) resize(size);
  }
  wear("meadow");

  return {
    number(n) { number = n; look.number(n); }, pet(on) { petOut = on; },
    add(name, maker) { makers[name] = maker; }, wear, ahead, get look() { return look; },
    frame, resize, reset, spot, plant, blow, settle, sweep, stand, startRide, photo, postcard,
    get season() { return season(); },
    /* The season on its way in, for whatever has to change along with it: the one it covers, how far along it is, and its edge, in the art's pixels. */
    get front() {
      const L = layers.at(-1), e = layers.length > 1 ? edge(L) : null;
      return e && { from: layers.at(-2).s, to: L.s, step: e.step, wide: view.cw, tall: stepTall(), reach: q => stepWide(e, q) };
    },
    get sky() { return sky(); },
    get sweeping() { return layers.length > 1; },
    /* How far the title's words have ridden, in stage pixels. */
    get travel() { return [-cam.x * 3, (TITLE_B - cam.b) * 3]; },
    /* How far the head has leaned, in stage pixels, and where the player's own loose seed is. */
    get sway() { const b = lean(); return [b * 3, drop(b) * 3]; },
    get lost() { const f = gust?.flyers.find(q => q.mine); if (!f) return null; const [x, y] = flight(f.go, f.i, gustStep()); return [x * 3, y * 3]; },
    get step() { return gust ? gustStep() : 0; },
    get landed() { return !landing; },
    home() { onTitle = true; ride = null; resting = 0; cam.x = 0; cam.b = TITLE_B; reset(); },
    arrive(s) { onTitle = false; ride = null; cam.x = WIDE * HOME; cam.b = ROUND_B; stand(s); },
    flower, touchHead,
  };
})();

"use strict";
/* The Neon arcade skin: the meadow at night, in lights. The mountains, the hills and every pixel of the dandelion are the meadow's own.
   What's new is the color, the thin glowing lines along every edge, the striped sun, and a floor of light where the grass was. */
Skins.add("neon", { fonts: ["VT323"] });
Meadow.add("neon", kit => {
  const { WIDE, TALL, HOME, TITLE_TOP, SEASONS, parts, make, mirrored, pair, shape, mod, still } = kit, K = 3;   // K: finer than the art, for thin lines and soft light
  const PAL = {
    spring: { sky: ["#120B2E", "#1A1042", "#26165A", "#341D70"], cloud: ["#3B2C7C", "#2D2163", "#22184F"], back: ["#2A1C66", "#221655"], backDark: "#180F40", cap: ["#D9CBFF", "#8C77DB"], lineBack: "#A78BFF",
      front: ["#241347", "#1C0F3B"], frontDark: "#130A2C", lineFront: "#FF4FD8", hills: ["#123848", "#0F2A3C"], lines: ["#3DF2C0", "#25C79C"], floor: "#150B33", haze: "#7A1F8C", grid: "#FF4FD8", sun: ["#FFE96B", "#FF9A6B", "#FF4FA8"],
      bloom: ["#FFF7B8", "#FFE14D", "#FFB03D"], wind: "#7F6BFF" },
    summer: { sky: ["#07122F", "#0B1D49", "#112E68", "#184485"], cloud: ["#2F56A6", "#234487", "#1A366C"], back: ["#14306E", "#10275C"], backDark: "#0B1B45", cap: ["#CDEBFF", "#6FA6EA"], lineBack: "#5BA8FF",
      front: ["#0C274F", "#092043"], frontDark: "#071733", lineFront: "#2EE6FF", hills: ["#1C4527", "#143822"], lines: ["#B8FF5A", "#62E35C"], floor: "#081735", haze: "#0F5F8F", grid: "#2EE6FF", sun: ["#FFF7B0", "#FFC63D", "#FF7A3D"],
      bloom: ["#FFC2C9", "#FF5C78", "#E0315F"], wind: "#5FA4FF" },
    fall: { sky: ["#1C0A20", "#30102F", "#4C1A3C", "#6B2745"], cloud: ["#7D3658", "#612848", "#4B1E3B"], back: ["#4D1B45", "#3F163A"], backDark: "#2D0F2C", cap: ["#FFE0CC", "#D9918F"], lineBack: "#FF7F9E",
      front: ["#3A122C", "#2E0E25"], frontDark: "#200A1B", lineFront: "#FF8A3D", hills: ["#44290F", "#35200E"], lines: ["#FFC63D", "#D9902B"], floor: "#230C1C", haze: "#8C2F2F", grid: "#FF7A3D", sun: ["#FFD24D", "#FF8A3D", "#F0365A"],
      bloom: ["#FFE9A8", "#FFB03D", "#FF7A3D"], wind: "#C75A78" },
    winter: { sky: ["#0A1130", "#111D4D", "#1C2E6E", "#2A438F"], cloud: ["#5169B5", "#3E5396", "#31437C"], back: ["#26397A", "#1F3067"], backDark: "#17244F", cap: ["#FFFFFF", "#A9C5F7"], lineBack: "#8FB4FF",
      front: ["#1D2F66", "#182856"], frontDark: "#111D42", lineFront: "#E9F4FF", hills: ["#335089", "#2A4378"], lines: ["#DDF2FF", "#96CCFF"], floor: "#16245A", haze: "#4A6FC4", grid: "#96CCFF", sun: ["#FFFFFF", "#D3E6FF", "#8FB4FF"],
      bloom: ["#FFFFFF", "#DDF2FF", "#96CCFF"], wind: "#8FB4FF" },
  };
  /* The places of medium and hard. Their pictures (place-<name>-neon.webp) leave the sky and the ground open for this skin's own. at: where the sun stands, if it matters. */
  const PLACES = {
    beach: { sky: ["#07142F", "#0A2046", "#0D3260", "#11497C"], floor: "#1A1238", haze: "#7A3F8C", grid: "#FFC63D", sun: ["#FFF3A0", "#FFB03D", "#FF4FA8"], wind: "#5FC4FF" },
    forest: { sky: ["#07180F", "#0A2416", "#0E3320", "#12452A"], floor: "#0A1F1E", haze: "#1F6B4A", grid: "#62E35C", sun: ["#FFF7B0", "#FFE14D", "#FF9A3D"], wind: "#4CB07A" },
    desert: { sky: ["#160A33", "#2A1048", "#45175A", "#6B2160"], floor: "#220C2C", haze: "#A03A5A", grid: "#FF7A3D", sun: ["#FFE96B", "#FF8A3D", "#F0365A"], wind: "#C75A78" },
    swamp: { sky: ["#170B36", "#2C124C", "#4A1A5E", "#73265F"], floor: "#0C1F2C", haze: "#5A2F7C", grid: "#3DF2C0", sun: ["#FFF3A0", "#FFB03D", "#FF4FA8"], wind: "#C77FE0", at: [74, 40] },
    tundra: { sky: ["#070E2C", "#0B1840", "#102658", "#163670"], floor: "#111C48", haze: "#3F66BC", grid: "#96CCFF", sun: ["#FFFFFF", "#D3E6FF", "#8FB4FF"], wind: "#8FB4FF" },
    uk: { sky: ["#0C1230", "#141C44", "#1E2A5A", "#2B3C74"], floor: "#121636", haze: "#4A5FA8", grid: "#7FB4FF", sun: ["#EAF2FF", "#A9C5F7", "#7F6BFF"], wind: "#8FB4FF" },
    france: { sky: ["#160C36", "#26124C", "#3E1A62", "#602470"], floor: "#1C0E34", haze: "#9A3F8C", grid: "#FF8AD8", sun: ["#FFE9A8", "#FF9A6B", "#FF4FA8"], wind: "#C77FE0" },
    egypt: { sky: ["#061630", "#08264A", "#0B3E66", "#105A80"], floor: "#241630", haze: "#B0702F", grid: "#FFC63D", sun: ["#FFF7B0", "#FFD24D", "#FF7A3D"], wind: "#5FB4D8" },
    china: { sky: ["#180C44", "#2A1664", "#432488", "#6A34A4"], floor: "#241040", haze: "#C2486A", grid: "#FF5A4D", sun: ["#FFE96B", "#FF8A3D", "#F0365A"], wind: "#A86BE0", at: [82, 58] },
    japan: { sky: ["#0B1236", "#141C50", "#232C70", "#363F90"], floor: "#10203A", haze: "#7A4F9C", grid: "#FF9AD0", sun: ["#FFD0DC", "#FF6A8A", "#F0365A"], wind: "#8FA4FF" },
    brazil: { sky: ["#061434", "#0A2452", "#0E3A74", "#145698"], floor: "#0D1636", haze: "#1F7F8C", grid: "#2EE6FF", sun: ["#FFF7B0", "#FFC63D", "#FF7A3D"], wind: "#5FC4FF" },
  };
  Object.assign(PAL, PLACES);
  /* Something for every season and every place, made the first time it's needed. */
  const every = draw => { const o = {}; for (const s of Object.keys(PAL)) { let made; Object.defineProperty(o, s, { enumerable: true, get: () => (made ??= draw(s)) }); } return o; };

  // ---------- light
  const sized = (c, wide, tall) => Object.assign(c, { wide, tall });
  /* Lets a fine picture's colors bleed into the dark around them: smaller and smaller copies of it, laid over each other, blurred by being enlarged again. */
  function bloom(g, c, strength) {
    let small = c;
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.globalCompositeOperation = "lighter";
    for (const share of [0.5, 0.55, 0.45, 0.3]) {
      const from = small;
      small = make(Math.max(1, from.width >> 1), Math.max(1, from.height >> 1), q => { q.imageSmoothingEnabled = true; q.imageSmoothingQuality = "high"; q.drawImage(from, 0, 0, from.width >> 1, from.height >> 1); });
      g.globalAlpha = share * strength; g.drawImage(small, 0, 0, c.width, c.height);
    }
    g.restore();
  }
  const enlarge = c => make(c.width * K, c.height * K, g => { g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, c.width * K, c.height * K); });
  /* One of the art's pictures with a glow around it. */
  const lit = (c, strength, pad = 0) => {
    const big = make((c.width + 2 * pad) * K, (c.height + 2 * pad) * K, g => { g.imageSmoothingEnabled = false; g.drawImage(c, pad * K, pad * K, c.width * K, c.height * K); });
    return Object.assign(sized(make(big.width, big.height, g => { bloom(g, big, strength); g.drawImage(big, 0, 0); }), c.width + 2 * pad, c.height + 2 * pad), { pad });
  };
  const GLOW = { leaves: 0.55, litter: 0.6, dressing: 0.45, sign: 0.5, wisp: 0.6, seed: 0.85, loose: 0.6, streaks: 0.5 };

  // ---------- the hills, drawn from the meadow's own map
  const rank = p => (p >= 23 ? 5 : p >= 19 ? 4 : p >= 16 ? 3 : p >= 11 && p !== 14 ? 2 : p === 7 || p === 8 || p === 10 || p === 5 ? 1 : 0);
  const at = (x, y) => parts[y * WIDE + x], isSnow = (x, y) => at(x, y) === 5 || (at(x, y) === 1 && y >= 17);
  const depth = (x, y) => (isSnow(x, y) ? 1 : rank(at(x, y)));
  const dark = p => p === 8 || p === 11, SKYROW = { 0: 0, 4: 1, 9: 2, 14: 3 };
  /* The little scratches on the mountains are one pixel tall, with the light face above and below. */
  const scratch = (x, y) => dark(at(x, y)) && y > 0 && y < TALL - 1 && !dark(at(x, y - 1)) && !dark(at(x, y + 1)) && depth(x, y - 1) === depth(x, y) && depth(x, y + 1) === depth(x, y);

  function hills(s) {
    const P = PAL[s];
    const flat = make(WIDE, TALL, g => {
      for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) {
        const p = at(x, y), d = depth(x, y);
        let c = null;
        if (isSnow(x, y)) c = P.cap[p === 5 ? 1 : 0];
        else if (p >= 1 && p <= 3) c = P.cloud[p - 1];
        else if (d === 1) c = p === 8 && !scratch(x, y) ? P.backDark : P.back[p === 7 ? 0 : 1];
        else if (d === 2) c = p === 11 && !scratch(x, y) ? P.frontDark : P.front[p === 13 ? 0 : 1];
        else if (d === 3) c = P.hills[0];
        else if (d === 4) c = P.hills[1];
        if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
      }
    });
    /* The lines. Whatever is nearer owns the edge between two things. */
    const edges = make(WIDE * K, TALL * K, g => {
      const line = [null, P.lineBack, P.lineFront, P.lines[0], P.lines[1], P.grid];
      const across = (x, y, c, o = 1, w = 2) => { g.globalAlpha = o; g.fillStyle = c; g.fillRect(x * K - w / 2, y * K - w / 2, K + w, w); };
      const down = (x, y, c, o = 1, w = 2) => { g.globalAlpha = o; g.fillStyle = c; g.fillRect(x * K - w / 2, y * K - w / 2, w, K + w); };
      for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) {
        const d = depth(x, y), p = at(x, y);
        if (scratch(x, y)) { g.globalAlpha = 0.55; g.fillStyle = line[d]; g.fillRect(x * K, y * K + 1, K, 1); continue; }
        if (y) { const u = depth(x, y - 1); if (u !== d) across(x, y, line[Math.max(u, d)]); else if ((d === 1 || d === 2) && dark(p) !== dark(at(x, y - 1)) && !scratch(x, y - 1)) across(x, y, line[d], 0.42, 1); }
        if (x) { const u = depth(x - 1, y); if (u !== d) down(x, y, line[Math.max(u, d)]); else if ((d === 1 || d === 2) && dark(p) !== dark(at(x - 1, y)) && !scratch(x - 1, y)) down(x, y, line[d], 0.42, 1); }
      }
    });
    const blooms = make(WIDE, TALL, g => parts.forEach((p, i) => { if (p < 26 || s === "winter") return; g.fillStyle = p === 29 ? P.lines[0] : P.bloom[p - 26]; g.fillRect(i % WIDE, (i / WIDE) | 0, 1, 1); }));
    /* Wide enough on both sides that the light from the next stretch, which is this one mirrored, spills over too. */
    const PAD = 60, w = WIDE * K, h = TALL * K, beside = (g, c) => { g.drawImage(c, PAD, 0); for (const to of [PAD, PAD + 2 * w]) { g.save(); g.translate(to, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore(); } };
    const lines = make(w + 2 * PAD, h, g => { beside(g, edges); beside(g, enlarge(blooms)); });
    const whole = sized(make(w, h, g => { g.drawImage(enlarge(flat), 0, 0); g.save(); g.translate(-PAD, 0); bloom(g, lines, 0.62); g.drawImage(lines, 0, 0); g.restore(); }), WIDE, TALL);
    return [sized(mirrored(whole), WIDE, TALL), whole];
  }

  // ---------- what stays put behind the hills: the sky's bands, the stars, the sun and the floor
  const skies = every(s => {
    const P = PAL[s], paint = make(WIDE, 50, g => { for (let y = 0; y < 50; y++) for (let x = 0; x < WIDE; x++) { const p = at(x, y), band = SKYROW[p] ?? (y < 15 ? 0 : y < 31 ? 1 : y < 47 ? 2 : 3); g.fillStyle = P.sky[band]; g.fillRect(x, y, 1, 1); } });
    return pair(paint);
  });
  const suns = every(s => {
    const P = PAL[s], R = 25, mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
    const disc = make(2 * R + 20, 2 * R + 20, g => {
      for (let y = -R; y < R; y++) {
        const half = Math.round(Math.sqrt(R * R - (y + 0.5) ** 2)), k = (y + R) / (2 * R);
        if ([-9, -4, -3, 1, 2, 6, 7, 8, 12, 13, 14, 18, 19, 20].includes(y)) continue;    // the stripes, wider toward the bottom
        g.fillStyle = k < 0.5 ? mix(P.sun[0], P.sun[1], k * 2) : mix(P.sun[1], P.sun[2], k * 2 - 1);
        g.fillRect(R + 10 - half, R + 10 + y, 2 * half, 1);
      }
    });
    const big = enlarge(disc), halo = 34 * K, full = big.width + 2 * halo;
    return sized(make(full, full, g => {
      const soft = g.createRadialGradient(full / 2, full / 2, R * K * 0.8, full / 2, full / 2, full / 2);
      for (const [k, o] of [[0, 0.42], [0.25, 0.2], [0.55, 0.07], [1, 0]]) soft.addColorStop(k, P.sun[2] + Math.round(o * 255).toString(16).padStart(2, "0"));
      g.fillStyle = soft; g.fillRect(0, 0, full, full);
      g.translate(halo, halo); bloom(g, big, 0.35); g.drawImage(big, 0, 0);
    }), full / K, full / K);
  });
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const STARS = Array.from({ length: 46 }, () => [Math.floor(random() * WIDE), Math.floor(-112 + random() * 152), 0.35 + random() * 0.65, random() < 0.3 ? random() * 6 + 0.1 : 0]);

  const SUN = [82, 21], EYE = 76, NEAR = 27, CELL = 13;                                    // EYE: the row where the floor's lines would meet
  function backdrop(g, s, camX, top, { cw, ch, all, left, small }) {
    const P = PAL[s], t = kit.t, low = small ? 0 : (ch - 1 - TALL - top - 48) / 19;        // low: 1 on the title, where the sun sits lower to keep clear of the name, and 0 once you've landed
    g.imageSmoothingEnabled = false;
    for (let k = Math.floor((camX - left) / WIDE); k <= Math.floor((camX - left + cw) / WIDE); k++) g.drawImage(skies[s][mod(k, 2)], left + WIDE * k - camX, top, WIDE, 50);
    g.fillStyle = "#FFFFFF";
    const from = left - (camX % (4 * WIDE)) * 0.12;                                       // the stars are far away, so they hardly move on the ride
    for (let n = Math.floor(-from / WIDE); n * WIDE + from < cw; n++) for (const [x, y, o, blink] of STARS) {
      g.globalAlpha = blink && !still.matches && mod(t + blink, 3.4) > 2.6 ? 0.12 : o * 0.85;
      g.fillRect(n * WIDE + from + x, top + y, 2 / 3, 2 / 3);
    }
    g.globalAlpha = 1;
    const sun = suns[s], [sx, sy] = P.at ?? SUN;
    if (PLACES[s]) { g.fillStyle = P.sky[3]; g.fillRect(0, top + 50, cw, 37); }         // what's behind the hills in the meadow can be seen here
    g.drawImage(sun, left + (PLACES[s] ? sx + (WIDE - 2 * sx) * low : sx) - sun.wide / 2, top + sy + (PLACES[s] ? 0 : 15 * low) - sun.tall / 2, sun.wide, sun.tall);     // a place is seen mirrored on the title
    // the floor: lines that run to a point in the middle, and rows that crowd together toward it
    const y0 = top + 87, eye = top + EYE, mid = left + 65;
    if (y0 > all) return;
    g.fillStyle = P.floor; g.fillRect(0, y0, cw, all - y0);
    const haze = g.createLinearGradient(0, y0, 0, y0 + 46);
    haze.addColorStop(0, P.haze); haze.addColorStop(1, P.floor);
    g.globalAlpha = 0.75; g.fillStyle = haze; g.fillRect(0, y0, cw, 46); g.globalAlpha = 1;
    g.beginPath();
    for (let m = 7; m > -6; m--) { const y = eye + NEAR / (1 + 0.17 * m); if (y > y0 && y < all) { g.moveTo(0, y); g.lineTo(cw, y); } }
    const k0 = (y0 - eye) / NEAR, k1 = (all - eye) / NEAR, reach = Math.max(mid, cw - mid) / k0, first = Math.floor((camX - 65 - reach) / CELL), last = Math.ceil((camX - 65 + reach) / CELL) + 10;
    for (let i = first; i <= last; i++) { const x = i * CELL - camX; g.moveTo(mid + x * k0, y0); g.lineTo(mid + x * k1, all); }
    g.strokeStyle = P.grid;
    g.globalAlpha = 0.16; g.lineWidth = 1.7; g.stroke();
    g.globalAlpha = 0.62; g.lineWidth = 0.42; g.stroke();
    g.globalAlpha = 1;
  }

  // ---------- the same pictures in other colors
  const TINT = {
    leaves: { "#1F4419": "#3DF2C0", "#7CC850": "#1B8A74", "#3E7D2E": "#0F4A48", "#3A7A2C": "#0F4048", "#6EBB46": "#16705F", "#4C9A36": "#125A52" },
    litter: { "#C2481C": "#FF5A4D", "#D9701E": "#FF8A3D", "#B5341C": "#F0365A", "#F08A2C": "#FFA53D", "#E8532C": "#FF6A3D", "#FFC24A": "#FFD24D", "#BFCDEB": "#96CCFF" },
    seed: { "#EEE8F5": "#D4F3FF", "#D3C9E6": "#93DCFF", "#FFF6D6": "#FFF6D6", "#CFC4E4": "#FFB0EC", "#D99E22": "#1E7F92", "#3F86B8": "#1E7FA8", "#C4702A": "#7A3F66", "#7C8DC4": "#4A78C4", "#4A3B6C": "#1A3F66",
      "#A995D8": "#6CC4F2", "#B7A6DF": "#8AD6FA", "#D0C4EA": "#B5EBFF", "#C9A86A": "#FFE14D", "#E2C892": "#FFF3A0", "#A88446": "#FFB03D" },
    stem: { "#1F4419": "#0E5A50", "#7CC850": "#7DFFDD", "#3E7D2E": "#25C79C" },
    streaks: { "#FFFFFF": "#DDF2FF" }, wisp: { "#8A6A3A": "#FF4FD8" },
    sign: { "#3A2412": "#FF4FD8", "#C99455": "#1C1046", "#E6BC7E": "#1C1046", "#9C6A36": "#1C1046", "#B07C41": "#1C1046", "#A06F38": "#1C1046", "#5B3A1C": "#FF4FD8", "#4A2C14": "#FFE14D", "#B98446": "#3B2C7C", "#8A5C2E": "#2A1C66", "#6E4722": "#22184F", "#FFFFFF": "#E9F4FF", "#BCCBEA": "#96CCFF" },
  };
  TINT.loose = { ...TINT.seed, "#7D63B8": "#1E5A8C", "#8A7F6A": "#93DCFF", "#6B4A2E": "#FF4FD8", "#2B2118": "#120B2E" };
  TINT.seed["#2B2118"] = "#120B2E";
  const GRASS = { "#33691F": 1, "#2C6322": 1, "#25702B": 1, "#1F6A2A": 1, "#4C5B24": 1, "#48561F": 1, "#6DBB46": 0, "#5CC04A": 0, "#A3A046": 0 };
  const tint = (c, part, s) => {
    if (part === "sign" && c in GRASS) return PAL[s].lines[GRASS[c]];
    if (part === "sign" && s === "fall" && !(c in TINT.sign)) return PAL.fall.bloom[1];
    if (part === "dressing") return c === "#FFFFFF" ? PAL[s].cloud[0] : c === "#FFF1C4" || c === "#E3E9F6" ? PAL[s].cloud[2] : c === "#2B2118" ? "rgba(0, 0, 0, 0)" : PAL[s].bloom[1];
    if (part === "drift") return s === "winter" ? "#FFFFFF" : TINT.litter[c] ?? c;
    if (part === "titleShadow") return "#3DF2C0";
    return TINT[part]?.[c] ?? c;
  };

  const each = pick => Object.fromEntries(Object.entries(PAL).map(([s, P]) => [s, pick(P)]));
  return kit.pixels({
    tint, hills, backdrop, finish: (c, part) => (part === "sun" ? c : lit(c, GLOW[part] ?? 0.5, part === "wisp" ? 8 : 0)),
    ahead(s) { skies[s]; suns[s]; },
    places: true,
    /* The day's number on a place's sign, lit up like the one on the meadow's. */
    numbered(sign, digits) { const glow = lit(digits("#FFE14D"), 0.7), at = sign.pad * K; return sized(Object.assign(make(sign.width, sign.height, g => { g.drawImage(sign, 0, 0); g.drawImage(glow, at, at); }), { pad: sign.pad }), sign.wide, sign.tall); },
    fine: () => K, sky: each(P => P.sky[0]), ground: each(P => P.floor), windFar: each(P => P.wind), windNear: "#CFE6FF", sun: null,
    /* The stem has a little light of its own. */
    stem(g, x, top, from, foot, bow) {
      for (let y = from; y < foot; y++) {
        const dx = x + Math.round(bow(y));
        g.fillStyle = "rgba(61, 242, 192, .055)"; for (const w of [2.4, 3.2, 4.2, 5.4]) g.fillRect(dx + 43 - w, top + y, 2 * w, 1);
        for (const [sx, c] of kit.STEM) { g.fillStyle = tint(c, "stem"); g.fillRect(dx + sx, top + y, 1, 1); }
      }
    },
  });
});

"use strict";
/* Signs, drawn like the ones on the title: a small one for each day in the vault, and a wide one for the day's word on the end screen.
   They're wooden in the meadow, surfboards on medium, which ends on the beach, and street nameplates on hard, which ends in London. */
const Signs = (() => {
  const DARK = "#3A2412", LIGHT = "#E6BC7E", WOOD = "#C99455", SHADE = "#9C6A36", GRAIN = "#B07C41", NAIL = "#5B3A1C", GRASS = ["#33691F", "#6DBB46"];
  /* dots: [color, x, y, width, height]. big: how many pixels one art pixel takes. */
  const svg = (w, h, big, dots) => `<svg width="${w * big}" height="${h * big}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${dots.map(([c, x, y, a, b = 1]) => `<path fill="${c}" d="M${x} ${y}h${a}v${b}h-${a}z"/>`).join("")}</svg>`;

  // ---------- the small one, 18 by 15, with a number
  const HASH = "0101011111010101111101010", DIGITS = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001011001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111" };
  const FOOT = {                                         // what lies around the post
    spring: [[GRASS[0], 4, 12, 1], [GRASS[0], 12, 12, 1], [GRASS[1], 5, 13, 1], [GRASS[0], 6, 13, 1], [GRASS[0], 11, 13, 1], [GRASS[1], 12, 13, 1], [GRASS[1], 3, 14, 3], [GRASS[0], 6, 14, 6], [GRASS[1], 12, 14, 3]],
    fall: [["#D9481C", 5, 13, 2], ["#F5B83D", 11, 13, 2], ["#F08A24", 3, 14, 3], ["#B8321A", 6, 14, 2], ["#D9481C", 8, 14, 3], ["#F5B83D", 11, 14, 1], ["#F08A24", 12, 14, 3]],
    winter: [["#FFFFFF", 5, 13, 8], ["#FFFFFF", 3, 14, 12], ["#BCCBEA", 11, 14, 4], ["#BCCBEA", 11, 13, 2], ["#FFFFFF", 2, 0, 9], ["#FFFFFF", 13, 0, 3], ["#FFFFFF", 3, 1, 3], ["#FFFFFF", 9, 1, 1]] };
  FOOT.summer = FOOT.spring;
  function small(number, season, level = "easy") {
    if (Skins.own.small) return Skins.own.small(number, season, level);
    if (level !== "easy") return plain(number, level);
    const text = String(number), hash = number < 100 ? 6 : 0, dots = [], at = 1 + Math.floor((16 - hash - (4 * text.length - 1)) / 2);   // past 99 the number needs the room, like on the big sign
    const write = (rows, wide, x) => { for (let k = 0; k < rows.length; k++) if (rows[k] === "1") dots.push([DARK, x + k % wide, 2 + Math.floor(k / wide), 1]); };
    dots.push([DARK, 1, 0, 17], [DARK, 0, 1, 18, 7], [DARK, 0, 8, 17], [LIGHT, 1, 1, 16], [WOOD, 1, 2, 16, 5], [SHADE, 1, 7, 16], [DARK, 7, 9, 4, 5], ["#B98446", 8, 9, 1, 5], ["#8A5C2E", 9, 9, 1, 5]);
    if (hash) write(HASH, 5, at);
    [...text].forEach((c, i) => write(DIGITS[c], 3, at + hash + 4 * i));
    return svg(18, 15, 2, [...dots, ...FOOT[season]]);
  }

  /* The other levels' small ones: the board's outline, its face, and the number. */
  function plain(number, level) {
    const text = String(number), hash = number < 100 ? 6 : 0, at = 1 + Math.floor((16 - hash - (4 * text.length - 1)) / 2), ink = level === "medium" ? "#1B4A5E" : "#16161E";
    const dots = level === "medium"
      ? [["#1B4A5E", 2, 0, 12], ["#1B4A5E", 0, 1, 17, 7], ["#1B4A5E", 17, 3, 1, 3], ["#1B4A5E", 2, 8, 12], ["#2BB3B8", 1, 1, 15, 7], ["#2BB3B8", 16, 3, 1, 3], ["#FFF6E4", 1, 2, 15, 5], ["#FFF6E4", 2, 1, 12], ["#FFF6E4", 2, 7, 12], ["#F2785A", 1, 2, 1, 5], ["#F2785A", 16, 4, 1, 1], ["#5B3527", 5, 9, 2, 5], ["#C5864F", 5, 9, 1, 5], ["#5B3527", 11, 9, 2, 5], ["#C5864F", 11, 9, 1, 5], ["#E6B277", 3, 13, 12, 1], ["#F0C983", 2, 14, 14, 1]]
      : [["#1E2230", 0, 0, 18, 9], ["#FFFFFF", 1, 1, 16, 7], ["#D5DAE4", 1, 7, 16, 1], ["#1E2230", 3, 9, 2, 5], ["#5A6074", 3, 9, 1, 5], ["#1E2230", 13, 9, 2, 5], ["#5A6074", 13, 9, 1, 5], ["#8B98AC", 2, 14, 4, 1], ["#8B98AC", 12, 14, 4, 1]];
    const write = (rows, wide, x) => { for (let k = 0; k < rows.length; k++) if (rows[k] === "1") dots.push([ink, x + k % wide, 2 + Math.floor(k / wide), 1]); };
    if (hash) write(HASH, 5, at);
    [...text].forEach((c, i) => write(DIGITS[c], 3, at + hash + 4 * i));
    return svg(18, 15, 2, dots);
  }

  // ---------- the wide one, with a word. The letters are real text laid over the wood
  function word(text, level = "easy") {
    if (Skins.own.word) return Skins.own.word(text, level);
    if (level !== "easy") return (level === "medium" ? board : plate)(text);
    const size = text.length > 15 ? 8 : text.length > 11 ? 10 : 12, w = Math.ceil((text.length * size + 22) / 3), mid = Math.floor(w / 2) - 3;
    const blades = [[-5, 2], [-3, 4], [-1, 3], [1, 2], [4, 3], [6, 4], [8, 2]].flatMap(([x, h]) => [[GRASS[1], mid + x, 26 - h, 2, h + 1], [GRASS[0], mid + x, 26 - h, 1, h + 1]]);
    const art = svg(w, 27, 3, [[DARK, mid, 11, 6, 14], [SHADE, mid + 1, 11, 4, 14], [WOOD, mid + 1, 11, 1, 14], [DARK, 1, 0, w - 2, 12], [DARK, 0, 1, w, 10], [WOOD, 1, 1, w - 2, 10], [LIGHT, 1, 1, w - 2, 1], [SHADE, 1, 10, w - 2, 1],
      [GRAIN, 4, 9, 9, 1], [GRAIN, w - 13, 2, 8, 1], ...[[2, 3], [2, 8], [w - 3, 3], [w - 3, 8]].map(([x, y]) => [NAIL, x, y, 1, 1]), ...blades]);
    return { width: w * 3, html: `${art}<b style="font-size:${size}px">${text}</b>` };
  }
  /* A surfboard on two sticks of bamboo, with room for the word between its stripes. */
  function board(text) {
    const size = text.length > 13 ? 8 : text.length > 9 ? 10 : 12, w = Math.ceil((text.length * size + 58) / 3), D = "#1B4A5E", dots = [], posts = [Math.round(w * 0.26), Math.round(w * 0.70)];
    for (const x of posts) dots.push(["#5B3527", x, 12, 4, 15], ["#E6B277", x + 1, 12, 1, 15], ["#C5864F", x + 2, 12, 1, 15]);
    const half = x => 6.6 * (x < 4 ? Math.sqrt(1 - ((4 - x) / 4.6) ** 2) : x > w - 15 ? (1 - ((x - w + 15) / 14.4) ** 2) ** 0.72 : 1);      // a square tail, and a nose that comes to a point
    for (let x = 0; x < w; x++) {
      const h = Math.max(1, Math.round(half(x))), stripe = [4, 5, w - 11, w - 9].includes(x);
      dots.push([D, x, 7 - h, 1, 2 * h]); if (x > 0 && x < w - 1 && h > 1) { dots.push(["#2BB3B8", x, 8 - h, 1, 2 * h - 2]); if (h > 2 && x > 1 && x < w - 3) dots.push([stripe ? "#F2785A" : "#FFF6E4", x, 9 - h, 1, 2 * h - 4]); if (!stripe && h > 5) dots.push(["#E3D3B4", x, 4 + h, 1, 1]); }
    }
    for (const x of posts) dots.push(["#F0C983", x - 4, 25, 12, 1], ["#F0C983", x - 6, 26, 16, 1]);
    return { width: w * 3, html: `${svg(w, 27, 3, dots)}<b class="on-board" style="font-size:${size}px">${text}</b>` };
  }
  /* A London street nameplate: black on white, with the postcode in red. */
  function plate(text) {
    const size = text.length > 13 ? 8 : text.length > 9 ? 10 : 12, w = Math.ceil((text.length * size + 3 * 8 + 38) / 3), D = "#1E2230", posts = [5, w - 9];
    const dots = [...posts.flatMap(x => [[D, x, 12, 4, 14], ["#5A6074", x + 1, 12, 1, 14], ["#33384A", x + 2, 12, 1, 14], ["#4C5870", x - 1, 26, 6, 1]]), [D, 0, 0, w, 13], ["#FFFFFF", 1, 1, w - 2, 11], ["#D5DAE4", 1, 11, w - 2, 1], [D, 2, 2, w - 4, 1], [D, 2, 10, w - 4, 1], [D, 2, 2, 1, 9], [D, w - 3, 2, 1, 9]];
    return { width: w * 3, html: `${svg(w, 27, 3, dots)}<b class="on-plate" style="font-size:${size}px">${text}<i>SW1</i></b>` };
  }
  return { small, word };
})();

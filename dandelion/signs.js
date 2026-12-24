"use strict";
/* Wooden signs, drawn like the one on the title: a small one for each day in the vault, and a wide one for the day's word on the end screen. */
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
  function small(number, season) {
    if (Skins.own.small) return Skins.own.small(number, season);
    const text = String(number), hash = number < 100 ? 6 : 0, dots = [], at = 1 + Math.floor((16 - hash - (4 * text.length - 1)) / 2);   // past 99 the number needs the room, like on the big sign
    const write = (rows, wide, x) => { for (let k = 0; k < rows.length; k++) if (rows[k] === "1") dots.push([DARK, x + k % wide, 2 + Math.floor(k / wide), 1]); };
    dots.push([DARK, 1, 0, 17], [DARK, 0, 1, 18, 7], [DARK, 0, 8, 17], [LIGHT, 1, 1, 16], [WOOD, 1, 2, 16, 5], [SHADE, 1, 7, 16], [DARK, 7, 9, 4, 5], ["#B98446", 8, 9, 1, 5], ["#8A5C2E", 9, 9, 1, 5]);
    if (hash) write(HASH, 5, at);
    [...text].forEach((c, i) => write(DIGITS[c], 3, at + hash + 4 * i));
    return svg(18, 15, 2, [...dots, ...FOOT[season]]);
  }

  // ---------- the wide one, with a word. The letters are real text laid over the wood
  function word(text) {
    if (Skins.own.word) return Skins.own.word(text);
    const size = text.length > 15 ? 8 : text.length > 11 ? 10 : 12, w = Math.ceil((text.length * size + 22) / 3), mid = Math.floor(w / 2) - 3;
    const blades = [[-5, 2], [-3, 4], [-1, 3], [1, 2], [4, 3], [6, 4], [8, 2]].flatMap(([x, h]) => [[GRASS[1], mid + x, 26 - h, 2, h + 1], [GRASS[0], mid + x, 26 - h, 1, h + 1]]);
    const art = svg(w, 27, 3, [[DARK, mid, 11, 6, 14], [SHADE, mid + 1, 11, 4, 14], [WOOD, mid + 1, 11, 1, 14], [DARK, 1, 0, w - 2, 12], [DARK, 0, 1, w, 10], [WOOD, 1, 1, w - 2, 10], [LIGHT, 1, 1, w - 2, 1], [SHADE, 1, 10, w - 2, 1],
      [GRAIN, 4, 9, 9, 1], [GRAIN, w - 13, 2, 8, 1], ...[[2, 3], [2, 8], [w - 3, 3], [w - 3, 8]].map(([x, y]) => [NAIL, x, y, 1, 1]), ...blades]);
    return { width: w * 3, html: `${art}<b style="font-size:${size}px">${text}</b>` };
  }
  return { small, word };
})();

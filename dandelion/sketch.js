"use strict";
/* The Sketchbook skin: the meadow drawn with a pen and colored with markers, on paper.
   Every ridge, hill, flower and seed is where the meadow has it. Only the hand that draws them is different. */

/* The hand-drawn icons and lettering. */
Skins.add("sketch", (() => {
  const INK = "#2B2118", pen = (w, d, more = "") => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const svg = (w, h, box, inside, style = "") => `<svg width="${w}" height="${h}" viewBox="0 0 ${box}" aria-hidden="true" style="overflow: visible;${style}">${inside}</svg>`;
  const PUFF = "M10 15 L3 7.4 M10 15 L6 4.4 M10 15 L10.4 3 M10 15 L14.6 4.4 M10 15 L17.4 7.6", TIPS = [[3, 7], [6, 4], [10.5, 2.8], [14.5, 4], [17.5, 7.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="currentColor"/>`).join("");
  const letter = (t, x, y, size, more = "", font = "Gochi Hand") => `<text x="${x}" y="${y}" font-family="${font}, cursive" font-size="${size}" fill="currentColor" ${more}>${t}</text>`;
  const ICONS = {
    sprout: c => pen(2.2, "M12 21.5 C12 17.4 12 14 12.5 11", `style="color:${c}"`) + `<path d="M12.3 12.4 C8 12.4 5 9.8 5 6.2 C9 6.2 12 8.8 12.3 12.4 Z M12.6 11 C13.1 7.2 15.6 4.6 19.2 4.6 C19.2 8.3 16.6 11 12.6 11 Z" fill="#9BD35A" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`,
    held: c => `<g style="color:${c}">${pen(1.9, "M12 9.6 L12 2.8 M12 9.6 L17.8 5 M12 9.6 L19.2 10 M12 9.6 L17 14.4 M12 9.6 L7 14.4 M12 9.6 L4.8 10 M12 9.6 L6.2 5")}${pen(2.1, "M12 13 C12 16 11.5 19 12 22.2")}<circle cx="12" cy="9.6" r="2.2" fill="${c}"/></g>`,
    blown: c => `<g style="color:${c}">${pen(2.4, "M3 9 C7 8 11 8.5 14 8.5 C17 8.5 18 5 15.5 4 C13.5 3.4 12.5 5.5 13.5 6.5 M3 14.5 C8 14 13 14.5 17 14.5 C20 14.5 21 18 18.5 19 C16.5 19.6 15.5 17.5 16.5 16.5")}</g>`,
    oops: c => `<g style="color:${c}">${pen(3, "M12.2 4 C11.8 8 11.9 11.4 12.1 14.6")}<circle cx="12.1" cy="19.4" r="1.9" fill="${c}"/></g>`,
  };
  const INKED = { sprout: INK, held: INK, blown: "#FFFDF2", oops: "#E8452C" };
  const petals = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.3; return `<ellipse cx="${(12 + 5.4 * Math.cos(a)).toFixed(1)}" cy="${(12 + 5.4 * Math.sin(a)).toFixed(1)}" rx="3.9" ry="3.1" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${(12 + 5.4 * Math.cos(a)).toFixed(1)} ${(12 + 5.4 * Math.sin(a)).toFixed(1)})" fill="#F07CB4" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
  const rays = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2 + 0.2; return `M${(12 + 8 * Math.cos(a)).toFixed(1)} ${(12 + 8 * Math.sin(a)).toFixed(1)} L${(12 + 11.4 * Math.cos(a)).toFixed(1)} ${(12 + 11.4 * Math.sin(a)).toFixed(1)}`; }).join(" ");
  const SEASON = {
    spring: `${petals}<circle cx="12" cy="12" r="3" fill="#FFE14D" stroke="${INK}" stroke-width="1.5"/>`,
    summer: `<circle cx="12.5" cy="12.4" r="5.4" fill="#FFC93D"/><g style="color:${INK}">${pen(1.8, "M17.3 12 C17.3 15 15 17.2 12 17.2 C9 17.2 6.8 15 6.8 12 C6.8 9 9 6.8 12 6.8 C15 6.8 17.4 9 17.2 12.4")}${pen(1.8, rays)}</g>`,
    fall: `<path d="M6 18.6 C4.6 11 9 4.6 20.4 3.4 C21 13.6 15 20 7.4 18.8 Z" fill="#F0792C" transform="translate(.6 .5)"/><g style="color:${INK}">${pen(1.8, "M6 18.4 C4.6 11 9 4.6 20.2 3.2 C20.8 13.4 14.8 19.8 6.6 18.6 M2.8 21.6 C7 16.6 11.4 12 16.2 7.6 M9.6 14.4 L9.4 10 M12.4 11.4 L16.4 11.8")}</g>`,
    winter: `<g style="color:#2F62B8">${pen(1.9, "M12 2 L12 22 M3.4 7 L20.6 17 M3.4 17 L20.6 7 M9.2 3.8 L12 6.4 L14.8 3.8 M9.2 20.2 L12 17.6 L14.8 20.2 M3.6 10.4 L7.2 9.2 L6.4 5.4 M20.4 13.6 L16.8 14.8 L17.6 18.6 M20.4 10.4 L16.8 9.2 L17.6 5.4 M3.6 13.6 L7.2 14.8 L6.4 18.6")}</g>`,
  };
  const shape = (fill, d, w = 1.6) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`, inked = (w, d, c = INK) => `<g style="color:${c}">${pen(w, d)}</g>`;
  Object.assign(SEASON, {
    beach: shape("#F6D28A", "M2.6 21.6 C8 18.4 16 18.4 21.4 21.6 Z") + inked(2.6, "M11.6 18.8 C11 14.4 12 11 13.6 8.4") + shape("#6FC060", "M13.6 8 C10 4.2 5.4 4.8 3.2 8.6 C7.2 7.2 10.6 7.4 13.6 8 Z M13.6 8 C16.4 3.2 20.8 4 22.4 7.8 C18.8 6.8 16 7 13.6 8 Z M13.6 8 C9.6 8.4 7.2 11.2 7.4 15 C9.4 11.8 11.2 9.6 13.6 8 Z M13.6 8 C17.4 8.6 19.4 11 19.4 14.4 C17.4 11.4 15.6 9.4 13.6 8 Z", 1.4),
    forest: inked(2.4, "M12 19 L12 22.8") + shape("#5DB457", "M12 2 L17.2 8.8 L14.8 8.6 L19.2 14.2 L16 14 L20.4 19.6 L3.6 19.6 L8 14 L4.8 14.2 L9.2 8.6 L6.8 8.8 Z"),
    desert: shape("#6FC060", "M9.8 21.6 L9.8 14.8 C6 14.8 3.8 13 3.8 9.4 C3.8 7 7 7 7 9.4 C7 11.2 7.8 11.6 9.8 11.6 L9.8 5 C9.8 1.8 14.4 1.8 14.4 5 L14.4 13.4 C16.6 13.4 17.2 12.8 17.2 9.6 C17.2 7.2 20.4 7.2 20.4 9.6 C20.4 14.4 18.4 16.6 14.4 16.6 L14.4 21.6 Z") + inked(1.8, "M4 22 C9 21.4 15 22.2 20 21.8"),
    swamp: inked(1.6, "M8.6 21 C8.4 17 8.6 14 8.6 11 M15.2 21 C15.2 18 15 16 15 13.4 M4.4 21 C5 18 4.6 15.6 3.8 13 M19.4 21 C19 18 19.6 15 20.8 12.6 M8.6 3.6 L8.6 1.6 M15 6 L15 4.2") + shape("#B06E3E", "M7 5.4 C7 3 10.2 3 10.2 5.4 L10 10.4 C10 12.4 7.2 12.4 7.2 10.4 Z M13.4 7.8 C13.4 5.6 16.6 5.6 16.6 7.8 L16.4 12.6 C16.4 14.6 13.6 14.6 13.6 12.6 Z", 1.4) + inked(2, "M2 21.8 C5 20.6 8 23 12 21.8 C16 20.6 19 23 22 21.6", "#3F86C8"),
    tundra: shape("#93A8EA", "M1.8 20.8 L10.2 4 L15 12 L17 9.4 L22.2 20.8 Z") + shape("#FFFEF8", "M10.2 4 L6.8 10.8 L9 9.8 L10.8 12 L13.4 9.4 Z", 1.4),
    uk: shape("#F0C876", "M7.6 21.8 L7.8 8.4 L12 1.6 L16.2 8.4 L16.4 21.8 Z") + `<circle cx="12" cy="12" r="2.9" fill="#FFFEF8" stroke="${INK}" stroke-width="1.4"/>` + inked(1.2, "M12 10.4 L12 12.2 L13.3 12.6 M7.8 8.6 L16.2 8.6 M7.8 17.2 L16.4 17.2") + inked(1.9, "M4.6 22 L19.4 22"),
    france: shape("#B9A6EA", "M12 1.6 C11.8 9.6 9 17 4.4 22 L8.8 22 C9.4 18.6 14.6 18.6 15.2 22 L19.6 22 C15 17 12.2 9.6 12 1.6 Z") + inked(1.6, "M9.8 11.8 L14.2 11.8 M7.4 17 L16.6 17"),
    egypt: shape("#F6CE7A", "M1.8 20.6 L12 3.6 L22.2 20.6 Z") + shape("#D9963E", "M12 3.6 L14.8 20.6 L22.2 20.6 Z", 1.4) + inked(1, "M7.8 11.6 L12.6 11.4 M5.4 15.8 L13.4 15.8"),
    china: inked(1.6, "M12 1.4 L12 5 M12 18.4 L12 22.8 M10.2 19 L10.2 21.6 M13.8 19 L13.8 21.6") + shape("#EE5B43", "M12 5 C18.4 5 20.6 8.4 20.6 11.8 C20.6 15.2 18.4 18.6 12 18.6 C5.6 18.6 3.4 15.2 3.4 11.8 C3.4 8.4 5.6 5 12 5 Z") + inked(1.2, "M9.2 5.6 C7.4 9.4 7.4 14.2 9.2 18 M14.8 5.6 C16.6 9.4 16.6 14.2 14.8 18") + shape("#FFD24A", "M8.8 4 L15.2 4 L15.2 6 L8.8 6 Z M8.8 17.6 L15.2 17.6 L15.2 19.6 L8.8 19.6 Z", 1.2),
    japan: shape("#EE5B43", "M5.6 8 L5 22 L8.2 22 L8.4 8 Z M15.6 8 L15.8 22 L19 22 L18.4 8 Z M4 11.4 L20 11.4 L20 13.8 L4 13.8 Z") + shape("#EE5B43", "M1.4 3.6 C7.6 5.4 16.4 5.4 22.6 3.6 L21.8 7.8 C16 8.8 8 8.8 2.2 7.8 Z"),
    brazil: shape("#7CC46A", "M2.4 22 C5.6 18 8.6 16.4 12 16.4 C15.4 16.4 18.4 18 21.6 22 Z") + shape("#FFFEF8", "M9.9 17 L10.6 10.2 C7.8 9.8 4.6 8.8 1.8 8 L1.8 5.9 L22.2 5.9 L22.2 8 C19.4 8.8 16.2 9.8 13.4 10.2 L14.1 17 Z", 1.5) + `<circle cx="12" cy="3.6" r="2" fill="#FFFEF8" stroke="${INK}" stroke-width="1.5"/>`,
  });
  const CLOUD = "M34 152 C14 152 5 139 5 121 C5 102 20 88 40 89 C34 62 54 45 78 50 C86 19 128 5 176 6 C228 4 270 20 280 50 C306 44 325 62 320 88 C341 87 355 102 355 122 C356 142 342 153 322 153 C240 157 130 156 34 152 Z";
  const BOARD = { wood: "#E3B677", post: "#B98A52" };
  /* A plank with a post, w by h, for the end screen and the vault. */
  const plank = (w, h, tall, line, foot) => `<path d="M${w / 2 - h * 0.13} ${h - 1} L${w / 2 - h * 0.12} ${tall} L${w / 2 + h * 0.14} ${tall} L${w / 2 + h * 0.13} ${h - 1}" fill="${BOARD.post}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>
    <path d="M2.4 3 C${w * 0.3} 1.2 ${w * 0.7} 3.4 ${w - 2.4} 2 C${w - 1.4} ${h * 0.4} ${w - 2.6} ${h * 0.7} ${w - 1.8} ${h - 1.6} C${w * 0.7} ${h - 0.4} ${w * 0.3} ${h - 2.6} 1.8 ${h - 1.4} C2.8 ${h * 0.7} 1.4 ${h * 0.3} 2.4 3 Z" fill="${BOARD.wood}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/>${foot}`;
  const blades = (x, y, k, c = INK) => `<g style="color:${c}">${pen(1.5 * k, `M${x - 9 * k} ${y} l${-2.4 * k} ${-6 * k} M${x - 5 * k} ${y} l${-0.4 * k} ${-8 * k} M${x + 6 * k} ${y} l${0.8 * k} ${-8 * k} M${x + 10 * k} ${y} l${2.6 * k} ${-6 * k}`)}</g>`;
  /* Medium's surfboard on two bamboo sticks, and hard's street nameplate, just as big. */
  const surf = (w, h, tall, line, stripes = true) => {
    const m = h / 2, post = x => shape("#E8B878", `M${x} ${h * 0.86} L${x - 0.4} ${tall} L${x + h * 0.17} ${tall} L${x + h * 0.16} ${h * 0.86} Z`, line), stripe = (x, bow) => `M${x} ${h * 0.09} C${x + bow} ${h * 0.35} ${x + bow} ${h * 0.65} ${x} ${h * 0.92}`;
    const body = `M${h * 0.06} ${m} C${h * 0.08} ${h * 0.2} ${h * 0.4} ${h * 0.06} ${h * 0.85} ${h * 0.05} C${w * 0.4} ${h * 0.02} ${w - h * 1.4} ${h * 0.03} ${w - h * 0.9} ${h * 0.1} C${w - h * 0.4} ${h * 0.18} ${w - h * 0.12} ${h * 0.36} ${w - 1.4} ${m} C${w - h * 0.12} ${h * 0.66} ${w - h * 0.4} ${h * 0.84} ${w - h * 0.9} ${h * 0.91} C${w - h * 1.4} ${h * 0.98} ${w * 0.4} ${h * 0.98} ${h * 0.85} ${h * 0.96} C${h * 0.4} ${h * 0.94} ${h * 0.08} ${h * 0.8} ${h * 0.06} ${m} Z`;
    return `${post(w * 0.27)}${post(w * 0.66)}${shape("#FFF6E4", body, line)}${stripes ? inked(line * 1.5, stripe(h * 0.52, -2.6) + stripe(w - h * 0.98, 2.6), "#F2785A") + inked(line * 0.6, stripe(w - h * 0.76, 2), "#F2785A") : ""}`;
  };
  const plate = (w, h, tall, line) => { const post = x => shape("#6B7285", `M${x} ${h * 0.9} L${x + 0.3} ${tall} L${x + h * 0.15} ${tall} L${x + h * 0.14} ${h * 0.9} Z`, line);
    return `${post(h * 0.34)}${post(w - h * 0.5)}${shape("#FFFEFA", `M2 2.6 C${w * 0.3} 1.4 ${w * 0.7} 3 ${w - 1.8} 1.8 C${w - 1.2} ${h * 0.4} ${w - 2.4} ${h * 0.7} ${w - 1.6} ${h - 1.4} C${w * 0.7} ${h - 0.4} ${w * 0.3} ${h - 2.2} 1.6 ${h - 1.2} C2.6 ${h * 0.7} 1.2 ${h * 0.3} 2 2.6 Z`, line)}${inked(line * 0.5, `M${h * 0.15} ${h * 0.16} L${w - h * 0.15} ${h * 0.14} L${w - h * 0.14} ${h * 0.85} L${h * 0.16} ${h * 0.87} Z`)}`; };
  /* A little square of paper grain, repeated over the whole page. */
  const grain = document.createElement("canvas"), g = grain.getContext("2d"); grain.width = grain.height = 360;
  const dots = g.createImageData(360, 360);
  for (let i = 0; i < dots.data.length; i += 4) { const v = Math.random() ** 2.2; dots.data.set([96, 66, 34, v * 40], i); }
  g.putImageData(dots, 0, 0);
  g.strokeStyle = "rgba(96, 66, 34, .10)"; g.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const x = Math.random() * 360, y = Math.random() * 360, a = Math.random() * 6.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 * Math.cos(a), y + 6 * Math.sin(a), x + 11 * Math.cos(a + 0.5), y + 11 * Math.sin(a + 0.5)); g.stroke(); }
  document.documentElement.style.setProperty("--grain", `url(${grain.toDataURL()})`);

  return {
    type: 1.6,                                            // how much bigger the word beside the seed is set, to be as wide as the pixels were
    fonts: ["Gochi Hand", "Pangolin", "Patrick Hand"],
    svg: {
      title: svg(224, 36, "224 36", letter("Dandeli", -2, 37, 76, 'textLength="226" lengthAdjust="spacingAndGlyphs"')),
      enn: `<div class="nfloat">${svg(34, 40, "34 40", letter("n", 5, 41, 48) + `<g transform="translate(5.4 -4) scale(1.1)">${pen(1.5, PUFF)}${TIPS}</g>`)}</div>`,
      trail: svg(14, 22, "16 22", `<g fill="currentColor"><circle cx="2.5" cy="17" r="1.4" opacity=".4"/><circle cx="7.5" cy="10.5" r="1.6" opacity=".6"/><circle cx="12.5" cy="4.5" r="1.8" opacity=".85"/></g>`, " margin: 0 0 4px 1px;"),
      smallN: svg(20, 30, "20 30", letter("n", 2.6, 25, 31) + `<g transform="translate(0 -7.6)">${pen(1.5, PUFF)}${TIPS}</g>`, " margin: 0 0 9px 1px; transform: rotate(8deg);"),
      bars: svg(24, 22, "24 22", pen(3, "M2 3.4 C8 2.6 16 3.8 22 3 M2.2 11.2 C9 10.4 15 11.6 21.8 10.8 M2 18.8 C8 19.6 15 18.2 22 19")),
      cross: svg(20, 20, "20 20", pen(3, "M3 3.4 C8 8 12.4 12.4 17 16.8 M16.6 3 C12 8 7.6 12 3.2 17")),
      arrow: svg(12, 18, "12 18", pen(2.4, "M2.6 2.4 C5.4 5 7.4 7 9.6 9.2 C7.4 11.2 5.2 13.4 2.8 15.8"), " margin-left: auto;"),
      back: svg(12, 18, "12 18", pen(2.6, "M9.6 2.2 C6.8 4.8 4.6 7 2.4 9.2 C4.6 11.4 7 13.6 9.4 16")),
      lock: svg(16, 18, "16 18", `<path d="M2.4 8 C6 7.4 10 7.4 13.8 8 C14.2 11 14 14 13.4 16.4 C10 17 6 17 2.8 16.4 C2 13.6 2 10.6 2.4 8 Z" fill="#FFE066" stroke="currentColor" stroke-width="1.6"/>${pen(1.8, "M4.4 7.6 C4 .4 12 .4 11.8 7.6")}`),
      soundOn: svg(26, 24, "26 24", `<path d="M2.4 8.8 L7 8.6 L13 3.4 L13.2 20.4 L7 15.6 L2.2 15.6 Z" fill="#FFE066" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${pen(2, "M16.8 8.4 C18.6 10.6 18.6 13.4 16.8 15.6 M20 5.6 C23.6 9.6 23.6 14.6 20 18.4")}`).replace("<svg", '<svg class="on"'),
      soundOff: svg(26, 24, "26 24", `<path d="M2.4 8.8 L7 8.6 L13 3.4 L13.2 20.4 L7 15.6 L2.2 15.6 Z" fill="#FFF" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><g style="color:#D93A22">${pen(2.6, "M17 8.6 C19 11 21.4 13.2 23.6 15.4 M23.4 8.4 C21.2 11 19.2 13 17 15.6")}</g>`).replace("<svg", '<svg class="off"'),
      cloud: svg(360, 162, "360 162", `<path d="${CLOUD}" fill="#FFFEF8" stroke="none" transform="translate(3 3)"/>${pen(3.2, CLOUD, `style="color:${INK}"`)}${pen(1.4, "M46 140 C120 146 220 146 300 141 M330 112 C334 118 334 126 330 132", 'style="color:#B9A8DC"')}`),
    },
    icon: (kind, size, color) => ICONS[kind] && svg(size * 1.12, size * 1.12, "24 24", ICONS[kind](color ?? INKED[kind])),
    season: (s, size) => SEASON[s] && svg(size * 1.16, size * 1.16, "24 24", SEASON[s]),
    number: (u, n) => `<span class="no" role="img" aria-label="Number ${n}">#${n}</span>`,
    word(text, level = "easy") {
      const size = text.length > 15 ? 15 : text.length > 11 ? 17.5 : 20, own = level !== "easy";
      g.font = `${size}px "Pangolin"`;
      const w = Math.ceil(g.measureText(text).width + 0.8 * text.length + (level === "medium" ? 76 : level === "hard" ? 74 : 36));
      const art = level === "medium" ? surf(w, 38, 78, 2.4) : level === "hard" ? plate(w, 38, 78, 2.4) : plank(w, 38, 78, 2.4, blades(w / 2, 79, 1.15)) + `<circle cx="8" cy="10" r="1.5" fill="${INK}"/><circle cx="${w - 8}" cy="30" r="1.5" fill="${INK}"/>`;
      return { width: w, html: `${svg(w, 81, `${w} 81`, art)}<b${own ? ` class="on-${level === "medium" ? "board" : "plate"}"` : ""} style="font-size:${size}px">${text}${level === "hard" ? "<i>SW1</i>" : ""}</b>` };
    },
    small: (n, season, level = "easy") => svg(38, 32, "38 32", (level === "medium" ? surf(38, 19, 31, 1.6, false) : level === "hard" ? plate(38, 19, 31, 1.6) : plank(38, 19, 31, 1.6, season === "winter" ? `<path d="M2 3.4 C6 -.6 14 2 20 .8 C27 -.4 33 .4 36.4 3.2 C30 5.4 26 3.6 20 5 C13 3.8 8 6 2 3.4 Z" fill="#FFFEF8" stroke="${INK}" stroke-width="1"/>` : season === "fall" ? `<path d="M10 30 c2 -3 5 -3 7 0 c-2 2 -5 2 -7 0 Z" fill="#F08A2C" stroke="${INK}" stroke-width="1"/><path d="M22 31 c2 -3 5 -3 7 0 c-2 2 -5 2 -7 0 Z" fill="#E8542C" stroke="${INK}" stroke-width="1"/>` : blades(19, 31, 0.62))) + letter(`#${n}`, 19, 14.8, String(n).length > 2 ? 12.5 : 14, `text-anchor="middle" style="color:${INK}"`, "Pangolin")),
  };
})());

Meadow.add("sketch", kit => {
  const { WIDE, TALL, HOME, TITLE_TOP, CX, CY, SLOTS, TAU, SEASONS, parts, make, mod, slot, still, perSeason: each } = kit;
  const INK = "#2B2118", Q = Math.min(6, Math.max(4, Math.round(3 * (window.devicePixelRatio || 1))));      // Q: how fine the drawings are
  const PAL = {
    spring: { sky: ["#FFDD62", "#FFE685", "#FFF0B0"], back: "#C8B4F0", backDark: "#A48ADB", front: "#AB92E2", frontDark: "#8063C6", hills: ["#C6E98F", "#9BD66E", "#74BA50"], bloom: "#FFE14D", tick: 0.75 },
    summer: { sky: ["#8FD6F2", "#AEE2F6", "#CDEEFA"], back: "#C8B4F0", backDark: "#A48ADB", front: "#AB92E2", frontDark: "#8063C6", hills: ["#D6E874", "#95D668", "#5DB457"], bloom: "#FF6B5E", tick: 0.75 },
    fall: { sky: ["#FAB25C", "#FCC57F", "#FDD9A8"], back: "#C8B4F0", backDark: "#A48ADB", front: "#AB92E2", frontDark: "#8063C6", hills: ["#EED277", "#C9BE61", "#97A04F"], bloom: null, tick: 0.6 },
    winter: { sky: ["#BCCBEF", "#CFDAF4", "#E1E8FA"], back: "#A9B8E6", backDark: "#8294D2", front: "#8C9EDA", frontDark: "#6477BF", hills: ["#FFFFFF", "#EEF3FD", "#F8FAFF"], bloom: null, tick: 0.4 },
  };
  /* The places of medium and hard. Their drawings (place-<name>-sketch.webp) leave the sky open. wash: what the strokes in it are done with. ground: what goes on under the drawing. */
  const PLACES = {
    beach: { sky: ["#8FD6F2", "#AEE2F6", "#CDEEFA"], wash: "#3F9CC8", ground: "#F2DDA9" },
    forest: { sky: ["#A9D8A0", "#C4E6B4", "#DDF2CC"], wash: "#3F8A4A", ground: "#8CCF7C" },
    desert: { sky: ["#C3A2E0", "#F0A8AE", "#FFD392"], wash: "#8A4FA8", ground: "#F5B879" },
    swamp: { sky: ["#F0957A", "#FFB878", "#FFDD9A"], wash: "#C8503C", ground: "#85C47E" },
    tundra: { sky: ["#A3AEEA", "#BFCAF4", "#DDE6FC"], wash: "#5A6CC0", ground: "#C6D5F6" },
    uk: { sky: ["#A9BAD8", "#C2D0E4", "#DDE6F1"], wash: "#5A74A0", ground: "#929EB7" },
    france: { sky: ["#C4A8E6", "#F1B8D0", "#FFD9BC"], wash: "#9A5CB0", ground: "#F3C4CD" },
    egypt: { sky: ["#8CD0EA", "#B9E4EA", "#F2ECC4"], wash: "#3F9CC8", ground: "#F5C37A" },
    china: { sky: ["#9484D6", "#B79CE2", "#EFB4CE"], wash: "#5A3EA8", ground: "#C3B1E7" },
    japan: { sky: ["#9ACBF3", "#C0DFF8", "#F8DFE9"], wash: "#4A8AC8", ground: "#9DDD85" },
    brazil: { sky: ["#7CC5F1", "#A6DAF6", "#D0EEFA"], wash: "#2F86C0", ground: "#90D37C" },
  };
  Object.assign(PAL, PLACES);
  /* Something for every season and every place, made the first time it's needed. */
  const every = draw => { const o = {}; for (const s of Object.keys(PAL)) { let made; Object.defineProperty(o, s, { enumerable: true, get: () => (made ??= draw(s)) }); } return o; };

  // ---------- the hand
  const roll = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };       // always the same "random" number for the same n
  const waver = (x, seed) => { const i = Math.floor(x), f = x - i, e = f * f * (3 - 2 * f); return (roll(i + seed * 57.3) * (1 - e) + roll(i + 1 + seed * 57.3) * e) * 2 - 1; };
  /* The same line, but by hand: it strays a little and finds its way back. */
  function hand(pts, seed, amp = 0.32, every = 2.6) {
    const out = [];
    let far = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], long = Math.hypot(x1 - x0, y1 - y0) || 1e-6, n = Math.max(1, Math.round(long / every));
      for (let k = 0; k < n; k++) { const q = k / n, d = (waver((far + long * q) / 5.5, seed) + 0.35 * waver((far + long * q) / 1.9, seed + 9)) * amp; out.push([x0 + (x1 - x0) * q - (y1 - y0) / long * d, y0 + (y1 - y0) * q + (x1 - x0) / long * d]); }
      far += long;
    }
    out.push(pts.at(-1));
    return out;
  }
  const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const along = (g, pts) => { g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], ...half(pts[i], pts[i + 1])); g.lineTo(...pts.at(-1)); };
  /* A pen line. It's pressed harder here and there. */
  function ink(g, pts, { w = 0.76, seed = 1, amp, color = INK } = {}) {
    const line = hand(pts, seed, amp);
    g.strokeStyle = color; g.lineCap = g.lineJoin = "round";
    for (let i = 0; i < line.length - 1; i++) {
      g.lineWidth = w * (0.96 + 0.2 * waver(i / 2.7, seed + 4));
      g.beginPath(); g.moveTo(...(i ? half(line[i - 1], line[i]) : line[0])); g.quadraticCurveTo(...line[i], ...(i < line.length - 2 ? half(line[i], line[i + 1]) : line.at(-1))); g.stroke();
    }
  }
  const area = (pts, seed = 1, amp = 0.35, dx = 0, dy = 0) => { const p = new Path2D(); along(p, hand([...pts, pts[0]], seed, amp).map(([x, y]) => [x + dx, y + dy])); p.closePath(); return p; };
  /* Marker: flat color, laid down a little off the lines, with the strokes still showing. */
  const OFF = [0.95, 0.6];
  function marker(g, pts, color, { angle = -0.5, seed = 1, off = OFF, strokes = 0.09, dark = "#5A3E9A" } = {}) {
    const p = area(pts, seed, 0.4, ...off), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot(Math.max(...xs) - x, Math.max(...ys) - y) + 6;
    g.save(); g.fillStyle = color; g.fill(p); g.clip(p); g.translate(x, y); g.rotate(angle); g.strokeStyle = dark; g.lineCap = "butt";
    for (let q = -r, n = 0; q < r; q += 3.1 + 1.6 * roll(seed + n), n++) { g.globalAlpha = strokes * (0.35 + 0.65 * roll(seed * 3 + n)); g.lineWidth = 1.5 + 2.3 * roll(seed * 7 + n); g.beginPath(); g.moveTo(-r, q); g.quadraticCurveTo(0, q + waver(n, seed) * 2.2, r, q + waver(n + 40, seed) * 1.4); g.stroke(); }
    g.restore();
  }
  /* Shading with the pen: a row of slanted lines. */
  function hatch(g, pts, { gap = 3.1, w = 0.36, alpha = 0.7, slope = -1.28, seed = 1 } = {}) {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], high = y1 - y0 + 4;
    g.save(); g.clip(area(pts, seed, 0)); g.strokeStyle = INK; g.globalAlpha = alpha; g.lineWidth = w; g.lineCap = "round"; g.beginPath();
    for (let x = x0 - high, n = 0; x < x1 + high; x += gap * (0.82 + 0.36 * roll(seed + n)), n++) { const s = 0.4 * waver(n / 2, seed); g.moveTo(x + s, y1 + 2); g.lineTo(x + high / -slope + s + waver(n, seed) * 0.7, y0 - 2); }
    g.stroke(); g.restore();
  }
  const drawing = (w, h, draw, pad = 0) => Object.assign(make((w + 2 * pad) * Q, (h + 2 * pad) * Q, g => { g.scale(Q, Q); g.translate(pad, pad); draw(g); }), { wide: w + 2 * pad, tall: h + 2 * pad, pad });
  /* Three takes of one drawing. They take turns, so the line breathes the way it does in a hand-drawn film. */
  const takes = (n, draw) => ({ takes: Array.from({ length: n }, (_, i) => draw(i)) });
  const both = c => [Object.assign(make(c.width, c.height, g => { g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); }), { wide: c.wide, tall: c.tall, pad: c.pad }), c];

  // ---------- the shapes, read off the meadow's own map
  const at = (x, y) => parts[y * WIDE + x], isSnow = (x, y) => at(x, y) === 5 || (at(x, y) === 1 && y >= 17);
  const depth = (x, y) => { const p = at(x, y); return isSnow(x, y) ? 1 : p >= 23 ? 5 : p >= 19 ? 4 : p >= 16 ? 3 : p >= 11 && p !== 14 ? 2 : p === 7 || p === 8 || p === 10 ? 1 : 0; };
  /* Fewer points for the same line: only the ones it turns at. */
  function simple(pts, eps) {
    if (pts.length < 3) return pts;
    const [[ax, ay], [bx, by]] = [pts[0], pts.at(-1)], long = Math.hypot(bx - ax, by - ay) || 1;
    let far = 0, where = 0;
    pts.forEach(([x, y], i) => { const d = Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / long; if (d > far) { far = d; where = i; } });
    return far <= eps ? [pts[0], pts.at(-1)] : [...simple(pts.slice(0, where + 1), eps).slice(0, -1), ...simple(pts.slice(where), eps)];
  }
  /* Where things of at least this depth begin, going down, column by column. It carries on past both edges, mirrored like the scenery is. */
  function skyline(d, eps) {
    const y = Array.from({ length: WIDE }, (_, x) => { for (let y = 0; y < TALL; y++) if (depth(x, y) >= d) return y; return TALL; });
    const line = simple(y.map((v, x) => [x + 0.5, v + 0.1]), eps);
    return [[-5, y[5]], [0, y[0] + 0.1], ...line.slice(1, -1), [WIDE, y[WIDE - 1] + 0.1], [WIDE + 5, y[WIDE - 6]]];
  }
  const down = line => [...line, [WIDE + 8, TALL + 4], [-8, TALL + 4]];
  /* The dark faces of the mountains, one by one. */
  function faces(index) {
    const seen = new Set(), found = [];
    const is = (x, y) => x >= 0 && x < WIDE && y >= 0 && y < TALL && at(x, y) === index && !(at(x, y - 1) !== index && at(x, y + 1) !== index && !isSnow(x, y - 1) && depth(x, y - 1) === depth(x, y + 1));
    for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) {
      if (!is(x, y) || seen.has(y * WIDE + x)) continue;
      const todo = [[x, y]], rows = new Map(); seen.add(y * WIDE + x);
      while (todo.length) {
        const [a, b] = todo.pop(), row = rows.get(b) ?? [a, a]; rows.set(b, [Math.min(row[0], a), Math.max(row[1], a)]);
        for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (is(c, d) && !seen.has(d * WIDE + c)) { seen.add(d * WIDE + c); todo.push([c, d]); }
      }
      if (rows.size < 5) continue;
      const list = [...rows].sort((a, b) => a[0] - b[0]), edge = i => simple(list.map(([y, r]) => [r[i] + i, y + 0.5]), 0.8);
      found.push({ left: edge(0), right: edge(1), shape: [...edge(0), ...edge(1).reverse()] });
    }
    return found;
  }
  const RIDGE = { back: skyline(1, 1.7), front: skyline(2, 1.7), hills: [skyline(3, 0.55), skyline(4, 0.55), skyline(5, 0.55)] };
  const DARK = { back: faces(8), front: faces(11) };
  const peaks = [[63, 17], [21, 30], [107, 30]];
  const scratches = parts.flatMap((p, i) => {
    const x = i % WIDE, y = (i / WIDE) | 0;
    if ((p !== 8 && p !== 11) || !x || at(x - 1, y) === p) return [];
    let long = 0; while (at(x + long, y) === p) long++;
    return long >= 3 && long < 6 && Array.from({ length: long }, (_, k) => k).every(k => at(x + k, y - 1) !== p && at(x + k, y + 1) !== p && depth(x + k, y - 1) === depth(x, y)) ? [[x, y]] : [];
  });

  // ---------- small things, drawn wherever they're needed
  const TUFTS = [[98, 82], [19, 83], [47, 87], [6, 88], [70, 88], [115, 88], [28, 96], [77, 96], [121, 96], [3, 97], [93, 97], [52, 99], [106, 100], [35, 102], [88, 104], [126, 104], [8, 105], [45, 106], [70, 106]];
  const FLOWERS = [[12, 100], [102, 100], [62, 102], [120, 103], [24, 104], [84, 104]], FARTHER = [[98, 223], [8, 228], [64, 229], [118, 235], [90, 242], [57, 243]];
  const tick = (g, x, y, n) => { for (const [dx, h, lean] of [[-0.9, 1.9, -0.7], [0, 2.4, 0.1], [0.9, 1.8, 0.8]]) ink(g, [[x + 1 + dx, y + 1.4], [x + 1 + dx + lean, y + 1.4 - h]], { w: 0.42, seed: n + dx, amp: 0.1 }); };
  function flower(g, x, y, color, n) {
    g.fillStyle = color; g.beginPath(); g.ellipse(x + 0.5, y + 0.4, 2.1, 1.5, 0, 0, TAU); g.fill();
    ink(g, [[x - 0.1, y + 1.3], [x + 0.2, y + 4.4]], { w: 0.45, seed: n, amp: 0.15 });
    ring(g, x, y, 1.95, 1.35, { w: 0.46, seed: n + 3 });
  }
  /* A loop drawn in one go, whose ends don't quite meet. */
  const ring = (g, x, y, rx, ry, { w = 0.6, seed = 1, amp = 0.16, from = -1.9 } = {}) => ink(g, Array.from({ length: 15 }, (_, i) => { const a = from + i / 14 * (TAU + 0.35); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; }), { w, seed, amp });
  /* A cloud is bare paper with a line around it. x, y: its bottom left corner. */
  function cloud(g, x, y, w, h, seed) {
    const k = w / 21, bumps = [[1.6, 0], [0.2, -2.6], [2.6, -4.6], [4.6, -4.3], [6, -7.4], [10, -8.2], [12.6, -6.4], [15.4, -7], [17.6, -4.9], [19.8, -4.2], [21, -1.8], [19.4, 0]].map(([a, b]) => [x + a * k, y + b * h / 8]);
    const p = new Path2D(); p.moveTo(...bumps[0]);
    const puffs = [[0, 2], [2, 4], [4, 6], [6, 8], [8, 11]], line = [];
    for (const [a, b] of puffs) { const [p0, p1] = [bumps[a], bumps[b]], c = half(p0, p1), r = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2, turn = Math.atan2(p0[1] - c[1], p0[0] - c[0]); for (let i = 0; i <= 8; i++) line.push([c[0] + r * 1.02 * Math.cos(turn + Math.PI * i / 8), c[1] + r * 0.96 * Math.sin(turn + Math.PI * i / 8)]); }
    g.fillStyle = "#FFFEF8"; g.fill(area([...line, [x + w * 0.5, y + 0.3]], seed, 0.15, 0.6, 0.4));
    ink(g, [...line, [x + w * 0.55, y + 0.25], line[0]], { w: 0.62, seed, amp: 0.2 });
  }
  const LEAF = ["#E8542C", "#F08A2C", "#FFC24A", "#C9402A"];
  function leaf(g, x, y, turn, size, color, w = 0.38) {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(size, size);
    const p = new Path2D("M-2.1 0 C-1.2 -1.5 0.8 -1.6 2.2 0 C0.8 1.5 -1.2 1.4 -2.1 0 Z");
    g.fillStyle = color; g.save(); g.translate(0.25, 0.2); g.fill(p); g.restore();
    g.strokeStyle = INK; g.lineWidth = w / size; g.lineCap = "round"; g.stroke(p); g.beginPath(); g.moveTo(-3.1, 0.2); g.lineTo(1.2, 0); g.stroke();
    g.restore();
  }
  /* The leaves around the foot of the stem, toothed like a real dandelion's. */
  const ROSETTE = ["M127.8 282.6 L116.4 272 L113.6 271.3 L116.4 265.3 L110.8 270.6 L99.5 267.9 L96.7 267.3 L99.6 261.3 L93.9 266.6 L82.6 264.2 L79.7 263.6 L83.9 258 L76.8 263.1 L65.2 261.6 L62 262 L72.1 267.9 L87.8 275.2 L103.6 282.1 L114.4 286.2 L126.5 286.5",
    "M130.3 282.6 L142.5 272.5 L145.3 271.9 L142.8 265.8 L148.2 271.4 L159.7 269.2 L162.6 268.7 L160.1 262.6 L165.5 268.2 L177.1 266.3 L180 265.8 L176.1 260 L182.9 265.4 L194.8 264.4 L198 265 L187.5 270.5 L171.2 277 L154.8 283.2 L143.7 286.8 L131.5 286.6",
    "M128.4 282.9 L125.7 273.1 L122.9 269.3 L118 264.2 L123.8 260.7 L116.4 262.5 L106.5 252.4 L112.7 249.4 L104.8 250.8 L94.3 241.2 L92 240 L96.6 248.3 L103.1 258.1 L109.8 267.7 L116.6 277.3 L126.1 284.7",
    "M129.7 282.9 L132.4 273.3 L135.2 269.7 L140.1 264.9 L134.3 261.2 L141.7 263.3 L151.6 253.7 L145.4 250.5 L153.2 252.1 L163.7 243.1 L166 242 L161.4 250 L154.8 259.4 L148.1 268.6 L141.3 277.8 L131.9 284.7"]
    .map(d => d.slice(1).split(" L").map(q => q.split(" ").map(Number)).map(([x, y]) => [43.3 + (x - 129) * 0.312, 94.4 + (y - 286.5) * 0.328]));
  function rosette(g, take) {
    stem(g, 0, 0, 78, 94, () => 0);
    ROSETTE.forEach((l, i) => { g.fillStyle = ["#79C257", "#79C257", "#69B348", "#69B348"][i]; g.fill(area(l, i, 0.05, 0.7, 0.5)); });
    ROSETTE.forEach((l, i) => { ink(g, [...l, l[0]], { w: 0.56, seed: i + 5 + take * 17, amp: 0.16 }); });
  }

  // ---------- the hills
  const land = each(s => {
    const P = PAL[s], snowy = s === "winter", shade = { strokes: 0.1, dark: "#4E3A8C" }, green = { strokes: snowy ? 0.1 : 0.13, dark: snowy ? "#8FA3D8" : "#2F6B2A", angle: -0.12 };
    return both(drawing(WIDE, TALL, g => {
      const range = (ridge, dark, light, deep, seed) => {
        marker(g, down(ridge), light, { ...shade, angle: -0.95, seed });
        g.save(); g.clip(area(down(ridge), seed, 0, 0.3, 0.2));
        dark.forEach((f, i) => { marker(g, f.shape, deep, { ...shade, angle: 1.05, seed: seed + i, off: [0.5, 0.4] }); hatch(g, f.shape, { seed: seed + i }); });
        g.restore();
      };
      range(RIDGE.back, DARK.back, P.back, P.backDark, 2);
      // snow: bare paper on the peaks, with a ragged edge
      for (const [i, [x, y]] of peaks.entries()) {
        const w = i ? 5.2 : 8, edge = [[-w * 0.72, w * 0.72], [-w * 0.42, w * 0.55], [-w * 0.2, w * 0.86], [w * 0.05, w * 0.5], [w * 0.3, w * 0.92], [w * 0.5, w * 0.56], [w * 0.78, w * 0.74]].map(([a, b]) => [x + a, y + b]);
        g.fillStyle = "#FFFEF8"; g.fill(area([[x, y - 0.2], ...edge.toReversed()], i, 0, 0.2, 0.25)); ink(g, edge, { w: 0.46, seed: i + 60, amp: 0.12 });
      }
      DARK.back.forEach((f, i) => ink(g, f.left, { w: 0.5, seed: i + 20 }));
      ink(g, RIDGE.back, { w: 0.8, seed: 3 });
      range(RIDGE.front, DARK.front, P.front, P.frontDark, 11);
      DARK.front.forEach((f, i) => ink(g, f.left, { w: 0.5, seed: i + 30 }));
      ink(g, RIDGE.front, { w: 0.8, seed: 5 });
      scratches.forEach(([x, y], i) => ink(g, [[x, y + 0.5], [x + 3.4, y + 0.3]], { w: 0.4, seed: i, amp: 0.15 }));
      RIDGE.hills.forEach((line, i) => { marker(g, down(line), P.hills[i], { ...green, seed: 40 + i, off: [0.7, 0.75] }); ink(g, line, { w: 0.76, seed: 50 + i, amp: 0.26 }); });
      g.globalAlpha = P.tick;
      TUFTS.forEach(([x, y], i) => tick(g, x, y, i));
      g.globalAlpha = 1;
      if (P.bloom) FLOWERS.forEach(([x, y], i) => flower(g, x, y, P.bloom, i));
    }));
  });
  const LITTER = Array.from({ length: 74 }, (_, i) => [roll(i * 3.1) * WIDE, 84 + (roll(i * 5.7) ** 0.8) * 24, roll(i * 7.3) * TAU, 0.72 + 0.36 * roll(i * 9.1), LEAF[Math.floor(roll(i * 11.9) * 4)]]).sort((a, b) => a[1] - b[1]);
  const litter = g => LITTER.forEach(l => leaf(g, ...l));
  const strewn = { get fall() { return (strewn.made ??= both(drawing(WIDE, TALL, litter))); } };
  const foot = takes(3, n => drawing(WIDE, TALL, g => rosette(g, n))), leafy = takes(3, n => drawing(WIDE, TALL, g => { rosette(g, n); litter(g); }));
  const flip = c => ({ takes: c.takes.map(q => both(q)[0]) });
  const planted = each(s => { const c = s === "fall" ? leafy : foot; return [flip(c), c]; });

  // ---------- the sky, the ground beyond the hills, and the clouds
  /* Broad strokes of a marker, side by side, that join up with the next stretch. */
  const washes = (g, y0, y1, color, seed, alpha) => {
    g.strokeStyle = color; g.lineCap = "butt";
    for (let y = y0, n = 0; y < y1; n++) { const w = 3.4 + 2.6 * roll(seed + n), a = roll(seed * 5 + n), b = roll(seed * 9 + n) * TAU; g.globalAlpha = alpha * a; g.lineWidth = w + 0.9; g.beginPath(); for (let x = -2; x <= WIDE + 2; x += 6) { const q = y + 0.9 * Math.sin(x / WIDE * TAU + b) + 0.35 * Math.sin(3 * x / WIDE * TAU + 2 * b); x < 0 ? g.moveTo(x, q) : g.lineTo(x, q); } g.stroke(); y += w; }
    g.globalAlpha = 1;
  };
  const SKY_FROM = -170, skies = every(s => drawing(WIDE, 250, g => {
    const P = PAL[s];
    g.translate(0, -SKY_FROM);
    P.sky.forEach((c, i) => { if (!i) return; g.fillStyle = c; g.beginPath(); g.moveTo(-2, 90); for (let x = -2; x <= WIDE + 2; x += 2) g.lineTo(x, [0, 13, 30][i] + 1.1 * Math.sin(2 * x / WIDE * TAU + i) + 0.7 * Math.sin(5 * x / WIDE * TAU + 2 * i)); g.lineTo(WIDE + 2, 90); g.fill(); });
    washes(g, SKY_FROM + 2, 80, P.wash ?? (s === "winter" ? "#8FA3D8" : s === "summer" ? "#3F9CC8" : s === "fall" ? "#D9701E" : "#E0A020"), 3, 0.11);
    washes(g, SKY_FROM + 4, 80, "#FFFFFF", 8, 0.2);
  }));
  const grounds = every(s => drawing(WIDE, 190, g => washes(g, 0, 190, PLACES[s] ? "#6B5A8E" : s === "winter" ? "#A9BBE6" : "#2F6B2A", 21, s === "winter" ? 0.12 : 0.16)));
  const dressing = each(s => drawing(WIDE, 281, g => {
    cloud(g, 48, 14.6, 21, 6, 4); cloud(g, 8, 26.6, 21, 6, 9); cloud(g, 6, 118.6, 21, 9, 2); cloud(g, 107, 111.6, 20, 8, 6);
    if (PAL[s].bloom) FARTHER.forEach(([x, y], i) => flower(g, x, y, PAL[s].bloom, i + 20));
  }));
  const nearClouds = drawing(WIDE, 24, g => { g.translate(0, 8); cloud(g, 6, 14.6, 21, 9, 2); cloud(g, 107, 7.6, 20, 8, 6); });
  const under = each(s => drawing(WIDE, 60, g => { if (PAL[s].bloom) FARTHER.forEach(([x, y], i) => flower(g, WIDE - x, y - 214, PAL[s].bloom, i + 30)); else if (s === "fall") LITTER.slice(0, 16).forEach(([x, , ...how], i) => leaf(g, x, 6 + i * 3.4 % 48, ...how)); }));
  const sun = drawing(WIDE, TALL, g => {
    g.fillStyle = "#FFD94A"; g.beginPath(); g.arc(92.3, 12.6, 7.4, 0, TAU); g.fill();
    ring(g, 91.5, 12, 7.3, 7.2, { w: 0.72, seed: 3, amp: 0.25 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.12, r = 9.4 + 0.5 * roll(i), q = 12.1 + 1.6 * roll(i + 9); ink(g, [[91.5 + r * Math.cos(a), 12 + r * Math.sin(a)], [91.5 + q * Math.cos(a + 0.05), 12 + q * Math.sin(a + 0.05)]], { w: 0.6, seed: i, amp: 0.1 }); }
  });

  /* The wind: loose lines with a curl at the end. */
  const LONG = new Path2D("M0 3 C5 2.3 10 3.5 13 3 C16.4 2.4 16.6 -0.4 14.6 -0.6 C13.1 -0.7 12.9 1 14 1.3"), SHORT = new Path2D("M0 3 C3 2.5 6 3.3 9.6 2.9");
  function curl(g, kind, x, y, color, w, alpha) { g.save(); g.translate(x, y); g.strokeStyle = color; g.lineWidth = w; g.lineCap = "round"; g.globalAlpha = alpha; g.stroke(kind === "long" ? LONG : SHORT); g.restore(); }
  const FAR = [["long", 0, 19, 0.1], ["short", 4, 27, 0.35], ["long", 0, 32, 0.6], ["short", 2, 23, 0.8]];
  function gusts(g, list, home, top, wind, { cw, left }, color, w, alpha) {
    const span = Math.max(160, cw + 40);
    for (let n = 0; n < Math.ceil(span / 160); n++) for (const [kind, x, y, f] of list) curl(g, kind, home + Math.floor(mod((wind + f) * 160 + n * 197, span)) - 24 + x - (cw > 160 ? left : 0), top + y, color, w, alpha);
  }
  function backdrop(g, s, camX, top, view) {
    const { cw, all, left, small } = view, first = Math.floor((camX - left) / WIDE), last = Math.floor((camX - left + cw) / WIDE);
    for (let k = first; k <= last; k++) { const x = left + WIDE * k - camX; kit.put(skies[s], x, top + SKY_FROM, g); if (top + 104 < all) kit.put(grounds[s], x, top + 104, g); }
    for (let k = first; k <= last; k++) if (k === HOME && !PLACES[s] && (small ? !view.plain : kit.landed)) kit.put(nearClouds, left + WIDE * k - camX, top - 8, g);
    if (kit.landed && !small) gusts(g, FAR, left - camX + WIDE * HOME, top, kit.wind, view, INK, 0.5, 0.5);
  }

  // ---------- the dandelion
  const PUFF = "#FFFEFA", HAZE = "#A993DA";
  /* One seed: a thin stalk and a little parachute. j: which take this is, so each is drawn a hair differently. */
  function seedling(g, a, { big = false, j = 0, x = CX, y = CY, stalk = true, pen = INK } = {}) {
    const n = Math.round(a * 40) + j * 31, off = (k, by) => (roll(n + k) - 0.5) * by, long = big ? 7.4 : 5.8, wide = big ? 0.98 : 0.86;
    const bx = x + 8.8 * Math.cos(a), by = y + 8.8 * Math.sin(a), tip = (r, d) => [bx + r * Math.cos(a + d), by + r * Math.sin(a + d)], spread = big ? [-0.92, -0.46, 0, 0.46, 0.92] : [-0.8, -0.28, 0.28, 0.8];
    // the parachute's own white
    const fan = new Path2D(); fan.moveTo(...tip(-0.7, 0)); for (let i = 0; i <= 8; i++) { const d = -wide - 0.08 + (2 * wide + 0.16) * i / 8; fan.lineTo(...tip(long + (big ? 0.9 : 0.55) * (i % 2 ? 0.15 : 1), d)); } fan.closePath();
    g.fillStyle = PUFF; g.fill(fan);
    g.strokeStyle = pen; g.lineCap = g.lineJoin = "round";
    if (big) { g.lineWidth = 0.95; g.stroke(fan); }
    const root = [x + 2.7 * Math.cos(a), y + 2.7 * Math.sin(a)];
    if (big) { g.beginPath(); g.moveTo(...root); g.lineTo(bx, by); g.lineWidth = 2; g.stroke(); g.strokeStyle = "#FFF6D6"; g.lineWidth = 0.85; g.stroke(); g.strokeStyle = INK; }
    g.beginPath();
    if (!big && stalk) { g.moveTo(...root); g.quadraticCurveTo((root[0] + bx) / 2 + off(1, 0.8), (root[1] + by) / 2 + off(2, 0.8), bx, by); }
    spread.forEach((d, i) => { const [ex, ey] = tip(long * (0.93 + 0.12 * roll(n + 7 * i)), d + off(i + 3, 0.1)), [mx, my] = tip(long * 0.55, d * 0.86); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); });
    g.lineWidth = big ? 0.52 : 0.4; g.stroke();
    // the tiny hairs at the ends
    g.beginPath(); for (const d of spread) for (const h of [-0.42, 0.42]) { const [ex, ey] = tip(long * 0.95, d); g.moveTo(ex, ey); g.lineTo(ex + 1.25 * Math.cos(a + d + h), ey + 1.25 * Math.sin(a + d + h)); }
    g.lineWidth = big ? 0.42 : 0.32; g.stroke();
  }
  /* The seeds that face you, in the round, full head: little fans in pencil. */
  function fans(g, r, count, long, j, seed) {
    g.strokeStyle = "#8878B4"; g.lineCap = "round"; g.lineWidth = 0.36; g.beginPath();
    for (let i = 0; i < count; i++) {
      const a = (i + 0.35 * roll(seed + i)) / count * TAU, q = r + 0.8 * (roll(seed * 3 + i) - 0.5), x = CX + q * Math.cos(a), y = CY + q * Math.sin(a);
      for (const d of [-0.75, 0, 0.75]) { const t = a + d + 0.12 * (roll(seed + i * 5 + d + j) - 0.5), l = long * (0.85 + 0.3 * roll(seed + i * 7 + d)); g.moveTo(x, y); g.lineTo(x + l * Math.cos(t), y + l * Math.sin(t)); }
    }
    g.stroke();
  }
  /* The soft middle: short pencil strokes every which way, closer together on the side away from the sun. */
  function fluff(g, r, count, j, only = () => true) {
    g.lineCap = "round"; g.strokeStyle = HAZE;
    for (let i = 0; i < count; i++) {
      const a = roll(i * 2.3 + j * 0.01) * TAU, q = 3.4 + (r - 3.4) * Math.sqrt(roll(i * 4.1)), dark = 0.5 + 0.5 * Math.cos(a - 0.95);
      if (!only(a)) continue;
      const x = CX + q * Math.cos(a), y = CY + q * Math.sin(a), l = 1 + 1.1 * roll(i * 6.7), t = a + (roll(i * 8.9 + j) - 0.5) * 0.7;
      g.globalAlpha = 0.45 + 0.5 * dark; g.lineWidth = 0.38; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(t), y + l * Math.sin(t)); g.stroke();
    }
    g.globalAlpha = 1;
  }
  function heart(g, j) {
    g.fillStyle = "#DDBB7C"; g.beginPath(); g.arc(CX + 0.35, CY + 0.25, 2.5, 0, TAU); g.fill();
    ring(g, CX, CY, 2.45, 2.4, { w: 0.55, seed: 7 + j, amp: 0.12 });
    g.fillStyle = INK; for (const [x, y] of [[-0.9, -0.5], [0.7, -0.8], [-0.3, 0.8], [1, 0.6]]) { g.beginPath(); g.arc(CX + x, CY + y, 0.24, 0, TAU); g.fill(); }
  }
  const disc = (g, r, alpha = 1) => { g.fillStyle = PUFF; g.globalAlpha = alpha; g.beginPath(); g.arc(CX, CY, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
  const others = f => [...f.others].sort((a, b) => a - b), beside = (a, b) => Math.abs(mod(a - b + Math.PI, TAU) - Math.PI);
  const head = f => takes(3, j => drawing(WIDE, TALL, g => {
    const full = f.packed, list = full && !f.others.size ? Array.from({ length: SLOTS }, (_, k) => k) : others(f), mine = f.mine && !f.mine.hidden ? f.mine.a : null, many = list.length + (f.mine ? 1 : 0) > 12;
    if (full) disc(g, 14);
    for (const k of list) seedling(g, slot(k), { j, stalk: !full, pen: full ? "#4B4058" : many ? "#3E3447" : INK });
    if (full) {
      disc(g, 10.4);
      const side = new Path2D(); side.arc(CX, CY, 13.6, -0.35, 2.2); side.arc(CX - 3.4, CY - 4.6, 13.2, 1.75, 0.1, true); side.closePath(); g.fillStyle = "#CDBFEA"; g.globalAlpha = 0.4; g.fill(side); g.globalAlpha = 1;   // its shady side
      fans(g, 8, 17, 3.7, j, 5); fans(g, 4.7, 10, 2.7, j, 23); fluff(g, 12.6, 46, j);
    }
    else if (many) { const near = a => [...list.map(slot), ...(f.mine ? [f.mine.a] : [])].some(b => beside(a, b) < 0.16); g.save(); const wedge = new Path2D(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; if (near(a)) { wedge.moveTo(CX, CY); wedge.arc(CX, CY, 8.2, a - 0.09, a + 0.09); wedge.closePath(); } } g.fillStyle = PUFF; g.globalAlpha = 0.92; g.fill(wedge); g.restore(); fluff(g, 8.4, 84, j, near); }
    if (mine !== null) seedling(g, mine, { big: true, j });
    heart(g, j);
  }));
  const wholeHead = head({ others: new Set(Array.from({ length: SLOTS }, (_, k) => k)), mine: null, packed: true });
  /* A seed that has let go: turned to face b, and still where it was when it faced a. */
  const loose = (a, b, mine, flying) => drawing(WIDE, TALL, g => {
    const x = CX + 9 * (Math.cos(a) - Math.cos(b)), y = CY + 9 * (Math.sin(a) - Math.sin(b));
    seedling(g, b, { big: mine, x, y });
    if (!flying) return;
    g.save(); g.translate(x + 2.4 * Math.cos(b), y + 2.4 * Math.sin(b)); g.rotate(b); g.fillStyle = "#8A5A34"; g.strokeStyle = INK; g.lineWidth = 0.35; g.beginPath(); g.ellipse(0, 0, 1.7, 0.72, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  });
  const inner = before => drawing(WIDE, TALL, g => { if (before.packed) { disc(g, 9.4, 0.95); fluff(g, 10.5, 120, 0); } else fluff(g, 7.4, 60, 0); });
  /* The stem: two pen lines with green between them, bent by the wind. */
  function stem(g, x, top, from, foot, bow) {
    const side = (at, seed) => { const out = []; for (let y = from; y < foot + 3; y += 4) { const q = Math.min(y, foot); out.push([x + at + bow(q) + 0.28 * waver(q / 6, seed), top + q]); if (q === foot) break; } return out.length > 1 ? out : [...out, [x + at, top + foot]]; };
    const l = side(41.5, 3), r = side(44.6, 8), p = new Path2D();
    along(p, l.map(([a, b]) => [a + 0.5, b])); for (const q of r.toReversed()) p.lineTo(q[0] + 0.5, q[1]); p.closePath();
    g.fillStyle = "#8AD05E"; g.fill(p); g.strokeStyle = INK; g.lineCap = g.lineJoin = "round"; g.lineWidth = 0.72;
    for (const line of [l, r]) { g.beginPath(); along(g, line); g.stroke(); }
  }
  const wisps = {};
  const wisp = size => (wisps[size] ||= takes(2, j => drawing(11 * size, 12 * size, g => {
    g.translate(5.5 * size, 5 * size); g.rotate(0.62); g.scale(size, size);
    const p = new Path2D("M-4.6 -1.6 C-3 -5.6 3 -5.6 4.6 -1.6 L0 2 Z"); g.fillStyle = PUFF; g.fill(p);
    g.strokeStyle = INK; g.lineCap = "round"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(0, 6.4); g.lineTo(0, 2); for (const [x, y] of [[-4.2, -1.6], [-2.3, -3.8], [0, -4.6], [2.3, -3.8], [4.2, -1.6]]) { g.moveTo(0, 2); g.lineTo(x + (j ? 0.2 : -0.1), y + (j ? -0.15 : 0.15)); } g.stroke();
    g.fillStyle = "#8A5A34"; g.beginPath(); g.ellipse(0, 7, 0.75, 1.5, 0, 0, TAU); g.fill();
  }, 2)));

  // ---------- the sign with the day's number
  let day = 1;
  const signs = {};
  function board(g, s) {
    const wood = [[12.4, 206.6], [30, 207.3], [46.8, 208.8], [46.4, 223.4], [29, 222.6], [12, 221.2]], post = [[27, 222.6], [32, 223], [32, 238], [27.2, 238]];
    g.fillStyle = "#B98A52"; g.fill(area(post, 1, 0.1, 0.6, 0.3)); ink(g, [[27, 222.8], [27.2, 237.4]], { w: 0.66, seed: 1 }); ink(g, [[32, 223], [31.8, 237.6]], { w: 0.66, seed: 2 });
    g.fillStyle = "#E3B677"; g.fill(area(wood, 3, 0.15, 0.8, 0.6)); ink(g, [...wood, wood[0]], { w: 0.8, seed: 4, amp: 0.25 });
    g.globalAlpha = 0.5; ink(g, [[14.4, 219], [25, 219.8]], { w: 0.36, seed: 5 }); ink(g, [[34, 210], [44.4, 211]], { w: 0.36, seed: 6 }); g.globalAlpha = 1;
    g.fillStyle = INK; for (const [x, y] of [[14.6, 209], [14.4, 218.4], [44.4, 211.2], [44.2, 220.8]]) { g.beginPath(); g.arc(x, y, 0.42, 0, TAU); g.fill(); }
    g.save(); g.translate(29.6, 215.6); g.rotate(0.065); g.fillStyle = INK; g.font = `${String(day).length > 2 ? 10.5 : 12.6}px "Pangolin", cursive`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`#${day}`, 0, 0); g.restore();
    if (s === "winter") { const cap = [[11.6, 207.2], [14, 204.6], [20, 204.9], [27, 205.2], [35, 205.7], [43, 206.4], [47.4, 208.6], [44, 209.4], [39, 208.9], [33, 209.6], [26, 208], [19, 208.5], [14, 207.6]]; g.fillStyle = "#FFFEF8"; g.fill(area(cap, 5, 0.1)); ink(g, [...cap, cap[0]], { w: 0.5, seed: 9, amp: 0.15 }); }
    else if (s === "fall") for (const [x, y, t] of [[23, 237.6, 0.4], [28, 238.4, 2.6], [34, 237.8, 1.2], [37, 238.6, 0.2]]) leaf(g, x, y, t, 0.95, LEAF[Math.floor(x) % 4]);
    else for (const [x, y] of [[21, 236.6], [24.4, 237.2], [32.6, 237], [36, 236.4]]) tick(g, x, y, x);
  }
  function number(n) { day = n; for (const s of SEASONS) signs[s] = null; }
  const sign = Object.create(null); for (const s of SEASONS) Object.defineProperty(sign, s, { get: () => (signs[s] ??= takes(2, () => drawing(WIDE, 281, g => board(g, s)))) });

  /* A place's own sign, with the number in the same hand. */
  const LIGHT = new Set(["#FFE9B0", "#F4EBC4", "#FFFFFF", "#FFE48E"]);
  const numbered = (sign, digits, text, p) => Object.assign(make(sign.width, sign.height, g => {
    const k = sign.width / sign.wide;
    g.drawImage(sign, 0, 0); g.scale(k, k); g.translate(sign.pad + 21.6 + (p.x ?? 0), sign.pad + p.y - 200 + 4); if (p.slant) g.rotate(-1 / 14);
    g.font = `${text.length > 2 ? 9.6 : 11.4}px "Pangolin", cursive`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    if (LIGHT.has(p.ink)) { g.strokeStyle = INK; g.lineWidth = 1.7; g.strokeText(`#${text}`, 0, 0); g.fillStyle = "#FFFDF2"; } else g.fillStyle = INK;
    g.fillText(`#${text}`, 0, 0);
  }), { wide: sign.wide, tall: sign.tall, pad: sign.pad });

  /* What's in the air over some of the places: rain, snow, sand and fireflies. */
  function air(g, name, t, x0, y0, view, still) {
    if (name === "uk" && !still) {                         // rain, and a splash wherever a drop lands on the ground
      const tall = view.ch + 16, wide = view.cw + 60; g.lineCap = "round";
      for (const [share, fast, color, w, much, long, from] of [[330, 118, "#5A78AE", 0.36, 0.5, 2.6, 0], [330, 172, "#2F4F8C", 0.55, 0.72, 4.6, 500]]) {
        g.strokeStyle = color; g.lineWidth = w; g.globalAlpha = much; g.beginPath();
        for (let i = from, n = from + Math.round(wide * tall / share); i < n; i++) { const y = (roll(i + 0.5) * tall + t * fast * (0.86 + 0.28 * roll(i + 0.2))) % tall - 10, x = (roll(i) * wide + y * 0.35) % wide - 30, l = long * (0.75 + 0.6 * roll(i + 0.8)); g.moveTo(x, y); g.lineTo(x + 0.35 * l, y + l); }
        g.stroke();
      }
      g.strokeStyle = "#2F4F8C"; g.lineWidth = 0.42;
      for (let i = 0, n = Math.round(view.cw / 7); i < n; i++) { const p = t / 0.5 + roll(i + 0.1), k = Math.floor(p), q = p - k; if (q > 0.75) continue; const x = view.cw * roll(i * 3.1 + k * 1.7), y = y0 + 253 + 74 * roll(i * 5.3 + k * 2.9) ** 1.2, d = 0.8 + 2.2 * q; g.globalAlpha = 0.8 * (1 - q); g.beginPath(); g.moveTo(x - d * 0.6, y - d * 0.5); g.lineTo(x - d * 1.2, y - d * 1.1); g.moveTo(x + d * 0.6, y - d * 0.5); g.lineTo(x + d * 1.2, y - d * 1.1); g.moveTo(x, y - d * 0.8); g.lineTo(x, y - d * 1.5); g.stroke(); }
      g.globalAlpha = 1;
    } else if (name === "tundra" && !still) {              // snow
      const tall = view.ch + 16, wide = view.cw + 40; g.fillStyle = "#FFFEF8"; g.strokeStyle = "#5A6CC0"; g.lineWidth = 0.3;
      for (const [share, fast, size, sway, from] of [[400, 14, 0.62, 3, 0], [560, 24, 1.2, 7, 500]]) {
        g.beginPath(); for (let i = from, n = from + Math.round(wide * tall / share); i < n; i++) { const y = (roll(i + 0.5) * tall + t * fast * (0.8 + 0.4 * roll(i + 0.2))) % tall - 8, x = (roll(i) * wide + y * 0.18 + sway * Math.sin(t * (0.5 + 0.5 * roll(i + 0.8)) + i) + wide) % wide - 20, r = size * (0.8 + 0.4 * roll(i + 0.6)); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
        g.fill(); g.globalAlpha = 0.8; g.stroke(); g.globalAlpha = 1;
      }
    } else if ((name === "desert" || name === "egypt") && !still) {
      const wide = view.cw + 60; g.strokeStyle = name === "desert" ? "#A8502C" : "#A87428"; g.lineCap = "round"; g.lineWidth = 0.4;
      for (let i = 0, n = Math.round(wide / 12); i < n; i++) { const x = (roll(i) * wide + t * (30 + 34 * roll(i + 0.7))) % wide - 30, y = y0 + 254 + 64 * roll(i + 0.3) + 2 * Math.sin(t * 1.7 + i), l = 2.5 + 3.5 * roll(i + 0.4); g.globalAlpha = 0.25 + 0.3 * roll(i + 0.1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 0.5, x + l, y); g.stroke(); }
      g.globalAlpha = 1;
    } else if (name === "swamp") Places.glow(t, x0, y0, view, still, (x, y, a) => { g.globalAlpha = a; g.fillStyle = "rgba(255, 240, 120, .45)"; g.beginPath(); g.arc(x, y, 2.3, 0, TAU); g.fill(); g.fillStyle = "#FFF6A8"; g.strokeStyle = "#7A6A1E"; g.lineWidth = 0.32; g.beginPath(); g.arc(x, y, 0.95, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; });
  }

  /* The front of a new season: a rough edge, like the end of a brush stroke. */
  function edge(g, e, { all }) {
    g.moveTo(-5, -5); g.lineTo(e.x, -5);
    for (let y = -5; y <= all + 5; y += 3) g.lineTo(e.x + 9 * waver(y / 26, e.step % 7) + 5 * waver(y / 7, 3 + e.step % 5) + 2.5 * waver(y / 2.6, 9), y);
    g.lineTo(-5, all + 5); g.closePath();
  }
  const streaks = drawing(60, 281, g => { for (let i = 0; i < 62; i++) { const y = 3 + i * 4.5 + 2 * roll(i), x = 2 + 20 * roll(i * 3), l = 14 + 20 * roll(i * 5), tail = roll(i * 7) > 0.55; const p = new Path2D(`M${x} ${y} C${x + l * 0.4} ${y - 0.8} ${x + l * 0.7} ${y + 0.7} ${x + l} ${y}${tail ? ` c3 -0.6 3 -3.2 1 -3.2 c-1.4 0 -1.5 1.6 -0.4 1.8` : ""}`); g.lineCap = "round"; g.strokeStyle = "#FFFEF8"; g.lineWidth = 1.7; g.stroke(p); g.strokeStyle = INK; g.lineWidth = 0.42; g.globalAlpha = 0.75; g.stroke(p); g.globalAlpha = 1; } });

  return {
    fine: u => Math.min(6, Math.max(3, Math.round(u * (window.devicePixelRatio || 1)))), smooth: true,
    sky: Object.fromEntries(Object.entries(PAL).map(([s, P]) => [s, P.sky[0]])), ground: Object.fromEntries(Object.entries(PAL).map(([s, P]) => [s, P.ground ?? P.hills[2]])), windFar: {}, windNear: "",
    places: true, numbered, air,
    ahead(s) { skies[s]; grounds[s]; },
    backdrop, land, planted, strewn, dressing, under, sign, number, sun, streaks, wisp, head, titleHead: wholeHead, loose, inner, stem, edge,
    curls(g, list, home, top, opacity, behind, wind, view) { if (!behind) gusts(g, list, home, top, wind, view, "#FFFEF8", 0.62, 0.85); },
    bit(g, s, px, color, x, y, p) {
      if (s === "fall") return leaf(g, x, y, p * 9 + px.length, 0.92, LEAF[px.length % 4]);
      if (s === "japan") { g.save(); g.translate(x, y); g.rotate(p * 7 + px.length); g.fillStyle = color; g.strokeStyle = "#A8406A"; g.lineWidth = 0.28; g.beginPath(); g.ellipse(0, 0, 1.35, 0.8, 0, 0, TAU); g.fill(); g.stroke(); return g.restore(); }
      if (PLACES[s]) return leaf(g, x, y, p * 9 + px.length, 0.92, color);
      const r = px.length > 1 ? 1.05 : 0.7; g.fillStyle = "#FFFFFF"; g.strokeStyle = "#6477BF"; g.lineWidth = 0.3; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
    },
  };
});

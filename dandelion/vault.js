"use strict";
/* The vault: a wall calendar with a little wooden sign on every day that has come and gone. The picture on top is the season the month belongs to. */
const Vault = (() => {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const seasonOf = m => ["spring", "summer", "fall", "winter"][Math.floor((m + 10) % 12 / 3)];        // March to May, June to August, September to November, December to February

  // ---------- the little sign: 18 by 15 art pixels, each two pixels wide, with the day's number on it
  const HASH = "0101011111010101111101010", DIGITS = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001011001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111" };
  const FOOT = {                                         // what lies around the post: [color, x, y, width]
    spring: [["#33691F", 4, 12, 1], ["#33691F", 12, 12, 1], ["#6DBB46", 5, 13, 1], ["#33691F", 6, 13, 1], ["#33691F", 11, 13, 1], ["#6DBB46", 12, 13, 1], ["#6DBB46", 3, 14, 3], ["#33691F", 6, 14, 6], ["#6DBB46", 12, 14, 3]],
    fall: [["#D9481C", 5, 13, 2], ["#F5B83D", 11, 13, 2], ["#F08A24", 3, 14, 3], ["#B8321A", 6, 14, 2], ["#D9481C", 8, 14, 3], ["#F5B83D", 11, 14, 1], ["#F08A24", 12, 14, 3]],
    winter: [["#FFFFFF", 5, 13, 8], ["#FFFFFF", 3, 14, 12], ["#BCCBEA", 11, 14, 4], ["#BCCBEA", 11, 13, 2], ["#FFFFFF", 2, 0, 9], ["#FFFFFF", 13, 0, 3], ["#FFFFFF", 3, 1, 3], ["#FFFFFF", 9, 1, 1]] };
  FOOT.summer = FOOT.spring;
  function sign(number, season) {
    const text = String(number), hash = number < 100 ? 6 : 0, dots = [], at = 1 + Math.floor((16 - hash - (4 * text.length - 1)) / 2);   // past 99 the number needs the room, like on the big sign
    const write = (rows, wide, x) => { for (let k = 0; k < rows.length; k++) if (rows[k] === "1") dots.push(["#3A2412", x + k % wide, 2 + Math.floor(k / wide), 1]); };
    dots.push(["#3A2412", 1, 0, 17], ["#3A2412", 0, 8, 17]); for (let y = 1; y < 8; y++) dots.push(["#3A2412", 0, y, 18], [y === 1 ? "#E6BC7E" : y === 7 ? "#9C6A36" : "#C99455", 1, y, 16]);
    for (let y = 9; y < 14; y++) dots.push(["#3A2412", 7, y, 4], ["#B98446", 8, y, 1], ["#8A5C2E", 9, y, 1]);
    if (hash) write(HASH, 5, at);
    [...text].forEach((c, i) => write(DIGITS[c], 3, at + hash + 4 * i));
    dots.push(...FOOT[season]);
    return `<svg width="36" height="30" viewBox="0 0 18 15" shape-rendering="crispEdges" aria-hidden="true">${dots.map(([c, x, y, w]) => `<path fill="${c}" d="M${x} ${y}h${w}v1h-${w}z"/>`).join("")}</svg>`;
  }

  // ---------- the calendar
  let shown = null;                                      // the month it's open to, counted from the year 0
  const thisMonth = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  const name = month => `${MONTHS[month % 12]} ${Math.floor(month / 12)}`;
  function html(arrow, back) {
    const last = thisMonth(), first = Math.min(last, Today.FROM[0] * 12 + Today.FROM[1]);
    shown = Math.min(last, Math.max(first, shown ?? last));
    const y = Math.floor(shown / 12), m = shown % 12, season = seasonOf(m), lead = new Date(y, m, 1).getDay(), long = new Date(y, m + 1, 0).getDate(), now = new Date();
    const cell = d => {
      if (d < 1 || d > long) return "<td></td>";
      const number = Today.past(y, m, d), today = shown === last && d === now.getDate();
      return number ? `<td class="hung ${season}"><button type="button" data-puzzle="${number}" aria-label="${MONTHS[m]} ${d}, number ${number}"><i>${d}</i>${sign(number, season)}</button></td>`
        : today ? `<td class="today" aria-current="date"><button type="button" data-puzzle="${Today.number()}" aria-label="Today, ${MONTHS[m]} ${d}, number ${Today.number()}"><i>${d}</i></button></td>` : `<td><i>${d}</i></td>`;
    };
    const turn = (by, svg) => (shown + by < first || shown + by > last ? "<span></span>" : `<button type="button" data-turn="${by}" aria-label="${name(shown + by)}">${svg}</button>`);
    return `<div class="calendar"><canvas data-season="${season}" width="151" height="68" role="img" aria-label="The meadow in ${season}"></canvas>
      <div class="month">${turn(-1, back)}<h3>${name(shown).toUpperCase()}</h3>${turn(1, arrow)}</div>
      <table><thead><tr>${DAYS.map(d => `<th scope="col" abbr="${d}">${d[0]}</th>`).join("")}</tr></thead>
      <tbody>${Array.from({ length: Math.ceil((lead + long) / 7) }, (_, w) => `<tr>${DAYS.map((_, i) => cell(w * 7 + i + 1 - lead)).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  return { html, turn(by) { shown += by; }, reset() { shown = null; } };
})();

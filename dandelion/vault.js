"use strict";
/* The vault: a wall calendar with a little wooden sign on every day that has come and gone. The picture on top goes with the month: its season, or the terrain or country that comes to mind. */
const Vault = (() => {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const seasonOf = m => ["spring", "summer", "fall", "winter"][Math.floor((m + 10) % 12 / 3)];        // March to May, June to August, September to November, December to February

  /* January to December on the other levels. Terrains: snow all winter, a forest in bloom, the beach, the desert when it's hottest, and the swamp in its Halloween colors.
     Countries, two months each: lanterns for the Lunar New Year, cherry blossoms, the longest days on the Nile, Rio's beach, Paris as the leaves turn, and rainy London up to Christmas. */
  const SCENES = {
    medium: ["tundra", "tundra", "forest", "forest", "forest", "beach", "beach", "desert", "desert", "swamp", "swamp", "tundra"],
    hard: ["china", "china", "japan", "japan", "egypt", "egypt", "brazil", "brazil", "france", "france", "uk", "uk"],
  };

  let shown = null;                                      // the month it's open to, counted from the year 0
  const thisMonth = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  const name = month => `${MONTHS[month % 12]} ${Math.floor(month / 12)}`;
  function html(arrow, back, level) {
    const last = thisMonth(), first = Math.min(last, Today.FROM[0] * 12 + Today.FROM[1]);
    shown = Math.min(last, Math.max(first, shown ?? last));
    const y = Math.floor(shown / 12), m = shown % 12, season = seasonOf(m), scene = SCENES[level.id]?.[m] ?? season, lead = new Date(y, m, 1).getDay(), long = new Date(y, m + 1, 0).getDate(), now = new Date();
    const cell = d => {
      if (d < 1 || d > long) return "<td></td>";
      const number = Today.past(y, m, d), today = shown === last && d === now.getDate(), day = Today.day(new Date(y, m, d));
      return number ? `<td class="hung ${level.id === "easy" ? season : level.id}"><button type="button" data-puzzle="${number}" data-day="${day}" aria-label="${MONTHS[m]} ${d}, number ${number}"><i>${d}</i>${Signs.small(number, season, level.id)}</button></td>`
        : today ? `<td class="today" aria-current="date"><button type="button" data-puzzle="${Today.number(now)}" data-day="${day}" aria-label="Today, ${MONTHS[m]} ${d}, number ${Today.number(now)}"><i>${d}</i></button></td>` : `<td><i>${d}</i></td>`;
    };
    const turn = (by, svg) => (shown + by < first || shown + by > last ? "<span></span>" : `<button type="button" data-turn="${by}" aria-label="${name(shown + by)}">${svg}</button>`);
    return `<div class="calendar"><canvas data-season="${scene}" width="151" height="68" role="img" aria-label="${level.id === "easy" ? `The meadow in ${season}` : Modes.name(scene)}"></canvas>
      <div class="month">${turn(-1, back)}<h3>${name(shown).toUpperCase()}</h3>${turn(1, arrow)}</div>
      <table><thead><tr>${DAYS.map(d => `<th scope="col" abbr="${d}">${d[0]}</th>`).join("")}</tr></thead>
      <tbody>${Array.from({ length: Math.ceil((lead + long) / 7) }, (_, w) => `<tr>${DAYS.map((_, i) => cell(w * 7 + i + 1 - lead)).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  return { html, turn(by) { shown += by; }, reset() { shown = null; } };
})();

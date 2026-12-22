"use strict";
/* While friends are testing: keeps the words typed in each game and its score, and nothing about who typed them.
   Only the public page saves. The whole game so far goes out each time, so a message that gets lost is made up for by the next one. */
const Save = (() => {
  const AT = "https://dandelion-words.andrewburke225.workers.dev", TO = AT + "/game";
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const live = location.hostname === "aburke225.github.io";              // the version friends play
  if (live && location.search === "?mine") set("dandelion-mine", 1);     // Andrew's own phone and computer: he knows the answers, so his words aren't saved
  if (live && location.search === "?mine=off") set("dandelion-mine", "");  // and back to being saved like anyone else's
  const on = live && !get("dandelion-mine");

  const played = () => (get("dandelion-days") ?? "").split(",").filter(Boolean).map(Number);
  let game = null;
  /* The id is random and new for every game, so two games by the same person can't be matched. */
  function begin(puzzle) {
    const id = [...crypto.getRandomValues(new Uint8Array(16))].map(n => "abcdefghijklmnopqrstuvwxyz234567"[n & 31]).join("");
    game = { id, puzzle, again: played().includes(puzzle) ? 1 : 0, words: [], gusts: 0 };
  }
  /* got: planted, misfit (doesn't fit a clue), drink, or unknown (not on the list).
     more: how many clues the word fits, or for an unknown word, the one the game suggested. */
  function typed(word, season, got, more = null) {
    if (!game) return;
    game.words.push([word.slice(0, 40), season, got, more]);
    send();
  }
  function gust() {
    if (!game) return;
    game.gusts++;
    if (!played().includes(game.puzzle)) set("dandelion-days", [...played(), game.puzzle].join());
    send();
  }

  const waiting = new Map();                                              // the latest of each game that hasn't arrived yet
  let busy = false, tries = 0;
  function send() {
    if (!on) return;
    waiting.set(game.id, JSON.stringify(game)); tries = 0; deliver();
  }
  async function deliver() {
    if (busy || !waiting.size) return;
    busy = true;
    const [id, body] = waiting.entries().next().value;
    let ok = false;
    try { ok = (await fetch(TO, { method: "POST", body, keepalive: true })).ok; } catch {}
    if (ok && waiting.get(id) === body) waiting.delete(id);
    busy = false;
    if (ok) deliver(); else if (++tries < 6) setTimeout(deliver, 3000 * tries);
  }
  addEventListener("pagehide", () => { if (on) for (const body of waiting.values()) navigator.sendBeacon?.(TO, body); });

  /* How many other people finished this puzzle on their first try, and how many of them did better or just as well.
     Null when there's no telling, such as without a connection. Away from the public page there's no one else to count. */
  function others(score) {
    if (!live) return Promise.resolve({ players: 0, better: 0, same: 0 });
    const ask = fetch(`${AT}/rank?puzzle=${game.puzzle}&score=${score}&id=${game.id}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
    return Promise.race([ask, new Promise(done => setTimeout(done, 4000, null))]);
  }

  return { live, on, played, begin, typed, gust, others };
})();

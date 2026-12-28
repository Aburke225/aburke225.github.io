/* Which puzzle is today's. #1 was December 22, 2026, and each midnight, wherever you are, brings the next one, with the same number on every level.
   After the last puzzle the numbers start over, until there are more: write new ones for all three levels and raise LAST. */
var Today = (function () {
  var FIRST = 1, LAST = 42, FROM = [2026, 11, 22], start = Date.UTC(FROM[0], FROM[1], FROM[2]);
  function number(now) {
    now = now || new Date();
    var days = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 864e5, all = LAST - FIRST + 1;
    return FIRST + (days % all + all) % all;
  }
  /* A day's name, such as 2026-12-23. */
  function day(now) {
    now = now || new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(function (n) { return String(n).padStart(2, "0"); }).join("-");
  }
  /* The number a day in the calendar had, or 0 if that day isn't over yet or came before the first one. Months count from 0. */
  function past(y, m, d) {
    var now = new Date(), day = Date.UTC(y, m, d);
    return day >= start && day < Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) ? number(new Date(y, m, d)) : 0;
  }
  /* Tells you when the day turns, and which day it was before, even if the page was asleep or left open overnight. */
  function turns(tell) {
    var was = day();
    function look() { var now = day(); if (now !== was) { var before = was; was = now; tell(now, before); } }
    setInterval(look, 20000);
    document.addEventListener("visibilitychange", look);
    addEventListener("pageshow", look);
  }
  return { FIRST: FIRST, LAST: LAST, FROM: FROM, number: number, day: day, past: past, turns: turns };
})();
/* From #43 on, each day's puzzles are two small files of their own, so the game only fetches the days it needs. days/43.js has the clues of all three levels, and days/43-words.js the words,
   which come behind the title like the other long lists. A script writes them, two weeks at a time. */
var Days = (function () {
  var FIRST = 43, files = {}, made = {}, clues = globalThis.DAYS ??= {}, lists = globalThis.DAY_WORDS ??= {};
  /* Fetches a file once. Without a connection it goes on trying, a little less often each time. */
  function get(file) {
    return files[file] ??= new Promise(function (here) {
      var wait = 500;
      (function ask() {
        var s = document.createElement("script");
        s.src = "days/" + file + ".js"; s.onload = here;
        s.onerror = function () { s.remove(); setTimeout(ask, wait); wait = Math.min(2 * wait, 15000); };
        document.head.append(s);
      })();
    });
  }
  var here = function (n) { return n < FIRST || n in clues; }, ready = function (n) { return n < FIRST || n in lists; };      // here: the clues have come. ready: the words have too
  /* The words of one puzzle, in piles by how many clues they get past. also: the other topics to look through when a word isn't on its own list, and how many clues it gets past then.
     near: everyday words that are a letter or two away from one on the list, so the game never takes them for a slip. */
  function sorted(it) {
    if (typeof WIDER === "undefined") throw Error("not yet");      // the other topics' lists have to be here as well
    it.near.split(" ").forEach(function (word) { Words.everyday.add(word); });
    return Words.sorted(it.piles, { spare: function (typed) {
      for (var i = 0; i < it.also.length; i++) { var from = it.also[i], found = Lend.look(from[0], typed, from[1], from[2]); if (found) return { label: found.label, fate: from[3] }; }
      return null;
    } });
  }
  /* A day's puzzle on a level, or nothing if its clues haven't come yet. Asking for its words before they're here is an error, like with the older puzzles. */
  function puzzle(level, n) {
    var it = clues[n]?.[level];
    return it && (made[level + n] ??= { number: n, open: it.open, answer: it.answer, unknown: it.unknown, scores: it.scores, topic: it.topic, clues: it.clues.map(function (c) { return { text: c[0], no: c[1] }; }),
      words: once(function () { return sorted(lists[n][level]); }) });
  }
  return { FIRST: FIRST, here: here, ready: ready, puzzle: puzzle, bring: function (n) { return here(n) ? Promise.resolve() : get(n); }, words: function (n) { return ready(n) ? Promise.resolve() : get(n + "-words"); } };
})();
if (typeof document !== "undefined" && document.createElement) Days.bring(Today.number());      // right away, while the rest of the game is still on its way
if (typeof module !== "undefined") module.exports = Today;

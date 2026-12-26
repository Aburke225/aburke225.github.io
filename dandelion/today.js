/* Which puzzle is today's. #1 was December 22, 2026, and each midnight, wherever you are, brings the next one.
   After the last puzzle the numbers start over, until there are more: add new puzzles in puzzles.js and raise LAST.
   Medium and hard came later, on #5, and count along with easy: on a day that all three have a puzzle of their own, it's the same number.
   When the puzzles run out, each level starts over with its own first one. */
var Today = (function () {
  var FIRST = 1, LAST = 14, FROM = [2026, 11, 22], NEWER = { FIRST: 5, LAST: 14, FROM: [2026, 11, 26] };
  var LEVELS = { easy: { FIRST: FIRST, LAST: LAST, FROM: FROM }, medium: NEWER, hard: NEWER };
  function start(level) { var f = LEVELS[level || "easy"].FROM; return Date.UTC(f[0], f[1], f[2]); }
  function number(now, level) {
    now = now || new Date();
    var l = LEVELS[level || "easy"], days = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start(level)) / 864e5, all = l.LAST - l.FIRST + 1;
    return l.FIRST + (days % all + all) % all;
  }
  /* A day's name, such as 2026-12-23. */
  function day(now) {
    now = now || new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(function (n) { return String(n).padStart(2, "0"); }).join("-");
  }
  /* The number a day in the calendar had, or 0 if that day isn't over yet or came before the first one. Months count from 0. */
  function past(y, m, d, level) {
    var now = new Date(), day = Date.UTC(y, m, d);
    return day >= start(level) && day < Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) ? number(new Date(y, m, d), level) : 0;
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
if (typeof module !== "undefined") module.exports = Today;

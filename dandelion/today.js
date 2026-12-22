/* Which puzzle is today's. The game opens on it, and the wooden sign on the Dandelion card at aburke225.github.io shows
   its number, so the two can't disagree. #12 was December 22, 2026, and each midnight, wherever you are, brings the next one.
   After the last puzzle the numbers start over, until there are more: add new puzzles in puzzles.js and raise LAST. */
var Today = (function () {
  var FIRST = 12, LAST = 18, START = Date.UTC(2026, 11, 22);
  function number(now) {
    now = now || new Date();
    var days = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - START) / 864e5, all = LAST - FIRST + 1;
    return FIRST + (days % all + all) % all;
  }
  /* Tells you when the day turns, even if the page was asleep or left open overnight. */
  function turns(tell) {
    var was = number();
    function look() { var n = number(); if (n !== was) { was = n; tell(n); } }
    setInterval(look, 20000);
    document.addEventListener("visibilitychange", look);
    addEventListener("pageshow", look);
  }
  return { FIRST: FIRST, LAST: LAST, number: number, turns: turns };
})();
if (typeof module !== "undefined") module.exports = Today;

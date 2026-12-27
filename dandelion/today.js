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
if (typeof module !== "undefined") module.exports = Today;

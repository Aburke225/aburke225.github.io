"use strict";
/* The skins: other looks for the whole game. Each is a style sheet for the buttons and cards, and a script that draws the meadow its own way.
   They wait in the closet, a template in the page, and are only fetched the first time they're worn. */
const Skins = (() => {
  const LIST = [["meadow", "Meadow"], ["neon", "Neon arcade"], ["sketch", "Sketchbook"]].map(([id, name]) => ({ id, name }));
  const root = document.documentElement, closet = document.getElementById("closet");
  const unlocked = !Save.live || Save.mine;              // while they're being tried out, only Andrew can wear them
  let worn = "meadow";
  const fetched = { meadow: Promise.resolve() }, pictures = {};
  function bring(id) {
    return (fetched[id] ??= Promise.all([...closet.content.querySelectorAll(`[data-for="${id}"]`)].map(from => new Promise((done, fail) => {
      const el = document.createElement(from.localName);
      if (from.localName === "link") { el.rel = "stylesheet"; el.href = from.getAttribute("href"); } else el.src = from.getAttribute("src");
      el.onload = done; el.onerror = fail;
      document.head.append(el);
    }))).then(() => Promise.all((pictures[id]?.fonts ?? []).map(f => document.fonts?.load(`20px "${f}"`))).catch(() => {}))
      .catch(e => { delete fetched[id]; throw e; }));
  }
  function wear(id) {
    worn = id; root.dataset.skin = id; Meadow.wear(id);
    try { localStorage.setItem("dandelion-skin", id); } catch {}
  }
  let last = null;
  try { last = localStorage.getItem("dandelion-skin"); } catch {}
  if (!unlocked || !LIST.some(s => s.id === last)) last = "meadow";
  root.dataset.skin = last;
  /* The game waits for the skin it was last seen in. If that can't be had, it starts as the meadow. */
  const ready = last === "meadow" ? null : bring(last).then(() => wear(last)).catch(() => { root.dataset.skin = "meadow"; });
  return { LIST, unlocked, ready, bring, wear, get worn() { return worn; },
    /* A skin's own fonts, icons and lettering, if it has any. */
    add(id, own) { pictures[id] = own; }, get own() { return pictures[worn] ?? {}; } };
})();

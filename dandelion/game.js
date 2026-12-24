"use strict";
/* The rules, the screens and the timing. Drawing lives in meadow.js, sound in sound.js, the puzzles in puzzles.js. */
{
  const $ = q => document.querySelector(q), show = (el, on) => { el.hidden = !on; };
  const SEASONS = ["spring", "summer", "fall", "winter"], POINTS = [10, 20, 30, 40];
  const ADDRESS = Save.live ? "aburke225.github.io/dandelion" : "dailydandelion.io";
  const app = $("#app"), stage = $("#stage"), over = $("#over"), sheet = $("#sheet"), menu = $("#menu"), input = $("#word"), blow = $("#blow"), label = $("#label"), pop = $("#pop");
  const touch = matchMedia("(pointer: coarse)"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const title = s => s[0].toUpperCase() + s.slice(1);

  /* When things happen after you press Blow, in seconds. */
  const RESULT_AT = 3, CLUE_AT = 6;

  // ---------- a clock that pauses with the page, and a list of things to do later
  let clock = 0, before = 0, later = [];
  const at = (seconds, job) => later.push({ when: clock + seconds, job });
  const debug = { speed: 1, auto: true };

  // ---------- icons
  const pix = (size, box, paths) => `<svg width="${size}" height="${size}" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges" aria-hidden="true">${paths.map(([d, c]) => `<path d="${d}" fill="${c}"></path>`).join("")}</svg>`;
  const art = name => Skins.own.svg?.[name] ?? ART.svg[name];
  const icon = (kind, size, color) => Skins.own.icon?.(kind, size, color) ?? pix(size, 8, [[ART.icons[kind][0], color || ART.icons[kind][1]]]);
  const seasonIcon = (s, size) => Skins.own.season?.(s, size) ?? pix(size, ART.seasonIcons[s][0], ART.seasonIcons[s][1]);
  const OOPS = [["M3 0h2v5h-2zM3 6h2v2h-2z", "#FFD23F"]];
  const number = u => Skins.own.number?.(u, PUZZLE.number) ?? `<span class="no" role="img" aria-label="Number ${PUZZLE.number}"><svg width="${5 * u}" height="${5 * u}" viewBox="0 0 5 5" shape-rendering="crispEdges" aria-hidden="true" style="margin: ${u}px ${u * 2}px 0 0"><path d="${ART.hash}" fill="currentColor"></path></svg><span aria-hidden="true">${PUZZLE.number}</span></span>`;

  // ---------- the state of play
  const fresh = () => ({ screen: "title", mode: "", round: 0, results: [], words: [] });
  let game = fresh(), DAY = null;                         // DAY: the day this dandelion belongs to. None for one picked from the testing list
  const word = () => game.words[game.words.length - 1];
  const total = () => game.results.reduce((sum, r, i) => sum + (r === "held" ? POINTS[i] : 0), 0);
  /* The game as plain data, enough to pick it up again. Each step is kept in the player's own browser, so closing the page loses nothing. */
  const plain = (g = game) => ({ puzzle: PUZZLE.number, game: { ...g, standing: undefined }, flower: { others: [...Meadow.flower.others], packed: Meadow.flower.packed } });
  const keep = g => Save.keep(DAY, plain(g));
  /* A season is only marked once its result has been shown, and the next one lights up when its clue arrives. */
  let lit = 0;

  // ---------- fixed pieces of the page, put up again when the skin changes
  function pieces() {
    $("#logo").innerHTML = `<div style="left:26px;bottom:567px">${art("title")}</div><div style="left:350px;bottom:646px">${art("enn")}</div>`
      + [[342, 629, 0.4], [344, 637, 0.6], [348, 645, 0.85]].map(([x, b, o]) => `<i style="left:${x}px;bottom:${b}px;width:3px;height:3px;background:#2B2118;opacity:${o}"></i>`).join("");
    for (const old of document.querySelectorAll(":is(#brand, .brand, .snd) svg, #cloud > svg")) old.remove();
    for (const b of document.querySelectorAll("#brand, .brand")) b.insertAdjacentHTML("beforeend", art("trail") + art("smallN"));
    $(".snd").insertAdjacentHTML("beforeend", art("soundOn") + art("soundOff"));
    $("#cloud").insertAdjacentHTML("afterbegin", art("cloud"));
    $("#unshare").innerHTML = art("cross");
    menu.innerHTML = art(sheet.hidden ? "bars" : "cross");
  }
  const STEPS = [["sprout", "Plant a word that fits the prompt.", "#FFF"], ["blown", "Hit Blow. Each season makes the prompt more specific.", "#FFD23F", "#2B2118"],
    ["held", "If your word still fits, your seed holds on and you score.", "#FFF"], ["blown", "If not, it blows away and you plant a new word that fits.", "#E8452C"]];
  const steps = size => STEPS.map(([k, text, bg, c]) => `<li><span style="background:${bg}">${icon(k, size, c)}</span><span>${text}</span></li>`).join("");

  // ---------- fitting the screen
  const root = document.documentElement;
  let scale = 1, tallStage = 844, full = [0, 0], shape = "", closing = false, checks = [], beside = false;   // beside: whether the menu fits next to the game
  /* iPhones and iPads show the page behind the browser's bars. Safari's address bar on iPhones, since version 26, floats: it starts 16 points below
     what the page is told is its end. There the picture reaches down to that bar, and everything but the two buttons at the top moves down with it. */
  const agent = navigator.userAgent, apple = /iP(hone|od|ad)/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const floats = /iP(hone|od)/.test(agent) && +(agent.match(/Version\/(\d+)/)?.[1] ?? 0) >= 26 && !navigator.standalone, BAR = 16;
  /* How tall the screen is, not counting a keyboard. With one up, an iPhone says the screen is short but leaves the page as tall as it was,
     so when the page is a lot taller than what shows, the page is right. The same goes when someone has zoomed in. */
  const zoomed = () => Math.abs((window.visualViewport?.scale ?? 1) - 1) > 0.01;
  function height() {
    const page = root.clientHeight, shows = innerHeight;
    return zoomed() || page - shows > 150 ? page : Math.min(page, shows);
  }
  function fit() {
    // foot and side: a phone's own strips, along the bottom and, when it's turned, down the right
    const W = root.clientWidth, dpr = devicePixelRatio || 1, edge = getComputedStyle(app), foot = parseFloat(edge.paddingBottom) || 0, side = parseFloat(edge.paddingRight) || 0;
    let H = height() - foot;
    // Other phones make the page itself shorter. The game keeps its size then too, and gets its full height back the moment the keyboard starts to close.
    const squeezed = W === full[0] && H < full[1] && (closing || app.classList.contains("typing"));
    if (squeezed && closing) H = full[1];
    if (!squeezed) {
      let s = Math.min(W / 390, H / 720);
      if (s > 1) { s = Math.max(1, Math.min(W / 390, H / 800, 1.7)); s = Math.floor(3 * s * dpr) / dpr / 3; }
      scale = Math.max(0.5, s);
      full = [W, H];
    }
    // the rest of an iPhone's screen, which the page isn't told about but shows through to: the ground goes on there
    const [short, long] = [screen.width, screen.height].sort((a, b) => a - b), upright = W <= short + 1;
    const rest = apple && top === self ? Math.max(0, (upright ? long : short) - H - foot) : 0, drop = floats && upright && rest > 100 ? BAR : 0;
    if (shape === (shape = [W, H, scale, dpr, foot, side, rest].join())) return;
    const below = foot + (rest && rest + Math.round(long / 2));   // and enough to go on behind the keyboard, when the page moves up for it
    app.style.height = H + below + "px"; root.classList.toggle("deep", rest > 0);
    tallStage = (H + drop) / scale;
    const x = (W - 390 * scale) / 2;
    for (const el of [stage, over]) { el.style.transform = `translate(${x}px, 0) scale(${scale})`; el.style.height = tallStage + "px"; }
    // the buttons go out to the corner of the window. Where the stage all but fills it, as on most phones, they stay in line with the rest
    const out = (x - side) / scale;
    stage.style.setProperty("--out", (out < 24 ? 0 : out) + "px");
    beside = out >= 366; reveal();
    // on a short screen the title's stem is shorter, so the flying n stays clear of the buttons
    const shorten = Math.ceil(Math.max(0, 766 - H / scale) / 3);
    $("#logo").style.transform = `translateY(${shorten * 3}px)`;
    Meadow.resize({ u: 3 * scale, stageLeft: x, width: W, height: H + drop, below, shorten }); frozen = null;
  }

  /* Behind an iPhone's clock, and anywhere else the page can't reach, the browser fills the screen with one color. It's kept the color of the sky,
     turning with the seasons, and dimmed like the rest while the share card is up. */
  const dimmer = $("#dim"), theme = $("meta[name=theme-color]");
  let edges = "";
  function paintEdges() {
    const dim = dimmer.hidden ? 0 : 0.55, color = `rgb(${Meadow.sky.map((v, i) => Math.round(v + ([43, 33, 24][i] - v) * dim)).join(", ")})`;
    if (color === edges) return;
    edges = color; root.style.setProperty("--sky", color); if (theme) theme.content = color;
  }

  // ---------- prompt, tiles, message
  const PROMPT = $("#prompt h2");
  function prompt(clues) {
    const c = PUZZLE.clues.map(q => q.text), old = c.slice(0, clues - 1), last = c[clues - 1];
    PROMPT.innerHTML = clues === 0 ? `<strong>${PUZZLE.open}.</strong>`
      : clues === 1 ? `${PUZZLE.open} <strong>${last}.</strong>`
      : clues === 2 ? `${PUZZLE.open} ${old[0]} <strong>and ${last}.</strong>`
      : `${PUZZLE.open} ${old.join(", ")}, <strong>and ${last}.</strong>`;
  }
  function tiles() {
    $("#tiles").innerHTML = SEASONS.map((s, i) => {
      const r = game.results[i], state = r || (i === lit ? "now" : "next");
      const face = state === "held" ? `<i aria-hidden="true">+${POINTS[i]}</i>` : state === "blown" ? icon("blown", 18) : seasonIcon(s, 18);
      const said = { held: `held on, plus ${POINTS[i]}`, blown: "blew away", now: "now playing", next: "still to come" }[state];
      return `<li class="${state}">${face}<b aria-hidden="true">${s.toUpperCase()}</b><span class="sr">${title(s)}: ${said}</span></li>`;
    }).join("");
  }
  const MARKS = { sprout: () => icon("sprout", 16, "#9BD35A"), wind: () => icon("blown", 16, "#FFD23F"), held: () => icon("held", 16, "#B6F07C"), blown: () => icon("blown", 16, "#E8452C"), oops: () => Skins.own.icon?.("oops", 16) ?? pix(16, 8, OOPS) };
  let said = null;
  function say(mark, text) {
    said = [mark, text];
    $("#mark").innerHTML = MARKS[mark]();
    $("#mark").className = mark === "wind" || mark === "blown" ? "puff" : "";
    const says = $("#says"), lines = () => $("#banner").offsetHeight > 44;
    says.style.fontSize = ""; says.textContent = text;
    if (lines()) { says.style.fontSize = parseFloat(getComputedStyle(says).fontSize) * 16 / 17 + "px"; if (lines()) says.style.fontSize = ""; }   // a message that's a hair too long for one line is set a little smaller
  }

  /* What the player can do right now: plant a word, blow, or nothing while the wind is up. */
  function hand(mode) {
    game.mode = mode;
    const planting = mode === "plant";
    show($("#plant"), planting);
    show(blow, !planting);
    blow.textContent = mode === "done" ? "SEE SCORE" : "BLOW";
    blow.classList.toggle("tap", mode === "ready" || mode === "done");
    blow.disabled = mode === "gust";
    if (mode === "gust") { blow.append(ice); frozen = null; freeze(); }
    if (planting) {
      input.value = "";
      input.placeholder = game.words.length ? "what fits now?" : "what comes to mind?";
      if (!touch.matches && $("#sheet").hidden) input.focus({ preventScroll: true });
    } else if (mode !== "gust" && $("#sheet").hidden) blow.focus({ preventScroll: true });
  }

  /* While it rests, the Blow button lets the picture show through. On snow that would look like a button you can press, so there it's iced over.
     The ice comes and goes with winter's own edge, as it sweeps past behind the button. */
  const ice = Object.assign(document.createElement("span"), { className: "ice", textContent: "BLOW", hidden: true });
  let frozen = null;
  ice.setAttribute("aria-hidden", "true");
  function freeze() {
    if (!blow.disabled) return;
    const f = Meadow.front, now = f ? f.from + f.to + f.step : Meadow.season;
    if (now === frozen) return;
    frozen = now;
    const coming = f?.to === "winter", going = f?.from === "winter";
    show(ice, f ? coming || going : Meadow.season === "winter");
    if (!f || coming === going) { ice.style.clipPath = ""; return; }
    const c = $("#meadow").getBoundingClientRect(), b = blow.getBoundingClientRect(), u = c.width / f.wide, tall = f.tall * u, W = b.width / scale, H = b.height / scale;
    const within = (v, max) => Math.round(Math.min(max, Math.max(0, v)) * 100) / 100, edge = [];
    for (let q = Math.floor((b.top - c.top) / tall); q * tall < b.bottom - c.top; q++) {
      const x = within((c.left + f.reach(q) * u - b.left) / scale, W);
      for (const y of [q, q + 1]) edge.push([x, within((c.top + y * tall - b.top) / scale, H)]);
    }
    const side = coming ? 0 : W;                         // coming in, winter is on the left of the edge. Going out, it's what's left on the right
    ice.style.clipPath = `polygon(${[[side, 0], ...edge, [side, H]].map(([x, y]) => `${x}px ${y}px`).join(", ")})`;
  }

  // ---------- the word beside the seed, and the result that blows past it
  /* Seeds on the right get their word beside them. On the left it goes above or below, so long words fit.
     EDGE leaves room for the label to swing with the stem in a gust without leaving the screen. */
  const EDGE = 354;
  function place(text, a) {
    const c = Math.cos(a), d = Math.sin(a), type = text.length > 14 ? 8 : 10, wide = type * text.length + 16;
    let left, y;
    if (c > 0) {
      left = 3 * (43 + 17 * c + 9.3); y = 44 + 17 * d - 2.5;
      if (left + wide > EDGE) { left = Math.max(10, EDGE - wide); y = 44 + 17 * d + (d < 0 ? -14.5 : 8); }
    } else {
      left = 3 * (43 + 15 * c) - wide / 2; y = 44 + 15 * d + (d > 0 ? 8 : -14.5);
      left = Math.max(12, Math.min(left, (d > 0 ? 118 : EDGE) - wide));
    }
    return { left: Math.round(left), bottom: Math.round(330 - y * 3 - 11), type, wide, right: c > 0 };
  }
  function name() {
    const w = word(), on = w && !w.gone;
    show(label, !!on && Meadow.landed);
    if (!on) return;
    const p = place(w.label, w.a);
    label.textContent = w.label;
    Object.assign(label.style, { left: p.left + "px", bottom: p.bottom + "px", fontSize: p.type * (Skins.own.type ?? 1) + "px" });
  }
  let landed = true;
  let letters = null;                                    // the +20 or BLEW AWAY that rides in on the wind and out again
  function announce(ok, points) {
    const text = ok ? `+${points}` : "BLEW AWAY", w = word(), p = place(w.label, w.a), room = 24 * text.length;
    pop.className = ok ? "good" : "bad";
    let left = 150, bottom = 272;
    if (ok) {
      const beside = !p.right && p.left + p.wide + 21 + room < 384;
      left = beside ? Math.max(p.left + p.wide + 21, Math.sin(w.a) > 0 ? 168 : 0) : Math.min(p.left, 380 - room);      // clear of the stem, down low
      bottom = beside ? p.bottom - 2 : p.bottom + 28;
    }
    Object.assign(pop.style, { left: left + "px", bottom: bottom + "px" });
    pop.innerHTML = [...text].map(ch => (ch === " " ? '<span style="width:9px"></span>' : `<span>${ch}</span>`)).join("");
    letters = { from: clock, text, spans: [...pop.children] };
    show(pop, true);
  }
  function moveLetters() {
    if (!letters) return;
    const step = Math.floor((clock - letters.from) * 10), { text, spans } = letters, n = text.length;
    let left = 0;
    spans.forEach((el, i) => {
      const come = -1 + Math.floor(i / (n > 3 ? 2 : 1)), leave = 18 + (n > 3 ? Math.floor((n - i) / 3) : n - 1 - i);
      let x = 0, y = 0, o = 1;
      if (still.matches) o = step < leave ? 1 : 0;
      else if (step < come) o = 0;
      else if (step < come + 4) [x, y, o] = [[-60, 3, 0.35], [-26, -2, 0.7], [-9, 1, 1], [-2, 0, 1]][step - come];
      else if (step >= leave) { const k = Math.min(9, step - leave + 1); x = Math.round(7 * k + 3.2 * k * k); y = Math.round(-2.5 * k + 5 * Math.sin(k + i)); o = Math.max(0, 1 - k * 0.12); }
      el.style.transform = `translate(${x}px, ${y}px)`; el.style.opacity = o;
      if (o > 0 || step < come) left++;
    });
    if (!left) { letters = null; show(pop, false); }
  }

  // ---------- one game, from the title to the score
  function go(screen) {
    game.screen = screen; app.dataset.screen = screen;
    const scoring = screen === "score";
    show($("#result"), scoring); show($("#panel"), !scoring); show($("#prompt"), !scoring); show($("#plank"), scoring && !!word()?.gone);
    reveal();
  }
  /* The menu takes the place of whatever screen it was opened on, unless the window is wide enough for both. */
  function reveal() {
    const { screen } = game, bare = sheet.hidden || beside;
    show($("#title"), bare && (screen === "title" || screen === "ride"));
    show($("#round"), bare && (screen === "round" || screen === "score"));
  }

  /* Puts a day's puzzle on the title's wooden sign. */
  function choose(p, day) {
    PUZZLE = p; DAY = day; Meadow.number(p.number); $("#title .sr").textContent = `Puzzle number ${p.number}`;
    try { day ? sessionStorage.removeItem("dandelion-testing") : sessionStorage.setItem("dandelion-testing", p.number); } catch {}
  }
  const todays = () => PUZZLES.find(p => p.number === Today.number()) ?? PUZZLES[0];
  /* Opens a day's dandelion where this browser left it, or on its title if it hasn't been started. */
  function turnTo(p, day, left = Save.kept(day)) {
    choose(p, day);
    if (left?.puzzle === p.number && ["round", "score"].includes(left.game?.screen)) try { return resume(left); } catch {}
    opening();
  }
  function resume({ game: g, flower, sent }) {
    const { screen, mode } = g;
    later = []; letters = null; show(pop, false); $("#title").style.transform = "";
    game = g; lit = g.round > 3 ? -1 : g.round;
    Meadow.home(); Meadow.arrive(SEASONS[g.round % 4]);
    const w = word();
    Object.assign(Meadow.flower, { others: new Set(flower.others), packed: flower.packed, mine: w && !w.gone ? { a: w.a } : null });
    Meadow.touchHead();
    Save.resume(sent);
    go(screen); tiles(); prompt(g.round); name();
    if (screen === "score") return results(true);
    hand(mode);
    if (mode === "done") onward();
    say(...(mode === "done" ? verdict(!w.gone) : mode === "plant" ? (w ? ["blown", "Your seed blew away."] : ["sprout", "Pick a word to plant."])
      : w.from < g.round ? ["held", "Your seed held on!"] : ["sprout", g.words.length > 1 ? "Your new seed is planted." : "Your seed is planted."]));
  }
  const visit = (p, day) => { turnTo(p, day); if (game.screen !== "round") $(game.screen === "score" ? "#share" : "#wish").focus({ preventScroll: true }); };
  /* The same day's game may have gone on in another tab, so a tab that's looked at again catches up. */
  const far = g => g.words.length + g.results.length + (g.screen === "score" ? 1 : 0);
  function catchUp() {
    const left = game.mode === "gust" ? null : Save.kept(DAY);
    if (left?.puzzle === PUZZLE.number && far(left.game) > far(game)) turnTo(PUZZLE, DAY, left);
  }
  Today.turns((now, before) => {                         // a title left open past midnight turns to the new day's, and the vault gets a new sign
    if (game.screen === "title" && DAY === before) choose(todays(), now);
    if (!sheet.hidden && $("#sheet .calendar")) page("vault");
    catchUp();
  });
  document.addEventListener("visibilitychange", catchUp);
  for (const e of ["storage", "pageshow"]) addEventListener(e, catchUp);

  let nextSeason = 0;                                    // the title drifts through the year
  function opening() {
    later = []; game = fresh(); lit = 0; letters = null; show(pop, false);
    Meadow.home(); Meadow.stand("spring");
    $("#title").style.transform = ""; $("#wish").classList.remove("pressed");
    go("title");
    nextSeason = clock + 6.4;
  }
  function wish() {
    if (game.screen !== "title") return;
    Sound.wake(); Sound.play("tap");
    $("#wish").classList.add("pressed");
    go("ride");
    at(0.2, () => { Sound.play("gust"); Meadow.startRide(land); });
  }
  function land() {
    lit = 0; go("round"); tiles(); prompt(0); name();
    Save.begin(PUZZLE.number);
    say("sprout", "Pick a word to plant.");
    hand("plant"); keep();
  }

  function plant(typed) {
    if (game.mode !== "plant") return;
    if (!typed.trim()) return input.focus();
    const oops = text => { Sound.play("no"); say("oops", text); input.focus(); input.select(); keep(); };
    const list = PUZZLE.words(), found = list.read(typed), near = found ? null : list.suggest(typed);
    Save.typed(typed.trim(), game.round, !found ? "unknown" : found.drink ? "drink" : found.fate < game.round ? "misfit" : "planted", found ? found.fate : near);
    if (!found) {
      if (near) { input.value = near; return oops(`Did you mean ${near}?`); }
      return oops(PUZZLE.unknown);
    }
    if (found.drink) return oops(PUZZLE.drink);
    if (found.fate < game.round) return oops(PUZZLE.clues[found.fate].no);       // fate: how many clues it survives
    const a = game.nextSpot ?? Meadow.spot(), first = !game.words.length;
    game.nextSpot = null;
    game.words.push({ label: found.label.toUpperCase().slice(0, 30), fate: found.fate, a, from: game.round, held: [] });
    input.blur();
    Meadow.plant(a);
    landed = Meadow.landed;                              // the label waits for the seed to settle
    name();
    at(still.matches ? 0 : 0.34, () => { Sound.play("plant"); });
    say("sprout", first ? "Your seed is planted." : "Your new seed is planted.");
    hand("ready"); keep();
  }

  /* The last message, once every clue is up: what the word was. */
  const verdict = holds => [holds ? "held" : "blown", `${holds ? "You got it! " : ""}The word was ${PUZZLE.answer.toUpperCase()}.`];
  function gust() {
    if (game.mode !== "ready") return;
    const round = game.round, w = word(), holds = w.fate > round, season = SEASONS[(round + 1) % 4], end = round === 3;
    Sound.wake(); Sound.play("tap"); Sound.play("gust");
    Save.gust();
    hand("gust");
    say("wind", "The wind picks up…");
    if (!holds && !end) game.nextSpot = Meadow.spot();
    Meadow.blow({ holds, nextSpot: game.nextSpot, round });
    // kept as it will be once the wind settles, so closing the page halfway can't take a Blow back
    keep({ ...game, round: round + 1, mode: end ? "done" : holds ? "ready" : "plant", results: [...game.results, holds ? "held" : "blown"],
      words: game.words.map(q => (q !== w ? q : holds ? { ...q, held: [...q.held, round] } : { ...q, gone: round + 1 })) });
    at(1.1, () => Meadow.sweep(season, "gust"));
    at(RESULT_AT, () => {
      // the season you are leaving gets its result, and nothing else changes until that has sunk in
      game.results[round] = holds ? "held" : "blown";
      if (holds) w.held.push(round); else w.gone = round + 1;
      lit = -1; tiles();
      announce(holds, POINTS[round]);
      say(holds ? "held" : "blown", holds ? "Your seed held on!" : "Your seed blew away.");
      if (holds) Sound.play("held", round); else Sound.play("lost");
    });
    at(CLUE_AT, () => {
      game.round = round + 1; lit = end ? -1 : round + 1;
      Meadow.settle(); tiles(); prompt(round + 1); name();   // name: on a very wide screen a lost seed may not have reached the edge yet, and its word has to go too
      Sound.play("clue");
      if (end) say(...verdict(holds));
      hand(end ? "done" : holds ? "ready" : "plant");
      if (end) { standing(); onward(); }                   // standing: asked for early, so it's there when the score is
    });
  }

  /* The line over the score: where it lands among everyone who has finished this puzzle on their first try.
     "Top 12% of players" in the top half, where ties count half. Below that "Top 93%" would read like praise, so it's "Beat 40% of players", and under a quarter just a kind word.
     Until 20 people have finished, practice players fill the empty places, so the first ones have someone to be compared with. */
  function compare(score, made, real) {
    const fill = Math.max(0, 1 - real.players / made.length), those = test => fill * made.filter(p => test(p[1])).length;
    const ahead = real.better + those(s => s > score), level = real.same + those(s => s === score), all = real.players + fill * made.length;
    const top = Math.round(100 * (ahead + (level + 1) / 2) / (all + 1)), beat = Math.round(100 * (all - ahead - level) / all);
    return top <= 50 ? `Top ${Math.max(1, top)}% of players` : beat >= 25 ? `Beat ${beat}% of players` : "The wind won today";
  }
  function standing() {
    const score = total(), made = PRACTICE[PUZZLE.number];
    return (game.standing ??= Save.others(score).then(real => real && compare(score, made, real)));
  }

  /* After the last gust there's only the score left, so it comes by itself once the last clue and the word have had time to sink in.
     The button goes there right away. With the menu open, the score waits. */
  const SINK_IN = 4;
  const onward = () => at(SINK_IN, function go() { if (game.mode === "done") sheet.hidden && debug.auto ? finish(true) : at(1, go); });
  let guard = 0;                                         // Share comes up right where the button was, so for a moment it doesn't take a tap that was meant for that
  function finish(byItself) {
    if (game.mode !== "done") return;
    game.mode = "";
    if (byItself) guard = performance.now() + 900; else Sound.play("tap");
    show($("#panel"), false); show($("#prompt"), false);
    at(still.matches ? 0 : 0.2, () => results());
  }
  function results(again) {                              // again: it's being opened by someone who has seen it before
    go("score"); tiles(); name(); if (!again) keep();
    const now = game, place = $("#cloud .place");
    place.className = "place"; place.textContent = "";
    standing().then(line => {
      if (game !== now) return;
      if (line) place.textContent = line; else place.innerHTML = number(2);                      // the day's number, when there's no telling
      place.classList.add(line ? "known" : "day");
    });
    $("#cloud .points").innerHTML = `${total()}<span>/100</span>`;
    $("#words").innerHTML = game.words.map(w => {
      const won = w.held.reduce((s, i) => s + POINTS[i], 0), seasons = w.held.map(i => SEASONS[i]);
      return `<li><span${w.label.length > 14 ? ' class="long"' : ""}>${escape(w.label)}</span><span>${seasons.map(s => seasonIcon(s, 18)).join("")}${w.gone ? icon("blown", 18, "#C22A18") : ""}<span class="sr">${seasons.length ? "held through " + seasons.join(" and ") : "held no seasons"}${w.gone ? ", then blew away" : ""}</span></span><span>+${won}</span></li>`;
    }).join("");
    $("#tally").textContent = `Your score: ${total()} out of 100. The word was ${PUZZLE.answer}.`;
    if (word()?.gone) hang();
    under();
    if (again) return;
    Sound.play("score", total());
    if (sheet.hidden) $("#share").focus({ preventScroll: true });
  }
  /* The day's word, on a wooden sign beside the bare flower. Only for those who didn't get it: a seed that held already says it. */
  function hang() {
    const plank = $("#plank"), { width, html } = Signs.word(PUZZLE.answer.toUpperCase());
    plank.innerHTML = html; plank.style.width = width + "px"; plank.style.left = Math.min(267 - width / 2, 372 - width) + "px";
  }
  /* The line under Share: how long until the next dandelion. When today's isn't finished yet, because this one came from the vault or midnight has passed, it's the way there instead. */
  function under() {
    const now = Today.day(), waiting = (DAY ? DAY !== now : PUZZLE !== todays()) && Save.kept(now)?.game.screen !== "score";
    show($("#wait"), !waiting); show($("#again"), waiting);
  }
  const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---------- sharing
  const EMOJI = { spring: "🌸", summer: "☀️", fall: "🍂", winter: "❄️" };
  const shareText = () => `Dandelion #${PUZZLE.number}  ${total()}/100\n${game.results.map((r, i) => (r === "held" ? EMOJI[SEASONS[i]] : "💨")).join("")}\n${ADDRESS}`;
  let backTo = null;
  function openShare() {
    Sound.play("tap");
    Meadow.photo($("#photo"));
    $(".stub .number").innerHTML = number(2); $(".stub .total").textContent = `${total()}/100`;
    $(".marks").innerHTML = game.results.map((r, i) => `<span class="${r}">${r === "held" ? seasonIcon(SEASONS[i], 24) : icon("blown", 24)}<b style="font-weight:400">+${r === "held" ? POINTS[i] : 0}</b></span>`).join("");
    $(".marks").setAttribute("aria-label", game.results.map((r, i) => `${title(SEASONS[i])} ${r === "held" ? "plus " + POINTS[i] : "blew away"}`).join(", "));
    readyToShare(); backTo = document.activeElement;
    show($("#dim"), true); show(over, true); stage.inert = true;
    $("#unshare").focus({ preventScroll: true });
  }
  function closeShare() { show($("#dim"), false); show(over, false); stage.inert = false; backTo?.focus({ preventScroll: true }); }
  const readyToShare = () => { $("#send").textContent = "SEND TO A FRIEND"; $("#copy").textContent = "COPY TEXT"; for (const b of [$("#send"), $("#copy")]) b.classList.remove("done"); $("#copied").textContent = ""; };
  async function copyText() {
    const text = shareText();
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const box = document.createElement("textarea");       // older browsers
    box.value = text; box.style.cssText = "position:absolute;top:0;opacity:0"; over.append(box); box.select();   // never "fixed": one fixed thing on the page and Safari paints a flat strip behind its bars
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    box.remove();
    return ok;
  }
  function done(button, good) {
    button.textContent = good; button.classList.add("done"); $("#copied").textContent = "Copied.";
    at(2.6, () => { if (button.classList.contains("done")) readyToShare(); });
  }
  $("#copy").onclick = async () => { Sound.play("tap"); (await copyText()) ? done($("#copy"), "COPIED!") : ($("#copy").textContent = "COULDN’T COPY"); };
  $("#send").onclick = async () => {
    Sound.play("tap");
    if (navigator.share) try { return await navigator.share({ text: shareText() }); } catch (e) { if (e.name === "AbortError") return; }
    // where the phone's own share menu isn't allowed, the result is copied instead
    (await copyText()) ? done($("#send"), "COPIED, NOW PASTE IT") : ($("#send").textContent = "COULDN’T SHARE HERE");
  };
  $("#unshare").onclick = () => { Sound.play("tap"); closeShare(); };
  $("#over").onclick = e => { if (e.target === over) closeShare(); };
  $("#dim").onclick = closeShare;

  // ---------- menu
  const back = `<button type="button" class="back" data-page="menu" aria-label="Back to menu"></button>`;
  const lock = () => `${art("lock")}LOCKED`;
  const PAGES = {
    menu: () => `<h2>MENU</h2><ul class="items">${[["how", "How to play"], ["faq", "FAQ"], ["skins", "Skins"], ...(Save.live ? [] : [["puzzles", "Puzzles (testing)"]]), ["vault", "The Vault"]].map(([p, n]) => `<li><button type="button" data-page="${p}">${n}${art("arrow")}</button></li>`).join("")}</ul>
      ${window.claude ? '<div class="host"><claude-people></claude-people><claude-comment></claude-comment><claude-share></claude-share></div>' : ""}`,
    how: () => `<h2>${back}HOW TO PLAY</h2><ul class="steps">${steps(24)}</ul><p class="note">Holding on is worth more each season. A perfect game is 100.</p>
      <ul class="worth">${SEASONS.map((s, i) => `<li>${seasonIcon(s, 18)}<span>${title(s)}</span><b>+${POINTS[i]}</b></li>`).join("")}</ul>${Save.live ? '<p class="fine">While we’re testing, your words and score are saved. Nothing about you is.</p>' : ""}`,
    faq: () => `<h2>${back}FAQ</h2><div class="faq">${[
      ["Who decides if my word fits?", "Each prompt comes with its own word list. If it’s a close call, your seed holds on."],
      ["What if my word isn’t on the list?", "It costs you nothing. Just try another one."],
      ["Do I need an account?", "No. Your browser remembers where you left off, so you can come back to it. Another phone or computer starts fresh."],
      ...(Save.live ? [["What gets saved?", "While we’re testing, the words you type, so the word lists get better, and your score, so others can see how they compare. Nothing about you is saved."]] : []),
    ].map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join("")}</div>`,
    vault: () => `<h2>${back}THE VAULT</h2>${Vault.html(art("arrow"), art("back"))}`,
    puzzles: () => `<h2>${back}PUZZLES</h2><ul class="items week">${PUZZLES.map(p => `<li><button type="button" data-puzzle="${p.number}"${p === PUZZLE ? ' aria-current="true"' : ""}><span>${p.number}</span>${p.open}${art("arrow")}</button></li>`).join("")}</ul>`,
    skins: () => `<h2>${back}SKINS</h2><ul class="skins">${Skins.LIST.map(({ id, name }) => {
      const on = id === Skins.worn, row = `<img src="skin-${id}.png" alt=""><div>${name}<small>${on ? "IN USE" : Skins.unlocked ? "TRY IT ON" : lock()}</small></div>`;
      return `<li${on ? ' class="on"' : ""}>${on || !Skins.unlocked ? row : `<button type="button" data-wear="${id}">${row}</button>`}</li>`;
    }).join("")}</ul>`,
  };
  let shown = "menu";
  function page(p) {
    shown = p; sheet.innerHTML = PAGES[p](); sheet.scrollTop = 0;
    for (const b of sheet.querySelectorAll(".back")) b.innerHTML = art("back"); sheet.setAttribute("aria-label", title(p));
    for (const c of sheet.querySelectorAll("canvas[data-season]")) Meadow.postcard(c, c.dataset.season);
  }
  const aside = e => { const path = e.composedPath(); if (!path.includes(sheet) && !path.includes($("header"))) openMenu(false); };   // a click anywhere else closes it
  function openMenu(on) {
    const lost = document.activeElement === document.body || sheet.contains(document.activeElement);
    show(sheet, on); reveal(); app.onclick = on ? aside : null;
    menu.innerHTML = art(on ? "cross" : "bars"); menu.setAttribute("aria-label", on ? "Close menu" : "Menu"); menu.setAttribute("aria-expanded", on);
    if (on) { Vault.reset(); page("menu"); } else if (lost) menu.focus({ preventScroll: true });
  }
  pieces();
  menu.onclick = () => { Sound.wake(); Sound.play("tap"); openMenu(sheet.hidden); };
  sheet.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    Sound.play("tap");
    if (b.dataset.puzzle) {
      const p = PUZZLES.find(p => p.number === +b.dataset.puzzle), day = b.dataset.day ?? null;
      openMenu(false);
      if (!day || day !== DAY) visit(p, day);                            // the day that's already open is right behind the menu
    } else if (b.dataset.wear) {
      const id = next = b.dataset.wear, note = b.querySelector("small");
      Skins.bring(id).catch(() => { if (next === id) next = null; note.textContent = "COULDN’T LOAD"; });
      Skins.bring(id).then(() => { ripe = id; }, () => {});
    } else if (b.dataset.turn) { Vault.turn(+b.dataset.turn); page("vault"); (sheet.querySelector(`[data-turn="${b.dataset.turn}"]`) ?? sheet.querySelector("button")).focus({ preventScroll: true }); }
    else { page(b.dataset.page); sheet.querySelector("button")?.focus({ preventScroll: true }); }
  };
  /* Another skin goes on as soon as it has arrived and the wind is down. */
  let next = null, ripe = null;
  function change() {
    if (!next || ripe !== next || game.mode === "gust" || game.screen === "ride" || !Meadow.landed) return;
    Skins.wear(next); next = null; pieces();
    if (game.screen === "round") { tiles(); name(); say(...said); } else if (game.screen === "score") results(true);
    if (!sheet.hidden) { page(shown); sheet.querySelector(".back")?.focus({ preventScroll: true }); }
  }
  function setSound(on) { Sound.set(on); $("#sound").checked = on; if (on) Sound.play("tap"); }
  $("#sound").checked = Sound.on;
  $("#sound").onchange = e => setSound(e.target.checked);

  // ---------- taps and keys
  $("#wish").onclick = wish;
  const form = $("#plant"), planter = $("#plant button"), enter = () => { Sound.wake(); plant(input.value); };
  form.onsubmit = e => { e.preventDefault(); enter(); };
  planter.onmousedown = e => e.preventDefault();         // tapping Plant leaves the keyboard up, so the word can still be fixed if it isn't on the list
  blow.onclick = () => (game.mode === "done" ? finish() : gust());
  $("#share").onclick = () => { if (performance.now() > guard) openShare(); };
  $("#again").onclick = () => { Sound.play("tap"); visit(todays(), Today.day()); };
  addEventListener("keydown", e => { if (e.key === "Escape") { if (!over.hidden) closeShare(); else if (!sheet.hidden) openMenu(false); } });
  /* An iPhone's keyboard covers the page instead of pushing it up, and Safari would slide the page until the text box is in the middle of what's left.
     So the game puts the cursor in the box itself, which Safari leaves alone, and moves the page only as far as the box needs to sit just above the keyboard.
     The ground goes on behind the keyboard's own bars. */
  const deep = () => root.classList.contains("deep");
  let sliding = 0, covers = 303;                         // covers: how much of the page the keyboard takes. An iPhone's, until the real one can be measured
  function slide(to) {
    cancelAnimationFrame(sliding); sliding = 0;
    const from = scrollY, t0 = performance.now(), takes = still.matches ? 1 : 240;
    if (Math.abs(to - from) < 1) return;
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / takes);
      scrollTo(0, Math.round(from + (to - from) * (1 - (1 - k) ** 3)));
      sliding = k < 1 ? requestAnimationFrame(step) : 0;
    };
    sliding = requestAnimationFrame(step);
  }
  function clearKeyboard(sure) {
    const page = root.clientHeight, taken = page - Math.min(innerHeight, window.visualViewport?.height ?? page);
    if ((taken > 120 || sure) && !zoomed()) covers = taken;
    slide(Math.max(0, Math.round(form.getBoundingClientRect().bottom + scrollY + 18 - (page - covers))));
  }
  input.addEventListener("touchend", e => { if (deep() && document.activeElement !== input) { e.preventDefault(); input.focus({ preventScroll: true }); } });
  planter.addEventListener("touchend", e => {            // right away: waiting for the click means the keyboard closes first, and Plant has moved by the time it lands
    if (!deep()) return;
    const { clientX: x, clientY: y } = e.changedTouches[0];
    e.preventDefault();
    if (planter.contains(document.elementFromPoint(x, y))) enter();
  });
  input.addEventListener("focus", () => {
    checks.forEach(clearTimeout); closing = false;
    if (!touch.matches) return;
    app.classList.add("typing");
    if (deep()) { clearKeyboard(); checks = [setTimeout(clearKeyboard, 350), setTimeout(clearKeyboard, 900, true)]; }
  });
  /* A keyboard takes a moment to close, and iPhones don't say when it has, so look again until it's surely gone.
     Nothing moves at once, so a tap that closes the keyboard still lands on what it was aimed at. */
  input.addEventListener("blur", () => {
    checks.forEach(clearTimeout); closing = touch.matches; app.classList.remove("typing");
    checks = [setTimeout(() => { deep() ? slide(0) : scrollTo(0, 0); fit(); }), ...[400, 800, 1300].map(ms => setTimeout(() => { closing &&= ms < 1300; scrollTo(0, 0); fit(); }, ms))];
  });
  addEventListener("resize", fit);
  window.visualViewport?.addEventListener("resize", () => { fit(); if (deep() && document.activeElement === input) clearKeyboard(); });
  addEventListener("scroll", () => { if (!sliding && document.activeElement !== input && (scrollX || scrollY) && !zoomed()) scrollTo(0, 0); });   // nothing here scrolls, whatever a keyboard may have nudged
  // the wind belongs on the title too, so try right away, and if the browser says no, on the first tap or key anywhere
  if (Sound.on) Sound.wake();
  for (const e of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) addEventListener(e, () => Sound.wake(), { passive: true, capture: true });

  // ---------- every frame
  function countdown() {
    const now = new Date(), midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), s = Math.max(0, Math.floor((midnight - now) / 1000));
    const text = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`, el = $("#clock");
    if (el && el.textContent !== text) { el.textContent = text; under(); }
  }
  function frame(ms) {
    const dt = Math.min(0.1, (ms - before) / 1000 || 0) * debug.speed;
    before = ms; clock += dt;
    for (let due; (due = later.filter(j => j.when <= clock).sort((a, b) => a.when - b.when)[0]); ) { later.splice(later.indexOf(due), 1); due.job(); }
    if (game.screen === "title" && clock > nextSeason && !still.matches) { nextSeason += 8; Meadow.sweep(SEASONS[(SEASONS.indexOf(Meadow.season) + 1) % 4], "title"); if (Sound.running) Sound.play("turn"); }
    change(); Meadow.frame(clock); paintEdges(); freeze();
    if (game.screen === "ride") { const [x, y] = Meadow.travel; $("#title").style.transform = `translate3d(${x}px, ${y}px, 0)`; }
    if (Meadow.landed !== landed) { landed = Meadow.landed; name(); }
    const gone = Meadow.lost, [x, y] = gone || Meadow.sway;
    label.style.transform = `translate(${x}px, ${y}px)`;
    if (gone && x > innerWidth / scale) show(label, false);
    moveLetters();
    if (game.screen === "score") countdown();
    requestAnimationFrame(frame);
  }

  // ---------- picking up where you left off: today's game, or the one on screen if the page is updated while you're playing
  const hot = window.claude?.hot;
  hot?.snapshot(() => ({ ...plain(), day: DAY, ...((game.mode === "gust" || game.screen === "ride") && { game: null }) }));
  function start(saved) {
    fit(); show($("header"), true);                      // nothing shows before it's in its place
    let picked = null;                                   // the private test copy stays on the puzzle you picked
    if (!Save.live) try { picked = sessionStorage.getItem("dandelion-testing"); } catch {}
    const p = PUZZLES.find(p => p.number === +(saved?.puzzle ?? picked));
    if (!p) turnTo(todays(), Today.day()); else if (saved?.game) turnTo(p, saved.day ?? null, saved); else turnTo(p, saved?.day ?? null);
    requestAnimationFrame(ms => { before = ms; frame(ms); });
  }
  const wake = () => { if (Skins.worn !== "meadow") pieces(); hot?.ready ? hot.ready(start) : start(hot?.data); };
  Skins.ready ? Skins.ready.then(wake) : wake();                  // whoever plays in a skin waits for it, so the meadow never flashes by
  document.fonts?.ready.then(() => { fit(); if ($("#says").style.fontSize) say(...said); });     // a message measured before its font was there is measured again
  window.dandelion = { debug, get game() { return game; }, get clock() { return clock; } };
}

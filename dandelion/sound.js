"use strict";
/* Every sound is made on the spot from filtered noise and a few soft notes. No audio files. */

/* soundscape(ac, out) builds the instruments on any audio context, so they can also be rendered to a file and checked. */
function soundscape(ac, out) {
  const now = () => ac.currentTime, pick = list => list[Math.floor(Math.random() * list.length)];
  const rate = ac.sampleRate;

  // ---- raw material: two kinds of hiss
  const hiss = (seconds, brown) => {
    const n = Math.floor(seconds * rate), fade = Math.floor(rate * 0.5), buf = ac.createBuffer(1, n, rate), d = buf.getChannelData(0), raw = new Float32Array(n + fade);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < raw.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; raw[i] = last * 3.5; }
      else { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; raw[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16; }
    }
    for (let i = 0; i < n; i++) {                     // the end is blended into the start, so the loop has no seam
      const k = i < fade ? i / fade : 1;
      d[i] = raw[i] * Math.sqrt(k) + (i < fade ? raw[n + i] * Math.sqrt(1 - k) : 0);
    }
    return buf;
  };
  const pink = hiss(7, false), brown = hiss(9, true);

  const chain = (...nodes) => { nodes.reduce((a, b) => (a.connect(b), b)); return nodes[nodes.length - 1]; };
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  const filter = (type, f, q = 0.7) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const pan = v => { if (!ac.createStereoPanner) return gain(1); const p = ac.createStereoPanner(); p.pan.value = v; return p; };
  const noise = (buf, at, stop) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.start(at, Math.random() * (buf.duration - 1)); if (stop) s.stop(stop); return s; };
  /* follow([[seconds, value], ...]) draws a smooth curve through the points */
  const follow = (param, at, points) => {
    const [t0, v0] = points[0];
    param.setValueAtTime(v0, at + t0);
    for (const [t, v] of points.slice(1)) param.linearRampToValueAtTime(v, at + t);
  };

  // ---- two volume knobs: one for all the wind, one for everything else
  const wind = gain(0.47), rest = gain(0.75);
  wind.connect(out); rest.connect(out);

  // ---- a little room for the notes, so they ring instead of beeping
  const room = gain(1), echo = ac.createDelay(1), back = gain(0.28), wet = gain(0.22);
  echo.delayTime.value = 0.19;
  room.connect(rest);
  chain(room, echo, filter("lowpass", 2400), wet, rest);
  chain(echo, back, echo);

  function note(freq, at, loud = 0.2, long = 0.9, where = 0) {
    const g = gain(0), soft = filter("lowpass", Math.min(6500, freq * 6)), p = pan(where);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(loud, at + 0.006);
    g.gain.exponentialRampToValueAtTime(loud * 0.32, at + long * 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    chain(soft, g, p, room);
    for (const [type, k, v] of [["triangle", 1, 0.8], ["sine", 2, 0.28], ["sine", 4.02, 0.07]]) {
      const o = ac.createOscillator();
      o.type = type; o.frequency.value = freq * k;
      chain(o, gain(v), soft);
      o.start(at); o.stop(at + long + 0.05);
    }
  }

  // ---- wind: a quiet one that is always there, and a whistle that comes only when a season changes
  // calm: how strong the constant wind is. swell: how strong it gets as a season changes. Apart, so either can be turned up without the other
  const WIND = { q: 13, over: 0.14, gain: 5.2, pure: 0.018, title: 0.12, blow: 0.46, calm: 1.12, swell: 4 };
  /* The whistle: hiss squeezed through a narrow gap that keeps moving, the way wind sings around a corner. It climbs from one
     pitch to another and slides back, and gets louder as it climbs. pitches: [start, top, end]. where: from and to, left to right. */
  function whistle(at, long, pitches, loud, where = [0, 0], peak = 0.5) {
    const n = Math.ceil(long / 0.05), end = at + long, wobble = [Math.random() * 7, Math.random() * 7], glide = [], swell = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, up = k < peak ? k / peak : 1 - (k - peak) / (1 - peak), ease = up * up * (3 - 2 * up), [from, top] = k < peak ? pitches : [pitches[2], pitches[1]];
      const drift = 0.03 * Math.sin(k * long * 2.7 + wobble[0]) + 0.009 * Math.sin(k * long * 7.3 + wobble[1]);
      glide.push([k * long, from * (top / from) ** ease * (1 + drift)]);
      swell.push([k * long, Math.sin(Math.PI * k ** (Math.log(0.5) / Math.log(peak))) ** 1.6 * (0.82 + 0.18 * Math.sin(k * long * 5.2 + wobble[1]))]);
    }
    const all = gain(loud), side = pan(where[0]);
    if (side.pan) follow(side.pan, at, [[0, where[0]], [long, where[1]]]);
    chain(all, side, wind);
    for (const [times, share, narrow] of [[1, 1, 1], [2.01, WIND.over, 1.5]]) {      // the whistle, and a faint one an octave up
      const g = gain(0), one = filter("bandpass", 800, WIND.q * narrow), two = filter("bandpass", 800, WIND.q * narrow);
      for (const f of [one, two]) follow(f.frequency, at, glide.map(([t, v]) => [t, v * times]));
      follow(g.gain, at, swell.map(([t, v]) => [t, v * share * WIND.gain]));
      chain(noise(pink, at, end + 0.05), one, two, g, all);
    }
    if (WIND.pure) {                                   // a trace of a clear note inside the hiss
      const o = ac.createOscillator(), g = gain(0);
      follow(o.frequency, at, glide); follow(g.gain, at, swell.map(([t, v]) => [t, v * v * WIND.pure]));
      chain(o, g, all); o.start(at); o.stop(end + 0.05);
    }
  }

  /* The low, quiet wind that is always there. It wanders a little, so it never sounds like a loop. */
  let swell = null;                                    // how much stronger than usual it is blowing
  function breeze() {
    const at = now(), g = gain(0), low = filter("lowpass", 400, 0.4), air = filter("bandpass", 760, 0.6), airy = gain(0.34);
    swell = gain(WIND.calm);
    chain(noise(brown, at), low, gain(0.22), g, swell, wind);
    chain(noise(pink, at), air, airy, g);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.17, at + 1.5);   // up to full strength in a second and a half
    let until = at + 1.5;
    return function wander() {                        // call now and then: plans the next few seconds
      while (until < now() + 8) {
        const then = until + 2.6 + Math.random() * 3.2, k = Math.random();
        g.gain.linearRampToValueAtTime(0.13 + 0.07 * k, then);                     // gentle swells: big ones sound like waves
        low.frequency.linearRampToValueAtTime(300 + 260 * k, then);
        air.frequency.linearRampToValueAtTime(620 + 560 * Math.random(), then);
        until = then;
      }
    };
  }
  /* A season changing: one soft whistle, never quite the same twice. */
  function turn(wait = 0, long = 1.9, loud = WIND.title) {
    const base = pick([523.25, 554.37, 587.33]);
    whistle(now() + 0.02 + wait, long, [base, base * pick([1.5, 1.587, 1.682]), base * pick([1, 1.122])], loud, [-0.5, 0.5], 0.45);
  }
  /* The ride and Blow: the quiet wind grows and settles again, and the whistle comes as the new season sweeps in, 1.1 seconds after the start. */
  function gust() {
    if (swell) {
      const at = now(), from = swell.gain.value, points = [];
      const rise = k => k * k * (3 - 2 * k);
      for (let t = 0; t <= 4; t += 0.1) { const k = t < 1.3 ? rise(t / 1.3) : t < 2.1 ? 1 : rise(Math.max(0, 1 - (t - 2.1) / 1.9)); points.push([t, (t < 1.3 ? from : WIND.calm) + (WIND.swell - (t < 1.3 ? from : WIND.calm)) * k]); }
      swell.gain.cancelScheduledValues(at);
      follow(swell.gain, at, points);
    }
    turn(0.95, 2, WIND.blow);
  }

  // ---- small moments
  /* Every one was set to seem as loud as Blow. Measured with a model of human hearing (ISO 532-1), on headphones and on a phone's small speaker,
     and checked against a plain sound-meter reading. Without this the tunes seemed about twice as loud as the wind.
     All the wind has since been turned up until it seemed 20% louder, measured the same way, and the constant wind another 10%. These stayed where they were. */
  const LEVEL = { tap: 1, plant: 0.45, no: 1.6, held: [0.45, 0.37, 0.33, 0.285, 0.255, 0.23], lost: 0.47, clue: 0.78, score: points => (points >= 100 ? 0.265 : points >= 50 ? 0.455 : 0.8) };
  /* A word becomes a seed: a soft pop. */
  function plant() {
    const at = now(), o = ac.createOscillator(), g = gain(0);
    o.type = "sine";
    o.frequency.setValueAtTime(260, at);
    o.frequency.exponentialRampToValueAtTime(640, at + 0.07);
    follow(g.gain, at, [[0, 0], [0.01, 0.42], [0.05, 0.30], [0.16, 0]]);
    chain(o, g, gain(LEVEL.plant), room);
    o.start(at); o.stop(at + 0.2);
    note(1046.5, at + 0.07, 0.05 * LEVEL.plant, 0.5);
  }
  /* The seed held on. Every season adds one note, so a long run climbs higher and higher. */
  function held(season) {
    const tune = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].slice(0, 2 + season), at = now() + 0.02, v = LEVEL.held[season];
    tune.forEach((f, i) => note(f, at + i * 0.11, v * (i === tune.length - 1 ? 0.34 : 0.24), i === tune.length - 1 ? 1.5 : 0.8, (i - 1.5) * 0.12));
    note(tune[tune.length - 1] * 1.5, at + tune.length * 0.11, 0.07 * v, 1.4);
  }
  /* The seed blew away: two falling notes and a last breath of air heading off to the right. */
  function lost() {
    const at = now() + 0.02, v = LEVEL.lost;
    note(440, at, 0.27 * v, 0.7, 0);
    const o = ac.createOscillator(), g = gain(0), p = pan(0.1);
    o.type = "triangle";
    o.frequency.setValueAtTime(349.23, at + 0.2);
    o.frequency.exponentialRampToValueAtTime(207.65, at + 0.95);
    follow(g.gain, at + 0.2, [[0, 0], [0.015, 0.27], [0.35, 0.16], [0.85, 0]]);
    if (p.pan) follow(p.pan, at + 0.2, [[0, 0.05], [0.85, 0.7]]);
    chain(o, filter("lowpass", 1500), g, gain(v), p, room);
    o.start(at + 0.2); o.stop(at + 1.2);
    const a = gain(0), f = filter("bandpass", 900, 1.2), q = pan(0);
    follow(f.frequency, at, [[0, 1300], [1.1, 380]]);
    follow(a.gain, at, [[0, 0], [0.12, 0.42], [1.2, 0]]);
    if (q.pan) follow(q.pan, at, [[0, 0], [1.1, 0.9]]);
    chain(noise(pink, at, at + 1.3), f, a, gain(v), q, rest);
  }
  /* The next clue is up. */
  function clue() { const at = now(), v = LEVEL.clue; note(659.25, at, 0.17 * v, 0.5, -0.1); note(987.77, at + 0.09, 0.15 * v, 0.8, 0.1); }
  /* A tap on a button: two quick steps up, like choosing something in an old game, with the corners rounded off. */
  function tap() {
    const at = now();
    const o = ac.createOscillator(), g = gain(0);
    o.type = "square"; o.frequency.setValueAtTime(523.25, at); o.frequency.setValueAtTime(783.99, at + 0.045);
    follow(g.gain, at, [[0, 0], [0.004, 0.075], [0.04, 0.06], [0.05, 0.075], [0.12, 0]]);
    chain(o, filter("lowpass", 1500, 0.4), filter("lowpass", 2600, 0.4), g, gain(LEVEL.tap), rest);
    o.start(at); o.stop(at + 0.14);
  }
  /* That word doesn't fit. */
  function no() { const at = now(); for (const [t, f] of [[0, 207.65], [0.13, 174.61]]) note(f, at + t, 0.34 * LEVEL.no, 0.26); }
  /* The final score: a longer flourish the better the game went. */
  function score(points) {
    const at = now() + 0.05, scale = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5, 1318.5], n = Math.max(2, Math.round(2 + points / 100 * 6)), v = LEVEL.score(points);
    scale.slice(0, n).forEach((f, i) => note(f, at + i * 0.09, 0.15 * v, 1.1, (i / n - 0.5) * 0.5));
    const end = at + n * 0.09 + 0.05;
    for (const f of points >= 100 ? [523.25, 659.25, 783.99, 1046.5, 1568] : points >= 50 ? [392, 523.25, 659.25] : [261.63, 392]) note(f, end, 0.12 * v, 2.2);
  }
  return { breeze, turn, gust, plant, held, lost, clue, tap, no, score };
}

/* The one the game uses. The wind starts as soon as the browser allows it: right away in some, but on the first tap or key in most. */
const Sound = (() => {
  let ac = null, out = null, kit = null, wander = null, on = true;
  try { on = localStorage.getItem("dandelion-sound") !== "off"; } catch {}
  const wake = () => {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      ac = new Ctx();
      out = ac.createGain();
      out.gain.value = on ? 0.9 : 0;
      const limit = ac.createDynamicsCompressor();
      limit.threshold.value = -10; limit.ratio.value = 6;
      out.connect(limit); limit.connect(ac.destination);
      kit = soundscape(ac, out);
      wander = kit.breeze();
      wander();
      setInterval(() => ac.state === "running" && wander(), 3000);
      document.addEventListener("visibilitychange", () => (document.hidden ? ac.suspend() : ac.resume()));
    }
    if (ac.state !== "running") ac.resume().catch(() => {});
  };
  const play = (name, ...args) => { if (on && kit && ac.state !== "closed") kit[name](...args); };
  return {
    wake, play,
    get on() { return on; },
    get running() { return ac?.state === "running"; },
    set(value) {
      on = value;
      try { localStorage.setItem("dandelion-sound", on ? "on" : "off"); } catch {}
      wake();
      if (out) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(on ? 0.9 : 0, ac.currentTime, 0.05); }
    },
  };
})();

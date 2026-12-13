/* The hum game's screen: visitors at the hot spring. A TRIAL (2026-12-13, docs/design/longcat-hum-game.md), opened
   only from Dev tools -> "Hum game (demo)"; it keeps nothing and no player sees it.

   The page is the singing screen's: a head line, the picture (the stop's own, the visitor on it, its feeling coming
   across to the cat, the cat's head where the voice is), the judge below. The rules are hum/visit.js and
   hum/tunes.js; this file only reads the voice, draws, and plays the game's own singing of a tune.

   Sound and the microphone: nothing pitched plays while the game listens (the beat is a shaker). The cats sing a
   tune back only after the hum is over, and the microphone is not read again until that is done. A finger does
   everything the voice does: press the picture to hum (higher up is higher), tap a card for a tune. */
import { app, show, esc, $, prepareVoice, toast } from "./app.js";
import { closeMic, micReady, micMode, readMic } from "../audio/mic.js";
import * as St from "../state.js";
import { laneCatSvg, judgeBustSvg } from "../art/index.js";
import { PICTURES } from "../art/pictures.js";
import { itemMarkup } from "../art/print/judge.js";
import { audioContext, now, wakeAudio, audioSettled, holdAudio, markAudioStale, setBoost, preparePiano, pianoChord, prepareDemo, demoNote, tick, chime, heardItself, prepareDrill, setDrillFiles, endDrill } from "../audio/synth.js";
import { musicQuiet, tapSound, prepareTaps } from "../audio/ambient.js";
import { buzz } from "./haptic.js";
import { DEFAULT_RANGE } from "../drill/drills.js";
import { TUNES, TUNE_IDS, answerNotes } from "../hum/tunes.js";
import { createVisit, step, skip, chooseTune, lineOf, ruleOf, visitorOf, summaryOf, autoFrame, onPicture, BEAT, LEAD, TRAVEL, REACH } from "../hum/visit.js";

const W = 390, CAT_X = 84, FROM_X = 306;
const SPEED = (FROM_X - CAT_X) / TRAVEL; // picture units a second
const MIC_BOOST = { speaker: 1.3, plain: 2.2 }; // as the singing screen lifts its sound while the microphone is open
const FOLLOW = 0.05; // seconds: how quickly the head follows the voice
const TAP_OF = { monkey: "onsen-monkey", yuzu: "yuzu", lantern: "lamp" };
const FACE_OF = { first: "pleased", again: "nod", look: "brow", wrong: "head-tilt" };
let H = null;

const wall = () => performance.now() / 1000;
const sound = () => app.S.settings.sound !== false;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

const glyph = (id) => {
  const g = TUNES[id].glyph, pts = g.map((v, i) => [8 + i * 16, 22 - (v / 7) * 16]);
  return `<svg viewBox="0 0 48 28" aria-hidden="true"><path d="M${pts.map((p) => p.join(" ")).join("L")}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="currentColor"/>`).join("")}</svg>`;
};

function render(root) {
  const S = app.S;
  audioContext(); // inside the tap that opened this screen, so the browser lets sound start
  root.classList.add("screen-take", "screen-hum");
  document.body.classList.add("is-take"); // the Dev button goes to the lower left, as on the singing screen
  const r = S.settings.range || DEFAULT_RANGE;
  /* the picture's middle is a little under the middle of the singer's range: where a hum sits */
  const center = Math.round(r.low + (r.high - r.low) * 0.42);
  H = {
    V: createVisit({ center, lag: app.S.dev.voice === "mic" ? St.knownLag(S) ?? 0.1 : 0 }),
    started: false, raf: 0, lastW: 0, nodes: [], timers: [], headY: 0, voiced: false, trail: [], face: "neutral", noMic: false,
    finger: { down: false, midi: center }, things: [], beatAt: null, synthetic: false, clock: 0, answerUntil: 0,
    g: St.garmentSpec(S, "onsen", "morning", "scarf"), wearing: ["scarf", "top", "bottom"].map((z) => St.garmentSpec(S, "onsen", "morning", z)),
  };
  root.innerHTML = `
    <header class="take-head">
      <button class="icon-btn" data-act="close" aria-label="Leave the demo">✕</button>
      <div class="take-title"><b>Visitors · hot spring</b><span class="sub">A demo. Nothing here is kept.</span></div>
      <span class="hv-mic" id="hv-mic" hidden></span>
    </header>
    <div class="lane-wrap hv-wrap" id="hv-wrap"></div>
    <div class="hv-row" id="hv-row" aria-label="Stitches"></div>
    <div class="judge-wrap hv-judge"><div class="judge-art" id="hv-judge"></div></div>`;
  const wrap = $("#hv-wrap", root), box = wrap.getBoundingClientRect();
  const Hh = box.width > 0 && box.height > 0 ? Math.max(300, Math.min(720, Math.round((W * box.height) / box.width))) : 380;
  const top = 96, bot = Hh - 92, mid = (top + bot) / 2;
  H.geo = { H: Hh, top, bot, mid, yOf: (m) => mid - (clamp(onPicture(m, center) - center, -REACH, REACH) / REACH) * ((bot - top) / 2) };
  H.headY = mid;
  const back = PICTURES.onsen && PICTURES.onsen.back;
  wrap.innerHTML = `
    <svg class="lane hv-stage" id="hv-stage" viewBox="0 0 ${W} ${Hh}" aria-label="The hot spring">
      ${back ? `<image href="${back.href}" x="0" y="0" width="${W}" height="${Hh}" preserveAspectRatio="xMidYMid slice"/>` : ""}
      <rect width="${W}" height="${Hh}" class="hv-wash"/>
      <path class="hv-reach" d="M${CAT_X} ${top - 14}V${bot + 14}"/>
      <g id="hv-fx"></g>
      <g id="hv-who"></g>
      <g id="hv-things"></g>
      <circle id="hv-glow" class="hv-glow" cx="${CAT_X}" cy="${mid}" r="30"/>
      <g id="hv-cat"></g>
    </svg>
    <div class="hv-line" id="hv-line"><small id="hv-name"></small><p id="hv-text"></p></div>
    <div class="hv-rule" id="hv-rule" hidden></div>
    <div class="hv-word" id="hv-word" hidden></div>
    <div class="hv-cards" id="hv-cards" hidden>${TUNE_IDS.map((id) => `<button class="hv-card" data-tune="${id}">${glyph(id)}<b>${esc(TUNES[id].name)}</b><small>${esc(TUNES[id].does)}</small></button>`).join("")}</div>
    <div class="hv-end" id="hv-end" hidden></div>`;
  $("[data-act=close]", root).onclick = () => show("home");
  wrap.querySelectorAll("[data-tune]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); handle(chooseTune(H.V, b.dataset.tune)); }));
  wireFinger($("#hv-stage", root));
  paintJudge("neutral", true);
  paintWho(true);
  paintLine();
  word("Getting ready…");
  begin();
}

/* ---------- a finger does what the voice does ---------- */
function wireFinger(svg) {
  const midiAt = (e) => {
    const b = svg.getBoundingClientRect(), y = ((e.clientY - b.top) / b.height) * H.geo.H;
    return H.V.center + clamp((H.geo.mid - y) / ((H.geo.bot - H.geo.top) / 2), -1, 1) * REACH;
  };
  svg.addEventListener("pointerdown", (e) => {
    if (!H) return;
    if (["intro", "answer", "join"].includes(H.V.phase)) { handle(skip(H.V)); return; }
    H.finger.down = true; H.finger.midi = midiAt(e);
    try { svg.setPointerCapture(e.pointerId); } catch { /* fine */ }
  });
  svg.addEventListener("pointermove", (e) => { if (H && H.finger.down) H.finger.midi = midiAt(e); });
  const up = () => { if (H) H.finger.down = false; };
  svg.addEventListener("pointerup", up);
  svg.addEventListener("pointercancel", up);
}

/* ---------- sound and the microphone ---------- */
async function begin() {
  const S = app.S, me = H, mic = S.dev.voice === "mic";
  await musicQuiet();
  if (H !== me) return;
  if (mic) {
    if (micReady()) closeMic();
    const ask = setTimeout(() => H === me && !H.started && word("Allow the microphone", "or press the picture to hum"), 1200);
    const ok = await prepareVoice();
    clearTimeout(ask);
    if (H !== me) { if (ok && !H) closeMic(); return; }
    H.noMic = !ok;
    if (ok) await audioSettled();
    if (H !== me) return;
  }
  await wakeAudio();
  if (H !== me) return;
  if (mic && !H.noMic) { holdAudio(true); setBoost(MIC_BOOST[micMode()] || 1); }
  H.kind = "sung";
  if (sound()) {
    prepareTaps();
    setDrillFiles(S.dev.drillSounds !== "page");
    /* the notes the cats could need to sing a tune back near where this singer hums */
    const need = answerNotes(H.V.center - 9, H.V.center + 9);
    const syls = [...new Set(need.voice.map((v) => v.syl))];
    const [kinds] = await Promise.all([
      Promise.all(syls.map((syl) => prepareDemo(S.dev.demoVoice, syl, need.voice.filter((v) => v.syl === syl).map((v) => v.midi), 8000))),
      preparePiano(need.piano, 8000),
      prepareDrill(),
    ]);
    if (H !== me) return;
    H.kind = kinds.every((k) => k === kinds[0]) ? kinds[0] : "sung";
  }
  if (H.noMic) toast("No microphone: press the picture to hum, tap a card for a tune.");
  word("");
  H.started = true;
  H.lastW = wall();
  loop();
}
function stopNodes() { H.nodes.forEach((n) => n && n.stop && n.stop()); H.nodes = []; H.timers.forEach(clearTimeout); H.timers = []; }
function leave() {
  if (!H) return;
  cancelAnimationFrame(H.raf);
  stopNodes();
  setBoost(1); closeMic(); holdAudio(false); markAudioStale(); endDrill();
  H = null;
}

/* the cats sing the tune back in the singer's key, the piano under the last note; then the visitor's own sound */
function playAnswer(e) {
  if (!sound() || H.synthetic) return;
  const a = e.answer, t0 = now() + 0.12;
  for (const v of a.voices) H.nodes.push(demoNote(H.kind, t0 + v.at, v.midi, v.dur, v.syl, { vol: 0.9 }));
  H.nodes.push(pianoChord(a.chord.midis, t0 + a.chord.at, a.chord.dur, 0.7));
  if (e.right) H.timers.push(setTimeout(() => { try { tapSound(TAP_OF[e.who], "onsen"); } catch { /* a sound only */ } }, (a.len + 0.25) * 1000));
}

/* ---------- one frame ---------- */
function readFrame() {
  const src = app.S.dev.voice;
  if (H.finger.down) return { midi: H.finger.midi, conf: 0.95 };
  if (src === "touch" || H.noMic) return null;
  if (src === "mic") {
    let v = readMic();
    if (v && (v.conf ?? 1) < 0.5) v = null;
    if (v && heardItself(v.midi, [])) v = null; // the phone's own beat or a sound still ringing
    return v;
  }
  return autoFrame(H.V, ["god", "human", "low", "tufty", "half", "silent"].includes(src) ? src : "human");
}
function loop() {
  if (!H) return;
  const w = wall(), dt = Math.min(0.1, Math.max(0, w - H.lastW));
  H.lastW = w;
  frame(dt);
  if (H && H.V.phase !== "done") H.raf = requestAnimationFrame(loop);
}
export function frame(dt) {
  if (!H || !H.started) return;
  const V = H.V;
  H.clock += dt;
  const listening = V.phase === "mood" || V.phase === "ask";
  const v = listening ? readFrame() : null;
  H.voiced = !!v;
  handle(step(V, dt, v));
  if (!H) return;
  /* the beat under a pattern: a shaker, two beats in and then every beat to its end */
  if (V.phase === "mood" && H.beatAt != null && !H.synthetic && sound()) {
    const end = V.mood.len - 0.3;
    while (H.beatAt <= V.t + 0.12 && H.beatAt < end) { tick(now() + Math.max(0, H.beatAt - V.t), Math.round((H.beatAt - LEAD) / BEAT) % 2 === 0); H.beatAt += BEAT; }
  }
  /* the head: where the voice is, or back to the middle */
  const want = v ? H.geo.yOf(v.midi) : H.geo.mid;
  H.headY += (want - H.headY) * (1 - Math.exp(-dt / (v ? FOLLOW : 0.25)));
  H.trail.push({ t: H.clock, y: H.headY, on: !!v });
  while (H.trail.length && H.clock - H.trail[0].t > 0.9) H.trail.shift();
  draw();
}
/* Test hook for the browser pane, where animation frames are throttled (window.LC.hum.run). */
export function humFrames(seconds, fps = 60) {
  if (!H) return null;
  H.synthetic = true; H.started = true;
  for (let i = 0; i < seconds * fps && H; i++) frame(1 / fps);
  if (H) H.synthetic = false;
  return humState();
}
export const humState = () => (H ? { phase: H.V.phase, who: visitorOf(H.V)?.id || null, turn: H.V.ti, t: Math.round(H.V.t * 100) / 100, line: lineOf(H.V), summary: summaryOf(H.V), tunes: H.V.tunes.map((t) => `${t.who}:${t.tune}${t.right ? "+" : "-"}`) } : null);

/* ---------- what happened ---------- */
function handle(evs) {
  if (!H) return;
  for (const e of evs) {
    if (e.type === "intro") { paintWho(true); paintLine(); paintJudge("neutral"); hideCards(); }
    else if (e.type === "mood") { buildThings(e.things); H.beatAt = LEAD - 2 * BEAT; paintLine(); hideCards(); word(""); who("feel"); paintJudge("neutral"); }
    else if (e.type === "catch") { mark(e.i, e.snug ? "gold" : "got"); stitch(e.snug ? "gold" : "plain"); buzz(8); }
    else if (e.type === "by") { mark(e.i, "by"); stitch("plain"); }
    else if (e.type === "miss") { mark(e.i, "miss"); stitch("drop"); }
    else if (e.type === "prick") { mark(e.i, "prick"); stitch("drop"); buzz(22); who("giggle"); }
    else if (e.type === "tally") { H.beatAt = null; }
    else if (e.type === "ask") { showCards(); paintLine(); word("Hum it a tune"); }
    else if (e.type === "unclear") { word(e.line); }
    else if (e.type === "nudge") { word("Hum it a tune", "or tap one"); }
    else if (e.type === "tune") {
      pickCard(e.tune); paintLine(); word("");
      playAnswer(e); effect(e.tune);
      if (e.right) paintWho(false);
      who(e.right ? "glad" : "odd");
      paintJudge(FACE_OF[e.way || "wrong"]);
    }
    else if (e.type === "join") { hideCards(); paintLine(); who("glad"); paintJudge("slow-clap"); if (sound() && !H.synthetic) chime(); buzz("success"); }
    else if (e.type === "done") { hideCards(); finish(e.summary); }
  }
}

/* ---------- drawing ---------- */
function word(big, small = "") {
  const el = $("#hv-word");
  if (!el) return;
  el.hidden = !big;
  el.innerHTML = big ? `<b>${esc(big)}</b>${small ? `<span>${esc(small)}</span>` : ""}` : "";
}
function paintLine() {
  const V = H.V, whoIs = visitorOf(V);
  const name = $("#hv-name"), text = $("#hv-text"), rule = $("#hv-rule");
  if (!name || !whoIs) return;
  name.textContent = `${whoIs.name} · ${V.vi + 1} of ${V.visitors.length}`;
  const line = lineOf(V);
  if (text.textContent !== line) { text.textContent = line; text.classList.remove("in"); void text.offsetWidth; text.classList.add("in"); }
  const r = ruleOf(V);
  rule.hidden = !r; rule.textContent = r;
}
function paintJudge(face, force = false) {
  if (!force && H.face === face) return;
  H.face = face;
  const el = $("#hv-judge");
  if (el) el.innerHTML = judgeBustSvg({ face, place: "onsen", time: "morning", garments: H.wearing, headItem: St.wearsItem(app.S, "onsen") });
}
/* the visitor, on the right: a picture the stop already has. `fresh`: it comes in; otherwise its look after a tune
   it wanted (the lantern lit, the monkey's snow gone) */
function paintWho(fresh) {
  const V = H.V, whoIs = visitorOf(V), el = $("#hv-who");
  if (!el || !whoIs) return;
  const y = H.geo.mid - 6, done = V.tunes.filter((t) => t.who === whoIs.id && t.right).length;
  let art = "";
  if (whoIs.art === "monkey") {
    const p = PICTURES.onsen.monkey;
    art = `<image href="${p.href}" x="-56" y="-46" width="112" height="90"/>${done ? "" : `<path class="hv-snow" d="M-6 -44q8 -9 17 0q4 5 -2 6h-13q-6 -1 -2 -6Z"/>`}`;
  } else if (whoIs.art === "lantern") {
    const p = PICTURES.onsen.lantern;
    art = `${done ? `<circle class="hv-lit" r="${46 + done * 8}"/>` : ""}<image href="${p.href}" x="-33" y="-52" width="66" height="99" class="${done ? "" : "hv-dark"}"/>`;
  } else {
    art = `<g transform="scale(1.9)">${itemMarkup("yuzu")}</g><g class="hv-eyes"><circle cx="-11" cy="-4" r="2.6"/><circle cx="11" cy="-4" r="2.6"/><path d="M-5 7q5 4 10 0"/></g>`;
  }
  el.innerHTML = `<g transform="translate(${FROM_X} ${y})"><g class="hv-move ${fresh ? "in" : ""}" id="hv-move" data-who="${esc(whoIs.id)}">${art}</g></g>`;
}
function who(state) {
  const el = $("#hv-move");
  if (!el) return;
  el.classList.remove("in", "feel", "glad", "odd", "giggle");
  void el.getBoundingClientRect();
  el.classList.add(state);
}
const STAR = (() => { let d = ""; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 7 : 14; d += `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; } return `${d}Z`; })();
function buildThings(things) {
  const g = $("#hv-things");
  if (!g) return;
  H.things = things;
  g.innerHTML = things.map((th, i) => {
    const y = th.k === "spike" ? H.geo.mid : H.geo.yOf(H.V.center + th.h);
    const body = th.k === "dot" ? `<circle r="13"/><path class="hv-shine" d="M-6 -5q4 -5 9 -3"/>`
      : th.k === "bar" ? `<rect x="0" y="-12" width="${(th.len * SPEED).toFixed(1)}" height="24" rx="12"/>`
        : `<path d="${STAR}"/>`;
    return `<g class="hv-th hv-${th.k}" data-i="${i}" data-y="${y.toFixed(1)}" transform="translate(${FROM_X} ${y.toFixed(1)})" opacity="0">${body}</g>`;
  }).join("");
  H.thingEls = [...g.children];
}
function mark(i, res) {
  const el = H.thingEls && H.thingEls[i];
  if (el) el.classList.add(`is-${res}`);
}
function stitch(kind) {
  const row = $("#hv-row");
  if (!row) return;
  const s = document.createElement("i");
  s.className = `hv-st ${kind}`;
  row.appendChild(s);
  while (row.children.length > 44) row.removeChild(row.firstChild);
}
function showCards() { const c = $("#hv-cards"); if (c) { c.hidden = false; c.querySelectorAll(".hv-card").forEach((b) => b.classList.remove("picked", "dim")); } }
function hideCards() { const c = $("#hv-cards"); if (c) c.hidden = true; }
function pickCard(id) { const c = $("#hv-cards"); if (c) { c.hidden = false; c.querySelectorAll(".hv-card").forEach((b) => b.classList.add(b.dataset.tune === id ? "picked" : "dim")); } }
/* what a tune does to the picture: steam going up, snow coming down, a ring that stays */
function effect(tune) {
  const g = $("#hv-fx");
  if (!g) return;
  const { top, bot, mid } = H.geo;
  let s = "";
  if (tune === "rise") for (let i = 0; i < 9; i++) s += `<circle class="hv-steam" cx="${150 + i * 24 + (i % 2) * 9}" cy="${bot + 20}" r="${9 + (i % 3) * 4}" style="animation-delay:${(i % 5) * 0.12}s"/>`;
  else if (tune === "settle") for (let i = 0; i < 12; i++) s += `<circle class="hv-flake" cx="${120 + i * 22}" cy="${top - 30}" r="${2.5 + (i % 3)}" style="animation-delay:${(i % 6) * 0.14}s"/>`;
  else s = `<circle class="hv-ring" cx="${FROM_X}" cy="${mid - 6}" r="40"/><circle class="hv-ring" cx="${FROM_X}" cy="${mid - 6}" r="40" style="animation-delay:.5s"/><circle class="hv-ring" cx="${FROM_X}" cy="${mid - 6}" r="40" style="animation-delay:1s"/>`;
  g.innerHTML = s;
}
function draw() {
  const V = H.V;
  /* its feeling, on the way to the cat */
  if (V.phase === "mood" && H.thingEls) {
    H.things.forEach((th, i) => {
      const el = H.thingEls[i], x = CAT_X + (th.t - V.t) * SPEED;
      const out = x <= FROM_X + 2; // it has set out from the visitor
      el.setAttribute("transform", `translate(${Math.min(FROM_X, x).toFixed(1)} ${el.dataset.y})`);
      let op = out ? Math.min(1, (FROM_X - x) / 26 + 0.15) : 0;
      if (th.k === "bar") {
        /* a long one goes into the cat as it passes: what is left of it is what is still to hum */
        const full = th.len * SPEED, right = Math.min(x + full, FROM_X), left = Math.max(x, CAT_X);
        el.firstChild.setAttribute("x", (left - Math.min(FROM_X, x)).toFixed(1));
        el.firstChild.setAttribute("width", Math.max(0, right - left).toFixed(1));
        el.classList.toggle("is-on", H.voiced && x <= CAT_X && x + full >= CAT_X);
        if (right - left <= 0) op = 0;
      } else if (th.res) {
        /* caught, let by or missed: it is gone a third of a second later */
        if (el.dataset.at == null) el.dataset.at = String(H.clock);
        op *= Math.max(0, 1 - (H.clock - Number(el.dataset.at)) / 0.35);
      }
      el.setAttribute("opacity", op.toFixed(2));
    });
  } else if (H.thingEls && V.phase !== "mood") { $("#hv-things").innerHTML = ""; H.thingEls = null; }
  /* the cat: its head where the voice is, a short body behind it */
  const subs = [];
  let run = [];
  for (const p of H.trail) {
    const x = CAT_X - (H.clock - p.t) * 62;
    if (p.on) run.push({ x, y: p.y }); else { if (run.length > 1) subs.push(run); run = []; }
  }
  if (run.length > 1) subs.push(run);
  const cat = $("#hv-cat");
  if (cat) cat.innerHTML = laneCatSvg({ subs, threads: [], thin: true, head: { x: CAT_X, y: H.headY, dir: 1 }, tail: null, look: H.g.look, yarn: H.g.yarn, kind: H.g.kind, animal: H.g.animal, mood: H.voiced ? "sing" : "listen" });
  const glow = $("#hv-glow");
  if (glow) { glow.setAttribute("cy", H.headY.toFixed(1)); glow.classList.toggle("on", H.voiced); }
  const mic = $("#hv-mic");
  if (mic) {
    const listening = V.phase === "mood" || V.phase === "ask";
    mic.hidden = !listening;
    mic.textContent = H.voiced ? "Hearing you" : "Listening";
    mic.classList.toggle("on", H.voiced);
  }
}
function finish(sum) {
  cancelAnimationFrame(H.raf);
  paintJudge("applause");
  $("#hv-line").hidden = true;
  const el = $("#hv-end");
  el.hidden = false;
  el.innerHTML = `
    <h3>All three stayed.</h3>
    <p>${sum.stitches} stitches, ${sum.gold} of them gold${sum.dropped ? `, ${sum.dropped} dropped` : ""}. ${sum.tunes} tunes hummed, ${sum.first} right the first time.</p>
    <p class="muted small">A demo: nothing was kept.</p>
    <div class="row"><button class="btn primary" data-a="again">Again</button><button class="btn" data-a="back">Back</button></div>`;
  el.querySelector("[data-a=again]").onclick = () => show("hum");
  el.querySelector("[data-a=back]").onclick = () => show("home");
}

app.screens.hum = { render, fullscreen: true, leave };

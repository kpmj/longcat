/* Visitors: the hum game's encounters. A TRIAL (2026-12-13, docs/design/longcat-hum-game.md); Dev tools only.

   Something of the stop turns up with a feeling. A visit is a few turns, and a turn has two halves:
     its half   ("mood")  its feeling comes across the picture as a short pattern, three to six seconds: hum as a
                          round one reaches the cat, keep quiet for a spiky one. The voice is on or off; where it is
                          does not matter, but a round one met at its own height is a gold stitch.
     your half  ("ask")   hum it a little tune (tunes.js: up, down, one long note). The game takes its best guess,
                          sings the tune back itself, and the visitor answers. What it is feeling says which tune it
                          wants; another tune gets a line of its own and its feeling comes round once more.
   Nobody loses: a wrong tune is a joke, a second wrong one and the judge gives the visitor a look and it settles
   anyway; a missed round one is a dropped stitch on a row nobody keeps.

   Ways of working learned from the two games the designer named, none of their content: short patterns that are the
   character (a shiver, a spin, a flame); patterns that change with what you did; a line for every choice; and
   from the other, a tune as a key, the best guess, and the game playing the tune after you.

   Pure: no DOM, no sound. step() takes one frame of voice and returns what happened. Every number, pattern and
   line is a DRAFT, unplayed on a phone. */
import { readTune, answerFor, sungSeconds, MIN_HUM, TUNES } from "./tunes.js";

export const BEAT = 0.6; // seconds
export const TRAVEL = 1.8; // seconds a thing is in sight, from the visitor to the cat
export const LEAD = 2.0; // seconds before a pattern's first thing reaches the cat: it sets out from the visitor in sight
export const DOT_WINDOW = 0.24; // a round one is caught by any voice this close to its moment (either side)
export const BAR_SHARE = 0.6; // of a long one's length hummed
export const SPIKE_HALF = 0.1, SPIKE_SHARE = 0.6; // a spiky one pricks only a voice that is on right through it
export const SNUG = 3; // semitones from a round one's height for the gold stitch
export const REACH = 8; // semitones the picture shows either side of the singer's middle
export const INTRO = 2.8, ANSWER = 3.4, JOIN = 3.2; // seconds a line stays up (a tap moves on)
export const ASK_GRACE = 0.4; // nothing is listened to just after the pattern
export const ASK_QUIET = 0.45; // silence that ends a hum
export const ASK_LONG = 4.5; // a hum is taken as it stands after this long
export const NUDGE = 6; // seconds of nothing before the cards say they can be tapped
export const LOOK_AFTER = 2; // wrong tunes in one turn before the judge gives the visitor a look

const d = (beat, h = 0) => ({ k: "dot", beat, h });
const b = (beat, len, h = 0) => ({ k: "bar", beat, len, h });
const x = (beat) => ({ k: "spike", beat });

/* The hot spring's three. `art`: what the screen draws (pictures the stop already has). */
export const VISITORS = [
  {
    id: "monkey", name: "Snow monkey", art: "monkey",
    intro: "A snow monkey. Snow on its head. It pretends not to mind.",
    turns: [
      { state: "It is shivering.", want: "rise", mood: [d(0), d(1), d(2), d(3, 4)],
        right: "Steam rises round it. The monkey lets out a very long breath.",
        wrong: { settle: "You calm the monkey. It is now calmly cold.", stay: "You keep it company. Now two of you are cold." },
        hint: "Its teeth are chattering. Something warm, going up?" },
      { state: "It keeps glancing at you.", want: "stay", mood: [b(0, 2), d(3, 4), b(4, 2)],
        right: "You stay. It stays. Nobody says anything. It is nice.",
        wrong: { rise: "More steam. The monkey fans itself, politely.", settle: "It sinks to its nose. It is still looking at you." },
        hint: "It wants nothing done. Just someone there, for one long note." },
    ],
    join: "The snow monkey shuts its eyes. It hums along now.",
  },
  {
    id: "yuzu", name: "Yuzu", art: "yuzu",
    intro: "A yuzu spins past. It has somewhere to be, it thinks.",
    turns: [
      { state: "It can’t stop spinning.", want: "settle", mood: [d(0, 4), x(1), d(2), x(3), d(4, -4), d(5, -4)],
        right: "It slows. It turns once more, for dignity.",
        wrong: { rise: "The yuzu spins faster. This was not the plan.", stay: "You hold a note. The yuzu spins through all of it." },
        hint: "Round and round. It needs bringing down." },
      { state: "Now it has sunk a little low.", want: "rise", mood: [b(0, 1.5, -4), x(2), d(3), x(4), d(5, 4)],
        right: "Up it bobs. It smells wonderful, by the way.",
        wrong: { settle: "Lower still. Only its stalk shows. It looks betrayed.", stay: "You wait with it, at the bottom. Cosy, but no." },
        hint: "Down there is no place for a yuzu. Up?" },
    ],
    join: "The yuzu drifts beside the cat, turning slowly, in time.",
  },
  {
    id: "lantern", name: "Lantern", art: "lantern",
    intro: "The lantern isn’t lit. It would rather not talk about it.",
    turns: [
      { state: "It’s dark in there.", want: "rise", mood: [d(0, -4), d(1), x(2), b(3, 2, 4), x(5.5), d(6.5, 4)],
        right: "A flame catches. Small, then sure.",
        wrong: { settle: "Darker, somehow. Impressive.", stay: "You keep the dark company. It appreciates the thought." },
        hint: "A flame goes up." },
      { state: "The flame is jumpy.", want: "settle", mood: [d(0, 4), d(0.75, 4), x(1.5), d(2.25), x(3), b(3.75, 2, -4)],
        right: "The flame sits down. A steady yellow.",
        wrong: { rise: "The flame leaps. The paper would like a word.", stay: "It jumps about through the whole note. Good rhythm, though." },
        hint: "All that jumping. Bring it down." },
      { state: "It wants to last till morning.", want: "stay", mood: [b(0, 3), x(3.5), b(4.25, 3)],
        right: "You hold the note. The light holds too.",
        wrong: { rise: "Brighter is not longer. It flutters.", settle: "Lower, lower. Careful. It nearly went out." },
        hint: "Not brighter, not lower. Longer." },
    ],
    join: "The lantern glows. Everyone looks a little better in it.",
  },
];
export const LOOK_LINE = "The judge gives it a look. It decides that will do.";
export const UNCLEAR = {
  short: "A little more voice.",
  brief: "Hold it longer, or let it slide.",
  wavy: "Up, down, or one long note?",
};

/* a pattern in seconds: when each thing reaches the cat */
export function makeMood(spec) {
  const things = spec.map((s) => ({ k: s.k, t: LEAD + s.beat * BEAT, len: s.k === "bar" ? s.len * BEAT : 0, h: s.h || 0, res: null, snug: false, share: 0 }));
  const end = Math.max(...things.map((t) => t.t + t.len));
  return { things, len: end + DOT_WINDOW + 0.35 };
}

const fold = (m, c) => { let v = m; while (v > c + REACH) v -= 12; while (v < c - REACH) v += 12; return v; };
/* how far a voice is from a height, whatever octave it is in */
const away = (m, target) => { const x = (((m - target) % 12) + 12) % 12; return Math.min(x, 12 - x); };
/* a sung pitch on the picture: the same note name inside the picture's reach, as the note area shows a voice an
   octave out (drill skill, onChart) */
export const onPicture = fold;

export function createVisit({ visitors = VISITORS, center = 55, lag = 0.1 } = {}) {
  const V = { visitors, vi: 0, ti: 0, phase: "intro", t: 0, center, lag, wrongs: 0, mood: null, log: [], ask: null, last: null, stitches: [], tunes: [], joined: [], unclear: 0, ruleSeen: {} };
  return V;
}
export const visitorOf = (V) => V.visitors[V.vi] || null;
export const turnOf = (V) => (visitorOf(V) ? visitorOf(V).turns[V.ti] : null);
/* the line the picture shows now */
export function lineOf(V) {
  const who = visitorOf(V), turn = turnOf(V);
  if (!who) return "";
  if (V.phase === "intro") return who.intro;
  if (V.phase === "join") return who.join;
  if (V.phase === "answer") return V.last ? V.last.line : "";
  if (V.phase === "mood" || V.phase === "ask") return V.wrongs && turn.hint ? turn.hint : turn.state;
  return "";
}
/* the one rule a pattern asks for, said the first time its kind of thing comes */
export function ruleOf(V) {
  if (V.phase !== "mood" || !V.mood) return "";
  const spikes = V.mood.things.some((t) => t.k === "spike"), bars = V.mood.things.some((t) => t.k === "bar");
  if (spikes && !V.ruleSeen.spike) return "Hum on the round ones. Hush for the spiky ones.";
  if (bars && !V.ruleSeen.bar) return "Hum right through the long ones.";
  if (!V.ruleSeen.dot) return "Hum as each one reaches the cat.";
  return "";
}

function startMood(V, ev) {
  const turn = turnOf(V);
  V.phase = "mood"; V.t = 0; V.log = [];
  V.mood = makeMood(turn.mood);
  ev.push({ type: "mood", things: V.mood.things, len: V.mood.len });
}
function startAsk(V, ev) {
  V.phase = "ask"; V.t = 0;
  V.ask = { frames: [], quiet: 0, since: 0, nudged: false };
  ev.push({ type: "ask" });
}
const voicedIn = (log, a, z) => { let s = 0; for (const f of log) if (f.midi != null && f.t >= a && f.t <= z) s += f.dt; return s; };
const medianOf = (a) => { const s = [...a].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };

function stepMood(V, dt, frame, ev) {
  const M = V.mood, now = V.t - V.lag; // the voice heard now was sung `lag` ago
  V.log.push({ t: now, dt, midi: frame ? frame.midi : null });
  M.things.forEach((th, i) => {
    if (th.res) return;
    if (th.k === "dot") {
      const hit = V.log.filter((f) => f.midi != null && Math.abs(f.t - th.t) <= DOT_WINDOW);
      if (hit.length) {
        th.res = "got"; th.snug = away(medianOf(hit.map((f) => f.midi)), V.center + th.h) <= SNUG;
        ev.push({ type: "catch", i, snug: th.snug });
      } else if (now > th.t + DOT_WINDOW) { th.res = "miss"; ev.push({ type: "miss", i }); }
    } else if (th.k === "bar") {
      th.share = Math.min(1, voicedIn(V.log, th.t, th.t + th.len) / th.len);
      if (now >= th.t + th.len) {
        if (th.share >= BAR_SHARE) {
          const in_ = V.log.filter((f) => f.midi != null && f.t >= th.t && f.t <= th.t + th.len).map((f) => f.midi);
          th.res = "got"; th.snug = away(medianOf(in_), V.center + th.h) <= SNUG;
          ev.push({ type: "catch", i, snug: th.snug });
        } else { th.res = "miss"; ev.push({ type: "miss", i }); }
      }
    } else if (now >= th.t + SPIKE_HALF) {
      const share = voicedIn(V.log, th.t - SPIKE_HALF, th.t + SPIKE_HALF) / (2 * SPIKE_HALF);
      th.res = share >= SPIKE_SHARE ? "prick" : "by";
      ev.push({ type: th.res, i });
    }
  });
  if (V.t >= M.len) {
    const row = M.things.map((th) => (th.res === "got" ? (th.snug ? "gold" : "plain") : th.res === "by" ? "plain" : "drop"));
    V.stitches.push(...row);
    for (const th of M.things) V.ruleSeen[th.k] = true;
    ev.push({ type: "tally", row });
    startAsk(V, ev);
  }
}

function resolve(V, tune, root, ev) {
  const who = visitorOf(V), turn = turnOf(V);
  const right = tune === turn.want;
  let line, way;
  if (right) { line = turn.right; way = V.wrongs ? "again" : "first"; }
  else {
    V.wrongs += 1;
    if (V.wrongs >= LOOK_AFTER) { line = `${turn.wrong[tune] || ""} ${LOOK_LINE}`.trim(); way = "look"; }
    else { line = turn.wrong[tune] || "It thinks about that."; way = null; }
  }
  const answer = answerFor(tune, Number.isFinite(root) ? root : V.center);
  V.tunes.push({ who: who.id, turn: V.ti, tune, right, way });
  V.last = { tune, right, way, line, answer, passed: !!way };
  V.phase = "answer"; V.t = 0; V.ask = null;
  ev.push({ type: "tune", tune, right, way, line, answer, who: who.id });
}

function stepAsk(V, dt, frame, ev) {
  const A = V.ask;
  if (V.t < ASK_GRACE) return;
  const voiced = !!frame && frame.midi != null;
  if (voiced) { A.frames.push({ t: V.t, midi: frame.midi }); A.quiet = 0; if (!A.since) A.since = V.t; }
  else if (A.frames.length) { A.frames.push({ t: V.t, midi: null }); A.quiet += dt; }
  const sung = A.frames.length ? sungSeconds(A.frames) : 0;
  const over = (sung >= MIN_HUM && A.quiet >= ASK_QUIET) || (A.since && V.t - A.since >= ASK_LONG);
  if (over) {
    const r = readTune(A.frames);
    if (r.tune) return resolve(V, r.tune, r.root, ev);
    V.unclear += 1;
    ev.push({ type: "unclear", why: r.why, line: UNCLEAR[r.why] || UNCLEAR.wavy });
    V.ask = { frames: [], quiet: 0, since: 0, nudged: A.nudged };
    return;
  }
  /* a cough, a click: not a hum, and not held against anyone */
  if (A.frames.length && sung < MIN_HUM && A.quiet >= 0.8) V.ask = { frames: [], quiet: 0, since: 0, nudged: A.nudged };
  if (!A.nudged && !A.since && V.t >= NUDGE) { A.nudged = true; ev.push({ type: "nudge" }); }
}

/* a card was tapped: the same as humming that tune (the remake keeps its buttons beside the microphone too) */
export function chooseTune(V, tune) {
  const ev = [];
  if (V.phase === "ask" && TUNES[tune]) resolve(V, tune, null, ev);
  return ev;
}

function afterAnswer(V, ev) {
  const who = visitorOf(V);
  if (V.last && V.last.passed) {
    V.wrongs = 0;
    if (V.ti + 1 < who.turns.length) { V.ti += 1; startMood(V, ev); }
    else { V.phase = "join"; V.t = 0; V.joined.push(who.id); ev.push({ type: "join", who: who.id, line: who.join }); }
  } else startMood(V, ev); // its feeling comes round once more
}
function afterJoin(V, ev) {
  if (V.vi + 1 < V.visitors.length) { V.vi += 1; V.ti = 0; V.wrongs = 0; V.phase = "intro"; V.t = 0; ev.push({ type: "intro", who: visitorOf(V).id }); }
  else { V.phase = "done"; V.t = 0; ev.push({ type: "done", summary: summaryOf(V) }); }
}

/* One frame. frame: { midi } or null (the screen has already dropped frames that are not a voice). */
export function step(V, dt, frame = null) {
  const ev = [];
  if (V.phase === "done") return ev;
  V.t += dt;
  if (V.phase === "intro") { if (V.t >= INTRO) startMood(V, ev); }
  else if (V.phase === "mood") stepMood(V, dt, frame, ev);
  else if (V.phase === "ask") stepAsk(V, dt, frame, ev);
  else if (V.phase === "answer") { if (V.t >= ANSWER) afterAnswer(V, ev); }
  else if (V.phase === "join") { if (V.t >= JOIN) afterJoin(V, ev); }
  return ev;
}
/* a tap on the picture: a line that is only being read moves on (never before the game's own singing is over) */
export function skip(V) {
  const ev = [];
  if (V.phase === "intro" && V.t > 0.5) startMood(V, ev);
  else if (V.phase === "answer" && V.last && V.t > V.last.answer.len + 0.2) afterAnswer(V, ev);
  else if (V.phase === "join" && V.t > 1.2) afterJoin(V, ev);
  return ev;
}

export function summaryOf(V) {
  const gold = V.stitches.filter((s) => s === "gold").length, plain = V.stitches.filter((s) => s === "plain").length;
  return { stitches: gold + plain, gold, dropped: V.stitches.length - gold - plain, joined: V.joined.length, tunes: V.tunes.length, first: V.tunes.filter((t) => t.way === "first").length };
}

/* ---------- singers for tests and for Dev tools' voice sources (the screen's readVoice has no note to follow here) ---------- */
const SHAPE = { rise: (p) => -3 + 7 * p, settle: (p) => 4 - 7 * p, stay: () => 0 };
const OTHER = { rise: "stay", settle: "rise", stay: "settle" };
/* kind: "god" in tune, "human" a little flat and shaky, "low" an octave down, "tufty" one wrong tune and one prick,
   "half" stops halfway through a pattern, "silent". What the singer does at this instant. */
export function autoFrame(V, kind = "god") {
  if (kind === "silent") return null;
  const off = kind === "human" ? -0.35 + Math.sin(V.t * 31) * 0.25 : kind === "low" ? -12 : Math.sin(V.t * 23) * 0.04;
  if (V.phase === "mood") {
    const M = V.mood, t = V.t; // a singer sings on time; the lag is the microphone's
    if (kind === "half" && t > M.len / 2) return null;
    const tufty = kind === "tufty";
    for (const th of M.things) {
      if (th.k === "dot" && Math.abs(t - th.t) <= 0.11) return { midi: V.center + th.h + off, conf: 0.95 };
      if (th.k === "bar" && t >= th.t + 0.03 && t <= th.t + th.len - 0.03) return { midi: V.center + th.h + off, conf: 0.95 };
      if (th.k === "spike" && tufty && Math.abs(t - th.t) <= 0.2) return { midi: V.center + off, conf: 0.95 };
    }
    return null;
  }
  if (V.phase === "ask") {
    const turn = turnOf(V), tune = kind === "tufty" && !V.wrongs && V.ti === 0 ? OTHER[turn.want] : turn.want;
    const t0 = ASK_GRACE + 0.3, len = tune === "stay" ? 1.3 : 1.1, p = (V.t - t0) / len;
    if (p < 0 || p > 1) return null;
    return { midi: V.center + SHAPE[tune](p) + off, conf: 0.95 };
  }
  return null;
}
/* a whole visit with a singer, for tests: returns every event */
export function runVisit(kind = "god", { dt = 1 / 60, max = 600, ...opts } = {}) {
  const V = createVisit(opts), all = [];
  /* the microphone's lag is put on the singer's frames, as a phone would */
  const queue = [];
  for (let t = 0; t < max && V.phase !== "done"; t += dt) {
    queue.push(autoFrame(V, kind));
    const late = Math.round(V.lag / dt);
    const frame = V.phase === "mood" ? (queue.length > late ? queue[queue.length - 1 - late] : null) : queue[queue.length - 1];
    all.push(...step(V, dt, frame));
  }
  return { V, events: all };
}

/* One take as a small state machine, free of DOM and audio so tests can run it with synthetic voices.
   Flow (same as the meme-games prototypes): the phrase is hummed once in tempo (demo), four count-in beats,
   then the player sings it past a playhead with only the metronome under them. The caller drives it with step(dt, frame).
   While singing, every frame goes to the old Vocal Gym note matcher (./match.js); a note's verdict arrives
   once the singer is past it. */
import { gradeTake, heardShare } from "./grade.js";
import { NoteMatcher } from "./match.js";
import { createOctaveGuard, guardOctave } from "./octave.js";
import { canEnough, setsDone } from "./sls.js";

export const DEMO_LEAD = 0.5;
export const DEMO_TAIL = 0.45;
export const SING_TAIL = 0.55; // keep listening after the last note so a late singer is not cut off

/* `delay` (seconds): how long after its beat a note reaches the playhead while the take is sung (the designer, 2026-11-27:
   "the cat head is right on beat but it feels rushed so just slow the cat head arrival by 0.5 second"). The beat,
   the count, the cues and Go stay where the plan puts them; the PICTURE of the notes comes `delay` later, and a
   singer is graded against the picture: the matcher is given the notes where the picture shows them. So a voice
   that follows the picture is on time, and one that follows the metronome is `delay` early, which the matcher's
   latency takes up as far as it goes (-0.3 s) and its timing leeway covers. The demo is not delayed: there the
   notes sound on their beats and the picture is with the sound.
   Everything that asks "how late is this singer against the plan's notes" uses latOf(T): the delay and the
   latency the matcher measures on top of it. */
export function createTake(plan, { delay = 0 } = {}) {
  const d = Number.isFinite(delay) && delay > 0 ? delay : 0;
  const targets = d ? plan.notes.map((n) => ({ ...n, s: n.s + d, e: n.e + d })) : plan.notes;
  return { plan, delay: d, phase: "demo", t: -DEMO_LEAD, frames: [], demoIdx: -1, beatIdx: -1, singIdx: -1, matcher: new NoteMatcher(targets, null, { window: plan.matchWindow }), octave: createOctaveGuard(), live: [], held: [], grade: null };
}

/* GREEN ONLY PAST HALF WAY (the designer, 2026-11-27: "For the note to turn green, always only turn green if the user sing
   past half way of the note"). The matcher (match.js, untouched) can say a note is on the note as soon as its
   start has been heard in tune, while the head is still in the first part of it. Now a note it calls on the note
   is held back until the head is half way along the note, and it stays on the note only if the voice was on
   that pitch (within a semitone) for at least half the note's length, anywhere in the note's place give or take
   the timing leeway, so an early or late singer is measured against what they sang. A voice that only touched
   the start is close instead (`short`). Close and off notes are shown as the matcher gives them, in order. */
export const GREEN_SHARE = 0.5;
const GREEN_NEAR = 1.0;
const GREEN_REACH = 0.5; // the matcher's timing leeway (MATCH_WINDOW_SECONDS)
function greenWindow(T, i) {
  const n = T.plan.notes, lat = latOf(T), note = n[i];
  const from = Math.max(note.s + lat - GREEN_REACH, i > 0 ? n[i - 1].e + lat : -Infinity);
  const to = Math.min(note.e + lat + GREEN_REACH, i + 1 < n.length ? n[i + 1].s + lat : Infinity);
  return { from, to, need: GREEN_SHARE * (note.e - note.s) };
}
/* seconds of voice on this note's pitch, in its place */
export function heldOn(T, i) {
  const { from, to } = greenWindow(T, i), midi = T.plan.notes[i].midi, f = T.frames;
  let s = 0;
  for (let k = 1; k < f.length; k++) {
    const x = f[k];
    if (x.t < from || x.t > to) continue;
    if (x.midi !== null && x.conf >= 0.5 && Math.abs(x.midi - midi) <= GREEN_NEAR) s += Math.min(0.1, x.t - f[k - 1].t);
  }
  return s;
}
/* the next held result to show, or null while it must wait */
function releaseHeld(T, final) {
  const out = [];
  while (T.held.length) {
    const { index, result } = T.held[0], n = T.plan.notes[index];
    let r = result;
    if (r.verdict === "good") {
      const past = sungTime(T) >= (n.s + n.e) / 2, { to, need } = greenWindow(T, index), held = heldOn(T, index);
      if (!final && !(past && held >= need - 1e-6) && T.t <= to) break; // not yet
      if (held < need - 1e-6) r = { ...r, verdict: "mid", short: true };
    }
    T.held.shift();
    out.push({ index, result: r });
  }
  return out;
}
export const latOf = (T) => T.matcher.latency + T.delay;
/* the take's clock as the singer sees it while singing: the note under the playhead is the one at this time */
export const sungTime = (T) => T.t - (T.phase === "demo" ? 0 : T.delay);
export function sungIndex(T) {
  const n = T.plan.notes, t = sungTime(T);
  for (let i = 0; i < n.length; i++) if (t >= n[i].s && t < n[i].e) return i;
  return -1;
}

export function skipDemo(T) {
  if (T.phase === "demo") enterCount(T);
  return T;
}
function enterCount(T, over = 0) {
  T.phase = "count";
  T.t = -T.plan.beat * T.plan.countBeats + over;
  T.beatIdx = -1;
}

/* The demo ends on a beat, so the metronome runs on into the count-in without a hiccup. */
export const demoEnd = (P) => Math.ceil(((P.demoTotal ?? P.total) + DEMO_TAIL) / P.beat - 1e-6) * P.beat;

/* Metronome beats that fall in [from, to) of the take's own clock: every beat while the phrase is hummed, and
   every beat from the first downbeat to the end of the last note while it is sung. The four count-in beats
   are not here: they are the count-in clicks. accent = a note starts on this beat. */
export function ticksIn(T, from, to) {
  const P = T.plan, out = [];
  if (T.phase === "done") return out;
  const end = T.phase === "demo" ? demoEnd(P) - 1e-6 : P.total + T.delay; // the last note is still being sung `delay` after its place
  for (let k = Math.max(0, Math.ceil(from / P.beat - 1e-6)); k * P.beat < to && k * P.beat <= end; k++) {
    /* a climbing drill rests between rounds, so its plan says which beats a note starts on */
    out.push({ t: k * P.beat, accent: P.accents ? P.accents.has(k) : k % P.perNote === 0 && k / P.perNote < P.notes.length });
  }
  return out;
}

export function currentIndex(T) {
  const n = T.plan.notes;
  for (let i = 0; i < n.length; i++) if (T.t >= n[i].s && T.t < n[i].e) return i;
  return -1;
}

/* Advance by dt seconds. frame = { midi, conf } (or null) is what the voice did during this step; it is only
   recorded while singing. Returns a list of events for the view. */
export function stepTake(T, dt, frame = null) {
  const ev = [];
  const P = T.plan;
  if (T.phase === "done") return ev;
  T.t += dt;
  if (T.phase === "demo") {
    /* the demo is the first round only: a climbing drill's later rounds are the same shape, higher */
    for (let i = T.demoIdx + 1; i < (P.demoCount ?? P.notes.length) && T.t >= P.notes[i].s; i++) { T.demoIdx = i; ev.push({ type: "demo-note", i }); }
    if (T.t >= demoEnd(P)) { enterCount(T, T.t - demoEnd(P)); ev.push({ type: "phase", phase: "count" }); }
    return ev;
  }
  if (T.phase === "count") {
    const k = Math.floor((T.t + P.beat * P.countBeats) / P.beat);
    if (k > T.beatIdx && k < P.countBeats) { T.beatIdx = k; ev.push({ type: "beat", k }); }
    if (T.t >= 0) { T.phase = "sing"; ev.push({ type: "phase", phase: "sing" }); }
    return ev;
  }
  /* sing */
  let midi = frame && Number.isFinite(frame.midi) ? frame.midi : null;
  const conf = frame ? frame.conf ?? 1 : 0;
  /* a frame read an octave off from where the singer clearly is goes back to that octave (octave.js) */
  if (midi !== null && conf >= 0.5) midi = guardOctave(T.octave, midi, T.t, P.notes, latOf(T));
  T.frames.push({ t: T.t, midi, conf });
  for (let i = T.singIdx + 1; i < P.notes.length && T.t >= P.notes[i].s + T.delay; i++) { T.singIdx = i; ev.push({ type: "note-start", i }); }
  const ended = (list, final = false) => {
    T.held.push(...list);
    for (const { index, result } of releaseHeld(T, final)) {
      const r = { ...result, heard: heardShare(T.frames, P.notes[index], latOf(T)) };
      T.live[index] = r;
      ev.push({ type: "note-end", i: index, result: r });
    }
  };
  /* the matcher sees what the old drill saw: a pitch, or nothing when the tracker heard none */
  ended(T.matcher.feed({ time: T.t, midi: midi !== null && conf >= 0.5 ? midi : null, rms: frame?.rms ?? 0.1 }));
  if (T.t >= P.total + T.delay + SING_TAIL) {
    ended(T.matcher.finish(), true);
    T.phase = "done";
    T.grade = gradeTake(T.frames, P, T.live, latOf(T));
    ev.push({ type: "done", grade: T.grade });
  }
  return ev;
}

/* THAT'S ENOUGH (the SLS trial 己, drill/sls.js): the singer ends a take of several sets after a set they have
   sung. The take is the sets behind them: the plan is cut there, what was sung is judged as it would have been at
   the end, and the sets not sung are not in it, so they are not off. It counts as any take does (voice heard).
   Returns the events stepTake would have given at the end, or null when the take cannot end here. */
export function cutTake(T) {
  const P = T.plan;
  if (T.phase !== "sing" || !canEnough(P, T.t, T.delay)) return null;
  const k = setsDone(P, T.t, T.delay), last = P.reps[k - 1], n = last.i0 + last.n;
  T.plan = { ...P, notes: P.notes.slice(0, n), reps: P.reps.slice(0, k), cues: P.cues.filter((c) => c.rep < k), total: last.e, cut: { sets: k, of: P.reps.length } };
  T.matcher.targets = T.matcher.targets.slice(0, n);
  const ev = [];
  T.held = T.held.filter((x) => x.index < n);
  T.held.push(...T.matcher.finish().filter((x) => x.index < n));
  for (const { index, result } of releaseHeld(T, true)) {
    const r = { ...result, heard: heardShare(T.frames, T.plan.notes[index], latOf(T)) };
    T.live[index] = r;
    ev.push({ type: "note-end", i: index, result: r });
  }
  T.live.length = n;
  T.phase = "done";
  T.grade = gradeTake(T.frames, T.plan, T.live, latOf(T));
  ev.push({ type: "done", grade: T.grade });
  return ev;
}

/* Run a whole take with a synthetic voice: voice(t, note | null) -> { midi, conf } | null. The voice sings with
   the picture: it is given the note under the playhead and the time the picture is at (`opts.delay`, see
   createTake). */
export function simulateTake(plan, voice, fps = 60, opts = {}) {
  const T = createTake(plan, opts);
  skipDemo(T);
  const dt = 1 / fps;
  let guard = 0;
  while (T.phase !== "done" && guard++ < 100000) {
    const i = sungIndex(T);
    stepTake(T, dt, T.phase === "sing" ? voice(sungTime(T), i >= 0 ? plan.notes[i] : null, T) : null);
  }
  return T;
}

/* Synthetic singers, for tests and the dev panel. Each takes the note under the playhead (with the singer's own
   delay already applied by the caller's timing) and returns a frame. */
export const VOICES = {
  good: (t, n) => (n ? { midi: n.midi + Math.sin(t * 11) * 0.05, conf: 0.95 } : null),
  silent: () => null,
  /* in tune except the third note (or the second, in short phrases), sung a minor third sharp */
  tufty: (t, n, T) => {
    if (!n) return null;
    const notes = T ? T.plan.notes : [];
    const bad = notes.length > 2 ? 2 : notes.length - 1;
    const i = notes.indexOf(n);
    return { midi: n.midi + (i === bad ? 3 : 0) + Math.sin(t * 9) * 0.06, conf: 0.92 };
  },
  /* near every note but drifting a semitone either side: on the note about half the time */
  wobbly: (t, n) => (n ? { midi: n.midi + Math.sin(t * 9) * 0.95, conf: 0.9 } : null),
  /* a little flat and a little shaky, the way a real voice is: still on the note */
  human: (t, n) => (n ? { midi: n.midi - 0.3 + Math.sin(t * 31) * 0.2, conf: 0.85 } : null),
  /* in tune, but slides into every note from the one before, the way a real voice changes note */
  slide: (t, n, T) => {
    if (!n) return null;
    const notes = T ? T.plan.notes : [], before = notes[notes.indexOf(n) - 1];
    const a = before ? Math.min(1, (t - n.s) / 0.14) : 1, u = a * a * (3 - 2 * a);
    return { midi: (before ? before.midi + (n.midi - before.midi) * u : n.midi) - 0.1 + Math.sin(t * 31) * 0.08, conf: 0.9 };
  },
  /* sings the first half of the phrase, then stops */
  half: (t, n, T) => (n && T && T.plan.notes.indexOf(n) < T.plan.notes.length / 2 ? { midi: n.midi, conf: 0.9 } : null),
};

/* A singer who comes in late by `delay` seconds, like a phone with input latency. */
export function late(voice, delay) {
  return (t, n, T) => {
    if (!T) return voice(t, n, T);
    const tt = t - delay;
    const m = T.plan.notes.find((x) => tt >= x.s && tt < x.e) || null;
    return voice(tt, m, T);
  };
}

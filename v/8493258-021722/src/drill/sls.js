/* SIX TRIALS FROM THE SLS STUDY (behind Dev tools; the designer, 2026-12-12, picked 「做成開關」 for all six on the board
   docs/design/longcat-sls-drills.md, which draws docs/design/longcat-sls-lessons.md: what the designer's own singing-practice
   project, a study of Speech Level Singing, teaches the drills). Each is its own switch (state.js trySls), off for
   every player. What is here is the part of them that is a rule: pure, so the tests can check it.

     甲 semi    the hat's sets a semitone apart, six of them, ending where they end now
     乙 uphold  the top's first four steps: the long note at the top of 1-3-5, held, 3-1, not on its own
     丙 grow    the hat's top grows a semitone each time the last set's top note is on the note (capped)
     丁 noo     the hat's steps 5 to 8 sing "noo" (already recorded) instead of "oo"
     戊 fast    the scarf's steps 9 to 12 get faster, with a matching window that fits the shorter notes
     己 enough  "That's enough" on the hat from its second set: the take ends there and counts

   Nothing here touches the pitch tracker; the matcher's timing window is changed only for a fast scarf step, and
   only with 戊 on (the designer picked it knowing the board said so). Nothing a player meets changes with the switches off.

   2026-12-12, the same day: 甲 to 戊 went into the game for everyone (Dev tools can turn each off), and the designer asked
   for every drill to be dealt again by these rules (「可以用更新的練習排法 全部重新排所有的drills嗎」). On the board
   docs/design/longcat-sls-redeal.md the designer picked 甲 for all four questions, so four of the switches reach further:
     semi    every garment's sets a semitone apart and one way (no up-and-back); a short shape on the scarf or the
             hat sings six sets wherever the step has two or more (the top keeps its number: its notes are long);
             never more sets than there are semitones of room
     uphold  also the top's shared shapes from step 5: the longest note moves to the highest note (a new shape,
             with its own name and card; the stops' own top drills keep their pictures, her tune stays)
     fast    also the scarf at every stop, a little quicker each act of the journey
     noo     also the scarf's steps 5 to 8 */
import { MATCH_WINDOW_SECONDS } from "./match.js";

export const SLS = ["semi", "uphold", "grow", "noo", "fast", "enough"];

/* 甲. Every take of two sets or more: a semitone apart, one way (down for a shape that ends lower than it starts).
   A short shape (six notes or fewer) on the scarf or the hat sings six sets. `room`: the semitones the phrase's
   lowest note may move (drills.js roundsFor); there are never more sets than room + 1, two at least, so the sets
   never turn round. With no room at all the game's own walk stays. */
export const SLS_SETS = 6;
export const SHORT_SHAPE = 6;
export function slsSets(n, { zone, rel, on, room = Infinity } = {}) {
  if (!on?.semi || !(n >= 2) || !Array.isArray(rel) || !(room >= 1)) return null;
  const six = zone !== "top" && rel.length <= SHORT_SHAPE ? Math.max(n, SLS_SETS) : n;
  return { n: Math.max(2, Math.min(six, room + 1)), by: 1, way: rel[rel.length - 1] < rel[0] ? "down" : "up" };
}

/* 乙. The top's steps 1 to 4: the same long note, now at the top of a short climb. Its place (3 beats) is as long
   as the longest place of the drill it replaces, so the note is held as long as before. */
export const UPHOLD = { rel: [0, 4, 7, 4, 0], beats: [1, 1, 3, 1, 2] };
export function upholdOf(drill) {
  const places = Array.isArray(drill.beats) && drill.beats.length === drill.rel.length ? drill.beats : drill.rel.map(() => 1);
  const longest = Math.max(...places) * drill.dur;
  return { ...drill, id: `${drill.id}-up`, shape: "uphold", name: "Up to a long note", rel: [...UPHOLD.rel], beats: [...UPHOLD.beats], dur: longest / 3, sets: undefined };
}

/* 乙, from step 5 (the re-deal): the longest place goes to the highest note (its last time, when it comes twice); a
   shape with one place per note gets three on its highest note. Shapes whose long note is on top already stay. */
export const HELD_NAME = {
  sway: "Lean up and stay", rest3: "Start long, step down", sway2: "Lean up and stay, then both ways", wave: "A slow wave, long at the top",
  rest5: "Up to a long note, then the walk down", scale8: "Eight slow steps up, and stay", scale8down: "Stay at the top, then eight steps down",
};
export function holdTop(d) {
  if (!d || d.place || !HELD_NAME[d.shape]) return d;
  const rel = d.rel, at = rel.lastIndexOf(Math.max(...rel));
  const b = Array.isArray(d.beats) && d.beats.length === rel.length ? [...d.beats] : rel.map(() => 1);
  const most = Math.max(...b);
  if (b[at] === most && most > 1) return d;
  if (most === 1) b[at] = 3;
  else { const from = b.indexOf(most); b[from] = b[at]; b[at] = most; }
  return { ...d, id: `${d.id}-held`, shape: `${d.shape}Held`, name: HELD_NAME[d.shape], beats: b };
}

/* 戊. Seconds a note on the scarf's steps 9 to 12 (it was 0.55 to 0.61). SLS's own recordings: 0.27 to 0.34. */
export const FAST_DUR = [0.46, 0.43, 0.4, 0.38];
/* and the re-deal: every scarf note a little shorter each act of the journey (content.js PLACE_STAGE), never under
   PACE_MIN; steps 9 to 12 take this after FAST_DUR */
export const PACE = { 1: 1, 2: 0.92, 3: 0.84, 4: 0.76 };
export const PACE_MIN = 0.38;
export const FAST_WINDOW_SHARE = 0.75; // the matcher's window is at most this share of a note's place
export const fastWindow = (dur) => Math.min(MATCH_WINDOW_SECONDS, Math.round(dur * FAST_WINDOW_SHARE * 1000) / 1000);

/* the drill a step sings, with the switches */
export function slsDrill(drill, { zone, step, on, stage = 1 } = {}) {
  if (!drill || !on) return drill;
  if (on.uphold && zone === "top" && step >= 1 && step <= 4) return upholdOf(drill);
  if (on.uphold && zone === "top") return holdTop(drill);
  if (on.fast && zone === "scarf") {
    let dur = step >= 9 && step <= 12 ? Math.min(drill.dur, FAST_DUR[step - 9]) : drill.dur;
    const paced = Math.max(PACE_MIN, Math.round(dur * (PACE[stage] || 1) * 100) / 100);
    if (paced < dur) dur = paced;
    return dur < drill.dur ? { ...drill, dur, fast: true } : drill;
  }
  return drill;
}

/* 丁: steps 5 to 8 of the hat and the scarf */
export const slsSyl = (syl, { zone, step, on } = {}) => (on?.noo && (zone === "bottom" || zone === "scarf") && step >= 5 && step <= 8 ? "noo" : syl);

/* 丙. How far above where the hat stops now (the measured top less two) its top may go: three past the measured
   top. It only grows, one semitone at a time, and only when the last set of a climbing hat take reached the top
   it was given and its top note was on the note. A take ended early (己) never reached it. */
export const GROW_MAX = 5;
export function growAfter(grow, { plan, grade } = {}) {
  const g = Math.max(0, Math.min(GROW_MAX, Math.floor(grow || 0)));
  const ceil = plan?.sls?.ceil;
  if (!Number.isFinite(ceil) || plan.cut || !grade?.counted || !(plan.reps?.length >= 2) || plan.way !== "up") return g;
  const last = plan.reps[plan.reps.length - 1];
  let at = last.i0;
  for (let i = last.i0; i < last.i0 + last.n; i++) if (plan.notes[i].midi > plan.notes[at].midi) at = i;
  if (plan.notes[at].midi < ceil || grade.notes?.[at]?.verdict !== "good") return g;
  return Math.min(GROW_MAX, g + 1);
}

/* 己. How many sets are behind the singer: the take can end after them, from the second set on */
export const setsDone = (plan, t, delay = 0) => (plan?.reps || []).filter((r) => r.e + delay <= t).length;
export const canEnough = (plan, t, delay = 0) => !!plan && !plan.finale && plan.reps?.length >= 2 && setsDone(plan, t, delay) >= 1 && setsDone(plan, t, delay) < plan.reps.length;
export const ENOUGH_CARD = "You don't have to sing the top set. Stop where it gets tight.";

/* 乙. A natural vibrato on a long note: the pitch swings about its own middle 4 to 8 times a second, by about
   12 to 100 cents either way. Positive only: found, it is praised; not found, nothing is said. Read from the
   pitch numbers alone, beside the grade, which it does not touch. */
export const VIB_HOLD = 1.0; // seconds: notes this long or longer are looked at
const VIB_LEAD = 0.25, VIB_TAIL = 0.05, VIB_SMOOTH = 0.125, VIB_HYST = 4, VIB_RATE = [4, 8], VIB_CENTS = [12, 100];
export function vibratoNote(frames) {
  const f = frames.filter((x) => x.midi != null && (x.conf ?? 1) >= 0.5);
  if (f.length < 12) return false;
  const span = f[f.length - 1].t - f[0].t;
  if (span < 0.6) return false;
  /* the slow line through the note, then the swing about it */
  const dev = f.map((x, i) => {
    let s = 0, k = 0;
    for (let j = i; j >= 0 && x.t - f[j].t <= VIB_SMOOTH; j--) { s += f[j].midi; k++; }
    for (let j = i + 1; j < f.length && f[j].t - x.t <= VIB_SMOOTH; j++) { s += f[j].midi; k++; }
    return (x.midi - s / k) * 100;
  });
  let side = 0, swings = 0;
  for (const d of dev) {
    const now = d > VIB_HYST ? 1 : d < -VIB_HYST ? -1 : 0;
    if (now && now !== side) { if (side) swings++; side = now; }
  }
  const rate = swings / 2 / span;
  const amp = Math.SQRT2 * Math.sqrt(dev.reduce((s, d) => s + d * d, 0) / dev.length);
  return rate >= VIB_RATE[0] && rate <= VIB_RATE[1] && amp >= VIB_CENTS[0] && amp <= VIB_CENTS[1];
}
export function vibratoOf(frames, plan, lat = 0) {
  let of = 0, vib = 0;
  for (const n of plan?.notes || []) {
    if (n.e - n.s < VIB_HOLD) continue;
    const a = n.s + lat + VIB_LEAD, b = n.e + lat - VIB_TAIL;
    const win = frames.filter((x) => x.t >= a && x.t < b);
    const sung = win.filter((x) => x.midi != null && (x.conf ?? 1) >= 0.5);
    if (win.length < 12 || sung.length < win.length * 0.7) continue;
    of++;
    if (vibratoNote(sung)) vib++;
  }
  return { of, vib };
}
export const vibratoLine = (v) => (v && v.vib ? "A natural vibrato on the long note." : "");

/* the card of the one new shape (乙), in the game's words: [goal, how], as content.js DRILL_CARD */
export const SLS_CARD = {
  /* the re-deal: the top's shared shapes with the long note moved to the top (holdTop) */
  swayHeld: ["Lean up and stay a moment.", "A step up and rest there, then come home. Let the upper note settle; it should feel easy, not reached for."],
  rest3Held: ["Start on the long one.", "Rest on the first note until it is still, then two slow steps down. Keep the top as easy as the bottom."],
  sway2Held: ["Stay up a moment, then both ways.", "Rest on the step above, come home, a step below, home, all on one breath. No pushing at the top."],
  waveHeld: ["A slow wave with a long top.", "Walk up four steps, stay a little on the top one, and walk back down. Pour the notes together."],
  rest5Held: ["Up to a long note, then down.", "Step up to the top and rest there as long as it lasts, then spend the rest of your breath evenly on the way down."],
  scale8Held: ["The whole staircase, and stay.", "Eight even steps up, then rest on the top one. Quieter as you climb, never louder."],
  scale8downHeld: ["Stay at the top, then all the way down.", "Start on the top note and let it settle, then eight even steps down to rest."],
  uphold: ["Arrive, then stay.", "Three notes up to the top one, rest on it as long as it lasts, then two notes home. Let it settle; if it starts to sway on its own, let it."],
};

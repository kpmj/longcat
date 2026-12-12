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
   only with 戊 on (the designer picked it knowing the board said so). Nothing a player meets changes with the switches off. */
import { MATCH_WINDOW_SECONDS } from "./match.js";

export const SLS = ["semi", "uphold", "grow", "noo", "fast", "enough"];

/* 甲. A short shape (six notes or fewer) on the hat from step 5, where the step already has two sets or more */
export const SLS_SETS = 6;
export const SHORT_SHAPE = 6;
export function slsSets(n, { zone, step, rel, on } = {}) {
  if (!on?.semi || zone !== "bottom" || !(step >= 5) || !(n >= 2) || !Array.isArray(rel) || rel.length > SHORT_SHAPE) return null;
  return { n: SLS_SETS, by: 1 };
}

/* 乙. The top's steps 1 to 4: the same long note, now at the top of a short climb. Its place (3 beats) is as long
   as the longest place of the drill it replaces, so the note is held as long as before. */
export const UPHOLD = { rel: [0, 4, 7, 4, 0], beats: [1, 1, 3, 1, 2] };
export function upholdOf(drill) {
  const places = Array.isArray(drill.beats) && drill.beats.length === drill.rel.length ? drill.beats : drill.rel.map(() => 1);
  const longest = Math.max(...places) * drill.dur;
  return { ...drill, id: `${drill.id}-up`, shape: "uphold", name: "Up to a long note", rel: [...UPHOLD.rel], beats: [...UPHOLD.beats], dur: longest / 3, sets: undefined };
}

/* 戊. Seconds a note on the scarf's steps 9 to 12 (it was 0.55 to 0.61). SLS's own recordings: 0.27 to 0.34. */
export const FAST_DUR = [0.46, 0.43, 0.4, 0.38];
export const FAST_WINDOW_SHARE = 0.75; // the matcher's window is at most this share of a note's place
export const fastWindow = (dur) => Math.min(MATCH_WINDOW_SECONDS, Math.round(dur * FAST_WINDOW_SHARE * 1000) / 1000);

/* the drill a step sings, with the switches */
export function slsDrill(drill, { zone, step, on } = {}) {
  if (!drill || !on) return drill;
  if (on.uphold && zone === "top" && step >= 1 && step <= 4) return upholdOf(drill);
  if (on.fast && zone === "scarf" && step >= 9 && step <= 12) {
    const dur = Math.min(drill.dur, FAST_DUR[step - 9]);
    return dur < drill.dur ? { ...drill, dur, fast: true } : drill;
  }
  return drill;
}

/* 丁 */
export const slsSyl = (syl, { zone, step, on } = {}) => (on?.noo && zone === "bottom" && step >= 5 && step <= 8 ? "noo" : syl);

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
  uphold: ["Arrive, then stay.", "Three notes up to the top one, rest on it as long as it lasts, then two notes home. Let it settle; if it starts to sway on its own, let it."],
};

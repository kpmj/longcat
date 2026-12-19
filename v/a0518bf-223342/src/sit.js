/* Sitting with them: a trial behind Dev tools (the designer, 2026-12-18, 「做試做開關」 after the board
   docs/design/longcat-companion.md). The garment grows while Home is open, with nothing to sing: a row every few
   minutes of sitting with the judge. Off for every player; turning it off puts the game back as it is.

   The rules, as the board proposed them for a first try (its 甲, "only while the screen is open"):
   - Time counts only while Home is on the screen and the page can be seen. Time behind a locked phone or another
     app is not counted (a tick never counts more than TICK_MAX seconds, however long since the last one).
   - The first row of a sitting comes after FIRST_ROW seconds, so the cat grows within a minute of sitting down;
     after that a row every `sitMinutes` minutes (3, 5 or 10, or 1 to check it quickly).
   - Leaving loses nothing: the seconds toward the next row stay in the save (S.dev.sitAcc).
   - A row is a step, recorded exactly as a sung step is (recordTake: the garment, the tutorial's faces, the treats
     with their daily cap, a finished garment, a finished stop), and marked `sat` so it can be told apart.
   - With no garment chosen, the next one in Home's order (hat, scarf, top) is put on by itself: no picker.
   Singing works as before beside it. What is drawn on Home and when a row is knitted is ui/home.js. */
import * as St from "./state.js";
import { STEPS } from "./content.js";

export const SIT_MINUTES = [1, 3, 5, 10];
export const SIT_DEFAULT = 5;
export const FIRST_ROW = 60;
export const TICK_MAX = 2;
/* Home's order, left to right */
export const SIT_ORDER = ["bottom", "scarf", "top"];

/* the designer tried it the same day and asked for it off (「把陪牠坐著的開關關掉」, 2026-12-18): a save where it was turned on
   before that (`sit: true`) reads as off. The switch writes SIT_ROUND, so turning it on again works. */
export const SIT_ROUND = 2;
export const sitOn = (S) => S?.dev?.sit === SIT_ROUND;
export const sitMinutes = (S) => (SIT_MINUTES.includes(S?.dev?.sitMin) ? S.dev.sitMin : SIT_DEFAULT);
export const sitAcc = (S) => (Number.isFinite(S?.dev?.sitAcc) && S.dev.sitAcc > 0 ? S.dev.sitAcc : 0);

export function setSit(S, on, minutes) {
  S.dev = S.dev || {};
  if (on !== undefined) S.dev.sit = on ? SIT_ROUND : false;
  if (minutes !== undefined && SIT_MINUTES.includes(Number(minutes))) S.dev.sitMin = Number(minutes);
  return { on: sitOn(S), minutes: sitMinutes(S) };
}

/* whether a row can be knitted here now: the switch on, the tutorial's first screens behind, the time of day still
   being knitted, Home showing the time being knitted (not one gone back to) */
export function canSit(S, place, { away = false } = {}) {
  if (!sitOn(S) || away) return false;
  if (S.ftue && S.ftue !== "done") return false;
  return !St.monthDone(S, place);
}

/* seconds of sitting needed for the next row: the first of a sitting comes sooner */
export const sitNeed = (S, rowsThisSitting) => {
  const row = sitMinutes(S) * 60;
  return rowsThisSitting > 0 ? row : Math.min(FIRST_ROW, row);
};
/* seconds until the next row, for the line on Home */
export const sitLeft = (S, rowsThisSitting) => Math.max(0, sitNeed(S, rowsThisSitting) - sitAcc(S));

/* `dt` seconds more of sitting. Returns true when a row is due (and takes its seconds off the count). */
export function sitTick(S, sitting, dt) {
  S.dev = S.dev || {};
  const add = Math.max(0, Math.min(TICK_MAX, Number(dt) || 0));
  S.dev.sitAcc = sitAcc(S) + add;
  const need = sitNeed(S, sitting.rows);
  if (S.dev.sitAcc < need) return false;
  S.dev.sitAcc -= need;
  sitting.rows++;
  return true;
}

/* the garment that goes on by itself when none is chosen */
export const sitNextZone = (S, place) => SIT_ORDER.find((z) => !St.garmentDone(S, place, null, z)) || null;

/* the step a row leaves: what a sung step keeps, with nothing heard */
export const sitGrade = () => ({ counted: true, tuft: false, folds: [], voicedRatio: null, shape: null });

/* One row. Returns recordTake's answer with the zone and the step, or null when nothing could be knitted. */
export function sitRow(S, place, real = new Date()) {
  if (St.monthDone(S, place)) return null;
  let chose = null;
  if (St.needsPick(S, place)) {
    chose = sitNextZone(S, place);
    if (!chose || !St.chooseZone(S, place, chose)) return null;
  }
  const nt = St.nextTake(S, place);
  if (!nt) return null;
  const out = St.recordTake(S, nt, sitGrade(), real);
  if (!out.counted) return null;
  const list = St.stepsOf(S, place, null, nt.zone), last = list[list.length - 1];
  if (last) last.sat = true;
  const t = S.takes[S.takes.length - 1];
  if (t) t.sat = true;
  return { ...out, zone: nt.zone, step: nt.step, chose, nextZone: out.garmentDone ? sitNextZone(S, place) : nt.zone, ofSteps: STEPS };
}

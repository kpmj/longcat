/* SIX TRIALS OF MAKING A STEP A GAME (behind Dev tools; the designer, 2026-12-11, picked 「做成開關」 for all six on the board
   docs/design/longcat-drills-fun.md, which draws docs/feedback/2026-12-11-drills-fun.md). A step until now was "do
   as shown, and it ends the same whatever you did". The six add, and take nothing away: no score, no fail, nothing
   lost by an off note, no sound while singing, and neither the pitch tracker nor the matcher is touched.

     一 reveal   the end of a step is a reveal, and the celebration has three sizes
     二 prize    the garment's finish is on the note area before the singing, where it is won
     三 rise     the stars, notes, rainbow and paper follow this step: a quarter, a half, three quarters, all of it
     四 acting   the judge cannot keep a straight face through a clean run
     五 animal   a stop's own drill is its animal's round (the hot spring's snow monkey first)
     (六 duet, call and response, was built and taken out on 2026-12-12: docs/later.md, "Tried and taken out")

   Each is its own switch (state.js tryFun). Since 2026-12-12 三, 四 and 五 are on for every player (the designer); 一 and 二
   are still trials, off. What is here is the part of them that is a
   rule and not a picture: pure, so the tests can check it. */
import { HOLD_MIN } from "./steady.js";
import { FINISH } from "./finish.js";

/* 三. How far the sky round the judge has filled (0 nothing, 1 stars, 2 music, 3 rainbow, 4 paper), from the notes
   of THIS step that landed: a quarter of them, a half, three quarters, every one. It only ever rises within a step:
   a note that got away is simply not counted, nothing is taken down. A step of three notes or fewer has no room
   for four rises and gets the last one alone, when every note landed. So the top of the rise is the gold step, and
   a step of three notes has its high point as surely as one of fifty-two. Until now the same four came at 5, 10, 15
   and 25 notes in a row (ui/combo.js): 297 of the 360 steps have fewer than 25 notes, 42 fewer than five. */
export function riseTier(good, total) {
  const n = Math.max(0, Math.floor(total || 0)), g = Math.max(0, Math.min(n, Math.floor(good || 0)));
  if (!n || !g) return 0;
  if (n <= 3) return g >= n ? 4 : 0;
  let tier = 0;
  for (let k = 1; k <= 4; k++) if (g >= Math.ceil((n * k) / 4)) tier = k;
  return tier;
}

/* 一. The size of the celebration at the end of a counted step. The growth of the cat and the treats are the same
   for all three (they are the step's, never the grade's); only this differs:
     plain  a nod and one stitch
     prize  the garment's finish was won (finish.js): it drops onto the garment, stars, a slow clap
     gold   every note landed: the gold frame, paper, the 10 held up, a gold thread
   The finish is the middle size because it is the easier one to win: on the hat and the scarf a gold step always
   has it. */
export const CELEBRATIONS = ["plain", "prize", "gold"];
export const celebration = ({ gold = false, fin = false } = {}) => (gold ? "gold" : fin ? "prize" : "plain");

/* 二. Where the garment's finish is to be won in this take, or null when this take cannot win one:
     hat    on the drill's edge note (the highest, or the lowest of a drill that comes down): every note at that pitch
     scarf  on a set of three notes or more: every such set
     top    on its held notes (steady.js HOLD_MIN): all of them
   It says where finish.js finishOf will look, and nothing else: the judging is finishOf's. */
export function prizeSpot({ zone, plan } = {}) {
  const kind = FINISH[zone];
  if (!kind || !plan || plan.finale || !Array.isArray(plan.notes) || !plan.notes.length) return null;
  if (zone === "bottom") {
    const rel = plan.drill?.rel || [], falls = rel.length > 1 && rel[rel.length - 1] < rel[0];
    const ms = plan.notes.map((n) => n.midi), edge = falls ? Math.min(...ms) : Math.max(...ms);
    return { kind, zone, edge: falls ? "low" : "high", notes: ms.map((m, i) => (m === edge ? i : -1)).filter((i) => i >= 0) };
  }
  if (zone === "scarf") {
    const sets = plan.reps.map((r, k) => (r.n >= 3 ? k : -1)).filter((k) => k >= 0);
    return sets.length ? { kind, zone, sets } : null;
  }
  const notes = plan.notes.map((n, i) => (n.e - n.s >= HOLD_MIN ? i : -1)).filter((i) => i >= 0);
  return notes.length ? { kind, zone, notes } : null;
}

/* What has become of it, from the notes judged so far. verdicts[i]: "good" | "mid" | "off", or nothing for a note
   not judged yet; steady[i] (the top): steady.js steadiness().notes, true / false / null. Returns
     { state: "open", at }   still to be won; `at`: the note it sits on (the hat: the next edge note; the top: its
                             last held note; the scarf: the last note of the set that can still win it, `set`)
     { state: "won" }        and it stays won
     { state: "gone" }       this take can no longer win it: it is put away quietly, nothing is shown in its place
   When every note is judged this is finishOf's answer: "won" exactly when the take won the finish (tests). */
export function prizeNow(spot, plan, verdicts = [], steady = []) {
  if (!spot || !plan) return { state: "gone" };
  const good = (i) => verdicts[i] === "good", judged = (i) => verdicts[i] != null;
  if (spot.zone === "bottom") {
    if (spot.notes.some(good)) return { state: "won" };
    const at = spot.notes.find((i) => !judged(i));
    return at == null ? { state: "gone" } : { state: "open", at };
  }
  if (spot.zone === "scarf") {
    const idx = (k) => Array.from({ length: plan.reps[k].n }, (_, j) => plan.reps[k].i0 + j);
    if (spot.sets.some((k) => idx(k).every(good))) return { state: "won" };
    const set = spot.sets.find((k) => idx(k).every((i) => !judged(i) || good(i)) && idx(k).some((i) => !judged(i)));
    if (set == null) return { state: "gone" };
    const mine = idx(set);
    return { state: "open", set, at: mine[mine.length - 1], clean: mine.filter(good).length };
  }
  /* (a long note is asked about only once it is over: half of one says nothing of the whole) */
  if (spot.notes.some((i) => judged(i) && steady[i] === false)) return { state: "gone" };
  const at = spot.notes[spot.notes.length - 1];
  if (!spot.notes.every(judged)) return { state: "open", at };
  return spot.notes.some((i) => steady[i] === true) ? { state: "won" } : { state: "gone" };
}
/* the words for it on the drill's card */
export function prizeWords(spot) {
  if (!spot) return "";
  if (spot.zone === "bottom") return `To win the hat’s pompom, land the ${spot.edge === "low" ? "lowest" : "highest"} note.`;
  if (spot.zone === "scarf") return "To win the scarf’s tassel, hop one whole round clean.";
  return spot.notes.length > 1 ? "To win the top’s bobble, hold every long note still." : "To win the top’s bobble, hold the long note still.";
}

/* 四. The judge through a clean run. The faces are ones the game already has (the first garment teaches them;
   until now one of them showed at the end of a gold take and nowhere else). `run`: notes on the note in a row within
   this step (a close note keeps the run without adding; an off note ends it and the judge pulls itself together).
   The run is measured against the step, like the rise: a fifth of it an ear, two fifths a tilt of the head, then
   the eyes close, then it nods along; and the whole step clean breaks it, on the last note. */
export const ACT_FACES = ["pleased", "ear-flick", "head-tilt", "slow-blink", "nod", "applause"];
export function actStage(run, total) {
  const n = Math.max(1, Math.floor(total || 1)), r = Math.max(0, Math.floor(run || 0));
  if (!r) return -1;
  if (r >= n) return ACT_FACES.length - 1;
  return Math.min(ACT_FACES.length - 2, Math.floor((5 * r) / n));
}
/* from this stage on it sways with the beat */
export const ACT_SWAY = 2;

/* 五. Whose round a step is: the stop's animal, at the steps whose drill is the stop's own (content.js: every
   garment's twelfth step is, and for seventeen of the thirty garments the fourth and eighth too). The animal sits
   by the judge for the take and answers once the singing is over, with its own call, never while the microphone is
   being read. Only the hot spring's snow monkey so far: one stop first (the board). `tap`: its sound, the one it
   makes when pressed at Home (audio/ambient.js tapSound), until it has a call made for this. */
export const TURN_ANIMALS = {
  onsen: { id: "monkey", name: "snow monkey", tap: "onsen-monkey", picture: ["onsen", "monkey"] },
};
export const animalTurn = ({ place, plan } = {}) => (plan && !plan.finale && plan.drill && plan.drill.place === place && TURN_ANIMALS[place]) || null;

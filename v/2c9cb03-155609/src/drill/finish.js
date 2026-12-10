/* A GARMENT'S OWN FINISH (a trial behind Dev tools; the designer, 2026-12-10, picked 丙 of docs/feedback/2026-12-10-gameplay.md:
   「唱得好，要留在衣服上」). Until now singing well left nothing on the knitting: a gold step was a word on the result
   and a tick on Home. With the trial on, a gold step is a gold thread along its piece of the row, and each garment
   has one small thing of its own that a take can win, from what the take already measures:

     scarf (agility): one whole set hopped clean, every note of it on the note  -> a tassel under that step
     top (breath):    every held note held still (steady.js: the result's "You held every note steady.") -> a bobble
     hat (range):     the note at the edge of the drill landed: its highest, or its lowest when the drill comes
                      down                                                       -> a pompom

   It is only ever something more. A step without it is a good plain step: nothing is drawn in its place, nothing
   is counted out of anything, and an off note still leaves no mark (the designer's pick, 2026-11-28). The grade is not
   changed by any of this and neither is what a take earns. Pure, so the tests can check it. */
export const FINISH = { scarf: "tassel", top: "bobble", bottom: "pompom" };
export const finishName = (zone) => FINISH[zone] || null;

/* zone: the garment; plan: drills.js planTake; grade: grade.js (notes with a verdict each); steady: steady.js
   steadiness() of the take, or null. True when this take won the garment's finish. */
export function finishOf({ zone, plan, grade, steady = null }) {
  if (!plan || plan.finale || !grade || !grade.counted || !Array.isArray(grade.notes) || !FINISH[zone]) return false;
  const good = (i) => grade.notes[i] && grade.notes[i].verdict === "good";
  if (zone === "scarf") return plan.reps.some((r) => r.n >= 3 && Array.from({ length: r.n }, (_, j) => r.i0 + j).every(good));
  if (zone === "top") return !!steady && steady.of >= 1 && steady.steady === steady.of;
  const rel = plan.drill?.rel || [], falls = rel.length > 1 && rel[rel.length - 1] < rel[0];
  const ms = plan.notes.map((n) => n.midi), edge = falls ? Math.min(...ms) : Math.max(...ms);
  return plan.notes.some((n, i) => n.midi === edge && good(i));
}

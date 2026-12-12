/* Drill planning: which notes a take asks for, in which key, at which speed, how many times.
   Key (decision 1, 2026-11-12): the player sings their lowest and highest note once; every drill's root is
   placed inside that range. Each garment has a ladder of drills for each time of day (content.js LADDERS); the
   step says how many sets a take has (STEP_RULE below). */
import { drillAt, sylFor, MOUTH, finaleMelody, stageOf } from "../content.js";
import { slsDrill, slsSets, slsSyl, fastWindow, GROW_MAX } from "./sls.js";

export const DEFAULT_RANGE = { low: 48, high: 67 }; // C3–G4: used until the range finder has run
const EDGE = 2; // keep this many semitones away from the edges the singer reached
export const BEAT_AIM = 0.66; // seconds: notes up to about a second apart get one beat each, longer ones get beats in between

/* Air between notes (the designer, 2026-11-25: "the cat-head indicator still feels too rush in between notes ... a bigger gap
   between notes so the user doesn't have to sing the next note right away. just like how vocalista space the
   notes"). Until then a note at golden hour and at night filled its whole place and the next began 0.08 s later; a
   morning note left a fifth of its place free. Now every note leaves the end of its place empty: the
   bar ends, the cat's head crosses the gap, and the next bar begins. A drill's `dur` is the whole place of a note,
   the gap included. In Vocalista's recording a note is a short piano tone on its beat and the pill on the screen
   marks where it starts; nothing there has to be held to the next one.
   The first numbers (35 % of the place, 0.2 to 0.6 s) were the agent's; the designer played them the same day: "gap between
   notes are way too long". Now about half: 18 %, 0.12 to 0.25 s. On the recording's screen a pill covers about
   86 % of the way to the next one, which is near this; still the agent's numbers, to be played.
   the designer, 2026-11-27, after playing those: "i feel like the notes are still too close to each other. when i sing the
   drill i feel rushed". A step back towards the first numbers, not all the way: 25 %, 0.16 to 0.32 s. Part of the
   rush was the picture and not the gap: the sung line was drawn late by the microphone's delay, so it ran about a
   tenth of a second past the end of each note into the gap (ui/lane-body.js, fixed the same day). A drill's `dur`
   is still a note's whole place, so the takes are as long as they were. */
export const GAP_SHARE = 0.25, GAP_MIN = 0.16, GAP_MAX = 0.32;

/* How long after its beat a note reaches the cat's head while the take is sung (the designer, 2026-11-27, after the sung
   line had been moved back to the note's start: "I still think the cat head is too ahead than note. maybe let's
   slow like 0.5 seconds of the cat head. e.g. the cat head is right on beat but it feels rushed so just slow the
   cat head arrival by 0.5 second"). The beat, the count, the chords and Go are where they were; the notes in the
   lane come this much later, and the grade follows the lane (take.js createTake). 0.5 s was the designer's guess ("maybe",
   "like") and went live; the designer played it the same day: half a second "feels not quite right", could it be 0.2 (in
   Chinese). So 0.2 s. Dev tools → Head delay tries other numbers on the phone. The picture is that much behind the
   metronome: a note meets the head a fifth of a second after its tick. */
export const HEAD_DELAY = 0.2;
export const gapOf = (slot) => Math.min(GAP_MAX, Math.max(GAP_MIN, slot * GAP_SHARE));

/* Where in the singer's range a time of day puts a drill sung once: morning in the middle, the others a little
   under it. Which drills a time of day has is in content.js LADDERS. */
export const FLAVOURS = {
  morning: { centred: true },
  golden: { centred: false },
  night: { centred: false },
};

/* THE RULE OF THE STEPS (the designer, 2026-11-25, in the evening: "i don't like using the time in the day to seperate the
   length. let's change it back to what we had but slightly different ... step 1-4 ranges from 8-10 seconds, step
   5-8 ranges from 24-30 seconds(3 sets), step 9-12 ranges from 40-50 seconds(5sets)"). A drill is a shape and the
   time each note gets; how often it is sung is the step's:
     steps 1 to 4    once: a take of 8 to 10 seconds
     steps 5 to 8    three sets: 24 to 30 seconds
     steps 9 to 12   five sets: 40 to 50 seconds
   A take is counted as the player meets it: the demo, the count and the singing (`takeSeconds`), not the card or
   the result. What a drill is for belongs to the garment (content.js LADDERS: the scarf agility, the top breath,
   the hat range), and the time of day changes nothing about the length: it only says which twelve drills the
   garment has (nine ladders, since later the same evening). For some hours of the same day the time of day
   decided the length (morning once, golden hour three rounds, night a minute); the designer played it and took it back.
   A ladder only has to choose `dur` so that its takes land in the band of their step (tests/engine.test.mjs
   checks the built-in ones). */
export const STEP_RULE = [
  { to: 4, rounds: 1, take: [8, 10] },
  { to: 8, rounds: 3, take: [24, 30] },
  { to: 12, rounds: 5, take: [40, 50] },
];
/* 4-Act Place Progression for sets per step:
   Stage 1 (Onsen, Jungle): 1 set for steps 1-6, 2 sets for steps 7-12
   Stage 2 (Campsite, Bus, Library): 1 set for steps 1-4, 3 sets for steps 5-12
   Stage 3 (Beach, Rooftop, Night Market): 2 sets for steps 1-3, 3 sets for steps 4-8, 4 sets for steps 9-12
   Stage 4 (Snowy Cable Car, Train Station): 2 sets for steps 1-3, 4 sets for steps 4-12 */
export function ruleOf(step, place = null) {
  const s = Math.max(1, step || 1);
  if (!place) return STEP_RULE.find((r) => s <= r.to) || STEP_RULE[STEP_RULE.length - 1];
  const st = stageOf(place);
  if (st === 1) return s <= 6 ? { to: 6, rounds: 1 } : { to: 12, rounds: 2 };
  if (st === 2) return s <= 4 ? { to: 4, rounds: 1 } : { to: 12, rounds: 3 };
  if (st === 3) return s <= 3 ? { to: 3, rounds: 2 } : s <= 8 ? { to: 8, rounds: 3 } : { to: 12, rounds: 4 };
  return s <= 3 ? { to: 3, rounds: 2 } : { to: 12, rounds: 4 };
}
const DEMO_TAIL = 0.45; // as in take.js: the demo ends on the first beat this long after its last note

/* The drill of a step: each garment (scarf, top, hat) progresses across the 10 places (content.js). */
export function drillForStep(step, zone = "scarf", time = "golden", place = null) {
  return drillAt(zone, time, step, place);
}


/* The part of the range a phrase may use: EDGE semitones inside what the singer reached. */
function bounds(range) {
  const r = range && Number.isFinite(range.low) && Number.isFinite(range.high) && range.high > range.low ? range : DEFAULT_RANGE;
  return { lo: r.low + EDGE, hi: r.high - EDGE, centre: (r.low + r.high) / 2 };
}

/* Where the drill's root sits for this singer. Standard: the phrase starts a little under the middle of the
   range and climbs through it. Centred (morning): the phrase's own middle sits on the range's middle. */
export function rootFor(range, span, { centred = false, nudge = 0 } = {}) {
  const { lo, hi, centre } = bounds(range);
  let root = centred ? centre - span / 2 : centre - 4;
  if (hi - lo >= span) root = Math.max(lo, Math.min(hi - span, root));
  else root = centre - span / 2; // narrow range: centre the phrase and accept the edges
  return Math.max(36, Math.min(76, Math.round(root) + nudge));
}

/* Rounds. the designer, 2026-11-14, of the first climbing drill: "for do re mi fa so fa mi re do ... the next one will be
   starting from re ... climb to the note that is the limit for the user and go back down". Until 2026-11-25 a
   drill said itself whether it climbed (`climb: { by, most, back }`, steps 10 to 12 of every ladder); now the step
   says it (STEP_RULE) and `roundsFor` places the rounds. */
/* Between rounds, as Vocalista does it (the designer, 2026-11-24: "it plays the whole chord for the next set and it's on
   beat so the player doesn't get confused when to start ... Please follow exactly how it's implemented"). Measured
   from the sound of the designer's recording, round after round the same: the last note has its beat; on the next beat the
   chord of the round just sung, for one beat; on the beat after that the chord of the round to come, which rings
   for two beats; and the round starts on the beat after those. Three beats of rest, nothing off the beat, no voice.
   Its chords are close triads about an octave above the sung notes: the home chord with its fifth underneath
   (F♯3 B3 D♯4 F♯4 after a round in B), the next one from its root (C4 E4 G4 before a round in C).
   Before this the game sang the next first note alone: first wherever it fitted in the rest, then on a beat with
   1.4 s to react (the same day).

   the designer, 2026-11-25, after hearing it: the chords made in the page sound odd. Until chord recordings made in Logic
   Pro replace them, the rest keeps its three beats and its two places, but what sounds is the cue from before: the
   cat sings the next round's first note, on the beat where the next chord belongs (`cue.midi`, `cue.sung`). The
   home chord's place is silent. The chords stay in the plan (`cue.midis`, `rep.chord`) for those recordings.

   The same day, of the timing: the cue still came in unnaturally; it should be as if one note were left out, then
   a beat to think, then sing (in Chinese), and the timing was to be taken from the recording. What the recording
   has and the game did not: there a note is a beat, so the cue and the next round both fall where a note would
   have. Most of our climbing drills give a note two beats, and after a rest of three the cue and the round fell
   on the light beats between. So the rest is now a whole number of notes (`restBeats`, three beats or more): for
   a note of two beats it is one note left out, then the cue where the next note would start, a beat to think, and
   the round; for a note of one beat it is the recording's three beats as before. The cue is always two beats
   before the round.

   the designer, 2026-11-27, after playing the two piano chords: "for the cue in between sets, can you just play the chord
   one time and show GO right at the next beat instead". So a rest has ONE chord now, the chord of the round to
   come, two beats before it as before; on the next beat the screen says Go (`cue.go`), as the count before the
   take does, and the round starts on the beat after that. The chord of the round just sung, which stood on the
   first beat of the rest, is gone from the plan; the rest is as long as it was, with the metronome alone until
   the chord. `chordOf(...).home` is still here for whoever wants that chord back.

   the designer, later the same day, after playing the one chord: "when the cue happens, can you play the current chord then
   the updated chord to indicated the next starting point just like vocalista? tow chords should be played fairly
   quickly like within one beat so the next beat shows go". So the beat two beats before the round has BOTH chords
   again, half a beat each: on the beat the chord of the round just sung (with its fifth underneath, as in the
   recording), on its half the chord of the round to come, which rings on under Go; Go on the next beat; the round
   on the beat after. In the recording each chord has a beat of its own; here they share one, at the designer's word. */
export const CHORD_SPLIT = 1; // beats: one full beat per chord so every cue lands squarely on the metronome beat
export const REST_BEATS = 3; // the rest is this long at least; it fills the bar (see planTake)
export const BAR = 4; // beats: a round and its rest are whole bars
export const CUE_BEATS = 3; // home chord at -3 beats, next starting chord/note at -2 beats, Go at -1 beat
const CUE_LONG = 0.8; // the sung cue lasts most of a beat, and this long at the most
const CHORD_LOW = 55, CHORD_HIGH = 66; // round one's chord has its root between G3 and F♯4, where a phone's speaker carries it
/* How many octaves the chords of a take sit above (or below) what is sung: decided once, from round one, so the
   chords climb with the rounds and never drop an octave between two of them. */
export function chordLift(rootMidi) {
  let lift = 0;
  while (rootMidi + lift < CHORD_LOW) lift += 12;
  while (rootMidi + lift > CHORD_HIGH) lift -= 12;
  return lift;
}
/* The triad on `c`: major, or minor when the drill has a minor third and no major one. */
export function chordOf(c, rel = [0, 4, 7]) {
  const pcs = new Set(rel.map((r) => ((r % 12) + 12) % 12)), third = pcs.has(3) && !pcs.has(4) ? 3 : 4;
  return { next: [c, c + third, c + 7], home: [c - 5, c, c + third, c + 7] };
}
/* Where n rounds of a phrase sit. way "up": each round a step higher; "down": each a step lower; "wave": up, a
   step a round, as far as half the rounds go, and back the same way. A step is a whole tone where the singer has
   room for two of them above the phrase, a semitone where there is less, and nothing where there is none: then
   every round is sung in the same place, and the take is as long as the rule says all the same. With less room
   than the rounds ask for they turn round early. `reach` (the hat's drills, which are for the range): the rounds
   end at the edge of what the singer has, the top going up and the bottom coming down, instead of starting from
   the usual place. Returns the lowest note of the lowest round and every round's shift above it. */
/* `by` (the SLS trial 甲): the sets this far apart, whatever the room; `grow` (the SLS trial 丙): a hat that climbs
   may go this many semitones past where it stops now (drill/sls.js) */
export function roundsFor(range, span, base, { n = 1, way = "up", nudge = 0, reach = false, by: byAsked = 0, grow = 0 } = {}) {
  if (n <= 1) return { start: base, shifts: [0], by: 0, up: 0 };
  const { lo, hi } = bounds(range);
  const floor = Math.ceil(lo) + nudge, top = Math.floor(hi) + nudge - span + (reach && way === "up" ? grow : 0); // where the phrase's lowest note may sit
  const room = Math.max(0, top - floor);
  const want = way === "wave" ? Math.floor(n / 2) : n - 1; // a wave of five goes up two and comes down two
  /* Never repeat the same pitch on consecutive sets: step by whole tone when room allows, else at least a semitone */
  const by = byAsked || (Math.floor(room / 2) >= Math.min(want, 2) ? 2 : 1);
  const up = Math.max(1, Math.min(want, Math.floor(room / by)));
  const start = room < 1 ? base : !reach ? Math.max(floor, Math.min(base, top - up * by)) : way === "down" ? floor : top - up * by;
  const shifts = [];
  for (let k = 0, pos = 0, dir = 1; k < n; k++) {
    shifts.push(pos * by);
    if (pos + dir > up || pos + dir < 0) dir = -dir;
    pos += dir;
  }
  /* coming down, the same walk is taken from the top: 4, 2, 0, and with little room 3, 2, 1, 0, 1 */
  return { start, shifts: way === "down" ? shifts.map((v) => up * by - v) : shifts, by, up };
}
/* the semitones a phrase's lowest note may move between the edges (as roundsFor), the hat's grown top included */
export function roomFor(range, span, { nudge = 0, grow = 0 } = {}) {
  const { lo, hi } = bounds(range);
  return Math.floor(hi) + nudge - span + grow - (Math.ceil(lo) + nudge);
}
/* How the sets of a garment move. Three sets: a step higher each time, or a step lower when the phrase itself
   comes down. Five sets: up two steps and back, as the first climbing drills did. The hat's drills are for the
   range, so its sets keep going the one way, to the top of what the singer has, or down to the bottom. */
const wayOf = (zone, rel, n) => {
  const falls = rel[rel.length - 1] < rel[0];
  if (zone === "bottom") return { way: falls ? "down" : "up", reach: true };
  return { way: n >= 5 ? "wave" : falls ? "down" : "up", reach: false };
};

/* A take as the player meets it, in seconds: the demo (one round, to its closing beat), the count, the singing. */
export const takeSeconds = (P) => Math.ceil(((P.demoTotal ?? P.total) + DEMO_TAIL) / P.beat - 1e-6) * P.beat + P.countBeats * P.beat + P.total;

/* The full plan of one take: notes with start/end in seconds from the first downbeat. From step 5 on
   it has several rounds (plan.reps; plan.way says how they move: "up", "down", "wave", or "same" where the singer
   has no room), a rest between them, and a cue in each rest (plan.cues: two chords in one beat, then Go); the demo is the first
   round only (plan.demoCount notes, plan.demoTotal seconds). Every round knows its chord (rep.chord).
   `rounds` is for the tests: sing it this many times whatever the step says. */
/* The count-in: 3, 2, 1, Go, four beats on the demo's own beat, and the first note is the beat after Go (the designer,
   2026-11-24: "Let's do 3,2,1 go", and the metronome is to run on from the demo into the singing without a gap).
   It was five from 2026-11-14: Ready, 3, 2, 1 and a beat that showed nothing. Ready was the silent beat on which
   the microphone opened; the microphone now opens before the demo (take-screen.js). The empty beat was the designer's, so
   that nobody starts on a starting gun; Go stands on that beat now, still a whole beat before the note. */
export const COUNT_BEATS = 4;
/* `sls`: the trials of 2026-12-12 that are on (state.js slsPlan; drill/sls.js): { semi, uphold, grow, noo, fast },
   `grow` the semitones the hat's top has grown. Without it the plan is the game's. */
export function planTake({ step, place = null, time = "golden", zone = "", range, nudge = 0, seed = "", drill: given = null, rounds = null, sls = null }) {
  const parts = String(seed || "").split(".");
  const placeId = place || (parts.length >= 2 ? parts[0] : null);
  const zoneId = zone || parts[parts.length - 1] || "scarf";
  const drill = given || slsDrill(drillForStep(step, zoneId, time, placeId), { zone: zoneId, step, on: sls, stage: stageOf(placeId) }); // `drill` is for the dev drill editor: hear a drill before it is saved
  const fl = FLAVOURS[time] || FLAVOURS.golden;
  const rel = drill.rel;
  const low = Math.min(...rel), span = Math.max(...rel) - low;
  /* rootFor places the lowest note of the phrase; a phrase that dips below its first note is lifted to fit */
  const base = rootFor(range, span, { centred: fl.centred, nudge });
  /* Warm-up vowel progression across the 12 steps of a garment: 1-4 "mm", 5-8 "oo", 9-12 "ah" */
  const syl = slsSyl(sylFor(zoneId, time, step), { zone: zoneId, step, on: sls });
  /* a note's place and the part of it that sounds: the rest of the place is the gap before the next note */
  const slot = drill.dur, every = slot;
  /* `beats`: how many places each note takes (the top's held notes: "walk up three and stay"). A note of two places
     is twice as long and still starts on a beat; its gap is a long note's (gapOf). Without it every note has one. */
  const places = Array.isArray(drill.beats) && drill.beats.length === rel.length && drill.beats.every((b) => b >= 1) ? drill.beats : rel.map(() => 1);
  const at = []; let placeSum = 0;
  for (const w of places) { at.push(placeSum); placeSum += w; }
  /* The metronome: every note starts on a beat. Notes up to about a second apart get one beat each; slower
     drills get two or more beats to a note. The count-in runs at the same beat, so the tempo never changes
     within a take. A round and the rest after it are a whole number of beats, so the beat runs through the rest. */
  const perNote = Math.max(1, Math.round(every / BEAT_AIM)), beat = every / perNote;
  const noteBeats = placeSum * perNote;
  const roundBeats = Math.ceil((noteBeats + REST_BEATS) / BAR - 1e-9) * BAR, restBeats = roundBeats - noteBeats;
  /* how many sets: from the 4-Act place progression (capped by drill.sets when a long phrase needs fewer sets) */
  const stageRounds = ruleOf(step || 1, placeId).rounds;
  const n0 = rounds || (drill.sets ? Math.min(drill.sets, stageRounds) : stageRounds);
  const grow = sls?.grow && zoneId === "bottom" ? Math.max(0, Math.min(GROW_MAX, Math.floor(sls.grow) || 0)) : 0;
  const walk = wayOf(zoneId, rel, n0);
  /* the SLS sets (sls.js slsSets): a semitone apart, one way, as many as the room allows */
  const semi = rounds ? null : slsSets(n0, { zone: zoneId, rel, on: sls, room: roomFor(range, span, { nudge, grow: walk.reach && !(rel[rel.length - 1] < rel[0]) ? grow : 0 }) });
  const n = semi ? semi.n : n0;
  const climb = roundsFor(range, span, base, { n, nudge, ...(semi ? { way: semi.way, reach: walk.reach } : wayOf(zoneId, rel, n)), by: semi ? semi.by : 0, grow });
  const root = climb.start - low;
  const notes = [], reps = [], cues = [], lift = chordLift(root);
  climb.shifts.forEach((shift, k) => {
    const first = k * roundBeats * beat;
    const i0 = notes.length;
    rel.forEach((r, j) => { const s0 = first + at[j] * every, span = places[j] * every; notes.push({ midi: root + shift + r, s: s0, e: s0 + span - gapOf(span) }); });
    const before = reps[k - 1];
    const chord = chordOf(root + shift + lift, rel);
    reps.push({ i0, n: rel.length, shift, s: first, e: notes[notes.length - 1].e, dir: !before ? "" : shift > before.shift ? "up" : shift < before.shift ? "down" : "same", chord: chord.next });
    /* the rest before this round: three beats before it the chord of the round just sung (one full beat), two beats
       before it this round's starting chord/note squarely on the beat, and Go on the beat before it (`go`). */
    if (before) {
      const at = first - CUE_BEATS * beat, next = at + CHORD_SPLIT * beat;
      cues.push(
        { t: at, dur: CHORD_SPLIT * beat * 0.95, midis: chordOf(root + before.shift + lift, rel).home, rep: k, home: true },
        { t: next, dur: (first - next) * 0.95, midis: chord.next, rep: k, go: first - beat, midi: notes[i0].midi, sung: Math.min(CUE_LONG, beat * 0.9) },
      );
    }
  });
  const total = notes[notes.length - 1].e;
  const accents = new Set(notes.map((n) => Math.round(n.s / beat)));
  const dirs = new Set(reps.slice(1).map((r) => r.dir));
  const way = reps.length < 2 ? "once" : dirs.has("same") ? "same" : dirs.size > 1 ? "wave" : [...dirs][0];
  return { step, drill, time, root, notes, total, beat, perNote, restBeats, roundBeats, countBeats: COUNT_BEATS, syl, mouth: MOUTH[syl] || "ah",
    reps, cues, accents, way, by: climb.by, demoCount: rel.length, demoTotal: reps[0].e,
    /* the SLS trials: the hat's top as it may be now (丙), and a fast scarf step's matching window (戊) */
    ...(sls && zoneId === "bottom" && Number.isFinite(sls.grow) ? { sls: { grow, ceil: Math.floor(bounds(range).hi) + nudge + grow } } : {}),
    ...(drill.fast ? { matchWindow: fastWindow(drill.dur) } : {}) };
}

/* THE CHORD UNDER THE SINGER (a trial behind Dev tools; the designer, 2026-12-10, picked 甲 of docs/feedback/2026-12-10-gameplay.md:
   「唱的時候有和弦」). Until now a take was sung over the metronome alone and the chords sounded only in the rests.
   Here each set's own chord (rep.chord, the one the rest before it already gives) is struck softly on the set's
   first beat and again on every bar while the set lasts, each strike ringing to the next one or to the end of the
   set's last note. It goes by the beat, as the metronome and the cues do, and never sounds in the count or in a
   rest: for a day in 2026-11 round one's chord rang from "1" through Go and confused the player. It is the chord,
   never the notes to sing (guide tones: the designer, 「先不動」). No strike comes with less than a beat of the set left. */
export const UNDER_TAIL = 1; // beats: a strike needs at least this much of the set after it
export function underChords(plan) {
  const out = [], bar = BAR * plan.beat;
  for (let k = 0; k < plan.reps.length; k++) {
    const rep = plan.reps[k];
    if (!Array.isArray(rep.chord) || !rep.chord.length) continue;
    for (let t = rep.s; t === rep.s || t < rep.e - UNDER_TAIL * plan.beat + 1e-6; t += bar) out.push({ t, dur: Math.max(0.2, Math.min(bar, rep.e - t)), midis: rep.chord, rep: k });
  }
  return out;
}

/* CALL AND RESPONSE (a trial behind Dev tools; the designer, 2026-12-11, picked 「做成開關」 for 六 on the board
   docs/design/longcat-drills-fun.md). Until now: the demo, the count, then the singer alone through every set, with
   two chords in each rest. Here the judge sings a set and the singer answers it, set after set: the demo is half of
   a duet instead of a wait.
   A set and its rest are a whole number of bars (`roundBeats`). In the duet every set has two such stretches: the
   call (the demo voice sings the set, at that set's own pitch) and, on the bar after it, the answer. So:
     set 1   the demo is its call, as on every take; the count is what is left of the call's last bar (two beats at
             the least), so the singer comes in on the bar after the call
     set k   its call starts on the bar after the answer to set k-1; its answer on the bar after the call
   The call gives the whole phrase at the pitch to sing, so the rest's two chords and the sung first note are not in
   the plan (`cues` is empty); `calls` says what the judge sings and when. The notes are the answers alone: the
   matcher is given nothing else, and a call ends a rest (three beats or more) before its answer starts, far outside
   the matcher's half second. Every set still hears its whole phrase (the designer: a take plays the whole demo phrase).
   It is longer: a take of n sets has n calls where it had one demo. Pure; `plan` is planTake's. */
export const DUET_COUNT_MIN = 2;
export function duetPlan(plan) {
  if (!plan || plan.finale || plan.duet || !Array.isArray(plan.reps) || !plan.reps.length || !(plan.roundBeats > 0)) return plan;
  const beat = plan.beat, P = plan.roundBeats * beat;
  const notes = [], reps = [], calls = [];
  plan.reps.forEach((rep, k) => {
    const d = k * P, mine = plan.notes.slice(rep.i0, rep.i0 + rep.n).map((n) => ({ ...n, s: n.s + d, e: n.e + d }));
    notes.push(...mine);
    reps.push({ ...rep, s: rep.s + d, e: rep.e + d });
    if (k > 0) calls.push({ rep: k, t: rep.s + d - P, e: rep.e + d - P, notes: mine.map((n) => ({ midi: n.midi, s: n.s - P, e: n.e - P })) });
  });
  const accents = new Set([...notes, ...calls.flatMap((c) => c.notes)].map((n) => Math.round(n.s / beat)));
  const demoBeats = Math.ceil(((plan.demoTotal ?? plan.total) + DEMO_TAIL) / beat - 1e-6);
  return { ...plan, notes, reps, cues: [], calls, total: notes[notes.length - 1].e, accents, countBeats: Math.max(DUET_COUNT_MIN, Math.min(COUNT_BEATS, plan.roundBeats - demoBeats)), duet: true };
}

/* Plan the celebratory closing melody for a place (1 round, comfortable mid-range, diatonic harmony chords). */
export function planFinale({ place = "onsen", time = "morning", zone = "scarf", range, nudge = 0 } = {}) {
  const m = finaleMelody(place);
  const drill = { id: m.id, name: m.title, shape: "finale", rel: m.rel, dur: m.dur };
  const plan = planTake({ step: 1, time, zone, range, nudge, drill, rounds: 1 });
  const lift = chordLift(plan.root);
  const tonic = plan.root + lift;
  /* Diatonic triads in the melody's key (I, IV, V, vi) so the piano harmony always sounds warm and in-key */
  const harmony = plan.notes.map((n, i) => {
    const deg = (((n.midi - plan.root) % 12) + 12) % 12;
    let midis = [tonic, tonic + 4, tonic + 7]; // I
    if (i === plan.notes.length - 1 || deg === 0 || deg === 4) midis = [tonic, tonic + 4, tonic + 7]; // I
    else if (deg === 2 || deg === 7 || deg === 11) midis = [tonic - 5, tonic - 1, tonic + 2]; // V (smooth voice-leading)
    else if (deg === 5) midis = [tonic - 7, tonic - 3, tonic]; // IV
    else if (deg === 9) midis = [tonic - 3, tonic, tonic + 4]; // vi
    return { i, midis };
  });
  return { ...plan, finale: true, finaleMeta: m, harmony };
}

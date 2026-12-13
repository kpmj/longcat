/* Little tunes: what a hum is taken for. A TRIAL (2026-12-13, docs/design/longcat-hum-game.md): the designer asked for the
   singing made a game in the spirit of the humming in a 2026 remake of an ocarina game (hum a tune you know, the game
   takes its best guess and then plays the tune itself, no score), joined to short encounters. Nothing here is in a
   player's game: Dev tools -> "Hum game (demo)" is the only way in.

   A tune is a SHAPE, not notes: going up, coming down, one long note. Any key, any speed, any syllable; how far the
   voice moves does not matter past a small step. The game then sings the tune back on its own notes, in the key the
   singer hummed in (answerFor). Three shapes only, as unlike each other as they can be: the remake's own trouble,
   by its reviews, was two tunes made of the same notes in another order being taken for one another.

   Pure: no DOM, no sound. Every number is a DRAFT, unsung on a phone. */

export const TUNES = {
  rise: { id: "rise", name: "Rise", does: "warms, lifts, wakes", how: "Hum going up.", glyph: [0, 4, 7] },
  settle: { id: "settle", name: "Settle", does: "calms, cools, slows", how: "Hum coming down.", glyph: [7, 4, 0] },
  stay: { id: "stay", name: "Stay", does: "keeps company", how: "Hum one long note.", glyph: [0, 0, 0] },
};
export const TUNE_IDS = Object.keys(TUNES);

export const MIN_HUM = 0.35; // seconds of voice before a hum is a hum (grade.js COUNT_SECONDS: the game's own floor)
export const MOVE_MIN = 1.5; // semitones from the start to the end for "up" or "down": a small step is enough
export const STAY_MIN = 0.8; // seconds a level hum lasts to be the long note
export const STAY_SPAN = 3; // semitones a long note may wander (a drifting voice, a wide vibrato)
export const FRAME_GAP = 0.12; // a gap between two voiced frames longer than this is not sung time
const TRIM_IN = 0.07, TRIM_OUT = 0.05; // the scoop into a hum and the drop out of it are not its shape

const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))]; };

/* The voiced frames of a hum, cleaned: a frame an octave away from where the voice just was is the tracker's slip
   (octave.js says the same of YIN) and is folded back; then a median of five takes out single wild frames. */
export function cleanHum(frames) {
  const v = frames.filter((f) => f && f.midi != null && Number.isFinite(f.midi));
  const out = [];
  for (const f of v) {
    let m = f.midi;
    if (out.length >= 3) {
      const ref = median(out.slice(-5).map((x) => x.midi));
      if (Math.abs(m - ref) > 7) {
        const folded = [m - 24, m - 12, m + 12, m + 24].reduce((b, x) => (Math.abs(x - ref) < Math.abs(b - ref) ? x : b), m);
        if (Math.abs(folded - ref) <= 4) m = folded;
      }
    }
    out.push({ t: f.t, midi: m });
  }
  return out.map((f, i) => ({ t: f.t, midi: median(out.slice(Math.max(0, i - 2), i + 3).map((x) => x.midi)) }));
}

/* seconds of voice in a run of frames */
export function sungSeconds(frames) {
  let s = 0, prev = null;
  for (const f of frames) {
    if (f && f.midi != null) { if (prev != null) s += Math.min(FRAME_GAP, Math.max(0, f.t - prev)); prev = f.t; } else prev = null;
  }
  return s;
}

/* What a hum is. frames: [{ t, midi | null }] in order. Returns
     { tune: "rise" | "settle" | "stay" | null, why, start, end, lo, hi, dur, root }
   `why` when no tune: "short" (not enough voice), "brief" (level, but not long enough to be the long note), "wavy" (it went
   up and came back, or wandered). No answer is ever wrong here; the screen only asks again. */
export function readTune(frames) {
  const dur = sungSeconds(frames);
  if (dur < MIN_HUM) return { tune: null, why: "short", dur };
  let v = cleanHum(frames);
  const t0 = v[0].t, t1 = v[v.length - 1].t;
  const inner = v.filter((f) => f.t >= t0 + TRIM_IN && f.t <= t1 - TRIM_OUT);
  if (inner.length >= 6) v = inner;
  const n = v.length, k = Math.max(1, Math.round(n * 0.2)); // its first and last fifth: where it began and where it ended
  const all = v.map((f) => f.midi);
  const start = median(all.slice(0, k)), end = median(all.slice(n - k)), lo = pct(all, 0.1), hi = pct(all, 0.9);
  const net = end - start, span = hi - lo;
  const shape = { start, end, lo, hi, dur };
  if (net >= MOVE_MIN) return { tune: "rise", root: Math.round(start), ...shape };
  if (net <= -MOVE_MIN) return { tune: "settle", root: Math.round(end), ...shape };
  if (span > STAY_SPAN) return { tune: null, why: "wavy", ...shape };
  if (dur < STAY_MIN) return { tune: null, why: "brief", ...shape };
  return { tune: "stay", root: Math.round(median(all)), ...shape };
}

/* The game's own singing of a tune, in the singer's key: the notes one voice sings and the voices that join it.
   root: the hum's low note (readTune). The whole answer moves by octaves until every note has a recorded voice
   (recorded.js REC_LOW..REC_HIGH) and a piano note (40..84), nearest to where the singer was.
     voices: [{ midi, at, dur, syl }]   at: seconds from the answer's start
     chord:  { midis, at, dur }         the piano under the last note */
export const ANSWER_LOW = 43, ANSWER_HIGH = 65; // the root's room: its fifth above stays inside the recorded voice
export function answerFor(tune, root) {
  let r = Math.round(Number.isFinite(root) ? root : 55);
  while (r < ANSWER_LOW) r += 12;
  while (r > ANSWER_HIGH) r -= 12;
  const chordRoot = r < 52 ? r + 12 : r; // the piano's triad sits where a phone's speaker carries it
  const chord = (at, dur) => ({ midis: [chordRoot - 5, chordRoot, chordRoot + 4], at, dur });
  if (tune === "rise") {
    return { root: r, voices: [{ midi: r, at: 0, dur: 0.3, syl: "oo" }, { midi: r + 4, at: 0.32, dur: 0.3, syl: "oo" }, { midi: r + 7, at: 0.64, dur: 1.0, syl: "ah" }], chord: chord(0.64, 1.3), len: 2.0 };
  }
  if (tune === "settle") {
    return { root: r, voices: [{ midi: r + 7, at: 0, dur: 0.3, syl: "oo" }, { midi: r + 4, at: 0.32, dur: 0.3, syl: "oo" }, { midi: r, at: 0.64, dur: 1.1, syl: "mm" }], chord: chord(0.64, 1.4), len: 2.1 };
  }
  /* the long note: one cat holds it, two more come in above, one after the other */
  return { root: r, voices: [{ midi: r, at: 0, dur: 2.0, syl: "mm" }, { midi: r + 4, at: 0.5, dur: 1.5, syl: "oo" }, { midi: r + 7, at: 1.0, dur: 1.0, syl: "oo" }], chord: chord(1.0, 1.2), len: 2.3 };
}

/* every note an answer could need for hums whose low note is between `lo` and `hi`, for fetching before the first
   hum (a hum further off is sung in the made voice that once, and its notes fetched for the next) */
export function answerNotes(lo = ANSWER_LOW, hi = ANSWER_HIGH) {
  const voice = new Set(), piano = new Set();
  for (let r = Math.round(lo); r <= Math.round(hi); r++) for (const id of TUNE_IDS) {
    const a = answerFor(id, r);
    a.voices.forEach((v) => voice.add(`${v.syl}:${v.midi}`));
    a.chord.midis.forEach((m) => piano.add(m));
  }
  return { voice: [...voice].map((s) => { const [syl, m] = s.split(":"); return { syl, midi: +m }; }), piano: [...piano] };
}

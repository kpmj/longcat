/* The singing screen. The phrase is hummed once while its notes stream past the playhead; four beats; then the
   player sings it unaccompanied. The pitch draws the cat: the head rides the playhead, the body trails behind as
   sung. At the end of every note the judge makes one of three faces (on the note, close, off the note) and the
   note block takes that colour quietly (no per-note sound, so speaker bleed never interferes with the next note). Every "?" is on the cat, never on the singer.
   Behind the lane, the note chart of the old drill: a line for every pitch in the phrase, named in the gutter.
   Notes that land in a row build a combo; the judge gets happier and the sky around it fills up (stars, music,
   a rainbow, confetti). An off note ends the run quietly; nothing is lost. */
import { app, show, sheet, closeSheet, esc, $, readVoice, prepareVoice, touchVoice } from "./app.js";
import { isNativeIos } from "../native.js";
import { openMic, closeMic, micReady, micGranted, micMode, micInfo } from "../audio/mic.js";
import * as St from "../state.js";
import { treatLine } from "./cats.js";
import { planTake, planFinale, underChords, duetPlan, HEAD_DELAY } from "../drill/drills.js";
import { finishOf, finishName } from "../drill/finish.js";
import { riseTier, celebration, prizeSpot, prizeNow, prizeWords, actStage, ACT_FACES, ACT_SWAY, animalTurn } from "../drill/fun.js";
import { finishMark } from "../art/print/marks.js";
import { yarnOf } from "../art/print/yarn.js";
import { PICTURES, inLight } from "../art/pictures.js";
import { createTake, stepTake, skipDemo, currentIndex, ticksIn, DEMO_LEAD, latOf, sungTime, sungIndex, cutTake } from "../drill/take.js";
import { canEnough, ENOUGH_CARD, SLS_CARD, vibratoOf, vibratoLine } from "../drill/sls.js";
import { takeMood } from "../drill/grade.js";
import { steadiness, steadyLine } from "../drill/steady.js";
import { laneCatSvg, judgeBustSvg, segmentSvg, faceIconSvg, stepPoint } from "../art/index.js";
import { burstOver, makeFx, puff, comboSky, paperBurst, lessMotion } from "../art/fx.js";
import { laneShape, laneInside, onChart, sweepSeconds, sweepView, FAR_DRAW, OUTLIER_SECONDS, lagToDraw, easeLag, LAG_GUESS } from "./lane-body.js";
import { demoNote, prepareDemo, pianoChord, preparePiano, click, tick, placeSfx, chime, audioContext, now, heardItself, wakeAudio, rebuildAudio, audioRunning, audioState, audioDelay, holdAudio, markAudioStale, audioSettled, setBoost, prepareDrill, setDrillFiles, endDrill } from "../audio/synth.js";
import { notesNear, farFromPhrase, UNDER_REACH } from "../audio/self.js";
import { keepTake } from "../drill/pitchlog.js";
import { musicQuiet, tapSound, prepareTaps } from "../audio/ambient.js";
import { demoVoice } from "../audio/demo-voices.js";
import { comboTier, nextCombo } from "./combo.js";
import { TUTORIAL_FACES, NOTE_FACE, NOTE_WORD, NOTE_GLYPH, garmentName, placeById, STEPS, ZONES, drillCard, drillKey, timeById } from "../content.js";
import { noteName } from "../audio/pitch.js";
import { tip, hideTip, tipUp } from "./tips.js";
import { micBlocked } from "./onboarding.js";
import { openMicTest } from "./settings.js";
import { buzz } from "./haptic.js";

const W = 390, PLAY_X = 118, PXS = 92, GUTTER = 40;
/* THE SWEEP (the designer, 2026-11-27, after reading how the old Vocal Gym drill drew a take: "短練習整張圖不動，一條直線從左
   掃到右；長的才捲動，直線停在左邊 35% 再結合貓頭"). The chart stands still and the cat's head travels across it
   on the playhead line: a drill that fits in the window is drawn whole; a longer one shows a window of about
   seven and a half notes, and once the head is 35 % of the way in, the notes move under it instead. As in Vocal
   Gym (static/app.js viewWindow): the window is 7.5 times the usual gap between two notes' starts, 3 to 16
   seconds. Until then the head stood at PLAY_X and the notes scrolled past at PXS; Dev tools → Note area brings
   that back (`S.dev.view`). */
const SWEEP_LEFT = GUTTER + 20, SWEEP_RIGHT = W - 14;
/* where the notes' clock is on the screen this frame: x of time τ is origin + τ · pxs; the head is at headX */
function viewAt(P, tp) {
  if (!R.sweep) return { origin: PLAY_X - tp * R.pxs, headX: PLAY_X };
  return sweepView({ total: P.total, seconds: R.sweepSec, tp, left: SWEEP_LEFT, pxs: R.pxs });
}
/* The lane's height, in its own units (it is always W wide): set for each take from the room the screen has, so
   the notes get the page and the judge a strip (the designer, 2026-11-14). 300 is the least, as it was when it was fixed. */
let H = 300, MID_Y = 150;
const HOP = 0.16; // the demo head leaves for the next note this long before it arrives, and lands on time
/* The head moves like a soft spring: it starts gently and settles without overshooting (time based, so
   phones keep up). Within a note it follows the voice quickly; landing on another note it takes a little
   longer (the designer, 2026-11-14: "it feels a bit rushed ... add a very slight delay when landing on the next note"). */
const FOLLOW = 0.032; // seconds: responsive, silky tracking within a note without twitching
const LAND = 0.068; // seconds: crisp, fluid glide between notes with visible trajectory
let R = null;
let keepMicNext = false; // keep mic & audio context warm across chained Next-step / Flow-run takes
let flowTimer = 0;
let quickCueTimer = 0;
/* the grow beat after a take (growBeat below): its timers, and what leaving the screen in the middle of it must undo */
let growTimers = [];
let growPending = false;
function cancelGrow(release = false) {
  growTimers.forEach(clearTimeout); growTimers = [];
  document.querySelectorAll(".grow-piece").forEach((el) => el.remove());
  const was = growPending;
  growPending = false;
  /* left in the middle: the take is recorded already; only the sound is put back as a finished take leaves it */
  if (was && release) { setBoost(1); holdAudio(false); markAudioStale(); endDrill(); }
}
/* One level for the whole take. the designer, 2026-11-24: first "When player starts singing the sound becomes too quiet so
   players can't hear the notes and the tempo", then, with the beat and the cues booked louder under the
   microphone, "The total volume of the singing part is still too low. Please make it the same as the demo", and
   "keep the 節拍器 going even in between the demo and the singing. Cutting out the tempo cue throws the player off".
   A phone changes how it plays the moment a page opens the microphone, and its sound stops for an instant while it
   does. So the microphone is now opened before the demo and stays open to the end of the take: the demo, the count
   and the singing are played the same way, and the metronome runs through all three on one beat. How loud that is
   depends on how the microphone was asked for (audio/mic.js MIC_MODES); everything the take plays is lifted by
   MIC_BOOST for that mode. DRAFT numbers, not heard on a phone by the agent. */
const MIC_BOOST = { speaker: 1.3, plain: 2.2 };

const clock = () => (audioContext() ? now() : performance.now() / 1000);
const wall = () => performance.now() / 1000;

const CHART_PAD = 3; // semitones of faint lines above and below the phrase's notes
const BLOCK_H = 32; // a note's block: 24 until the designer, 2026-11-28: "The notes icon in drill looks too small. The vowel hint is even outside of the note icon"
// (the sweep's window is shorter too, lane-body.js SWEEP_NOTES, so a quick note's block is wider)
function geometry(plan) {
  const ms = plan.notes.map((n) => n.midi);
  const lo = Math.min(...ms), hi = Math.max(...ms);
  /* A taller lane gives wide drills (an octave, a climb) more room per semitone. The cap stays near what it was:
     the head follows the real voice, and more pixels per semitone would make every waver look bigger (the designer asked
     for a calmer head, 2026-11-14). */
  const step = Math.max(9, Math.min(20, (H - 130) / Math.max(4, hi - lo)));
  /* lo, hi: what the chart shows, the phrase's notes and three semitones either side (laneGrid) */
  return { mid: (lo + hi) / 2, step, lo: lo - CHART_PAD, hi: hi + CHART_PAD };
}
const yRaw = (m) => MID_Y - (m - R.geo.mid) * R.geo.step;
const yOf = (m) => Math.max(26, Math.min(H - 26, yRaw(m)));

/* The old drill's note chart: a line for every pitch the phrase uses, padded three semitones either side with
   faint semitone lines, so the singer sees which note is which and how far apart they are. */
function laneGrid(plan, zone = "", voiceRec = null) {
  const targets = new Set(plan.notes.map((n) => n.midi));
  const lo = Math.min(...targets) - CHART_PAD, hi = Math.max(...targets) + CHART_PAD;
  let lines = "", labels = "", extra = "";
  for (let m = lo; m <= hi; m++) {
    const y = yRaw(m);
    if (y < 12 || y > H - 12) continue;
    if (targets.has(m)) {
      lines += `<line class="gl-line" id="gll-${m}" x1="${GUTTER}" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
      labels += `<text class="gl-label" id="gl-${m}" x="${GUTTER - 6}" y="${(y + 4).toFixed(1)}">${noteName(m)}</text>`;
    } else {
      lines += `<line class="gl-faint" x1="${GUTTER}" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
    }
  }
  /* Hat (Range mode): draw personal high/low record flags right on the pitch chart when in view */
  if (zone === "bottom" && voiceRec) {
    const markRec = (midi, label, cls) => {
      if (midi == null || midi < lo || midi > hi) return;
      const y = yRaw(midi);
      if (y < 18 || y > H - 18) return;
      extra += `<g class="rec-line ${cls}"><line x1="${GUTTER}" x2="${W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/><text x="${W - 8}" y="${(y - 4).toFixed(1)}" text-anchor="end">🚩 ${label} ${noteName(midi)}</text></g>`;
    };
    markRec(voiceRec.bestHigh, "Your high", "hi");
    markRec(voiceRec.bestLow, "Your low", "lo");
  }
  return { lines: lines + extra, gutter: `<rect class="gl-gutter" width="${GUTTER}" height="${H}"/>${labels}` };
}

/* Shared quadratic Bezier hop-arc for Agility (scarf) gaps: both the SVG dotted line (.nb-hop) and the cat head's
   jump trajectory evaluate this exact curve, with gentle height scaled to gap width so fast hops never spike. */
function agilityArc(plan, i) {
  const { x, w, y, sameRound } = noteSpan(plan, i, "scarf");
  if (!sameRound) return null;
  const nxt = noteSpan(plan, i + 1, "scarf");
  const x1 = x + w, x2 = nxt.x, dx = x2 - x1;
  if (dx <= 2) return null;
  const mx = (x1 + x2) / 2;
  const lift = Math.min(20, Math.max(10, dx * 0.48));
  const cy = Math.max(22, Math.min(y, nxt.y) - lift);
  return { x1, y0: y, mx, cy, x2, y1: nxt.y, dx, lift, t0: x1 / R.pxs, t1: plan.notes[i + 1].s };
}
const arcY = (a, u) => { const m = 1 - u; return m * m * a.y0 + 2 * m * u * a.cy + u * u * a.y1; };
function agilityGapAt(plan, tp) {
  const N = plan.notes;
  for (let i = 0; i < N.length - 1; i++) {
    if (tp < N[i].s) break;
    if (tp <= N[i + 1].s) {
      const a = agilityArc(plan, i);
      if (a && tp >= a.t0 && tp <= a.t1) {
        const u = Math.max(0, Math.min(1, (tp - a.t0) / Math.max(0.01, a.t1 - a.t0)));
        return { arc: a, i, u, y: arcY(a, u) };
      }
      return null;
    }
  }
  return null;
}

/* Shared S-curve legato slide for Sustain (top) connections: both the SVG ribbon (.nb-slur) and the cat head's
   portamento glide evaluate this exact curve, so the head slides smoothly up or down along the connecting line. */
function sustainSlide(plan, i) {
  const { x, w, y, sameRound } = noteSpan(plan, i, "top");
  if (!sameRound) return null;
  const nxt = noteSpan(plan, i + 1, "top");
  const x1 = x + w, x2 = nxt.x;
  if (x2 <= x1 + 2) return null;
  return { x1, y0: y, mx: (x1 + x2) / 2, x2, y1: nxt.y, t0: x1 / R.pxs, t1: plan.notes[i + 1].s };
}
const slideY = (s, u) => { const k = u * u * (3 - 2 * u); return s.y0 + (s.y1 - s.y0) * k; };
function sustainSlideAt(plan, tp) {
  const N = plan.notes;
  for (let i = 0; i < N.length - 1; i++) {
    if (tp < N[i].s) break;
    if (tp <= N[i + 1].s) {
      const s = sustainSlide(plan, i);
      if (s && tp >= s.t0 && tp <= s.t1) {
        const u = Math.max(0, Math.min(1, (tp - s.t0) / Math.max(0.01, s.t1 - s.t0)));
        return { slide: s, i, u, y: slideY(s, u) };
      }
      return null;
    }
  }
  return null;
}

/* Where the head is while the phrase is demonstrated (and while the singer is silent): sitting on the current
   note, hopping to the next one just before it arrives so it lands as the note reaches the line. */
function guideY(t) {
  if (R && R.ctx && R.ctx.zone === "scarf") {
    const gap = agilityGapAt(R.plan, t);
    if (gap) return gap.y;
  }
  if (R && R.ctx && R.ctx.zone === "top") {
    const sl = sustainSlideAt(R.plan, t);
    if (sl) return sl.y;
  }
  const N = R.plan.notes;
  const k = N.findIndex((n) => t < n.s);
  if (k === -1) return yOf(N[N.length - 1].midi);
  if (k === 0) return yOf(N[0].midi);
  const y0 = yOf(N[k - 1].midi), y1 = yOf(N[k].midi);
  const a = (t - (N[k].s - HOP)) / HOP;
  if (a <= 0) return y0;
  const u = a * a * (3 - 2 * a);
  if (R && R.ctx && R.ctx.zone === "top") return y0 + (y1 - y0) * u;
  return y0 + (y1 - y0) * u - Math.sin(Math.PI * a) * (y0 === y1 ? 6 : 10);
}

function noteSpan(plan, i, zone = "") {
  const n = plan.notes[i], next = plan.notes[i + 1];
  const sameRound = !!(next && next.s - n.e < plan.beat * 1.5);
  const x = n.s * R.pxs;
  let w;
  if (zone === "top") {
    /* Sustain / Breath: generously long sustained bar (~88% of slot) with a sleek S-curve ribbon into the next note */
    if (sameRound) {
      const slotPx = (next.s - n.s) * R.pxs;
      const rampPx = Math.min(14, Math.max(10, slotPx * 0.12));
      w = Math.max(24, slotPx - rampPx);
    } else {
      w = Math.max(36, (n.e - n.s + 0.36) * R.pxs);
    }
  } else if (zone === "scarf") {
    /* Agility: crisp detached stepping-stone blocks with clear breathing gaps for the dotted hop arc */
    const rawW = (n.e - n.s) * R.pxs - 8;
    const maxW = sameRound ? Math.max(14, (next.s - n.s) * R.pxs - 12) : rawW;
    w = Math.min(maxW, Math.max(18, rawW));
  } else {
    w = Math.max(14, (n.e - n.s) * R.pxs - 3);
  }
  return { x, w, y: yOf(n.midi), sameRound };
}

function laneNotes(plan, zone = "") {
  const rx = zone === "scarf" ? 10 : BLOCK_H / 2;
  let links = "";
  const bars = plan.notes.map((n, i) => {
    const { x, w, y, sameRound } = noteSpan(plan, i, zone);
    if (sameRound) {
      if (zone === "top") {
        /* Legato bridge ribbon connecting consecutive sustained notes seamlessly along the slide curve */
        const s = sustainSlide(plan, i);
        if (s) {
          const cx1 = s.x1 - 6, cx2 = s.x2 + 6;
          links += `<path class="nb-slur" d="M${cx1.toFixed(1)} ${s.y0.toFixed(1)}C${s.mx.toFixed(1)} ${s.y0.toFixed(1)} ${s.mx.toFixed(1)} ${s.y1.toFixed(1)} ${cx2.toFixed(1)} ${s.y1.toFixed(1)}"/>`;
        }
      } else if (zone === "scarf") {
        /* Dotted bouncy hop-arc arching smoothly from stone center-right to next stone center-left */
        const a = agilityArc(plan, i);
        if (a) links += `<path class="nb-hop" data-i="${i}" d="M${a.x1.toFixed(1)} ${a.y0.toFixed(1)}Q${a.mx.toFixed(1)} ${a.cy.toFixed(1)} ${a.x2.toFixed(1)} ${a.y1.toFixed(1)}"/>`;
      }
    }
    return `<g class="nb" id="nb-${i}" data-w="${w.toFixed(1)}"><rect class="nb-base" x="${x.toFixed(1)}" y="${(y - BLOCK_H / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${BLOCK_H}" rx="${rx}"/><rect class="nb-fill" id="nbf-${i}" x="${x.toFixed(1)}" y="${(y - BLOCK_H / 2).toFixed(1)}" width="0" height="${BLOCK_H}" rx="${rx}"/></g>`;
  }).join("");
  return links + bars;
}
/* the sound written on each note, in a layer of its own above the sung line, so the line never covers it */
const laneLabels = (plan, zone = "") => plan.notes.map((n, i) => {
  const { x, w, y } = noteSpan(plan, i, zone);
  return `<text class="nl" id="nl-${i}" x="${(x + w / 2).toFixed(1)}" y="${(y + 4.5).toFixed(1)}">${esc(plan.syl)}</text>`;
}).join("");

/* ---------- rounds (a climbing drill) ----------
   The round being sung, or the one coming: it changes as the last note of a round ends. */
/* how long after its beat a note reaches the head (drills.js HEAD_DELAY); the Dev panel can try another */
export const headDelay = (S) => (Number.isFinite(S.dev.headDelay) ? Math.min(1, Math.max(0, S.dev.headDelay)) : HEAD_DELAY);
const roundAt = (P, t) => { const k = P.reps.findIndex((r) => t < r.e); return k === -1 ? P.reps.length - 1 : k; };
/* The chart has a line for every pitch of every round, which is a crowd: only the round at hand keeps its
   note names, the others' lines go faint. */
/* Mini staircase bars for multi-round climbing drills: each bar's height mirrors its round's pitch shift */
function stairBars(reps) {
  const shifts = reps.map((r) => r.shift);
  const lo = Math.min(...shifts), hi = Math.max(...shifts), span = Math.max(1, hi - lo);
  return reps.map((r, i) => {
    const h = hi === lo ? 9 : Math.round(5 + ((r.shift - lo) / span) * 10);
    return `<i style="--h:${h}px" data-r="${i}"></i>`;
  }).join("");
}

function focusRound(k) {
  const P = R.plan;
  if (P.reps.length < 2 || k === R.round) return;
  R.round = k;
  const rep = P.reps[k], mine = new Set(P.notes.slice(rep.i0, rep.i0 + rep.n).map((n) => n.midi));
  for (const m of new Set(P.notes.map((n) => n.midi))) {
    document.getElementById(`gl-${m}`)?.classList.toggle("away", !mine.has(m));
    document.getElementById(`gll-${m}`)?.classList.toggle("away", !mine.has(m));
  }
  document.querySelectorAll("#sets i").forEach((d, i) => d.classList.toggle("now", i === k));
  /* Hat (Range mode): lift the lane's sky altitude as rounds climb higher */
  if (R.ctx.zone === "bottom") {
    const shifts = P.reps.map((r) => r.shift);
    const lo = Math.min(...shifts), hi = Math.max(...shifts);
    const alt = hi > lo ? (rep.shift - lo) / (hi - lo) : 0;
    const lw = document.getElementById("lane-wrap");
    if (lw) lw.style.setProperty("--alt", alt.toFixed(2));
  }
}
/* The rest before a round (the designer, 2026-11-27: "play the current chord then the updated chord ... within one beat so
   the next beat shows go"): two beats before the round the chord of the round just sung and, half a beat later,
   the chord of the round to come, which rings until just before it; on the beat between, the screen says Go
   (`frame`). In Vocalista's recording, and here until that day, each chord had a beat of its own; for some hours
   there was the second chord alone. Piano notes rendered by the audio engine (synth.js `pianoChord`), since 2026-11-27;
   the chords made in the page had sounded odd and for two days the cat sang the next round's first note in the
   second chord's place instead. That sung note is still here: it is what a take gives when its piano notes did not
   arrive in time, and the Dev panel can choose it, or both (`S.dev.between`). Both kinds of sound are written down
   for the self-hearing filter, so the phone's own cue is never taken for the singer.
   the designer, 2026-12-06, at the sunflower hill's hat, step 1 (a sigh down sung twice, the second set lower): the note the
   lower set starts on was hard to follow, as if the demo were not on pitch. The recorded notes are on pitch (each
   one measured with the game's own tracker: within 5 cents), but nothing in the rest sounded the note to sing. The
   chord stands on the set's lowest note, where a sigh down starts on its fifth, and it is lifted an octave or two
   to where a phone's speaker carries it (drills.js chordLift). So the sung first note is back beside the chords, on
   the next chord's beat, at the pitch the set starts on: "both" is the default now (state.js moves an old save once). */
function playCues() {
  const P = R.plan, T = R.T;
  while (R.cue < P.cues.length && T.t >= P.cues[R.cue].t - 0.1) {
    const c = P.cues[R.cue++], at = clock() + Math.max(0, c.t - T.t);
    /* The chord of the round to come is let go a quarter of a beat before the round. The pitch tracker reads a chord
       as one low note that is none of its own (for F sharp major a pitch near G2), which the self-hearing filter
       cannot know as the game's; what is left of the chord in the room must be gone when the first note is read. */
    const ring = (c.home ? c.dur : c.dur - 0.25 * P.beat) - Math.max(0, T.t - c.t);
    if (R.chords && T.t < c.t + c.dur * 0.5) R.nodes.push(pianoChord(c.midis, at, ring));
    if (R.sungCue && c.midi != null && T.t < c.t + c.sung * 0.5) R.nodes.push(demoNote(R.demoKind, at, c.midi, c.sung, P.syl));
  }
}
const roundWord = (P, k) => `round ${k + 1} of ${P.reps.length}`;
/* the rest before set k (or none, -1): the note area dimmed and "Round 2 of 3 ↑" over it; `begun`: how many sets
   have begun, by the beat (a set counts from its Go), as dots beside the garment's name */
function restView(k, begun) {
  const P = R.plan;
  if (k !== R.restAt) {
    R.restAt = k;
    document.getElementById("lane-wrap")?.classList.toggle("resting", k >= 0);
    const el = document.getElementById("set-label");
    if (el) el.textContent = k >= 0 ? `Round ${k + 1} of ${P.reps.length}${P.reps[k].dir === "up" ? " ↑" : P.reps[k].dir === "down" ? " ↓" : ""}` : "";
  }
  if (begun !== R.begun) {
    R.begun = begun;
    document.querySelectorAll("#sets i").forEach((d, i) => d.classList.toggle("on", i < begun));
  }
}
/* how the rounds of a take move, in words (drills.js: the time of day decides the rounds; plan.way says how they
   go, plan.by is 2 for a whole tone, 1 for a semitone where the singer has less room) */
const WAY_WORDS = { up: "higher each time", down: "lower each time", wave: "higher each time, then back down", same: "the same notes each time" };
const wayWords = (P) => WAY_WORDS[P.way] || "";
const DIR_WORDS = { up: ["A step higher", "A little higher"], down: ["A step lower", "A little lower"], same: ["Once more", "Once more"] };
const dirWords = (P, rep) => (DIR_WORDS[rep.dir] || DIR_WORDS.same)[P.by === 2 ? 0 : 1];

/* ---------- three trials of the singing, behind Dev tools (the designer, 2026-12-10: 「甲乙丙」) ----------
   docs/feedback/2026-12-10-gameplay.md says why. Each is off for every player and has its own switch (state.js
   tryChord / tryWait / tryMark); what they do is written where it happens. Here: the chord under the singer. */
/* how loud the chord under the singer is, beside a chord in a rest (1). Soft sits well under a voice; "full" is for
   hearing whether more is better. Chosen by ear on nothing: I cannot hear. DRAFTS, both. */
export const UNDER_LEVEL = { soft: 0.3, full: 0.5 };
const UNDER_MIN = 0.35; // seconds: what is left of a strike after a pause is not worth striking again
/* The set's chord, struck on its first beat and on every bar after it (drills.js underChords), booked a little ahead
   on the audio clock like the metronome. Never in the demo or the count. */
function bookUnder(at) {
  const U = R.under, T = R.T;
  if (!U || !U.length || T.phase === "demo") return;
  while (R.underK < U.length && T.t >= U[R.underK].t - TICK_AHEAD) {
    const u = U[R.underK++], left = u.t + u.dur - Math.max(T.t, u.t);
    if (left > UNDER_MIN) R.nodes.push(pianoChord(u.midis, at + Math.max(0, u.t - T.t), left, R.underVol, { under: true }));
  }
}
/* Does the microphone hear the chord? Not where the phone cancels its own sound (the page's "speaker" way of
   listening), and not for the automatic singers. In the app the microphone is read raw, so there it does, unless
   headphones are in, which the page cannot know: the frames far from every note about now are then dropped while
   the chord rings (self.js farFromPhrase; no grade changes by it). */
const underHeard = () => app.S.dev.voice === "mic" && (micInfo() || {}).ec !== true;
const underRings = (t) => R.under.some((u) => t >= u.t && t <= u.t + u.dur + 0.3);
/* No demo (the trial `tryWait`: the player turned this drill's demo off on its card): the count gives what the rest
   between two sets gives. On "1", two beats before the first note, the set's chord and the note to start on, sung by
   the demo voice, both let go a quarter of a beat before the set; Go on the next beat, as always. */
function bookLeadIn(at) {
  const T = R.T, P = R.plan;
  if (!R.noDemo || R.ledIn || T.phase !== "count" || T.t < -2 * P.beat - TICK_AHEAD) return;
  R.ledIn = true;
  const when = at + Math.max(0, -2 * P.beat - T.t), left = Math.min(2 * P.beat, -T.t) * 0.95 - 0.25 * P.beat;
  if (left < 0.3) return;
  if (R.pianoIn && P.reps[0].chord) R.nodes.push(pianoChord(P.reps[0].chord, when, left));
  R.nodes.push(demoNote(R.demoKind, when, P.notes[0].midi, Math.min(0.8, P.beat * 0.9), P.syl));
}
/* The step just sung, while the next one's demo plays (the trial `tryWait`). Until now a ribbon counted 2.4 or 3.2
   seconds down after every step before the next began; with the trial on the next take begins as soon as the cat
   has grown, and what the ribbon said and offered rides along here until the singing starts: what was knitted, the
   treats, ↻ to sing that step again, Stop to go Home. "Next" is not needed: it is already happening.
   It is low and sits in the note area's upper left corner, beside the judge's face: the chart keeps that band clear
   of notes (geometry: the highest note's block starts 49 units down), and the lower edge, where the countdown ribbon
   sits, holds "Listen first" and the lowest note of the demo that is playing. */
function paintPrev(prev) {
  const rib = document.getElementById("flow-ribbon");
  if (!rib || !prev || !prev.ctx) return;
  const lw = document.getElementById("lane-wrap"), peek = document.getElementById("judge-peek");
  if (lw) {
    const b = lw.getBoundingClientRect(), pk = peek ? peek.getBoundingClientRect() : null;
    rib.style.top = `${Math.round(b.top + 4)}px`;
    rib.style.left = `${Math.round(b.left + 4)}px`;
    /* up to the judge's face in the corner; before the face is painted it has no width: its usual room is kept */
    rib.style.right = `${Math.round(pk && pk.width ? window.innerWidth - pk.left + 6 : window.innerWidth - b.right + 84)}px`;
    rib.style.bottom = "auto";
  }
  rib.classList.add("prev");
  rib.innerHTML = `
    <div class="flow-top">
      <div class="flow-copy"><b>${esc(prev.line || "")}</b><span>${esc(prev.sub || "")}</span></div>
      <div class="flow-acts">
        <button class="btn small" data-fa="again" aria-label="Sing step ${prev.ctx.step} again">↻</button>
        <button class="btn small ghost" data-fa="stop">Stop</button>
      </div>
    </div>`;
  rib.hidden = false;
  rib.querySelector("[data-fa=again]").onclick = () => { keepMicNext = true; show("take", { ctx: prev.ctx, retake: true, outcome: prev.outcome, keepMic: true }); };
  rib.querySelector("[data-fa=stop]").onclick = () => { keepMicNext = false; stop(); accept(prev.ctx, prev.outcome); };
}
function hidePrev() {
  const rib = document.getElementById("flow-ribbon");
  if (rib && rib.classList.contains("prev")) { rib.hidden = true; rib.classList.remove("prev"); rib.innerHTML = ""; for (const k of ["top", "left", "right", "bottom"]) rib.style[k] = ""; }
}

/* ---------- six trials of making a step a game, behind Dev tools (the designer, 2026-12-11) ----------
   the designer picked 「做成開關」 for all six on the board docs/design/longcat-drills-fun.md. Each is off for every player
   and has its own switch (state.js tryFun); the rules are in drill/fun.js, the rest is written where it happens:
   the reveal in finish(), the rise in showCombo(), the acting in onNoteEnd(). Here: the prize on the note area, the
   stop's animal by the judge, and the judge's calls in a duet. `R.fun` says which are on for this take: none in the
   first step of all, the warm-up or the ending's melody. */

/* 二 (`prize`): the garment's finish, drawn small where this take can win it (fun.js prizeSpot), in the garment's
   own colours. It sits there from the first frame of the demo. Won, it hops to the cat's head and rides there to
   the end of the take, where the piece that flies to the judge carries it (finish()). No longer to be won, it
   fades: nothing is shown in its place. The judging is finish.js finishOf's: this only looks where it will look. */
const PRIZE_SIZE = 2.3, PRIZE_FLY = 0.42, PRIZE_FADE = 0.4;
function prizeSync() {
  const Z = R.prize;
  if (!Z || Z.state !== "open") return;
  const verdicts = R.plan.notes.map((_, k) => R.T.live[k] && R.T.live[k].verdict);
  let steady = [];
  if (Z.zone === "top") { try { steady = steadiness(R.T.frames, R.plan, latOf(R.T)).notes; } catch { /* nothing judged */ } }
  const now = prizeNow(Z, R.plan, verdicts, steady);
  if (now.state === "won") {
    Z.state = "won"; Z.since = wall(); Z.from = { x: Z.px ?? R.headX, y: Z.py ?? R.headY };
    buzz("medium");
    showZoneMeter(`🧶 The ${Z.kind} is yours!`, "gold", 1800);
  } else if (now.state === "gone") { Z.state = "gone"; Z.since = wall(); }
  else { Z.at = now.at; Z.set = now.set ?? null; }
  /* the scarf: the hops of the set that can still win the tassel are gold; a note that got away sends the gold on
     to the next set */
  if (Z.zone === "scarf") {
    const rep = Z.state === "open" && Z.set != null ? R.plan.reps[Z.set] : null;
    document.querySelectorAll("#lane-notes .nb-hop").forEach((el) => { const i = Number(el.dataset.i); el.classList.toggle("gold", !!rep && i >= rep.i0 && i < rep.i0 + rep.n); });
  }
}
function drawPrize(origin, hx) {
  const Z = R.prize, el = document.getElementById("lane-prize");
  if (!Z || !el) return;
  Z.last = { origin, hx };
  let x, y, o = 1;
  if (Z.state === "open" && Z.at != null) {
    const sp = noteSpan(R.plan, Z.at, R.ctx.zone);
    /* the hat's pompom sits on its note; the top's bobble on the end of its last long note; the scarf's tassel
       hangs after the last stone of the set */
    if (Z.zone === "scarf") { x = origin + sp.x + sp.w + 11; y = sp.y - 12; }
    else if (Z.zone === "top") { x = origin + sp.x + sp.w - 30; y = sp.y - BLOCK_H / 2 - 9; }
    else { x = origin + sp.x + sp.w / 2; y = sp.y - BLOCK_H / 2 - 10; }
    if (!lessMotion()) y += Math.sin(wall() * 3.2) * 1.4;
    Z.px = x; Z.py = y;
  } else if (Z.state === "won") {
    const u = lessMotion() ? 1 : Math.min(1, (wall() - Z.since) / PRIZE_FLY), k = u * u * (3 - 2 * u);
    const tx = hx + 1, ty = R.headY - (Z.kind === "tassel" ? 34 : 22);
    x = Z.from.x + (tx - Z.from.x) * k; y = Z.from.y + (ty - Z.from.y) * k - Math.sin(Math.PI * u) * 20;
  } else if (Z.state === "gone" && Z.px != null) {
    o = 1 - Math.min(1, (wall() - Z.since) / PRIZE_FADE);
    x = Z.px; y = Z.py + (1 - o) * 6;
  }
  if (x == null || o <= 0) { if (el.firstChild) el.innerHTML = ""; return; }
  const yarn = yarnOf(R.g.yarn), tone = yarn ? { main: yarn.a, alt: yarn.b } : {};
  el.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${PRIZE_SIZE})" opacity="${o.toFixed(2)}">${finishMark(Z.kind, { x: 0, y: 0, tx: 1, ty: 0 }, 0, tone, 1)}</g>`;
}

/* the take is over and nothing on the note area is drawn again: the prize is put where its hop or its fading was
   taking it (a prize won on the last note would stand in the air through the reveal) */
function settlePrize() {
  const Z = R.prize;
  if (!Z || !Z.last || Z.state === "open") return;
  Z.since = -1e9;
  drawPrize(Z.last.origin, Z.last.hx);
}

/* 五 (`animal`): the stop's animal by the judge for a step whose drill is the stop's own (fun.js animalTurn). It
   comes up as the take is drawn, hops when a note lands, and answers once the step is knitted (finish()), with its
   own call: after the singing, never while the microphone is read. Its picture is the one Home shows, lit for the
   time of day. */
function paintTurn() {
  const el = document.getElementById("turn-animal"), A = R.turn;
  const pic = A && PICTURES[A.picture[0]] && inLight(PICTURES[A.picture[0]][A.picture[1]], R.ctx.time);
  if (!el || !pic) return;
  el.innerHTML = `<b>The ${esc(A.name)}’s round</b><img src="${esc(pic.href)}" alt="" draggable="false">`;
  el.hidden = false;
  try { prepareTaps(); } catch { /* its call is fetched when it is first wanted */ }
}
function hopTurn(kind = "hop") {
  const el = document.getElementById("turn-animal");
  if (!el || el.hidden) return;
  el.classList.remove("hop", "answer"); void el.offsetWidth; el.classList.add(kind);
}

/* 六 (`duet`, drills.js duetPlan): what the judge sings before each answer. The blocks are pale and stand where the
   cat's head is as each note sounds (the head is `T.delay` behind the beat while a take is sung); each lights while
   its note sounds. The notes are sung by the demo voice, booked on the audio clock as the demo is, and written
   down for the self-hearing filter like every demo note, so the judge is never taken for the singer. */
function laneCalls(plan) {
  const d = R.T.delay;
  return (plan.calls || []).map((c, k) => c.notes.map((n, j) => {
    const x = (n.s - d) * R.pxs, w = Math.max(12, (n.e - n.s) * R.pxs - 4), y = yOf(n.midi);
    return `<rect class="nb-call" id="nc-${k}-${j}" x="${x.toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" rx="11"/>`;
  }).join("")).join("");
}
function playCalls() {
  const P = R.plan, T = R.T, C = P.calls || [];
  while (R.callK < C.length && T.t >= C[R.callK].t - 0.1) {
    const c = C[R.callK++], zero = clock() - T.t; // the audio clock's time at the take's 0
    /* after a pause the notes already sung are not sung again */
    for (const n of c.notes) if (n.s >= T.t - 0.02) R.nodes.push(demoNote(R.demoKind, zero + n.s, n.midi, n.e - n.s, P.syl));
  }
}
/* the call being sung (or none): its round over the note area, its blocks lit, the judge's small face singing */
function duetView() {
  const P = R.plan, T = R.T, C = P.calls || [];
  const k = C.findIndex((c) => T.t >= c.t - 0.05 && T.t < c.e + 0.05);
  if (k !== R.calling) {
    R.calling = k;
    document.querySelectorAll("#lane-calls .nb-call.on").forEach((el) => el.classList.remove("on"));
    const el = document.getElementById("set-label");
    if (el) { const r = k >= 0 ? P.reps[C[k].rep] : null; el.textContent = r ? `Round ${C[k].rep + 1} of ${P.reps.length}${r.dir === "up" ? " ↑" : r.dir === "down" ? " ↓" : ""}` : ""; }
    if (k >= 0) paintPeek("neutral", "♪");
  }
  if (k >= 0) C[k].notes.forEach((n, j) => document.getElementById(`nc-${k}-${j}`)?.classList.toggle("on", T.t >= n.s && T.t < n.e));
}

/* Every take plays the phrase once before the count (of a climbing drill, its first round). For a few hours on
   2026-11-24 a drill met before gave its first note only; the designer, after playing it: "The demo is too short. The player
   doesn't know what notes to sing next. It will need to play out one sequence at least." "Skip demo" is still in
   the header for whoever wants the count at once. */

function render(root, { ctx, retake = false, outcome = null, card = false, carded = false, skipDemoOnce = false, keepMic = false, onboardWarmup = false, prev = null }) {
  const S = app.S;
  if (!ctx) return show("home");
  cancelGrow();
  clearTimeout(flowTimer); flowTimer = 0;
  clearTimeout(quickCueTimer); quickCueTimer = 0;
  audioContext(); // inside the tap that opened this screen, so the browser lets sound start
  const isFinale = !!ctx.finale;
  /* a drill met for the first time shows its card before anything sounds; skip during the very first FTUE guided step so singing feels effortless */
  const ftueFirst = S.ftue === "sing" && ctx.step === 1 && !retake;
  /* the six trials of 2026-12-11 (drill/fun.js), each by its own switch: never in the first step of all, the
     warm-up or the ending's melody */
  const F = isFinale || ftueFirst || onboardWarmup ? {} : St.funOn(S);
  const asked = isFinale
    ? planFinale({ place: ctx.place, time: ctx.time, zone: ctx.zone, range: S.settings.range, nudge: S.settings.nudge })
    : planTake({ step: ctx.step, place: ctx.place, time: ctx.time, zone: ctx.zone, range: S.settings.range, nudge: S.settings.nudge, seed: ctx.seed,
      /* the six trials from the SLS study (drill/sls.js), by their switches: never in the first step of all or the warm-up */
      sls: ftueFirst || onboardWarmup ? null : St.slsPlan(S) });
  /* the trial `duet`: the judge sings every set before the singer does (drills.js duetPlan) */
  const plan = F.duet ? duetPlan(asked) : asked;
  const withCard = !isFinale && !ftueFirst && (card || (!St.heardDrill(S, drillKey(plan.drill)) && !carded && !retake));
  /* the trial `tryWait`: this drill's demo is off, by the player's own switch on its card (state.js demoOff) */
  const noDemo = !isFinale && !ftueFirst && !onboardWarmup && St.demoOff(S, drillKey(plan.drill));
  /* the trial `tryMark`: a run of notes is counted inside one take. It used to run on from take to take, so every
     take began in rainbow and confetti and the number meant nothing ("5679 in a row", the play test of 2026-12-10). */
  if (St.tryMark(S)) app.combo = 0;
  if (F.rise) app.combo = 0; // the trial `rise`: the one counter left is this step's
  const quiet = noDemo && !plan.duet; // in a duet the demo is the first call: it is always sung
  const g = St.garmentSpec(S, ctx.place, ctx.time, ctx.zone);
  R = {
    ctx, retake, outcome, plan, isFinale, onboardWarmup, skipDemoOnce: !!skipDemoOnce, keepMic: !!keepMic,
    noDemo: quiet, ledIn: false, under: [], underK: 0, underVol: 0, underGuard: null, pianoIn: false,
    fun: F, goods: 0, actRun: 0, act: -1, prize: null, turn: null, callK: 0, calling: -1,
    T: createTake(plan, { delay: headDelay(S) }), geo: null, g, raf: 0, last: 0, nodes: [],
    face: "neutral", faceUntil: 0, mood: "listen", moodUntil: 0, headY: MID_Y, marks: [], silentFor: 0,
    started: false, flash: null, gridOn: null, tier: 0, ticked: -1, raw: [], round: -1, cue: 0,
    liveLock: new Array(plan.notes.length).fill(0), breathRun: 0, breathGap: 0, maxBreathRun: 0, bubbleT: 0,
    maxCombo: app.combo || 0, peekFace: "", peekTag: "", meterTimer: 0,
    headBuf: [], smoothMidi: null, dropT: 0, trail: [], agilityRun: 0,
  };
  /* how far back the sung line is drawn (lane-body.js): what earlier takes with the microphone found, until this one knows */
  R.lagKnown = S.dev.voice === "mic" ? St.knownLag(S) ?? LAG_GUESS : null;
  /* the note area: the sweep (the game's) or the notes scrolling past a head that stands still */
  R.sweep = (S.dev.view || "sweep") !== "scroll";
  R.sweepSec = sweepSeconds(plan);
  R.pxs = R.sweep ? (SWEEP_RIGHT - SWEEP_LEFT) / Math.max(0.5, R.sweepSec) : PXS;
  R.headX = R.sweep ? SWEEP_LEFT : PLAY_X;
  R.lag = lagToDraw(null, R.lagKnown);
  R.wearing = ["scarf", "top", "bottom"].map((z) => St.garmentSpec(S, ctx.place, ctx.time, z));
  const name = isFinale ? `🎵 ${placeById(ctx.place).name} Melody` : garmentName(ctx.time, ctx.zone);
  const zoneBadge = isFinale ? "Closing melody" : ctx.zone === "scarf" ? "Agility · stones" : ctx.zone === "top" ? "Breath · bubbles" : "Range · ladder";
  /* Twelve segments under the garment's name: the steps sung, and the one being sung (the designer, 2026-11-24, after
     Vocalista's ten: where this garment stands, at a glance, instead of "step 5" in words). The line under them
     (the drill, the sound, the first note) is there until the singing starts, then it is put away. */
  const sung = St.progress(S, ctx.place, ctx.time, ctx.zone);
  const segs = Array.from({ length: STEPS }, (_, k) => `<i${k + 1 === ctx.step ? ' class="now"' : k < sung ? ' class="done"' : ""}></i>`).join("");
  root.innerHTML = `
    <header class="take-head" id="take-head">
      <button class="icon-btn" data-act="close" aria-label="Leave. This take won’t count.">✕</button>
      <button class="take-title" data-act="card" aria-label="${esc(name)}, step ${ctx.step} of ${STEPS}${retake ? ", again" : ""}. ${esc(plan.drill.name)}: about this drill.">
        <b>${esc(name)}${retake ? " · again" : ""}${plan.reps.length > 1 ? `<span class="sets stairs" id="sets" aria-hidden="true">${stairBars(plan.reps)}</span>` : ""}</b>
        <span class="psegs" aria-hidden="true">${segs}</span>
        <span class="sub">${esc(plan.drill.name)}${plan.reps.length > 1 ? ` × ${plan.reps.length}` : ""} · “${esc(plan.syl)}” · ${esc(zoneBadge)}</span>
      </button>
      <button class="btn ghost skip" data-act="skip"${quiet ? " hidden" : ""}>Skip demo</button>
      ${plan.reps.length > 1 ? `<button class="icon-btn pause" data-act="pause" aria-label="Pause" hidden><i></i><i></i></button>` : ""}
      ${enoughHere(S, ctx, plan, isFinale) ? `<button class="btn ghost skip enough" data-act="enough" hidden>That’s enough</button>` : ""}
    </header>
    <div class="lane-wrap" id="lane-wrap" data-zone="${esc(ctx.zone || "scarf")}"${isFinale ? ' data-finale="1"' : ""}></div>
    <div class="judge-wrap" id="judge-wrap">
      <div class="judge-art" id="judge"></div>
      <div class="fx" id="fx" aria-hidden="true"></div>
      <div class="combo-chip" id="combo" hidden></div>
      <div class="judge-paddle" id="judge-paddle" hidden>10</div>
      <div class="stitch-pop" id="stitch-pop" hidden>🐈 The cat grew longer!</div>
      <div class="turn-animal" id="turn-animal" aria-hidden="true" hidden></div>
    </div>
    <div class="flow-ribbon" id="flow-ribbon" hidden></div>
    `;
  /* the note area takes the height the screen has left between the header and the judge's strip: its picture is
     drawn to that shape, at least as tall as it used to be */
  const wrap = $("#lane-wrap", root), box = wrap.getBoundingClientRect();
  H = box.width > 0 && box.height > 0 ? Math.max(300, Math.min(720, Math.round((W * box.height) / box.width))) : 300;
  MID_Y = H / 2;
  R.geo = geometry(plan);
  R.enough = enoughHere(S, ctx, plan, isFinale);
  R.headY = yOf(plan.notes[0].midi);
  const spot = F.prize ? prizeSpot({ zone: ctx.zone, plan }) : null;
  R.prize = spot ? { ...spot, state: "open", at: null, set: null } : null;
  R.turn = F.animal ? animalTurn({ place: ctx.place, plan }) : null;
  const grid = laneGrid(plan, ctx.zone, S.voice);
  wrap.innerHTML = `
      <svg class="lane" id="lane" viewBox="0 0 ${W} ${H}" aria-label="Lane">
        <rect width="${W}" height="${H}" class="lane-bg"/>
        <g id="lane-grid">${grid.lines}</g>
        <g id="lane-notes">${laneNotes(plan, ctx.zone)}</g>
        <g id="lane-calls">${plan.duet ? laneCalls(plan) : ""}</g>
        <line id="playhead" x1="${R.headX}" y1="14" x2="${R.headX}" y2="${H - 14}" class="playhead"/>
        <g id="lane-line"></g>
        <g id="lane-labels">${laneLabels(plan, ctx.zone)}</g>
        <g id="lane-prize"></g>
        <g id="lane-tether"></g>
        <polyline class="cat-trail" id="lane-trail" points=""/>
        <g id="lane-cat"></g>
        <g id="lane-gutter">${grid.gutter}</g>
      </svg>
      <div class="judge-peek" id="judge-peek" aria-hidden="true"></div>
      <div class="zone-meter" id="zone-meter" hidden></div>
      <div class="big-bubble" id="big-bubble" hidden aria-hidden="true"></div>
      <div class="breath-bubbles" id="breath-bubbles" aria-hidden="true"></div>
      <div class="stone-ripples" id="stone-ripples" aria-hidden="true"></div>
      <button class="skip-fab" id="skip-fab" hidden>Skip ▶</button>
      <div class="set-label" id="set-label" aria-live="polite"></div>
      <div class="countdown" id="countdown" aria-live="polite"></div>
      <div class="say" id="say" hidden></div>
      <div class="hint"><b id="hint-big">Listen first</b><span id="hint-small"></span></div>`;
  const doSkip = () => {
    if (!R || !R.started || R.T.phase !== "demo") return;
    clearTimeout(quickCueTimer); quickCueTimer = 0;
    stopNodes(); skipDemo(R.T); onCount();
  };
  $("[data-act=close]", root).onclick = () => { keepMicNext = false; stop(); show("home"); };
  $("[data-act=skip]", root).onclick = doSkip;
  $("#skip-fab", root).onclick = doSkip;
  /* the drill's card, asked for: the take starts over behind it (before the singing only) */
  $("[data-act=card]", root).onclick = () => { if (!R || R.isFinale || R.T.phase === "sing" || R.T.phase === "done") return; const props = { ...app.props, card: true }; keepMicNext = false; stop(); show("take", props); };
  const pz = $("[data-act=pause]", root);
  if (pz) pz.onclick = () => pause();
  const en = $("[data-act=enough]", root);
  if (en) en.onclick = () => enough();
  wireTouch(root);
  /* The singing screen's finer motion, a trial behind Dev tools (2026-11-28; the designer: "can you use the animation and vfx
     skill to remake animations inside the drills as well?"). Each piece is switched on by itself there and is off
     for everyone else: a note that lands throws a puff of yarn and stars (note), one that gets away shakes and loses
     a tuft of grey fluff (miss), a run of good notes is the print's stars, ink notes and paper instead of the bright
     CSS ones (combo), and the cat's head stretches and leans as it moves and squashes as it lands (head). The effects
     are drawn on a canvas over the screen (art/fx.js), which goes with the screen. */
  R.dfx = { note: true, miss: true, head: true, ...((S.dev && S.dev.drillFx) || {}) };
  root.classList.toggle("dfx-miss", !!R.dfx.miss);
  if ((R.dfx.note || R.dfx.miss || R.dfx.combo) && !lessMotion()) {
    const c = document.createElement("canvas");
    c.className = "lc-fx-take";
    c.setAttribute("aria-hidden", "true");
    root.append(c);
    R.fx = makeFx(c, { width: innerWidth, height: innerHeight });
  }
  R.tier = F.rise ? 0 : comboTier(app.combo || 0);
  if (R.prize) prizeSync();
  if (R.turn) paintTurn();
  paintJudge();
  paintPeek("neutral", "👂");
  showCombo(app.combo || 0, false);
  focusRound(0);
  if (prev && !withCard) paintPrev(prev);
  if (withCard) { hint("", ""); openCard(); } else start();
}

/* ---------- the drill's card ----------
   the designer, 2026-11-24, after Vocalista's intro card: the first time a drill comes up, a card says what it is before
   anything sounds: its plain name, its shape, the sound, a goal in a few words and one line of how (content.js
   DRILL_CARD). "Hear it" plays the phrase on the card, as often as wanted. "Start" begins the take, which plays
   the phrase once more before the count, as every take does. A tap outside the card leaves, as the header's ✕
   does. A drill is met (state.js hearDrill) once a take of it reaches the count. The same card opens from the title while the take has not reached the singing. */
let PV = null; // the card's preview: its sounds and its timers
function stopPreview() {
  if (!PV) return;
  PV.nodes.forEach((n) => n && n.stop && n.stop());
  PV.timers.forEach(clearTimeout);
  PV = null;
}
function cardFigure(P) {
  const first = P.notes.slice(0, P.demoCount), ms = first.map((n) => n.midi);
  const lo = Math.min(...ms), hi = Math.max(...ms), FW = 300, FH = 84, pad = 22;
  const dy = hi > lo ? Math.min(9, (FH - 34) / (hi - lo)) : 0, mid = (lo + hi) / 2;
  const span = Math.max(0.1, P.demoTotal), k = (FW - pad * 2) / span;
  const bars = first.map((n) => ({ x: pad + n.s * k, w: Math.min(120, Math.max(10, (n.e - n.s) * k - 5)), y: FH / 2 - (n.midi - mid) * dy }));
  const shift = (FW - (bars[bars.length - 1].x + bars[bars.length - 1].w) - bars[0].x) / 2; // a capped bar leaves room: centre the phrase
  return `<svg viewBox="0 0 ${FW} ${FH}" aria-hidden="true">${bars.map((r) => `<rect class="dc-pill" x="${(r.x + shift).toFixed(1)}" y="${(r.y - 6).toFixed(1)}" width="${r.w.toFixed(1)}" height="12" rx="6"/>`).join("")}</svg>`;
}
function openCard() {
  const S = app.S, P = R.plan, d = P.drill, T = timeById(R.ctx.time), card0 = drillCard(drillKey(d)) || (SLS_CARD[drillKey(d)] ? { goal: SLS_CARD[drillKey(d)][0], how: SLS_CARD[drillKey(d)][1] } : null);
  /* the SLS trial 己: the hat's card says the top set may be left out */
  const words = card0 && R.enough ? { ...card0, how: `${card0.how} ${ENOUGH_CARD}` } : card0;
  const fresh = !St.heardDrill(S, drillKey(d)), props = app.props;
  const rounds = P.reps.length > 1 ? ` · ${P.reps.length} rounds, ${wayWords(P)}` : "";
  const el = sheet(`
    <p class="eyebrow">${fresh ? "New · " : ""}${esc(garmentName(R.ctx.time, R.ctx.zone))} · ${esc((ZONES.find((z) => z.id === R.ctx.zone) || ZONES[0]).aim)}</p>
    <h3>${esc(d.name)}</h3>
    ${d.place ? `<p class="dc-own">Only ${esc(placeById(d.place).at)}</p>` : ""}
    <div class="dc-fig">${cardFigure(P)}<b>“${esc(P.syl)}”</b><span>starts on ${noteName(P.notes[0].midi)}${rounds}</span></div>
    ${words ? `<div class="dc-words"><p class="eyebrow">GOAL</p><p class="dc-goal">${esc(words.goal)}</p><p class="eyebrow">HOW</p><p>${esc(words.how)}</p></div>` : ""}
    ${R.prize ? `<p class="dc-prize">🧶 ${esc(prizeWords(R.prize))}</p>` : ""}
    ${St.tryWait(S) && !fresh ? `<label class="toggle dc-demo"><input type="checkbox" data-a="demo" ${St.demoOff(S, drillKey(d)) ? "" : "checked"}><span>Play the demo before I sing this one<small>Off: the count gives the first note, then Go.</small></span></label>` : ""}
    <div class="row onward"><button class="btn dc-hear" data-a="hear">▶ Hear it</button><button class="btn primary" data-a="start">Start</button></div>`,
    { onClose: () => { stopPreview(); keepMicNext = false; stop(); show("home"); } });
  /* the trial `tryWait`: a drill met before can have its demo turned off here, and on again, drill by drill */
  const dm = el.querySelector("[data-a=demo]");
  if (dm) dm.onchange = () => { St.setDemoOff(S, drillKey(d), !dm.checked); app.save(); };
  let previewed = false;
  el.querySelector("[data-a=hear]").onclick = () => { previewed = true; previewDrill(el, P); };
  el.querySelector("[data-a=start]").onclick = () => { stopPreview(); closeSheet(true); show("take", { ...props, card: false, carded: true, skipDemoOnce: previewed }); };
}
async function previewDrill(el, P) {
  if (PV || !R) return;
  const mine = (PV = { nodes: [], timers: [] }), btn = el.querySelector("[data-a=hear]");
  btn.disabled = true;
  audioContext();
  await musicQuiet();
  /* a microphone left open would make a phone play this quietly (audio/mic.js) */
  if (app.S.dev.voice === "mic" && micReady()) { closeMic(); await audioSettled(); }
  if (PV === mine) await wakeAudio();
  const first = P.notes.slice(0, P.demoCount);
  const kind = PV === mine ? await prepareDemo(app.S.dev.demoVoice, P.syl, first.map((n) => n.midi)) : null;
  if (PV !== mine) return;
  const lead = 0.2, t0 = clock() + lead, pills = [...el.querySelectorAll(".dc-pill")];
  first.forEach((n, i) => {
    mine.nodes.push(demoNote(kind, t0 + n.s, n.midi, n.e - n.s, P.syl));
    mine.timers.push(setTimeout(() => pills[i]?.classList.add("on"), (lead + n.s) * 1000), setTimeout(() => pills[i]?.classList.remove("on"), (lead + n.e) * 1000));
  });
  mine.timers.push(setTimeout(() => {
    if (PV !== mine) return;
    PV = null;
    btn.disabled = false;
  }, (lead + P.demoTotal + 0.15) * 1000));
}

/* Pre-fetch and decode demo voice, piano chords and drill percussion in the background while the player is on
   Home, finishing Range Finder, or viewing a result card, so tapping Sing starts the demo with zero network wait! */
export function warmTakeAudio(ctxs) {
  const S = app.S;
  if (!S || S.settings?.sound === false) return;
  const list = (Array.isArray(ctxs) ? ctxs : [ctxs]).filter(Boolean);
  if (!list.length || !audioContext()) return;
  for (const ctx of list) {
    try {
      const plan = ctx.finale
        ? planFinale({ place: ctx.place, time: ctx.time, zone: ctx.zone, range: S.settings.range, nudge: S.settings.nudge })
        : planTake({ step: ctx.step, time: ctx.time, zone: ctx.zone, range: S.settings.range, nudge: S.settings.nudge, seed: ctx.seed, sls: St.slsPlan(S) });
      const demoMidis = plan.notes.slice(0, plan.demoCount).map((n) => n.midi);
      const cueMidis = plan.cues.map((c) => c.midi).filter((m) => m != null);
      prepareDemo(S.dev.demoVoice, plan.syl, [...demoMidis, ...cueMidis]).catch(() => {});
      const chordMidis = [...plan.cues.flatMap((c) => c.midis), ...(St.tryChord(S) !== "off" || St.tryWait(S) ? plan.reps.flatMap((r) => r.chord || []) : [])];
      if (chordMidis.length) preparePiano(chordMidis).catch(() => {});
      if (S.dev.drillSounds !== "page") prepareDrill().catch(() => {});
    } catch { /* ignore */ }
  }
}

/* LATER (decision 5, fix 4 of the list): the judge humming along under the singer is not built; the
   take stays "hear it once, then sing with only the metronome". See docs/later.md. */
async function start() {
  /* Kick off all audio asset fetches (first-round demo voice, piano chords, drill percussion) immediately in
     parallel so network work overlaps with fading out Home's music and waking the audio session! */
  audioContext();
  /* (a duet sings every set, so it needs the voice at every pitch of the take) */
  const demoMidis = R.plan.duet ? [...new Set(R.plan.notes.map((n) => n.midi))] : R.plan.notes.slice(0, R.plan.demoCount).map((n) => n.midi);
  const cueMidis = R.plan.cues.map((c) => c.midi).filter((m) => m != null);
  const demoP = prepareDemo(app.S.dev.demoVoice, R.plan.syl, demoMidis);
  if (cueMidis.length) prepareDemo(app.S.dev.demoVoice, R.plan.syl, cueMidis).catch(() => {});
  const between = app.S.dev.between || "both";
  /* the piano notes this take needs: the chords of its rests, and for the trials the chord under each set
     (tryChord) and the chord the count gives when the demo is off (tryWait) */
  const level = UNDER_LEVEL[St.tryChord(app.S)] || 0;
  const under = level > 0 && !R.isFinale ? underChords(R.plan) : [];
  const chordMidis = [...(between !== "sung" ? R.plan.cues.flatMap((c) => c.midis) : []), ...under.flatMap((u) => u.midis), ...(R.noDemo ? R.plan.reps[0].chord || [] : [])];
  const pianoP = chordMidis.length > 0 ? preparePiano(chordMidis) : Promise.resolve(false);
  setDrillFiles(app.S.dev.drillSounds !== "page");
  /* the metronome and the chimes; no note-end sounds, a note's end is silent (onNoteEnd) */
  const drillP = prepareDrill();

  /* The microphone is opened here, before the demo, and closed when the take ends (see MIC_BOOST above for why). */
  const mic = app.S.dev.voice === "mic";
  const warmMic = !!(R.keepMic && keepMicNext && mic && micReady() && audioRunning());
  keepMicNext = false;
  if (!warmMic) await musicQuiet();
  if (!R) return;
  if (mic && micReady() && !warmMic) closeMic();
  const listen = async () => {
    const alreadyGranted = micGranted();
    const ok = await prepareVoice();
    if (!R) return false;
    if (!ok) { micProblem(); return false; }
    /* When reusing an already-granted mic stream, audio settles almost immediately; avoid the 1.2s cold wait */
    const settled = await audioSettled(alreadyGranted ? 0.04 : 0.1, alreadyGranted ? 320 : 1200);
    if (!settled && isNativeIos()) rebuildAudio();
    return !!R;
  };
  if (mic && !warmMic && !(await listen())) return;
  if (!R) return;
  /* the phone may have paused the sound (synth.js): wake it, and if it will not wake, ask for one tap */
  const before = audioContext();
  if (!warmMic && !(await wakeAudio()) && R) await soundAsleep();
  if (!R) return;
  /* that tap may have made a new sound context: the microphone has to be wired to it */
  if (mic && !warmMic && audioContext() !== before) { closeMic(); if (!(await listen())) return; }
  if (mic) { holdAudio(true); setBoost(MIC_BOOST[micMode()] || 1); hint(LISTEN(), ""); }
  const fetching = setTimeout(() => R && !R.started && hint(LISTEN(), "loading voice…"), 500);
  const [demoKind, chords, drillFilesLoaded] = await Promise.all([demoP, pianoP, drillP]);
  if (!R) return;
  R.demoKind = demoKind;
  R.pianoIn = !!chords; // every piano note this take asked for is here
  R.chords = R.pianoIn && between !== "sung" && R.plan.cues.length > 0;
  R.under = R.pianoIn ? under : [];
  R.underVol = level;
  R.sungCue = !R.isFinale && (between !== "chords" || !R.chords);
  R.drillFiles = drillFilesLoaded;
  clearTimeout(fetching);
  hint(LISTEN(), "");
  await sayOnce();
  if (!R) return;
  holdAudio(true); // from here to the end of the take nothing may swap the context under the microphone
  R.started = true;
  if (R.skipDemoOnce || R.noDemo) {
    /* Player already previewed the phrase on the intro card, or turned this drill's demo off (the trial `tryWait`;
       the count then gives the first note, bookLeadIn): jump straight into 3-2-1-Go! */
    skipDemo(R.T);
    onCount();
    R.last = clock(); R.lastW = wall(); R.stall = 0;
    loop();
    return;
  }
  const sf = document.getElementById("skip-fab");
  if (sf) sf.hidden = false;
  /* Let the browser finish painting the lane & judge before scheduling the first demo note so it never stutters */
  await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  if (!R) return;
  const demoLead = Math.max(DEMO_LEAD, 0.3);
  R.T.t = -demoLead;
  const t0 = clock() + demoLead;
  /* Always play through the full first-round demo once so the player knows what to expect (Skip ▶ is always available) */
  R.plan.notes.slice(0, R.plan.demoCount).forEach((n) => R.nodes.push(demoNote(R.demoKind, t0 + n.s, n.midi, n.e - n.s, R.plan.syl)));
  R.last = clock(); R.lastW = wall(); R.stall = 0;
  loop();
  setTimeout(() => R && R.T.phase === "demo" && laneTip("listen", 5000), 250);
}

/* The sound did not wake on its own: a button over the lane, because a tap is the one thing a phone always
   accepts. One tap resumes it; if that fails too, a fresh context is made. The take starts either way, so
   this screen can never be a dead end. */
function soundAsleep() {
  /* nobody has touched the page (the test hook): nothing to tap, the take runs by the wall clock */
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return Promise.resolve();
  return new Promise((done) => {
    const wrap = document.querySelector(".lane-wrap");
    if (!wrap) return done();
    const b = document.createElement("button");
    b.className = "wake";
    b.innerHTML = "<b>Tap to turn the sound on</b><span>The phone paused it</span>";
    wrap.appendChild(b);
    hint("", "");
    b.onclick = async () => {
      b.disabled = true;
      let ok = await wakeAudio(500);
      if (!ok) { rebuildAudio(); ok = await wakeAudio(500); }
      b.remove();
      if (R) hint(LISTEN(), ok ? "" : "No sound right now");
      done();
    };
  });
}

/* The first time a sound comes up, the cat says it once on its own, with the word large on the lane, before the
   demo sings it (drill-ladder board, section 8). This is where a player learns which sound "noo" or "yah" is. For
   a day it was said before every take, after Vocalista; the designer, 2026-11-25: not again at the start of a drill, the
   sound has been shown already. */
async function sayOnce() {
  const S = app.S, syl = R.plan.syl;
  if (S.said.includes(syl)) return;
  S.said.push(syl);
  app.save();
  const el = document.getElementById("say"), skip = document.querySelector(".take-head .skip");
  if (skip) skip.hidden = true;
  const cat = !!demoVoice(R.demoKind).words; // a voice with no words cannot say it: the word is shown, the note is played
  if (el) { el.innerHTML = `<b>${esc(syl)}</b><span>${cat ? "the cat says it once" : "the sound to sing"}</span>`; el.hidden = false; }
  hint("", "");
  R.saying = true;
  try { draw(null, 0); } catch { /* the lane is not ready yet */ }
  R.nodes.push(demoNote(R.demoKind, clock() + 0.12, R.plan.notes[0].midi, 0.7, syl, cat ? { fall: 3 } : {}));
  await new Promise((r) => setTimeout(r, 1250));
  if (!R) return;
  R.saying = false;
  if (el) el.hidden = true;
  if (skip) skip.hidden = false;
  hint(LISTEN(), "");
}
const LISTEN = () => "Listen first";

function micProblem() {
  const props = app.props;
  micBlocked(() => show("take", props), () => show("home"));
}

function stopNodes() { R.nodes.forEach((n) => n && n.stop && n.stop()); R.nodes = []; }
function stop() {
  stopPreview();
  clearTimeout(flowTimer); flowTimer = 0;
  clearTimeout(quickCueTimer); quickCueTimer = 0;
  clearTimeout(quickCueTimer); quickCueTimer = 0;
  if (!R) {
    cancelGrow(!keepMicNext);
    if (!keepMicNext) closeMic();
    return;
  }
  cancelAnimationFrame(R.raf);
  if (R.meterTimer) { clearTimeout(R.meterTimer); R.meterTimer = 0; }
  if (R.paused) R.paused.timers.forEach(clearTimeout);
  stopNodes();
  if (!keepMicNext) {
    setBoost(1);
    holdAudio(false); markAudioStale(); endDrill(); // the next touch makes a fresh sound context (synth.js, "Healing")
    closeMic();
  }
  R = null;
}

function onCount() {
  /* Open the microphone for the count-in and the singing, and hold the take still until it is really open.
     the designer, 2026-11-14: "I'm not sure if it's delayed by the microphone access notification, but sometimes the
     drill feels unsynced after that event". Opening the microphone switches a phone's sound to call mode: the
     sound stops for a moment, and some browsers ask their question again first. The count used to run on through
     all of that, so afterwards sound and picture could be apart. Now the take's clock stands at the first count
     beat, showing Ready, until the microphone is open and the sound's clock is moving again (loop); only then
     does the count go Ready, 3, 2, 1. However long the phone takes, nothing is counted during it. */
  R.clicked = -1;
  /* the demo has played, or was skipped: this drill has been met, and its card will not come up by itself again */
  if (!St.heardDrill(app.S, drillKey(R.plan.drill))) { St.hearDrill(app.S, drillKey(R.plan.drill)); app.save(); }
  /* the microphone is open since before the demo; this is only for one that is not, whatever the reason */
  if (app.S.dev.voice === "mic" && !micReady()) {
    R.hold = { since: wall(), ready: false, a0: 0, w0: 0, told: false };
    const mine = R;
    openMic().then((ok) => {
      /* the take it was opened for is gone: with no take running, the microphone is let go again (another take
         keeps it, its own or this one) */
      if (R !== mine) { if (ok && !R) closeMic(); return; }
      if (!R) return;
      if (!ok) { stop(); micProblem(); return; }
      if (R.hold) { R.hold.ready = true; R.hold.a0 = clock(); R.hold.w0 = wall(); }
    });
  }
  const skip = document.querySelector("[data-act=skip]");
  if (skip) skip.hidden = true;
  const sf = document.getElementById("skip-fab");
  if (sf) sf.hidden = true;
  hideTip();
  /* The one-time bubbles come here, before the singing, one to a take; none comes up while the player sings
     (the designer, 2026-11-24: a quieter singing screen). A climbing drill explains itself first, then the line, then the
     voice, which used to pop up on the first sung note. */
  (R.plan.reps.length > 1 && laneTip("climb", 5000, H - 70)) || laneTip("line", 3500, H - 40) || laneTip("voice", 4000, H - 40);
}

/* a lane tip hangs under the cat's head (or under a given lane height), its arrow pointing up at the line */
function laneTip(id, ms, laneY = null) {
  const lane = document.getElementById("lane");
  if (!lane || !R) return false;
  const k = lane.getBoundingClientRect().height / H;
  return tip(id, lane, { at: "below", x: (R.headX ?? PLAY_X) / W, y: (laneY ?? R.headY + 18) * k + 12, ms });
}

/* ---------- pause (a climbing drill) ----------
   Steps 10 to 12 run for up to a minute, and leaving used to throw the take away. The pause button is in the
   header while such a drill is sung. Paused, the take's clock stands still and no frame is read; "Go on" counts
   3, 2, 1 at the drill's own beat and the take runs on from where it stood, so a note cut in two is finished, not
   started again. The microphone stays open through it (it is still read only while the take runs). */
/* THE SLS TRIAL 己: "That's enough" on the hat, from its second set. The take ends after the sets sung: they are
   judged as at the end, the sets not sung are not in it (take.js cutTake), and it counts as any take does. */
function enoughHere(S, ctx, plan, isFinale) {
  return !isFinale && ctx.zone === "bottom" && plan.reps.length > 1 && !plan.duet && St.trySls(S, "enough");
}
function enough() {
  if (!R || R.paused || R.T.phase !== "sing") return;
  const evs = cutTake(R.T);
  if (!evs) return;
  stopNodes();
  R.plan = R.T.plan;
  const en = document.querySelector("[data-act=enough]");
  if (en) en.hidden = true;
  for (const e of evs) {
    if (e.type === "note-end") onNoteEnd(e.i, e.result);
    else if (e.type === "done") { draw(null, 0); return finish(e.grade); }
  }
}

function pause() {
  if (!R || R.paused || R.T.phase !== "sing") return;
  R.paused = { timers: [] };
  stopNodes();
  /* a first-note cue cut off by the pause is given again */
  const C = R.plan.cues;
  while (R.cue > 0 && C[R.cue - 1].t + C[R.cue - 1].dur > R.T.t) R.cue--;
  /* and so is what is left of the chord under the set (the trial `tryChord`) */
  while (R.underK > 0 && R.under[R.underK - 1].t + R.under[R.underK - 1].dur > R.T.t) R.underK--;
  /* and the judge's call in a duet: the notes of it still to come (playCalls) */
  const calls = R.plan.calls || [];
  while (R.callK > 0 && calls[R.callK - 1].e > R.T.t) R.callK--;
  hint("", "");
  const wrap = document.getElementById("lane-wrap");
  if (!wrap) return;
  const el = document.createElement("div");
  el.className = "paused"; el.id = "paused";
  el.innerHTML = `<b>Paused</b><span>${esc(roundWord(R.plan, roundAt(R.plan, R.T.t)))} · it goes on from here</span><div class="row"><button class="btn" data-a="leave">Leave</button><button class="btn primary" data-a="go">Go on</button></div>`;
  wrap.appendChild(el);
  el.querySelector("[data-a=leave]").onclick = () => { stop(); show("home"); };
  el.querySelector("[data-a=go]").onclick = () => resume();
}
function resume() {
  if (!R || !R.paused || R.paused.going) return;
  R.paused.going = true;
  document.getElementById("paused")?.remove();
  const beat = Math.max(0.5, R.plan.beat), at = clock() + 0.05, mine = R;
  ["3", "2", "1"].forEach((w, k) => {
    click(at + k * beat, k === 2);
    R.paused.timers.push(setTimeout(() => R === mine && countdown(w), k * beat * 1000));
  });
  R.paused.timers.push(setTimeout(() => {
    if (R !== mine) return;
    R.paused = null;
    countdown("");
    R.last = clock(); R.lastW = wall(); R.stall = 0;
  }, 3 * beat * 1000));
}

/* Ready, 3, 2, 1 and then one beat that shows nothing; the first note is the beat after that, with nothing popping
   up at it. the designer, 2026-11-14: "the player has to sing the first note the instant GO appears ... it feels rushed".
   GO used to appear on the first note itself, so it worked as a starting gun: the singer waited for it and was
   late. For one deploy the empty beat said "Breathe"; the designer asked for it to go: "one more beat between the note
   and 1, but we show nothing there". The beat is still heard as the metronome's soft tick (bookTicks). */
function countdown(text, go = false) {
  const el = document.getElementById("countdown");
  if (!el) return;
  el.textContent = text;
  el.style.fontSize = text.length > 5 ? "50px" : "";
  el.className = `countdown${go ? " go" : ""}`;
  void el.offsetWidth; // restart the pop
  el.classList.add("pop");
}

function hint(big, small = "", level = "") {
  const a = document.getElementById("hint-big"), b = document.getElementById("hint-small");
  if (a) { a.textContent = big; a.className = level; }
  if (b) b.textContent = small;
}

const JUDGE_VIEW = { bust: "0 6 300 220", scarf: "0 34 300 220", top: "0 16 300 220" };
/* `Q`: the take whose judge is drawn. The grow beat goes on drawing it after the take itself is over (R is null then). */
function paintJudge(Q = R) {
  const el = document.getElementById("judge");
  if (!el || !Q) return;
  /* the scarf's last four steps hang from the shoulder down to the lap (art garments.js, 2026-12-08): from step 9
     on, the judge is shown as for the top, whole, so the end that grows is in the picture */
  const hang = Q.ctx.zone === "scarf" && (Q.ctx.step || 0) > 8;
  const framing = Q.ctx.zone === "top" || hang ? "torso" : "bust";
  const box = document.createElement("div");
  box.innerHTML = judgeBustSvg({ face: Q.face, place: Q.ctx.place, time: Q.ctx.time, garments: Q.wearing, rainbow: Q.tier >= 3, headItem: St.wearsItem(app.S, Q.ctx.place), framing });
  const svg = box.firstElementChild;
  if (!svg) return;
  /* the judge's box is as wide as the screen: fill it, and if it is shorter than the bust keep the body and its
     garments and lose the sky above the head */
  svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
  /* the bust is framed from the sky down to the chest (0 0 300 220): look a little lower, so more of the scarf and
     the shoulders is in view and less empty sky. The fruit on a full hat still clears the top. */
  /* The look follows the garment being sung: lower still for the scarf, so the scarf itself is in the picture and
     not at its edge, and a little lower for the top, whose first row sat on the strip's lower edge (2026-12-07:
     the play test found the strip showing the face alone, the new piece under the ribbon). */
  const look = hang ? JUDGE_VIEW.top : JUDGE_VIEW[Q.ctx.zone] || JUDGE_VIEW.bust;
  svg.setAttribute("viewBox", look);
  /* The scenery behind the judge is the place's landscape, a picture file since 2026-11-28 (judgeBustSvg). A new face
     comes many times a take; then only the judge is drawn again and the scenery stays, so the picture is never
     taken down and put back while the player sings (on a phone that can show as a flash). */
  const backKey = `${Q.ctx.place}|${Q.ctx.time}|${framing}|${look}`;
  const old = el.firstElementChild, was = old && old.querySelector(".bust-fig"), now = svg.querySelector(".bust-fig");
  const frame = (s) => s.firstElementChild && s.firstElementChild.getAttribute("transform");
  if (was && now && Q.judgeBack === backKey && frame(old) === frame(svg)) was.replaceWith(now);
  else { el.replaceChildren(svg); Q.judgeBack = backKey; }
}

function setFace(face, hold = 0.9) {
  R.faceUntil = R.T.t + hold;
  if (face === R.face) return;
  R.face = face;
  paintJudge();
}

function setLevel(level) {
  const el = document.getElementById("judge-wrap");
  if (el) el.dataset.level = level || "";
}

/* In-gaze miniature Judge reaction tucked at the top-right of the lane, so players see the capybara's
   deadpan comedy reactions without taking their eyes off the incoming notes. */
function paintPeek(face, tag = "") {
  if (!R) return;
  const el = document.getElementById("judge-peek");
  if (!el) return;
  if (face === R.peekFace && tag === R.peekTag) return;
  R.peekFace = face; R.peekTag = tag;
  el.innerHTML = `${faceIconSvg(face, { size: 34 })}${tag ? `<b>${esc(tag)}</b>` : ""}`;
  el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
}

function reactJudge(kind) {
  const wrap = document.getElementById("judge-wrap");
  const pad = document.getElementById("judge-paddle");
  if (!wrap) return;
  wrap.classList.remove("j-nod", "j-wobble");
  void wrap.offsetWidth;
  if (kind === "nod") wrap.classList.add("j-nod");
  else if (kind === "wobble") wrap.classList.add("j-wobble");
  if (pad) {
    if (kind === "score10") { pad.hidden = false; pad.classList.remove("pop"); void pad.offsetWidth; pad.classList.add("pop"); }
    else if (kind === "wobble") pad.hidden = true;
  }
}

function showZoneMeter(text, cls = "", autoHideMs = 0) {
  const el = document.getElementById("zone-meter");
  if (!el) return;
  if (R && R.meterTimer) { clearTimeout(R.meterTimer); R.meterTimer = 0; }
  if (!text) { el.hidden = true; return; }
  el.hidden = false;
  el.className = `zone-meter${cls ? ` ${cls}` : ""}`;
  el.textContent = text;
  if (autoHideMs > 0 && R) {
    const mine = R;
    R.meterTimer = setTimeout(() => { if (R === mine && el) el.hidden = true; }, autoHideMs);
  }
}

function spawnBubble(xRatio = 0.35) {
  const box = document.getElementById("breath-bubbles");
  if (!box || lessMotion()) return;
  const b = document.createElement("i");
  const size = 8 + Math.round(Math.random() * 10);
  b.style.left = `${Math.max(12, Math.min(86, xRatio * 100 + (Math.random() - 0.5) * 8)).toFixed(1)}%`;
  b.style.width = `${size}px`; b.style.height = `${size}px`;
  box.appendChild(b);
  setTimeout(() => b.remove(), 1100);
}

/* Scarf (Agility mode): crisp stepping-stone water ripple + springy upward hop-spark */
function spawnRipple(xRatio, yRatio) {
  const box = document.getElementById("stone-ripples");
  if (!box || lessMotion()) return;
  const xPct = Math.max(10, Math.min(92, xRatio * 100)).toFixed(1);
  const yPct = Math.max(12, Math.min(88, yRatio * 100)).toFixed(1);
  const el = document.createElement("i");
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  box.appendChild(el);
  const hop = document.createElement("b");
  hop.className = "agility-hop";
  hop.style.left = `${xPct}%`;
  hop.style.top = `${yPct}%`;
  hop.textContent = "✦";
  box.appendChild(hop);
  setTimeout(() => { el.remove(); hop.remove(); }, 560);
}

/* Top (Breath mode): one giant shimmering yuzu-bath bubble that grows steadily while holding pitch */
function updateBigBubble(xRatio, yRatio, breathSec, active) {
  const el = document.getElementById("big-bubble");
  if (!el) return;
  if (!active || breathSec < 0.15) {
    if (!el.classList.contains("pop")) el.hidden = true;
    return;
  }
  el.hidden = false;
  el.classList.remove("pop");
  const scale = Math.min(1.85, 0.45 + breathSec * 0.48);
  el.style.left = `${Math.max(14, Math.min(86, xRatio * 100)).toFixed(1)}%`;
  el.style.top = `${Math.max(16, Math.min(82, yRatio * 100 - 11)).toFixed(1)}%`;
  el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
}

function popBigBubble() {
  const el = document.getElementById("big-bubble");
  if (!el || el.hidden) return;
  el.classList.add("pop");
  setTimeout(() => { if (el) { el.hidden = true; el.classList.remove("pop"); } }, 360);
}

/* ---------- the combo ----------
   Notes on the note in a row, across takes, for as long as the app is open (the old drill's rule: a close note
   keeps the run going without adding to it; an off note ends it). */
const STAR = (x, y, s, d) => `<i class="fx-star" style="left:${x}%;top:${y}%;--s:${s};animation-delay:${d}s"><svg viewBox="-10 -10 20 20"><path d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4Z"/></svg></i>`;
const FX = {
  1: () => [[7, 18, 1, 0], [88, 14, .8, .5], [14, 62, .7, 1.1], [84, 58, 1, .3], [30, 8, .6, .8], [70, 6, .7, 1.4]].map((a) => STAR(...a)).join(""),
  2: () => [[10, "♪", 0], [86, "♫", 1.1], [20, "♫", 2.2], [76, "♪", .6], [50, "♪", 1.7]].map(([x, n, d]) => `<i class="fx-note" style="left:${x}%;animation-delay:${d}s">${n}</i>`).join(""),
  4: () => Array.from({ length: 16 }, (_, i) => `<i class="fx-confetti c${i % 5}" style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.29) % 2.4).toFixed(2)}s;--r:${(i * 47) % 360}deg"></i>`).join(""),
};
function paintFx(tier) {
  const el = document.getElementById("fx");
  if (!el) return;
  /* the trial (Dev tools): the run is drawn on the effects layer, in the print's way, over the judge's strip */
  if (R && R.fx && R.dfx.combo) {
    el.innerHTML = "";
    el.dataset.tier = String(tier);
    if (tier <= 0) { if (R.sky) R.sky.end(); R.sky = null; return; }
    const b = el.getBoundingClientRect();
    if (R.sky && !R.sky.done) R.sky.tier = tier;
    else R.sky = R.fx.add(comboSky({ box: { x: b.left, y: b.top, w: b.width, h: b.height }, tier }));
    return;
  }
  let html = "";
  if (tier >= 1) html += FX[1]();
  if (tier >= 2) html += FX[2]();
  if (tier >= 4) html += FX[4]();
  el.innerHTML = html;
  el.dataset.tier = String(tier);
}
function showCombo(n, live = true) {
  const chip = document.getElementById("combo");
  /* the trial `rise` (drill/fun.js riseTier): the sky fills by how much of THIS step has landed, a quarter, a half,
     three quarters, all of it, so every step rises once from its first note to its last; and of the three counters
     of the same run the one in the corner of the note area is left (this chip is put away). With the trial `reveal`
     too, the last rise is the reveal's (finish()). */
  const rise = !!R.fun.rise;
  const tier = rise ? Math.min(riseTier(R.goods, R.plan.notes.length), R.fun.reveal ? 3 : 4) : comboTier(n);
  if (chip) {
    chip.hidden = rise || n < 3;
    chip.dataset.tier = String(tier);
    chip.textContent = `${n} in a row`;
    if (live && n >= 3) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); }
  }
  const fx = document.getElementById("fx");
  if (tier > R.tier) {
    R.tier = tier;
    if (fx) fx.classList.remove("ending"); // a new run can start while the last one is still fading
    paintFx(tier);
    paintJudge();
    if (live && fx && R.fx && R.dfx.combo) {
      /* the trial: a small handful of paper from the judge's head instead of the ring */
      const j = document.getElementById("judge"), r = j && j.getBoundingClientRect();
      if (r && r.width) R.fx.add(paperBurst({ x: r.left + r.width / 2, y: r.top + r.height * 0.22, count: 22 }));
    } else if (live && fx) {
      fx.classList.remove("burst"); void fx.offsetWidth; fx.classList.add("burst");
    }
  } else if (tier < R.tier) {
    R.tier = tier;
    if (fx) {
      fx.classList.add("ending");
      setTimeout(() => {
        if (!R || R.tier > 0) return; // a new run already took over
        fx.classList.remove("ending");
        paintFx(0);
        paintJudge();
      }, 650);
    }
    else paintJudge();
  } else if (!live) {
    paintFx(tier);
  }
}

/* The judge's face for a whole take: one of the three note faces, except that a take in which every note landed
   gets one of the twelve the judge learns in the first garment. During that garment it is the face learned at this
   step (`learned`); nothing on the sheet says so and nothing lists them: an Easter egg (the designer, 2026-11-15). */
function takeFace(mood, learnedAll, learned) {
  if (mood === "good" && learned) return learned.id;
  if (mood !== "good" || !learnedAll) return NOTE_FACE[mood] || "neutral";
  return TUTORIAL_FACES[(app.S.takes.length * 7 + 3) % TUTORIAL_FACES.length].id;
}

function onNoteEnd(i, r) {
  const n = R.plan.notes[i], v = r.verdict;
  const before = app.combo || 0;
  app.combo = nextCombo(before, v);
  R.maxCombo = Math.max(R.maxCombo || 0, app.combo);
  setFace(NOTE_FACE[v], 99); // the face stays until the next note says otherwise
  setLevel(v);
  if (v === "good") R.goods++;
  /* the trial `acting` (drill/fun.js actStage): through a clean run the judge cannot keep its face, an ear first,
     then the head, the eyes, a nod with the beat, and the whole step clean breaks it on the last note. A close note
     holds the face it had; an off note and it pulls itself together (the note's own face, as always). The faces
     change only here, between notes. With the trial `reveal` the last one is the reveal's. */
  let act = -1;
  if (R.fun.acting) {
    R.actRun = v === "good" ? R.actRun + 1 : v === "mid" ? R.actRun : 0;
    if (v === "good") act = Math.min(actStage(R.actRun, R.plan.notes.length), ACT_FACES.length - (R.fun.reveal ? 2 : 1));
    if (v !== "mid") R.act = act;
    if (act >= 0) setFace(ACT_FACES[act], 99);
    const jw = document.getElementById("judge-wrap");
    if (jw) { jw.style.setProperty("--sway", `${(R.plan.beat * 2).toFixed(2)}s`); jw.classList.toggle("j-sway", R.act >= ACT_SWAY && !lessMotion()); }
  }
  showCombo(app.combo);
  R.mood = v === "good" ? "smug" : v === "off" ? "wide" : "squint";
  R.moodUntil = R.T.t + 0.75;
  R.marks.push({ t: (n.s + n.e) / 2, midi: n.midi, type: v === "good" ? "ok" : v === "off" ? "?" : "~" });
  /* No sound at a note's end: what the singer is told of a note is seen (the block, the face, the marks) and
     felt (buzz), never heard. the designer, 2026-12-07, after a day with the glockenspiel back at every note's end: "1 out
     of 5 notes the mic couldn't hear me … turn off the sound effect feedback for if you do right or wrong just
     leave it with the visual feedback". The cue (0.3 to 0.5 s) rang into the start of the next note, where the
     microphone heard it and the self-hearing guard (self.js) dropped frames while it rang. */
  /* Deadpan capybara comedy reactions in gaze + bottom stage + zone celebrations */
  if (v === "good") {
    buzz(app.combo >= 8 ? "medium" : "light");
    /* (the trials: the 10 is the reveal's to hold up, and the judge's own acting is not cut short by it) */
    const pf = act >= 0 ? ACT_FACES[act] : "pleased";
    if (app.combo >= 8 && !R.fun.reveal && act < 0) { paintPeek("score10", `🏆 10`); reactJudge("score10"); }
    else if (app.combo >= 3) { paintPeek(pf, `🔥 ×${app.combo}`); reactJudge("nod"); }
    else { paintPeek(pf, "✓"); }
    if (R.turn) hopTurn();
    if (R.ctx.zone === "scarf") {
      R.agilityRun = (R.agilityRun || 0) + 1;
      spawnRipple((R.headX || PLAY_X) / W, yOf(n.midi) / H);
      /* (the trial `rise`: the run is counted in one place, the corner's face) */
      const run = R.agilityRun >= 3 && !R.fun.rise;
      showZoneMeter(run ? `⚡ ×${R.agilityRun} bouncy!` : `🐾 light hop!`, run ? "gold" : "ok", 900);
    }
    if (R.ctx.zone === "top") popBigBubble();
    /* Hat (Range mode): celebrate breaking personal cleanest high/low note on the spot */
    if (R.ctx.zone === "bottom") {
      const m = Math.round(n.midi), vr = app.S.voice;
      if (vr && vr.bestHigh != null && m > vr.bestHigh) showZoneMeter(`🚩 New high: ${noteName(m)}!`, "gold", 2200);
      else if (vr && vr.bestLow != null && m < vr.bestLow) showZoneMeter(`🚩 New low: ${noteName(m)}!`, "gold", 2200);
    }
  } else if (v === "mid") {
    if (R.ctx.zone === "scarf") R.agilityRun = 0;
    paintPeek("hmm", "~");
  } else {
    if (R.ctx.zone === "scarf") R.agilityRun = 0;
    paintPeek(r.heard < 0.2 ? "ear-flick" : "brow", "🤨");
    reactJudge("wobble");
  }
  /* in tune but let go before half way (take.js, GREEN_SHARE) */
  const word = v === "off" && r.heard < 0.2 ? "Didn’t hear it" : r.short ? "Hold it longer" : NOTE_WORD[v];
  R.flash = { text: `${NOTE_GLYPH[v]} ${word}`, level: v, until: R.T.t + 0.8 };
  const nb = document.getElementById(`nb-${i}`);
  if (nb) {
    nb.classList.remove("locking");
    nb.classList.add(v);
    const fill = document.getElementById(`nbf-${i}`);
    if (fill && v === "good") fill.setAttribute("width", nb.dataset.w || "0");
  }
  /* the trial (Dev tools): a puff from the block's end, where the head is */
  if (nb && R.fx && ((v !== "off" && R.dfx.note) || (v === "off" && R.dfx.miss))) {
    const r = nb.getBoundingClientRect(), x = r.right - Math.min(14, r.width / 3), y = r.top + r.height * 0.35;
    if (v === "off") R.fx.add(puff({ x, y, colours: ["#b9b2a6", "#8f877b", "#d8d2c6"], count: 7, speed: .55, spread: .7, life: [.7, 1.1] }));
    else R.fx.add(puff({ x, y, colours: ["#6fc17c", "#f6efe0", v === "good" ? "#ebb229" : "#f3c95c"], count: v === "good" ? 9 : 5, stars: v === "good" ? 2 : 0 }));
  }
  document.getElementById(`nl-${i}`)?.classList.add("done"); // the mark is drawn above the cat instead
  if (R.prize) prizeSync(); // the trial `prize`: has this note won it, or put it out of reach?
}

/* The metronome runs under the demo and the singing (the designer, 2026-11-13: "add the 節拍器 in the background the
   whole time so when the user is doing their part they can follow it"). Beats are booked a little ahead on
   the audio clock so they do not wobble with the frame rate; R.ticked is the last moment already booked. */
const TICK_AHEAD = 0.12;
function bookTicks() {
  const T = R.T, at = clock();
  /* The count-in (until 2026-11-24: di, di, Di on 3, 2, 1 and a soft tick on an empty beat). the designer, 2026-11-14: "the di di Di with
     3, 2, 1 is not synced". All four clicks used to be booked at once when the count began, at fixed moments of
     the audio clock; the microphone opens at that same moment, and when the phone's sound stumbled then, the
     clicks slid away from the numbers and stayed away. Now each click is booked just before its own beat, from
     where the take's clock is, like the metronome: a stumble can no longer shift the ones after it. */
  if (T.phase === "count") {
    /* 3, 2, 1, Go: the metronome's light tap goes on through the count, on the demo's beat, and each count beat
       has its own click over it, a higher one on Go (the designer, 2026-11-24). The first note is the beat after Go and
       gets the metronome's knock. Nothing else sounds in the count: for a day round one's chord rang from "1"
       through Go, and it confused the player (the designer, 2026-11-25). One exception, a trial behind Dev tools: a take
       whose demo the player turned off has heard nothing, so its count gives the chord and the first note on "1"
       (bookLeadIn, below). */
    const P = R.plan, n = P.countBeats;
    for (let k = (R.clicked ?? -1) + 1; k < n; k++) {
      const tk = -P.beat * (n - k);
      if (tk >= T.t + TICK_AHEAD) break;
      const when = Math.max(at, at + (tk - T.t));
      tick(when, false);
      click(when, k === n - 1);
      R.clicked = k;
    }
  }
  for (const k of ticksIn(T, T.t, T.t + TICK_AHEAD)) {
    const when = at + (k.t - T.t);
    if (when <= R.ticked + 0.02) continue;
    tick(when, k.accent);
    R.ticked = when;
  }
  /* the trials (Dev tools): the first note in the count when the demo is off, and the chord under the singer */
  bookLeadIn(at);
  bookUnder(at);
}

/* The take runs on the audio clock, so what is seen stays with what is heard. But that clock can stand still
   (the phone paused the sound, see synth.js), and a take must never freeze: when the audio clock has not moved
   for a quarter of a second, or the sound is not running, the frame's time comes from the wall clock. */
function loop() {
  if (!R) return;
  const t = clock(), w = wall(), dw = w - R.lastW;
  let d = t - R.last;
  R.stall = d > 0 ? 0 : R.stall + dw;
  if (R.stall > 0.25 || !audioRunning()) d = dw;
  let dt = Math.max(0, Math.min(0.1, d));
  R.last = t; R.lastW = w;
  if (R.hold) {
    /* waiting for the microphone (onCount): released once it is open and the sound's clock has run a little
       since, or after a second and a half if that clock will not move (the wall clock then drives the take) */
    const h = R.hold;
    if (h.ready && (t - h.a0 >= 0.12 || w - h.w0 > 1.5)) {
      R.hold = null; R.stall = 0;
      R.micDelay = audioDelay();
      countdown("Ready"); hint("", tipUp() ? "" : "sing as the notes reach the line");
    } else {
      if (!h.told && w - h.since > 0.8) { h.told = true; hint("", "waiting for the microphone…"); }
      dt = 0;
    }
  }
  if (!R.paused) frame(dt);
  if (R && R.T.phase !== "done") R.raf = requestAnimationFrame(loop);
}

/* One frame: read the voice, advance the take, draw. Also used by window.LC.run() with a fixed dt. */
export function frame(dt) {
  if (!R || !R.started || R.paused) return;
  const T = R.T, P = R.plan;
  /* the auto-singers sing with the picture: the note under the head, which is `T.delay` behind the beat */
  const i = sungIndex(T);
  let v = T.phase === "sing" ? readVoice(sungTime(T), i >= 0 ? P.notes[i] : null, T) : null;
  const heard = v;
  /* the microphone also hears the phone's own bells: a frame that is one of them is not the singer */
  if (v && app.S.dev.voice === "mic" && heardItself(v.midi, notesNear(P.notes, T.t, latOf(T)))) v = null;
  /* the chord under the singer (the trial `tryChord`) is not in that log: while it rings where the microphone can
     hear it, a frame far from every note about now is the chord, not the singer (self.js farFromPhrase) */
  if (v && R.under.length && T.phase === "sing") {
    if (R.underGuard == null) R.underGuard = underHeard();
    if (R.underGuard && underRings(T.t) && farFromPhrase(v.midi, notesNear(P.notes, T.t, latOf(T), UNDER_REACH))) v = null;
  }
  if (T.phase === "sing") R.raw.push([T.t, heard ? heard.midi : null, heard ? heard.conf : 0, heard ? heard.rms : null, !!heard && !v]);
  const evs = stepTake(T, dt, v);
  if (T.phase !== "done") bookTicks();
  for (const e of evs) {
    if (e.type === "demo-note") hint("Listen first", P.reps.length > 1 ? `Then ${P.reps.length} rounds: ${wayWords(P)}` : `${P.drill.name} · ${noteName(P.notes[e.i].midi)}`);
    else if (e.type === "phase" && e.phase === "count") onCount();
    else if (e.type === "beat") { const w = ["3", "2", "1", "Go"][e.k - (P.countBeats - 4)] || ""; countdown(w, w === "Go"); hint("", R.noDemo ? "no demo: the first note, then Go" : tipUp() ? "" : "sing as the notes reach the line"); } // (a one-time tip's bubble sits where this line is: not both)
    else if (e.type === "phase" && e.phase === "sing") {
      hint("Sing", `“${P.syl}”`); hideTip();
      hidePrev(); // the step before this one has had its say (the trial `tryWait`)
      countdown(""); // Go has had its beat (with reduced motion it would not fade by itself)
      const pz = document.querySelector("[data-act=pause]");
      if (pz) pz.hidden = false;
      document.getElementById("take-head")?.classList.add("singing");
    }
    else if (e.type === "note-end") onNoteEnd(e.i, e.result);
    else if (e.type === "done") { draw(v, 0); return finish(e.grade); }
  }
  if (T.phase === "sing") {
    if (R.enough) { const en = document.querySelector("[data-act=enough]"), can = canEnough(P, T.t, T.delay); if (en && en.hidden === can) en.hidden = !can; }
    R.silentFor = v ? 0 : R.silentFor + dt;
    /* where the singer is: the picture's time, `T.delay` behind the beat. The round, its rest and the hints go
       by it; the chords and Go go by the beat */
    const ts = sungTime(T);
    const many = P.reps.length > 1, k = roundAt(P, ts), rep = P.reps[k], resting = many && ts < rep.s && k > 0;
    /* a rest between rounds is not the singer being silent: without this, "Sing out" flashed as every round began */
    if (ts > rep.e || ts < rep.s) R.silentFor = 0;
    if (many) { focusRound(k); playCues(); }
    if (P.duet) { playCalls(); duetView(); }
    /* The rest between two sets counts in as the start of the take does (the designer's 乙 on the simpler-drills board,
       2026-11-28, after "the transition between sets inside the drill is not very clear"): the note area dims, the
       set to come stands over it ("Round 2 of 3 ↑"), and 3, 2, 1, Go come on the beats before it, the two chords on
       "1" as before, Go on the beat before the set. A beat the last note still holds shows nothing, so a short rest
       counts 2, 1, Go. The dimming lifts at Go, so the first note is seen arriving. Until then only Go stood on the
       last beat of a rest. Goes by the beat, as the chords do */
    const kb = roundAt(P, T.t), rb = P.reps[kb], prev = many && kb > 0 ? P.reps[kb - 1] : null;
    let word = "";
    if (prev && T.t > prev.e && T.t < rb.s) {
      const left = Math.ceil((rb.s - T.t) / P.beat - 1e-6);
      if (rb.s - left * P.beat > prev.e - 1e-6) word = ["", "Go", "1", "2", "3"][left] || "";
      if (P.duet && left !== 1) word = ""; // a duet's rest holds the judge's call: only Go, on the beat before the answer
    }
    if (word !== (R.restWord || "")) { R.restWord = word; countdown(word, word === "Go"); }
    /* (in a duet the note area is not dimmed: the judge's call is on it, duetView) */
    if (many) restView(!P.duet && prev && T.t > prev.e && T.t < rb.s - P.beat ? kb : -1, P.reps.filter((r) => T.t >= r.s - P.beat).length);
    /* one thing at a time: a note's verdict, or where the next round starts, or that nothing is heard. "Sing" is
       said as the singing begins and then goes; it used to sit there for the whole take */
    if (R.flash && T.t < R.flash.until) hint(R.flash.text, "", R.flash.level);
    else if (R.calling >= 0) hint("Listen", `then you, from ${noteName(P.notes[P.reps[P.calls[R.calling].rep].i0].midi)}`);
    else if (resting) hint(P.duet ? "Your turn" : dirWords(P, rep), `from ${noteName(P.notes[rep.i0].midi)}`);
    else if (R.silentFor > 1.4 && ts < rep.e) hint("Sing out", "the judge can’t hear you yet"); // never in the rest between rounds
    else if (ts < 1.2 && !R.marks.length) hint("Sing", `“${P.syl}”`);
    else hint("", "");
  }
  if (R.face !== "neutral" && T.t > R.faceUntil) { setFace("neutral", 0); setLevel(""); }
  draw(v, dt);
}

/* light the gutter name of the line the voice is on (within a quarter tone) */
function markGrid(midi) {
  const on = midi == null ? null : Math.round(midi);
  const hit = on != null && Math.abs(midi - on) <= 0.5 && document.getElementById(`gl-${on}`) ? on : null;
  if (hit === R.gridOn) return;
  if (R.gridOn != null) document.getElementById(`gl-${R.gridOn}`)?.classList.remove("on");
  if (hit != null) document.getElementById(`gl-${hit}`).classList.add("on");
  R.gridOn = hit;
}

/* The head follows the voice, but a jump far from the phrase has to last before the head goes there: a
   voice starting a note is often read far too low or too high for a moment. */
function steadyVoice(v, t, notes, lat) {
  if (!v || v.midi == null) { R.jump = null; return null; }
  const near = notes.filter((n) => t - lat >= n.s - 0.5 && t - lat <= n.e + 0.5).map((n) => n.midi);
  const far = near.length && near.every((m) => Math.abs(v.midi - m) > FAR_DRAW);
  if (!far) { R.jump = null; R.headMidi = v.midi; return v.midi; }
  if (!R.jump || Math.abs(R.jump.midi - v.midi) > 1.5) R.jump = { midi: v.midi, since: t };
  if (t - R.jump.since >= OUTLIER_SECONDS) { R.headMidi = v.midi; return v.midi; }
  return R.headMidi ?? null;
}

/* a critically damped spring towards `want`, with time constant tau, stepped finely so a slow frame is fine */
function springHead(want, tau, dt) {
  if (!(dt > 0)) { R.headY = want; R.headV = 0; return; }
  const w = 1 / tau, n = Math.max(1, Math.ceil(dt * 480)), h = dt / n;
  let y = R.headY, v = R.headV || 0;
  for (let i = 0; i < n; i++) { v += (w * w * (want - y) - 2 * w * v) * h; y += v * h; }
  R.headY = y; R.headV = v;
}

function draw(v, dt = 1 / 60) {
  const T = R.T, P = R.plan;
  /* the notes come to the head `T.delay` after their beat while the take is sung (and counted in); in the demo
     they are with the sound */
  const tp = sungTime(T), late = T.t - tp;
  /* the sweep: the chart stands (or moves only once the head is 35 % in) and the head travels; or the head stands
     and the notes scroll (viewAt) */
  const view = viewAt(P, tp), shift = view.origin, hx = view.headX, X = (tau) => shift + tau * R.pxs;
  R.headX = hx;
  const notes = document.getElementById("lane-notes");
  if (notes) notes.setAttribute("transform", `translate(${shift.toFixed(1)} 0)`);
  document.getElementById("lane-labels")?.setAttribute("transform", `translate(${shift.toFixed(1)} 0)`);
  if (P.duet) document.getElementById("lane-calls")?.setAttribute("transform", `translate(${shift.toFixed(1)} 0)`);
  const ph = document.getElementById("playhead");
  if (ph) { ph.setAttribute("x1", hx.toFixed(1)); ph.setAttribute("x2", hx.toFixed(1)); }
  /* What is drawn of the voice (the designer, 2026-11-27: the line was a mess; a line thinner than the note's button,
     that does not hide the note, without the lines that jump up and down; the cat's head shows what is heard).
     For some hours that was a thin FLAT line on each note sung. the designer, the same day: "Inside the note it can show
     the fluctuation of the note, don't need to draw the lines right around the note." So: a thin line that
     follows the voice, drawn only while the voice is inside a note's block (lane-body.js laneInside); nothing
     beside a block or between two; and the head alone says where the voice is. The line lies between the note
     blocks and their labels. Until that day the body was as fat as a block and lay over it.
     The other ways of drawing (Dev tools → lane) still go through laneShape. */
  const voiced = T.frames.map((f) => (f.midi == null || f.conf < 0.5 ? { t: f.t, midi: null } : f));
  /* the line is drawn where it was sung, not where it was heard: back by the delay the matcher measures */
  const measured = T.matcher.offsets.length ? T.matcher.latency : null;
  R.lag = easeLag(R.lag, lagToDraw(measured, R.lagKnown), dt);
  const lag = R.lag;
  const xOf = (t) => X(t - late - lag), mode = app.S.dev.shortBody || "snap";
  const shape = mode === "snap"
    ? { ...laneInside({ frames: voiced, notes: P.notes, off: lag + T.delay, xOf, yOf, half: BLOCK_H / 2 }), threads: [], slim: false, headJoins: false }
    : laneShape({ frames: voiced, notes: P.notes, lat: (measured ?? lag) + T.delay, now: T.t, mode, holds: "snap", xOf, yOf });
  if (T.phase === "demo" || T.phase === "count") {
    const nextY = guideY(T.phase === "demo" ? T.t : 0);
    R.headV = T.phase === "demo" && dt > 0 ? Math.max(-420, Math.min(420, (nextY - R.headY) / dt)) : 0;
    R.headY = nextY;
    R.headBuf.length = 0; R.smoothMidi = null; R.dropT = 0; R.trail.length = 0;
    const tetherEl = document.getElementById("lane-tether");
    if (tetherEl && tetherEl.innerHTML) tetherEl.innerHTML = "";
    const trailEl = document.getElementById("lane-trail");
    if (trailEl) trailEl.setAttribute("points", "");
  }
  else {
    const hv = steadyVoice(v, T.t, P.notes, latOf(T));
    /* a voice off the chart by an octave is shown on the note of the same name */
    const seen = onChart(hv, R.geo.lo - 0.5, R.geo.hi + 0.5);
    R.seenMidi = hv != null ? seen.midi : null;
    const ai = sungIndex(T);
    const activeNote = ai >= 0 ? P.notes[ai] : null;
    const hop = R.ctx.zone === "scarf" ? agilityGapAt(P, tp) : null;
    const slide = R.ctx.zone === "top" ? sustainSlideAt(P, tp) : null;
    let displayMidi = null;
    if (hv != null) {
      R.dropT = 0;
      /* 3-frame median filter rejects single-frame pitch spikes/twitches without adding ramp lag */
      R.headBuf.push(seen.midi);
      if (R.headBuf.length > 3) R.headBuf.shift();
      const sorted = [...R.headBuf].sort((a, b) => a - b);
      displayMidi = sorted[sorted.length >> 1];
      R.smoothMidi = displayMidi;
    } else {
      /* Short dropout hold (< 0.08s) prevents 1-frame unvoiced dips on a note from snapping to guideY;
         in an agility hop or sustain slide ramp, release immediately so the cat glides cleanly along the path. */
      R.dropT += dt;
      if (!hop && !slide && R.dropT < 0.08 && R.smoothMidi != null) displayMidi = R.smoothMidi;
      else { R.headBuf.length = 0; R.smoothMidi = null; }
    }
    let want = displayMidi != null ? yOf(displayMidi) : guideY(tp);
    const bigStep = Math.abs(want - R.headY) > Math.abs(yOf(61) - yOf(60));
    let tau = displayMidi == null ? 0.075 : bigStep ? (R.ctx.zone === "scarf" ? 0.056 : R.ctx.zone === "top" ? 0.058 : LAND) : (R.ctx.zone === "scarf" ? 0.044 : FOLLOW);
    if (hop) {
      /* Agility hop: ride the gentle dotted arc when silent; when singing, add a subtle parabolic lift
         without fighting the player's actual voice pitch so fast transitions never whip back and forth. */
      if (displayMidi == null) {
        want = hop.y;
      } else {
        const apex = Math.min(9, Math.max(4, hop.arc.dx * 0.22));
        want = Math.max(24, want - Math.sin(Math.PI * hop.u) * apex);
      }
      tau = 0.048;
    } else if (slide) {
      /* Sustain legato slide: glide smoothly along the connecting ribbon when silent, or gently ease when voicing */
      if (displayMidi == null) {
        want = slide.y;
      } else {
        const n0 = P.notes[slide.i], n1 = P.notes[slide.i + 1];
        const loM = Math.min(n0.midi, n1.midi) - 3.5, hiM = Math.max(n0.midi, n1.midi) + 3.5;
        if (displayMidi >= loM && displayMidi <= hiM) {
          const wSlide = Math.sin(Math.PI * slide.u) * 0.45;
          want = want * (1 - wSlide) + slide.y * wSlide;
        }
      }
      tau = 0.046;
    }
    springHead(want, tau, dt);
    /* Record smooth visible trajectory trail behind the cat head */
    R.trail.push({ t: tp, y: R.headY });
    while (R.trail.length > 14 || (R.trail.length && tp - R.trail[0].t > 0.22)) R.trail.shift();
    const trailEl = document.getElementById("lane-trail");
    if (trailEl) {
      const pts = R.trail.map((pt) => `${X(pt.t).toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
      trailEl.setAttribute("points", R.trail.length >= 2 ? pts : "");
    }
    /* Live instant pitch lock-in inside the active note block (removes the waiting blind-spot before GREEN_SHARE) */
    const locked = !!(activeNote && hv != null && Math.abs((seen.midi ?? hv) - activeNote.midi) <= 1.0);
    if (activeNote) {
      const nb = document.getElementById(`nb-${ai}`);
      const fill = document.getElementById(`nbf-${ai}`);
      if (nb && fill && !nb.classList.contains("good") && !nb.classList.contains("mid") && !nb.classList.contains("off")) {
        nb.classList.toggle("locking", locked);
        if (locked) {
          const span = Math.max(0.08, activeNote.e - activeNote.s);
          const prog = Math.max(0.08, Math.min(1, (tp - activeNote.s) / span));
          R.liveLock[ai] = Math.max(R.liveLock[ai] || 0, prog);
          const fullW = Number(nb.dataset.w) || 0;
          fill.setAttribute("width", (fullW * R.liveLock[ai]).toFixed(1));
        }
      }
    }
    /* Wordless elastic yarn pitch tether between cat head and active target note */
    const tetherEl = document.getElementById("lane-tether");
    if (tetherEl) {
      if (activeNote && hv != null) {
        const ty = yOf(activeNote.midi), dy = Math.abs(R.headY - ty);
        if (locked || dy <= 6) {
          tetherEl.innerHTML = `<circle cx="${hx.toFixed(1)}" cy="${ty.toFixed(1)}" r="15" fill="none" stroke="#58b878" stroke-width="2.5" opacity=".7"/>`;
        } else {
          tetherEl.innerHTML = `<line x1="${hx.toFixed(1)}" y1="${R.headY.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="#c98e4b" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round" opacity=".82"/><circle cx="${hx.toFixed(1)}" cy="${ty.toFixed(1)}" r="5" fill="#fffdf6" stroke="#c98e4b" stroke-width="2"/>`;
        }
      } else {
        tetherEl.innerHTML = "";
      }
    }
    /* Top (Breath mode): live steady breath seconds + floating hot-spring bubbles + giant growing bubble */
    if (R.ctx.zone === "top") {
      if (locked) {
        R.breathGap = 0;
        R.breathRun += dt;
        if (R.breathRun > R.maxBreathRun) R.maxBreathRun = R.breathRun;
        R.bubbleT -= dt;
        if (R.bubbleT <= 0) { spawnBubble(hx / W); R.bubbleT = 0.26; }
        updateBigBubble(hx / W, R.headY / H, R.breathRun, true);
        const best = app.S.voice?.bestBreath || 0;
        if (R.breathRun >= 0.4) {
          const beatBest = best > 0 && R.breathRun > best;
          showZoneMeter(beatBest ? `🏆 ${R.breathRun.toFixed(1)}s NEW BEST!` : `💨 ${R.breathRun.toFixed(1)}s steady`, beatBest ? "gold" : "ok");
        }
      } else {
        R.breathGap = (R.breathGap || 0) + dt;
        if (R.breathGap > 0.18) {
          R.breathRun = 0;
          updateBigBubble(0, 0, 0, false);
          if (R.breathGap > 0.6) showZoneMeter("");
        }
      }
    }
  }
  markGrid(T.phase === "sing" && v ? R.seenMidi ?? v.midi : v ? v.midi : null);
  /* join the newest end of the line to the head, which eases after the voice */
  const sung = voiced.length && voiced[voiced.length - 1].midi != null;
  const joinTo = (list) => { const l = list[list.length - 1]; if (v && sung && l && hx - l[l.length - 1].x < 4 + lag * R.pxs) l.push({ x: hx, y: R.headY }); };
  joinTo(shape.threads);
  if (shape.headJoins) joinTo(shape.subs);
  let mood = R.mood;
  if (T.t > R.moodUntil) mood = T.phase === "sing" && v ? "sing" : "listen";
  const marks = R.marks.map((m) => ({ x: X(m.t), y: yOf(m.midi) - 26, type: m.type })).filter((m) => m.x > -20);
  const bob = T.phase === "demo" ? Math.sin(T.t * 6) * 1.5 : 0;
  const el = document.getElementById("lane-cat");
  /* the cat's mouth shows the sound: while a demo note sounds, while it waits for the singer, and while it hears one */
  const open = R.saying || (T.phase === "demo" ? currentIndex(T) >= 0 : T.phase === "count" ? true : !!v);
  const mouth = open || P.mouth === "mm" ? P.mouth : null;
  const line = document.getElementById("lane-line");
  if (line) line.innerHTML = laneCatSvg({ subs: shape.subs, threads: shape.slim ? shape.threads : [], slim: shape.slim, thin: true, tail: shape.tail, look: R.g.look, yarn: R.g.yarn, kind: R.g.kind, animal: R.g.animal });
  /* the trial (Dev tools): the head stretches and leans with its speed, and squashes for a moment as it lands */
  let tf;
  if (R.dfx && R.dfx.head && !lessMotion()) {
    const semi = Math.abs(yOf(61) - yOf(60)) || 1, sp = Math.max(-1, Math.min(1, (R.headV || 0) / (semi * 28))), st = Math.abs(sp);
    if ((R.lastSp || 0) > .45 && st < .12) R.squashT = .18;
    R.lastSp = st;
    R.squashT = Math.max(0, (R.squashT || 0) - dt);
    const sq = R.squashT > 0 ? Math.sin((R.squashT / .18) * Math.PI) : 0;
    tf = `rotate(${(sp * 5.5).toFixed(2)}) scale(${(1 - .06 * st + .05 * sq).toFixed(3)} ${(1 + .1 * st - .06 * sq).toFixed(3)})`;
  }
  if (el) el.innerHTML = laneCatSvg({ subs: [], threads: [], head: { x: hx, y: R.headY + bob, dir: 1, tf }, tail: null, look: R.g.look, yarn: R.g.yarn, kind: R.g.kind, animal: R.g.animal, mood, marks, mouth });
  if (R.prize) drawPrize(shift, hx);
  /* The head under the judge's small face in the corner (a voice above the highest note, far to the right): the
     face and the pill under it go pale, so the head is seen through them (the feedback of 2026-12-11, bug 2). */
  const under = hx > W - 112 && R.headY < 96;
  if (under !== !!R.peekAway) {
    R.peekAway = under;
    document.getElementById("judge-peek")?.classList.toggle("away", under);
    document.getElementById("zone-meter")?.classList.toggle("away", under);
  }
}

function wireTouch(root) {
  const lane = $("#lane", root);
  const toMidi = (e) => {
    const r = lane.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * H;
    return R ? R.geo.mid + (MID_Y - y) / R.geo.step : null;
  };
  lane.addEventListener("pointerdown", (e) => { if (app.S.dev.voice !== "touch") return; touchVoice.down = true; touchVoice.midi = toMidi(e); lane.setPointerCapture(e.pointerId); });
  lane.addEventListener("pointermove", (e) => { if (touchVoice.down) touchVoice.midi = toMidi(e); });
  const up = () => { touchVoice.down = false; };
  lane.addEventListener("pointerup", up);
  lane.addEventListener("pointercancel", up);
}

/* ---------- the result ---------- */
/* Every note landed: a handful of paper pieces and stars thrown up from the judge's head on the result, which turn
   over as they come down over it (art/fx.js). the designer picked it on the finer-animation page (2026-11-28); where it goes
   was left to me: the result covers the judge of the singing screen, so the paper comes from the judge's face at the
   top of the result, once it has risen, and falls over the page for two or three seconds without catching a touch.
   Not with less motion. */
function goodBurst(sheetEl) {
  if (!sheetEl || !sheetEl.isConnected) return;
  const face = sheetEl.querySelector(".rhead svg") || sheetEl;
  const r = face.getBoundingClientRect();
  if (r.width) burstOver(r.left + r.width / 2, r.top + r.height * 0.2);
}

function resultLine(grade, mood) {
  const n = grade.notes.length, c = grade.counts;
  if (mood === "good") return "Every note landed. The cat looks smug.";
  if (mood === "mid") return c.good ? `${c.good} of ${n} notes landed. The ${c.mid === 1 ? "other was" : "others were"} close.` : "Close on every note. Nearly there.";
  /* (an off note left a pill in the knitting until the designer took the pills away, 2026-11-28) */
  return c.off === 1 ? "One note got away. It still counts." : `${c.off} notes got away. They still count.`;
}

function milestoneChips(ms, S) {
  const chips = [];
  if (ms.gold) chips.push(`<span class="ms-chip gold">✨ Gold step</span>`);
  if (ms.fin) chips.push(`<span class="ms-chip gold">🧶 A ${esc(ms.fin)} on this row</span>`); // the trial `tryMark`
  if (ms.smoothed) chips.push(`<span class="ms-chip smooth">🧶 Fold smoothed!</span>`);
  if (ms.newBreath && S.voice?.bestBreath >= 1) chips.push(`<span class="ms-chip">🏆 Breath: ${S.voice.bestBreath.toFixed(1)}s</span>`);
  if (ms.newHigh && S.voice?.bestHigh != null) chips.push(`<span class="ms-chip">🚩 New high: ${noteName(S.voice.bestHigh)}</span>`);
  if (ms.newLow && S.voice?.bestLow != null) chips.push(`<span class="ms-chip">🚩 New low: ${noteName(S.voice.bestLow)}</span>`);
  if (ms.newCombo && S.voice?.bestCombo >= 5) chips.push(`<span class="ms-chip">🔥 Best run: ${S.voice.bestCombo}</span>`);
  return chips.length ? `<div class="ms-row">${chips.join("")}</div>` : "";
}

/* THE GROW BEAT (the designer, 2026-12-07: 「要怎麼讓玩家看到貓正在變長 而不是唱完之後跳出去貓就默默的變長」; the designer chose 乙 on the
   board docs/design/longcat-grow.md). After the last note of a counted take of a new step, before any ribbon or
   sheet: the piece just sung (the same strand the result shows, shaped by this take) appears on the note area,
   flies down to the front end of the cat on the judge, and the cat grows by one step where the player is looking;
   the header's measure fills in one mark. It is the same for every counted take, in tune or not: the growth is
   the step's, never the grade's. Nothing here reads the microphone. With reduced motion there is no beat. */
export const GROW_BEAT = { show: 420, fly: 520, grow: 380, frames: 8, hold: 560 };
function growBeat({ J, ctx, grade, spec, wear, land, onLand, done, gold = false, fin = null }) {
  cancelGrow();
  growPending = true;
  const lane = document.getElementById("lane-wrap"), jw = document.getElementById("judge-wrap");
  const alive = () => growPending && app.screen === "take" && document.getElementById("judge-wrap") === jw;
  const later = (ms, fn) => growTimers.push(setTimeout(() => { if (alive()) fn(); }, ms));
  if (!lane || !jw) { growPending = false; land(); return done(); }
  const lr = lane.getBoundingClientRect(), jr = jw.getBoundingClientRect();
  const w = Math.min(230, lr.width * .58), h = w * 90 / 320, x0 = lr.left + lr.width / 2, y0 = lr.top + lr.height * .56;
  const piece = document.createElement("div");
  piece.className = "grow-piece";
  piece.setAttribute("aria-hidden", "true");
  piece.innerHTML = segmentSvg({ shape: grade.shape, folds: [], look: spec.look, yarn: spec.yarn, kind: spec.kind, animal: spec.animal, gold, fin });
  piece.style.cssText = `left:${(x0 - w / 2).toFixed(1)}px;top:${(y0 - h / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`;
  document.body.appendChild(piece);
  /* where the cat's front end is on the screen: the end of the step before this one, in the judge's own picture */
  const frontEnd = () => {
    const fallback = { x: jr.left + jr.width / 2, y: jr.top + jr.height * .55 };
    try {
      const ch = jw.querySelector(".bust-char"), svg = jw.querySelector("svg"), m = ch && ch.getScreenCTM && ch.getScreenCTM();
      if (!m || !svg.createSVGPoint) return fallback;
      const p0 = stepPoint(ctx.zone, Math.max(0, ctx.step - 1)), pt = svg.createSVGPoint();
      pt.x = p0.x; pt.y = p0.y;
      const q = pt.matrixTransform(m);
      if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) return fallback;
      return { x: Math.min(jr.right - 22, Math.max(jr.left + 22, q.x)), y: Math.min(jr.bottom - 16, Math.max(jr.top + 16, q.y)) };
    } catch { return fallback; }
  };
  later(GROW_BEAT.show, () => {
    const t = frontEnd();
    piece.classList.add("fly");
    piece.style.transform = `translate(${(t.x - x0).toFixed(1)}px, ${(t.y - y0).toFixed(1)}px) scale(.3)`;
  });
  const landAt = GROW_BEAT.show + GROW_BEAT.fly;
  later(landAt, () => { piece.remove(); onLand(); });
  /* the cat grows into the step: a few pictures of it, each longer, the last one the step whole (with its hop and sparkles) */
  for (let k = 1; k <= GROW_BEAT.frames; k++) later(landAt + (GROW_BEAT.grow * k) / GROW_BEAT.frames, () => {
    const u = k / GROW_BEAT.frames;
    if (k === GROW_BEAT.frames) return land();
    J.wearing = wear(1 - (1 - u) ** 2.4);
    paintJudge(J);
  });
  later(landAt + GROW_BEAT.grow + GROW_BEAT.hold, () => { growPending = false; growTimers = []; done(); });
}

/* 一 (the trial `reveal`, drill/fun.js celebration): THE END OF A STEP IS A REVEAL. Until now the gold frame and
   "+1 stitch knitted!" (now "The cat grew longer!") came with every counted step, so a step sung well had nothing left to be given. With the
   trial on, the last note is followed by a hold: the judge's face goes blank, the sky round it clears, nothing
   moves for about three quarters of a beat. Then the judge answers, in one of three sizes:
     plain  a nod
     prize  the garment's finish was won: stars and a slow clap
     gold   every note landed: paper, music, the 10 held up
   and only then the piece flies and the cat grows (growBeat), as long as ever and with the same treats: those are
   the step's. The size is said again where the piece lands (landKnit in finish()): the gold frame is the gold
   step's alone, and the plain step's words are plain. Nothing here reads the microphone; no sound is added. With
   reduced motion there is no hold, only the size. The numbers are mine: nobody has felt them. */
export const REVEAL = { hold: 0.75, min: 420, max: 640, show: 560 }; // hold: beats of the step's own tempo, within min..max ms
const REVEAL_FACE = { plain: "nod", prize: "slow-clap", gold: "score10" };
function revealBeat({ J, size, beat, done }) {
  cancelGrow();
  const jw = document.getElementById("judge-wrap");
  if (!jw) return done();
  growPending = true;
  const alive = () => growPending && app.screen === "take" && document.getElementById("judge-wrap") === jw;
  const later = (ms, fn) => growTimers.push(setTimeout(() => { if (alive()) fn(); }, ms));
  const fx = document.getElementById("fx"), pad = document.getElementById("judge-paddle"), peek = document.getElementById("judge-peek");
  /* the hold */
  if (fx) fx.classList.add("ending");
  if (pad) pad.hidden = true;
  jw.dataset.level = "";
  jw.classList.remove("j-sway", "j-nod", "j-wobble", "stitch-glow");
  J.face = "neutral"; J.tier = 0;
  paintJudge(J);
  if (peek) peek.innerHTML = faceIconSvg("neutral", { size: 34 });
  hint("", "");
  const hold = Math.max(REVEAL.min, Math.min(REVEAL.max, beat * REVEAL.hold * 1000));
  later(hold, () => {
    J.face = REVEAL_FACE[size] || "nod"; J.tier = size === "gold" ? 4 : 0;
    paintJudge(J);
    if (peek) { peek.innerHTML = faceIconSvg(J.face, { size: 34 }); peek.classList.remove("pop"); void peek.offsetWidth; peek.classList.add("pop"); }
    if (fx) {
      fx.classList.remove("ending", "burst");
      fx.innerHTML = size === "gold" ? FX[1]() + FX[2]() + FX[4]() : size === "prize" ? FX[1]() : "";
      fx.dataset.tier = size === "gold" ? "4" : size === "prize" ? "1" : "0";
      if (size !== "plain") { void fx.offsetWidth; fx.classList.add("burst"); }
    }
    if (size === "gold" && pad) { pad.hidden = false; pad.classList.remove("pop"); void pad.offsetWidth; pad.classList.add("pop"); }
    if (size === "gold" && J.fx) { const r = jw.getBoundingClientRect(); J.fx.add(paperBurst({ x: r.left + r.width / 2, y: r.top + r.height * 0.22, count: 26 })); }
    if (size !== "gold") { void jw.offsetWidth; jw.classList.add("j-nod"); }
    buzz(size === "gold" ? "success" : size === "prize" ? "medium" : "light");
  });
  later(hold + REVEAL.show, () => { growPending = false; growTimers = []; done(); });
}
/* what the piece's landing says, by the size of the celebration */
const revealWords = (size, fin) => (size === "gold" ? (fin ? `✨ Gold step! The cat grew, and the ${fin}!` : "✨ Gold step! The cat grew longer!") : size === "prize" ? `🐈 The cat grew, and the ${fin}!` : "🐈 The cat grew longer");

function finish(grade) {
  const heardBy = micInfo();
  try { keepTake({ raw: R.raw, plan: R.plan, grade, latency: latOf(R.T), extra: { headDelay: R.T.delay, voice: app.S.dev.voice, mic: heardBy, retake: !!R.retake, sound: audioState(), soundDelay: R.micDelay ?? audioDelay(), ...(R.plan.reps.length > 1 ? { rounds: R.plan.reps.map((r) => [r.i0, r.n, r.shift]) } : {}) } }); } catch { /* debugging aid only */ }
  const { ctx, retake, plan, isFinale, onboardWarmup, maxCombo, maxBreathRun } = R;
  /* did the held notes hold still? read beside the grade, which it does not touch (drill/steady.js) */
  let steady = "", steadyOf = null;
  try { steadyOf = steadiness(R.T.frames, plan, latOf(R.T)); steady = steadyLine(steadyOf); } catch { /* the result does without it */ }
  const S = app.S, real = app.real();
  /* the SLS trials: a natural vibrato on the top's long note, praised and never asked for (乙); a hat take ended
     early (己) */
  const slsWords = [];
  if (!isFinale && ctx.zone === "top" && St.trySls(S, "uphold")) { try { const vl = vibratoLine(vibratoOf(R.T.frames, plan, latOf(R.T))); if (vl) slsWords.push(vl); } catch { /* nothing said */ } }
  if (plan.cut) slsWords.push(`You stopped after set ${plan.cut.sets} of ${plan.cut.of}. That counts.`);
  /* the garment's own finish, if this take won it (drill/finish.js). Only with the trial `tryMark` on: it is then
     kept on the step with the take, drawn and said. With it off nothing is worked out and no save gains a field. */
  const marksOn = St.tryMark(S);
  let finWon = false;
  try { finWon = marksOn && !isFinale && finishOf({ zone: ctx.zone, plan, grade, steady: steadyOf }); } catch { /* nothing won */ }
  if (finWon) grade.fin = true;
  /* what this take found about the delay, for the first notes of the next one (saved below with the take) */
  if (S.dev.voice === "mic" && grade.counted && R.T.matcher.offsets.length) St.keepLag(S, R.T.matcher.latency);
  const learnedAll = St.tutorialDone(S);
  cancelAnimationFrame(R.raf);
  hideTip();
  const props = app.props;
  const before = retake ? St.stepsOf(S, ctx.place, ctx.time, ctx.zone)[ctx.step - 1] : null;
  const out = isFinale
    ? { counted: !!grade.counted, finale: true }
    : retake ? St.retakeStep(S, ctx, grade, real) : St.recordTake(S, ctx, grade, real);
  const smoothed = !!(retake && before?.tuft && !grade.tuft && out.counted);
  /* the SLS trial 丙: the hat's top grows a semitone when the last set's top note was on the note */
  if (out.counted && !isFinale && ctx.zone === "bottom" && St.growHatTop(S, plan, grade)) slsWords.push("Next time the hat climbs one step further.");
  const ms = out.counted
    ? St.recordVoiceMetrics(S, { plan, grade, combo: maxCombo || app.combo || 0, steadySec: maxBreathRun || 0, smoothed, finale: isFinale, real })
    : {};
  /* what the piece and the words show of it (the trial `tryMark`): the gold thread, and the finish by its name */
  const goldShown = marksOn && !!ms.gold, finShown = marksOn && finWon && out.counted ? finishName(ctx.zone) : null;
  if (finShown) ms.fin = finShown;
  /* the stop's own deed for its head charm (content.js CHARM_DEEDS): what this take adds to it. A charm won here
     falls onto the judge's head when Home is next drawn (ui/home.js), and the ribbon or the sheet says so. */
  const charmWon = out.counted && !isFinale && St.noteTakeDeed(S, ctx.place, {
    time: ctx.time, combo: maxCombo || app.combo || 0, steadySec: maxBreathRun || 0, gold: !!ms.gold, own: plan?.drill?.place === ctx.place, retake: !!retake }, real);
  app.save();
  /* Warm the next step's audio in the background while the result shows */
  if (out.counted && !isFinale && plan?.drill) {
    const upcoming = St.nextTake(S, ctx.place);
    if (upcoming) setTimeout(() => warmTakeAudio(upcoming), 40);
  }
  /* Live-knit feedback: the judge below wears the step just sung. `J` is the take's own state, kept for the grow
     beat, which goes on drawing the judge after the take is over. */
  const J = R;
  if (J.prize) settlePrize();
  /* the trials of 2026-12-11: the size of this step's celebration (the reveal), and the stop's animal, which answers */
  const reveal = !!J.fun.reveal && out.counted && !isFinale, size = celebration({ gold: !!ms.gold, fin: !!finShown });
  const turn = J.turn;
  document.getElementById("judge-wrap")?.classList.remove("j-sway");
  const wearNow = (grow) => ["scarf", "top", "bottom"].map((z) => {
    const spec = St.garmentSpec(S, ctx.place, ctx.time, z);
    return z !== ctx.zone ? spec : grow == null ? { ...spec, glow: ctx.step } : { ...spec, grow };
  });
  const landKnit = () => {
    J.wearing = wearNow(null);
    J.judgeBack = ""; // force full judge+garment redraw so the new stitch visibly appears on the capybara!
    paintJudge(J);
    const jw = document.getElementById("judge-wrap");
    /* (the trial `reveal`: the gold frame is the gold step's alone, and the words are the size's) */
    if (jw) { jw.classList.remove("stitch-glow"); void jw.offsetWidth; if (!reveal || size === "gold") jw.classList.add("stitch-glow"); }
    const sp = document.getElementById("stitch-pop");
    if (sp) sp.classList.toggle("plain", reveal && size === "plain");
    /* the stop's animal answers the step, a moment after the piece's own sound (the trial `animal`) */
    if (turn) setTimeout(() => { if (app.screen !== "take") return; hopTurn("answer"); try { tapSound(turn.tap, ctx.place); } catch { /* no call */ } }, 420);
    if (sp) { sp.textContent = reveal ? revealWords(size, finShown) : finShown ? (ms.gold ? `✨ Gold step! The cat grew, and a ${finShown}!` : `🐈 The cat grew, with a ${finShown}!`) : ms.gold ? "✨ Gold step! The cat grew longer!" : "🐈 The cat grew longer!"; sp.hidden = false; sp.classList.remove("pop"); void sp.offsetWidth; sp.classList.add("pop"); }
    /* the measure in the header: this step's mark fills in */
    const seg = document.querySelector("#take-head .psegs i.now");
    if (seg && !retake) { seg.classList.remove("now"); seg.classList.add("done", "tick"); }
  };
  /* a new step grows where the player can watch (growBeat); a step sung again, or a player who asked for less
     motion, gets the judge as it now is at once */
  const grows = out.counted && !isFinale && !retake && !lessMotion();
  if (out.counted && !isFinale) {
    J.face = takeFace(smoothed ? "good" : takeMood(grade), learnedAll, !retake && out.learned);
    /* (with the trial `reveal` the judge holds still first and nothing lands yet: revealBeat, below) */
    if (reveal && !lessMotion()) { /* held */ } else if (grows) paintJudge(J); else landKnit();
  }
  const outcome = retake ? props.outcome : out;
  const name = isFinale ? `${placeById(ctx.place).name} Melody` : garmentName(ctx.time, ctx.zone);
  R = null;
  let landed = false; // the grow beat has played the take's sound, at the moment the piece lands
  const rest = () => {

  const releaseMic = () => {
    keepMicNext = false;
    setBoost(1);
    closeMic();
    holdAudio(false); markAudioStale(); endDrill();
  };

  if (!out.counted) {
    releaseMic();
    /* nothing heard: it doesn't count and nothing is lost; the second time in a row, offer the microphone test */
    app.silentRuns = (app.silentRuns || 0) + 1;
    const el = sheet(`<h3>It didn’t hear that.</h3>
      <p class="muted">${retake ? "This one doesn’t count. The step you sang before stays." : "The microphone didn’t pick up any voice. This take doesn’t count, and nothing is lost."}</p>
      <div class="row"><button class="btn primary" data-a="again">Sing again</button><button class="btn" data-a="ok">${retake ? "Keep the first one" : "Home"}</button></div>
      ${app.silentRuns >= 2 ? `<button class="btn ghost" data-a="test">Test the microphone</button>` : ""}`, { dismissable: false });
    el.querySelector("[data-a=again]").onclick = () => { closeSheet(true); show("take", props); };
    el.querySelector("[data-a=ok]").onclick = () => { closeSheet(true); retake ? accept(ctx, outcome) : show("home"); };
    const t = el.querySelector("[data-a=test]");
    if (t) t.onclick = () => { closeSheet(true); show("home"); openMicTest(); };
    return;
  }
  app.silentRuns = 0;
  const mood = takeMood(grade);

  /* 🎵 Celebratory Finale Melody Result */
  if (isFinale) {
    releaseMic();
    chime([523, 659, 784, 1046]);
    placeSfx(ctx.place, ctx.time, "hit", 0.9);
    const el = sheet(`
      <div class="rhead">${faceIconSvg("score10", { size: 58 })}<div><p class="eyebrow">Closing melody · ${esc(placeById(ctx.place).name)}</p><h3>${esc(plan.finaleMeta?.title || "Melody")} sung!</h3></div></div>
      <p class="muted">${esc(plan.finaleMeta?.note || "A warm tune to close this knit.")}</p>
      <div class="note-dots"><span>${grade.notes.map((r) => `<i class="nd ${r.verdict}">${NOTE_GLYPH[r.verdict]}</i>`).join("")}</span></div>
      ${milestoneChips(ms, S)}
      <div class="row"><button class="btn" data-a="again">Sing melody again</button><button class="btn primary" data-a="home">Home</button></div>`, { dismissable: false });
    setTimeout(() => goodBurst(el), 360);
    el.querySelector("[data-a=again]").onclick = () => { closeSheet(true); show("take", { ctx, carded: true }); };
    el.querySelector("[data-a=home]").onclick = () => { closeSheet(true); show("home"); };
    return;
  }

  const nt = !outcome?.garmentDone && !outcome?.timeDone && ctx.back !== "wardrobe" ? St.nextTake(S, ctx.place) : null;
  const onward = nt && nt.time === ctx.time && nt.zone === ctx.zone && nt.step > ctx.step ? nt : null;
  const keyfix = grade.counts.off * 2 >= grade.notes.length;

  /* 🌸 FTUE Beat 6 -> Beat 7: after the player's very first guided drill, bring them straight back to Home
     so they see the bare-furred cat visibly grow around the judge and learn to dress it in yarn! */
  if (S.ftue === "sing" && !retake) {
    releaseMic();
    St.setFtue(S, "dress");
    app.save();
    buzz("success");
    chime([523, 659, 784]);
    const el = sheet(`
      <div class="rhead">${faceIconSvg(mood === "good" ? "pleased" : "ear-flick", { size: 58 })}<div><p class="eyebrow">First row sung · 1 / ${STEPS}</p><h3>You made it grow!</h3></div></div>
      <p class="muted">Your voice just made your cat a little longer around the judge. Let’s head back to the hot spring to see what happened.</p>
      ${milestoneChips(ms, S)}
      <button class="btn primary big" data-a="see">See the judge at Home →</button>`, { dismissable: false });
    setTimeout(() => goodBurst(el), 340);
    el.querySelector("[data-a=see]").onclick = () => { closeSheet(true); accept(ctx, outcome); };
    return;
  }

  /* ⚡ Fast-start Onboarding Warmup Result: celebrated immediately, offers optional range tune */
  if (onboardWarmup) {
    releaseMic();
    chime([523, 659, 784]);
    const el = sheet(`
      <div class="rhead">${faceIconSvg(mood === "good" ? "pleased" : "ear-flick", { size: 58 })}<div><p class="eyebrow">First step done · 1 / ${STEPS}</p><h3>Nice first hum!</h3></div></div>
      <p class="muted">Your voice just made the scarf cat a little longer. Want to measure your exact voice range so every drill sits right where you’re comfortable?</p>
      ${milestoneChips(ms, S)}
      <div class="row onward">
        <button class="btn" data-a="range">Measure range</button>
        <button class="btn primary" data-a="next">${onward ? `Keep singing · Step ${onward.step}` : "Home"}</button>
      </div>`, { dismissable: false });
    setTimeout(() => goodBurst(el), 360);
    el.querySelector("[data-a=range]").onclick = () => { closeSheet(true); show("range", { from: "warmup" }); };
    el.querySelector("[data-a=next]").onclick = () => { closeSheet(true); if (onward) show("take", { ctx: onward }); else show("home"); };
    return;
  }

  /* ⚡ Flow Mode Ribbon (Steps 1–11): keeps mic warm and auto-advances across all intermediate steps;
     only the final step (Step 12 garment completion), retakes, or keyfix open the full result sheet! */
  /* a head charm just won stops the run, so the player goes Home and sees it fall */
  const flowEligible = S.settings.flowMode !== false && !retake && onward && ctx.step < STEPS && !keyfix && !charmWon;
  if (flowEligible) {
    keepMicNext = true;
    if (landed) { /* its sound was the piece landing */ }
    else if (mood === "good") { chime(); placeSfx(ctx.place, ctx.time, "hit", 0.7); }
    else placeSfx(ctx.place, ctx.time, mood === "off" ? "miss" : "hit", 0.6);
    /* The ribbon's first line is how the step was sung, alone and short: "5/5 on the note". It used to be the
       end of a longer line and was cut off beside the three buttons on a phone ("Gold stitch! · 5/…"; the feedback
       of 2026-12-11, bug 1). What the step did is on the line under it, which wraps. It says the cat grew, which
       is what the player sees: no stitch is drawn anywhere (the designer, 2026-12-11: 「改成說貓變長」). */
    const sung = `${grade.counts.good}/${grade.notes.length} on the note`;
    const knitted = `${ms.gold ? "✨ Gold step" : `Step ${ctx.step}`}: the cat grew${finShown ? ` + a ${finShown}` : ""}${slsWords.length ? ` · ${slsWords.join(" ")}` : ""}`;
    /* The trial `tryWait` (the designer, 2026-12-10: 乙一): no ribbon counting down. The cat has grown; the next step's take
       begins now, and what the ribbon said rides along while its demo plays (paintPrev). A drill met for the first
       time still shows its card first. */
    if (St.tryWait(S)) {
      keepMicNext = true;
      return show("take", { ctx: { ...onward, ...(ctx.back ? { back: ctx.back } : {}) }, keepMic: true,
        prev: { ctx, outcome,
          line: `${ms.gold ? "✨ " : ""}Step ${ctx.step} · ${grade.counts.good}/${grade.notes.length} on the note`,
          sub: [goldShown ? "gold thread" : "", finShown ? `a ${finShown}` : "", out.treats?.got ? `+${out.treats.got} treats` : "", ...slsWords].filter(Boolean).join(" · ") } });
    }
    const rib = document.getElementById("flow-ribbon");
    if (rib) {
      /* the ribbon sits on the note area's lower edge, clear of the judge: the piece just knitted is not under it */
      const jw = document.getElementById("judge-wrap");
      if (jw) rib.style.bottom = `${Math.max(12, Math.round(window.innerHeight - jw.getBoundingClientRect().top + 8))}px`;
      const flowMs = ctx.step >= 4 ? 3200 : 2400;
      rib.style.setProperty("--flow-sec", `${(flowMs / 1000).toFixed(1)}s`);
      const treatTxt = out.treats?.got ? ` · +${out.treats.got} treats` : "";
      const goNext = () => {
        clearTimeout(flowTimer); flowTimer = 0;
        clearTimeout(quickCueTimer); quickCueTimer = 0;
        keepMicNext = true;
        show("take", { ctx: { ...onward, ...(ctx.back ? { back: ctx.back } : {}) }, keepMic: true });
      };
      rib.innerHTML = `
        <div class="flow-top">
          ${faceIconSvg(takeFace(mood, learnedAll, out.learned), { size: 42 })}
          <div class="flow-copy">
            <b>${esc(sung)}</b>
            <span>${esc(knitted)} · next: step ${onward.step}${treatTxt}</span>
          </div>
          <div class="flow-acts">
            <button class="btn small" data-fa="again" aria-label="Sing again">↻</button>
            <button class="btn small primary" data-fa="next">Next ▶</button>
            <button class="btn small ghost" data-fa="stop">Stop</button>
          </div>
        </div>
        <div class="flow-bar"><i></i></div>`;
      rib.hidden = false;
      rib.querySelector("[data-fa=next]").onclick = goNext;
      rib.querySelector("[data-fa=again]").onclick = () => {
        clearTimeout(flowTimer); flowTimer = 0;
        clearTimeout(quickCueTimer); quickCueTimer = 0;
        keepMicNext = true;
        show("take", { ctx, retake: true, outcome, keepMic: true });
      };
      rib.querySelector("[data-fa=stop]").onclick = () => {
        clearTimeout(flowTimer); flowTimer = 0;
        clearTimeout(quickCueTimer); quickCueTimer = 0;
        releaseMic();
        accept(ctx, outcome);
      };
      flowTimer = setTimeout(goNext, flowMs);
      return;
    }
  }

  /* Full Result Sheet (Step 12 garment completion, retakes, keyfix, or Flow Mode off) */
  releaseMic();
  let line = resultLine(grade, mood);
  if (smoothed) line = `🧶 Fold smoothed out! The cat purrs.`;
  if (smoothed) { buzz("success"); chime([523, 659, 784, 1046]); placeSfx(ctx.place, ctx.time, "hit", 0.9); }
  else if (landed) { /* its sound was the piece landing */ }
  else if (mood === "good") { buzz("success"); chime(); placeSfx(ctx.place, ctx.time, "hit", 0.8); }
  else placeSfx(ctx.place, ctx.time, mood === "off" ? "miss" : "hit", 0.7);

  const g = St.garmentSpec(S, ctx.place, ctx.time, ctx.zone);
  const legend = S.takes.filter((t) => t.counted).length <= 3;
  const placeName = placeById(ctx.place).name;
  const el = sheet(`
    <div class="rhead">${faceIconSvg(takeFace(smoothed ? "good" : mood, learnedAll, !retake && out.learned), { size: 56 })}<div><p class="eyebrow">${retake ? "Sung again" : "Done"} · ${esc(name)} ${ctx.step} / ${STEPS}</p><h3>${esc(line)}</h3></div></div>
    ${milestoneChips(ms, S)}
    <div class="seg${smoothed ? " seg-smoothed" : ""}${ms.gold ? " seg-gold" : ""}">${segmentSvg({ shape: grade.shape, folds: grade.folds, look: g.look, yarn: g.yarn, kind: g.kind, animal: g.animal, gold: goldShown, fin: finShown })}</div>
    <div class="note-dots${plan.reps.length > 1 ? " rounds" : ""}" role="img" aria-label="${grade.counts.good} on the note, ${grade.counts.mid} close, ${grade.counts.off} off the note">${plan.reps.map((rep) => `<span>${grade.notes.slice(rep.i0, rep.i0 + rep.n).map((r) => `<i class="nd ${r.verdict}">${NOTE_GLYPH[r.verdict]}</i>`).join("")}</span>`).join("")}</div>
    ${legend ? `<p class="note-key"><i class="nd good">✓</i> on the note <i class="nd mid">~</i> close <i class="nd off">?</i> off the note</p>` : ""}
    ${steady ? `<p class="steady-line">${esc(steady)}</p>` : ""}
    ${slsWords.map((w) => `<p class="steady-line">${esc(w)}</p>`).join("")}
    ${treatLine(out.treats)}
    ${charmWon ? `<div class="charm-won"><p>🎁 You’ve won this stop’s head charm.</p><button class="btn primary" data-a="charm">See it at Home →</button></div>` : ""}
    ${onward
      ? `<div class="row onward"><button class="btn again" data-a="retake" aria-label="Sing this step again" title="Sing this step again">↻</button><button class="btn primary" data-a="next">Next step · ${onward.step} of ${STEPS}</button></div>
    <button class="linkish stop-here" data-a="ok">Stop here</button>`
      : outcome?.garmentDone
      ? `<div class="row"><button class="btn" data-a="finale">🎵 ${esc(placeName)} melody</button><button class="btn primary" data-a="ok">Keep it</button></div>`
      : `<div class="row"><button class="btn" data-a="retake">Sing this step again</button><button class="btn primary" data-a="ok">Keep it</button></div>`}
    ${keyfix ? `<p class="keyfix" id="keyfix">Felt out of reach? <button data-a="lower" ${S.settings.nudge <= -5 ? "disabled" : ""}>Lower the key</button> · <button data-a="higher" ${S.settings.nudge >= 5 ? "disabled" : ""}>Raise the key</button></p>` : ""}`, { dismissable: false });
  el.querySelector("[data-a=ok]").onclick = () => { closeSheet(true); accept(ctx, outcome); };
  const ch = el.querySelector("[data-a=charm]");
  if (ch) ch.onclick = () => { closeSheet(true); accept(ctx, outcome); };
  /* once the result has risen (it covers the judge on the singing screen), the paper comes from the judge on it */
  if (mood === "good" || smoothed) setTimeout(() => goodBurst(el), 380);
  const on = el.querySelector("[data-a=next]");
  if (on) on.onclick = () => { closeSheet(true); show("take", { ctx: { ...onward, ...(ctx.back ? { back: ctx.back } : {}) } }); };
  const ret = el.querySelector("[data-a=retake]");
  if (ret) ret.onclick = () => { closeSheet(true); show("take", { ctx, retake: true, outcome }); };
  const fin = el.querySelector("[data-a=finale]");
  if (fin) fin.onclick = () => { closeSheet(true); show("take", { ctx: { place: ctx.place, time: ctx.time, zone: ctx.zone, step: STEPS, finale: true, seed: `${ctx.place}.${ctx.time}.${ctx.zone}` }, carded: true }); };
  const key = (d) => {
    S.settings.nudge = Math.max(-5, Math.min(5, S.settings.nudge + d));
    app.save();
    const n = S.settings.nudge;
    el.querySelector("#keyfix").textContent = `Key ${n > 0 ? "+" : ""}${n}: every drill is a semitone ${d < 0 ? "lower" : "higher"} now. Change it back in Settings.`;
  };
  el.querySelector("[data-a=lower]")?.addEventListener("click", () => key(-1));
  el.querySelector("[data-a=higher]")?.addEventListener("click", () => key(1));
  if (grade.counts.off > 0) setTimeout(() => tip("fold", el.querySelector(".seg"), { at: "below", x: 0.6 }), 380);
  };
  /* a take's own sounds wait for the sheets that have their own (the first take ever, the fast-start warm-up) */
  const ownSound = (S.ftue === "sing" && !retake) || onboardWarmup;
  const held = reveal && !lessMotion();
  const grow = () => growBeat({
    J, ctx, grade, spec: St.garmentSpec(S, ctx.place, ctx.time, ctx.zone), wear: wearNow, land: landKnit, gold: goldShown, fin: finShown,
    onLand: () => {
      buzz(ownSound ? "light" : "medium");
      if (ownSound) return;
      landed = true;
      const mood = takeMood(grade);
      if (mood === "good") { chime(); placeSfx(ctx.place, ctx.time, "hit", 0.75); }
      else placeSfx(ctx.place, ctx.time, mood === "off" ? "miss" : "hit", 0.6);
    },
    done: rest,
  });
  /* the reveal first (the trial), then the piece flies; a step sung again has no piece: it lands where it is */
  const onward2 = () => { if (grows) return grow(); if (held) landKnit(); rest(); };
  if (held) return revealBeat({ J, size, beat: plan.beat, done: onward2 });
  onward2();
}

/* After "Keep it": a finished place plays the completion beat; a finished garment asks for the next one. */
function accept(ctx, outcome) {
  if (outcome?.timeDone) return show("beat", { place: ctx.place, time: outcome.timeDone });
  if (outcome?.garmentDone) {
    /* a head charm won by this garment falls onto the judge first (ui/home.js); the picker waits for it to land */
    const charm = St.itemWon(app.S, ctx.place) && !St.itemSeen(app.S, ctx.place);
    show("home", { glow: { zone: ctx.zone, step: ctx.step }, noAutoPick: true, unlockedSky: outcome.unlockedSky || null });
    const nm = garmentName(ctx.time, ctx.zone).toLowerCase();
    const skyMsg = outcome.unlockedSky === "golden" ? " Golden hour & 3 patterned yarns unlocked!" : outcome.unlockedSky === "night" ? " Night sky & 3 Nordic yarns unlocked!" : "";
    return setTimeout(() => app.screens.home.openPicker?.({ after: `The ${nm} is on.${skyMsg}`, tipText: `The ${nm} is in the Wardrobe now.` }), charm ? 3000 : 600);
  }
  /* a step sung again from the Wardrobe goes back there */
  if (!outcome && ctx.back === "wardrobe") return show("wardrobe");
  show("home", { glow: { zone: ctx.zone, step: ctx.step }, unlockedSky: outcome?.unlockedSky || null });
}

app.screens.take = { render, fullscreen: true, leave: () => stop() };

/* Test hook: step the running take by hand when animation frames are throttled. */
export function runFrames(seconds, fps = 60) {
  for (let k = 0; k < seconds * fps && R && R.T.phase !== "done"; k++) frame(1 / fps);
  if (R) { R.last = clock(); R.lastW = wall(); R.stall = 0; }
  return R ? R.T.phase : "done";
}
export const running = () => R;

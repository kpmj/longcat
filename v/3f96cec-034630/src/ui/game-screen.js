/* Full-Screen Production Game Mode Screen ("game"):
   Edge-to-edge 100dvh full-screen layout matching Drill (take-screen.js):
   - Band 1: Slim woodblock header with 12-segment garment progress bar, Tune sheet & live Mic pill
   - Band 2: Full-bleed edge-to-edge playfield (flex: 1) across all 5 voice mechanics + in-gaze Judge peek
   - Band 3: Full-width living Judge stage at the bottom with zero-flash .bust-fig expression swaps,
     ACT_FACES progression, j-nod / j-wobble / j-sway motion, floating "10" paddle & Combo Sky (stars/notes/rainbow/confetti)!
   - Post-stage Result Bottom Sheet with real progression, Treats, and full-screen synced Real-Voice Replay. */
import { app, show, sheet, closeSheet, esc, $, $$, shownTime, paintDock } from "./app.js";
import * as St from "../state.js";
import { STEPS, placeById, garmentName } from "../content.js";
import { ACT_FACES, ACT_SWAY } from "../drill/fun.js";
import {
  openMic,
  closeMic,
  readMic,
  micReady,
  startVoiceClip,
  stopVoiceClip,
  voiceClipInfo,
  playVoiceClip,
  stopVoiceClipPlayback,
  clearVoiceClip,
} from "../audio/mic.js";
import { audioContext, now, demoNote, pianoChord, preparePiano, chime, heardItself } from "../audio/synth.js";
import { noteName } from "../audio/pitch.js";
import { buzz } from "./haptic.js";
import { judgeBustSvg, faceIconSvg } from "../art/index.js";
import { burstOver, lessMotion } from "../art/fx.js";
import { catHead, COATS } from "../art/print/cat.js";
import { inked } from "../art/print/light.js";
import { PICTURES } from "../art/pictures.js";
import {
  GATE_PRESETS,
  TWINKLE_LANES,
  createVoiceGate,
  normalizeThreeToneProfile,
  threeToneBoundaries,
  snapThreeLane,
  stepWindMomentum,
  sirenLiftTarget,
  matchSecretSong,
} from "./hum-proto.js";
import {
  createBobberState,
  stepBobberPhysics,
  createFreezeState,
  stepFreezeState,
  evaluateRhythmToken,
  buildEchoPhrases,
} from "./game-modes.js";

const CAT_SOUL_SVG = inked(catHead(0, 0, 0.82, "normal", 1, COATS.ginger, "point"));
const W = 390, H = 310;
const LOOM_Y = [78, 152, 226];
const PENTA = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2];
const LANE_COLORS = ["#e05a47", "#eab034", "#4b83b8"];
const CAL_STORAGE_KEY = "lc_proto_cal_v35";
const JUDGE_VIEW = { bust: "0 6 300 220", scarf: "0 34 300 220", top: "0 16 300 220" };

/* Same twinkling stars, floating musical notes & confetti sky as Drill (take-screen.js) */
const STAR_FX = (x, y, s, d) => `<i class="fx-star" style="left:${x}%;top:${y}%;--s:${s};animation-delay:${d}s"><svg viewBox="-10 -10 20 20"><path d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4Z"/></svg></i>`;
const COMBO_FX = {
  1: () => [[7, 18, 1, 0], [88, 14, .8, .5], [14, 62, .7, 1.1], [84, 58, 1, .3], [30, 8, .6, .8], [70, 6, .7, 1.4]].map((a) => STAR_FX(...a)).join(""),
  2: () => [[10, "♪", 0], [86, "♫", 1.1], [20, "♫", 2.2], [76, "♪", .6], [50, "♪", 1.7]].map(([x, n, d]) => `<i class="fx-note" style="left:${x}%;animation-delay:${d}s">${n}</i>`).join(""),
  4: () => Array.from({ length: 16 }, (_, i) => `<i class="fx-confetti c${i % 5}" style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.29) % 2.4).toFixed(2)}s;--r:${(i * 47) % 360}deg"></i>`).join(""),
};

export const GAME_MECHANICS = [
  { id: "loom",   icon: "🧶", short: "Loom" },
  { id: "glide",  icon: "🪂", short: "Glide" },
  { id: "bobber", icon: "🎣", short: "Bobber" },
  { id: "freeze", icon: "🙈", short: "Freeze" },
  { id: "echo",   icon: "🥁", short: "Echo" },
];

const STEP_ROTATION = ["loom", "glide", "bobber", "freeze", "echo"];

const RESIDENT_FRIENDS = {
  onsen:         { name: "Snow Monkey",  href: () => PICTURES.onsen?.monkey?.href },
  teaterrace:    { name: "Tea Tanuki",   href: () => PICTURES.teaterrace?.animal?.href },
  shrine:        { name: "Shrine Fox",   href: () => PICTURES.shrine?.animal?.href },
  kitevalley:    { name: "Sky Momonga",  href: () => PICTURES.kitevalley?.animal?.href },
  sunflower:     { name: "Hedgehog",     href: () => PICTURES.sunflower?.animal?.href },
  harbourmarket: { name: "Chef Shiba",   href: () => PICTURES.harbourmarket?.animal?.href },
  rainyeaves:    { name: "Rain Frog",    href: () => PICTURES.rainyeaves?.animal?.href },
  bookterrace:   { name: "Bookshop Owl", href: () => PICTURES.bookterrace?.animal?.href },
  jungle:        { name: "Forest Bird",  href: () => PICTURES.jungle?.["bird-1"]?.href },
  station:       { name: "Station Bell", href: () => PICTURES.station?.chime?.href || PICTURES.onsen?.monkey?.href },
};

/* Cycles through all 5 distinct voice gameplay mechanics across steps so no stage ever feels repetitive! */
export function stageSpecFor(ctx, overrideMech = null) {
  const place = ctx?.place || "onsen";
  const step = Math.max(1, Number(ctx?.step) || 1);
  const friend = RESIDENT_FRIENDS[place] || RESIDENT_FRIENDS.onsen;
  const validOverride = GAME_MECHANICS.some((m) => m.id === overrideMech) ? overrideMech : null;
  const mech = validOverride || STEP_ROTATION[(step - 1) % STEP_ROTATION.length];

  if (mech === "loom") {
    const idx = Math.floor((step - 1) / 5) % 3;
    if (idx === 0) {
      return {
        mech: "loom",
        variant: "boss",
        bg: "#fffdf6",
        title: `${friend.name} Toss`,
        badge: "🧶 3-String Loom",
        goal: `Hum High, Mid & Low to catch spools, dodge ${friend.name}'s fireballs, and fill 3 colors for Fever!`,
      };
    }
    if (idx === 1) {
      return {
        mech: "loom",
        variant: "twinkle",
        bg: "#fffdf6",
        title: "Starlight Secret Melody",
        badge: "🌟 Secret Song Loom",
        secretTitle: "Twinkle Twinkle Little Star",
        secretLanes: TWINKLE_LANES,
        goal: "Hint: hum the relative melody of a famous bedtime star song in ANY key to dodge every fireball!",
      };
    }
    return {
      mech: "loom",
      variant: "clouds",
      bg: "#fffdf6",
      title: "Breath Clouds & Ribbons",
      badge: "🧶 3-String Loom",
      goal: "Hold steady on yarn ribbons, and stay quiet to glide smoothly through blue breath clouds!",
    };
  }

  if (mech === "glide") {
    const gIdx = Math.floor((step - 1) / 5) % 3;
    if (gIdx === 0) {
      return {
        mech: "glide",
        variant: "hills",
        bg: "#1d2b44",
        title: "Thermal Glide Hills",
        badge: "🪂 Wind Glider",
        goal: "Slide your voice up (woo~↗) & down (ah~↘) along the wind rails to open your cape and light pearls!",
      };
    }
    if (gIdx === 1) {
      return {
        mech: "glide",
        variant: "canyon",
        bg: "#1d2b44",
        title: "Cloud Canyon Launch",
        badge: "🪂 Wind Glider",
        goal: "Slide upward on the ramp to fill Wind Boost, launch across the canyon, and ring the golden bell!",
      };
    }
    return {
      mech: "glide",
      variant: "coaster",
      bg: "#1d2b44",
      title: "S-Wave Sky Coaster",
      badge: "🪂 Wind Glider",
      goal: "Slide smoothly up and down the S-wave in one breath to perform a 360° mid-air barrel roll!",
    };
  }

  if (mech === "bobber") {
    const darty = step >= 6;
    return {
      mech: "bobber",
      variant: darty ? "darty" : "calm",
      bg: "#eaf5f9",
      title: darty ? "Playful Fish Tension" : "Voice Tension Fishing",
      badge: "🎣 Volume Bobber",
      goal: "Pitch doesn't matter! Sing LOUDER to lift the yarn box, SOFTER to hover, QUIET to drop — keep the fish inside!",
    };
  }

  if (mech === "freeze") {
    const quick = step >= 7;
    return {
      mech: "freeze",
      variant: quick ? "quick" : "classic",
      bg: "#eef6ea",
      title: `Red Light, ${friend.name}!`,
      badge: "🙈 Sprint & Freeze",
      goal: `Make ANY steady sound on GREEN to stretch toward the yarn — FREEZE instantly when ${friend.name} turns around!`,
    };
  }

  const sync = step >= 8;
  return {
    mech: "echo",
    variant: sync ? "syncopated" : "classic",
    bg: "#fcf5e3",
    title: `${friend.name} Rhythm Echo`,
    badge: "🥁 Rhythm Echo",
    goal: `Pitch-free! Listen to ${friend.name}'s rhythm, then reply with taps, holds, or silly sounds on the beat!`,
  };
}

let G = null;

function loadCal() {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(CAL_STORAGE_KEY);
    if (!raw) return null;
    const j = JSON.parse(raw);
    return {
      profile: normalizeThreeToneProfile(j.profile),
      presetId: GATE_PRESETS[j.presetId] ? j.presetId : "normal",
      ambient: Number.isFinite(j.ambient) ? j.ambient : 0.003,
      calibrated: !!j.calibrated,
    };
  } catch {
    return null;
  }
}

function saveCal() {
  if (!G) return;
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(CAL_STORAGE_KEY, JSON.stringify({
      profile: G.profile,
      presetId: G.gate.getPreset().id,
      ambient: G.gate.getAmbient(),
      calibrated: G.calibrated,
    }));
  } catch { /* ignore */ }
}

function leaveGameScreen() {
  if (!G) return;
  if (G.raf) cancelAnimationFrame(G.raf);
  G.raf = 0;
  stopReplayPlayback();
  clearVoiceClip();
  if (G.micOn) closeMic();
  closeSheet(true);
  G = null;
}

function playTone(midi, dur = 0.26, vol = 0.52) {
  if (app.S?.settings?.sound === false) return;
  const ac = audioContext();
  if (!ac) return;
  const m = Math.max(42, Math.min(84, Math.round(midi)));
  demoNote("musicbox", now() + 0.02, m, dur, "ah", { vol });
}

function playWarmChord(rootMidi, offsets = [0, 4, 7, 12], vol = 0.36) {
  if (app.S?.settings?.sound === false) return;
  const root = Math.max(48, Math.min(67, Math.round(rootMidi || 57)));
  const midis = offsets.map((d) => root + d);
  preparePiano(midis, 1200).then((ok) => {
    if (ok && G) pianoChord(midis, now() + 0.02, 0.7, vol);
  }).catch(() => {});
}

function friendOf(place) {
  const f = RESIDENT_FRIENDS[place] || RESIDENT_FRIENDS.onsen;
  return { name: f.name, href: f.href() || PICTURES.onsen.monkey.href };
}

/* ---------- Full Drill-Grade Living Judge Reactivity Engine ---------- */

function paintJudge(forceAll = false) {
  if (!G) return;
  const el = $("#gm-judge", G.root);
  if (!el) return;
  const S = app.S;
  const place = G.ctx.place;
  const time = shownTime(S, place);
  const hang = G.ctx.zone === "scarf" && (G.ctx.step || 0) > 8;
  const framing = G.ctx.zone === "top" || hang ? "torso" : "bust";
  const scene = St.homeScene(S, place, app.real(), { time, face: G.face });

  const box = document.createElement("div");
  box.innerHTML = judgeBustSvg({
    face: G.face,
    place,
    time,
    garments: scene.garments,
    rainbow: G.tier >= 3,
    headItem: scene.headItem,
    framing,
  });
  const svg = box.firstElementChild;
  if (!svg) return;
  svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
  const look = hang ? JUDGE_VIEW.top : JUDGE_VIEW[G.ctx.zone] || JUDGE_VIEW.bust;
  svg.setAttribute("viewBox", look);

  const backKey = `${place}|${time}|${framing}|${look}|${G.tier >= 3 ? "rb" : "no"}`;
  const old = el.firstElementChild;
  const was = old && old.querySelector(".bust-fig");
  const nowFig = svg.querySelector(".bust-fig");
  const frameAttr = (s) => s.firstElementChild && s.firstElementChild.getAttribute("transform");
  /* Zero-flash surgical swap of .bust-fig — scenery stays rock-steady while expressions react live! */
  if (!forceAll && was && nowFig && G.judgeBack === backKey && frameAttr(old) === frameAttr(svg)) {
    was.replaceWith(nowFig);
  } else {
    el.replaceChildren(svg);
    G.judgeBack = backKey;
  }
}

function setJudgeFace(face, hold = 1.6) {
  if (!G) return;
  G.faceUntil = G.clock + hold;
  if (face === G.face) return;
  G.face = face;
  paintJudge();
}

function paintPeek(face, tag = "") {
  if (!G) return;
  const el = $("#gm-judge-peek", G.root);
  if (!el) return;
  if (face === G.peekFace && tag === G.peekTag) return;
  G.peekFace = face;
  G.peekTag = tag;
  el.innerHTML = `${faceIconSvg(face, { size: 32 })}${tag ? `<b>${esc(tag)}</b>` : ""}`;
  el.classList.remove("pop");
  void el.offsetWidth;
  el.classList.add("pop");
}

function reactJudge(kind) {
  if (!G) return;
  const wrap = $("#gm-judge-wrap", G.root);
  const pad = $("#gm-paddle", G.root);
  if (!wrap) return;
  wrap.classList.remove("j-nod", "j-wobble");
  void wrap.offsetWidth;
  if (kind === "nod") wrap.classList.add("j-nod");
  else if (kind === "wobble") wrap.classList.add("j-wobble");
  if (pad) {
    if (kind === "score10") {
      pad.hidden = false;
      pad.classList.remove("pop");
      void pad.offsetWidth;
      pad.classList.add("pop");
    } else if (kind === "wobble") {
      pad.hidden = true;
    }
  }
}

function paintComboFx(tier) {
  if (!G) return;
  const fx = $("#gm-fx", G.root);
  if (!fx) return;
  let html = "";
  if (tier >= 1) html += COMBO_FX[1]();
  if (tier >= 2) html += COMBO_FX[2]();
  if (tier >= 4) html += COMBO_FX[4]();
  fx.innerHTML = html;
  fx.dataset.tier = String(tier);
}

function setComboTier(nextTier) {
  if (!G) return;
  const t = Math.max(0, Math.min(4, nextTier));
  if (t === G.tier) return;
  const rbChanged = (t >= 3) !== (G.tier >= 3);
  G.tier = t;
  paintComboFx(t);
  if (rbChanged) paintJudge(true);
}

function onGameGood(label = "✓", big = false) {
  if (!G) return;
  G.streak = (G.streak || 0) + (big ? 2 : 1);
  const actIdx = Math.min(ACT_FACES.length - 1, Math.floor((G.streak - 1) / 2));
  const face = big ? "applause" : ACT_FACES[actIdx] || "pleased";
  setJudgeFace(face, 3.0);

  const wrap = $("#gm-judge-wrap", G.root);
  if (wrap) {
    wrap.dataset.level = "good";
    wrap.style.setProperty("--sway", "1.1s");
    wrap.classList.toggle("j-sway", G.streak >= 4 && !lessMotion());
  }

  /* Escalate Combo Sky: 2->stars, 4->notes, 6->rainbow, 9->confetti! */
  const tier = G.streak >= 9 ? 4 : G.streak >= 6 ? 3 : G.streak >= 4 ? 2 : G.streak >= 2 ? 1 : 0;
  setComboTier(Math.max(G.tier, tier));

  if (G.streak >= 7 || big) {
    paintPeek("score10", big ? `✨ ${label}` : `🏆 ×${G.streak}`);
    reactJudge(G.streak >= 7 ? "score10" : "nod");
  } else if (G.streak >= 3) {
    paintPeek(face, `🔥 ×${G.streak}`);
    reactJudge("nod");
  } else {
    paintPeek(face, label);
    reactJudge("nod");
  }
}

function onGameOops(tag = "🤨") {
  if (!G) return;
  G.streak = 0;
  setJudgeFace("brow", 1.8);
  const wrap = $("#gm-judge-wrap", G.root);
  if (wrap) {
    wrap.dataset.level = "off";
    wrap.classList.remove("j-sway");
  }
  setComboTier(0);
  paintPeek("brow", tag);
  reactJudge("wobble");
}

function showPop(obj, txt, dur = 1.0) {
  obj.popText = txt;
  obj.popUntil = (G ? G.clock : 0) + dur;
}

/* ---------- Ephemeral On-Device Real-Voice Replay ---------- */

function beginRecording() {
  if (!G) return;
  stopReplayPlayback();
  G.lastRun = {
    mech: G.spec.mech,
    duration: 0,
    hasMicAudio: false,
    secretMatched: "",
    frames: [],
    notes: [],
  };
  if (G.micOn) startVoiceClip();
}

function recordFrame(t, state) {
  if (!G?.lastRun) return;
  const fr = G.lastRun.frames;
  if (!fr.length || t - fr[fr.length - 1].t >= 0.038) fr.push({ t, ...state });
}

function recordNote(t, midi, dur = 0.25, isChord = false) {
  if (!G?.lastRun) return;
  G.lastRun.notes.push({ t, midi, dur, isChord });
}

function stopReplayPlayback() {
  if (!G) return;
  stopVoiceClipPlayback();
  if (G.replay) {
    G.replay.playing = false;
    G.replay = null;
  }
  const bar = $("#gm-replay-bar", G.root);
  if (bar) bar.hidden = true;
}

function startReplay(withMusic = false) {
  if (!G?.lastRun || !G.lastRun.frames.length) return;
  audioContext();
  closeSheet(true); // Dismiss sheet temporarily so player watches full-screen cat + Judge live replay!
  stopReplayPlayback();
  G.replay = {
    playing: true,
    withMusic,
    elapsed: 0,
    noteIdx: 0,
    duration: G.lastRun.duration,
  };
  const bar = $("#gm-replay-bar", G.root);
  if (bar) {
    bar.hidden = false;
    const lbl = $("#gm-replay-lbl", bar);
    if (lbl) lbl.textContent = withMusic ? "🎹 Replaying Voice + Piano…" : "😂 Replaying Your Real Voice…";
  }
  if (G.lastRun.hasMicAudio) {
    playVoiceClip({
      gain: withMusic ? 1.0 : 1.25,
      onEnded: () => {
        if (G?.replay) {
          stopReplayPlayback();
          openResultSheet();
        }
      },
    });
  }
}

function stepReplay(dt) {
  if (!G?.replay?.playing || !G.lastRun) return false;
  const R = G.replay, run = G.lastRun;
  R.elapsed += dt;
  if (R.withMusic || !run.hasMicAudio) {
    while (R.noteIdx < run.notes.length && run.notes[R.noteIdx].t <= R.elapsed) {
      const n = run.notes[R.noteIdx++];
      if (n.isChord) playWarmChord(n.midi, [0, 4, 7, 12], 0.30);
      else playTone(n.midi, n.dur, 0.38);
    }
  }
  const fr = run.frames;
  let cur = fr[fr.length - 1];
  for (let i = 0; i < fr.length; i++) {
    if (fr[i].t >= R.elapsed) { cur = fr[i]; break; }
  }
  if (cur) {
    if (G.spec.mech === "loom" && G.loom) {
      G.loom.catY = cur.catY ?? G.loom.catY;
      G.loom.lane = cur.lane ?? G.loom.lane;
      G.loom.voiced = !!cur.voiced;
      drawLoomSvg(true, R.elapsed, R.duration);
    } else if (G.spec.mech === "glide" && G.glide) {
      G.glide.catY = cur.catY ?? G.glide.catY;
      G.glide.capeOpen = cur.capeOpen ?? 0;
      G.glide.tiltDeg = cur.tiltDeg ?? 0;
      G.glide.rollAngle = cur.rollAngle ?? 0;
      drawGlideSvg(true, R.elapsed, R.duration);
    } else if (G.spec.mech === "bobber" && G.bobber) {
      G.bobber.barY = cur.barY ?? G.bobber.barY;
      G.bobber.fishY = cur.fishY ?? G.bobber.fishY;
      G.bobber.inside = !!cur.inside;
      G.bobber.catchProg = cur.catchProg ?? G.bobber.catchProg;
      G.bobber.loudness = cur.loudness ?? 0;
      drawBobberSvg(true, R.elapsed, R.duration);
    } else if (G.spec.mech === "freeze" && G.freeze) {
      G.freeze.progress = cur.progress ?? G.freeze.progress;
      G.freeze.light = cur.light ?? G.freeze.light;
      G.freeze.voiced = !!cur.voiced;
      drawFreezeSvg(true, R.elapsed, R.duration);
    } else if (G.spec.mech === "echo" && G.echo) {
      G.echo.voiced = !!cur.voiced;
      G.echo.pulse = cur.voiced ? 1 : 0;
      drawEchoSvg(true, R.elapsed, R.duration);
    }
  }
  if (R.elapsed >= R.duration + 0.18) {
    stopReplayPlayback();
    openResultSheet();
  }
  return true;
}

/* ---------- Stage Builders (All 5 Mechanics, scaled smoothly for Full-Screen 390 × 310 SVG) ---------- */

function buildLoomItems(variant) {
  const items = [];
  let id = 1;
  if (variant === "boss") {
    const seq = [
      { t: 0.8, kind: "spool", lane: 1, bossLane: 1 },
      { t: 1.7, kind: "spool", lane: 0, bossLane: 0 },
      { t: 2.6, kind: "spool", lane: 2, bossLane: 2 },
      { t: 3.6, kind: "dual", safeLane: 1, bossLane: 0 },
      { t: 3.7, kind: "spool", lane: 1 },
      { t: 4.9, kind: "ribbon", lane: 0, len: 1.05, bossLane: 0 },
      { t: 6.6, kind: "cloud", lane: 1 },
      { t: 8.2, kind: "dual", safeLane: 2, bossLane: 1 },
      { t: 8.3, kind: "spool", lane: 2 },
      { t: 9.3, kind: "spool", lane: 1, bossLane: 1 },
      { t: 10.2, kind: "spool", lane: 0, bossLane: 0 },
      { t: 11.3, kind: "dual", safeLane: 0, bossLane: 2 },
      { t: 11.4, kind: "ribbon", lane: 0, len: 1.1 },
      { t: 13.2, kind: "cloud", lane: 1 },
      { t: 14.8, kind: "spool", lane: 2, bossLane: 2 },
      { t: 15.5, kind: "spool", lane: 1, bossLane: 1 },
      { t: 16.2, kind: "spool", lane: 0, bossLane: 0 },
    ];
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 396, semi: PENTA[id % PENTA.length], ...s });
  } else if (variant === "clouds") {
    const seq = [
      { t: 0.8, kind: "spool", lane: 1 },
      { t: 1.7, kind: "spool", lane: 0 },
      { t: 2.8, kind: "cloud", lane: 1 },
      { t: 4.3, kind: "ribbon", lane: 2, len: 1.1 },
      { t: 6.2, kind: "dual", safeLane: 0 },
      { t: 6.3, kind: "spool", lane: 0 },
      { t: 7.6, kind: "spool", lane: 1 },
      { t: 8.7, kind: "cloud", lane: 1 },
      { t: 10.4, kind: "dual", safeLane: 2 },
      { t: 10.5, kind: "spool", lane: 2 },
      { t: 11.7, kind: "ribbon", lane: 1, len: 1.15 },
      { t: 13.6, kind: "cloud", lane: 1 },
      { t: 15.1, kind: "spool", lane: 2 },
      { t: 15.8, kind: "spool", lane: 1 },
      { t: 16.5, kind: "spool", lane: 0 },
    ];
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 396, semi: PENTA[id % PENTA.length], ...s });
  } else {
    const seq = [
      { t: 0.9,  kind: "spool",  lane: 2, semi: 0 },
      { t: 1.6,  kind: "spool",  lane: 2, semi: 0 },
      { t: 2.35, kind: "dual",   safeLane: 0 },
      { t: 2.4,  kind: "spool",  lane: 0, semi: 7 },
      { t: 3.1,  kind: "spool",  lane: 0, semi: 7 },
      { t: 3.85, kind: "ribbon", lane: 0, len: 1.15, semi: 9 },
      { t: 5.55, kind: "cloud",  lane: 1 },
      { t: 6.7,  kind: "spool",  lane: 1, semi: 5 },
      { t: 7.4,  kind: "spool",  lane: 1, semi: 5 },
      { t: 8.1,  kind: "spool",  lane: 1, semi: 4 },
      { t: 8.85, kind: "dual",   safeLane: 2 },
      { t: 8.9,  kind: "spool",  lane: 2, semi: 2 },
      { t: 9.65, kind: "ribbon", lane: 2, len: 1.15, semi: 0 },
      { t: 11.4, kind: "cloud",  lane: 1 },
      { t: 12.5, kind: "spool",  lane: 0, semi: 7 },
      { t: 13.2, kind: "spool",  lane: 0, semi: 7 },
      { t: 13.9, kind: "spool",  lane: 1, semi: 5 },
      { t: 14.6, kind: "spool",  lane: 2, semi: 2 },
      { t: 15.3, kind: "ribbon", lane: 2, len: 1.1, semi: 0 },
    ];
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 396, semi: 0, ...s });
  }
  return items;
}

function buildGlideRamps(variant) {
  if (variant === "hills") {
    return [
      { id: 1, kind: "ramp", dir: "up",   t: 0.7, dur: 2.3, y0: 218, y1: 76,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 2, kind: "ramp", dir: "down", t: 4.5, dur: 2.3, y0: 76,  y1: 218, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "ramp", dir: "up",   t: 8.3, dur: 2.4, y0: 222, y1: 68,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 4, kind: "ramp", dir: "down", t: 12.2, dur: 2.2, y0: 68, y1: 214, pearls: [false, false, false, false, false], bellLit: false },
    ];
  }
  if (variant === "canyon") {
    return [
      { id: 1, kind: "canyon", dir: "up", t: 0.8, dur: 2.2, gapDur: 1.55, y0: 222, y1: 82, pearls: [false, false, false, false, false], bellLit: false, launched: false },
      { id: 2, kind: "ramp",   dir: "down", t: 5.9, dur: 2.0, y0: 80, y1: 218, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "canyon", dir: "up", t: 9.4, dur: 2.2, gapDur: 1.60, y0: 222, y1: 72, pearls: [false, false, false, false, false], bellLit: false, launched: false },
    ];
  }
  return [
    { id: 1, kind: "wave", t: 0.8, dur: 3.5, yBase: 214, yPeak: 68, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 2, kind: "wave", t: 6.2, dur: 3.5, yBase: 216, yPeak: 64, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 3, kind: "canyon", dir: "up", t: 11.6, dur: 2.2, gapDur: 1.55, y0: 222, y1: 72, pearls: [false, false, false, false, false], bellLit: false, launched: false },
  ];
}

function rampYAt(rm, u) {
  const c = Math.max(0, Math.min(1, u));
  if (rm.kind === "wave") return rm.yBase - (rm.yBase - rm.yPeak) * Math.sin(Math.PI * c);
  const k = c * c * (3 - 2 * c);
  return rm.y0 + (rm.y1 - rm.y0) * k;
}

function rampExpectedDirAt(rm, u) {
  if (rm.kind === "wave") return u <= 0.5 ? "up" : "down";
  return rm.dir || "up";
}

function resetStageState(active = false) {
  if (!G) return;
  G.gate.reset();
  G.phase = active ? "playing" : "ready";
  G.result = null;
  G.streak = 0;
  G.tier = 0;
  G.face = "neutral";
  G.peekFace = "";
  G.peekTag = "";
  G.loom = null;
  G.glide = null;
  G.bobber = null;
  G.freeze = null;
  G.echo = null;
  G.touchLoud = null;

  if (G.spec.mech === "loom") {
    G.loom = {
      elapsed: 0,
      duration: 17.8,
      lane: 1,
      pendingLane: 1,
      laneHoldFrames: 0,
      catY: LOOM_Y[1],
      voiced: false,
      gateReason: "silent",
      score: 0,
      ribbonsDone: 0,
      cloudsPassed: 0,
      sungLanes: [],
      recipe: [false, false, false],
      feverUntil: 0,
      fevers: 0,
      bossY: LOOM_Y[1],
      popText: "",
      popUntil: 0,
      tailPts: [],
      items: buildLoomItems(G.spec.variant),
    };
  } else if (G.spec.mech === "glide") {
    G.glide = {
      elapsed: 0,
      duration: 16.6,
      catY: 226,
      catVy: 0,
      tiltDeg: 0,
      windState: { clock: 0, history: [], smoothMidi: null, anchorMidi: null, caughtWind: false, windEnergy: 0, dropoutAge: 0, lastDir: null },
      capeOpen: 0,
      boost: 0,
      soarStart: 0,
      soarDur: 0,
      soarFromY: 82,
      rollAngle: 0,
      pearlsLit: 0,
      bellsRung: 0,
      rideState: "idle",
      flatWarn: "",
      warnUntil: 0,
      ramps: buildGlideRamps(G.spec.variant),
    };
  } else if (G.spec.mech === "bobber") {
    G.bobber = createBobberState(G.spec.variant);
    G.bobber.tickAccum = 0;
  } else if (G.spec.mech === "freeze") {
    G.freeze = createFreezeState(G.spec.variant);
    G.freeze.stepNoteAccum = 0;
  } else {
    const phrases = buildEchoPhrases(G.spec.variant);
    G.echo = {
      elapsed: 0,
      duration: 16.4,
      voiced: false,
      prevVoiced: false,
      lastOnset: -9,
      pulse: 0,
      bossPulse: 0,
      hits: 0,
      total: phrases.reduce((s, p) => s + p.tokens.length, 0),
      phaseLabel: "Listen to the beat…",
      popText: "",
      popUntil: 0,
      phrases,
    };
  }
  if (active) beginRecording();
}

/* ---------- Completing a Stage: Real Progression, Living Judge Celebration & Bottom Sheet Result ---------- */

function completeStage({ score, maxScore, secretHit = "" }) {
  if (!G || G.phase === "result") return;
  G.phase = "result";
  stopVoiceClip();

  const ratio = Math.max(0.45, Math.min(1, score / Math.max(1, maxScore)));
  const grade = {
    counted: true,
    gold: ratio >= 0.85,
    on: Math.max(1, Math.round(ratio * 10)),
    close: ratio >= 0.85 ? 0 : 1,
    off: ratio >= 0.65 ? 0 : 1,
    folds: [],
    noteTotal: 10,
    pct: Math.round(ratio * 100),
    mode: "game",
  };

  const res = G.recordedOnce
    ? St.retakeStep(app.S, G.ctx, grade, app.real())
    : St.recordTake(app.S, G.ctx, grade, app.real());
  G.recordedOnce = true;
  if (app.S.ftue === "sing") St.setFtue(app.S, "dress");
  app.save();
  paintDock();

  chime([523, 659, 784, 1046]);
  playWarmChord(G.profile.mid, [0, 4, 7, 12], 0.44);
  buzz("success");

  /* Full Drill-style victory Judge celebration: score10 face, confetti sky, 10 paddle, stitch pop & burst! */
  setJudgeFace("score10", 99);
  setComboTier(4);
  paintPeek("score10", "🏆 10");
  reactJudge("score10");
  const jw = $("#gm-judge-wrap", G.root);
  if (jw) {
    jw.classList.add("j-sway");
    const r = jw.getBoundingClientRect();
    if (r.width > 0) burstOver(r.left + r.width / 2, r.top + r.height * 0.25);
  }
  const sp = $("#gm-stitch-pop", G.root);
  if (sp) sp.hidden = false;

  const curElapsed = G.loom?.elapsed ?? G.glide?.elapsed ?? G.bobber?.elapsed ?? G.freeze?.elapsed ?? G.echo?.elapsed ?? 10;
  G.result = {
    score,
    secretHit,
    treatsGot: (res.treats?.got || 0) + (res.treats?.bonus || 0),
    garmentDone: !!res.garmentDone,
    monthDone: !!res.monthDone,
    unlockedSky: res.unlockedSky || null,
    stepNow: res.step || G.ctx.step,
  };

  if (G.lastRun) {
    G.lastRun.duration = Math.max(1, curElapsed);
    G.lastRun.secretMatched = secretHit;
    voiceClipInfo().then((info) => {
      if (!G?.lastRun) return;
      G.lastRun.hasMicAudio = !!info?.ok;
      if (G.phase === "result" && !G.replay?.playing) openResultSheet();
    }).catch(() => {});
  }
  /* Hide in-game bottom touch bar cleanly & present Result Sheet! */
  const fb = $("#gm-float-bar", G.root);
  if (fb) fb.hidden = true;
  openResultSheet();
}

function openResultSheet() {
  if (!G || !G.result) return;
  const R = G.result;
  const run = G.lastRun;
  const gName = garmentName(shownTime(app.S, G.ctx.place), G.ctx.zone);
  const nt = St.nextTake(app.S, G.ctx.place);
  const nextLabel = R.monthDone
    ? "Back to Home ✨"
    : R.garmentDone
      ? `Finished ${gName}! Home →`
      : nt
        ? `Next Stage (${nt.step}/${STEPS}) →`
        : "Back to Home →";

  const sh = sheet(`
    <div class="gm-res-sheet">
      <div class="gm-res-top">
        <b>🎉 ${esc(gName)} grew to ${R.stepNow}/${STEPS}!</b>
        ${R.treatsGot ? `<span class="gm-treat-pill">+${R.treatsGot} Treats</span>` : ""}
      </div>
      ${R.secretHit ? `<div class="hp-secret-pill">🌟 Secret Melody Decoded: ${esc(R.secretHit)}!</div>` : ""}
      <div class="gm-replay-box">
        <span class="gm-replay-hint">${run?.hasMicAudio ? "🎙️ Your real gameplay voice is ready to replay (on-device only)" : "🎬 Replay your full-screen stage run"}</span>
        <div class="gm-replay-row">
          <button class="btn small" data-act="rep-raw">${run?.hasMicAudio ? "😂 Replay My Voice" : "▶️ Replay Run"}</button>
          <button class="btn small" data-act="rep-duet">🎹 Voice + Piano</button>
        </div>
      </div>
      <div class="row onward" style="margin-top:6px">
        <button class="btn again" data-act="play-again" aria-label="Play again">↻</button>
        <button class="btn primary" data-act="next-stage">${esc(nextLabel)}</button>
      </div>
      <button class="linkish stop-here" data-act="go-home">Back to Home</button>
    </div>
  `, { dismissable: false });

  $("[data-act=rep-raw]", sh).onclick = () => startReplay(false);
  $("[data-act=rep-duet]", sh).onclick = () => startReplay(true);
  $("[data-act=play-again]", sh).onclick = () => {
    closeSheet(true);
    audioContext();
    stopReplayPlayback();
    resetStageState(true);
    renderScreen();
  };
  $("[data-act=next-stage]", sh).onclick = () => {
    closeSheet(true);
    stopReplayPlayback();
    const nextCtx = St.nextTake(app.S, G.ctx.place);
    if (!nextCtx || R.garmentDone || R.monthDone) {
      const unlockedSky = R.unlockedSky;
      leaveGameScreen();
      return show("home", { noAutoPick: true, unlockedSky });
    }
    G.ctx = nextCtx;
    G.overrideMech = null;
    G.recordedOnce = false;
    G.spec = stageSpecFor(G.ctx, null);
    resetStageState(false);
    renderScreen();
  };
  $("[data-act=go-home]", sh).onclick = () => {
    closeSheet(true);
    const unlockedSky = R.unlockedSky;
    leaveGameScreen();
    show("home", { noAutoPick: true, unlockedSky });
  };
}

/* ---------- Frame Step Loops (All 5 Mechanics with Full Judge Reactivity) ---------- */

function stepSpringY(gl, targetY, omega, dt) {
  const safeDt = Math.min(0.05, dt);
  const diff = gl.catY - targetY;
  const accel = -omega * omega * diff - 2 * omega * gl.catVy;
  gl.catVy += accel * safeDt;
  gl.catY = Math.max(36, Math.min(246, gl.catY + gl.catVy * safeDt));
}

function stepLoom(dt, voice, gateInfo) {
  const L = G.loom;
  L.voiced = !!voice;
  L.gateReason = gateInfo?.reason || "silent";

  if (voice) {
    if (!G.calibrated && voice.source === "mic") {
      const m = Math.round(voice.midi);
      G.profile = normalizeThreeToneProfile({ low: m - 3.3, mid: m, high: m + 3.3 });
      G.calibrated = true;
      saveCal();
    }
    const cand = snapThreeLane(voice.midi, G.profile, L.lane);
    if (voice.source === "mic") {
      if (cand === L.pendingLane) L.laneHoldFrames++;
      else { L.pendingLane = cand; L.laneHoldFrames = 1; }
      if (L.laneHoldFrames >= 3 && cand !== L.lane) {
        L.lane = cand;
        buzz("light");
      }
    } else if (cand !== L.lane) {
      L.lane = cand;
      buzz("light");
    }
  } else {
    L.laneHoldFrames = 0;
  }

  L.catY += (LOOM_Y[L.lane] - L.catY) * Math.min(1, dt * 18);

  if (G.phase !== "playing") {
    drawLoomSvg();
    return;
  }

  L.elapsed += dt;
  recordFrame(L.elapsed, { catY: L.catY, lane: L.lane, voiced: L.voiced });

  const speed = 144, catX = 72, nowSec = G.clock;
  const inFever = nowSec < L.feverUntil;
  const isBoss = G.spec.variant === "boss";

  L.tailPts.unshift({ x: catX - 8, y: L.catY });
  for (const pt of L.tailPts) pt.x -= speed * dt * 0.78;
  while (L.tailPts.length > 30) L.tailPts.pop();

  if (isBoss) {
    const upcoming = L.items.find((it) => it.bossLane != null && L.elapsed >= it.t - 0.65 && L.elapsed <= it.t + 0.2);
    const wantBossY = upcoming ? LOOM_Y[upcoming.bossLane] : LOOM_Y[1];
    L.bossY += (wantBossY - L.bossY) * Math.min(1, dt * 10);
  }

  const startX = isBoss ? 336 : 382;
  for (const it of L.items) {
    if (L.elapsed < it.t - 0.8) continue;
    it.x = startX - (L.elapsed - it.t) * speed;
    if (L.elapsed < it.t || it.hit) continue;

    if (it.kind === "spool") {
      if (Math.abs(it.x - catX) <= 23 && Math.abs(LOOM_Y[it.lane] - L.catY) <= 28) {
        it.hit = true;
        L.score += inFever ? 2 : 1;
        L.sungLanes.push(it.lane);
        L.recipe[it.lane] = true;
        const noteM = G.profile.mid + it.semi;
        playTone(noteM, 0.26, 0.54);
        recordNote(L.elapsed, noteM, 0.26, false);
        buzz("light");

        if (L.recipe[0] && L.recipe[1] && L.recipe[2]) {
          L.recipe = [false, false, false];
          L.feverUntil = nowSec + 3.4;
          L.fevers++;
          L.score += 3;
          playWarmChord(G.profile.mid, [0, 4, 7, 12], 0.40);
          recordNote(L.elapsed, G.profile.mid, 0.6, true);
          showPop(L, "⚡ 3-Color Pattern! FEVER x2!");
          onGameGood("FEVER!", true);
        } else {
          onGameGood("✓");
        }
      }
    } else if (it.kind === "ribbon") {
      const wPx = (it.len || 1.1) * speed;
      const onX = catX >= it.x - 10 && catX <= it.x + wPx + 10;
      const onLane = Math.abs(LOOM_Y[it.lane] - L.catY) <= 30;
      if (onX && onLane && L.voiced) {
        const prevProg = it.prog;
        it.prog = Math.min(1, it.prog + dt / (it.len * 0.68));
        if (Math.floor(it.prog * 3) > Math.floor(prevProg * 3)) {
          const noteM = G.profile.mid + (it.semi || [7, 4, 0][it.lane]);
          playTone(noteM, 0.18, 0.44);
          recordNote(L.elapsed, noteM, 0.18, false);
        }
        if (it.prog >= 1 && !it.done) {
          it.done = true;
          L.ribbonsDone++;
          L.sungLanes.push(it.lane);
          L.score += 3;
          buzz("success");
          showPop(L, "✨ Yarn Ribbon Woven!");
          onGameGood("Woven!", true);
        }
      }
      if (it.x + wPx < -20) it.hit = true;
    } else if (it.kind === "cloud") {
      if (Math.abs(it.x - catX) <= 20) {
        it.hit = true;
        if (!L.voiced) {
          L.cloudsPassed++;
          L.score += 2;
          chime([659, 784, 1046]);
          buzz("light");
          showPop(L, "🤫 Smooth Silent Breath! +2");
          onGameGood("🤫 +2");
        } else {
          playTone(G.profile.mid - 4, 0.16, 0.34);
          showPop(L, "☁️ Stay quiet on blue clouds!");
          onGameOops("☁️");
        }
      }
    } else if (it.kind === "dual") {
      if (Math.abs(it.x - catX) <= 19) {
        it.hit = true;
        if (L.lane === it.safeLane) {
          L.score += 2;
          buzz("light");
          showPop(L, "⚡ Clean Dodge!");
          onGameGood("Dodge!");
        } else {
          playTone(G.profile.mid - 5, 0.15, 0.34);
          showPop(L, "⚠️ Watch the red warning lane!");
          onGameOops("🔥");
        }
      }
    }
  }

  if (L.elapsed >= L.duration) {
    let secretHit = "";
    if (G.spec.secretLanes && matchSecretSong(L.sungLanes, G.spec.secretLanes).matched) {
      secretHit = G.spec.secretTitle;
    }
    completeStage({ score: L.score, maxScore: 22, secretHit });
    return;
  }
  drawLoomSvg();
}

function stepGlide(dt, voice) {
  const gl = G.glide;
  const nowSec = G.clock, speed = 114, catX = 84;
  const soaring = gl.soarDur > 0 && (nowSec - gl.soarStart) < gl.soarDur;

  let activeRamp = null, activeU = 0;
  if (G.phase === "playing") {
    for (const rm of gl.ramps) {
      const x0 = 376 - (gl.elapsed - rm.t) * speed;
      const wPx = rm.dur * speed;
      const u = (catX - x0) / Math.max(1, wPx);
      if (u >= -0.06 && u <= 1.03) {
        activeRamp = rm;
        activeU = Math.max(0, Math.min(1, u));
        break;
      }
    }
  }

  const expDir = activeRamp ? rampExpectedDirAt(activeRamp, activeU) : "up";
  const mom = stepWindMomentum(gl.windState, {
    midi: voice ? voice.midi : null,
    dt,
    expectedDir: expDir,
    onRamp: !!activeRamp,
  });
  gl.rideState = mom.reason;

  const freeLift = sirenLiftTarget(gl.windState.smoothMidi, G.profile.mid);
  const freeY = Math.round(freeLift.y * 1.28);

  if (soaring) {
    const s = Math.max(0, Math.min(1, (nowSec - gl.soarStart) / gl.soarDur));
    const arcY = gl.soarFromY * (1 - s) + 180 * s - Math.sin(Math.PI * s) * 44;
    stepSpringY(gl, Math.max(46, arcY), 16, dt);
    gl.capeOpen += (1 - gl.capeOpen) * Math.min(1, dt * 14);
  } else if (activeRamp && mom.windEnergy > 0.08) {
    const ry = rampYAt(activeRamp, activeU);
    const w = Math.min(1, mom.windEnergy * 1.25);
    const wSmooth = w * w * (3 - 2 * w);
    stepSpringY(gl, freeY * (1 - wSmooth) + ry * wSmooth, 14.5, dt);
  } else {
    stepSpringY(gl, freeY, freeLift.voiced ? 8.5 : 5.2, dt);
  }

  const wantTilt = Math.max(-26, Math.min(24, (gl.catVy / 150) * 20));
  gl.tiltDeg += (wantTilt - gl.tiltDeg) * Math.min(1, dt * 12);
  if (gl.rollAngle > 0) gl.rollAngle = Math.max(0, gl.rollAngle - dt * 680);

  if (G.phase !== "playing") {
    if (!soaring) gl.capeOpen *= 0.85;
    drawGlideSvg();
    return;
  }

  gl.elapsed += dt;

  for (const rm of gl.ramps) {
    const x0 = 376 - (gl.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    const u = (catX - x0) / Math.max(1, wPx);

    if (rm === activeRamp && u >= 0 && u <= 1) {
      if (mom.locked) {
        gl.boost = Math.min(1, gl.boost + dt / (rm.dur * 0.52));
        const pIdx = Math.min(rm.pearls.length - 1, Math.floor(u * rm.pearls.length));
        if (!rm.pearls[pIdx]) {
          rm.pearls[pIdx] = true;
          gl.pearlsLit++;
          const dirHere = rampExpectedDirAt(rm, u);
          const noteM = G.profile.mid + (dirHere === "up" ? pIdx * 2 : (8 - pIdx * 2));
          playTone(noteM, 0.24, 0.52);
          recordNote(gl.elapsed, noteM, 0.24, false);
          buzz("light");
          onGameGood("✨");
        }
      } else if (voice && mom.reason === "flat") {
        gl.flatWarn = expDir === "up" ? "↗ Slide your voice upward (woo~↗) to catch wind!" : "↘ Sigh downward (ah~↘) to dive!";
        gl.warnUntil = nowSec + 0.85;
      }
    }

    if (rm.kind === "canyon") {
      if (u > 0.96 && u < 1.16 && !rm.launched) {
        rm.launched = true;
        if (gl.boost >= 0.45) {
          gl.soarStart = nowSec;
          gl.soarDur = rm.gapDur;
          gl.soarFromY = gl.catY;
          gl.flatWarn = "🦅 Full Wind Boost! Soaring over the canyon!";
          gl.warnUntil = nowSec + 1.35;
          playWarmChord(G.profile.mid, [0, 4, 7, 12], 0.40);
          recordNote(gl.elapsed, G.profile.mid, 0.65, true);
          buzz("success");
          onGameGood("SOAR!", true);
        } else {
          gl.flatWarn = "☁️ Landed on soft clouds — slide up to charge boost!";
          gl.warnUntil = nowSec + 1.4;
          onGameOops("☁️");
        }
        gl.boost = 0;
      }
      const bellX = x0 + wPx + rm.gapDur * speed * 0.72;
      if (!rm.bellLit && Math.hypot(bellX - catX, 82 - gl.catY) <= 42) {
        rm.bellLit = true;
        gl.bellsRung++;
        chime([784, 988, 1175, 1568]);
        buzz("success");
        onGameGood("🔔 BELL!", true);
      }
    } else {
      const bellX = x0 + wPx;
      const litEnough = rm.pearls.filter(Boolean).length >= Math.ceil(rm.pearls.length * 0.6);
      if (!rm.bellLit && litEnough && Math.abs(bellX - catX) <= 28) {
        rm.bellLit = true;
        gl.bellsRung++;
        chime([659, 784, 1046, 1318]);
        buzz("success");
        onGameGood("🔔", true);
        if (rm.kind === "wave" && !rm.rolled) {
          rm.rolled = true;
          gl.rollAngle = 360;
          gl.flatWarn = "🌀 S-Wave Barrel Roll!";
          gl.warnUntil = nowSec + 1.3;
        }
        gl.boost = 0;
      }
    }
  }

  if (!soaring) gl.capeOpen += (mom.windEnergy - gl.capeOpen) * Math.min(1, dt * 10);
  recordFrame(gl.elapsed, { catY: gl.catY, capeOpen: gl.capeOpen, tiltDeg: gl.tiltDeg, rollAngle: gl.rollAngle, voiced: !!voice });

  if (gl.elapsed >= gl.duration) {
    completeStage({ score: gl.pearlsLit + gl.bellsRung * 3, maxScore: 18, secretHit: "" });
    return;
  }
  drawGlideSvg();
}

function stepBobber(dt, gateInfo) {
  const B = G.bobber;
  if (G.phase !== "playing") {
    drawBobberSvg();
    return;
  }
  const overrideLoudness = G.touchLoud != null ? G.touchLoud : null;
  const out = stepBobberPhysics(B, {
    rms: gateInfo?.rms || 0,
    onsetThr: gateInfo?.onsetThr || 0.011,
    dt,
    overrideLoudness,
  });

  if (out.inside) {
    B.tickAccum += dt;
    if (B.tickAccum >= 0.42) {
      B.tickAccum = 0;
      const noteM = G.profile.mid + Math.round(B.catchProg * 9);
      playTone(noteM, 0.16, 0.36);
      recordNote(B.elapsed, noteM, 0.16, false);
      onGameGood("🎣");
    }
  }
  if (out.caughtNow) {
    B.splashUntil = G.clock + 0.9;
    chime([587, 784, 1046]);
    playWarmChord(G.profile.mid, [0, 4, 7, 12], 0.38);
    recordNote(B.elapsed, G.profile.mid, 0.6, true);
    buzz("success");
    showPop(B, `🎣 Splendid Catch! (${B.catches}/${B.targetCatches})`);
    onGameGood("CAUGHT!", true);
  }

  recordFrame(B.elapsed, { barY: B.barY, fishY: B.fishY, inside: B.inside, catchProg: B.catchProg, loudness: B.loudness });

  if (out.done) {
    completeStage({ score: B.catches * 10 + Math.round(B.catchProg * 8), maxScore: 20 });
    return;
  }
  drawBobberSvg();
}

function stepFreeze(dt, voice) {
  const F = G.freeze;
  if (G.phase !== "playing") {
    drawFreezeSvg();
    return;
  }
  const voiced = !!voice;
  const out = stepFreezeState(F, { voiced, dt });

  if (voiced && F.light === "green") {
    F.stepNoteAccum += dt;
    if (F.stepNoteAccum >= 0.34) {
      F.stepNoteAccum = 0;
      const noteM = G.profile.mid + PENTA[Math.floor(F.progress * 12) % PENTA.length];
      playTone(noteM, 0.16, 0.34);
      recordNote(F.elapsed, noteM, 0.16, false);
      if (F.sustainSec >= 0.85) onGameGood("⚡");
    }
  }

  if (out.event === "warn") {
    playTone(G.profile.mid + 9, 0.12, 0.45);
    buzz("light");
    setJudgeFace("ear-flick", 0.8);
    paintPeek("ear-flick", "❗");
    showPop(F, "❗ Turning around… get ready to FREEZE!", 0.75);
  } else if (out.event === "red") {
    playTone(G.profile.mid + 12, 0.15, 0.50);
    buzz("medium");
  } else if (out.event === "foul") {
    F.shakeUntil = G.clock + 0.55;
    playTone(G.profile.mid - 7, 0.25, 0.45);
    buzz("warning");
    showPop(F, "👀 CAUGHT!! Boinged back!", 1.1);
    onGameOops("👀");
  } else if (out.event === "clean_freeze") {
    chime([659, 784]);
    buzz("light");
    showPop(F, "🤫 Phew! Clean freeze!", 0.9);
    onGameGood("🤫 Safe!", true);
  }

  recordFrame(F.elapsed, { progress: F.progress, light: F.light, voiced });

  if (out.done) {
    completeStage({ score: Math.round(F.progress * 16) + F.cleanFreezes * 2, maxScore: 18 });
    return;
  }
  drawFreezeSvg();
}

function stepEcho(dt, rawVoice) {
  const E = G.echo;
  const isVoiced = !!rawVoice;
  if (isVoiced && !E.prevVoiced) {
    E.lastOnset = E.elapsed;
    E.pulse = 1;
  }
  E.prevVoiced = isVoiced;
  E.voiced = isVoiced;
  E.pulse = Math.max(0, E.pulse - dt * 3.8);
  E.bossPulse = Math.max(0, E.bossPulse - dt * 3.5);

  if (G.phase !== "playing") {
    drawEchoSvg();
    return;
  }

  E.elapsed += dt;
  recordFrame(E.elapsed, { voiced: E.voiced });

  let activePhrase = E.phrases[0];
  for (const ph of E.phrases) {
    if (E.elapsed >= ph.callStart - 0.2) activePhrase = ph;
  }
  const inReply = E.elapsed >= activePhrase.replyStart - 0.35;
  E.phaseLabel = inReply ? "🎤 Your turn! (Any pitch or sound!)" : `🔊 Listen… ${activePhrase.title}`;

  for (const ph of E.phrases) {
    for (const tk of ph.tokens) {
      if (!tk.callPlayed && E.elapsed >= tk.callTime) {
        tk.callPlayed = true;
        E.bossPulse = 1;
        if (tk.kind !== "rest") {
          playTone(G.profile.mid + tk.semi, tk.kind === "hold" ? (tk.dur || 0.6) : 0.18, 0.52);
        }
      }
      if (tk.done) continue;
      if (tk.kind === "tap") {
        if (E.lastOnset >= tk.hitTime - 0.28 && E.lastOnset <= tk.hitTime + 0.28) {
          const res = evaluateRhythmToken("tap", { onsetDelta: E.lastOnset - tk.hitTime });
          if (res.ok) {
            tk.done = true;
            tk.grade = res.grade;
            E.lastOnset = -9;
            E.hits++;
            const noteM = G.profile.mid + tk.semi;
            playTone(noteM, 0.22, 0.56);
            recordNote(E.elapsed, noteM, 0.22, false);
            buzz("light");
            showPop(E, res.grade === "perfect" ? "🥁 Perfect Beat!" : "👍 Nice!");
            onGameGood("🥁");
          }
        } else if (E.elapsed > tk.hitTime + 0.30) {
          tk.done = true;
          tk.grade = "miss";
          onGameOops("✕");
        }
      } else if (tk.kind === "hold") {
        const endT = tk.hitTime + (tk.dur || 0.65);
        if (E.elapsed >= tk.hitTime - 0.18 && E.elapsed <= endT + 0.18 && E.voiced) tk.held += dt;
        if (!tk.done && tk.held >= 0.36 && E.elapsed >= tk.hitTime + 0.30) {
          tk.done = true;
          tk.grade = "perfect";
          E.hits++;
          const noteM = G.profile.mid + tk.semi;
          playWarmChord(noteM, [0, 4, 7], 0.38);
          recordNote(E.elapsed, noteM, 0.55, true);
          buzz("success");
          showPop(E, "✨ Full Hold Duet!");
          onGameGood("DUET!", true);
        } else if (E.elapsed > endT + 0.22) {
          tk.done = true;
          tk.grade = "miss";
          onGameOops("✕");
        }
      } else if (tk.kind === "rest") {
        if (Math.abs(E.elapsed - tk.hitTime) <= 0.18 && E.voiced) {
          tk.done = true;
          tk.grade = "noisy";
          showPop(E, "🤫 Stay quiet on the rest!");
          onGameOops("🤫");
        } else if (E.elapsed > tk.hitTime + 0.20) {
          tk.done = true;
          tk.grade = "clean_rest";
          E.hits++;
          showPop(E, "🤫 Crisp Silent Rest!");
          onGameGood("🤫");
        }
      }
    }
  }

  if (E.elapsed >= E.duration) {
    completeStage({ score: E.hits, maxScore: E.total });
    return;
  }
  drawEchoSvg();
}

/* ---------- Full-Bleed Playfield SVG Renderers (390 × 310 Edge-to-Edge!) ---------- */

function drawCurrentPlayfield() {
  if (!G) return;
  const arena = $("#gm-arena", G.root);
  if (arena) {
    let bg = G.spec.bg || "#fffdf6";
    if (G.spec.mech === "freeze" && G.freeze) {
      bg = G.freeze.light === "red" ? "#fbe3df" : G.freeze.light === "warn" ? "#fff4d4" : "#eef6ea";
    }
    if (G.spec.mech === "loom" && G.loom && G.clock < G.loom.feverUntil) {
      bg = "#fff7db";
    }
    arena.style.background = bg;
  }
  if (G.spec.mech === "loom") drawLoomSvg();
  else if (G.spec.mech === "glide") drawGlideSvg();
  else if (G.spec.mech === "bobber") drawBobberSvg();
  else if (G.spec.mech === "freeze") drawFreezeSvg();
  else drawEchoSvg();
}

function drawLoomSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.loom) return;
  const L = G.loom;
  const catX = 72, nowSec = G.clock, speed = 144;
  const inFever = nowSec < L.feverUntil;
  const isBoss = G.spec.variant === "boss";
  const startX = isBoss ? 336 : 382;
  const fr = friendOf(G.ctx.place);

  const laneNotes = [noteName(Math.round(G.profile.high)), noteName(Math.round(G.profile.mid)), noteName(Math.round(G.profile.low))];
  const strings = LOOM_Y.map((y, idx) => {
    const on = L.lane === idx;
    const lbl = idx === 0 ? `High ${laneNotes[0]}` : idx === 1 ? `Mid ${laneNotes[1]}` : `Low ${laneNotes[2]}`;
    return `<g class="hp-str-hit" data-lane="${idx}">
      <rect x="0" y="${y - 34}" width="${W}" height="68" fill="transparent"/>
      <line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${on ? LANE_COLORS[idx] : "#cbb792"}" stroke-width="${on ? 3.8 : 2.2}" stroke-dasharray="${on ? "none" : "6 5"}"/>
      <text x="14" y="${y - 12}" font-size="11" font-weight="800" fill="${on ? LANE_COLORS[idx] : "#8c7762"}">${lbl}</text>
    </g>`;
  }).join("");

  let tailD = "";
  if (!isReplaying && L.tailPts.length >= 2) {
    tailD = `M${catX - 6} ${L.catY.toFixed(1)} ` + L.tailPts.slice(0, Math.min(28, 5 + L.score)).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  }

  let objs = "";
  if (!isReplaying && G.phase === "playing") {
    for (const it of L.items) {
      if (L.elapsed < it.t - 0.75) continue;
      if (L.elapsed < it.t) {
        if (it.kind === "dual") {
          for (let ln = 0; ln < 3; ln++) {
            if (ln === it.safeLane) {
              objs += `<text x="330" y="${LOOM_Y[ln] + 4}" font-size="11.5" font-weight="900" fill="#2f7a3f">✓Safe</text>`;
            } else {
              objs += `<line x1="82" y1="${LOOM_Y[ln]}" x2="374" y2="${LOOM_Y[ln]}" stroke="#d94534" stroke-width="2.6" stroke-dasharray="6 4" opacity="0.75"/>
                <text x="366" y="${LOOM_Y[ln] + 4}" text-anchor="middle" font-size="13" font-weight="900" fill="#d94534">⚠</text>`;
            }
          }
        }
        continue;
      }
      if (it.hit) continue;
      const x = startX - (L.elapsed - it.t) * speed;
      if (it.kind === "ribbon") {
        const wPx = (it.len || 1.1) * speed;
        if (x + wPx < -20 || x > W + 12) continue;
        const y = LOOM_Y[it.lane], col = LANE_COLORS[it.lane];
        objs += `<g transform="translate(${x.toFixed(1)} ${y})">
          <rect x="0" y="-11" width="${wPx.toFixed(1)}" height="22" rx="11" fill="#f3e6cb" stroke="#262122" stroke-width="2"/>
          <rect x="0" y="-11" width="${(wPx * it.prog).toFixed(1)}" height="22" rx="11" fill="${col}"/>
          <text x="${(wPx / 2).toFixed(1)}" y="4.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#262122">Hold ${Math.round(it.prog * 100)}%</text>
        </g>`;
      } else if (x >= -24 && x <= W + 12) {
        if (it.kind === "spool") {
          const y = LOOM_Y[it.lane], col = inFever ? "#ffd54f" : LANE_COLORS[it.lane];
          objs += `<g transform="translate(${x.toFixed(1)} ${y})">
            <circle r="15" fill="${col}" stroke="#262122" stroke-width="2.2"/>
            <path d="M-8 -4.5H8M-9 0H9M-8 4.5H8" stroke="#fffdf6" stroke-width="1.8" stroke-linecap="round"/>
          </g>`;
        } else if (it.kind === "cloud") {
          objs += `<g transform="translate(${x.toFixed(1)} 152)">
            <rect x="-18" y="-102" width="36" height="204" rx="18" fill="rgba(162, 217, 247, 0.82)" stroke="#2b6b94" stroke-width="2.2" stroke-dasharray="5 3"/>
            <text y="-4" text-anchor="middle" font-size="15">🤫</text>
            <text y="14" text-anchor="middle" font-size="10" font-weight="900" fill="#184766">Breathe</text>
          </g>`;
        } else if (it.kind === "dual") {
          for (let ln = 0; ln < 3; ln++) {
            if (ln === it.safeLane) continue;
            objs += `<g transform="translate(${x.toFixed(1)} ${LOOM_Y[ln]})">
              <circle r="14.5" fill="#c94432" stroke="#262122" stroke-width="2.2"/>
              <text y="4.5" text-anchor="middle" font-size="12" font-weight="900" fill="#fffdf6">✕</text>
            </g>`;
          }
        }
      }
    }
  }

  const bossSvg = isBoss && !isReplaying && G.phase !== "result"
    ? `<g transform="translate(356 ${L.bossY.toFixed(1)})">
        <circle r="24" fill="#fde6a6" stroke="#262122" stroke-width="2.2"/>
        <image href="${fr.href}" x="-21" y="-23" width="42" height="44" preserveAspectRatio="xMidYMax meet"/>
      </g>`
    : "";

  const recipeDots = [0, 1, 2].map((i) =>
    `<circle cx="${20 + i * 18}" cy="22" r="6" fill="${L.recipe[i] ? LANE_COLORS[i] : "#efe3ca"}" stroke="#262122" stroke-width="1.8"/>`
  ).join("");

  const gateNote = L.gateReason === "breath_noise" ? "🛡 Breath filtered" : L.voiced ? "" : "🤫 Quiet";
  const pop = !isReplaying && nowSec < L.popUntil && L.popText
    ? `<g transform="translate(195 26)"><rect x="-102" y="-13" width="204" height="24" rx="12" fill="#262122"/><text y="4" text-anchor="middle" font-size="10.8" font-weight="800" fill="#ffd97d">${esc(L.popText)}</text></g>`
    : "";

  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((L.elapsed / L.duration) * 100));

  el.innerHTML = `
    <rect width="${W}" height="${H}" fill="${inFever ? "#fff7db" : "#fffdf6"}"/>
    ${recipeDots}
    <text x="74" y="26" font-size="10.5" font-weight="800" fill="#6b5847">${G.spec.variant === "twinkle" ? "🌟 Secret Song" : inFever ? "⚡ FEVER x2!" : `🧶 ${L.score}`}</text>
    ${strings}
    ${tailD ? `<path d="${tailD}" fill="none" stroke="${inFever ? "#f4b93c" : LANE_COLORS[L.lane]}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
    ${objs}
    ${bossSvg}
    <g transform="translate(${catX} ${L.catY.toFixed(1)})">
      ${L.voiced ? `<circle r="24" fill="${LANE_COLORS[L.lane]}" opacity="0.24"/>` : `<text x="28" y="-12" text-anchor="start" font-size="10" font-weight="800" fill="#2b6b94">${gateNote}</text>`}
      ${CAT_SOUL_SVG}
    </g>
    ${pop}
    <rect x="0" y="0" width="${(W * pct / 100).toFixed(1)}" height="4" fill="#bf452d"/>`;
}

function drawGlideSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.glide) return;
  const gl = G.glide;
  const catX = 84, speed = 114, nowSec = G.clock;

  let scenery = "";
  if (!isReplaying && G.phase === "playing") {
    for (const rm of gl.ramps) {
      const x0 = 376 - (gl.elapsed - rm.t) * speed;
      const wPx = rm.dur * speed;
      if (x0 + wPx + 200 < -30 || x0 > W + 20) continue;

      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        pts.push(`${(x0 + u * wPx).toFixed(1)},${rampYAt(rm, u).toFixed(1)}`);
      }
      const dStr = `M${pts[0]} ` + pts.slice(1).map((p) => `L${p}`).join(" ");
      const railCol = rm.kind === "wave" ? "#f4976c" : rm.dir === "up" ? "#6ec6b8" : "#f4c96b";

      scenery += `<path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="17" stroke-linecap="round" opacity="0.34"/>
        <path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="3.2" stroke-dasharray="8 6" stroke-linecap="round"/>`;

      const arrow = rm.kind === "wave" ? "〰 S-Wave" : rm.dir === "up" ? "↗ woo~" : "↘ ah~";
      scenery += `<g transform="translate(${x0.toFixed(1)} ${rampYAt(rm, 0).toFixed(1)})">
        <ellipse rx="8" ry="20" fill="none" stroke="#fffdf6" stroke-width="2.4"/>
        <text x="6" y="-24" font-size="11" font-weight="800" fill="#ffe699">${arrow}</text>
      </g>`;

      rm.pearls.forEach((lit, idx) => {
        const u = (idx + 0.6) / (rm.pearls.length + 0.4);
        const px = x0 + u * wPx, py = rampYAt(rm, u);
        scenery += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${lit ? 8.5 : 6}" fill="${lit ? "#ffe066" : "#fffdf6"}" stroke="#262122" stroke-width="1.8" opacity="${lit ? 1 : 0.8}"/>`;
      });

      if (rm.kind === "canyon") {
        const gapW = rm.gapDur * speed, cliffX = x0 + wPx;
        scenery += `<rect x="${cliffX.toFixed(1)}" y="246" width="${gapW.toFixed(1)}" height="64" fill="#111927"/>
          <text x="${(cliffX + gapW * 0.45).toFixed(1)}" y="268" text-anchor="middle" font-size="10.5" font-weight="800" fill="#89a7c2">☁️ Cloud Canyon ☁️</text>`;
        const bellX = cliffX + gapW * 0.72;
        scenery += `<g transform="translate(${bellX.toFixed(1)} 82)">
          <line x1="0" y1="-30" x2="0" y2="-16" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="0" cy="-31" r="3.5" fill="#ffe066"/>
          <circle r="17" fill="${rm.bellLit ? "#ffe066" : "#d4961a"}" stroke="#262122" stroke-width="2.2"/>
          <text y="5.5" text-anchor="middle" font-size="13" font-weight="900" fill="#262122">${rm.bellLit ? "✨" : "🔔"}</text>
        </g>`;
      } else {
        const bellX = x0 + wPx, bellY = rampYAt(rm, 1);
        scenery += `<g transform="translate(${bellX.toFixed(1)} ${bellY.toFixed(1)})">
          <circle r="15.5" fill="${rm.bellLit ? "#ffe066" : "#e8c468"}" stroke="#262122" stroke-width="2"/>
          <text y="5" text-anchor="middle" font-size="12" font-weight="900" fill="#262122">${rm.bellLit ? "✨" : "🔔"}</text>
        </g>`;
      }
    }
  }

  const cape = gl.capeOpen > 0.08
    ? `<g opacity="${Math.min(1, gl.capeOpen * 1.15).toFixed(2)}">
        <path d="M-6 2 L${(-38 - gl.capeOpen * 16).toFixed(1)} ${(-11 - gl.capeOpen * 7).toFixed(1)} L${(-31 - gl.capeOpen * 13).toFixed(1)} ${(13 + gl.capeOpen * 6).toFixed(1)} Z" fill="#d94e34" stroke="#262122" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-42" y1="-13" x2="-70" y2="-15" stroke="#ffe066" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="-38" y1="9" x2="-66" y2="13" stroke="#ffe066" stroke-width="2.4" stroke-linecap="round"/>
      </g>`
    : "";

  const boostPct = Math.round(gl.boost * 100);
  const stateChip = gl.capeOpen > 0.35 ? (gl.rideState === "coasting" || gl.rideState === "momentum" ? "⚡Coasting" : "🦅Gliding") : "";
  const warn = !isReplaying && nowSec < gl.warnUntil && gl.flatWarn
    ? `<g transform="translate(195 54)"><rect x="-140" y="-12" width="280" height="24" rx="12" fill="rgba(255,248,220,0.95)" stroke="#262122" stroke-width="1.6"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="800" fill="#8c311f">${esc(gl.flatWarn)}</text></g>`
    : "";

  const rotDeg = (gl.tiltDeg - gl.rollAngle).toFixed(1);
  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((gl.elapsed / gl.duration) * 100));

  el.innerHTML = `
    <rect width="${W}" height="${H}" fill="#1d2b44"/>
    <circle cx="48" cy="46" r="1.8" fill="#fffdf6" opacity=".6"/><circle cx="174" cy="34" r="2" fill="#fffdf6" opacity=".75"/><circle cx="304" cy="52" r="1.8" fill="#fffdf6" opacity=".6"/>
    <g fill="#f6efe0" stroke="#262122" stroke-width="1.8" opacity="0.92">
      <ellipse cx="60" cy="264" rx="58" ry="15"/><ellipse cx="164" cy="268" rx="64" ry="15"/><ellipse cx="278" cy="264" rx="64" ry="15"/><ellipse cx="360" cy="268" rx="44" ry="14"/>
    </g>
    ${scenery}
    <g transform="translate(${catX} ${gl.catY.toFixed(1)}) rotate(${rotDeg})">
      ${cape}
      ${CAT_SOUL_SVG}
    </g>
    <g transform="translate(14 16)">
      <rect width="92" height="11" rx="5.5" fill="rgba(255,255,255,0.2)" stroke="#fffdf6" stroke-width="1.2"/>
      <rect width="${(0.92 * boostPct).toFixed(1)}" height="11" rx="5.5" fill="#6ec6b8"/>
      <text x="98" y="10" font-size="10.5" font-weight="800" fill="#ffe699">Wind ${boostPct}% ${stateChip} · ✨${gl.pearlsLit}</text>
    </g>
    ${warn}
    <rect x="0" y="0" width="${(W * pct / 100).toFixed(1)}" height="4" fill="#ffe066"/>`;
}

function drawBobberSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.bobber) return;
  const B = G.bobber;
  const trackTop = 64, trackH = 180;
  const toY = (n) => trackTop + (1 - n) * trackH;
  const barCenterY = toY(B.barY);
  const barPxH = B.barHalfH * 2 * trackH;
  const fishPxY = toY(B.fishY);
  const progH = Math.round(B.catchProg * trackH);
  const loudW = Math.round(B.loudness * 164);
  const pondFishY = 208 - B.catchProg * 74;
  const splash = G.clock < B.splashUntil;

  const pop = !isReplaying && G.clock < B.popUntil && B.popText
    ? `<g transform="translate(132 30)"><rect x="-98" y="-12" width="196" height="24" rx="12" fill="#262122"/><text y="4" text-anchor="middle" font-size="10.8" font-weight="800" fill="#ffd97d">${esc(B.popText)}</text></g>`
    : `<text x="16" y="30" font-size="12" font-weight="900" fill="#1e5370">🎣 Caught: ${B.catches}/${B.targetCatches}</text>`;

  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((B.elapsed / B.duration) * 100));

  el.innerHTML = `
    <rect width="${W}" height="${H}" fill="#eaf5f9"/>
    <path d="M10 174 Q74 162 138 172 T248 174 Q256 232 238 258 Q132 268 16 258 Q4 220 10 174 Z" fill="#89c5dc" stroke="#262122" stroke-width="1.8"/>
    <path d="M28 196 Q68 190 108 196 M142 210 Q180 204 218 210" fill="none" stroke="#fffdf6" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
    <rect x="0" y="144" width="96" height="16" rx="5" fill="#c7955c" stroke="#262122" stroke-width="1.8"/>
    <path d="M76 130 Q132 60 182 84" fill="none" stroke="#7a4b2e" stroke-width="3.6" stroke-linecap="round"/>
    <line x1="182" y1="84" x2="182" y2="${pondFishY.toFixed(1)}" stroke="#fffdf6" stroke-width="2.2" stroke-dasharray="${B.inside ? "none" : "5 3"}"/>
    <g transform="translate(64 122) rotate(${(B.loudness * -14).toFixed(1)})">${CAT_SOUL_SVG}</g>
    <g transform="translate(182 ${pondFishY.toFixed(1)})">
      ${B.inside ? `<circle r="26" fill="#ffe066" opacity="0.45"/>` : ""}
      <circle r="17" fill="${splash ? "#ffe066" : "#f49738"}" stroke="#262122" stroke-width="2.2"/>
      <text y="6" text-anchor="middle" font-size="16">${splash ? "✨" : "🐟"}</text>
    </g>
    <g transform="translate(16 232)">
      <text x="0" y="-5" font-size="10" font-weight="900" fill="#184766">🔊 Voice Lift (Loud=Up · Soft=Hover)</text>
      <rect width="164" height="11" rx="5.5" fill="#fffdf6" stroke="#262122" stroke-width="1.5"/>
      <rect width="${loudW}" height="11" rx="5.5" fill="${B.loudness > 0.36 ? "#e05a47" : "#4b83b8"}"/>
      <line x1="59" y1="-2" x2="59" y2="13" stroke="#262122" stroke-width="1.8"/>
    </g>
    <rect x="268" y="${trackTop}" width="56" height="${trackH}" rx="16" fill="#d8edf5" stroke="#262122" stroke-width="2.2"/>
    <rect x="272" y="${(barCenterY - barPxH / 2).toFixed(1)}" width="48" height="${barPxH.toFixed(1)}" rx="11"
      fill="${B.inside ? "rgba(111, 193, 124, 0.8)" : "rgba(224, 90, 71, 0.45)"}"
      stroke="${B.inside ? "#1d6e31" : "#a33322"}" stroke-width="2.6"/>
    <g transform="translate(296 ${fishPxY.toFixed(1)})">
      <circle r="13.5" fill="#f7b23b" stroke="#262122" stroke-width="2"/>
      <text y="5" text-anchor="middle" font-size="13.5">🐟</text>
    </g>
    <rect x="338" y="${trackTop}" width="24" height="${trackH}" rx="12" fill="#eadcc2" stroke="#262122" stroke-width="2"/>
    <rect x="340" y="${trackTop + trackH - progH}" width="20" height="${Math.max(4, progH)}" rx="10" fill="${B.inside ? "#4caf62" : "#d4961a"}"/>
    <text x="350" y="${trackTop + trackH + 14}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#262122">${Math.round(B.catchProg * 100)}%</text>
    ${pop}
    <rect x="0" y="0" width="${(W * pct / 100).toFixed(1)}" height="4" fill="#2c6294"/>`;
}

function drawFreezeSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.freeze) return;
  const F = G.freeze;
  const fr = friendOf(G.ctx.place);
  const startX = 36, goalX = 304;
  const headX = startX + F.progress * (goalX - startX);
  const laneY = 178;
  const shakeX = G.clock < F.shakeUntil ? Math.sin(G.clock * 70) * 5 : 0;

  const bgCol = F.light === "red" ? "#fbe3df" : F.light === "warn" ? "#fff4d4" : "#eef6ea";
  const arenaEl = $("#gm-arena", G.root);
  if (arenaEl && arenaEl.dataset.bg !== bgCol) {
    arenaEl.style.background = bgCol;
    arenaEl.dataset.bg = bgCol;
  }
  const lightBg = F.light === "red" ? "#c93b2b" : F.light === "warn" ? "#d48d16" : "#2f7a3f";
  const lightTxt = F.light === "red"
    ? "🔴 FREEZE!! STOP SINGING! 👀"
    : F.light === "warn"
      ? "🟡 TURNING AROUND… ❗"
      : (F.sustainSec >= 0.85 ? "🟢 ⚡ TURBO STRETCH!! KEEP GOING!" : "🟢 SING ANYTHING TO SPRINT!");

  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((F.elapsed / F.duration) * 100));

  const pop = !isReplaying && G.clock < F.popUntil && F.popText
    ? `<g transform="translate(195 78)"><rect x="-114" y="-12" width="228" height="24" rx="12" fill="#262122"/><text y="4" text-anchor="middle" font-size="10.8" font-weight="800" fill="#ffd97d">${esc(F.popText)}</text></g>`
    : "";

  const animalFlip = F.light === "green" ? "scale(-1, 1)" : "scale(1, 1)";
  const animalBubble = F.light === "red" ? "👀" : F.light === "warn" ? "❗" : "💤";

  el.innerHTML = `
    <rect width="${W}" height="${H}" fill="${bgCol}"/>
    <g transform="translate(158 32)">
      <rect x="-144" y="-16" width="288" height="32" rx="16" fill="${lightBg}" stroke="#262122" stroke-width="2.2"/>
      <text y="5" text-anchor="middle" font-size="11.5" font-weight="900" fill="#fffdf6">${lightTxt}</text>
    </g>
    ${pop}
    <rect x="16" y="210" width="358" height="20" rx="10" fill="#e6d6b8" stroke="#262122" stroke-width="1.8"/>
    <g transform="translate(${goalX + 8} ${laneY - 2})">
      <circle r="18" fill="#ffd54f" stroke="#262122" stroke-width="2.2"/>
      <path d="M-9 -5.5H9M-10 0H10M-9 5.5H9" stroke="#8c5408" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g transform="translate(344 ${laneY - 12})">
      <circle r="30" fill="${F.light === "red" ? "#ffd2cc" : "#fffdf6"}" stroke="#262122" stroke-width="2.2"/>
      <g transform="${animalFlip}">
        <image href="${fr.href}" x="-25" y="-27" width="50" height="52" preserveAspectRatio="xMidYMax meet"/>
      </g>
      <text x="0" y="-36" text-anchor="middle" font-size="17">${animalBubble}</text>
    </g>
    ${F.light === "red" ? `<polygon points="314,${laneY - 14} 20,${laneY - 64} 20,${laneY + 42}" fill="rgba(217, 69, 52, 0.16)"/>` : ""}
    <g transform="translate(${shakeX.toFixed(1)} 0)">
      <line x1="${startX}" y1="${laneY}" x2="${headX.toFixed(1)}" y2="${laneY}" stroke="${F.sustainSec >= 0.85 ? "#f4b93c" : "#e05a47"}" stroke-width="22" stroke-linecap="round"/>
      <line x1="${startX}" y1="${laneY}" x2="${headX.toFixed(1)}" y2="${laneY}" stroke="#262122" stroke-width="2.4" stroke-dasharray="4 7" stroke-linecap="round"/>
      <g transform="translate(${headX.toFixed(1)} ${laneY})">
        ${F.voiced ? `<circle r="24" fill="${F.light === "red" ? "#c93b2b" : "#4caf62"}" opacity="0.28"/>` : ""}
        ${CAT_SOUL_SVG}
      </g>
    </g>
    <text x="195" y="250" text-anchor="middle" font-size="11" font-weight="800" fill="#5e4b3a">Distance ${Math.round(F.progress * 100)}% · Clean Freezes ${F.cleanFreezes} · Caught ${F.caughtCount}</text>
    <rect x="0" y="0" width="${(W * pct / 100).toFixed(1)}" height="4" fill="${lightBg}"/>`;
}

function drawEchoSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.echo) return;
  const E = G.echo;
  const hitX = 82, yMid = 154, speed = 122;
  const fr = friendOf(G.ctx.place);

  let tokensSvg = "";
  if (!isReplaying && G.phase === "playing") {
    for (const ph of E.phrases) {
      for (const tk of ph.tokens) {
        const x = hitX + (tk.hitTime - E.elapsed) * speed;
        if (x < -90 || x > W + 12) continue;
        if (tk.kind === "tap") {
          const col = tk.grade === "perfect" || tk.grade === "good" ? "#6fc17c" : tk.grade === "miss" ? "#d98273" : "#eab034";
          tokensSvg += `<g transform="translate(${x.toFixed(1)} ${yMid})">
            <circle r="17" fill="${col}" stroke="#262122" stroke-width="2.2"/>
            <text y="4.5" text-anchor="middle" font-size="11" font-weight="900" fill="#262122">Tap</text>
          </g>`;
        } else if (tk.kind === "hold") {
          const w = (tk.dur || 0.65) * speed;
          const prog = Math.min(1, tk.held / 0.40);
          tokensSvg += `<g transform="translate(${x.toFixed(1)} ${yMid})">
            <rect x="0" y="-16" width="${w.toFixed(1)}" height="32" rx="16" fill="#f3e6cb" stroke="#262122" stroke-width="2.2"/>
            <rect x="0" y="-16" width="${(w * prog).toFixed(1)}" height="32" rx="16" fill="#e05a47"/>
            <text x="${(w / 2).toFixed(1)}" y="4.5" text-anchor="middle" font-size="11" font-weight="900" fill="#262122">Hold━━</text>
          </g>`;
        } else if (tk.kind === "rest") {
          tokensSvg += `<g transform="translate(${x.toFixed(1)} ${yMid})">
            <circle r="16" fill="#d9eef9" stroke="#2b6b94" stroke-width="2.2" stroke-dasharray="4 3"/>
            <text y="5" text-anchor="middle" font-size="13.5">🤫</text>
          </g>`;
        }
      }
    }
  }

  const ringScale = (1 + E.pulse * 0.22).toFixed(2);
  const bossScale = (1 + E.bossPulse * 0.18).toFixed(2);
  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((E.elapsed / E.duration) * 100));

  const pop = !isReplaying && G.clock < E.popUntil && E.popText
    ? `<g transform="translate(195 78)"><rect x="-92" y="-12" width="184" height="24" rx="12" fill="#262122"/><text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#ffd97d">${esc(E.popText)}</text></g>`
    : "";

  el.innerHTML = `
    <rect width="${W}" height="${H}" fill="#fcf5e3"/>
    <text x="16" y="30" font-size="11.5" font-weight="900" fill="#8c311f">${esc(E.phaseLabel)} · 🥁 ${E.hits}/${E.total}</text>
    <line x1="16" y1="${yMid}" x2="340" y2="${yMid}" stroke="#cbb792" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${hitX}" cy="${yMid}" r="29" fill="${E.voiced ? "#ffe082" : "#f3ead6"}" stroke="#8c311f" stroke-width="2.6" stroke-dasharray="5 4"/>
    ${tokensSvg}
    <g transform="translate(${hitX} ${yMid}) scale(${ringScale})">${CAT_SOUL_SVG}</g>
    <g transform="translate(346 ${yMid}) scale(${bossScale})">
      <circle r="27" fill="${E.bossPulse > 0.1 ? "#ffe066" : "#fffdf6"}" stroke="#262122" stroke-width="2.2"/>
      <image href="${fr.href}" x="-23" y="-24" width="46" height="48" preserveAspectRatio="xMidYMax meet"/>
    </g>
    ${pop}
    <text x="195" y="242" text-anchor="middle" font-size="10.8" font-weight="800" fill="#6b5847">💡 Pitch-free! Hum, sing, or make silly animal sounds on the beat</text>
    <rect x="0" y="0" width="${(W * pct / 100).toFixed(1)}" height="4" fill="#2f7a3f"/>`;
}

/* ---------- iOS Swipe-Down 3-Tone & Noise-Gate Bottom Sheet (`openTuneSheet`) ---------- */

function openTuneSheet() {
  if (!G) return;
  G.cal = {
    open: true,
    step: null,
    onlyNoise: false,
    prog: 0,
    samples: [],
    rmsSamples: [],
    testLane: 1,
    cursorY: 105,
    statusText: "Hum Low, Mid, or High — or take a deep breath to see noise filtering live!",
  };
  const sh = sheet(`
    <div class="gm-tune-head">
      <h2>Tune 3 Tones &amp; Noise Gate</h2>
      <p class="gm-tune-sub" id="gm-cal-sub">${esc(G.cal.statusText)}</p>
    </div>
    <svg class="hp-box-svg" id="gm-cal-svg" viewBox="0 0 352 204" aria-label="3-Tone Calibration Monitor"></svg>
    <div id="gm-cal-ctrl"></div>
  `, {
    onClose: () => {
      if (G) G.cal = null;
      drawCurrentPlayfield();
    },
  });
  G.calSheetEl = sh;
  renderTuneSheetControls();
  if (!G.micOn) toggleMic();
}

function renderTuneSheetControls() {
  if (!G?.cal || !G.calSheetEl) return;
  const sub = $("#gm-cal-sub", G.calSheetEl);
  if (sub) sub.textContent = G.cal.statusText;
  const box = $("#gm-cal-ctrl", G.calSheetEl);
  if (!box) return;

  const curPreset = G.gate.getPreset().id;
  const spread = Math.round(((G.profile.high - G.profile.low) / 2) * 10) / 10;
  const spreadMode = spread < 2.8 ? "compact" : spread > 3.7 ? "wide" : "std";
  const guiding = G.cal.step && G.cal.step !== "done";

  box.innerHTML = `
    <div class="hp-cal-grid" style="margin-top:8px">
      <div class="hp-songs">
        <span class="hp-mini-lbl">Spacing:</span>
        <button class="hp-chip${spreadMode === "compact" ? " on" : ""}" data-spread="2.4">Tight ±2.4</button>
        <button class="hp-chip${spreadMode === "std" ? " on" : ""}" data-spread="3.3">Wide ±3.3</button>
        <button class="hp-chip${spreadMode === "wide" ? " on" : ""}" data-spread="4.2">Extra ±4.2</button>
      </div>
      <div class="hp-songs">
        <span class="hp-mini-lbl">Noise Gate:</span>
        <button class="hp-chip${curPreset === "quiet" ? " on" : ""}" data-gpreset="quiet">Quiet Room</button>
        <button class="hp-chip${curPreset === "normal" ? " on" : ""}" data-gpreset="normal">Anti-Breath</button>
        <button class="hp-chip${curPreset === "noisy" ? " on" : ""}" data-gpreset="noisy">Noisy</button>
        <button class="hp-chip" data-act="cal-noise">🔇 Room (1s)</button>
      </div>
      <div class="hp-actions" style="margin-top:4px">
        <button class="btn small primary" data-act="cal-guided">${guiding ? "⏹ Cancel" : "🎤 Guided 3-Tone Tune"}</button>
        <button class="btn small" data-act="cal-dn">Key -1</button>
        <button class="btn small" data-act="cal-up">Key +1</button>
        <button class="btn small" data-act="cal-done">Done</button>
      </div>
    </div>`;

  $$("[data-spread]", box).forEach((b) => (b.onclick = () => {
    const sp = Number(b.dataset.spread) || 3.3;
    G.profile = normalizeThreeToneProfile({ low: G.profile.mid - sp, mid: G.profile.mid, high: G.profile.mid + sp });
    G.calibrated = true;
    saveCal();
    G.cal.statusText = `String spacing set to ±${sp} semitones (${noteName(Math.round(G.profile.low))} · ${noteName(Math.round(G.profile.mid))} · ${noteName(Math.round(G.profile.high))}).`;
    renderTuneSheetControls();
  }));
  $$("[data-gpreset]", box).forEach((b) => (b.onclick = () => {
    G.gate.setPreset(b.dataset.gpreset);
    saveCal();
    G.cal.statusText = `Noise gate set to ${b.textContent}. Try inhaling to test rejection!`;
    renderTuneSheetControls();
  }));
  $("[data-act=cal-noise]", box).onclick = () => startCalFlow(true);
  $("[data-act=cal-guided]", box).onclick = () => {
    if (G.cal.step && G.cal.step !== "done") {
      G.cal.step = null;
      G.cal.statusText = "Calibration cancelled.";
      renderTuneSheetControls();
    } else {
      startCalFlow(false);
    }
  };
  $("[data-act=cal-dn]", box).onclick = () => {
    G.profile = normalizeThreeToneProfile({ low: G.profile.low - 1, mid: G.profile.mid - 1, high: G.profile.high - 1 });
    G.calibrated = true;
    saveCal();
    playTone(G.profile.mid, 0.2, 0.45);
    renderTuneSheetControls();
  };
  $("[data-act=cal-up]", box).onclick = () => {
    G.profile = normalizeThreeToneProfile({ low: G.profile.low + 1, mid: G.profile.mid + 1, high: G.profile.high + 1 });
    G.calibrated = true;
    saveCal();
    playTone(G.profile.mid, 0.2, 0.45);
    renderTuneSheetControls();
  };
  $("[data-act=cal-done]", box).onclick = () => closeSheet();
}

function startCalFlow(onlyNoise) {
  if (!G?.cal) return;
  audioContext();
  if (!G.micOn) toggleMic();
  G.gate.reset();
  G.cal.step = "noise";
  G.cal.onlyNoise = onlyNoise;
  G.cal.prog = 0;
  G.cal.samples = [];
  G.cal.rmsSamples = [];
  G.cal.statusText = "🔇 Step 1: Stay quiet for 1 second to measure room noise…";
  renderTuneSheetControls();
}

function stepTuneSheet(dt, voice, gateInfo) {
  const C = G.cal;
  if (!C || !G.calSheetEl) return;
  const { lowMid, midHigh, profile } = threeToneBoundaries(G.profile);

  if (voice) {
    C.testLane = snapThreeLane(voice.midi, G.profile, C.testLane);
    const span = Math.max(3.5, (profile.high - profile.low) * 0.85);
    const norm = Math.max(-1, Math.min(1, (voice.midi - profile.mid) / span));
    C.cursorY += ((102 - norm * 62) - C.cursorY) * Math.min(1, dt * 20);
  } else {
    C.cursorY += (([50, 102, 154][C.testLane]) - C.cursorY) * Math.min(1, dt * 8);
  }

  if (C.step === "noise") {
    C.rmsSamples.push(gateInfo.rms || 0);
    C.prog = Math.min(1, C.prog + dt / 0.95);
    if (C.prog >= 1) {
      const sorted = [...C.rmsSamples].sort((a, b) => a - b);
      const p75 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.75))] || 0.003;
      G.gate.setAmbient(Math.max(0.0015, Math.min(0.035, p75)));
      saveCal();
      chime([523, 659]);
      if (C.onlyNoise) {
        C.step = "done";
        C.statusText = "✅ Room noise locked! Try inhaling to see breath noise filtered out.";
      } else {
        C.step = "low";
        C.prog = 0;
        C.samples = [];
        C.statusText = "⬇ Step 2: Hum a relaxed, comfortable LOW note…";
      }
      renderTuneSheetControls();
    }
  } else if (C.step === "low" || C.step === "mid" || C.step === "high") {
    if (voice && voice.source === "mic") {
      C.samples.push(voice.midi);
      C.prog = Math.min(1, C.samples.length / 26);
      if (C.prog >= 1) {
        const sorted = [...C.samples].sort((a, b) => a - b);
        const med = Math.round(sorted[Math.floor(sorted.length / 2)] * 2) / 2;
        C.samples = [];
        C.prog = 0;
        if (C.step === "low") {
          G.profile.low = med;
          G.profile.mid = Math.max(med + 3.0, G.profile.mid);
          G.profile.high = Math.max(G.profile.mid + 3.0, G.profile.high);
          C.step = "mid";
          chime([523]);
          C.statusText = `● Step 3: Low set (${noteName(Math.round(med))})! Now hum a natural MID note…`;
        } else if (C.step === "mid") {
          const cleanMid = Math.max(G.profile.low + 2.4, med);
          G.profile.mid = cleanMid;
          G.profile.high = Math.max(cleanMid + 3.0, G.profile.high);
          C.step = "high";
          chime([659]);
          C.statusText = `⬆ Step 4: Mid set (${noteName(Math.round(cleanMid))})! Now hum an easy HIGH note…`;
        } else {
          const cleanHigh = Math.max(G.profile.mid + 2.4, med);
          G.profile = normalizeThreeToneProfile({ low: G.profile.low, mid: G.profile.mid, high: cleanHigh });
          G.calibrated = true;
          saveCal();
          C.step = "done";
          C.prog = 1;
          chime([523, 659, 784, 1046]);
          buzz("success");
          C.statusText = `🎉 Tuned! Low ${noteName(Math.round(G.profile.low))} · Mid ${noteName(Math.round(G.profile.mid))} · High ${noteName(Math.round(G.profile.high))}`;
        }
        renderTuneSheetControls();
      }
    } else if (C.samples.length > 0) {
      C.samples.pop();
      C.prog = C.samples.length / 26;
    }
  }

  const svg = $("#gm-cal-svg", G.calSheetEl);
  if (!svg) return;
  const p = G.profile, onLane = C.testLane;
  const rmsToH = (r) => Math.min(128, Math.round(Math.sqrt(Math.max(0, r) / 0.10) * 128));
  const curH = rmsToH(gateInfo.rms || 0), thrH = rmsToH(gateInfo.onsetThr || 0.011), ambH = rmsToH(G.gate.getAmbient());

  const gateBadge = voice
    ? `✓ Your Voice (${noteName(Math.round(voice.midi))})`
    : gateInfo.reason === "breath_noise"
      ? "🛡 Filtered: Breath / Air"
      : gateInfo.reason === "below_gate"
        ? "🛡 Filtered: Room Noise"
        : "🔇 Listening…";
  const gateCol = voice ? "#1f6e34" : gateInfo.reason === "breath_noise" ? "#b85c14" : "#6b5847";

  svg.innerHTML = `
    <rect x="2" y="2" width="348" height="200" rx="16" fill="#fffdf6" stroke="#262122" stroke-width="2.4"/>
    <text x="16" y="17" font-size="10" font-weight="900" fill="${gateCol}">${esc(gateBadge)}</text>
    <rect x="14" y="24" width="234" height="50" rx="10" fill="${onLane === 0 && voice ? "#fde2dc" : "#faf1e4"}" stroke="${onLane === 0 ? "#e05a47" : "#d8c7a8"}" stroke-width="${onLane === 0 ? 2.4 : 1.4}"/>
    <text x="24" y="45" font-size="11" font-weight="900" fill="#c23f2d">⬆ High (${noteName(Math.round(p.high))})</text>
    <text x="24" y="60" font-size="9" font-weight="700" fill="#8c6d58">Above ${noteName(Math.round(midHigh))}</text>
    <rect x="14" y="78" width="234" height="48" rx="10" fill="${onLane === 1 && voice ? "#fef0c7" : "#faf1e4"}" stroke="${onLane === 1 ? "#d4961a" : "#d8c7a8"}" stroke-width="${onLane === 1 ? 2.4 : 1.4}"/>
    <text x="24" y="99" font-size="11" font-weight="900" fill="#9c6308">● Mid (${noteName(Math.round(p.mid))})</text>
    <text x="24" y="114" font-size="9" font-weight="700" fill="#8c6d58">Natural center zone</text>
    <rect x="14" y="130" width="234" height="50" rx="10" fill="${onLane === 2 && voice ? "#dcecf9" : "#faf1e4"}" stroke="${onLane === 2 ? "#4b83b8" : "#d8c7a8"}" stroke-width="${onLane === 2 ? 2.4 : 1.4}"/>
    <text x="24" y="151" font-size="11" font-weight="900" fill="#2c6294">⬇ Low (${noteName(Math.round(p.low))})</text>
    <text x="24" y="166" font-size="9" font-weight="700" fill="#8c6d58">Below ${noteName(Math.round(lowMid))}</text>
    <g transform="translate(212 ${C.cursorY.toFixed(1)})">${voice ? `<circle r="20" fill="${LANE_COLORS[onLane]}" opacity="0.28"/>` : ""}${CAT_SOUL_SVG}</g>
    <rect x="260" y="24" width="76" height="156" rx="12" fill="#f5ead4" stroke="#262122" stroke-width="1.8"/>
    <text x="298" y="38" text-anchor="middle" font-size="9.2" font-weight="900" fill="#262122">Noise Gate</text>
    <rect x="284" y="45" width="28" height="128" rx="8" fill="#e6d6b8" stroke="#262122" stroke-width="1.4"/>
    <rect x="285" y="${173 - ambH}" width="26" height="${ambH}" rx="4" fill="#b8a88e" opacity="0.6"/>
    <rect x="285" y="${173 - curH}" width="26" height="${curH}" rx="6" fill="${voice ? "#4caf62" : "#c79952"}"/>
    <line x1="274" y1="${173 - Math.min(124, thrH)}" x2="322" y2="${173 - Math.min(124, thrH)}" stroke="#bf452d" stroke-width="2.4" stroke-dasharray="4 2"/>
    ${C.step && C.step !== "done" ? `<rect x="14" y="187" width="234" height="8" rx="4" fill="#eadcc2"/><rect x="14" y="187" width="${(234 * C.prog).toFixed(1)}" height="8" rx="4" fill="#2f7a3f"/>` : ""}
  `;
}

/* ---------- Screen Shell & Main Loop ---------- */

function readVoice(dt) {
  if (!G) return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: 0.011, reason: "silent" } };
  if (G.touchSilenced) {
    G.gate.reset();
    return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: G.gate.thresholds().onset, reason: "silent" } };
  }
  if (G.touchMidi != null) {
    return {
      voice: { midi: G.touchMidi, conf: 0.99, rms: 0.075, source: "touch" },
      gateInfo: { active: true, midi: G.touchMidi, rms: 0.075, conf: 0.99, onsetThr: G.gate.thresholds().onset, reason: "voiced" },
    };
  }
  if (!G.micOn) return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: G.gate.thresholds().onset, reason: "silent" } };
  const f = readMic();
  if (f && f.midi != null && heardItself(f.midi)) {
    return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: G.gate.thresholds().onset, reason: "speaker_echo" } };
  }
  if (G.spec.mech === "echo" && !G.cal && f) {
    const thr = G.gate.thresholds().onset;
    if ((f.rms ?? 0) >= thr * 1.05 && ((f.conf ?? 0) >= 0.32 || (f.rms ?? 0) >= thr * 2.0)) {
      return {
        voice: { midi: f.midi || G.profile.mid, conf: f.conf ?? 0.6, rms: f.rms, source: "mic" },
        gateInfo: { active: true, midi: f.midi || G.profile.mid, rms: f.rms, conf: f.conf ?? 0.6, onsetThr: thr, reason: "voiced" },
      };
    }
    return { voice: null, gateInfo: { active: false, rms: f.rms ?? 0, conf: f.conf ?? 0, onsetThr: thr, reason: "below_gate" } };
  }

  const adapt = !(G.cal && G.cal.step === "noise");
  const g = G.gate.step(f, dt, adapt);
  if (!g.active || g.midi == null) return { voice: null, gateInfo: g };
  return { voice: { midi: g.midi, conf: g.conf, rms: g.rms, source: "mic" }, gateInfo: g };
}

function advanceGame(dt) {
  if (!G) return;
  G.clock += dt;
  if (G.phase !== "result" && G.face !== "neutral" && G.clock > G.faceUntil) {
    G.face = "neutral";
    paintJudge();
  }
  if (G.touchHoldUntil && G.clock > G.touchHoldUntil) {
    G.touchMidi = null;
    G.touchHoldUntil = 0;
  }

  if (stepReplay(dt)) return;

  const { voice, gateInfo } = readVoice(dt);
  const mr = $("#gm-mic-lbl", G.root);
  if (mr) {
    mr.textContent = voice
      ? (G.spec.mech === "bobber" || G.spec.mech === "freeze" || G.spec.mech === "echo" ? "🔊" : `🎵${noteName(Math.round(voice.midi))}`)
      : gateInfo.reason === "breath_noise"
        ? "🛡"
        : G.micOn ? "🎤" : "Off";
  }

  if (G.cal) {
    stepTuneSheet(dt, voice, gateInfo);
    return;
  }
  if (G.spec.mech === "loom") stepLoom(dt, voice, gateInfo);
  else if (G.spec.mech === "glide") stepGlide(dt, voice);
  else if (G.spec.mech === "bobber") stepBobber(dt, gateInfo);
  else if (G.spec.mech === "freeze") stepFreeze(dt, voice);
  else stepEcho(dt, voice);
}

export function stepGameScreen(seconds, fps = 50) {
  if (!G) return;
  const dt = 1 / Math.max(10, fps);
  const steps = Math.max(1, Math.round(seconds * fps));
  for (let i = 0; i < steps; i++) advanceGame(dt);
}

function startRaf() {
  if (!G || G.raf) return;
  G.lastT = performance.now() / 1000;
  const loop = () => {
    if (!G) return;
    const t = performance.now() / 1000;
    const dt = Math.min(0.06, Math.max(0.004, t - G.lastT));
    G.lastT = t;
    advanceGame(dt);
    G.raf = requestAnimationFrame(loop);
  };
  G.raf = requestAnimationFrame(loop);
}

async function toggleMic() {
  if (!G) return;
  audioContext();
  if (G.micOn) {
    clearVoiceClip();
    closeMic();
    G.micOn = false;
  } else {
    const ok = await openMic();
    G.micOn = !!ok;
  }
  const b = $("#gm-mic-btn", G?.root);
  if (b) b.classList.toggle("on", G.micOn);
}

function renderScreen() {
  if (!G || !G.root) return;
  const S = app.S;
  const p = placeById(G.ctx.place);
  const gName = garmentName(shownTime(S, G.ctx.place), G.ctx.zone);
  const sung = St.progress(S, G.ctx.place, G.ctx.time, G.ctx.zone);
  const segs = Array.from({ length: STEPS }, (_, k) => `<i${k + 1 === G.ctx.step ? ' class="now"' : k < sung ? ' class="done"' : ""}></i>`).join("");
  const picker = GAME_MECHANICS.map((m) =>
    `<button class="hp-chip${m.id === G.spec.mech ? " on" : ""}" data-pick-mech="${m.id}">${m.icon} ${m.short}</button>`
  ).join("");

  let readyOverlay = "";
  if (G.phase === "ready") {
    readyOverlay = `
      <div class="gm-ready-full">
        <div class="gm-ready-card">
          <span class="gm-badge">${esc(G.spec.badge)}</span>
          <h3 class="gm-stage-title">${esc(G.spec.title)}</h3>
          <p class="gm-stage-goal">${esc(G.spec.goal)}</p>
          <button class="btn primary gm-play-cta" data-act="start-play">▶ Play Stage</button>
          <div class="gm-ready-sub">${picker}</div>
        </div>
      </div>`;
  }

  let floatCtrl = "";
  if (G.phase === "playing") {
    if (G.spec.mech === "loom") {
      floatCtrl = `<div class="gm-float-row">
        <button class="gm-fbtn" data-lane-btn="0">⬆ High</button>
        <button class="gm-fbtn" data-lane-btn="1">● Mid</button>
        <button class="gm-fbtn" data-lane-btn="2">⬇ Low</button>
        <button class="gm-fbtn" data-act="silence-breath">🤫 Quiet</button>
        <button class="gm-fbtn ico" data-act="back-pick" aria-label="Switch Mode">🎮</button>
      </div>`;
    } else if (G.spec.mech === "glide") {
      floatCtrl = `<div class="gm-float-row">
        <div class="gm-fpad" id="gm-touch-pad">👆 Drag right ↗ / left ↘</div>
        <button class="gm-fbtn ico" data-act="restart" aria-label="Restart">↻</button>
        <button class="gm-fbtn ico" data-act="back-pick" aria-label="Switch Mode">🎮</button>
      </div>`;
    } else if (G.spec.mech === "bobber") {
      floatCtrl = `<div class="gm-float-row">
        <div class="gm-fpad" id="gm-bobber-pad">🔊 Hold = Loud (Up) · Release = Drop</div>
        <button class="gm-fbtn ico" data-act="restart" aria-label="Restart">↻</button>
        <button class="gm-fbtn ico" data-act="back-pick" aria-label="Switch Mode">🎮</button>
      </div>`;
    } else if (G.spec.mech === "freeze") {
      floatCtrl = `<div class="gm-float-row">
        <div class="gm-fpad" id="gm-freeze-pad">🏃 Hold = Sprint · Release = FREEZE</div>
        <button class="gm-fbtn ico" data-act="restart" aria-label="Restart">↻</button>
        <button class="gm-fbtn ico" data-act="back-pick" aria-label="Switch Mode">🎮</button>
      </div>`;
    } else {
      floatCtrl = `<div class="gm-float-row">
        <div class="gm-fpad" id="gm-echo-pad">🥁 Tap = Short · Hold = Long━━</div>
        <button class="gm-fbtn ico" data-act="restart" aria-label="Restart">↻</button>
        <button class="gm-fbtn ico" data-act="back-pick" aria-label="Switch Mode">🎮</button>
      </div>`;
    }
  }

  G.root.innerHTML = `
    <header class="take-head gm-head">
      <button class="icon-btn" data-act="exit" aria-label="Back to Home">✕</button>
      <div class="take-title">
        <b>${esc(gName)}</b>
        <span class="psegs" aria-hidden="true">${segs}</span>
        <span class="sub">${esc(p.name)} · ${esc(G.spec.title)}</span>
      </div>
      <div class="gm-top-r">
        <button class="hp-cal-btn" data-act="open-tune">🎛️ Tune</button>
        <button class="hp-mic${G.micOn ? " on" : ""}" id="gm-mic-btn"><span id="gm-mic-lbl">${G.micOn ? "🎤" : "Off"}</span></button>
      </div>
    </header>

    <div class="gm-arena" id="gm-arena" style="background:${esc(G.spec.bg || "#fffdf6")}">
      <svg class="gm-svg-full" id="gm-box-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="Game Stage"></svg>
      <div class="judge-peek" id="gm-judge-peek" aria-hidden="true"></div>
      <div class="gm-float-bar" id="gm-float-bar"${G.phase !== "playing" ? " hidden" : ""}>${floatCtrl}</div>
      <div class="gm-replay-bar" id="gm-replay-bar" hidden>
        <span id="gm-replay-lbl">🎙️ Replaying…</span>
        <button class="btn small primary" data-act="stop-rep">⏹ Stop</button>
      </div>
      ${readyOverlay}
    </div>

    <div class="judge-wrap" id="gm-judge-wrap">
      <div class="judge-art" id="gm-judge"></div>
      <div class="fx" id="gm-fx" aria-hidden="true"></div>
      <div class="judge-paddle" id="gm-paddle" hidden>10</div>
      <div class="stitch-pop" id="gm-stitch-pop" hidden>🐈 The cat grew longer!</div>
    </div>`;

  G.judgeBack = "";
  paintJudge(true);
  paintComboFx(G.tier);
  if (G.phase === "playing") paintPeek(G.face, "");
  drawCurrentPlayfield();
  wireGameEvents();
}

function wireGameEvents() {
  const r = G.root;
  $("[data-act=exit]", r).onclick = () => {
    leaveGameScreen();
    show("home", { noAutoPick: true });
  };
  $("#gm-mic-btn", r).onclick = () => toggleMic();
  $$("[data-act=open-tune]", r).forEach((b) => (b.onclick = () => openTuneSheet()));

  const stopRep = $("[data-act=stop-rep]", r);
  if (stopRep) stopRep.onclick = () => {
    stopReplayPlayback();
    openResultSheet();
  };

  const startBtn = $("[data-act=start-play]", r);
  if (startBtn) startBtn.onclick = () => {
    audioContext();
    G.touchSilenced = false;
    if (!G.micOn) toggleMic().then(() => { if (G?.phase === "playing") startVoiceClip(); });
    resetStageState(true);
    renderScreen();
  };

  $$("[data-pick-mech]", r).forEach((b) => (b.onclick = () => {
    G.overrideMech = b.dataset.pickMech;
    G.spec = stageSpecFor(G.ctx, G.overrideMech);
    resetStageState(false);
    renderScreen();
  }));

  const backPick = $("[data-act=back-pick]", r);
  if (backPick) backPick.onclick = () => {
    stopVoiceClip();
    resetStageState(false);
    renderScreen();
  };

  const reBtn = $("[data-act=restart]", r);
  if (reBtn) reBtn.onclick = () => {
    audioContext();
    G.touchSilenced = false;
    resetStageState(true);
    renderScreen();
  };

  $$("[data-lane-btn]", r).forEach((b) => (b.onclick = () => {
    audioContext();
    const ln = Number(b.dataset.laneBtn);
    G.touchSilenced = false;
    if (G.loom) G.loom.lane = ln;
    G.touchMidi = [G.profile.high + 0.6, G.profile.mid, G.profile.low - 0.6][ln];
    G.touchHoldUntil = G.clock + 1.35;
    buzz("light");
  }));

  const silBtn = $("[data-act=silence-breath]", r);
  if (silBtn) silBtn.onclick = () => {
    G.touchMidi = null;
    G.touchHoldUntil = 0;
    G.touchSilenced = true;
    setTimeout(() => { if (G) G.touchSilenced = false; }, 1000);
    buzz("light");
  };

  const svg = $("#gm-box-svg", r);
  if (svg && G.spec.mech === "loom") {
    svg.onclick = (e) => {
      if (G.phase !== "playing") return;
      const hit = e.target.closest?.("[data-lane]");
      if (hit) {
        audioContext();
        const ln = Number(hit.dataset.lane);
        G.touchSilenced = false;
        if (G.loom) G.loom.lane = ln;
        G.touchMidi = [G.profile.high + 0.6, G.profile.mid, G.profile.low - 0.6][ln];
        G.touchHoldUntil = G.clock + 1.25;
        buzz("light");
      }
    };
  }

  const pad = $("#gm-touch-pad", r);
  if (pad) {
    const setFromEvent = (e) => {
      audioContext();
      const rect = pad.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      G.touchMidi = G.profile.mid - 3.5 + frac * 11.5;
      G.touchHoldUntil = 0;
    };
    pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture?.(e.pointerId); setFromEvent(e); });
    pad.addEventListener("pointermove", (e) => { if (G.touchMidi != null) setFromEvent(e); });
    const endTouch = () => { G.touchMidi = null; };
    pad.addEventListener("pointerup", endTouch);
    pad.addEventListener("pointercancel", endTouch);
  }

  const bobPad = $("#gm-bobber-pad", r);
  if (bobPad) {
    const down = (e) => { e.preventDefault?.(); audioContext(); G.touchLoud = 0.88; };
    const up = () => { G.touchLoud = null; };
    bobPad.addEventListener("pointerdown", (e) => { bobPad.setPointerCapture?.(e.pointerId); down(e); });
    bobPad.addEventListener("pointerup", up);
    bobPad.addEventListener("pointercancel", up);
  }

  const holdPad = $("#gm-freeze-pad", r) || $("#gm-echo-pad", r);
  if (holdPad) {
    const down = (e) => { e.preventDefault?.(); audioContext(); G.touchMidi = G.profile.mid; G.touchHoldUntil = 0; };
    const up = () => { G.touchMidi = null; };
    holdPad.addEventListener("pointerdown", (e) => { holdPad.setPointerCapture?.(e.pointerId); down(e); });
    holdPad.addEventListener("pointerup", up);
    holdPad.addEventListener("pointercancel", up);
  }
}

export function renderGameScreen(root, { ctx = null } = {}) {
  leaveGameScreen();
  const realCtx = ctx || St.nextTake(app.S, app.S.here) || { place: app.S.here, time: shownTime(app.S, app.S.here), zone: "bottom", step: 1 };
  const saved = loadCal();
  const gate = createVoiceGate(saved?.presetId || "normal", saved?.ambient || 0.003);
  G = {
    root,
    ctx: realCtx,
    overrideMech: null,
    spec: stageSpecFor(realCtx, null),
    phase: "ready",
    recordedOnce: false,
    result: null,
    micOn: micReady(),
    profile: saved?.profile || { low: 53.7, mid: 57.0, high: 60.3 },
    calibrated: saved?.calibrated || false,
    gate,
    cal: null,
    calSheetEl: null,
    touchMidi: null,
    touchLoud: null,
    touchHoldUntil: 0,
    touchSilenced: false,
    face: "neutral",
    faceUntil: 0,
    peekFace: "",
    peekTag: "",
    judgeBack: "",
    streak: 0,
    tier: 0,
    clock: 0,
    raf: 0,
    lastT: 0,
    lastRun: null,
    replay: null,
    loom: null,
    glide: null,
    bobber: null,
    freeze: null,
    echo: null,
  };
  if (typeof window !== "undefined") window.LC_GAME_STEP = stepGameScreen;
  resetStageState(false);
  renderScreen();
  openMic().then((ok) => {
    if (!G) return;
    G.micOn = !!ok;
    const b = $("#gm-mic-btn", G.root);
    if (b) b.classList.toggle("on", G.micOn);
  }).catch(() => {});
  startRaf();
}

app.screens.game = { fullscreen: true, render: renderGameScreen, leave: leaveGameScreen };

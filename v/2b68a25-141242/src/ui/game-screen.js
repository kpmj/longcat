/* Production Game Mode Screen ("game"):
   Dedicated woodblock-styled gameplay UX/UI built directly on Longcat's real progression, garments, stops, skies,
   resident animals, Treats, and on-device ephemeral voice replay.
   Reuses the unit-tested voice-gate, 3-tone profile, and aerodynamic wind-momentum engines from hum-proto.js. */
import { app, show, sheet, closeSheet, esc, toast, $, $$, shownTime, paintDock } from "./app.js";
import * as St from "../state.js";
import { STEPS, placeById, garmentName } from "../content.js";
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
import { judgeBustSvg } from "../art/index.js";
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

const CAT_SOUL_SVG = inked(catHead(0, 0, 0.76, "normal", 1, COATS.ginger, "point"));
const LOOM_Y = [52, 112, 172];
const PENTA = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2];
const LANE_COLORS = ["#e05a47", "#eab034", "#4b83b8"];
const CAL_STORAGE_KEY = "lc_proto_cal_v35";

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

/* Interleaved Stage Choreography across every Stop & Step:
   Alternates Loom (odd steps) & Wind Glider (even steps) so no two consecutive stages ever feel repetitive! */
export function stageSpecFor(ctx, overrideMech = null) {
  const place = ctx?.place || "onsen";
  const step = Math.max(1, Number(ctx?.step) || 1);
  const friend = RESIDENT_FRIENDS[place] || RESIDENT_FRIENDS.onsen;
  const mech = overrideMech === "loom" || overrideMech === "glide"
    ? overrideMech
    : (step % 2 === 1 ? "loom" : "glide");

  if (mech === "loom") {
    const idx = Math.floor((step - 1) / 2) % 3;
    if (idx === 0) {
      return {
        mech: "loom",
        variant: "boss",
        title: `${friend.name} Toss`,
        badge: "🧶 3-String Loom",
        goal: `Hum High, Mid & Low to catch spools, dodge ${friend.name}'s fireballs, and fill 3 colors for Fever!`,
      };
    }
    if (idx === 1) {
      return {
        mech: "loom",
        variant: "clouds",
        title: "Breath Clouds & Ribbons",
        badge: "🧶 3-String Loom",
        goal: "Hold steady on yarn ribbons, and stay quiet to glide smoothly through blue breath clouds!",
      };
    }
    return {
      mech: "loom",
      variant: "twinkle",
      title: "Starlight Secret Melody",
      badge: "🌟 Secret Song Loom",
      secretTitle: "Twinkle Twinkle Little Star",
      secretLanes: TWINKLE_LANES,
      goal: "Hint: hum the relative melody of a famous bedtime star song in ANY key to dodge every fireball!",
    };
  }

  const gIdx = Math.floor((step - 1) / 2) % 3;
  if (gIdx === 0) {
    return {
      mech: "glide",
      variant: "hills",
      title: "Thermal Glide Hills",
      badge: "🪂 Wind Glider",
      goal: "Slide your voice up (woo~↗) & down (ah~↘) along the wind rails to open your cape and light pearls!",
    };
  }
  if (gIdx === 1) {
    return {
      mech: "glide",
      variant: "canyon",
      title: "Cloud Canyon Launch",
      badge: "🪂 Wind Glider",
      goal: "Slide upward on the ramp to fill Wind Boost, launch across the canyon, and ring the golden bell!",
    };
  }
  return {
    mech: "glide",
    variant: "coaster",
    title: "S-Wave Sky Coaster",
    badge: "🪂 Wind Glider",
    goal: "Slide smoothly up and down the S-wave in one breath to perform a 360° mid-air barrel roll!",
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

function judgeHeroSvg(face) {
  const S = app.S;
  const place = G.ctx.place;
  const time = shownTime(S, place);
  const scene = St.homeScene(S, place, app.real(), { time, face });
  return judgeBustSvg({
    place,
    time,
    face,
    headItem: scene.headItem,
    animate: true,
    garments: scene.garments,
  });
}

function setJudgeMood(face, ttl = 1.2) {
  if (!G) return;
  G.face = face;
  G.faceUntil = G.clock + ttl;
  const el = $("#gm-judge", G.root);
  if (el) el.innerHTML = judgeHeroSvg(G.face);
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
}

function startReplay(withMusic = false) {
  if (!G?.lastRun || !G.lastRun.frames.length) return;
  audioContext();
  stopReplayPlayback();
  G.replay = {
    playing: true,
    withMusic,
    elapsed: 0,
    noteIdx: 0,
    duration: G.lastRun.duration,
  };
  if (G.lastRun.hasMicAudio) {
    playVoiceClip({
      gain: withMusic ? 1.0 : 1.25,
      onEnded: () => {
        if (G?.replay) {
          G.replay.playing = false;
          G.replay = null;
          renderResultPanel();
        }
      },
    });
  }
  renderResultPanel();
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
    } else if (G.glide) {
      G.glide.catY = cur.catY ?? G.glide.catY;
      G.glide.capeOpen = cur.capeOpen ?? 0;
      G.glide.tiltDeg = cur.tiltDeg ?? 0;
      G.glide.rollAngle = cur.rollAngle ?? 0;
      drawGlideSvg(true, R.elapsed, R.duration);
    }
  }
  if (R.elapsed >= R.duration + 0.15) {
    stopReplayPlayback();
    renderResultPanel();
  }
  return true;
}

/* ---------- Stage Builders (Loom & Glider) ---------- */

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
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 360, semi: PENTA[id % PENTA.length], ...s });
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
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 360, semi: PENTA[id % PENTA.length], ...s });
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
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 360, semi: 0, ...s });
  }
  return items;
}

function buildGlideRamps(variant) {
  if (variant === "hills") {
    return [
      { id: 1, kind: "ramp", dir: "up",   t: 0.7, dur: 2.3, y0: 170, y1: 56,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 2, kind: "ramp", dir: "down", t: 4.5, dur: 2.3, y0: 56,  y1: 170, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "ramp", dir: "up",   t: 8.3, dur: 2.4, y0: 172, y1: 52,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 4, kind: "ramp", dir: "down", t: 12.2, dur: 2.2, y0: 52, y1: 168, pearls: [false, false, false, false, false], bellLit: false },
    ];
  }
  if (variant === "canyon") {
    return [
      { id: 1, kind: "canyon", dir: "up", t: 0.8, dur: 2.2, gapDur: 1.55, y0: 174, y1: 60, pearls: [false, false, false, false, false], bellLit: false, launched: false },
      { id: 2, kind: "ramp",   dir: "down", t: 5.9, dur: 2.0, y0: 58, y1: 170, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "canyon", dir: "up", t: 9.4, dur: 2.2, gapDur: 1.60, y0: 174, y1: 54, pearls: [false, false, false, false, false], bellLit: false, launched: false },
    ];
  }
  return [
    { id: 1, kind: "wave", t: 0.8, dur: 3.5, yBase: 166, yPeak: 50, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 2, kind: "wave", t: 6.2, dur: 3.5, yBase: 168, yPeak: 46, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 3, kind: "canyon", dir: "up", t: 11.6, dur: 2.2, gapDur: 1.55, y0: 174, y1: 54, pearls: [false, false, false, false, false], bellLit: false, launched: false },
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
    G.glide = null;
  } else {
    G.glide = {
      elapsed: 0,
      duration: 16.6,
      catY: 180,
      catVy: 0,
      tiltDeg: 0,
      windState: { clock: 0, history: [], smoothMidi: null, anchorMidi: null, caughtWind: false, windEnergy: 0, dropoutAge: 0, lastDir: null },
      capeOpen: 0,
      boost: 0,
      soarStart: 0,
      soarDur: 0,
      soarFromY: 60,
      rollAngle: 0,
      pearlsLit: 0,
      bellsRung: 0,
      rideState: "idle",
      flatWarn: "",
      warnUntil: 0,
      ramps: buildGlideRamps(G.spec.variant),
    };
    G.loom = null;
  }
  if (active) beginRecording();
}

/* ---------- Completing a Stage: Real Progression, Treats & Viral Replay ---------- */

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
  setJudgeMood("score10", 5.0);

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
    G.lastRun.duration = Math.max(1, G.spec.mech === "loom" ? G.loom.elapsed : G.glide.elapsed);
    G.lastRun.secretMatched = secretHit;
    voiceClipInfo().then((info) => {
      if (!G?.lastRun) return;
      G.lastRun.hasMicAudio = !!info?.ok;
      renderResultPanel();
    }).catch(() => {});
  }
  renderScreen();
}

/* ---------- Frame Step Loops ---------- */

function stepSpringY(gl, targetY, omega, dt) {
  const safeDt = Math.min(0.05, dt);
  const diff = gl.catY - targetY;
  const accel = -omega * omega * diff - 2 * omega * gl.catVy;
  gl.catVy += accel * safeDt;
  gl.catY = Math.max(28, Math.min(198, gl.catY + gl.catVy * safeDt));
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

  const speed = 132, catX = 64, nowSec = G.clock;
  const inFever = nowSec < L.feverUntil;
  const isBoss = G.spec.variant === "boss";

  L.tailPts.unshift({ x: catX - 8, y: L.catY });
  for (const pt of L.tailPts) pt.x -= speed * dt * 0.78;
  while (L.tailPts.length > 28) L.tailPts.pop();

  if (isBoss) {
    const upcoming = L.items.find((it) => it.bossLane != null && L.elapsed >= it.t - 0.65 && L.elapsed <= it.t + 0.2);
    const wantBossY = upcoming ? LOOM_Y[upcoming.bossLane] : LOOM_Y[1];
    L.bossY += (wantBossY - L.bossY) * Math.min(1, dt * 10);
  }

  const startX = isBoss ? 304 : 344;
  for (const it of L.items) {
    if (L.elapsed < it.t - 0.8) continue;
    it.x = startX - (L.elapsed - it.t) * speed;
    if (L.elapsed < it.t || it.hit) continue;

    if (it.kind === "spool") {
      if (Math.abs(it.x - catX) <= 21 && Math.abs(LOOM_Y[it.lane] - L.catY) <= 25) {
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
          setJudgeMood("applause", 1.5);
        } else {
          setJudgeMood("pleased", 0.9);
        }
      }
    } else if (it.kind === "ribbon") {
      const wPx = (it.len || 1.1) * speed;
      const onX = catX >= it.x - 10 && catX <= it.x + wPx + 10;
      const onLane = Math.abs(LOOM_Y[it.lane] - L.catY) <= 26;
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
          setJudgeMood("nod", 1.2);
        }
      }
      if (it.x + wPx < -20) it.hit = true;
    } else if (it.kind === "cloud") {
      if (Math.abs(it.x - catX) <= 18) {
        it.hit = true;
        if (!L.voiced) {
          L.cloudsPassed++;
          L.score += 2;
          chime([659, 784, 1046]);
          buzz("light");
          showPop(L, "🤫 Smooth Silent Breath! +2");
          setJudgeMood("slow-blink", 1.1);
        } else {
          playTone(G.profile.mid - 4, 0.16, 0.34);
          showPop(L, "☁️ Stay quiet on blue clouds!");
          setJudgeMood("oops", 0.8);
        }
      }
    } else if (it.kind === "dual") {
      if (Math.abs(it.x - catX) <= 17) {
        it.hit = true;
        if (L.lane === it.safeLane) {
          L.score += 2;
          buzz("light");
          showPop(L, "⚡ Clean Dodge!");
          setJudgeMood("ear-flick", 0.9);
        } else {
          playTone(G.profile.mid - 5, 0.15, 0.34);
          showPop(L, "⚠️ Watch the red warning lane!");
          setJudgeMood("oops", 0.7);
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
  const nowSec = G.clock, speed = 104, catX = 76;
  const soaring = gl.soarDur > 0 && (nowSec - gl.soarStart) < gl.soarDur;

  let activeRamp = null, activeU = 0;
  if (G.phase === "playing") {
    for (const rm of gl.ramps) {
      const x0 = 340 - (gl.elapsed - rm.t) * speed;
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
  const freeY = freeLift.y + 10;

  if (soaring) {
    const s = Math.max(0, Math.min(1, (nowSec - gl.soarStart) / gl.soarDur));
    const arcY = gl.soarFromY * (1 - s) + 144 * s - Math.sin(Math.PI * s) * 34;
    stepSpringY(gl, Math.max(38, arcY), 16, dt);
    gl.capeOpen += (1 - gl.capeOpen) * Math.min(1, dt * 14);
  } else if (activeRamp && mom.windEnergy > 0.08) {
    const ry = rampYAt(activeRamp, activeU);
    const w = Math.min(1, mom.windEnergy * 1.25);
    const wSmooth = w * w * (3 - 2 * w);
    stepSpringY(gl, freeY * (1 - wSmooth) + ry * wSmooth, 14.5, dt);
  } else {
    stepSpringY(gl, freeY, freeLift.voiced ? 8.5 : 5.2, dt);
  }

  const wantTilt = Math.max(-26, Math.min(24, (gl.catVy / 140) * 20));
  gl.tiltDeg += (wantTilt - gl.tiltDeg) * Math.min(1, dt * 12);
  if (gl.rollAngle > 0) gl.rollAngle = Math.max(0, gl.rollAngle - dt * 680);

  if (G.phase !== "playing") {
    if (!soaring) gl.capeOpen *= 0.85;
    drawGlideSvg();
    return;
  }

  gl.elapsed += dt;

  for (const rm of gl.ramps) {
    const x0 = 340 - (gl.elapsed - rm.t) * speed;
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
          setJudgeMood("ear-flick", 0.9);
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
        } else {
          gl.flatWarn = "☁️ Landed on soft clouds — slide up to charge boost!";
          gl.warnUntil = nowSec + 1.4;
        }
        gl.boost = 0;
      }
      const bellX = x0 + wPx + rm.gapDur * speed * 0.72;
      if (!rm.bellLit && Math.hypot(bellX - catX, 64 - gl.catY) <= 36) {
        rm.bellLit = true;
        gl.bellsRung++;
        chime([784, 988, 1175, 1568]);
        buzz("success");
        setJudgeMood("applause", 1.6);
      }
    } else {
      const bellX = x0 + wPx;
      const litEnough = rm.pearls.filter(Boolean).length >= Math.ceil(rm.pearls.length * 0.6);
      if (!rm.bellLit && litEnough && Math.abs(bellX - catX) <= 26) {
        rm.bellLit = true;
        gl.bellsRung++;
        chime([659, 784, 1046, 1318]);
        buzz("success");
        setJudgeMood("applause", 1.4);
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

/* ---------- Playfield SVG Renderers (352 × 228) ---------- */

function drawLoomSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.loom) return;
  const L = G.loom;
  const catX = 64, nowSec = G.clock, speed = 132;
  const inFever = nowSec < L.feverUntil;
  const isBoss = G.spec.variant === "boss";
  const startX = isBoss ? 304 : 344;
  const fr = friendOf(G.ctx.place);

  const laneNotes = [noteName(Math.round(G.profile.high)), noteName(Math.round(G.profile.mid)), noteName(Math.round(G.profile.low))];
  const strings = LOOM_Y.map((y, idx) => {
    const on = L.lane === idx;
    const lbl = idx === 0 ? `High ${laneNotes[0]}` : idx === 1 ? `Mid ${laneNotes[1]}` : `Low ${laneNotes[2]}`;
    return `<g class="hp-str-hit" data-lane="${idx}">
      <rect x="6" y="${y - 26}" width="340" height="52" fill="transparent"/>
      <line x1="14" y1="${y}" x2="338" y2="${y}" stroke="${on ? LANE_COLORS[idx] : "#cbb792"}" stroke-width="${on ? 3.5 : 2}" stroke-dasharray="${on ? "none" : "5 4"}"/>
      <text x="18" y="${y - 10}" font-size="9.8" font-weight="800" fill="${on ? LANE_COLORS[idx] : "#8c7762"}">${lbl}</text>
    </g>`;
  }).join("");

  let tailD = "";
  if (!isReplaying && L.tailPts.length >= 2) {
    tailD = `M${catX - 6} ${L.catY.toFixed(1)} ` + L.tailPts.slice(0, Math.min(26, 5 + L.score)).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  }

  let objs = "";
  if (!isReplaying && G.phase === "playing") {
    for (const it of L.items) {
      if (L.elapsed < it.t - 0.75) continue;
      if (L.elapsed < it.t) {
        if (it.kind === "dual") {
          for (let ln = 0; ln < 3; ln++) {
            if (ln === it.safeLane) {
              objs += `<text x="292" y="${LOOM_Y[ln] + 4}" font-size="10.5" font-weight="900" fill="#2f7a3f">✓Safe</text>`;
            } else {
              objs += `<line x1="74" y1="${LOOM_Y[ln]}" x2="334" y2="${LOOM_Y[ln]}" stroke="#d94534" stroke-width="2.5" stroke-dasharray="6 4" opacity="0.75"/>
                <text x="326" y="${LOOM_Y[ln] + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#d94534">⚠</text>`;
            }
          }
        }
        continue;
      }
      if (it.hit) continue;
      const x = startX - (L.elapsed - it.t) * speed;
      if (it.kind === "ribbon") {
        const wPx = (it.len || 1.1) * speed;
        if (x + wPx < -20 || x > 362) continue;
        const y = LOOM_Y[it.lane], col = LANE_COLORS[it.lane];
        objs += `<g transform="translate(${x.toFixed(1)} ${y})">
          <rect x="0" y="-9.5" width="${wPx.toFixed(1)}" height="19" rx="9.5" fill="#f3e6cb" stroke="#262122" stroke-width="2"/>
          <rect x="0" y="-9.5" width="${(wPx * it.prog).toFixed(1)}" height="19" rx="9.5" fill="${col}"/>
          <text x="${(wPx / 2).toFixed(1)}" y="4" text-anchor="middle" font-size="9.8" font-weight="800" fill="#262122">Hold ${Math.round(it.prog * 100)}%</text>
        </g>`;
      } else if (x >= -24 && x <= 362) {
        if (it.kind === "spool") {
          const y = LOOM_Y[it.lane], col = inFever ? "#ffd54f" : LANE_COLORS[it.lane];
          objs += `<g transform="translate(${x.toFixed(1)} ${y})">
            <circle r="13.5" fill="${col}" stroke="#262122" stroke-width="2"/>
            <path d="M-7 -4H7M-8 0H8M-7 4H7" stroke="#fffdf6" stroke-width="1.6" stroke-linecap="round"/>
          </g>`;
        } else if (it.kind === "cloud") {
          objs += `<g transform="translate(${x.toFixed(1)} 112)">
            <rect x="-16" y="-80" width="32" height="160" rx="16" fill="rgba(162, 217, 247, 0.8)" stroke="#2b6b94" stroke-width="2.2" stroke-dasharray="4 3"/>
            <text y="-4" text-anchor="middle" font-size="13">🤫</text>
            <text y="12" text-anchor="middle" font-size="9" font-weight="900" fill="#184766">Breathe</text>
          </g>`;
        } else if (it.kind === "dual") {
          for (let ln = 0; ln < 3; ln++) {
            if (ln === it.safeLane) continue;
            objs += `<g transform="translate(${x.toFixed(1)} ${LOOM_Y[ln]})">
              <circle r="13" fill="#c94432" stroke="#262122" stroke-width="2"/>
              <text y="4" text-anchor="middle" font-size="11" font-weight="900" fill="#fffdf6">✕</text>
            </g>`;
          }
        }
      }
    }
  }

  const bossSvg = isBoss && !isReplaying && G.phase !== "result"
    ? `<g transform="translate(322 ${L.bossY.toFixed(1)})">
        <circle r="20" fill="#fde6a6" stroke="#262122" stroke-width="2"/>
        <image href="${fr.href}" x="-18" y="-20" width="36" height="38" preserveAspectRatio="xMidYMax meet"/>
      </g>`
    : "";

  const recipeDots = [0, 1, 2].map((i) =>
    `<circle cx="${24 + i * 16}" cy="18" r="5.5" fill="${L.recipe[i] ? LANE_COLORS[i] : "#efe3ca"}" stroke="#262122" stroke-width="1.6"/>`
  ).join("");

  const gateNote = L.gateReason === "breath_noise" ? "🛡 Breath filtered" : L.voiced ? "" : "🤫 Quiet";
  const badge = isReplaying
    ? `<g transform="translate(176 22)"><rect x="-82" y="-11" width="164" height="22" rx="11" fill="#bf452d"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fffdf6">🎙️ Replaying your take…</text></g>`
    : (nowSec < L.popUntil && L.popText
        ? `<g transform="translate(176 22)"><rect x="-98" y="-12" width="196" height="22" rx="11" fill="#262122"/><text y="3" text-anchor="middle" font-size="10.2" font-weight="800" fill="#ffd97d">${esc(L.popText)}</text></g>`
        : "");

  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((L.elapsed / L.duration) * 100));

  el.innerHTML = `
    <rect x="2" y="2" width="348" height="224" rx="18" fill="${inFever ? "#fff7db" : "#fffdf6"}" stroke="${isReplaying ? "#bf452d" : inFever ? "#d4961a" : "#262122"}" stroke-width="2.6"/>
    ${recipeDots}
    <text x="72" y="22" font-size="9.5" font-weight="800" fill="#6b5847">${G.spec.variant === "twinkle" ? "🌟 Secret Song" : inFever ? "⚡ FEVER x2!" : "3-Color Pattern"}</text>
    ${strings}
    ${tailD ? `<path d="${tailD}" fill="none" stroke="${inFever ? "#f4b93c" : LANE_COLORS[L.lane]}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
    ${objs}
    ${bossSvg}
    <g transform="translate(${catX} ${L.catY.toFixed(1)})">
      ${L.voiced ? `<circle r="21" fill="${LANE_COLORS[L.lane]}" opacity="0.24"/>` : `<text x="26" y="-11" text-anchor="start" font-size="9.2" font-weight="800" fill="#2b6b94">${gateNote}</text>`}
      ${CAT_SOUL_SVG}
    </g>
    ${badge}
    <rect x="18" y="212" width="316" height="5.5" rx="2.8" fill="#eadcc2"/>
    <rect x="18" y="212" width="${(3.16 * pct).toFixed(1)}" height="5.5" rx="2.8" fill="#bf452d"/>
    <text x="334" y="22" text-anchor="end" font-size="11.5" font-weight="800" fill="#262122">🧶 ${L.score}</text>`;
}

function drawGlideSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#gm-box-svg", G?.root);
  if (!el || !G?.glide) return;
  const gl = G.glide;
  const catX = 76, speed = 104, nowSec = G.clock;

  let scenery = "";
  if (!isReplaying && G.phase === "playing") {
    for (const rm of gl.ramps) {
      const x0 = 340 - (gl.elapsed - rm.t) * speed;
      const wPx = rm.dur * speed;
      if (x0 + wPx + 180 < -30 || x0 > 370) continue;

      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        pts.push(`${(x0 + u * wPx).toFixed(1)},${rampYAt(rm, u).toFixed(1)}`);
      }
      const dStr = `M${pts[0]} ` + pts.slice(1).map((p) => `L${p}`).join(" ");
      const railCol = rm.kind === "wave" ? "#f4976c" : rm.dir === "up" ? "#6ec6b8" : "#f4c96b";

      scenery += `<path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="15" stroke-linecap="round" opacity="0.34"/>
        <path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>`;

      const arrow = rm.kind === "wave" ? "〰 S-Wave" : rm.dir === "up" ? "↗ woo~" : "↘ ah~";
      scenery += `<g transform="translate(${x0.toFixed(1)} ${rampYAt(rm, 0).toFixed(1)})">
        <ellipse rx="7" ry="18" fill="none" stroke="#fffdf6" stroke-width="2.4"/>
        <text x="4" y="-22" font-size="10" font-weight="800" fill="#ffe699">${arrow}</text>
      </g>`;

      rm.pearls.forEach((lit, idx) => {
        const u = (idx + 0.6) / (rm.pearls.length + 0.4);
        const px = x0 + u * wPx, py = rampYAt(rm, u);
        scenery += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${lit ? 7.5 : 5.5}" fill="${lit ? "#ffe066" : "#fffdf6"}" stroke="#262122" stroke-width="1.8" opacity="${lit ? 1 : 0.78}"/>`;
      });

      if (rm.kind === "canyon") {
        const gapW = rm.gapDur * speed, cliffX = x0 + wPx;
        scenery += `<rect x="${cliffX.toFixed(1)}" y="192" width="${gapW.toFixed(1)}" height="34" fill="#111927"/>
          <text x="${(cliffX + gapW * 0.45).toFixed(1)}" y="207" text-anchor="middle" font-size="9.5" font-weight="800" fill="#89a7c2">☁️ Cloud Canyon ☁️</text>`;
        const bellX = cliffX + gapW * 0.72;
        scenery += `<g transform="translate(${bellX.toFixed(1)} 64)">
          <line x1="0" y1="-26" x2="0" y2="-15" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/>
          <circle cx="0" cy="-27" r="3" fill="#ffe066"/>
          <circle r="15.5" fill="${rm.bellLit ? "#ffe066" : "#d4961a"}" stroke="#262122" stroke-width="2.2"/>
          <text y="5" text-anchor="middle" font-size="12" font-weight="900" fill="#262122">${rm.bellLit ? "✨" : "🔔"}</text>
        </g>`;
      } else {
        const bellX = x0 + wPx, bellY = rampYAt(rm, 1);
        scenery += `<g transform="translate(${bellX.toFixed(1)} ${bellY.toFixed(1)})">
          <circle r="14" fill="${rm.bellLit ? "#ffe066" : "#e8c468"}" stroke="#262122" stroke-width="2"/>
          <text y="4" text-anchor="middle" font-size="11" font-weight="900" fill="#262122">${rm.bellLit ? "✨" : "🔔"}</text>
        </g>`;
      }
    }
  }

  const cape = gl.capeOpen > 0.08
    ? `<g opacity="${Math.min(1, gl.capeOpen * 1.15).toFixed(2)}">
        <path d="M-6 2 L${(-35 - gl.capeOpen * 15).toFixed(1)} ${(-10 - gl.capeOpen * 6).toFixed(1)} L${(-29 - gl.capeOpen * 12).toFixed(1)} ${(12 + gl.capeOpen * 5).toFixed(1)} Z" fill="#d94e34" stroke="#262122" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-38" y1="-12" x2="-64" y2="-14" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="-34" y1="8" x2="-60" y2="12" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/>
      </g>`
    : "";

  const boostPct = Math.round(gl.boost * 100);
  const stateChip = gl.capeOpen > 0.35
    ? (gl.rideState === "coasting" || gl.rideState === "momentum" ? "⚡Coasting" : "🦅Gliding")
    : "";

  const warn = isReplaying
    ? `<g transform="translate(176 24)"><rect x="-84" y="-11" width="168" height="22" rx="11" fill="#bf452d"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fffdf6">🎙️ Replaying your glide…</text></g>`
    : (nowSec < gl.warnUntil && gl.flatWarn
        ? `<g transform="translate(176 26)"><rect x="-132" y="-12" width="264" height="22" rx="11" fill="rgba(255,248,220,0.95)" stroke="#262122" stroke-width="1.6"/><text y="3" text-anchor="middle" font-size="10" font-weight="800" fill="#8c311f">${esc(gl.flatWarn)}</text></g>`
        : "");

  const rotDeg = (gl.tiltDeg - gl.rollAngle).toFixed(1);
  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((gl.elapsed / gl.duration) * 100));

  el.innerHTML = `
    <rect x="2" y="2" width="348" height="224" rx="18" fill="#1d2b44" stroke="#262122" stroke-width="2.6"/>
    <circle cx="44" cy="36" r="1.5" fill="#fffdf6" opacity=".6"/><circle cx="164" cy="28" r="1.7" fill="#fffdf6" opacity=".75"/><circle cx="284" cy="40" r="1.5" fill="#fffdf6" opacity=".6"/>
    <g fill="#f6efe0" stroke="#262122" stroke-width="1.6" opacity="0.92">
      <ellipse cx="56" cy="212" rx="46" ry="12"/><ellipse cx="148" cy="214" rx="52" ry="12"/><ellipse cx="252" cy="212" rx="52" ry="12"/><ellipse cx="326" cy="214" rx="36" ry="11"/>
    </g>
    ${scenery}
    <g transform="translate(${catX} ${gl.catY.toFixed(1)}) rotate(${rotDeg})">
      ${cape}
      ${CAT_SOUL_SVG}
    </g>
    <g transform="translate(16 15)">
      <rect width="84" height="10" rx="5" fill="rgba(255,255,255,0.2)" stroke="#fffdf6" stroke-width="1.2"/>
      <rect width="${(0.84 * boostPct).toFixed(1)}" height="10" rx="5" fill="#6ec6b8"/>
      <text x="90" y="9" font-size="9.5" font-weight="800" fill="#ffe699">Wind ${boostPct}% ${stateChip}</text>
    </g>
    ${warn}
    <rect x="18" y="214" width="316" height="4.5" rx="2.2" fill="rgba(255,255,255,.22)"/>
    <rect x="18" y="214" width="${(3.16 * pct).toFixed(1)}" height="4.5" rx="2.2" fill="#ffe066"/>
    <text x="334" y="23" text-anchor="end" font-size="11" font-weight="800" fill="#fffdf6">✨ ${gl.pearlsLit} · 🔔 ${gl.bellsRung}</text>`;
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
      if (G?.spec.mech === "loom") drawLoomSvg();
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

/* ---------- Screen Shell & Rendering ---------- */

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
  const adapt = !(G.cal && G.cal.step === "noise");
  const g = G.gate.step(f, dt, adapt);
  if (!g.active || g.midi == null) return { voice: null, gateInfo: g };
  return { voice: { midi: g.midi, conf: g.conf, rms: g.rms, source: "mic" }, gateInfo: g };
}

function advanceGame(dt) {
  if (!G) return;
  G.clock += dt;
  if (G.face !== "neutral" && G.clock > G.faceUntil) {
    G.face = "neutral";
    const el = $("#gm-judge", G.root);
    if (el) el.innerHTML = judgeHeroSvg("neutral");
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
      ? `🎵 ${noteName(Math.round(voice.midi))}`
      : gateInfo.reason === "breath_noise"
        ? "🛡"
        : G.micOn ? "🎤" : "🎤 Off";
  }

  if (G.cal) {
    stepTuneSheet(dt, voice, gateInfo);
    return;
  }
  if (G.spec.mech === "loom") stepLoom(dt, voice, gateInfo);
  else stepGlide(dt, voice);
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

function renderResultPanel() {
  const slot = $("#gm-bottom-slot", G?.root);
  if (!slot || !G || G.phase !== "result" || !G.result) return;
  const R = G.result;
  const run = G.lastRun;
  const playing = !!G.replay?.playing;
  const gName = garmentName(shownTime(app.S, G.ctx.place), G.ctx.zone);
  const nt = St.nextTake(app.S, G.ctx.place);
  const nextLabel = R.monthDone
    ? "Back to Home ✨"
    : R.garmentDone
      ? `Finished ${gName}! Home →`
      : nt
        ? `Next Stage (${nt.step}/${STEPS}) →`
        : "Back to Home →";

  slot.innerHTML = `
    <div class="gm-result-card">
      <div class="gm-res-top">
        <b>🎉 ${esc(gName)} grew to ${R.stepNow}/${STEPS}!</b>
        ${R.treatsGot ? `<span class="gm-treat-pill">+${R.treatsGot} Treats</span>` : ""}
      </div>
      ${R.secretHit ? `<div class="hp-secret-pill">🌟 Secret Melody Decoded: ${esc(R.secretHit)}!</div>` : ""}
      <div class="gm-replay-row">
        ${playing
          ? `<button class="btn small primary" data-act="rep-stop">⏹ Stop Replay</button>`
          : `<button class="btn small" data-act="rep-raw">${run?.hasMicAudio ? "😂 Replay My Voice" : "▶️ Replay Run"}</button>
             <button class="btn small" data-act="rep-duet">🎹 Voice + Piano</button>`}
      </div>
      <div class="gm-res-ctas">
        <button class="btn small" data-act="play-again">↻ Play Again</button>
        <button class="btn primary" data-act="next-stage">${esc(nextLabel)}</button>
      </div>
    </div>`;

  const rRaw = $("[data-act=rep-raw]", slot);
  if (rRaw) rRaw.onclick = () => startReplay(false);
  const rDuet = $("[data-act=rep-duet]", slot);
  if (rDuet) rDuet.onclick = () => startReplay(true);
  const rStop = $("[data-act=rep-stop]", slot);
  if (rStop) rStop.onclick = () => { stopReplayPlayback(); renderResultPanel(); };
  $("[data-act=play-again]", slot).onclick = () => {
    audioContext();
    stopReplayPlayback();
    resetStageState(true);
    renderScreen();
  };
  $("[data-act=next-stage]", slot).onclick = () => {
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
}

function renderScreen() {
  if (!G || !G.root) return;
  const p = placeById(G.ctx.place);
  const gName = garmentName(shownTime(app.S, G.ctx.place), G.ctx.zone);
  const fr = friendOf(G.ctx.place);
  const otherMech = G.spec.mech === "loom" ? "glide" : "loom";
  const otherLabel = otherMech === "glide" ? "🪂 Switch to Glider" : "🧶 Switch to Loom";

  let readyOverlay = "";
  if (G.phase === "ready") {
    readyOverlay = `
      <div class="gm-ready-overlay">
        <span class="gm-badge">${esc(G.spec.badge)}</span>
        <h3 class="gm-stage-title">${esc(G.spec.title)}</h3>
        <p class="gm-stage-goal">${esc(G.spec.goal)}</p>
        <div class="gm-ready-btns">
          <button class="btn primary" data-act="start-play">▶ Play Stage</button>
        </div>
        <div class="gm-ready-sub">
          <button class="hp-chip" data-act="switch-mech">⇄ ${esc(otherLabel)}</button>
          <button class="hp-chip" data-act="open-tune">🎛️ Tune 3 Tones</button>
        </div>
      </div>`;
  }

  let bottomHtml = "";
  if (G.phase === "playing") {
    bottomHtml = G.spec.mech === "loom"
      ? `<div class="gm-play-ctrl">
          <div class="hp-lane-btns four">
            <button class="btn small" data-lane-btn="0">⬆ High</button>
            <button class="btn small" data-lane-btn="1">● Mid</button>
            <button class="btn small" data-lane-btn="2">⬇ Low</button>
            <button class="btn small" data-act="silence-breath">🤫 Quiet</button>
          </div>
          <div class="hp-actions">
            <button class="btn small" data-act="restart">↻ Restart</button>
            <button class="btn small" data-act="open-tune">🎛️ Tune Voice</button>
          </div>
        </div>`
      : `<div class="gm-play-ctrl">
          <div class="hp-pad" id="gm-touch-pad" role="slider" aria-label="Touch Glide Pad">
            <span>👆 Touch Glide Pad: drag right = woo~↗ · drag left = ah~↘</span>
          </div>
          <div class="hp-actions">
            <button class="btn small" data-act="restart">↻ Restart</button>
            <button class="btn small" data-act="open-tune">🎛️ Tune Voice</button>
          </div>
        </div>`;
  }

  G.root.innerHTML = `
    <div class="gm-wrap">
      <header class="gm-top">
        <button class="home-pill paper" data-act="exit">‹ Home</button>
        <div class="gm-crumb">
          <b>${esc(p.name)}</b>
          <span>${esc(gName)} · ${G.ctx.step}/${STEPS}</span>
        </div>
        <div class="gm-top-r">
          <button class="hp-cal-btn" data-act="open-tune">🎛️ Tune</button>
          <button class="hp-mic${G.micOn ? " on" : ""}" id="gm-mic-btn"><span id="gm-mic-lbl">${G.micOn ? "🎤" : "🎤 Off"}</span></button>
        </div>
      </header>

      <section class="gm-hero">
        <div class="gm-judge" id="gm-judge">${judgeHeroSvg(G.face)}</div>
        <div class="gm-friend">
          <svg viewBox="0 0 90 90" class="gm-friend-svg"><image href="${fr.href}" x="4" y="4" width="82" height="82" preserveAspectRatio="xMidYMax meet"/></svg>
          <small>${esc(fr.name)}</small>
        </div>
      </section>

      <div class="gm-field-wrap">
        <svg class="hp-box-svg" id="gm-box-svg" viewBox="0 0 352 228" aria-label="Game Stage"></svg>
        ${readyOverlay}
      </div>

      <div id="gm-bottom-slot">${bottomHtml}</div>
    </div>`;

  if (G.spec.mech === "loom") drawLoomSvg();
  else drawGlideSvg();
  if (G.phase === "result") renderResultPanel();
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

  const startBtn = $("[data-act=start-play]", r);
  if (startBtn) startBtn.onclick = () => {
    audioContext();
    G.touchSilenced = false;
    if (!G.micOn) toggleMic().then(() => { if (G?.phase === "playing") startVoiceClip(); });
    resetStageState(true);
    renderScreen();
  };

  const swBtn = $("[data-act=switch-mech]", r);
  if (swBtn) swBtn.onclick = () => {
    G.overrideMech = G.spec.mech === "loom" ? "glide" : "loom";
    G.spec = stageSpecFor(G.ctx, G.overrideMech);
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
    touchHoldUntil: 0,
    touchSilenced: false,
    face: "pleased",
    faceUntil: 0,
    clock: 0,
    raf: 0,
    lastT: 0,
    lastRun: null,
    replay: null,
    loom: null,
    glide: null,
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

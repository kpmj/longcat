/* Playable Prototype Lab V3.5 — Focused Deep Polish Edition:
   1. Studio-Grade Human Voice Tracker & Anti-Intake Noise Gate (`createVoiceGate` / `isCleanHumanVoice`):
      - Adaptive ambient room noise floor + Schmitt-trigger onset/sustain SNR hysteresis
      - 2-frame pitch-stability lock (blocks aspirated intake breath gasps, coughs & room thumps!)
      - Octave-glitch spike filter + Median-of-3 + EMA pitch smoother
   2. Visual 3-Tone & Noise-Gate Calibration Studio (`🎛️ 1. 定音＆降噪`):
      - 60fps Live 3-Zone Pitch Thermometer + Live Volume vs Noise-Gate Meter + Rejection Reason HUD
      - Guided step-by-step Auto-Calibration (Ambient Noise -> Low -> Mid -> High) + Spread / Shift / Gate presets
   3. Buttery-Smooth Siren Wind Glider (`🪂 3. 滑音御風盒`):
      - Aerodynamic Wind-Energy Reservoir + Passaggio 180ms Dropout Bridge + Crest Coasting + Critically-Damped Spring Physics
      - Flat static notes STILL cannot catch the wind, while real human vocal slides feel Effortless & Silky!
   + Keeps 3-String Yarn Loom (`🧶 2. 三線織布盒` with Secret Song Twinkle & Shiba Boss) + On-Device RAM Real-Voice Replay.
   Isolated in its own sandbox screen ("hum-proto"); leaves normal gameplay and save data 100% untouched. */
import { app, show, esc, $, $$ } from "./app.js";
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

/* ---------- 1. Studio-Grade Anti-Intake & Anti-Noise Human Voice Filter ---------- */

export const GATE_PRESETS = {
  quiet:  { id: "quiet",  label: "安靜房間", minFloor: 0.0065, snrOnset: 2.0, snrSustain: 1.35, minConf: 0.65 },
  normal: { id: "normal", label: "一般抗吸氣", minFloor: 0.0110, snrOnset: 2.4, snrSustain: 1.50, minConf: 0.70 },
  noisy:  { id: "noisy",  label: "強效抗吵雜", minFloor: 0.0200, snrOnset: 2.9, snrSustain: 1.75, minConf: 0.75 },
};

/* Stateless quick check exported for simple frame validation */
export function isCleanHumanVoice(frame, noiseFloor = 0.011, minConf = 0.68) {
  if (!frame || !Number.isFinite(frame.midi)) return false;
  if (frame.midi < 36 || frame.midi > 86) return false;
  const conf = frame.conf ?? 1;
  const rms = frame.rms ?? 0.05;
  if (conf < minConf) return false;
  if (rms < noiseFloor) return false;
  return true;
}

/* Stateful Human Voice Tracker:
   - Rejects room hum below `max(minFloor, ambientRms * snrOnset)`
   - Rejects aspirated intake breath gasps via 2-frame pitch-coherence lock (`|midi - prevCand| <= 2.4` st) & periodicity gate
   - Rejects 1-2 frame `+-12` octave vocal-fry spikes
   - Bridges micro-dropouts (`<= 0.11s`) so held notes & slides never flicker! */
export function createVoiceGate(presetId = "normal", initialAmbient = 0.003) {
  let preset = GATE_PRESETS[presetId] || GATE_PRESETS.normal;
  let ambientRms = Math.max(0.001, initialAmbient);
  let active = false;
  let prevCandMidi = null;
  let stableOnsetCount = 0;
  let medianWin = [];
  let smoothMidi = null;
  let spikeCount = 0;
  let holdoverSec = 0;

  return {
    setPreset(id) { preset = GATE_PRESETS[id] || GATE_PRESETS.normal; },
    getPreset() { return preset; },
    setAmbient(rms) { ambientRms = Math.max(0.001, Math.min(0.06, rms)); },
    getAmbient() { return ambientRms; },
    reset() {
      active = false;
      prevCandMidi = null;
      stableOnsetCount = 0;
      medianWin = [];
      smoothMidi = null;
      spikeCount = 0;
      holdoverSec = 0;
    },
    thresholds() {
      const onset = Math.max(preset.minFloor, ambientRms * preset.snrOnset);
      const sustain = Math.max(preset.minFloor * 0.68, ambientRms * preset.snrSustain);
      return { onset, sustain };
    },
    step(frame, dt = 0.02, adaptAmbient = true) {
      const rms = frame?.rms ?? 0;
      const conf = frame?.conf ?? 0;
      const rawMidi = frame?.midi;
      const { onset, sustain } = this.thresholds();

      /* Slowly adapt ambient noise floor ONLY during quiet unvoiced background frames */
      if (adaptAmbient && !active && rms > 0 && rms < onset * 0.85 && conf < 0.55) {
        ambientRms = ambientRms * 0.96 + rms * 0.04;
      }

      const validRange = Number.isFinite(rawMidi) && rawMidi >= 36 && rawMidi <= 86;

      if (!active) {
        /* Entering voice: strict energy + periodicity + 2-frame pitch coherence kills intake breath gasps! */
        if (!validRange || rms < onset) {
          prevCandMidi = null;
          stableOnsetCount = 0;
          return { active: false, midi: null, rms, conf, onsetThr: onset, reason: rms > 0.002 ? "below_gate" : "silent" };
        }
        if (conf < preset.minConf) {
          prevCandMidi = null;
          stableOnsetCount = 0;
          return { active: false, midi: null, rms, conf, onsetThr: onset, reason: "breath_noise" };
        }
        if (prevCandMidi != null && Math.abs(rawMidi - prevCandMidi) <= 2.35) {
          stableOnsetCount++;
        } else {
          stableOnsetCount = 1;
        }
        prevCandMidi = rawMidi;

        if (stableOnsetCount < 2) {
          return { active: false, midi: null, rms, conf, onsetThr: onset, reason: "confirming" };
        }

        /* Confirmed clean human voice onset! */
        active = true;
        holdoverSec = 0.10;
        medianWin = [prevCandMidi, rawMidi];
        smoothMidi = (prevCandMidi + rawMidi) * 0.5;
        spikeCount = 0;
        return { active: true, midi: smoothMidi, rms, conf, onsetThr: onset, reason: "voiced" };
      }

      /* Already active: Schmitt-trigger forgiving sustain + octave-spike suppressor */
      const passSustain = validRange && rms >= sustain && conf >= Math.max(0.48, preset.minConf - 0.18);
      if (!passSustain) {
        holdoverSec -= dt;
        if (holdoverSec > 0 && smoothMidi != null) {
          return { active: true, midi: smoothMidi, rms, conf, onsetThr: sustain, reason: "bridge" };
        }
        active = false;
        prevCandMidi = null;
        stableOnsetCount = 0;
        medianWin = [];
        smoothMidi = null;
        return { active: false, midi: null, rms, conf, onsetThr: onset, reason: conf > 0.25 && rms >= sustain ? "breath_noise" : "silent" };
      }

      holdoverSec = 0.10;
      /* Guard against 1-2 frame +-12 semitone octave vocal-fry jumps */
      if (smoothMidi != null && Math.abs(rawMidi - smoothMidi) >= 9.2 && spikeCount < 3) {
        spikeCount++;
        return { active: true, midi: smoothMidi, rms, conf, onsetThr: sustain, reason: "octave_guard" };
      }
      spikeCount = 0;

      medianWin.push(rawMidi);
      if (medianWin.length > 3) medianWin.shift();
      const sorted = [...medianWin].sort((a, b) => a - b);
      const med = sorted[Math.floor(sorted.length / 2)];
      smoothMidi = smoothMidi == null ? med : smoothMidi + (med - smoothMidi) * Math.min(1, dt * 22);

      return { active: true, midi: smoothMidi, rms, conf, onsetThr: sustain, reason: "voiced" };
    },
  };
}

/* ---------- 2. Clear 3-Tone Profile & Wide Hysteresis Mapper ---------- */

export function normalizeThreeToneProfile(raw = {}) {
  const mid = Number.isFinite(raw.mid) ? raw.mid : 57.0;
  let low = Number.isFinite(raw.low) ? raw.low : mid - 3.2;
  let high = Number.isFinite(raw.high) ? raw.high : mid + 3.2;
  /* Enforce minimum 2.2-semitone separation so the 3 strings are ALWAYS unmistakably distinct! */
  if (low > mid - 2.2) low = mid - 2.2;
  if (high < mid + 2.2) high = mid + 2.2;
  return {
    low: Math.round(low * 10) / 10,
    mid: Math.round(mid * 10) / 10,
    high: Math.round(high * 10) / 10,
  };
}

export function threeToneBoundaries(profileOrCenter = 57) {
  if (typeof profileOrCenter === "object" && profileOrCenter !== null) {
    const p = normalizeThreeToneProfile(profileOrCenter);
    return { lowMid: (p.low + p.mid) / 2, midHigh: (p.mid + p.high) / 2, profile: p };
  }
  const c = Number.isFinite(profileOrCenter) ? profileOrCenter : 57;
  const p = { low: c - 3.2, mid: c, high: c + 3.2 };
  return { lowMid: c - 1.6, midHigh: c + 1.6, profile: p };
}

export function snapThreeLane(midi, profileOrCenter = 57, currentLane = 1) {
  if (!Number.isFinite(midi)) return currentLane;
  const { lowMid, midHigh } = threeToneBoundaries(profileOrCenter);
  const hyst = 0.50; // Generous half-semitone deadband prevents boundary jitter!
  const upThr = currentLane === 0 ? midHigh - hyst : midHigh + hyst * 0.45;
  const dnThr = currentLane === 2 ? lowMid + hyst : lowMid - hyst * 0.45;
  if (midi >= upThr) return 0; // High string
  if (midi <= dnThr) return 2; // Low string
  return 1;                    // Mid string
}

/* ---------- 3. Buttery-Smooth Glide Slope & Aerodynamic Momentum Engine ---------- */

export function evaluateGlideSlope(history, expectedDir = "up") {
  if (!Array.isArray(history) || history.length < 2) {
    return { gliding: false, slope: 0, delta: 0, reason: "silent" };
  }
  const first = history[0], last = history[history.length - 1];
  const dt = last.t - first.t;
  if (dt < 0.04) return { gliding: false, slope: 0, delta: 0, reason: "short" };
  const delta = last.midi - first.midi;
  const slope = delta / dt;
  const minSlope = 1.05;
  if (expectedDir === "up") {
    return slope >= minSlope
      ? { gliding: true, slope, delta, reason: "ok" }
      : { gliding: false, slope, delta, reason: Math.abs(slope) < 0.85 ? "flat" : "wrong_dir" };
  }
  if (expectedDir === "down") {
    return slope <= -minSlope
      ? { gliding: true, slope, delta, reason: "ok" }
      : { gliding: false, slope, delta, reason: Math.abs(slope) < 0.85 ? "flat" : "wrong_dir" };
  }
  return { gliding: Math.abs(slope) >= minSlope, slope, delta, reason: "ok" };
}

/* Pure testable Aerodynamic Wind-Lock Evaluator:
   Solves all 3 real-world vocal glide pain points while STILL rejecting flat static singing:
   1. No absolute-pitch `nearCurve` Catch-22: any comfortable starting note can catch the wind ramp!
   2. Crest Coasting: once the singer has actively slid >= 1.9 semitones in `expectedDir` (`caughtWind`), holding their top/bottom
      note continues coasting smoothly instead of stalling mid-ramp!
   3. Passaggio Dropout Bridge (`dropoutAge <= 0.18s`) + Momentum Hang-Time (`windEnergy` decays smoothly over ~0.55s). */
export function stepWindMomentum(state, { midi, dt, expectedDir = "up", onRamp = true } = {}) {
  const S = state;
  S.clock = (S.clock || 0) + dt;
  const voiced = Number.isFinite(midi);

  if (voiced) {
    S.dropoutAge = 0;
    S.smoothMidi = S.smoothMidi == null ? midi : S.smoothMidi + (midi - S.smoothMidi) * Math.min(1, dt * 16);
    S.history.push({ t: S.clock, midi: S.smoothMidi });
    if (onRamp && S.anchorMidi == null) {
      S.anchorMidi = S.smoothMidi;
    }
    if (onRamp && S.lastDir !== expectedDir) {
      /* Reset directional anchor smoothly at S-wave peak inflection! */
      S.anchorMidi = S.smoothMidi;
      S.lastDir = expectedDir;
      if (S.caughtWind) S.windEnergy = Math.max(S.windEnergy, 0.75);
    }
  } else {
    S.dropoutAge = (S.dropoutAge || 0) + dt;
    /* Only clear pitch history after >180ms genuine silence (bridges chest->head vocal break cleanly!) */
    if (S.dropoutAge > 0.18) {
      S.smoothMidi = null;
      S.history.length = 0;
    }
  }
  while (S.history.length && S.clock - S.history[0].t > 0.28) S.history.shift();

  if (!onRamp) {
    S.anchorMidi = null;
    S.caughtWind = false;
    S.lastDir = null;
    S.windEnergy = Math.max(0, (S.windEnergy || 0) - dt * 2.4);
    return { locked: S.windEnergy > 0.2, windEnergy: S.windEnergy, slope: 0, reason: "off_ramp" };
  }

  const slopeRes = evaluateGlideSlope(S.history, expectedDir);
  const exc = (S.smoothMidi != null && S.anchorMidi != null)
    ? (expectedDir === "up" ? (S.smoothMidi - S.anchorMidi) : (S.anchorMidi - S.smoothMidi))
    : 0;

  const bridgedVoice = voiced || S.dropoutAge <= 0.18;

  if (bridgedVoice && (slopeRes.gliding || exc >= 1.55)) {
    S.caughtWind = true;
  }

  const crestCoasting = S.caughtWind && bridgedVoice && exc >= 1.85 && slopeRes.reason !== "wrong_dir";

  if (bridgedVoice && (slopeRes.gliding || crestCoasting)) {
    /* Charge aerodynamic wind energy rapidly & smoothly */
    S.windEnergy = Math.min(1, (S.windEnergy || 0) + dt * 3.8);
    return { locked: true, windEnergy: S.windEnergy, slope: slopeRes.slope, reason: crestCoasting && !slopeRes.gliding ? "coasting" : "sliding" };
  }

  /* Smooth momentum hang-time decay (no instant 1->0 stutter!) */
  const decayRate = S.caughtWind && bridgedVoice ? 1.35 : 2.1;
  S.windEnergy = Math.max(0, (S.windEnergy || 0) - dt * decayRate);
  const stillRiding = S.windEnergy >= 0.24 && S.caughtWind;
  return {
    locked: stillRiding,
    windEnergy: S.windEnergy,
    slope: slopeRes.slope,
    reason: stillRiding ? "momentum" : slopeRes.reason,
  };
}

export function sirenLiftTarget(midi, centerMidi = 57) {
  if (!Number.isFinite(midi)) return { voiced: false, y: 176 };
  const norm = Math.max(-4.8, Math.min(7.2, midi - centerMidi));
  const frac = (norm + 4.8) / 12.0;
  return { voiced: true, y: Math.round(172 - frac * 134) };
}

export function matchSecretSong(sungLanes, targetLanes) {
  if (!Array.isArray(sungLanes) || !Array.isArray(targetLanes) || !targetLanes.length) {
    return { matched: false, ratio: 0 };
  }
  const n = Math.min(sungLanes.length, targetLanes.length);
  if (n < Math.ceil(targetLanes.length * 0.6)) return { matched: false, ratio: 0 };
  let hits = 0;
  for (let i = 0; i < n; i++) {
    if (sungLanes[i] === targetLanes[i]) hits++;
  }
  const ratio = hits / targetLanes.length;
  return { matched: ratio >= 0.72, ratio };
}

/* ---------- Stages & Courses ---------- */

export const TWINKLE_LANES = [2, 2, 0, 0, 0, 1, 1, 1, 2, 2, 0, 0, 1, 2];

export const LOOM_STAGES = [
  {
    id: "boss",
    name: "1-1 柴犬拋接 Boss",
    place: "harbourmarket",
    time: "night",
    friend: "章魚燒柴犬",
    desc: "抗吸氣降噪＋寬音距升級！柴犬老闆上下移動即時拋章魚燒＆雙線火球，湊滿三色觸發黃金 Fever！",
  },
  {
    id: "clouds",
    name: "1-2 蒸氣閉嘴雲",
    place: "onsen",
    time: "golden",
    friend: "溫泉小雪猴",
    desc: "長條鎖線織帶 ＋「🤫 溫泉蒸氣閉嘴雲（閉嘴吸氣也不會誤觸亂跳！）」＋ 雙線預警！",
  },
  {
    id: "twinkle",
    name: "1-S 星空暗號(小星星)",
    place: "bookterrace",
    time: "night",
    friend: "博學貓頭鷹",
    secretTitle: "〈小星星 Twinkle Twinkle〉",
    secretLanes: TWINKLE_LANES,
    desc: "🌟 暗藏名曲關：用任何調唱「一閃一閃亮晶晶…」的相對高低，竟能全自動閃過火球滿分過關！",
  },
];

export const GLIDE_COURSES = [
  {
    id: "hills",
    name: "2-1 乘風上下坡",
    place: "teaterrace",
    time: "morning",
    friend: "品茶小狸貓",
    desc: "全新氣流慣性物理！由任何舒服音起滑 woo~↗／ah~↘ 即可順暢鎖定風軌（滑到高點還能順勢滑行不卡頓！）",
  },
  {
    id: "canyon",
    name: "2-2 飛越雲海斷崖",
    place: "kitevalley",
    time: "golden",
    friend: "雲端小飛鼠",
    desc: "在起跳坡連續上滑音集滿風力條，沿拋物線絲滑飛越整座斷崖雲海、撞響對岸大金鐘！",
  },
  {
    id: "coaster",
    name: "2-3 波浪雲霄飛車",
    place: "shrine",
    time: "golden",
    friend: "守社小白狐",
    desc: "一口氣連做 woo~↗↘ 山丘波浪滑音（換聲區微頓不斷線！），完成觸發空中 360° 翻滾特技！",
  },
];

/* ---------- Live Prototype State & Persistence Helpers ---------- */

const CAT_SOUL_SVG = inked(catHead(0, 0, 0.76, "normal", 1, COATS.ginger, "point"));
const LOOM_Y = [50, 106, 162];
const PENTA = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2];
const LANE_COLORS = ["#e05a47", "#eab034", "#4b83b8"];
const CAL_STORAGE_KEY = "lc_proto_cal_v35";

let P = null;

function loadSavedCalibration() {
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

function saveCalibration() {
  if (!P) return;
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(CAL_STORAGE_KEY, JSON.stringify({
      profile: P.profile,
      presetId: P.gate.getPreset().id,
      ambient: P.gate.getAmbient(),
      calibrated: P.calibrated,
    }));
  } catch { /* ignore */ }
}

function stopTimers() {
  if (!P) return;
  for (const t of P.timers) clearTimeout(t);
  P.timers.length = 0;
}

function leaveProto() {
  if (!P) return;
  if (P.raf) cancelAnimationFrame(P.raf);
  P.raf = 0;
  stopTimers();
  clearVoiceClip();
  if (P.micOn) closeMic();
  P = null;
}

function playTone(midi, dur = 0.28, vol = 0.54, delay = 0) {
  if (app.S?.settings?.sound === false) return;
  const ac = audioContext();
  if (!ac) return;
  const m = Math.max(42, Math.min(84, Math.round(midi)));
  demoNote("musicbox", now() + 0.02 + delay, m, dur, "ah", { vol });
}

function playWarmChord(rootMidi, offsets = [0, 4, 7, 12], vol = 0.36) {
  if (app.S?.settings?.sound === false) return;
  const root = Math.max(48, Math.min(67, Math.round(rootMidi || 57)));
  const midis = offsets.map((d) => root + d);
  preparePiano(midis, 1200).then((ok) => {
    if (ok && P) pianoChord(midis, now() + 0.02, 0.7, vol);
  }).catch(() => {});
}

function currentMeta() {
  if (!P) return LOOM_STAGES[0];
  if (P.mode === "cal") {
    return {
      place: "onsen",
      time: "morning",
      friend: "溫泉小雪猴",
      desc: "先在這裡把你的「低／中／高三音區間」與「抗吸氣降噪門檻」調到最順手，右方音量條會即時顯示雜訊過濾狀態！",
    };
  }
  if (P.mode === "loom") return LOOM_STAGES[P.loomStage] || LOOM_STAGES[0];
  return GLIDE_COURSES[P.glideCourse] || GLIDE_COURSES[0];
}

function friendImgHref(place) {
  const pic = PICTURES[place];
  if (pic?.animal?.href) return pic.animal.href;
  if (pic?.monkey?.href) return pic.monkey.href;
  if (pic?.["bird-1"]?.href) return pic["bird-1"].href;
  return PICTURES.onsen.monkey.href;
}

function judgeCardSvg(place, time, face, stitchCount) {
  const steps = Math.min(12, Math.max(2, stitchCount));
  return judgeBustSvg({
    place,
    time,
    face,
    headItem: stitchCount >= 4,
    animate: true,
    garments: [
      { zone: "scarf", steps, look: "coral", kind: "point", animal: "cat", yarn: { color: "coral", type: "rib" } },
      { zone: "bottom", steps: Math.min(12, steps + 2), look: "cream", kind: "fold", animal: "cat", yarn: { color: "gold", type: "cable" } },
    ],
  });
}

function setJudgeMood(face, ttl = 1.2) {
  if (!P) return;
  P.face = face;
  P.faceUntil = P.clock + ttl;
  const jEl = $("#hp-judge", P.root);
  if (jEl) {
    const m = currentMeta();
    jEl.innerHTML = judgeCardSvg(m.place, m.time, P.face, P.stitches);
  }
}

function showPop(obj, txt, dur = 1.0) {
  obj.popText = txt;
  obj.popUntil = (P ? P.clock : 0) + dur;
}

/* ---------- Viral Run Recording & Synced Visual/Audio Replay ---------- */

function beginRunRecording(mode) {
  if (!P) return;
  stopReplayPlayback();
  P.lastRun = {
    mode,
    duration: 0,
    hasMicAudio: false,
    secretMatched: "",
    frames: [],
    notes: [],
  };
  if (P.micOn) startVoiceClip();
}

function recordRunFrame(t, state) {
  if (!P?.lastRun) return;
  const fr = P.lastRun.frames;
  if (!fr.length || t - fr[fr.length - 1].t >= 0.038) {
    fr.push({ t, ...state });
  }
}

function recordRunNote(t, midi, dur = 0.25, isChord = false) {
  if (!P?.lastRun) return;
  P.lastRun.notes.push({ t, midi, dur, isChord });
}

function finishRunRecording(duration, secretMatched = "") {
  if (!P?.lastRun) return;
  stopVoiceClip();
  P.lastRun.duration = Math.max(1, duration);
  P.lastRun.secretMatched = secretMatched;
  voiceClipInfo().then((info) => {
    if (!P?.lastRun) return;
    P.lastRun.hasMicAudio = !!info?.ok;
    renderReplayBar();
  }).catch(() => {});
  renderReplayBar();
}

function stopReplayPlayback() {
  if (!P) return;
  stopVoiceClipPlayback();
  if (P.replay) {
    P.replay.playing = false;
    P.replay = null;
  }
}

function startRunReplay(withMusic = false) {
  if (!P?.lastRun || !P.lastRun.frames.length) return;
  audioContext();
  stopReplayPlayback();
  P.replay = {
    playing: true,
    withMusic,
    elapsed: 0,
    noteIdx: 0,
    duration: P.lastRun.duration,
  };
  if (P.lastRun.hasMicAudio) {
    playVoiceClip({
      gain: withMusic ? 1.0 : 1.25,
      onEnded: () => {
        if (P?.replay) {
          P.replay.playing = false;
          P.replay = null;
          renderReplayBar();
        }
      },
    });
  }
  renderReplayBar();
}

function stepReplayFrame(dt) {
  if (!P?.replay?.playing || !P.lastRun) return false;
  const R = P.replay;
  const run = P.lastRun;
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
    if (P.mode === "loom" && P.loom) {
      P.loom.catY = cur.catY ?? P.loom.catY;
      P.loom.lane = cur.lane ?? P.loom.lane;
      P.loom.voiced = !!cur.voiced;
      drawLoomSvg(true, R.elapsed, R.duration);
    } else if (P.mode === "glide" && P.glide) {
      P.glide.catY = cur.catY ?? P.glide.catY;
      P.glide.capeOpen = cur.capeOpen ?? 0;
      P.glide.tiltDeg = cur.tiltDeg ?? 0;
      P.glide.rollAngle = cur.rollAngle ?? 0;
      drawGlideSvg(true, R.elapsed, R.duration);
    }
  }

  if (R.elapsed >= R.duration + 0.15) {
    stopReplayPlayback();
    renderReplayBar();
  }
  return true;
}

/* ---------- Mode 1 (Tab 1): Interactive 3-Tone & Noise-Gate Calibration Studio ---------- */

function resetCalStudio() {
  if (!P) return;
  P.cal = {
    step: null,      // null | "noise" | "low" | "mid" | "high" | "done"
    prog: 0,         // 0..1 visual fill bar
    samples: [],
    rmsSamples: [],
    testLane: 1,
    cursorY: 106,
    lastMidi: null,
    statusText: "點「🎤 一鍵引導定音」，依序量測環境底噪與你的舒服低／中／高三音！",
  };
}

function startGuidedCalibration(onlyNoise = false) {
  if (!P) return;
  audioContext();
  if (!P.micOn) toggleMic();
  P.gate.reset();
  P.cal.step = "noise";
  P.cal.onlyNoise = onlyNoise;
  P.cal.prog = 0;
  P.cal.samples = [];
  P.cal.rmsSamples = [];
  P.cal.statusText = "🔇 第 1 步：請保持安靜 1 秒（正常呼吸即可），正在鎖定環境底噪…";
  renderBody();
}

function stepCalStudio(dt, voice, gateInfo) {
  const C = P.cal;
  const { lowMid, midHigh, profile } = threeToneBoundaries(P.profile);

  /* Live pitch cursor mapping onto the 3 visual zones (y = 26..184) */
  if (voice) {
    C.lastMidi = voice.midi;
    C.testLane = snapThreeLane(voice.midi, P.profile, C.testLane);
    const span = Math.max(3.5, (profile.high - profile.low) * 0.85);
    const norm = Math.max(-1, Math.min(1, (voice.midi - profile.mid) / span));
    const wantY = 105 - norm * 66;
    C.cursorY += (wantY - C.cursorY) * Math.min(1, dt * 20);
  } else {
    const restY = [52, 105, 158][C.testLane];
    C.cursorY += (restY - C.cursorY) * Math.min(1, dt * 8);
  }

  /* Guided calibration state machine */
  if (C.step === "noise") {
    C.rmsSamples.push(gateInfo.rms || 0);
    C.prog = Math.min(1, C.prog + dt / 0.95);
    if (C.prog >= 1) {
      const sorted = [...C.rmsSamples].sort((a, b) => a - b);
      /* 75th percentile of quiet room + normal breathing becomes the rock-solid ambient baseline! */
      const p75 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.75))] || 0.003;
      P.gate.setAmbient(Math.max(0.0015, Math.min(0.035, p75)));
      saveCalibration();
      chime([523, 659]);
      buzz("light");
      if (C.onlyNoise) {
        C.step = "done";
        C.prog = 1;
        C.statusText = "✅ 環境底噪已鎖定！現在試著深吸一口氣，右方音量條會把氣音擋在門檻線下！";
      } else {
        C.step = "low";
        C.prog = 0;
        C.samples = [];
        C.statusText = "⬇ 第 2 步：請像嘆氣一樣放鬆，穩穩哼一聲舒服的「低音」（約 0.7 秒）…";
      }
      renderCalControlsOnly();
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
          P.profile.low = med;
          P.profile.mid = Math.max(med + 3.0, P.profile.mid);
          P.profile.high = Math.max(P.profile.mid + 3.0, P.profile.high);
          C.step = "mid";
          chime([523]);
          buzz("light");
          C.statusText = `● 第 3 步：低音已定為 ${noteName(Math.round(med))}！接著用自然說話高度哼一聲「中音」（比低音高一點）…`;
        } else if (C.step === "mid") {
          const cleanMid = Math.max(P.profile.low + 2.4, med);
          P.profile.mid = cleanMid;
          P.profile.high = Math.max(cleanMid + 3.0, P.profile.high);
          C.step = "high";
          chime([659]);
          buzz("light");
          C.statusText = `⬆ 第 4 步：中音已定為 ${noteName(Math.round(cleanMid))}！最後輕輕往上揚哼一聲不費力的「高音」…`;
        } else if (C.step === "high") {
          const cleanHigh = Math.max(P.profile.mid + 2.4, med);
          P.profile = normalizeThreeToneProfile({ low: P.profile.low, mid: P.profile.mid, high: cleanHigh });
          P.calibrated = true;
          saveCalibration();
          C.step = "done";
          C.prog = 1;
          chime([523, 659, 784, 1046]);
          buzz("success");
          setJudgeMood("applause", 2.0);
          C.statusText = `🎉 定音完成（低 ${noteName(Math.round(P.profile.low))} · 中 ${noteName(Math.round(P.profile.mid))} · 高 ${noteName(Math.round(P.profile.high))}）！隨意哼唱或深吸氣測試，滿意就去玩三線織布！`;
        }
        renderCalControlsOnly();
      }
    } else {
      /* Decay slowly if voice pauses mid-capture */
      if (C.samples.length > 0) C.samples.pop();
      C.prog = C.samples.length / 26;
    }
  }

  drawCalStudioSvg(voice, gateInfo, lowMid, midHigh);
}

function drawCalStudioSvg(voice, gateInfo, lowMid, midHigh) {
  const el = $("#hp-cal-svg", P?.root);
  if (!el || !P) return;
  const C = P.cal;
  const p = P.profile;
  const onLane = C.testLane;

  /* Right-side Noise Gate Meter scaling (log-like visual curve for 0..0.12 RMS) */
  const rmsToH = (r) => Math.min(136, Math.round(Math.sqrt(Math.max(0, r) / 0.10) * 136));
  const curH = rmsToH(gateInfo.rms || 0);
  const thrH = rmsToH(gateInfo.onsetThr || 0.011);
  const ambH = rmsToH(P.gate.getAmbient());

  let gateBadge = "🔇 等待出聲";
  let gateCol = "#7c6b58";
  if (voice) {
    gateBadge = `✓ 玩家人聲 ${noteName(Math.round(voice.midi))}`;
    gateCol = "#1f6e34";
  } else if (gateInfo.reason === "breath_noise") {
    gateBadge = "🛡 已濾除：吸氣／氣音";
    gateCol = "#b85c14";
  } else if (gateInfo.reason === "below_gate") {
    gateBadge = "🛡 已濾除：環境底噪";
    gateCol = "#6b5847";
  }

  const stepBar = C.step && C.step !== "done"
    ? `<g transform="translate(14 189)">
        <rect width="234" height="9" rx="4.5" fill="#eadcc2" stroke="#262122" stroke-width="1.2"/>
        <rect width="${(234 * C.prog).toFixed(1)}" height="9" rx="4.5" fill="#2f7a3f"/>
      </g>`
    : `<text x="131" y="196" text-anchor="middle" font-size="9.6" font-weight="800" fill="#6b5847">💡 試著哼低／中／高，或深吸氣確認貓頭完全不亂跳！</text>`;

  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="#fffdf6" stroke="#262122" stroke-width="2.6"/>

    <!-- Left 3-Tone Pitch Zones Playground (x=14..248) -->
    <!-- High Zone -->
    <rect x="14" y="24" width="234" height="52" rx="10" fill="${onLane === 0 && voice ? "#fde2dc" : "#faf1e4"}" stroke="${onLane === 0 ? "#e05a47" : "#d8c7a8"}" stroke-width="${onLane === 0 ? 2.4 : 1.4}"/>
    <text x="24" y="45" font-size="11" font-weight="900" fill="#c23f2d">⬆ 高弦區 (${noteName(Math.round(p.high))})</text>
    <text x="24" y="61" font-size="9.2" font-weight="700" fill="#8c6d58">高於 ${noteName(Math.round(midHigh))} (${midHigh.toFixed(1)}) 自動吸上來</text>

    <!-- Mid Zone -->
    <rect x="14" y="80" width="234" height="50" rx="10" fill="${onLane === 1 && voice ? "#fef0c7" : "#faf1e4"}" stroke="${onLane === 1 ? "#d4961a" : "#d8c7a8"}" stroke-width="${onLane === 1 ? 2.4 : 1.4}"/>
    <text x="24" y="101" font-size="11" font-weight="900" fill="#9c6308">● 中弦區 (${noteName(Math.round(p.mid))})</text>
    <text x="24" y="116" font-size="9.2" font-weight="700" fill="#8c6d58">最放鬆的自然中音安全區</text>

    <!-- Low Zone -->
    <rect x="14" y="134" width="234" height="50" rx="10" fill="${onLane === 2 && voice ? "#dcecf9" : "#faf1e4"}" stroke="${onLane === 2 ? "#4b83b8" : "#d8c7a8"}" stroke-width="${onLane === 2 ? 2.4 : 1.4}"/>
    <text x="24" y="155" font-size="11" font-weight="900" fill="#2c6294">⬇ 低弦區 (${noteName(Math.round(p.low))})</text>
    <text x="24" y="170" font-size="9.2" font-weight="700" fill="#8c6d58">低於 ${noteName(Math.round(lowMid))} (${lowMid.toFixed(1)}) 自動吸下來</text>

    <!-- Live Cat Pitch Cursor inside 3-Zone Playground -->
    <g transform="translate(212 ${C.cursorY.toFixed(1)})">
      ${voice ? `<circle r="21" fill="${LANE_COLORS[onLane]}" opacity="0.28"/>` : ""}
      ${CAT_SOUL_SVG}
    </g>

    <!-- Top Status Pill -->
    <text x="16" y="17" font-size="10.2" font-weight="900" fill="${gateCol}">${esc(gateBadge)}</text>
    ${stepBar}

    <!-- Right Anti-Noise & Anti-Intake Meter (x=260..338) -->
    <rect x="260" y="24" width="76" height="160" rx="12" fill="#f5ead4" stroke="#262122" stroke-width="1.8"/>
    <text x="298" y="39" text-anchor="middle" font-size="9.5" font-weight="900" fill="#262122">抗噪音量計</text>

    <!-- Meter Track (y=46..176, height=130) -->
    <rect x="284" y="46" width="28" height="130" rx="8" fill="#e6d6b8" stroke="#262122" stroke-width="1.4"/>
    <!-- Ambient baseline fill -->
    <rect x="285" y="${176 - Math.min(128, ambH)}" width="26" height="${Math.min(128, ambH)}" rx="4" fill="#b8a88e" opacity="0.6"/>
    <!-- Live Input RMS fill (Green when accepted human voice, Amber/Gray when gated out!) -->
    <rect x="285" y="${176 - Math.min(128, curH)}" width="26" height="${Math.min(128, curH)}" rx="6" fill="${voice ? "#4caf62" : "#c79952"}"/>

    <!-- Noise Gate Threshold Line -->
    <line x1="274" y1="${176 - Math.min(126, thrH)}" x2="322" y2="${176 - Math.min(126, thrH)}" stroke="#bf452d" stroke-width="2.4" stroke-dasharray="4 2"/>
    <text x="298" y="${Math.max(54, 172 - Math.min(126, thrH))}" text-anchor="middle" font-size="8.5" font-weight="900" fill="#bf452d">門檻</text>
  `;
}

/* ---------- Mode 2 (Tab 2): 3-String Yarn Loom ---------- */

function buildLoomTimeline(stageIdx) {
  const items = [];
  let id = 1;
  if (stageIdx === 0) {
    /* 1-1 Shiba Boss Toss (the designer's favorite!) */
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
  } else if (stageIdx === 1) {
    /* 1-2 Silence Breath Clouds + Dual-lane walls + Hold Ribbons */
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
    /* 1-S Secret Song "Twinkle Twinkle Little Star"! */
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

function resetLoomState(active = false, simSong = false) {
  if (!P) return;
  const st = LOOM_STAGES[P.loomStage] || LOOM_STAGES[0];
  P.gate.reset();
  P.loom = {
    running: active,
    done: false,
    simSong,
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
    items: buildLoomTimeline(P.loomStage),
    banner: active ? st.desc : `點「▶ 開始關卡」（或先去「🎛️ 1.定音＆降噪」設定你的專屬三音）：${st.desc}`,
  };
  if (active) beginRunRecording("loom");
}

function simulatedTwinkleVoice(L) {
  const base = P.profile.mid;
  const catX = 64, speed = 132, startX = 344;
  for (const it of L.items) {
    const x = startX - (L.elapsed - it.t) * speed;
    if (it.kind === "cloud" && Math.abs(x - catX) < 42) return null;
    if (it.kind === "spool" && x >= catX - 18 && x <= catX + 68) {
      return { midi: [P.profile.high + 0.6, base, P.profile.low - 0.6][it.lane], conf: 0.99, rms: 0.08, source: "sim" };
    }
    if (it.kind === "ribbon") {
      const wPx = (it.len || 1.1) * speed;
      if (catX >= x - 48 && catX <= x + wPx + 8) {
        return { midi: [P.profile.high + 0.6, base, P.profile.low - 0.6][it.lane], conf: 0.99, rms: 0.08, source: "sim" };
      }
    }
  }
  return null;
}

function stepLoomMode(dt, rawVoice, gateInfo) {
  const L = P.loom;
  const voice = L.running && L.simSong ? simulatedTwinkleVoice(L) : rawVoice;
  L.voiced = !!voice;
  L.gateReason = gateInfo?.reason || "silent";

  if (voice) {
    if (!P.calibrated && voice.source === "mic") {
      const m = Math.round(voice.midi);
      P.profile = normalizeThreeToneProfile({ low: m - 3.2, mid: m, high: m + 3.2 });
      P.calibrated = true;
      saveCalibration();
    }
    const cand = snapThreeLane(voice.midi, P.profile, L.lane);
    if (voice.source === "mic") {
      /* 3-frame lane confirmation (~50ms) guarantees zero random string twitching! */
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

  const targetY = LOOM_Y[L.lane];
  L.catY += (targetY - L.catY) * Math.min(1, dt * 18);

  if (!L.running || L.done) {
    drawLoomSvg();
    return;
  }

  L.elapsed += dt;
  recordRunFrame(L.elapsed, { catY: L.catY, lane: L.lane, voiced: L.voiced });

  const speed = 132, catX = 64, nowSec = P.clock;
  const inFever = nowSec < L.feverUntil;
  const isBossStage = LOOM_STAGES[P.loomStage]?.id === "boss";

  L.tailPts.unshift({ x: catX - 8, y: L.catY });
  for (const pt of L.tailPts) pt.x -= speed * dt * 0.78;
  while (L.tailPts.length > 28) L.tailPts.pop();

  if (isBossStage) {
    const upcoming = L.items.find((it) => it.bossLane != null && L.elapsed >= it.t - 0.65 && L.elapsed <= it.t + 0.2);
    const wantBossY = upcoming ? LOOM_Y[upcoming.bossLane] : LOOM_Y[1];
    L.bossY += (wantBossY - L.bossY) * Math.min(1, dt * 10);
  }

  const startX = isBossStage ? 304 : 344;

  for (const it of L.items) {
    if (L.elapsed < it.t - 0.8) continue;
    it.x = startX - (L.elapsed - it.t) * speed;
    if (L.elapsed < it.t || it.hit) continue;

    if (it.kind === "spool") {
      if (Math.abs(it.x - catX) <= 21 && Math.abs(LOOM_Y[it.lane] - L.catY) <= 24) {
        it.hit = true;
        L.score += inFever ? 2 : 1;
        L.sungLanes.push(it.lane);
        L.recipe[it.lane] = true;
        const noteM = P.profile.mid + it.semi;
        playTone(noteM, 0.26, 0.54);
        recordRunNote(L.elapsed, noteM, 0.26, false);
        buzz("light");

        if (L.recipe[0] && L.recipe[1] && L.recipe[2]) {
          L.recipe = [false, false, false];
          L.feverUntil = nowSec + 3.4;
          L.fevers++;
          L.score += 3;
          playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.40);
          recordRunNote(L.elapsed, P.profile.mid, 0.6, true);
          showPop(L, "⚡ 三色織紋完成！FEVER x2！");
          setJudgeMood("applause", 1.5);
        } else {
          setJudgeMood("pleased", 0.9);
        }
      }
    } else if (it.kind === "ribbon") {
      const wPx = (it.len || 1.1) * speed;
      const onX = catX >= it.x - 10 && catX <= it.x + wPx + 10;
      const onLane = Math.abs(LOOM_Y[it.lane] - L.catY) <= 25;
      if (onX && onLane && L.voiced) {
        const prevProg = it.prog;
        it.prog = Math.min(1, it.prog + dt / (it.len * 0.68));
        if (Math.floor(it.prog * 3) > Math.floor(prevProg * 3)) {
          const noteM = P.profile.mid + (it.semi || [7, 4, 0][it.lane]);
          playTone(noteM, 0.18, 0.44);
          recordRunNote(L.elapsed, noteM, 0.18, false);
        }
        if (it.prog >= 1 && !it.done) {
          it.done = true;
          L.ribbonsDone++;
          L.sungLanes.push(it.lane);
          L.score += 3;
          buzz("success");
          showPop(L, "✨ 長條織帶滿格！");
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
          showPop(L, "🤫 完美閉嘴吸氣穿雲！+2");
          setJudgeMood("slow-blink", 1.1);
        } else {
          playTone(P.profile.mid - 4, 0.16, 0.34);
          showPop(L, "☁️ 遇到蒸氣雲要閉嘴換氣喔！");
          setJudgeMood("oops", 0.8);
        }
      }
    } else if (it.kind === "dual") {
      if (Math.abs(it.x - catX) <= 17) {
        it.hit = true;
        if (L.lane === it.safeLane) {
          L.score += 2;
          buzz("light");
          showPop(L, "⚡ 漂亮切弦閃過火球！");
          setJudgeMood("ear-flick", 0.9);
        } else {
          playTone(P.profile.mid - 5, 0.15, 0.34);
          showPop(L, "⚠️ 撞到雙線火球啦！");
          setJudgeMood("oops", 0.7);
        }
      }
    }
  }

  if (L.elapsed >= L.duration) {
    L.running = false;
    L.done = true;
    L.simSong = false;
    P.stitches = Math.min(12, P.stitches + 1);
    const st = LOOM_STAGES[P.loomStage] || LOOM_STAGES[0];
    let secretHit = "";
    if (st.secretLanes) {
      const m = matchSecretSong(L.sungLanes, st.secretLanes);
      if (m.matched) secretHit = st.secretTitle;
    }
    chime([523, 659, 784, 1046]);
    playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.44);
    buzz("success");
    setJudgeMood("score10", 4.0);
    L.banner = secretHit
      ? `🌟 隱藏曲破譯成功：${secretHit}！點下方「😂 播我的真實原聲」聽自己剛剛唱了什麼！`
      : `🎉 過關！織分 ${L.score} · 點下方「😂 播我的真實原聲」重播本局爆笑／美聲回放！`;
    renderBody();
    finishRunRecording(L.elapsed, secretHit);
    return;
  }
  drawLoomSvg();
}

/* ---------- Mode 3 (Tab 3): Siren Wind Glider (Critically-Damped Spring + Aerodynamic Momentum) ---------- */

function buildGlideRamps(courseIdx) {
  if (courseIdx === 0) {
    return [
      { id: 1, kind: "ramp", dir: "up",   t: 0.7, dur: 2.3, y0: 158, y1: 54,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 2, kind: "ramp", dir: "down", t: 4.5, dur: 2.3, y0: 54,  y1: 158, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "ramp", dir: "up",   t: 8.3, dur: 2.4, y0: 160, y1: 48,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 4, kind: "ramp", dir: "down", t: 12.2, dur: 2.2, y0: 50, y1: 156, pearls: [false, false, false, false, false], bellLit: false },
    ];
  }
  if (courseIdx === 1) {
    return [
      { id: 1, kind: "canyon", dir: "up", t: 0.8, dur: 2.2, gapDur: 1.55, y0: 162, y1: 58, pearls: [false, false, false, false, false], bellLit: false, launched: false },
      { id: 2, kind: "ramp",   dir: "down", t: 5.9, dur: 2.0, y0: 56, y1: 158, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "canyon", dir: "up", t: 9.4, dur: 2.2, gapDur: 1.60, y0: 164, y1: 52, pearls: [false, false, false, false, false], bellLit: false, launched: false },
    ];
  }
  return [
    { id: 1, kind: "wave", t: 0.8, dur: 3.5, yBase: 154, yPeak: 48, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 2, kind: "wave", t: 6.2, dur: 3.5, yBase: 156, yPeak: 44, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 3, kind: "canyon", dir: "up", t: 11.6, dur: 2.2, gapDur: 1.55, y0: 162, y1: 52, pearls: [false, false, false, false, false], bellLit: false, launched: false },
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

function resetGlideState(active = false) {
  if (!P) return;
  const cr = GLIDE_COURSES[P.glideCourse] || GLIDE_COURSES[0];
  P.gate.reset();
  P.glide = {
    running: active,
    done: false,
    elapsed: 0,
    duration: 16.6,
    catY: 168,
    catVy: 0,          // Continuous vertical velocity (px/sec) -> zero snapping!
    tiltDeg: 0,        // Smooth aerodynamic nose pitch angle
    windState: { clock: 0, history: [], smoothMidi: null, anchorMidi: null, caughtWind: false, windEnergy: 0, dropoutAge: 0, lastDir: null },
    capeOpen: 0,
    boost: 0,
    soarStart: 0,
    soarDur: 0,
    soarFromY: 56,
    rollAngle: 0,
    pearlsLit: 0,
    bellsRung: 0,
    liveSlope: 0,
    rideState: "idle", // "idle" | "sliding" | "coasting" | "momentum" | "flat"
    flatWarn: "",
    warnUntil: 0,
    simMode: null,
    ramps: buildGlideRamps(P.glideCourse),
    banner: active ? cr.desc : `點「▶ 開始滑翔」體驗全新順滑慣性物理：${cr.desc}`,
  };
  if (active) beginRunRecording("glide");
}

function simulatedGlidePitch(G) {
  if (!G.simMode) return null;
  const base = P.profile.mid;
  const speed = 104, catX = 76;
  for (const rm of G.ramps) {
    const xStart = 340 - (G.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    const u = (catX - xStart) / Math.max(1, wPx);
    if (u >= -0.08 && u <= 1.08) {
      if (G.simMode === "flat") return base + 3.0;
      const uu = Math.max(0, Math.min(1, u));
      if (rm.kind === "wave") return base - 2.5 + Math.sin(Math.PI * uu) * 8.5;
      /* Realistic human slide: slides smoothly over first 68% of ramp then holds comfortable top/bottom note (Crest Coasting!) */
      const humanU = Math.min(1, uu / 0.68);
      return rm.dir === "up" ? (base - 2.0 + humanU * 7.5) : (base + 5.5 - humanU * 7.5);
    }
  }
  return null;
}

/* Critically-damped spring integrator: smoothly guides `y` & `vy` toward `targetY` with zero overshoot or teleporting */
function stepSpringY(G, targetY, omega, dt) {
  const safeDt = Math.min(0.05, dt);
  const diff = G.catY - targetY;
  const accel = -omega * omega * diff - 2 * omega * G.catVy;
  G.catVy += accel * safeDt;
  G.catY = Math.max(24, Math.min(184, G.catY + G.catVy * safeDt));
}

function stepGlideMode(dt, rawVoice) {
  const G = P.glide;
  const nowSec = P.clock;

  let voice = rawVoice;
  if (G.running && G.simMode) {
    const sm = simulatedGlidePitch(G);
    voice = sm != null ? { midi: sm, conf: 0.99, rms: 0.08, source: "sim" } : null;
  }

  const speed = 104, catX = 76;
  const soaring = G.soarDur > 0 && (nowSec - G.soarStart) < G.soarDur;

  /* Locate active wind ramp horizontally overlapping the cat (no `nearCurve` pixel-height trap!) */
  let activeRamp = null, activeU = 0;
  if (G.running && !G.done) {
    for (const rm of G.ramps) {
      const x0 = 340 - (G.elapsed - rm.t) * speed;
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
  const mom = stepWindMomentum(G.windState, {
    midi: voice ? voice.midi : null,
    dt,
    expectedDir: expDir,
    onRamp: !!activeRamp,
  });
  G.liveSlope = mom.slope;
  G.rideState = mom.reason;

  /* Smooth cat trajectory calculation */
  const freeLift = sirenLiftTarget(G.windState.smoothMidi, P.profile.mid);
  if (soaring) {
    /* Gorgeous parabolic canyon super-arc! */
    const s = Math.max(0, Math.min(1, (nowSec - G.soarStart) / G.soarDur));
    const arcY = G.soarFromY * (1 - s) + 132 * s - Math.sin(Math.PI * s) * 34;
    stepSpringY(G, Math.max(36, arcY), 16, dt);
    G.capeOpen += (1 - G.capeOpen) * Math.min(1, dt * 14);
  } else if (activeRamp && mom.windEnergy > 0.08) {
    /* Smoothly blend from free voice height onto the exact wind-rail spline by `wLock`! */
    const ry = rampYAt(activeRamp, activeU);
    const w = Math.min(1, mom.windEnergy * 1.25);
    const wSmooth = w * w * (3 - 2 * w);
    const blendedTarget = freeLift.y * (1 - wSmooth) + ry * wSmooth;
    stepSpringY(G, blendedTarget, 14.5, dt);
  } else {
    stepSpringY(G, freeLift.y, freeLift.voiced ? 8.5 : 5.2, dt);
  }

  /* Smooth aerodynamic body tilt following vertical velocity */
  const wantTilt = Math.max(-26, Math.min(24, (G.catVy / 140) * 20));
  G.tiltDeg += (wantTilt - G.tiltDeg) * Math.min(1, dt * 12);
  if (G.rollAngle > 0) G.rollAngle = Math.max(0, G.rollAngle - dt * 680);

  if (!G.running || G.done) {
    if (!soaring) G.capeOpen *= 0.85;
    drawGlideSvg();
    return;
  }

  G.elapsed += dt;

  for (const rm of G.ramps) {
    const x0 = 340 - (G.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    const u = (catX - x0) / Math.max(1, wPx);

    if (rm === activeRamp && u >= 0 && u <= 1) {
      if (mom.locked) {
        G.boost = Math.min(1, G.boost + dt / (rm.dur * 0.52));
        const pIdx = Math.min(rm.pearls.length - 1, Math.floor(u * rm.pearls.length));
        if (!rm.pearls[pIdx]) {
          rm.pearls[pIdx] = true;
          G.pearlsLit++;
          const dirHere = rampExpectedDirAt(rm, u);
          const noteM = P.profile.mid + (dirHere === "up" ? pIdx * 2 : (8 - pIdx * 2));
          playTone(noteM, 0.24, 0.52);
          recordRunNote(G.elapsed, noteM, 0.24, false);
          buzz("light");
          setJudgeMood("ear-flick", 0.9);
        }
      } else if (voice && mom.reason === "flat") {
        G.flatWarn = expDir === "up" ? "↗ 平唱未滑動！請由低往高連續滑音 woo~↗" : "↘ 請由高往低嘆氣滑音 ah~↘";
        G.warnUntil = nowSec + 0.85;
      }
    }

    if (rm.kind === "canyon") {
      if (u > 0.96 && u < 1.16 && !rm.launched) {
        rm.launched = true;
        if (G.boost >= 0.45) {
          G.soarStart = nowSec;
          G.soarDur = rm.gapDur;
          G.soarFromY = G.catY;
          G.flatWarn = "🦅 順滑御風成功！飛越雲海斷崖！";
          G.warnUntil = nowSec + 1.35;
          playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.40);
          recordRunNote(G.elapsed, P.profile.mid, 0.65, true);
          buzz("success");
        } else {
          G.flatWarn = "☁️ 風力未滿落入雲床（順著斜坡滑音就能飛越！）";
          G.warnUntil = nowSec + 1.4;
        }
        G.boost = 0;
      }
      const bellX = x0 + wPx + rm.gapDur * speed * 0.72;
      if (!rm.bellLit && Math.hypot(bellX - catX, 60 - G.catY) <= 36) {
        rm.bellLit = true;
        G.bellsRung++;
        chime([784, 988, 1175, 1568]);
        buzz("success");
        setJudgeMood("applause", 1.6);
      }
    } else {
      const bellX = x0 + wPx;
      const litEnough = rm.pearls.filter(Boolean).length >= Math.ceil(rm.pearls.length * 0.6);
      if (!rm.bellLit && litEnough && Math.abs(bellX - catX) <= 26) {
        rm.bellLit = true;
        G.bellsRung++;
        chime([659, 784, 1046, 1318]);
        buzz("success");
        setJudgeMood("applause", 1.4);
        if (rm.kind === "wave" && !rm.rolled) {
          rm.rolled = true;
          G.rollAngle = 360;
          G.flatWarn = "🌀 絲滑波浪達成！空中 360° 翻滾！";
          G.warnUntil = nowSec + 1.3;
        }
        G.boost = 0;
      }
    }
  }

  if (!soaring) {
    G.capeOpen += (mom.windEnergy - G.capeOpen) * Math.min(1, dt * 10);
  }
  recordRunFrame(G.elapsed, { catY: G.catY, capeOpen: G.capeOpen, tiltDeg: G.tiltDeg, rollAngle: G.rollAngle, voiced: !!voice });

  if (G.elapsed >= G.duration) {
    G.running = false;
    G.done = true;
    G.simMode = null;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.44);
    buzz("success");
    setJudgeMood("score10", 4.0);
    G.banner = `🎉 絲滑抵達（鈴珠 ${G.pearlsLit} · 金鐘 ${G.bellsRung}）！點下方「😂 播我的真實原聲」重播你的滑音回放！`;
    renderBody();
    finishRunRecording(G.elapsed, "");
    return;
  }
  drawGlideSvg();
}

/* ---------- SVG Renderers for Loom & Glider ---------- */

function drawLoomSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#hp-loom-svg", P?.root);
  if (!el || !P) return;
  const L = P.loom;
  const catX = 64, nowSec = P.clock, speed = 132;
  const inFever = nowSec < L.feverUntil;
  const isBossStage = LOOM_STAGES[P.loomStage]?.id === "boss";
  const startX = isBossStage ? 304 : 344;

  const laneNotes = [noteName(Math.round(P.profile.high)), noteName(Math.round(P.profile.mid)), noteName(Math.round(P.profile.low))];
  const strings = LOOM_Y.map((y, idx) => {
    const on = L.lane === idx;
    const lbl = idx === 0 ? `高 ${laneNotes[0]}` : idx === 1 ? `中 ${laneNotes[1]}` : `低 ${laneNotes[2]}`;
    return `<g class="hp-str-hit" data-lane="${idx}">
      <rect x="6" y="${y - 24}" width="340" height="48" fill="transparent"/>
      <line x1="14" y1="${y}" x2="338" y2="${y}" stroke="${on ? LANE_COLORS[idx] : "#cbb792"}" stroke-width="${on ? 3.5 : 2}" stroke-dasharray="${on ? "none" : "5 4"}"/>
      <text x="18" y="${y - 9}" font-size="9.8" font-weight="800" fill="${on ? LANE_COLORS[idx] : "#8c7762"}">${lbl}</text>
    </g>`;
  }).join("");

  let tailD = "";
  if (!isReplaying && L.tailPts.length >= 2) {
    tailD = `M${catX - 6} ${L.catY.toFixed(1)} ` + L.tailPts.slice(0, Math.min(26, 5 + L.score)).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  }

  let objs = "";
  if (!isReplaying && !L.done) {
    for (const it of L.items) {
      if (L.elapsed < it.t - 0.75) continue;
      if (L.elapsed < it.t) {
        if (it.kind === "dual") {
          for (let ln = 0; ln < 3; ln++) {
            if (ln === it.safeLane) {
              objs += `<text x="292" y="${LOOM_Y[ln] + 4}" font-size="10.5" font-weight="900" fill="#2f7a3f">✓安全</text>`;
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
          <rect x="0" y="-9" width="${wPx.toFixed(1)}" height="18" rx="9" fill="#f3e6cb" stroke="#262122" stroke-width="2"/>
          <rect x="0" y="-9" width="${(wPx * it.prog).toFixed(1)}" height="18" rx="9" fill="${col}"/>
          <text x="${(wPx / 2).toFixed(1)}" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#262122">長哼織帶 ${Math.round(it.prog * 100)}%</text>
        </g>`;
      } else if (x >= -24 && x <= 362) {
        if (it.kind === "spool") {
          const y = LOOM_Y[it.lane], col = inFever ? "#ffd54f" : LANE_COLORS[it.lane];
          objs += `<g transform="translate(${x.toFixed(1)} ${y})">
            <circle r="13" fill="${col}" stroke="#262122" stroke-width="2"/>
            <path d="M-7 -4H7M-8 0H8M-7 4H7" stroke="#fffdf6" stroke-width="1.6" stroke-linecap="round"/>
          </g>`;
        } else if (it.kind === "cloud") {
          objs += `<g transform="translate(${x.toFixed(1)} 106)">
            <rect x="-15" y="-74" width="30" height="148" rx="15" fill="rgba(162, 217, 247, 0.78)" stroke="#2b6b94" stroke-width="2.2" stroke-dasharray="4 3"/>
            <text y="-4" text-anchor="middle" font-size="13">🤫</text>
            <text y="12" text-anchor="middle" font-size="9.5" font-weight="900" fill="#184766">換氣</text>
            <text y="24" text-anchor="middle" font-size="8.5" font-weight="800" fill="#184766">勿出聲</text>
          </g>`;
        } else if (it.kind === "dual") {
          for (let ln = 0; ln < 3; ln++) {
            if (ln === it.safeLane) continue;
            objs += `<g transform="translate(${x.toFixed(1)} ${LOOM_Y[ln]})">
              <circle r="12.5" fill="#c94432" stroke="#262122" stroke-width="2"/>
              <text y="4" text-anchor="middle" font-size="11" font-weight="900" fill="#fffdf6">✕</text>
            </g>`;
          }
        }
      }
    }
  }

  const bossSvg = isBossStage && !isReplaying && !L.done
    ? `<g transform="translate(324 ${L.bossY.toFixed(1)})">
        <circle r="19" fill="#fde6a6" stroke="#262122" stroke-width="2"/>
        <image href="${friendImgHref("harbourmarket")}" x="-18" y="-20" width="36" height="38" preserveAspectRatio="xMidYMax meet"/>
      </g>`
    : "";

  const recipeDots = [0, 1, 2].map((i) =>
    `<circle cx="${24 + i * 16}" cy="17" r="5.5" fill="${L.recipe[i] ? LANE_COLORS[i] : "#efe3ca"}" stroke="#262122" stroke-width="1.6"/>`
  ).join("");

  const gateNote = L.gateReason === "breath_noise"
    ? "🛡已擋吸氣雜訊"
    : L.voiced ? "" : "🤫換氣";

  const replayBadge = isReplaying
    ? `<g transform="translate(176 20)"><rect x="-78" y="-11" width="156" height="21" rx="10.5" fill="#bf452d"/><text y="3" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fffdf6">🎙️ 原聲同步回放中…</text></g>`
    : (nowSec < L.popUntil && L.popText
        ? `<g transform="translate(176 22)"><rect x="-96" y="-12" width="192" height="22" rx="11" fill="#262122"/><text y="3" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffd97d">${esc(L.popText)}</text></g>`
        : "");

  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((L.elapsed / L.duration) * 100));

  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="${inFever ? "#fff7db" : "#fffdf6"}" stroke="${isReplaying ? "#bf452d" : inFever ? "#d4961a" : "#262122"}" stroke-width="2.6"/>
    ${recipeDots}
    <text x="72" y="21" font-size="9.5" font-weight="800" fill="#6b5847">${LOOM_STAGES[P.loomStage]?.id === "twinkle" ? "🌟 暗號曲" : inFever ? "⚡ FEVER!" : "三色配方"}</text>
    ${strings}
    ${tailD ? `<path d="${tailD}" fill="none" stroke="${inFever ? "#f4b93c" : LANE_COLORS[L.lane]}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
    ${objs}
    ${bossSvg}
    <g transform="translate(${catX} ${L.catY.toFixed(1)})">
      ${L.voiced ? `<circle r="21" fill="${LANE_COLORS[L.lane]}" opacity="0.24"/>` : `<text x="26" y="-11" text-anchor="start" font-size="9.2" font-weight="800" fill="#2b6b94">${gateNote}</text>`}
      ${CAT_SOUL_SVG}
    </g>
    ${replayBadge}
    <rect x="18" y="195" width="316" height="5.5" rx="2.8" fill="#eadcc2"/>
    <rect x="18" y="195" width="${(3.16 * pct).toFixed(1)}" height="5.5" rx="2.8" fill="#bf452d"/>
    <text x="334" y="21" text-anchor="end" font-size="11.5" font-weight="800" fill="#262122">🧶 ${L.score}</text>`;
}

function drawGlideSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#hp-sky-svg", P?.root);
  if (!el || !P) return;
  const G = P.glide;
  const catX = 76, speed = 104, nowSec = P.clock;

  let scenery = "";
  if (!isReplaying && !G.done) {
    for (const rm of G.ramps) {
      const x0 = 340 - (G.elapsed - rm.t) * speed;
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

      const arrow = rm.kind === "wave" ? "〰波浪滑音" : rm.dir === "up" ? "↗上滑 woo~" : "↘下滑 ah~";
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
        scenery += `<rect x="${cliffX.toFixed(1)}" y="176" width="${gapW.toFixed(1)}" height="32" fill="#111927"/>
          <text x="${(cliffX + gapW * 0.45).toFixed(1)}" y="191" text-anchor="middle" font-size="9.5" font-weight="800" fill="#89a7c2">☁️ 斷崖雲海 ☁️</text>`;
        const bellX = cliffX + gapW * 0.72;
        scenery += `<g transform="translate(${bellX.toFixed(1)} 60)">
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

  const cape = G.capeOpen > 0.08
    ? `<g opacity="${Math.min(1, G.capeOpen * 1.15).toFixed(2)}">
        <path d="M-6 2 L${(-35 - G.capeOpen * 15).toFixed(1)} ${(-10 - G.capeOpen * 6).toFixed(1)} L${(-29 - G.capeOpen * 12).toFixed(1)} ${(12 + G.capeOpen * 5).toFixed(1)} Z" fill="#d94e34" stroke="#262122" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-38" y1="-12" x2="-64" y2="-14" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="-34" y1="8" x2="-60" y2="12" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/>
      </g>`
    : "";

  /* Live Ride-State Indicator next to Wind Gauge so player feels inertia lock! */
  const boostPct = Math.round(G.boost * 100);
  const stateChip = G.capeOpen > 0.35
    ? (G.rideState === "coasting" || G.rideState === "momentum" ? "⚡順勢滑行" : "🦅乘風加速")
    : "";

  const warn = isReplaying
    ? `<g transform="translate(176 24)"><rect x="-84" y="-11" width="168" height="22" rx="11" fill="#bf452d"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fffdf6">🎙️ 原聲滑翔回放中…</text></g>`
    : (nowSec < G.warnUntil && G.flatWarn
        ? `<g transform="translate(176 24)"><rect x="-128" y="-12" width="256" height="22" rx="11" fill="rgba(255,248,220,0.95)" stroke="#262122" stroke-width="1.6"/><text y="3" text-anchor="middle" font-size="10.2" font-weight="800" fill="#8c311f">${esc(G.flatWarn)}</text></g>`
        : "");

  const rotDeg = (G.tiltDeg - G.rollAngle).toFixed(1);
  const pct = isReplaying
    ? Math.min(100, Math.round((repT / Math.max(0.1, repDur)) * 100))
    : Math.min(100, Math.round((G.elapsed / G.duration) * 100));

  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="#1d2b44" stroke="#262122" stroke-width="2.6"/>
    <circle cx="44" cy="34" r="1.5" fill="#fffdf6" opacity=".6"/><circle cx="164" cy="26" r="1.7" fill="#fffdf6" opacity=".75"/><circle cx="284" cy="38" r="1.5" fill="#fffdf6" opacity=".6"/>
    <g fill="#f6efe0" stroke="#262122" stroke-width="1.6" opacity="0.92">
      <ellipse cx="56" cy="196" rx="46" ry="12"/><ellipse cx="148" cy="198" rx="52" ry="12"/><ellipse cx="252" cy="196" rx="52" ry="12"/><ellipse cx="326" cy="198" rx="36" ry="11"/>
    </g>
    ${scenery}
    <g transform="translate(${catX} ${G.catY.toFixed(1)}) rotate(${rotDeg})">
      ${cape}
      ${CAT_SOUL_SVG}
    </g>
    <g transform="translate(16 14)">
      <rect width="84" height="10" rx="5" fill="rgba(255,255,255,0.2)" stroke="#fffdf6" stroke-width="1.2"/>
      <rect width="${(0.84 * boostPct).toFixed(1)}" height="10" rx="5" fill="#6ec6b8"/>
      <text x="90" y="9" font-size="9.5" font-weight="800" fill="#ffe699">風力 ${boostPct}% ${stateChip}</text>
    </g>
    ${warn}
    <rect x="18" y="197" width="316" height="4.5" rx="2.2" fill="rgba(255,255,255,.22)"/>
    <rect x="18" y="197" width="${(3.16 * pct).toFixed(1)}" height="4.5" rx="2.2" fill="#ffe066"/>
    <text x="334" y="22" text-anchor="end" font-size="11" font-weight="800" fill="#fffdf6">✨ ${G.pearlsLit} · 🔔 ${G.bellsRung}</text>`;
}

/* ---------- Input Reading through Stateful Anti-Intake Voice Gate ---------- */

function readFilteredVoice(dt) {
  if (!P) return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: 0.011, reason: "silent" } };
  if (P.touchSilenced) {
    P.gate.reset();
    return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: P.gate.thresholds().onset, reason: "silent" } };
  }
  if (P.touchMidi != null) {
    return {
      voice: { midi: P.touchMidi, conf: 0.99, rms: 0.075, source: "touch" },
      gateInfo: { active: true, midi: P.touchMidi, rms: 0.075, conf: 0.99, onsetThr: P.gate.thresholds().onset, reason: "voiced" },
    };
  }
  if (!P.micOn) {
    return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: P.gate.thresholds().onset, reason: "silent" } };
  }
  const f = readMic();
  if (f && f.midi != null && heardItself(f.midi)) {
    return { voice: null, gateInfo: { active: false, rms: 0, conf: 0, onsetThr: P.gate.thresholds().onset, reason: "speaker_echo" } };
  }
  const adapt = !(P.mode === "cal" && P.cal?.step === "noise");
  const g = P.gate.step(f, dt, adapt);
  if (!g.active || g.midi == null) {
    return { voice: null, gateInfo: g };
  }
  return {
    voice: { midi: g.midi, conf: g.conf, rms: g.rms, source: "mic" },
    gateInfo: g,
  };
}

function paintHeaderAndBanner() {
  if (!P || !P.root) return;
  const m = currentMeta();
  const jEl = $("#hp-judge", P.root);
  if (jEl) jEl.innerHTML = judgeCardSvg(m.place, m.time, P.face, P.stitches);
  const fImg = $("#hp-friend-img", P.root);
  if (fImg) fImg.setAttribute("href", friendImgHref(m.place));
  const fName = $("#hp-friend-name", P.root);
  if (fName) fName.textContent = m.friend;
  const bEl = $("#hp-banner", P.root);
  if (bEl) {
    bEl.textContent = P.mode === "cal" ? P.cal.statusText : P.mode === "loom" ? P.loom.banner : P.glide.banner;
  }
}

function renderReplayBar() {
  const wrap = $("#hp-replay-slot", P?.root);
  if (!wrap || !P) return;
  const run = P.lastRun;
  const stageDone = (P.mode === "loom" && P.loom?.done) || (P.mode === "glide" && P.glide?.done);
  if (!run || !stageDone || run.mode !== P.mode) {
    wrap.innerHTML = "";
    return;
  }
  const playing = !!P.replay?.playing;
  const secretHtml = run.secretMatched
    ? `<div class="hp-secret-pill">🌟 破譯暗藏名曲：${esc(run.secretMatched)}</div>`
    : "";
  const micTag = run.hasMicAudio
    ? "🎙️ 已錄下本局真實原聲（僅暫存本機記憶體）"
    : "🎬 本局為觸控／示範（開麥克風玩可重播你的爆笑真實原聲！）";

  wrap.innerHTML = `
    <div class="hp-replay-card">
      ${secretHtml}
      <div class="hp-replay-lbl">${micTag}</div>
      <div class="hp-replay-btns">
        ${playing
          ? `<button class="btn small primary" data-act="replay-stop">⏹ 停止回放</button>`
          : `<button class="btn small primary" data-act="replay-raw">${run.hasMicAudio ? "😂 播我的真實原聲" : "▶️ 重播本局軌跡"}</button>
             <button class="btn small" data-act="replay-duet">🎹 原聲＋伴奏 MV</button>`}
      </div>
    </div>`;

  const btnRaw = $("[data-act=replay-raw]", wrap);
  if (btnRaw) btnRaw.onclick = () => startRunReplay(false);
  const btnDuet = $("[data-act=replay-duet]", wrap);
  if (btnDuet) btnDuet.onclick = () => startRunReplay(true);
  const btnStop = $("[data-act=replay-stop]", wrap);
  if (btnStop) btnStop.onclick = () => { stopReplayPlayback(); renderReplayBar(); };
}

function calControlsHtml() {
  const curPreset = P.gate.getPreset().id;
  const spread = Math.round(((P.profile.high - P.profile.low) / 2) * 10) / 10;
  const spreadMode = spread < 2.8 ? "compact" : spread > 3.7 ? "wide" : "std";
  const guiding = P.cal.step && P.cal.step !== "done";

  return `
    <div class="hp-cal-grid">
      <div class="hp-songs">
        <span class="hp-mini-lbl">三弦間距：</span>
        <button class="hp-chip${spreadMode === "compact" ? " on" : ""}" data-spread="2.4">緊湊 ±2.4</button>
        <button class="hp-chip${spreadMode === "std" ? " on" : ""}" data-spread="3.3">推薦 ±3.3</button>
        <button class="hp-chip${spreadMode === "wide" ? " on" : ""}" data-spread="4.2">超寬 ±4.2</button>
      </div>
      <div class="hp-songs">
        <span class="hp-mini-lbl">降噪門檻：</span>
        <button class="hp-chip${curPreset === "quiet" ? " on" : ""}" data-gpreset="quiet">安靜房</button>
        <button class="hp-chip${curPreset === "normal" ? " on" : ""}" data-gpreset="normal">抗吸氣</button>
        <button class="hp-chip${curPreset === "noisy" ? " on" : ""}" data-gpreset="noisy">強抗噪</button>
        <button class="hp-chip" data-act="cal-noise-only">🔇 1秒抓底噪</button>
      </div>
      <div class="hp-actions">
        <button class="btn small primary" data-act="cal-guided">${guiding ? "⏹ 取消引導" : "🎤 一鍵引導定音(低→中→高)"}</button>
        <button class="btn small" data-act="cal-shift-dn">音域 -1</button>
        <button class="btn small" data-act="cal-shift-up">音域 +1</button>
        <button class="btn small" data-act="go-loom">🧶 去試三線</button>
      </div>
    </div>`;
}

function renderCalControlsOnly() {
  if (!P || P.mode !== "cal") return;
  paintHeaderAndBanner();
  const cWrap = $("#hp-controls", P.root);
  if (cWrap) {
    cWrap.innerHTML = calControlsHtml();
    wireCalControlEvents();
  }
}

function wireCalControlEvents() {
  if (!P || P.mode !== "cal") return;
  const r = P.root;

  $$("[data-spread]", r).forEach((b) => (b.onclick = () => {
    const sp = Number(b.dataset.spread) || 3.3;
    P.profile = normalizeThreeToneProfile({ low: P.profile.mid - sp, mid: P.profile.mid, high: P.profile.mid + sp });
    P.calibrated = true;
    saveCalibration();
    P.cal.statusText = `已將三弦音距設為 ±${sp} 半音（低 ${noteName(Math.round(P.profile.low))} · 中 ${noteName(Math.round(P.profile.mid))} · 高 ${noteName(Math.round(P.profile.high))}）！`;
    renderCalControlsOnly();
  }));

  $$("[data-gpreset]", r).forEach((b) => (b.onclick = () => {
    P.gate.setPreset(b.dataset.gpreset);
    saveCalibration();
    P.cal.statusText = `已切換為「${P.gate.getPreset().label}」模式，可看右方紅虛線門檻高度變化！`;
    renderCalControlsOnly();
  }));

  const noiseOnly = $("[data-act=cal-noise-only]", r);
  if (noiseOnly) noiseOnly.onclick = () => startGuidedCalibration(true);

  const guided = $("[data-act=cal-guided]", r);
  if (guided) guided.onclick = () => {
    if (P.cal.step && P.cal.step !== "done") {
      P.cal.step = null;
      P.cal.statusText = "已取消引導，可隨時重按「🎤 一鍵引導定音」或手動微調音距。";
      renderCalControlsOnly();
    } else {
      startGuidedCalibration(false);
    }
  };

  const dn = $("[data-act=cal-shift-dn]", r);
  if (dn) dn.onclick = () => {
    P.profile = normalizeThreeToneProfile({ low: P.profile.low - 1, mid: P.profile.mid - 1, high: P.profile.high - 1 });
    P.calibrated = true;
    saveCalibration();
    playTone(P.profile.mid, 0.22, 0.45);
    renderCalControlsOnly();
  };

  const up = $("[data-act=cal-shift-up]", r);
  if (up) up.onclick = () => {
    P.profile = normalizeThreeToneProfile({ low: P.profile.low + 1, mid: P.profile.mid + 1, high: P.profile.high + 1 });
    P.calibrated = true;
    saveCalibration();
    playTone(P.profile.mid, 0.22, 0.45);
    renderCalControlsOnly();
  };

  const goLoom = $("[data-act=go-loom]", r);
  if (goLoom) goLoom.onclick = () => {
    P.mode = "loom";
    resetLoomState(false);
    renderBody();
  };
}

function advanceOneStep(dt) {
  if (!P) return;
  P.clock += dt;
  if (P.face !== "neutral" && P.clock > P.faceUntil) {
    P.face = "neutral";
    paintHeaderAndBanner();
  }
  if (P.touchHoldUntil && P.clock > P.touchHoldUntil) {
    P.touchMidi = null;
    P.touchHoldUntil = 0;
  }

  if (stepReplayFrame(dt)) return;

  const { voice, gateInfo } = readFilteredVoice(dt);

  const meterEl = $("#hp-mic-readout", P.root);
  if (meterEl) {
    meterEl.textContent = voice
      ? `🎵 ${noteName(Math.round(voice.midi))}`
      : gateInfo.reason === "breath_noise"
        ? "🛡 濾除氣音"
        : P.micOn ? "🎤 聆聽中" : "🎤 開麥";
  }

  if (P.mode === "cal") stepCalStudio(dt, voice, gateInfo);
  else if (P.mode === "loom") stepLoomMode(dt, voice, gateInfo);
  else stepGlideMode(dt, voice);
}

export function stepHumProto(seconds, fps = 50) {
  if (!P) return;
  const dt = 1 / Math.max(10, fps);
  const steps = Math.max(1, Math.round(seconds * fps));
  for (let i = 0; i < steps; i++) advanceOneStep(dt);
}

function startRaf() {
  if (!P || P.raf) return;
  P.lastT = performance.now() / 1000;
  const tickFrame = () => {
    if (!P) return;
    const t = performance.now() / 1000;
    const dt = Math.min(0.06, Math.max(0.004, t - P.lastT));
    P.lastT = t;
    advanceOneStep(dt);
    P.raf = requestAnimationFrame(tickFrame);
  };
  P.raf = requestAnimationFrame(tickFrame);
}

async function toggleMic() {
  if (!P) return;
  audioContext();
  if (P.micOn) {
    clearVoiceClip();
    closeMic();
    P.micOn = false;
  } else {
    const ok = await openMic();
    P.micOn = !!ok;
  }
  const btn = $("#hp-mic-btn", P?.root);
  if (btn) btn.classList.toggle("on", P.micOn);
}

function renderBody() {
  if (!P || !P.root) return;
  const m = currentMeta();

  let subChips = "";
  let boxHtml = "";
  let controls = "";

  if (P.mode === "cal") {
    boxHtml = `<svg class="hp-box-svg" id="hp-cal-svg" viewBox="0 0 352 210" aria-label="3-Tone and Noise Gate Studio"></svg>`;
    controls = calControlsHtml();
  } else if (P.mode === "loom") {
    subChips = `<div class="hp-songs">${LOOM_STAGES.map((s, i) => `<button class="hp-chip${i === P.loomStage ? " on" : ""}" data-lstage="${i}">${esc(s.name)}</button>`).join("")}</div>`;
    boxHtml = `<svg class="hp-box-svg" id="hp-loom-svg" viewBox="0 0 352 210" aria-label="3-String Yarn Loom V3.5"></svg>`;
    const isTwinkle = LOOM_STAGES[P.loomStage]?.id === "twinkle";
    controls = `
      ${P.loom.done ? "" : `<div class="hp-lane-btns four">
        <button class="btn small" data-lane-btn="0">⬆ 高弦</button>
        <button class="btn small" data-lane-btn="1">● 中弦</button>
        <button class="btn small" data-lane-btn="2">⬇ 低弦</button>
        <button class="btn small" data-act="silence-breath">🤫 換氣</button>
      </div>`}
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-loom">${P.loom.running || P.loom.done ? "↻ 重玩本關" : "▶ 開始關卡"}</button>
        <button class="btn small" data-act="quick-cal">🎛️ 調三音＆降噪</button>
        ${isTwinkle ? `<button class="btn small" data-act="sim-twinkle">🌟 示範小星星</button>` : ""}
      </div>`;
  } else {
    subChips = `<div class="hp-songs">${GLIDE_COURSES.map((c, i) => `<button class="hp-chip${i === P.glideCourse ? " on" : ""}" data-gcourse="${i}">${esc(c.name)}</button>`).join("")}</div>`;
    boxHtml = `<svg class="hp-box-svg" id="hp-sky-svg" viewBox="0 0 352 210" aria-label="Siren Wind Glider V3.5"></svg>`;
    controls = `
      ${P.glide.done ? "" : `<div class="hp-pad" id="hp-touch-pad" role="slider" aria-label="Touch Pitch Glide Pad">
        <span>👆 觸控滑音板：按住往右滑＝上滑音 ↗ · 往左滑＝下滑音 ↘</span>
      </div>`}
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-glide">${(P.glide.running && !P.glide.simMode) || P.glide.done ? "↻ 重新滑翔" : "▶ 開始滑翔"}</button>
        <button class="btn small" data-act="sim-slide">✨ 示範順滑慣性</button>
        <button class="btn small" data-act="sim-flat">😐 對照:只唱平音</button>
      </div>`;
  }

  P.root.innerHTML = `
    <div class="hp-wrap">
      <header class="hp-top">
        <button class="btn small" data-act="exit">← 返回</button>
        <b class="hp-title">三音降噪 ＆ 順滑御風精磨版</b>
        <button class="hp-mic${P.micOn ? " on" : ""}" id="hp-mic-btn"><span id="hp-mic-readout">${P.micOn ? "🎤 聆聽中" : "🎤 開麥"}</span></button>
      </header>

      <nav class="hp-tabs" role="tablist">
        <button class="hp-tab${P.mode === "cal" ? " on" : ""}" data-mode="cal">🎛️ 1.定音＆降噪</button>
        <button class="hp-tab${P.mode === "loom" ? " on" : ""}" data-mode="loom">🧶 2.三線織布</button>
        <button class="hp-tab${P.mode === "glide" ? " on" : ""}" data-mode="glide">🪂 3.滑音御風</button>
      </nav>

      ${subChips}

      <section class="hp-stage">
        <div class="hp-judge" id="hp-judge">${judgeCardSvg(m.place, m.time, P.face, P.stitches)}</div>
        <div class="hp-friend-card">
          <svg viewBox="0 0 90 90" class="hp-friend-svg"><image id="hp-friend-img" href="${friendImgHref(m.place)}" x="6" y="6" width="78" height="78" preserveAspectRatio="xMidYMax meet"/></svg>
          <small id="hp-friend-name">${esc(m.friend)}</small>
        </div>
      </section>

      <p class="hp-banner" id="hp-banner">${esc(P.mode === "cal" ? P.cal.statusText : P.mode === "loom" ? P.loom.banner : P.glide.banner)}</p>

      <div class="hp-box-wrap" id="hp-box-wrap">${boxHtml}</div>
      <div id="hp-replay-slot"></div>

      <div class="hp-controls" id="hp-controls">${controls}</div>
    </div>`;

  renderReplayBar();
  if (P.mode === "cal") {
    const { lowMid, midHigh } = threeToneBoundaries(P.profile);
    drawCalStudioSvg(null, { rms: 0, onsetThr: P.gate.thresholds().onset, reason: "silent" }, lowMid, midHigh);
    wireCalControlEvents();
  } else if (P.mode === "loom") {
    drawLoomSvg();
  } else {
    drawGlideSvg();
  }
  wireEvents();
}

function wireEvents() {
  const r = P.root;
  $("[data-act=exit]", r).onclick = () => {
    const back = P.back || "home";
    leaveProto();
    show(back);
  };
  $("#hp-mic-btn", r).onclick = () => toggleMic();

  $$("[data-mode]", r).forEach((b) => (b.onclick = () => {
    stopTimers();
    stopReplayPlayback();
    P.mode = b.dataset.mode;
    P.touchMidi = null;
    P.touchSilenced = false;
    if (P.mode === "cal") resetCalStudio();
    else if (P.mode === "loom") resetLoomState(false);
    else resetGlideState(false);
    renderBody();
  }));

  const quickCal = $("[data-act=quick-cal]", r);
  if (quickCal) quickCal.onclick = () => {
    stopReplayPlayback();
    P.mode = "cal";
    resetCalStudio();
    renderBody();
  };

  $$("[data-lstage]", r).forEach((b) => (b.onclick = () => {
    stopReplayPlayback();
    P.loomStage = Number(b.dataset.lstage) || 0;
    resetLoomState(false);
    renderBody();
  }));

  $$("[data-gcourse]", r).forEach((b) => (b.onclick = () => {
    stopReplayPlayback();
    P.glideCourse = Number(b.dataset.gcourse) || 0;
    resetGlideState(false);
    renderBody();
  }));

  const startLoom = $("[data-act=start-loom]", r);
  if (startLoom) startLoom.onclick = () => {
    audioContext();
    P.touchSilenced = false;
    if (!P.micOn) toggleMic().then(() => { if (P?.loom?.running) startVoiceClip(); });
    resetLoomState(true, false);
    renderBody();
  };

  const simTwinkle = $("[data-act=sim-twinkle]", r);
  if (simTwinkle) simTwinkle.onclick = () => {
    audioContext();
    P.touchSilenced = false;
    resetLoomState(true, true);
    P.loom.banner = "🌟 自動示範唱〈小星星〉：一閃一閃亮晶晶(高) → 🤫吸氣 → 滿天都是小星星(中→低)，完美閃過火球！";
    renderBody();
  };

  const startGlide = $("[data-act=start-glide]", r);
  if (startGlide) startGlide.onclick = () => {
    audioContext();
    if (!P.micOn) toggleMic().then(() => { if (P?.glide?.running) startVoiceClip(); });
    resetGlideState(true);
    P.glide.simMode = null;
    renderBody();
  };

  const simSlide = $("[data-act=sim-slide]", r);
  if (simSlide) simSlide.onclick = () => {
    audioContext();
    resetGlideState(true);
    P.glide.simMode = "slide";
    P.glide.banner = "✨ 自動示範真人滑音（滑到高點後順勢滑行不卡頓！）：紅毛線披風絲滑張開、拋物線飛越斷崖！";
    renderBody();
  };

  const simFlat = $("[data-act=sim-flat]", r);
  if (simFlat) simFlat.onclick = () => {
    audioContext();
    resetGlideState(true);
    P.glide.simMode = "flat";
    P.glide.banner = "😐 對照示範：只唱固定高音不滑動 → 披風不開、風力 0%，依然和三線定點唱法清楚區隔！";
    renderBody();
  };

  $$("[data-lane-btn]", r).forEach((b) => (b.onclick = () => {
    audioContext();
    const ln = Number(b.dataset.laneBtn);
    P.touchSilenced = false;
    P.loom.lane = ln;
    P.touchMidi = [P.profile.high + 0.6, P.profile.mid, P.profile.low - 0.6][ln];
    P.touchHoldUntil = P.clock + 1.35;
    buzz("light");
  }));

  const silBtn = $("[data-act=silence-breath]", r);
  if (silBtn) silBtn.onclick = () => {
    P.touchMidi = null;
    P.touchHoldUntil = 0;
    P.touchSilenced = true;
    setTimeout(() => { if (P) P.touchSilenced = false; }, 1000);
    buzz("light");
  };

  const boxWrap = $("#hp-box-wrap", r);
  if (boxWrap && P.mode === "loom") {
    boxWrap.onclick = (e) => {
      const hit = e.target.closest?.("[data-lane]");
      if (hit) {
        audioContext();
        const ln = Number(hit.dataset.lane);
        P.touchSilenced = false;
        P.loom.lane = ln;
        P.touchMidi = [P.profile.high + 0.6, P.profile.mid, P.profile.low - 0.6][ln];
        P.touchHoldUntil = P.clock + 1.25;
        buzz("light");
      }
    };
  }

  const pad = $("#hp-touch-pad", r);
  if (pad) {
    const setFromEvent = (e) => {
      audioContext();
      if (P.glide) P.glide.simMode = null;
      const rect = pad.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      P.touchMidi = P.profile.mid - 3.5 + frac * 11.5;
      P.touchHoldUntil = 0;
    };
    pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture?.(e.pointerId); setFromEvent(e); });
    pad.addEventListener("pointermove", (e) => { if (P.touchMidi != null) setFromEvent(e); });
    const endTouch = () => { P.touchMidi = null; };
    pad.addEventListener("pointerup", endTouch);
    pad.addEventListener("pointercancel", endTouch);
  }
}

export function renderHumProto(root, { back = "home", mode = "cal" } = {}) {
  leaveProto();
  const saved = loadSavedCalibration();
  const gate = createVoiceGate(saved?.presetId || "normal", saved?.ambient || 0.003);
  P = {
    root,
    back,
    mode: mode === "glide" || mode === "loom" || mode === "cal" ? mode : "cal",
    loomStage: 0,
    glideCourse: 0,
    micOn: micReady(),
    profile: saved?.profile || { low: 53.7, mid: 57.0, high: 60.3 }, // Wide +-3.3 st default!
    calibrated: saved?.calibrated || false,
    gate,
    touchMidi: null,
    touchHoldUntil: 0,
    touchSilenced: false,
    stitches: 3,
    face: "pleased",
    faceUntil: 0,
    clock: 0,
    raf: 0,
    lastT: 0,
    timers: [],
    lastRun: null,
    replay: null,
    cal: null,
    loom: null,
    glide: null,
  };
  if (typeof window !== "undefined") window.LC_HUM_STEP = stepHumProto;
  resetCalStudio();
  resetLoomState(false);
  resetGlideState(false);
  renderBody();
  openMic().then((ok) => {
    if (!P) return;
    P.micOn = !!ok;
    const btn = $("#hp-mic-btn", P.root);
    if (btn) btn.classList.toggle("on", P.micOn);
  }).catch(() => {});
  startRaf();
}

app.screens["hum-proto"] = { fullscreen: true, render: renderHumProto, leave: leaveProto };

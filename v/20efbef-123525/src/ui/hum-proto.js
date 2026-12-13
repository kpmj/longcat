/* Playable Prototype Lab V3:
   1. 3-String Yarn Loom (Noise-Gated 3-Tone Separation, Secret Song Stage "Twinkle Twinkle", Silence Clouds & Shiba Boss)
   2. Animal Rhythm Echo Box (Brand-new 3rd Core Mechanic: 100% Pitch-Free Call-and-Response Tap & Hold Rhythm Duel!)
   3. Siren Wind Glider (Upgraded with 0.45s Smooth Glide Momentum so human vocal slides never stutter)
   + Viral Post-Stage Real-Voice Instant Replay (100% On-Device RAM voice clip + synced cat action replay, Raw Mic vs Piano Duet Mix)
   + 3-Tone Personal Calibration & Background Noise Gate Tool.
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

/* ---------- Pure Testable V3 Voice, Noise-Gate, Secret-Song & Rhythm Mechanics ---------- */

/* Human-voice noise gate: rejects room hum, breath intake hiss, and low-confidence pitch spikes
   so ONLY intentional player singing drives the game. */
export function isCleanHumanVoice(frame, noiseFloor = 0.0085) {
  if (!frame || !Number.isFinite(frame.midi)) return false;
  if (frame.midi < 36 || frame.midi > 86) return false;
  const conf = frame.conf ?? 1;
  const rms = frame.rms ?? 0.05;
  if (conf < 0.58) return false;
  if (rms < noiseFloor) return false;
  return true;
}

/* Custom 3-tone magnet mapper:
   Supports either explicit calibrated `{ low, mid, high }` anchors OR `centerMidi ± spread` (default 2.6 st, wider than V2's 1.65 st
   for crystal-clear Low / Mid / High separation) with 0.45-st hysteresis so held notes never flicker between strings. */
export function snapThreeLane(midi, profileOrCenter = 57, currentLane = 1) {
  if (!Number.isFinite(midi)) return currentLane;
  let lowMid, midHigh;
  if (typeof profileOrCenter === "object" && profileOrCenter !== null) {
    const low = Number.isFinite(profileOrCenter.low) ? profileOrCenter.low : 54.2;
    const mid = Number.isFinite(profileOrCenter.mid) ? profileOrCenter.mid : 57.0;
    const high = Number.isFinite(profileOrCenter.high) ? profileOrCenter.high : 59.8;
    lowMid = (low + mid) / 2;
    midHigh = (mid + high) / 2;
  } else {
    const c = Number.isFinite(profileOrCenter) ? profileOrCenter : 57;
    lowMid = c - 2.3;
    midHigh = c + 2.3;
  }
  const hyst = 0.42;
  const upThr = currentLane === 0 ? midHigh - hyst : midHigh + hyst * 0.5;
  const dnThr = currentLane === 2 ? lowMid + hyst : lowMid - hyst * 0.5;
  if (midi >= upThr) return 0; // High string
  if (midi <= dnThr) return 2; // Low string
  return 1;                    // Mid string
}

/* Upgraded V3 Pitch-Slide Slope Evaluator + Smooth Momentum:
   Forgiving `1.25` semitones/sec slope threshold (down from V2's 1.75) while still rejecting flat static notes (`|slope| < 0.95`),
   paired with a 0.45s momentum reservoir in gameplay so natural human vocal slides feel buttery smooth. */
export function evaluateGlideSlope(history, expectedDir = "up") {
  if (!Array.isArray(history) || history.length < 2) {
    return { gliding: false, slope: 0, reason: "silent" };
  }
  const first = history[0], last = history[history.length - 1];
  const dt = last.t - first.t;
  if (dt < 0.04) return { gliding: false, slope: 0, reason: "short" };
  const slope = (last.midi - first.midi) / dt;
  const minSlope = 1.25;
  if (expectedDir === "up") {
    return slope >= minSlope
      ? { gliding: true, slope, reason: "ok" }
      : { gliding: false, slope, reason: Math.abs(slope) < 0.95 ? "flat" : "wrong_dir" };
  }
  if (expectedDir === "down") {
    return slope <= -minSlope
      ? { gliding: true, slope, reason: "ok" }
      : { gliding: false, slope, reason: Math.abs(slope) < 0.95 ? "flat" : "wrong_dir" };
  }
  return { gliding: Math.abs(slope) >= minSlope, slope, reason: "ok" };
}

/* Maps voiced pitch to continuous sky altitude in the 352 x 210 Sky Box */
export function sirenLiftTarget(midi, centerMidi = 57) {
  if (!Number.isFinite(midi)) return { voiced: false, y: 178 };
  const norm = Math.max(-4.5, Math.min(7.5, midi - centerMidi));
  const frac = (norm + 4.5) / 12.0;
  return { voiced: true, y: Math.round(174 - frac * 138) };
}

/* Brand-new 3rd Mechanic — Pitch-Free Rhythm Echo Matcher:
   Evaluates pure voice timing & duration regardless of pitch (any note, hum, or silly sound passes!). */
export function evaluateRhythmToken(kind, { onsetDelta = 0, heldSec = 0, voicedDuringRest = false } = {}) {
  if (kind === "rest") {
    return voicedDuringRest ? { ok: false, grade: "noisy" } : { ok: true, grade: "clean_rest" };
  }
  if (kind === "tap") {
    return Math.abs(onsetDelta) <= 0.30
      ? { ok: true, grade: Math.abs(onsetDelta) <= 0.14 ? "perfect" : "good" }
      : { ok: false, grade: "miss" };
  }
  if (kind === "hold") {
    return heldSec >= 0.38
      ? { ok: true, grade: heldSec >= 0.55 ? "perfect" : "good" }
      : { ok: false, grade: "short" };
  }
  return { ok: false, grade: "unknown" };
}

/* Secret Song Contour Matcher (Viral "Did you know singing Twinkle Twinkle clears this stage?!" detector):
   Compares collected lane sequence (2=Low, 1=Mid, 0=High) against a stage's hidden melody contour. */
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

/* ---------- V3 Concise Stage & Course Definitions ---------- */

// Twinkle Twinkle relative 3-lane contour: Low Low High High High(hold) | Mid Mid Mid Low Low(hold) | High High Mid Mid Low(hold)
export const TWINKLE_LANES = [2, 2, 0, 0, 0, 1, 1, 1, 2, 2, 0, 0, 1, 2];

export const LOOM_STAGES = [
  {
    id: "twinkle",
    name: "1-S 星空暗號(隱藏曲)",
    place: "bookterrace",
    time: "night",
    friend: "博學貓頭鷹",
    secretTitle: "〈小星星 Twinkle Twinkle〉",
    secretLanes: TWINKLE_LANES,
    desc: "🌟 暗藏名曲關！試著用任何調哼「一閃一閃亮晶晶…」的相對高低，竟能全自動閃過火球滿分過關！",
  },
  {
    id: "clouds",
    name: "1-2 蒸氣閉嘴雲",
    place: "onsen",
    time: "golden",
    friend: "溫泉小雪猴",
    desc: "長條鎖線織帶 ＋「🤫 溫泉蒸氣閉嘴雲（安靜吸氣才能穿過！）」＋ 雙線預警！",
  },
  {
    id: "boss",
    name: "1-3 柴犬拋接 Boss",
    place: "harbourmarket",
    time: "night",
    friend: "章魚燒柴犬",
    desc: "人氣最高 Boss 戰！柴犬老闆上下移動即時拋章魚燒＆雙線火球，湊滿三色觸發黃金 Fever！",
  },
];

export const ECHO_STAGES = [
  {
    id: "frog",
    name: "2-1 雨蛙荷葉點名",
    place: "rainyeaves",
    time: "morning",
    friend: "撐傘小雨蛙",
    desc: "🥁 第 3 玩法（完全不看音高！）：聽雨蛙敲完節奏，用任何聲音（哼音或喵喵叫）回敬「短・短・長━━」！",
  },
  {
    id: "tanuki",
    name: "2-2 狸貓肚皮鼓 Boss",
    place: "teaterrace",
    time: "golden",
    friend: "品茶小狸貓",
    desc: "🥁 狸貓拍肚皮快節奏對決！包含「🤫 休止拍」切分音——過關後重播自己的擬聲詞原聲超爆笑！",
  },
];

export const GLIDE_COURSES = [
  {
    id: "hills",
    name: "3-1 乘風上下坡",
    place: "teaterrace",
    time: "morning",
    friend: "品茶小狸貓",
    desc: "V3 順滑慣性升級！順著風軌連續上滑 woo~↗ 或下滑 ah~↘ 張開披風（平唱無效，滑動更滑順不卡頓）",
  },
  {
    id: "canyon",
    name: "3-2 飛越雲海斷崖",
    place: "kitevalley",
    time: "golden",
    friend: "雲端小飛鼠",
    desc: "在起跳坡用連續上滑音集滿風力條（Boost），乘風飛越整座斷崖雲海、撞響對岸大金鐘！",
  },
  {
    id: "coaster",
    name: "3-3 波浪雲霄飛車",
    place: "shrine",
    time: "golden",
    friend: "守社小白狐",
    desc: "一口氣連做 woo~↗↘ 山丘波浪滑音，滑完觸發長貓空中 360° 翻滾特技！",
  },
];

/* ---------- Live Prototype State & Audio Helpers ---------- */

const CAT_SOUL_SVG = inked(catHead(0, 0, 0.76, "normal", 1, COATS.ginger, "point"));
const LOOM_Y = [50, 106, 162];
const PENTA = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2];
const LANE_COLORS = ["#e05a47", "#eab034", "#4b83b8"];

let P = null;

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
  if (P.mode === "loom") return LOOM_STAGES[P.loomStage] || LOOM_STAGES[0];
  if (P.mode === "echo") return ECHO_STAGES[P.echoStage] || ECHO_STAGES[0];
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

/* ---------- Viral Run Recording & Synced Visual/Audio Replay Engine ---------- */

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

  /* Interpolate recorded cat motion back onto the live SVG stage! */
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
    } else if (P.mode === "echo" && P.echo) {
      P.echo.voiced = !!cur.voiced;
      P.echo.pulse = cur.voiced ? 1 : 0;
      drawEchoSvg(true, R.elapsed, R.duration);
    } else if (P.mode === "glide" && P.glide) {
      P.glide.catY = cur.catY ?? P.glide.catY;
      P.glide.capeOpen = cur.capeOpen ?? 0;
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

/* ---------- Mode 1: 3-String Yarn Loom (with Twinkle Twinkle Secret Song Stage!) ---------- */

function buildLoomTimeline(stageIdx) {
  const items = [];
  let id = 1;
  if (stageIdx === 0) {
    /* Stage 1-S: Secret Song "Twinkle Twinkle Little Star"!
       Do(0) Do(0) So(7) So(7) La(9)-So(7 hold) | [Silence Breath!] | Fa(5) Fa(5) Mi(4) Re(2) Do(0 hold) | So(7) So(7) Fa(5) Re(2)-Do(0) */
    const seq = [
      { t: 0.9,  kind: "spool",  lane: 2, semi: 0 },               // 一 (Do)
      { t: 1.6,  kind: "spool",  lane: 2, semi: 0 },               // 閃 (Do)
      { t: 2.35, kind: "dual",   safeLane: 0 },                    // Fireball blocks Mid & Low -> singing So jumps right over it!
      { t: 2.4,  kind: "spool",  lane: 0, semi: 7 },               // 一 (So)
      { t: 3.1,  kind: "spool",  lane: 0, semi: 7 },               // 閃 (So)
      { t: 3.85, kind: "ribbon", lane: 0, len: 1.15, semi: 9 },    // 亮晶晶～ (La - So hold!)
      { t: 5.55, kind: "cloud",  lane: 1 },                        // 🤫 Natural phrase breath pause!
      { t: 6.7,  kind: "spool",  lane: 1, semi: 5 },               // 滿 (Fa)
      { t: 7.4,  kind: "spool",  lane: 1, semi: 5 },               // 天 (Fa)
      { t: 8.1,  kind: "spool",  lane: 1, semi: 4 },               // 都 (Mi)
      { t: 8.85, kind: "dual",   safeLane: 2 },                    // Fireball blocks High & Mid -> singing Re/Do ducks cleanly!
      { t: 8.9,  kind: "spool",  lane: 2, semi: 2 },               // 是 (Re)
      { t: 9.65, kind: "ribbon", lane: 2, len: 1.15, semi: 0 },    // 小星星～ (Do hold!)
      { t: 11.4, kind: "cloud",  lane: 1 },                        // 🤫 Second natural breath!
      { t: 12.5, kind: "spool",  lane: 0, semi: 7 },               // 掛 (So)
      { t: 13.2, kind: "spool",  lane: 0, semi: 7 },               // 在 (So)
      { t: 13.9, kind: "spool",  lane: 1, semi: 5 },               // 天 (Fa)
      { t: 14.6, kind: "spool",  lane: 2, semi: 2 },               // 空 (Re)
      { t: 15.3, kind: "ribbon", lane: 2, len: 1.1, semi: 0 },     // 放光明～ (Do!)
    ];
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 360, semi: 0, ...s });
  } else if (stageIdx === 1) {
    /* Stage 1-2: Silence Breath Clouds + Dual-lane walls + Hold Ribbons */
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
    /* Stage 1-3: Shiba Boss Toss! */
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
  }
  return items;
}

function resetLoomState(active = false, simSong = false) {
  if (!P) return;
  const st = LOOM_STAGES[P.loomStage] || LOOM_STAGES[0];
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
    banner: active ? st.desc : `點「▶ 開始關卡」體驗：${st.desc}`,
  };
  if (active) beginRunRecording("loom");
}

function simulatedTwinkleVoice(L) {
  const base = P.profile.mid;
  const catX = 64, speed = 132, startX = 344;
  for (const it of L.items) {
    const x = startX - (L.elapsed - it.t) * speed;
    if (it.kind === "cloud" && Math.abs(x - catX) < 42) return null; // Breathe silently!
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

function stepLoomMode(dt, rawVoice) {
  const L = P.loom;
  const voice = L.running && L.simSong ? simulatedTwinkleVoice(L) : rawVoice;
  L.voiced = !!voice;

  if (voice) {
    if (!P.calibrated && voice.source === "mic") {
      const m = Math.round(voice.midi);
      P.profile = { low: m - 2.8, mid: m, high: m + 2.8 };
      P.calibrated = true;
    }
    const cand = snapThreeLane(voice.midi, P.profile, L.lane);
    if (voice.source === "mic") {
      /* 2-frame debounce prevents stray intake pops from snapping lanes randomly */
      if (cand === L.pendingLane) L.laneHoldFrames++;
      else { L.pendingLane = cand; L.laneHoldFrames = 1; }
      if (L.laneHoldFrames >= 2 && cand !== L.lane) {
        L.lane = cand;
        buzz("light");
      }
    } else if (cand !== L.lane) {
      L.lane = cand;
      buzz("light");
    }
  }

  const targetY = LOOM_Y[L.lane];
  L.catY += (targetY - L.catY) * Math.min(1, dt * 18);

  if (!L.running || L.done) {
    drawLoomSvg();
    return;
  }

  L.elapsed += dt;
  recordRunFrame(L.elapsed, { catY: L.catY, lane: L.lane, voiced: L.voiced });

  const speed = 132;
  const catX = 64;
  const nowSec = P.clock;
  const inFever = nowSec < L.feverUntil;

  L.tailPts.unshift({ x: catX - 8, y: L.catY });
  for (const pt of L.tailPts) pt.x -= speed * dt * 0.78;
  while (L.tailPts.length > 28) L.tailPts.pop();

  if (P.loomStage === 2) {
    const upcoming = L.items.find((it) => it.bossLane != null && L.elapsed >= it.t - 0.65 && L.elapsed <= it.t + 0.2);
    const wantBossY = upcoming ? LOOM_Y[upcoming.bossLane] : LOOM_Y[1];
    L.bossY += (wantBossY - L.bossY) * Math.min(1, dt * 10);
  }

  const startX = P.loomStage === 2 ? 304 : 344;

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
          showPop(L, "🤫 完美換氣穿雲！+2");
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
      ? `🌟 隱藏曲目破譯成功：${secretHit}！點下方「😂 播我的真實原聲」聽自己剛剛唱了什麼！`
      : `🎉 過關！織分 ${L.score} · 點下方「😂 播我的真實原聲」重播本局爆笑／美聲回放！`;
    renderBody();
    finishRunRecording(L.elapsed, secretHit);
  }
  drawLoomSvg();
}

/* ---------- Mode 2 (Brand-New 3rd Core Mechanic): Animal Rhythm Echo Box (100% Pitch-Free!) ---------- */

function buildEchoPhrases(stageIdx) {
  if (stageIdx === 0) {
    /* Stage 2-1: Rain Frog Call-and-Response ("呱・呱・呱━━", "呱・🤫・呱・呱━━") */
    return [
      {
        title: "第 1 句：短・短・長━━（試著哼「答・答・答～～」）",
        callStart: 0.4,
        replyStart: 2.6,
        tokens: [
          { off: 0.0,  kind: "tap",  semi: 0 },
          { off: 0.55, kind: "tap",  semi: 4 },
          { off: 1.10, kind: "hold", dur: 0.65, semi: 7 },
        ],
      },
      {
        title: "第 2 句：短・🤫休・短・長━━",
        callStart: 5.2,
        replyStart: 7.7,
        tokens: [
          { off: 0.0,  kind: "tap",  semi: 4 },
          { off: 0.55, kind: "rest", semi: 0 },
          { off: 1.10, kind: "tap",  semi: 7 },
          { off: 1.65, kind: "hold", dur: 0.65, semi: 12 },
        ],
      },
      {
        title: "第 3 句：短・短・短・長━━（雨蛙大合奏！）",
        callStart: 10.6,
        replyStart: 13.1,
        tokens: [
          { off: 0.0,  kind: "tap",  semi: 7 },
          { off: 0.45, kind: "tap",  semi: 9 },
          { off: 0.90, kind: "tap",  semi: 7 },
          { off: 1.35, kind: "hold", dur: 0.75, semi: 12 },
        ],
      },
    ];
  }
  /* Stage 2-2: Tanuki Belly-Drum Boss */
  return [
    {
      title: "狸貓鼓第 1 句：長━━・短・短",
      callStart: 0.4,
      replyStart: 2.7,
      tokens: [
        { off: 0.0,  kind: "hold", dur: 0.62, semi: 0 },
        { off: 0.90, kind: "tap",  semi: 4 },
        { off: 1.40, kind: "tap",  semi: 7 },
      ],
    },
    {
      title: "狸貓鼓第 2 句：短・短・🤫休・長━━",
      callStart: 5.2,
      replyStart: 7.8,
      tokens: [
        { off: 0.0,  kind: "tap",  semi: 7 },
        { off: 0.48, kind: "tap",  semi: 9 },
        { off: 0.98, kind: "rest", semi: 0 },
        { off: 1.48, kind: "hold", dur: 0.70, semi: 12 },
      ],
    },
    {
      title: "狸貓壓軸連擊：短・短・短・短・長━━！",
      callStart: 10.8,
      replyStart: 13.5,
      tokens: [
        { off: 0.0,  kind: "tap",  semi: 0 },
        { off: 0.38, kind: "tap",  semi: 2 },
        { off: 0.76, kind: "tap",  semi: 4 },
        { off: 1.14, kind: "tap",  semi: 7 },
        { off: 1.54, kind: "hold", dur: 0.75, semi: 12 },
      ],
    },
  ];
}

function resetEchoState(active = false, simMode = false) {
  if (!P) return;
  const st = ECHO_STAGES[P.echoStage] || ECHO_STAGES[0];
  const phrases = buildEchoPhrases(P.echoStage).map((ph) => ({
    ...ph,
    tokens: ph.tokens.map((tk) => ({
      ...tk,
      callPlayed: false,
      done: false,
      grade: "",
      held: 0,
      callTime: ph.callStart + tk.off,
      hitTime: ph.replyStart + tk.off,
    })),
  }));
  P.echo = {
    running: active,
    done: false,
    simMode,
    elapsed: 0,
    duration: 16.4,
    voiced: false,
    prevVoiced: false,
    lastOnset: -9,
    pulse: 0,
    bossPulse: 0,
    hits: 0,
    total: phrases.reduce((s, p) => s + p.tokens.length, 0),
    phaseLabel: "準備聽動物示範…",
    popText: "",
    popUntil: 0,
    phrases,
    banner: active ? st.desc : `點「▶ 開始節拍對唱」體驗第 3 玩法：${st.desc}`,
  };
  if (active) beginRunRecording("echo");
}

function simulatedEchoVoice(E) {
  for (const ph of E.phrases) {
    for (const tk of ph.tokens) {
      if (tk.kind === "tap" && Math.abs(E.elapsed - tk.hitTime) <= 0.09) {
        return { midi: 60, conf: 0.99, rms: 0.09, source: "sim" };
      }
      if (tk.kind === "hold" && E.elapsed >= tk.hitTime - 0.03 && E.elapsed <= tk.hitTime + (tk.dur || 0.65)) {
        return { midi: 62, conf: 0.99, rms: 0.09, source: "sim" };
      }
    }
  }
  return null;
}

function stepEchoMode(dt, rawVoice) {
  const E = P.echo;
  /* For Rhythm Echo, ANY audible voice (even low pitch confidence / silly sound / clap / "meow!") counts! */
  let voice = rawVoice;
  if (E.running && E.simMode) {
    voice = simulatedEchoVoice(E);
  }
  const isVoiced = !!voice;
  if (isVoiced && !E.prevVoiced) {
    E.lastOnset = E.elapsed;
    E.pulse = 1;
  }
  E.prevVoiced = isVoiced;
  E.voiced = isVoiced;
  E.pulse = Math.max(0, E.pulse - dt * 3.8);
  E.bossPulse = Math.max(0, E.bossPulse - dt * 3.5);

  if (!E.running || E.done) {
    drawEchoSvg();
    return;
  }

  E.elapsed += dt;
  recordRunFrame(E.elapsed, { voiced: E.voiced, lane: 1, catY: 108 });

  let activePhrase = E.phrases[0];
  for (const ph of E.phrases) {
    if (E.elapsed >= ph.callStart - 0.2) activePhrase = ph;
  }
  const inReply = E.elapsed >= activePhrase.replyStart - 0.35;
  E.phaseLabel = inReply ? "🎤 換你接招！（任何音高都算對）" : `🔊 聽動物出題… ${activePhrase.title}`;

  for (const ph of E.phrases) {
    for (const tk of ph.tokens) {
      /* 1. Animal Call Playback */
      if (!tk.callPlayed && E.elapsed >= tk.callTime) {
        tk.callPlayed = true;
        E.bossPulse = 1;
        if (tk.kind !== "rest") {
          playTone(P.profile.mid + tk.semi, tk.kind === "hold" ? (tk.dur || 0.6) : 0.18, 0.52);
        }
      }

      /* 2. Player Pitch-Free Rhythm Reply */
      if (tk.done) continue;
      if (tk.kind === "tap") {
        if (E.lastOnset >= tk.hitTime - 0.28 && E.lastOnset <= tk.hitTime + 0.28) {
          const res = evaluateRhythmToken("tap", { onsetDelta: E.lastOnset - tk.hitTime });
          if (res.ok) {
            tk.done = true;
            tk.grade = res.grade;
            E.lastOnset = -9; // consume onset
            E.hits++;
            const noteM = P.profile.mid + tk.semi;
            playTone(noteM, 0.22, 0.56);
            recordRunNote(E.elapsed, noteM, 0.22, false);
            buzz("light");
            showPop(E, res.grade === "perfect" ? "🥁 完美拍點！" : "👍 接到了！");
            setJudgeMood("pleased", 0.8);
          }
        } else if (E.elapsed > tk.hitTime + 0.30) {
          tk.done = true;
          tk.grade = "miss";
        }
      } else if (tk.kind === "hold") {
        const endT = tk.hitTime + (tk.dur || 0.65);
        if (E.elapsed >= tk.hitTime - 0.18 && E.elapsed <= endT + 0.18 && E.voiced) {
          tk.held += dt;
        }
        if (!tk.done && tk.held >= 0.38 && E.elapsed >= tk.hitTime + 0.32) {
          tk.done = true;
          tk.grade = "perfect";
          E.hits++;
          const noteM = P.profile.mid + tk.semi;
          playWarmChord(noteM, [0, 4, 7], 0.38);
          recordRunNote(E.elapsed, noteM, 0.55, true);
          buzz("success");
          showPop(E, "✨ 長拍飽滿合奏！");
          setJudgeMood("applause", 1.2);
        } else if (E.elapsed > endT + 0.22) {
          tk.done = true;
          tk.grade = "miss";
        }
      } else if (tk.kind === "rest") {
        if (Math.abs(E.elapsed - tk.hitTime) <= 0.18 && E.voiced) {
          tk.done = true;
          tk.grade = "noisy";
          showPop(E, "🤫 這拍要停頓休止喔！");
        } else if (E.elapsed > tk.hitTime + 0.20) {
          tk.done = true;
          tk.grade = "clean_rest";
          E.hits++;
          showPop(E, "🤫 漂亮休止切分！");
        }
      }
    }
  }

  if (E.elapsed >= E.duration) {
    E.running = false;
    E.done = true;
    E.simMode = false;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.44);
    buzz("success");
    setJudgeMood("score10", 4.0);
    E.banner = `🎉 對唱完成（接中 ${E.hits}/${E.total} 拍）！快點下方「😂 播我的真實原聲」聽自己剛剛配的聲音！`;
    renderBody();
    finishRunRecording(E.elapsed, "");
  }
  drawEchoSvg();
}

/* ---------- Mode 3: Siren Wind Glider (Upgraded with 0.45s Smooth Glide Momentum!) ---------- */

function buildGlideRamps(courseIdx) {
  if (courseIdx === 0) {
    return [
      { id: 1, kind: "ramp", dir: "up",   t: 0.7, dur: 2.2, y0: 158, y1: 54,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 2, kind: "ramp", dir: "down", t: 4.5, dur: 2.2, y0: 54,  y1: 158, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "ramp", dir: "up",   t: 8.3, dur: 2.3, y0: 160, y1: 48,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 4, kind: "ramp", dir: "down", t: 12.2, dur: 2.2, y0: 50, y1: 156, pearls: [false, false, false, false, false], bellLit: false },
    ];
  }
  if (courseIdx === 1) {
    return [
      { id: 1, kind: "canyon", dir: "up", t: 0.8, dur: 2.1, gapDur: 1.5, y0: 162, y1: 58, pearls: [false, false, false, false, false], bellLit: false, launched: false },
      { id: 2, kind: "ramp",   dir: "down", t: 5.8, dur: 2.0, y0: 56, y1: 158, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "canyon", dir: "up", t: 9.4, dur: 2.2, gapDur: 1.6, y0: 164, y1: 50, pearls: [false, false, false, false, false], bellLit: false, launched: false },
    ];
  }
  return [
    { id: 1, kind: "wave", t: 0.8, dur: 3.4, yBase: 154, yPeak: 48, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 2, kind: "wave", t: 6.2, dur: 3.4, yBase: 156, yPeak: 44, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 3, kind: "canyon", dir: "up", t: 11.6, dur: 2.1, gapDur: 1.5, y0: 162, y1: 50, pearls: [false, false, false, false, false], bellLit: false, launched: false },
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
  P.glide = {
    running: active,
    done: false,
    elapsed: 0,
    duration: 16.6,
    catY: 168,
    smoothMidi: null,
    momentum: 0,     // 0.45s smooth aerodynamic hang-time cushion!
    capeOpen: 0,
    boost: 0,
    soarUntil: 0,
    rollAngle: 0,
    pearlsLit: 0,
    bellsRung: 0,
    flatWarn: "",
    warnUntil: 0,
    history: [],
    simMode: null,
    ramps: buildGlideRamps(P.glideCourse),
    banner: active ? cr.desc : `點「▶ 開始滑翔」或下方對照按鈕體驗：${cr.desc}`,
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
      if (G.simMode === "flat") return base + 3.5;
      const uu = Math.max(0, Math.min(1, u));
      if (rm.kind === "wave") return base - 2.5 + Math.sin(Math.PI * uu) * 9.5;
      return rm.dir === "up" ? (base - 2.5 + uu * 9.5) : (base + 7.0 - uu * 9.5);
    }
  }
  return null;
}

function stepGlideMode(dt, rawVoice) {
  const G = P.glide;
  const nowSec = P.clock;

  let voice = rawVoice;
  if (G.running && G.simMode) {
    const sm = simulatedGlidePitch(G);
    voice = sm != null ? { midi: sm, conf: 0.99, rms: 0.08, source: "sim" } : null;
  }

  if (voice) {
    /* Smooth pitch with low-pass filter so human vibrato/jitter never breaks slope detection */
    G.smoothMidi = G.smoothMidi == null ? voice.midi : G.smoothMidi + (voice.midi - G.smoothMidi) * Math.min(1, dt * 16);
    G.history.push({ t: nowSec, midi: G.smoothMidi });
  } else {
    G.smoothMidi = null;
    G.history.length = 0;
  }
  while (G.history.length && nowSec - G.history[0].t > 0.26) G.history.shift();

  G.momentum = Math.max(0, G.momentum - dt);
  const lift = sirenLiftTarget(G.smoothMidi, P.profile.mid);
  const soaring = nowSec < G.soarUntil;

  if (soaring) {
    G.catY += (46 - G.catY) * Math.min(1, dt * 7);
    G.capeOpen += (1 - G.capeOpen) * Math.min(1, dt * 12);
  } else {
    G.catY += (lift.y - G.catY) * Math.min(1, dt * (lift.voiced ? 10 : 4.0));
  }

  if (G.rollAngle > 0) G.rollAngle = Math.max(0, G.rollAngle - dt * 720);

  if (!G.running || G.done) {
    if (!soaring) G.capeOpen *= 0.85;
    drawGlideSvg();
    return;
  }

  G.elapsed += dt;
  const speed = 104, catX = 76;
  let activelyGliding = false;

  for (const rm of G.ramps) {
    const x0 = 340 - (G.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    const u = (catX - x0) / Math.max(1, wPx);

    if (u >= 0 && u <= 1) {
      const expDir = rampExpectedDirAt(rm, u);
      const slopeRes = evaluateGlideSlope(G.history, expDir);
      const ry = rampYAt(rm, u);
      const nearCurve = Math.abs(G.catY - ry) <= 58; // Wider V3 magnet!

      if (slopeRes.gliding && nearCurve) {
        G.momentum = 0.45; // Grant 0.45s buttery smooth glide momentum!
      }
      if ((slopeRes.gliding || (G.momentum > 0 && voice)) && nearCurve) {
        activelyGliding = true;
        G.catY += (ry - G.catY) * Math.min(1, dt * 15);
        G.boost = Math.min(1, G.boost + dt / (rm.dur * 0.56));

        const pIdx = Math.min(rm.pearls.length - 1, Math.floor(u * rm.pearls.length));
        if (!rm.pearls[pIdx]) {
          rm.pearls[pIdx] = true;
          G.pearlsLit++;
          const noteM = P.profile.mid + (expDir === "up" ? pIdx * 2 : (8 - pIdx * 2));
          playTone(noteM, 0.24, 0.52);
          recordRunNote(G.elapsed, noteM, 0.24, false);
          buzz("light");
          setJudgeMood("ear-flick", 0.9);
        }
      } else if (voice && slopeRes.reason === "flat" && G.momentum <= 0) {
        G.flatWarn = expDir === "up" ? "↗ 平唱吃不到風喔！連續往上滑音 woo~↗" : "↘ 連續往下嘆氣滑音 ah~↘";
        G.warnUntil = nowSec + 0.85;
      }
    }

    if (rm.kind === "canyon") {
      if (u > 0.96 && u < 1.15 && !rm.launched) {
        rm.launched = true;
        if (G.boost >= 0.50) {
          G.soarUntil = nowSec + rm.gapDur;
          G.flatWarn = "🦅 御風披風全開！飛越斷崖！";
          G.warnUntil = nowSec + 1.3;
          playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.40);
          recordRunNote(G.elapsed, P.profile.mid, 0.65, true);
          buzz("success");
        } else {
          G.flatWarn = "☁️ 風力未滿落入雲床（連續滑音就能飛越！）";
          G.warnUntil = nowSec + 1.4;
        }
        G.boost = 0;
      }
      const bellX = x0 + wPx + rm.gapDur * speed * 0.72;
      if (!rm.bellLit && Math.hypot(bellX - catX, 60 - G.catY) <= 34) {
        rm.bellLit = true;
        G.bellsRung++;
        chime([784, 988, 1175, 1568]);
        buzz("success");
        setJudgeMood("applause", 1.6);
      }
    } else {
      const bellX = x0 + wPx;
      const litEnough = rm.pearls.filter(Boolean).length >= Math.ceil(rm.pearls.length * 0.6);
      if (!rm.bellLit && litEnough && Math.abs(bellX - catX) <= 24) {
        rm.bellLit = true;
        G.bellsRung++;
        chime([659, 784, 1046, 1318]);
        buzz("success");
        setJudgeMood("applause", 1.4);
        if (rm.kind === "wave" && !rm.rolled) {
          rm.rolled = true;
          G.rollAngle = 360;
          G.flatWarn = "🌀 波浪滑音達成！空中 360° 翻滾！";
          G.warnUntil = nowSec + 1.3;
        }
        G.boost = 0;
      }
    }
  }

  if (!soaring) {
    G.capeOpen += ((activelyGliding ? 1 : 0) - G.capeOpen) * Math.min(1, dt * 11);
  }
  recordRunFrame(G.elapsed, { catY: G.catY, capeOpen: G.capeOpen, rollAngle: G.rollAngle, voiced: !!voice });

  if (G.elapsed >= G.duration) {
    G.running = false;
    G.done = true;
    G.simMode = null;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    playWarmChord(P.profile.mid, [0, 4, 7, 12], 0.44);
    buzz("success");
    setJudgeMood("score10", 4.0);
    G.banner = `🎉 滑翔抵達（鈴珠 ${G.pearlsLit} · 金鐘 ${G.bellsRung}）！點下方「😂 播我的真實原聲」重播你的滑音回放！`;
    renderBody();
    finishRunRecording(G.elapsed, "");
  }
  drawGlideSvg();
}

/* ---------- SVG Renderers for All 3 Modes ---------- */

function drawLoomSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#hp-loom-svg", P?.root);
  if (!el || !P) return;
  const L = P.loom;
  const catX = 64, nowSec = P.clock, speed = 132;
  const inFever = nowSec < L.feverUntil;
  const startX = P.loomStage === 2 ? 304 : 344;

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

  const bossSvg = P.loomStage === 2 && !isReplaying
    ? `<g transform="translate(324 ${L.bossY.toFixed(1)})">
        <circle r="19" fill="#fde6a6" stroke="#262122" stroke-width="2"/>
        <image href="${friendImgHref("harbourmarket")}" x="-18" y="-20" width="36" height="38" preserveAspectRatio="xMidYMax meet"/>
      </g>`
    : "";

  const recipeDots = [0, 1, 2].map((i) =>
    `<circle cx="${24 + i * 16}" cy="17" r="5.5" fill="${L.recipe[i] ? LANE_COLORS[i] : "#efe3ca"}" stroke="#262122" stroke-width="1.6"/>`
  ).join("");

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
    <text x="72" y="21" font-size="9.5" font-weight="800" fill="#6b5847">${P.loomStage === 0 ? "🌟 暗號曲" : inFever ? "⚡ FEVER!" : "三色配方"}</text>
    ${strings}
    ${tailD ? `<path d="${tailD}" fill="none" stroke="${inFever ? "#f4b93c" : LANE_COLORS[L.lane]}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
    ${objs}
    ${bossSvg}
    <g transform="translate(${catX} ${L.catY.toFixed(1)})">
      ${L.voiced ? `<circle r="21" fill="${LANE_COLORS[L.lane]}" opacity="0.24"/>` : `<text x="26" y="-11" text-anchor="start" font-size="9.5" font-weight="800" fill="#2b6b94">🤫換氣</text>`}
      ${CAT_SOUL_SVG}
    </g>
    ${replayBadge}
    <rect x="18" y="195" width="316" height="5.5" rx="2.8" fill="#eadcc2"/>
    <rect x="18" y="195" width="${(3.16 * pct).toFixed(1)}" height="5.5" rx="2.8" fill="#bf452d"/>
    <text x="334" y="21" text-anchor="end" font-size="11.5" font-weight="800" fill="#262122">🧶 ${L.score}</text>`;
}

function drawEchoSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#hp-echo-svg", P?.root);
  if (!el || !P) return;
  const E = P.echo;
  const hitX = 76, yMid = 112, speed = 112;
  const m = currentMeta();

  let tokensSvg = "";
  if (!isReplaying) {
    for (const ph of E.phrases) {
      for (const tk of ph.tokens) {
        const x = hitX + (tk.hitTime - E.elapsed) * speed;
        if (x < -90 || x > 350) continue;
        if (tk.kind === "tap") {
          const col = tk.grade === "perfect" || tk.grade === "good" ? "#6fc17c" : tk.grade === "miss" ? "#d98273" : "#eab034";
          tokensSvg += `<g transform="translate(${x.toFixed(1)} ${yMid})">
            <circle r="15" fill="${col}" stroke="#262122" stroke-width="2.2"/>
            <text y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#262122">短</text>
          </g>`;
        } else if (tk.kind === "hold") {
          const w = (tk.dur || 0.65) * speed;
          const prog = Math.min(1, tk.held / 0.42);
          tokensSvg += `<g transform="translate(${x.toFixed(1)} ${yMid})">
            <rect x="0" y="-14" width="${w.toFixed(1)}" height="28" rx="14" fill="#f3e6cb" stroke="#262122" stroke-width="2.2"/>
            <rect x="0" y="-14" width="${(w * prog).toFixed(1)}" height="28" rx="14" fill="#e05a47"/>
            <text x="${(w / 2).toFixed(1)}" y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#262122">長哼━━</text>
          </g>`;
        } else if (tk.kind === "rest") {
          tokensSvg += `<g transform="translate(${x.toFixed(1)} ${yMid})">
            <circle r="14" fill="#d9eef9" stroke="#2b6b94" stroke-width="2" stroke-dasharray="3 3"/>
            <text y="4" text-anchor="middle" font-size="12">🤫</text>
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

  const badge = isReplaying
    ? `<g transform="translate(176 22)"><rect x="-82" y="-11" width="164" height="22" rx="11" fill="#bf452d"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fffdf6">🎙️ 原聲節奏回放中…</text></g>`
    : `<text x="18" y="24" font-size="10.5" font-weight="900" fill="#8c311f">${esc(E.phaseLabel)}</text>`;

  const pop = !isReplaying && P.clock < E.popUntil && E.popText
    ? `<g transform="translate(176 54)"><rect x="-78" y="-11" width="156" height="21" rx="10.5" fill="#262122"/><text y="3" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffd97d">${esc(E.popText)}</text></g>`
    : "";

  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="#fcf5e3" stroke="#262122" stroke-width="2.6"/>
    ${badge}
    <text x="334" y="24" text-anchor="end" font-size="11.5" font-weight="800" fill="#262122">🥁 ${E.hits}/${E.total}</text>
    <!-- Central Knitting Drum Rail -->
    <line x1="20" y1="${yMid}" x2="300" y2="${yMid}" stroke="#cbb792" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${hitX}" cy="${yMid}" r="26" fill="${E.voiced ? "#ffe082" : "#f3ead6"}" stroke="#8c311f" stroke-width="2.5" stroke-dasharray="5 4"/>
    ${tokensSvg}
    <!-- Player Cat Drumhead -->
    <g transform="translate(${hitX} ${yMid}) scale(${ringScale})">
      ${CAT_SOUL_SVG}
    </g>
    <!-- Animal Caller on Right -->
    <g transform="translate(314 ${yMid}) scale(${bossScale})">
      <circle r="23" fill="${E.bossPulse > 0.1 ? "#ffe066" : "#fffdf6"}" stroke="#262122" stroke-width="2.2"/>
      <image href="${friendImgHref(m.place)}" x="-20" y="-21" width="40" height="42" preserveAspectRatio="xMidYMax meet"/>
    </g>
    ${pop}
    <text x="176" y="178" text-anchor="middle" font-size="10" font-weight="800" fill="#6b5847">💡 完全不看音高！發出任何聲音（哼音、喵喵叫、拍手）都能對拍</text>
    <rect x="18" y="193" width="316" height="5.5" rx="2.8" fill="#eadcc2"/>
    <rect x="18" y="193" width="${(3.16 * pct).toFixed(1)}" height="5.5" rx="2.8" fill="#2f7a3f"/>`;
}

function drawGlideSvg(isReplaying = false, repT = 0, repDur = 1) {
  const el = $("#hp-sky-svg", P?.root);
  if (!el || !P) return;
  const G = P.glide;
  const catX = 76, speed = 104, nowSec = P.clock;

  let scenery = "";
  if (!isReplaying) {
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

      scenery += `<path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="14" stroke-linecap="round" opacity="0.32"/>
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
        <path d="M-6 2 L${(-34 - G.capeOpen * 14).toFixed(1)} ${(-10 - G.capeOpen * 6).toFixed(1)} L${(-28 - G.capeOpen * 12).toFixed(1)} ${(12 + G.capeOpen * 5).toFixed(1)} Z" fill="#d94e34" stroke="#262122" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-38" y1="-12" x2="-62" y2="-14" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="-34" y1="8" x2="-58" y2="12" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/>
      </g>`
    : "";

  const boostPct = Math.round(G.boost * 100);
  const warn = isReplaying
    ? `<g transform="translate(176 24)"><rect x="-84" y="-11" width="168" height="22" rx="11" fill="#bf452d"/><text y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fffdf6">🎙️ 原聲滑翔回放中…</text></g>`
    : (nowSec < G.warnUntil && G.flatWarn
        ? `<g transform="translate(176 24)"><rect x="-126" y="-12" width="252" height="22" rx="11" fill="rgba(255,248,220,0.95)" stroke="#262122" stroke-width="1.6"/><text y="3" text-anchor="middle" font-size="10.2" font-weight="800" fill="#8c311f">${esc(G.flatWarn)}</text></g>`
        : "");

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
    <g transform="translate(${catX} ${G.catY.toFixed(1)}) rotate(${(-G.rollAngle).toFixed(0)})">
      ${cape}
      ${CAT_SOUL_SVG}
    </g>
    <g transform="translate(16 14)">
      <rect width="88" height="10" rx="5" fill="rgba(255,255,255,0.2)" stroke="#fffdf6" stroke-width="1.2"/>
      <rect width="${(0.88 * boostPct).toFixed(1)}" height="10" rx="5" fill="#6ec6b8"/>
      <text x="94" y="9" font-size="9.5" font-weight="800" fill="#ffe699">風力 ${boostPct}%</text>
    </g>
    ${warn}
    <rect x="18" y="197" width="316" height="4.5" rx="2.2" fill="rgba(255,255,255,.22)"/>
    <rect x="18" y="197" width="${(3.16 * pct).toFixed(1)}" height="4.5" rx="2.2" fill="#ffe066"/>
    <text x="334" y="22" text-anchor="end" font-size="11" font-weight="800" fill="#fffdf6">✨ ${G.pearlsLit} · 🔔 ${G.bellsRung}</text>`;
}

/* ---------- 3-Tone Personal Calibration & Noise Gate Helper ---------- */

function stepCalibrationCapture(voice) {
  if (!P?.calStep || !voice || voice.source !== "mic") return;
  P.calSamples.push(voice.midi);
  if (P.calSamples.length >= 16) {
    const sorted = [...P.calSamples].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)];
    P.calSamples.length = 0;
    if (P.calStep === "low") {
      P.profile.low = Math.round(med * 2) / 2;
      P.calStep = "mid";
      chime([523]);
    } else if (P.calStep === "mid") {
      P.profile.mid = Math.max(P.profile.low + 1.8, Math.round(med * 2) / 2);
      P.calStep = "high";
      chime([659]);
    } else if (P.calStep === "high") {
      P.profile.high = Math.max(P.profile.mid + 1.8, Math.round(med * 2) / 2);
      P.calStep = null;
      P.calibrated = true;
      chime([523, 659, 784]);
      buzz("success");
    }
    renderCalDrawer();
    if (P.mode === "loom") drawLoomSvg();
  }
}

/* ---------- Input Reading (Strict Noise Gate for Pitch, Energy Gate for Rhythm Echo) ---------- */

function readActivePitch() {
  if (!P) return null;
  if (P.touchSilenced) return null;
  if (P.touchMidi != null) return { midi: P.touchMidi, conf: 0.99, rms: 0.08, source: "touch" };
  if (!P.micOn) return null;
  const f = readMic();
  if (!f) return null;
  /* For Rhythm Echo mode, accept any clear vocal sound energy above noiseFloor even if unpitched (e.g. silly words / claps)! */
  if (P.mode === "echo" && !P.calStep) {
    if ((f.rms ?? 0) >= P.noiseFloor * 1.15 && ((f.conf ?? 0) >= 0.32 || (f.rms ?? 0) >= P.noiseFloor * 2.2)) {
      if (f.midi != null && heardItself(f.midi)) return null;
      return { midi: f.midi || P.profile.mid, conf: f.conf ?? 0.6, rms: f.rms, source: "mic" };
    }
    return null;
  }
  if (!isCleanHumanVoice(f, P.noiseFloor)) return null;
  if (heardItself(f.midi)) return null;
  return { midi: f.midi, conf: f.conf, rms: f.rms, source: "mic" };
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
    bEl.textContent = P.mode === "loom" ? P.loom.banner : P.mode === "echo" ? P.echo.banner : P.glide.banner;
  }
}

function renderReplayBar() {
  const wrap = $("#hp-replay-slot", P?.root);
  if (!wrap || !P) return;
  const run = P.lastRun;
  const stageDone = (P.mode === "loom" && P.loom?.done) || (P.mode === "echo" && P.echo?.done) || (P.mode === "glide" && P.glide?.done);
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

function renderCalDrawer() {
  const slot = $("#hp-cal-slot", P?.root);
  if (!slot || !P) return;
  if (!P.calOpen) {
    slot.innerHTML = "";
    return;
  }
  const stepPrompt = P.calStep === "low"
    ? "🎤 請舒服哼一聲你的「低音」…"
    : P.calStep === "mid"
      ? "🎤 很好！接著哼一聲舒服的「中音」…"
      : P.calStep === "high"
        ? "🎤 最後哼一聲輕鬆的「高音」…"
        : `低 ${noteName(Math.round(P.profile.low))} · 中 ${noteName(Math.round(P.profile.mid))} · 高 ${noteName(Math.round(P.profile.high))}（抗噪門檻 ${P.noiseHigh ? "強" : "標準"}）`;

  slot.innerHTML = `
    <div class="hp-cal-card">
      <div class="hp-cal-row">
        <b>🎛️ 三音區間＆降噪：</b><span>${esc(stepPrompt)}</span>
      </div>
      <div class="hp-actions">
        <button class="btn small primary" data-act="cal-3step">${P.calStep ? "⏹ 取消定音" : "🎤 哼低→中→高 3秒定音"}</button>
        <button class="btn small" data-act="cal-dn">音域 -1</button>
        <button class="btn small" data-act="cal-up">音域 +1</button>
        <button class="btn small" data-act="cal-noise">${P.noiseHigh ? "🛡 強降噪(開)" : "🛡 強降噪(關)"}</button>
      </div>
    </div>`;

  $("[data-act=cal-3step]", slot).onclick = () => {
    if (!P.micOn) toggleMic();
    P.calSamples = [];
    P.calStep = P.calStep ? null : "low";
    renderCalDrawer();
  };
  $("[data-act=cal-dn]", slot).onclick = () => {
    P.profile = { low: P.profile.low - 1, mid: P.profile.mid - 1, high: P.profile.high - 1 };
    P.calibrated = true;
    renderCalDrawer();
    if (P.mode === "loom") drawLoomSvg();
  };
  $("[data-act=cal-up]", slot).onclick = () => {
    P.profile = { low: P.profile.low + 1, mid: P.profile.mid + 1, high: P.profile.high + 1 };
    P.calibrated = true;
    renderCalDrawer();
    if (P.mode === "loom") drawLoomSvg();
  };
  $("[data-act=cal-noise]", slot).onclick = () => {
    P.noiseHigh = !P.noiseHigh;
    P.noiseFloor = P.noiseHigh ? 0.018 : 0.0085;
    renderCalDrawer();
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

  const voice = readActivePitch();
  if (P.calStep) stepCalibrationCapture(voice);

  const meterEl = $("#hp-mic-readout", P.root);
  if (meterEl) {
    meterEl.textContent = voice
      ? `🎵 ${noteName(Math.round(voice.midi))}`
      : P.micOn ? "🎤 聆聽中" : "🎤 開麥";
  }

  if (P.mode === "loom") stepLoomMode(dt, voice);
  else if (P.mode === "echo") stepEchoMode(dt, voice);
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

  if (P.mode === "loom") {
    subChips = `<div class="hp-songs">${LOOM_STAGES.map((s, i) => `<button class="hp-chip${i === P.loomStage ? " on" : ""}" data-lstage="${i}">${esc(s.name)}</button>`).join("")}</div>`;
    boxHtml = `<svg class="hp-box-svg" id="hp-loom-svg" viewBox="0 0 352 210" aria-label="3-String Yarn Loom V3"></svg>`;
    controls = `
      ${P.loom.done ? "" : `<div class="hp-lane-btns four">
        <button class="btn small" data-lane-btn="0">⬆ 高弦</button>
        <button class="btn small" data-lane-btn="1">● 中弦</button>
        <button class="btn small" data-lane-btn="2">⬇ 低弦</button>
        <button class="btn small" data-act="silence-breath">🤫 換氣</button>
      </div>`}
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-loom">${P.loom.running || P.loom.done ? "↻ 重玩本關" : "▶ 開始關卡"}</button>
        ${P.loomStage === 0 ? `<button class="btn small" data-act="sim-twinkle">🌟 示範唱〈小星星〉過關</button>` : ""}
      </div>`;
  } else if (P.mode === "echo") {
    subChips = `<div class="hp-songs">${ECHO_STAGES.map((s, i) => `<button class="hp-chip${i === P.echoStage ? " on" : ""}" data-estage="${i}">${esc(s.name)}</button>`).join("")}</div>`;
    boxHtml = `<svg class="hp-box-svg" id="hp-echo-svg" viewBox="0 0 352 210" aria-label="Animal Rhythm Echo V3"></svg>`;
    controls = `
      ${P.echo.done ? "" : `<div class="hp-pad" id="hp-drum-btn" role="button" aria-label="Touch Rhythm Drum">
        <span>🥁 免開麥也能測：按住出聲（點一下＝短拍 · 按住不放＝長拍━━）</span>
      </div>`}
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-echo">${(P.echo.running && !P.echo.simMode) || P.echo.done ? "↻ 重新對唱" : "▶ 開始節拍對唱"}</button>
        <button class="btn small" data-act="sim-echo">✨ 示範節奏接招</button>
      </div>`;
  } else {
    subChips = `<div class="hp-songs">${GLIDE_COURSES.map((c, i) => `<button class="hp-chip${i === P.glideCourse ? " on" : ""}" data-gcourse="${i}">${esc(c.name)}</button>`).join("")}</div>`;
    boxHtml = `<svg class="hp-box-svg" id="hp-sky-svg" viewBox="0 0 352 210" aria-label="Siren Wind Glider V3"></svg>`;
    controls = `
      ${P.glide.done ? "" : `<div class="hp-pad" id="hp-touch-pad" role="slider" aria-label="Touch Pitch Glide Pad">
        <span>👆 觸控滑音板：按住往右滑＝上滑音 ↗ · 往左滑＝下滑音 ↘</span>
      </div>`}
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-glide">${(P.glide.running && !P.glide.simMode) || P.glide.done ? "↻ 重新滑翔" : "▶ 開始滑翔"}</button>
        <button class="btn small" data-act="sim-slide">✨ 示範連續滑音</button>
        <button class="btn small" data-act="sim-flat">😐 對照:只唱平音</button>
      </div>`;
  }

  P.root.innerHTML = `
    <div class="hp-wrap">
      <header class="hp-top">
        <button class="btn small" data-act="exit">← 返回</button>
        <b class="hp-title">V3 鐵三角＋原聲回放</b>
        <div class="hp-top-r">
          <button class="hp-cal-btn${P.calOpen ? " on" : ""}" data-act="toggle-cal">🎛️ 定音</button>
          <button class="hp-mic${P.micOn ? " on" : ""}" id="hp-mic-btn"><span id="hp-mic-readout">${P.micOn ? "🎤 聆聽中" : "🎤 開麥"}</span></button>
        </div>
      </header>

      <nav class="hp-tabs" role="tablist">
        <button class="hp-tab${P.mode === "loom" ? " on" : ""}" data-mode="loom">🧶 1.三線織布</button>
        <button class="hp-tab${P.mode === "echo" ? " on" : ""}" data-mode="echo">🥁 2.節拍呼應</button>
        <button class="hp-tab${P.mode === "glide" ? " on" : ""}" data-mode="glide">🪂 3.滑音御風</button>
      </nav>

      ${subChips}
      <div id="hp-cal-slot"></div>

      <section class="hp-stage">
        <div class="hp-judge" id="hp-judge">${judgeCardSvg(m.place, m.time, P.face, P.stitches)}</div>
        <div class="hp-friend-card">
          <svg viewBox="0 0 90 90" class="hp-friend-svg"><image id="hp-friend-img" href="${friendImgHref(m.place)}" x="6" y="6" width="78" height="78" preserveAspectRatio="xMidYMax meet"/></svg>
          <small id="hp-friend-name">${esc(m.friend)}</small>
        </div>
      </section>

      <p class="hp-banner" id="hp-banner">${esc(P.mode === "loom" ? P.loom.banner : P.mode === "echo" ? P.echo.banner : P.glide.banner)}</p>

      <div class="hp-box-wrap" id="hp-box-wrap">${boxHtml}</div>
      <div id="hp-replay-slot"></div>

      <div class="hp-controls">${controls}</div>
    </div>`;

  renderCalDrawer();
  renderReplayBar();
  if (P.mode === "loom") drawLoomSvg();
  else if (P.mode === "echo") drawEchoSvg();
  else drawGlideSvg();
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
  $("[data-act=toggle-cal]", r).onclick = () => {
    P.calOpen = !P.calOpen;
    P.calStep = null;
    renderBody();
  };

  $$("[data-mode]", r).forEach((b) => (b.onclick = () => {
    stopTimers();
    stopReplayPlayback();
    P.mode = b.dataset.mode;
    P.touchMidi = null;
    P.touchSilenced = false;
    if (P.mode === "loom") resetLoomState(false);
    else if (P.mode === "echo") resetEchoState(false);
    else resetGlideState(false);
    renderBody();
  }));

  $$("[data-lstage]", r).forEach((b) => (b.onclick = () => {
    stopReplayPlayback();
    P.loomStage = Number(b.dataset.lstage) || 0;
    resetLoomState(false);
    renderBody();
  }));

  $$("[data-estage]", r).forEach((b) => (b.onclick = () => {
    stopReplayPlayback();
    P.echoStage = Number(b.dataset.estage) || 0;
    resetEchoState(false);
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
    P.loom.banner = "🌟 自動示範唱〈小星星〉：一閃一閃亮晶晶(高) → 🤫吸氣 → 滿天都是小星星(中→低)，完美無傷閃過雙線火球！";
    renderBody();
  };

  const startEcho = $("[data-act=start-echo]", r);
  if (startEcho) startEcho.onclick = () => {
    audioContext();
    if (!P.micOn) toggleMic().then(() => { if (P?.echo?.running) startVoiceClip(); });
    resetEchoState(true, false);
    renderBody();
  };

  const simEcho = $("[data-act=sim-echo]", r);
  if (simEcho) simEcho.onclick = () => {
    audioContext();
    resetEchoState(true, true);
    P.echo.banner = "✨ 自動示範：動物先敲節奏，貓咪用「短・短・長━━」精準回敬合奏！";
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
    P.glide.banner = "✨ 自動示範：順著斜坡連續滑音（含 0.45s 順滑慣性），紅毛線披風全開飛越斷崖！";
    renderBody();
  };

  const simFlat = $("[data-act=sim-flat]", r);
  if (simFlat) simFlat.onclick = () => {
    audioContext();
    resetGlideState(true);
    P.glide.simMode = "flat";
    P.glide.banner = "😐 對照示範：只唱固定高音不滑動 → 披風不開、吃不到風鈴珠也飛不過斷崖！";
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

  /* Touch Drum Button for Mode 2 (Rhythm Echo) */
  const drum = $("#hp-drum-btn", r);
  if (drum) {
    const down = (e) => {
      e.preventDefault?.();
      audioContext();
      if (P.echo) P.echo.simMode = false;
      P.touchMidi = P.profile.mid;
      P.touchHoldUntil = 0;
    };
    const up = () => { P.touchMidi = null; };
    drum.addEventListener("pointerdown", (e) => { drum.setPointerCapture?.(e.pointerId); down(e); });
    drum.addEventListener("pointerup", up);
    drum.addEventListener("pointercancel", up);
  }

  /* Continuous touch-glide slider pad for Mode 3 */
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

export function renderHumProto(root, { back = "home", mode = "loom" } = {}) {
  leaveProto();
  P = {
    root,
    back,
    mode: mode === "glide" || mode === "echo" ? mode : "loom",
    loomStage: 0,
    echoStage: 0,
    glideCourse: 0,
    micOn: micReady(),
    profile: { low: 54.2, mid: 57.0, high: 59.8 },
    noiseFloor: 0.0085,
    noiseHigh: false,
    calibrated: false,
    calOpen: false,
    calStep: null,
    calSamples: [],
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
    loom: null,
    echo: null,
    glide: null,
  };
  if (typeof window !== "undefined") window.LC_HUM_STEP = stepHumProto;
  resetLoomState(false);
  resetEchoState(false);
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

/* Playable Prototype Lab V2:
   1. 3-String Yarn Loom (Deep Edition: Tap Spools, Hold Ribbons, Undertale-style Silence Breath Clouds, Dual-Lane Warnings, Boss Toss & Pattern Fever)
   2. Siren Wind Glider (Mandatory Pitch-Sliding Edition: Slope-velocity dPitch/dt engine where ONLY continuous vocal sliding opens the glider cape, charges wind-ramps, and launches across cloud canyons — flat static notes won't catch the wind!)
   Isolated in its own sandbox screen ("hum-proto"); leaves normal gameplay and save data 100% untouched. */
import { app, show, esc, $, $$ } from "./app.js";
import { openMic, closeMic, readMic, micReady } from "../audio/mic.js";
import { audioContext, now, demoNote, pianoChord, preparePiano, chime, heardItself } from "../audio/synth.js";
import { noteName } from "../audio/pitch.js";
import { buzz } from "./haptic.js";
import { judgeBustSvg } from "../art/index.js";
import { catHead, COATS } from "../art/print/cat.js";
import { inked } from "../art/print/light.js";
import { PICTURES } from "../art/pictures.js";

/* ---------- Pure testable V2 voice-game mechanics ---------- */

/* Undertale Muffet-style 3-string magnet mapper:
   Snaps rough human pitch around `centerMidi` cleanly onto lane 0 (High), 1 (Mid), or 2 (Low) with hysteresis. */
export function snapThreeLane(midi, centerMidi = 57, currentLane = 1) {
  if (!Number.isFinite(midi) || !Number.isFinite(centerMidi)) return currentLane;
  const diff = midi - centerMidi;
  const upThr = currentLane === 0 ? 1.15 : 1.65;
  const dnThr = currentLane === 2 ? -1.15 : -1.65;
  if (diff >= upThr) return 0;
  if (diff <= dnThr) return 2;
  return 1;
}

/* Mandatory Pitch-Slide Slope Evaluator (distinguishes Mode B from Mode A!):
   Examines a rolling ~0.22s window of voiced samples `[{ t, midi }]`.
   - `dir === "up"`: requires active upward sliding velocity (`slope >= 1.75` semitones/sec).
   - `dir === "down"`: requires active downward sliding velocity (`slope <= -1.75` semitones/sec).
   Holding a flat static pitch (`|slope| < 1.75`) returns `gliding: false, reason: "flat"` so static notes cannot cheat a glide ramp! */
export function evaluateGlideSlope(history, expectedDir = "up") {
  if (!Array.isArray(history) || history.length < 2) {
    return { gliding: false, slope: 0, reason: "silent" };
  }
  const first = history[0], last = history[history.length - 1];
  const dt = last.t - first.t;
  if (dt < 0.04) return { gliding: false, slope: 0, reason: "short" };
  const slope = (last.midi - first.midi) / dt;
  if (expectedDir === "up") {
    return slope >= 1.75
      ? { gliding: true, slope, reason: "ok" }
      : { gliding: false, slope, reason: Math.abs(slope) < 1.25 ? "flat" : "wrong_dir" };
  }
  if (expectedDir === "down") {
    return slope <= -1.75
      ? { gliding: true, slope, reason: "ok" }
      : { gliding: false, slope, reason: Math.abs(slope) < 1.25 ? "flat" : "wrong_dir" };
  }
  return { gliding: Math.abs(slope) >= 1.75, slope, reason: "ok" };
}

/* Maps voiced pitch to continuous sky altitude in the 352 x 210 Sky Box */
export function sirenLiftTarget(midi, centerMidi = 57) {
  if (!Number.isFinite(midi)) return { voiced: false, y: 178 };
  const norm = Math.max(-4.0, Math.min(7.5, midi - centerMidi));
  const frac = (norm + 4.0) / 11.5;
  return { voiced: true, y: Math.round(174 - frac * 138) };
}

export const LOOM_STAGES = [
  {
    id: "ribbons",
    name: "1-1 初階織帶",
    place: "onsen",
    time: "golden",
    friend: "溫泉小雪猴",
    desc: "金線軸 ＋ 長條鎖線織帶（踩上色帶持續出聲哼住，拉出滿格火花！）",
  },
  {
    id: "clouds",
    name: "1-2 吸氣穿雲",
    place: "rainyeaves",
    time: "morning",
    friend: "撐傘小雨蛙",
    desc: "加入「🤫 閉嘴吸氣雲（安靜才能穿過！）」與「⚠️ 雙線封鎖唯一缺口」！",
  },
  {
    id: "boss",
    name: "1-3 柴犬拋接戰",
    place: "harbourmarket",
    time: "night",
    friend: "章魚燒柴犬",
    desc: "柴犬老闆在右側上下移動即時拋章魚燒＆雙線火球！集滿三色線觸發黃金 Fever！",
  },
];

export const GLIDE_COURSES = [
  {
    id: "hills",
    name: "2-1 乘風上下坡",
    place: "teaterrace",
    time: "morning",
    friend: "品茶小狸貓",
    desc: "必滑斜坡！順著箭頭做連續上滑音 woo~↗ 或嘆氣下滑 ah~↘ 張開披風點亮風鈴珠（平唱無效！）",
  },
  {
    id: "canyon",
    name: "2-2 飛越雲海斷崖",
    place: "kitevalley",
    time: "golden",
    friend: "雲端小飛鼠",
    desc: "在起跳坡用連續上滑音集滿風力條（Boost），像滑雪跳台一樣飛越斷崖撞響對岸大金鐘！",
  },
  {
    id: "coaster",
    name: "2-3 波浪雲霄飛車",
    place: "shrine",
    time: "golden",
    friend: "守社小白狐",
    desc: "連續 S 型山丘氣流（一口氣 woo~↗↘ 上滑接下滑），滑完觸發空中 360° 翻滾特技！",
  },
];

/* ---------- Live Prototype State & Audio Helpers ---------- */

const CAT_SOUL_SVG = inked(catHead(0, 0, 0.76, "normal", 1, COATS.ginger, "point"));
const LOOM_Y = [50, 106, 162];
const PENTA = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2];
const LANE_COLORS = ["#e05a47", "#eab034", "#4b83b8"]; // High=Red, Mid=Gold, Low=Blue recipe colors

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
  if (P.micOn) closeMic();
  P = null;
}

function playTone(midi, dur = 0.28, vol = 0.56, delay = 0) {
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
  return P.mode === "loom"
    ? (LOOM_STAGES[P.loomStage] || LOOM_STAGES[0])
    : (GLIDE_COURSES[P.glideCourse] || GLIDE_COURSES[0]);
}

function friendImgHref(place) {
  return PICTURES[place]?.animal?.href || PICTURES.onsen?.monkey?.href || "";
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

/* ---------- Mode A: 3-String Yarn Loom Level Builder & Step ---------- */

function buildLoomTimeline(stageIdx) {
  const items = [];
  let id = 1;
  if (stageIdx === 0) {
    /* Stage 1-1: Tap spools + Hold Ribbons + single pinecones */
    const seq = [
      { t: 0.7, kind: "spool", lane: 1 },
      { t: 1.7, kind: "spool", lane: 0 },
      { t: 2.7, kind: "ribbon", lane: 0, len: 1.15 },
      { t: 4.5, kind: "spool", lane: 1 },
      { t: 5.4, kind: "pinecone", lane: 1 },
      { t: 5.5, kind: "spool", lane: 2 },
      { t: 6.6, kind: "ribbon", lane: 2, len: 1.15 },
      { t: 8.5, kind: "spool", lane: 1 },
      { t: 9.4, kind: "spool", lane: 0 },
      { t: 10.3, kind: "pinecone", lane: 0 },
      { t: 10.4, kind: "spool", lane: 1 },
      { t: 11.5, kind: "ribbon", lane: 1, len: 1.25 },
      { t: 13.5, kind: "spool", lane: 2 },
      { t: 14.3, kind: "spool", lane: 1 },
      { t: 15.1, kind: "spool", lane: 0 },
      { t: 16.0, kind: "ribbon", lane: 0, len: 1.1 },
    ];
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 360, semi: PENTA[id % PENTA.length], ...s });
  } else if (stageIdx === 1) {
    /* Stage 1-2: Silence Breath Clouds (must stop singing!) + Dual-lane walls + Hold Ribbons */
    const seq = [
      { t: 0.7, kind: "spool", lane: 1 },
      { t: 1.6, kind: "spool", lane: 0 },
      { t: 2.7, kind: "cloud", lane: 1 }, // Silence Gate #1!
      { t: 4.4, kind: "ribbon", lane: 2, len: 1.1 },
      { t: 6.3, kind: "dual", safeLane: 0 }, // Blocks Mid & Low -> must sing High!
      { t: 6.4, kind: "spool", lane: 0 },
      { t: 7.7, kind: "spool", lane: 1 },
      { t: 8.8, kind: "cloud", lane: 1 }, // Silence Gate #2!
      { t: 10.5, kind: "dual", safeLane: 2 }, // Blocks High & Mid -> must sing Low!
      { t: 10.6, kind: "spool", lane: 2 },
      { t: 11.8, kind: "ribbon", lane: 1, len: 1.15 },
      { t: 13.7, kind: "cloud", lane: 1 }, // Silence Gate #3!
      { t: 15.3, kind: "spool", lane: 2 },
      { t: 16.0, kind: "spool", lane: 1 },
      { t: 16.7, kind: "spool", lane: 0 },
    ];
    for (const s of seq) items.push({ id: id++, hit: false, prog: 0, done: false, x: 360, semi: PENTA[id % PENTA.length], ...s });
  } else {
    /* Stage 1-3: Shiba Boss Toss! Shiba moves up/down on right and throws takoyaki spools, dual fireballs & silence steam */
    const seq = [
      { t: 0.8, kind: "spool", lane: 1, bossLane: 1 },
      { t: 1.7, kind: "spool", lane: 0, bossLane: 0 },
      { t: 2.6, kind: "spool", lane: 2, bossLane: 2 }, // Completes 3-color recipe -> FEVER!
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

function resetLoomState(active = false) {
  if (!P) return;
  const st = LOOM_STAGES[P.loomStage] || LOOM_STAGES[0];
  P.loom = {
    running: active,
    done: false,
    elapsed: 0,
    duration: 18.8,
    lane: 1,
    catY: LOOM_Y[1],
    voiced: false,
    score: 0,
    ribbonsDone: 0,
    cloudsPassed: 0,
    recipe: [false, false, false], // High, Mid, Low collected toward Fever
    feverUntil: 0,
    fevers: 0,
    bossY: LOOM_Y[1],
    popText: "",
    popUntil: 0,
    tailPts: [],
    items: buildLoomTimeline(P.loomStage),
    banner: active ? st.desc : `點「▶ 開始關卡」體驗：${st.desc}`,
  };
}

function showPop(obj, txt, dur = 0.9) {
  obj.popText = txt;
  obj.popUntil = (P ? P.clock : 0) + dur;
}

function stepLoomMode(dt, voice) {
  const L = P.loom;
  L.voiced = !!voice;
  if (voice) {
    if (!P.calibrated && voice.source === "mic") {
      P.centerMidi = Math.round(voice.midi);
      P.calibrated = true;
    }
    const nextLane = snapThreeLane(voice.midi, P.centerMidi, L.lane);
    if (nextLane !== L.lane) {
      L.lane = nextLane;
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
  const speed = 134;
  const catX = 64;
  const nowSec = P.clock;
  const inFever = nowSec < L.feverUntil;

  L.tailPts.unshift({ x: catX - 8, y: L.catY });
  for (const pt of L.tailPts) pt.x -= speed * dt * 0.78;
  while (L.tailPts.length > 28) L.tailPts.pop();

  /* Boss movement preview on Stage 1-3 */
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
      if (Math.abs(it.x - catX) <= 20 && Math.abs(LOOM_Y[it.lane] - L.catY) <= 23) {
        it.hit = true;
        L.score += inFever ? 2 : 1;
        L.recipe[it.lane] = true;
        playTone((P.centerMidi || 57) + it.semi, 0.26, 0.56);
        buzz("light");

        /* Check 3-color Pattern Recipe completion -> Golden Shuttle Fever! */
        if (L.recipe[0] && L.recipe[1] && L.recipe[2]) {
          L.recipe = [false, false, false];
          L.feverUntil = nowSec + 3.4;
          L.fevers++;
          L.score += 3;
          playWarmChord(P.centerMidi || 57, [0, 4, 7, 12], 0.42);
          showPop(L, "⚡ 三色織紋完成！FEVER x2！");
          setJudgeMood("applause", 1.6);
        } else {
          setJudgeMood("pleased", 0.9);
        }
      }
    } else if (it.kind === "ribbon") {
      const wPx = (it.len || 1.1) * speed;
      const onX = catX >= it.x - 10 && catX <= it.x + wPx + 10;
      const onLane = Math.abs(LOOM_Y[it.lane] - L.catY) <= 24;
      if (onX && onLane && L.voiced) {
        const prevProg = it.prog;
        it.prog = Math.min(1, it.prog + dt / (it.len * 0.72));
        if (Math.floor(it.prog * 4) > Math.floor(prevProg * 4)) {
          playTone((P.centerMidi || 57) + [7, 4, 0][it.lane] + Math.floor(it.prog * 4) * 2, 0.16, 0.44);
        }
        if (it.prog >= 1 && !it.done) {
          it.done = true;
          L.ribbonsDone++;
          L.score += 3;
          buzz("success");
          showPop(L, "✨ 長條織帶滿格！+流蘇！");
          setJudgeMood("nod", 1.2);
        }
      }
      if (it.x + wPx < -20) it.hit = true;
    } else if (it.kind === "cloud") {
      /* Silence Gate: passes cleanly ONLY when NOT voicing! */
      if (Math.abs(it.x - catX) <= 18) {
        it.hit = true;
        if (!L.voiced) {
          L.cloudsPassed++;
          L.score += 2;
          chime([659, 784, 1046]);
          buzz("light");
          showPop(L, "🤫 完美換氣穿雲！+2");
          setJudgeMood("slow-blink", 1.2);
        } else {
          playTone((P.centerMidi || 57) - 4, 0.16, 0.35);
          showPop(L, "☁️ 噗！遇到睡覺雲要閉嘴換氣喔！");
          setJudgeMood("oops", 0.8);
        }
      }
    } else if (it.kind === "pinecone") {
      if (Math.abs(it.x - catX) <= 17 && Math.abs(LOOM_Y[it.lane] - L.catY) <= 20) {
        it.hit = true;
        playTone((P.centerMidi || 57) - 5, 0.15, 0.34);
        showPop(L, "🌰 噗！換條弦閃開松果～");
        setJudgeMood("oops", 0.7);
      }
    } else if (it.kind === "dual") {
      if (Math.abs(it.x - catX) <= 17) {
        it.hit = true;
        if (L.lane === it.safeLane) {
          L.score += 2;
          buzz("light");
          showPop(L, "⚡ 漂亮切線閃避！");
          setJudgeMood("ear-flick", 0.9);
        } else {
          playTone((P.centerMidi || 57) - 5, 0.15, 0.34);
          showPop(L, "⚠️ 撞到雙線牆啦，看紅線預警切去安全弦！");
          setJudgeMood("oops", 0.7);
        }
      }
    }
  }

  if (L.elapsed >= L.duration) {
    L.running = false;
    L.done = true;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    playWarmChord(P.centerMidi || 57, [0, 4, 7, 12], 0.45);
    buzz("success");
    setJudgeMood("score10", 4.0);
    L.banner = `🎉 過關！總織分 ${L.score}（長織帶 ${L.ribbonsDone} 條 · 換氣穿雲 ${L.cloudsPassed} 次 · Fever ${L.fevers} 次）`;
    paintHeaderAndBanner();
  }
  drawLoomSvg();
}

/* ---------- Mode B: Mandatory Pitch-Slide Wind Glider Builder & Step ---------- */

function buildGlideRamps(courseIdx) {
  if (courseIdx === 0) {
    /* Course 2-1: Alternating Upward Thermal Ramps & Downward Sigh Slides */
    return [
      { id: 1, kind: "ramp", dir: "up",   t: 0.7, dur: 2.2, y0: 158, y1: 54,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 2, kind: "ramp", dir: "down", t: 4.5, dur: 2.2, y0: 54,  y1: 158, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "ramp", dir: "up",   t: 8.3, dur: 2.3, y0: 160, y1: 48,  pearls: [false, false, false, false, false], bellLit: false },
      { id: 4, kind: "ramp", dir: "down", t: 12.2, dur: 2.2, y0: 50, y1: 156, pearls: [false, false, false, false, false], bellLit: false },
    ];
  }
  if (courseIdx === 1) {
    /* Course 2-2: Canyon Launch! Must slide up the launch ramp to charge boost and soar over the canyon gap to hit the distant bell! */
    return [
      { id: 1, kind: "canyon", dir: "up", t: 0.8, dur: 2.1, gapDur: 1.5, y0: 162, y1: 58, pearls: [false, false, false, false, false], bellLit: false, launched: false },
      { id: 2, kind: "ramp",   dir: "down", t: 5.8, dur: 2.0, y0: 56, y1: 158, pearls: [false, false, false, false, false], bellLit: false },
      { id: 3, kind: "canyon", dir: "up", t: 9.4, dur: 2.2, gapDur: 1.6, y0: 164, y1: 50, pearls: [false, false, false, false, false], bellLit: false, launched: false },
    ];
  }
  /* Course 2-3: S-Wave Rollercoaster (continuous Up -> Down mountain wave in one breath!) */
  return [
    { id: 1, kind: "wave", t: 0.8, dur: 3.4, yBase: 154, yPeak: 48, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 2, kind: "wave", t: 6.2, dur: 3.4, yBase: 156, yPeak: 44, pearls: [false, false, false, false, false, false, false], bellLit: false, rolled: false },
    { id: 3, kind: "canyon", dir: "up", t: 11.6, dur: 2.1, gapDur: 1.5, y0: 162, y1: 50, pearls: [false, false, false, false, false], bellLit: false, launched: false },
  ];
}

function rampYAt(rm, u) {
  const c = Math.max(0, Math.min(1, u));
  if (rm.kind === "wave") {
    /* Smooth mountain bell curve: 0 -> peak at 0.5 -> base at 1.0 */
    const s = Math.sin(Math.PI * c);
    return rm.yBase - (rm.yBase - rm.yPeak) * s;
  }
  /* Smooth ease-in-out ramp */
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
    duration: 16.8,
    catY: 168,
    capeOpen: 0,     // 0..1 visual cape flare
    boost: 0,        // 0..1 canyon launch boost charged by true pitch sliding
    soarUntil: 0,    // active canyon flight timestamp
    rollAngle: 0,    // 360 barrel roll on wave completion
    pearlsLit: 0,
    bellsRung: 0,
    flatWarn: "",
    warnUntil: 0,
    history: [],     // rolling [{ t, midi }] for slope velocity calculation
    simMode: null,   // null | "slide" | "flat"
    ramps: buildGlideRamps(P.glideCourse),
    banner: active ? cr.desc : `點「▶ 開始滑翔」或下方對照按鈕體驗：${cr.desc}`,
  };
}

function simulatedGlidePitch(G) {
  if (!G.simMode) return null;
  const base = P.centerMidi || 57;
  /* Find active or imminent ramp around catX = 76 */
  const speed = 104, catX = 76;
  for (const rm of G.ramps) {
    const xStart = 340 - (G.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    const u = (catX - xStart) / Math.max(1, wPx);
    if (u >= -0.08 && u <= 1.08) {
      if (G.simMode === "flat") {
        /* Deliberately sing a static flat medium-high pitch without sliding! */
        return base + 3.5;
      }
      const uu = Math.max(0, Math.min(1, u));
      if (rm.kind === "wave") {
        return base - 2.5 + Math.sin(Math.PI * uu) * 9.5;
      }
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
    voice = sm != null ? { midi: sm, conf: 0.99, source: "sim" } : null;
  }

  if (voice) {
    if (!P.calibrated && voice.source === "mic") {
      P.centerMidi = Math.round(voice.midi);
      P.calibrated = true;
    }
    G.history.push({ t: nowSec, midi: voice.midi });
  } else {
    G.history.length = 0;
  }
  while (G.history.length && nowSec - G.history[0].t > 0.24) G.history.shift();

  const lift = sirenLiftTarget(voice ? voice.midi : null, P.centerMidi);
  const soaring = nowSec < G.soarUntil;

  if (soaring) {
    /* Parabolic canyon super-glide! */
    G.catY += (46 - G.catY) * Math.min(1, dt * 7);
    G.capeOpen += (1 - G.capeOpen) * Math.min(1, dt * 12);
  } else {
    G.catY += (lift.y - G.catY) * Math.min(1, dt * (lift.voiced ? 10 : 4.2));
  }

  if (G.rollAngle > 0) {
    G.rollAngle = Math.max(0, G.rollAngle - dt * 720);
  }

  if (!G.running || G.done) {
    if (!soaring) G.capeOpen *= 0.85;
    drawGlideSvg();
    return;
  }

  G.elapsed += dt;
  const speed = 104;
  const catX = 76;
  let activelyGliding = false;

  for (const rm of G.ramps) {
    const x0 = 340 - (G.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    const u = (catX - x0) / Math.max(1, wPx);

    /* Over the ramp curve */
    if (u >= 0 && u <= 1) {
      const expDir = rampExpectedDirAt(rm, u);
      const slopeRes = evaluateGlideSlope(G.history, expDir);
      const ry = rampYAt(rm, u);
      const nearCurve = Math.abs(G.catY - ry) <= 44;

      if (slopeRes.gliding && nearCurve) {
        activelyGliding = true;
        /* Pull cat smoothly onto the wind rail while sliding! */
        G.catY += (ry - G.catY) * Math.min(1, dt * 14);
        G.boost = Math.min(1, G.boost + dt / (rm.dur * 0.62));

        const pIdx = Math.min(rm.pearls.length - 1, Math.floor(u * rm.pearls.length));
        if (!rm.pearls[pIdx]) {
          rm.pearls[pIdx] = true;
          G.pearlsLit++;
          const semi = expDir === "up" ? pIdx * 2 : (8 - pIdx * 2);
          playTone((P.centerMidi || 57) + semi, 0.24, 0.54);
          buzz("light");
          setJudgeMood("ear-flick", 0.9);
        }
      } else if (voice && slopeRes.reason === "flat") {
        G.flatWarn = expDir === "up"
          ? "↗ 平唱吃不到風喔！請連續往上滑音 woo~↗"
          : "↘ 請連續往下嘆氣滑音 ah~↘";
        G.warnUntil = nowSec + 0.85;
      }
    }

    /* End-of-ramp payoffs */
    if (rm.kind === "canyon") {
      if (u > 0.96 && u < 1.15 && !rm.launched) {
        rm.launched = true;
        if (G.boost >= 0.55) {
          G.soarUntil = nowSec + rm.gapDur;
          G.flatWarn = "🦅 御風披風全開！飛越斷崖！";
          G.warnUntil = nowSec + 1.3;
          playWarmChord(P.centerMidi || 57, [0, 4, 7, 12], 0.4);
          buzz("success");
        } else {
          G.flatWarn = "☁️ 風力未滿，落入雲朵彈床（下次連續滑音就能飛過去！）";
          G.warnUntil = nowSec + 1.5;
        }
        G.boost = 0;
      }
      /* Distant canyon bell sits across the gap at x0 + wPx + gapPx * 0.72 */
      const bellX = x0 + wPx + rm.gapDur * speed * 0.72;
      if (!rm.bellLit && Math.hypot(bellX - catX, 60 - G.catY) <= 34) {
        rm.bellLit = true;
        G.bellsRung++;
        chime([784, 988, 1175, 1568]);
        buzz("success");
        setJudgeMood("applause", 1.6);
      }
    } else {
      /* Standard ramp or S-wave finale bell at end of curve */
      const bellX = x0 + wPx;
      const bellY = rampYAt(rm, 1);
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

  if (G.elapsed >= G.duration) {
    G.running = false;
    G.done = true;
    G.simMode = null;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    playWarmChord(P.centerMidi || 57, [0, 4, 7, 12], 0.45);
    buzz("success");
    setJudgeMood("score10", 4.0);
    G.banner = `🎉 滑翔抵達！點亮 ${G.pearlsLit} 顆御風鈴珠 · 敲響 ${G.bellsRung} 座終點金鐘！`;
    paintHeaderAndBanner();
  }
  drawGlideSvg();
}

/* ---------- SVG Renderers for Mode A (Loom) & Mode B (Glide) ---------- */

function drawLoomSvg() {
  const el = $("#hp-loom-svg", P?.root);
  if (!el || !P) return;
  const L = P.loom;
  const catX = 64;
  const nowSec = P.clock;
  const inFever = nowSec < L.feverUntil;
  const speed = 134;
  const startX = P.loomStage === 2 ? 304 : 344;

  const strings = LOOM_Y.map((y, idx) => {
    const on = L.lane === idx;
    const lbl = idx === 0 ? "高 High" : idx === 1 ? "中 Mid" : "低 Low";
    return `<g class="hp-str-hit" data-lane="${idx}">
      <rect x="6" y="${y - 24}" width="340" height="48" fill="transparent"/>
      <line x1="14" y1="${y}" x2="338" y2="${y}" stroke="${on ? LANE_COLORS[idx] : "#cbb792"}" stroke-width="${on ? 3.5 : 2}" stroke-dasharray="${on ? "none" : "5 4"}"/>
      <text x="18" y="${y - 9}" font-size="10" font-weight="800" fill="${on ? LANE_COLORS[idx] : "#8c7762"}">${lbl}</text>
    </g>`;
  }).join("");

  let tailD = "";
  if (L.tailPts.length >= 2) {
    tailD = `M${catX - 6} ${L.catY.toFixed(1)} ` + L.tailPts.slice(0, Math.min(26, 5 + L.score)).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  }

  let objs = "";
  for (const it of L.items) {
    if (L.elapsed < it.t - 0.75) continue;

    /* Pre-warning telegraph lines for Dual-Lane & Single hazards */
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
      } else if (it.kind === "pinecone") {
        objs += `<text x="328" y="${LOOM_Y[it.lane] + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#d94534">⚠</text>`;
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
        /* Undertale Blue-Attack inspired Silence Cloud spanning all 3 strings! */
        objs += `<g transform="translate(${x.toFixed(1)} 106)">
          <rect x="-15" y="-74" width="30" height="148" rx="15" fill="rgba(162, 217, 247, 0.78)" stroke="#2b6b94" stroke-width="2.2" stroke-dasharray="4 3"/>
          <text y="-4" text-anchor="middle" font-size="13">🤫</text>
          <text y="12" text-anchor="middle" font-size="9.5" font-weight="900" fill="#184766">換氣</text>
          <text y="24" text-anchor="middle" font-size="8.5" font-weight="800" fill="#184766">勿出聲</text>
        </g>`;
      } else if (it.kind === "pinecone") {
        const y = LOOM_Y[it.lane];
        objs += `<g transform="translate(${x.toFixed(1)} ${y})">
          <circle r="12" fill="#7a4b2e" stroke="#262122" stroke-width="2"/>
          <path d="M-5 -4L5 4M-5 4L5 -4" stroke="#f6efe0" stroke-width="1.6" stroke-linecap="round"/>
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

  /* Shiba Boss standing inside right side of box on Stage 1-3 */
  const bossSvg = P.loomStage === 2
    ? `<g transform="translate(324 ${L.bossY.toFixed(1)})">
        <circle r="19" fill="#fde6a6" stroke="#262122" stroke-width="2"/>
        <image href="${friendImgHref("harbourmarket")}" x="-18" y="-20" width="36" height="38" preserveAspectRatio="xMidYMax meet"/>
      </g>`
    : "";

  /* Top-left 3-color Pattern Recipe HUD */
  const recipeDots = [0, 1, 2].map((i) =>
    `<circle cx="${24 + i * 16}" cy="17" r="5.5" fill="${L.recipe[i] ? LANE_COLORS[i] : "#efe3ca"}" stroke="#262122" stroke-width="1.6"/>`
  ).join("");

  const pop = nowSec < L.popUntil && L.popText
    ? `<g transform="translate(176 22)"><rect x="-92" y="-12" width="184" height="22" rx="11" fill="#262122"/><text y="3" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffd97d">${esc(L.popText)}</text></g>`
    : "";

  const pct = Math.min(100, Math.round((L.elapsed / L.duration) * 100));
  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="${inFever ? "#fff7db" : "#fffdf6"}" stroke="${inFever ? "#d4961a" : "#262122"}" stroke-width="2.6"/>
    ${recipeDots}
    <text x="72" y="21" font-size="9.5" font-weight="800" fill="#6b5847">${inFever ? "⚡ FEVER x2!" : "三色配方"}</text>
    ${strings}
    ${tailD ? `<path d="${tailD}" fill="none" stroke="${inFever ? "#f4b93c" : LANE_COLORS[L.lane]}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${tailD}" fill="none" stroke="#262122" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>` : ""}
    ${objs}
    ${bossSvg}
    <g transform="translate(${catX} ${L.catY.toFixed(1)})">
      ${L.voiced ? `<circle r="21" fill="${LANE_COLORS[L.lane]}" opacity="0.22"/>` : `<text x="26" y="-11" text-anchor="start" font-size="9.5" font-weight="800" fill="#2b6b94">🤫換氣</text>`}
      ${CAT_SOUL_SVG}
    </g>
    ${pop}
    <rect x="18" y="195" width="316" height="5.5" rx="2.8" fill="#eadcc2"/>
    <rect x="18" y="195" width="${(3.16 * pct).toFixed(1)}" height="5.5" rx="2.8" fill="#bf452d"/>
    <text x="334" y="21" text-anchor="end" font-size="11.5" font-weight="800" fill="#262122">🧶 ${L.score}</text>`;
}

function drawGlideSvg() {
  const el = $("#hp-sky-svg", P?.root);
  if (!el || !P) return;
  const G = P.glide;
  const catX = 76, speed = 104;
  const nowSec = P.clock;

  let scenery = "";
  for (const rm of G.ramps) {
    const x0 = 340 - (G.elapsed - rm.t) * speed;
    const wPx = rm.dur * speed;
    if (x0 + wPx + 180 < -30 || x0 > 370) continue;

    /* Sample smooth Wind-Glide Rail polyline */
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16;
      pts.push(`${(x0 + u * wPx).toFixed(1)},${rampYAt(rm, u).toFixed(1)}`);
    }
    const dStr = `M${pts[0]} ` + pts.slice(1).map((p) => `L${p}`).join(" ");
    const railCol = rm.kind === "wave" ? "#f4976c" : rm.dir === "up" ? "#6ec6b8" : "#f4c96b";

    scenery += `<path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="14" stroke-linecap="round" opacity="0.32"/>
      <path d="${dStr}" fill="none" stroke="${railCol}" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>`;

    /* Entry Ring with clear directional arrow */
    const arrow = rm.kind === "wave" ? "〰波浪滑音" : rm.dir === "up" ? "↗上滑 woo~" : "↘下滑 ah~";
    scenery += `<g transform="translate(${x0.toFixed(1)} ${rampYAt(rm, 0).toFixed(1)})">
      <ellipse rx="7" ry="18" fill="none" stroke="#fffdf6" stroke-width="2.4"/>
      <text x="4" y="-22" font-size="10" font-weight="800" fill="#ffe699">${arrow}</text>
    </g>`;

    /* Wind Pearls along the slope */
    rm.pearls.forEach((lit, idx) => {
      const u = (idx + 0.6) / (rm.pearls.length + 0.4);
      const px = x0 + u * wPx, py = rampYAt(rm, u);
      scenery += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${lit ? 7.5 : 5.5}" fill="${lit ? "#ffe066" : "#fffdf6"}" stroke="#262122" stroke-width="1.8" opacity="${lit ? 1 : 0.78}"/>`;
    });

    /* Canyon Cliff Gap + Distant Bell OR End-of-Ramp Finale Bell */
    if (rm.kind === "canyon") {
      const gapW = rm.gapDur * speed;
      const cliffX = x0 + wPx;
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

  /* Red Wool Glider Cape + Wind Streamlines behind Cat when actively pitch-sliding! */
  const cape = G.capeOpen > 0.08
    ? `<g opacity="${Math.min(1, G.capeOpen * 1.15).toFixed(2)}">
        <path d="M-6 2 L${(-34 - G.capeOpen * 14).toFixed(1)} ${(-10 - G.capeOpen * 6).toFixed(1)} L${(-28 - G.capeOpen * 12).toFixed(1)} ${(12 + G.capeOpen * 5).toFixed(1)} Z" fill="#d94e34" stroke="#262122" stroke-width="2" stroke-linejoin="round"/>
        <line x1="-38" y1="-12" x2="-62" y2="-14" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="-34" y1="8" x2="-58" y2="12" stroke="#ffe066" stroke-width="2" stroke-linecap="round"/>
      </g>`
    : "";

  const boostPct = Math.round(G.boost * 100);
  const warn = nowSec < G.warnUntil && G.flatWarn
    ? `<g transform="translate(176 24)"><rect x="-126" y="-12" width="252" height="22" rx="11" fill="rgba(255,248,220,0.95)" stroke="#262122" stroke-width="1.6"/><text y="3" text-anchor="middle" font-size="10.2" font-weight="800" fill="#8c311f">${esc(G.flatWarn)}</text></g>`
    : "";

  const pct = Math.min(100, Math.round((G.elapsed / G.duration) * 100));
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
    <!-- Wind-Slide Boost Gauge -->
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

/* ---------- UI Shell, Controls & Event Wiring ---------- */

function readActivePitch() {
  if (!P) return null;
  if (P.touchSilenced) return null;
  if (P.touchMidi != null) return { midi: P.touchMidi, conf: 0.99, source: "touch" };
  if (!P.micOn) return null;
  const f = readMic();
  if (!f || f.midi == null || (f.conf ?? 1) < 0.48) return null;
  if (heardItself(f.midi)) return null;
  return { midi: f.midi, conf: f.conf, source: "mic" };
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
  if (bEl) bEl.textContent = P.mode === "loom" ? P.loom.banner : P.glide.banner;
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

  const voice = readActivePitch();
  const meterEl = $("#hp-mic-readout", P.root);
  if (meterEl) {
    meterEl.textContent = voice
      ? `🎵 ${noteName(Math.round(voice.midi))}`
      : P.micOn ? "🎤 聆聽中…" : "🎤 點此開麥";
  }

  if (P.mode === "loom") stepLoomMode(dt, voice);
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
    boxHtml = `<svg class="hp-box-svg" id="hp-loom-svg" viewBox="0 0 352 210" aria-label="3-String Yarn Loom V2"></svg>`;
    controls = `
      <div class="hp-lane-btns four">
        <button class="btn small" data-lane-btn="0">⬆ 高弦</button>
        <button class="btn small" data-lane-btn="1">● 中弦</button>
        <button class="btn small" data-lane-btn="2">⬇ 低弦</button>
        <button class="btn small" data-act="silence-breath">🤫 換氣</button>
      </div>
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-loom">${P.loom.running ? "↻ 重玩本關" : "▶ 開始關卡"}</button>
        <button class="btn small" data-act="recenter">🎯 重新抓我的中音</button>
      </div>`;
  } else {
    subChips = `<div class="hp-songs">${GLIDE_COURSES.map((c, i) => `<button class="hp-chip${i === P.glideCourse ? " on" : ""}" data-gcourse="${i}">${esc(c.name)}</button>`).join("")}</div>`;
    boxHtml = `<svg class="hp-box-svg" id="hp-sky-svg" viewBox="0 0 352 210" aria-label="Siren Wind Glider V2"></svg>`;
    controls = `
      <div class="hp-pad" id="hp-touch-pad" role="slider" aria-label="Touch Pitch Glide Pad">
        <span>👆 觸控滑音板：按住往右滑＝上滑音 ↗ · 往左滑＝下滑音 ↘</span>
      </div>
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-glide">${P.glide.running && !P.glide.simMode ? "↻ 重新滑翔" : "▶ 開始滑翔"}</button>
        <button class="btn small" data-act="sim-slide">✨ 示範連續滑音</button>
        <button class="btn small" data-act="sim-flat">😐 對照:只唱平音</button>
      </div>`;
  }

  P.root.innerHTML = `
    <div class="hp-wrap">
      <header class="hp-top">
        <button class="btn small" data-act="exit">← 返回</button>
        <b class="hp-title">唱歌遊戲化 V2 深度原型</b>
        <button class="hp-mic${P.micOn ? " on" : ""}" id="hp-mic-btn"><span id="hp-mic-readout">${P.micOn ? "🎤 聆聽中…" : "🎤 點此開麥"}</span></button>
      </header>

      <nav class="hp-tabs two" role="tablist">
        <button class="hp-tab${P.mode === "loom" ? " on" : ""}" data-mode="loom">🧶 1. 三線織布盒（深度版）</button>
        <button class="hp-tab${P.mode === "glide" ? " on" : ""}" data-mode="glide">🪂 2. 滑音御風盒（必滑版）</button>
      </nav>

      ${subChips}

      <section class="hp-stage">
        <div class="hp-judge" id="hp-judge">${judgeCardSvg(m.place, m.time, P.face, P.stitches)}</div>
        <div class="hp-friend-card">
          <svg viewBox="0 0 90 90" class="hp-friend-svg"><image id="hp-friend-img" href="${friendImgHref(m.place)}" x="6" y="6" width="78" height="78" preserveAspectRatio="xMidYMax meet"/></svg>
          <small id="hp-friend-name">${esc(m.friend)}</small>
        </div>
      </section>

      <p class="hp-banner" id="hp-banner">${esc(P.mode === "loom" ? P.loom.banner : P.glide.banner)}</p>

      <div class="hp-box-wrap" id="hp-box-wrap">${boxHtml}</div>

      <div class="hp-controls">${controls}</div>
    </div>`;

  if (P.mode === "loom") drawLoomSvg();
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

  $$("[data-mode]", r).forEach((b) => (b.onclick = () => {
    stopTimers();
    P.mode = b.dataset.mode;
    P.touchMidi = null;
    P.touchSilenced = false;
    if (P.mode === "loom") resetLoomState(false);
    else resetGlideState(false);
    renderBody();
  }));

  $$("[data-lstage]", r).forEach((b) => (b.onclick = () => {
    P.loomStage = Number(b.dataset.lstage) || 0;
    resetLoomState(false);
    renderBody();
  }));

  $$("[data-gcourse]", r).forEach((b) => (b.onclick = () => {
    P.glideCourse = Number(b.dataset.gcourse) || 0;
    resetGlideState(false);
    renderBody();
  }));

  const startLoom = $("[data-act=start-loom]", r);
  if (startLoom) startLoom.onclick = () => {
    audioContext();
    P.touchSilenced = false;
    resetLoomState(true);
    renderBody();
    if (!P.micOn) toggleMic();
  };

  const startGlide = $("[data-act=start-glide]", r);
  if (startGlide) startGlide.onclick = () => {
    audioContext();
    resetGlideState(true);
    P.glide.simMode = null;
    renderBody();
    if (!P.micOn) toggleMic();
  };

  const simSlide = $("[data-act=sim-slide]", r);
  if (simSlide) simSlide.onclick = () => {
    audioContext();
    resetGlideState(true);
    P.glide.simMode = "slide";
    P.glide.banner = "✨ 自動示範：順著斜坡連續滑音，紅色毛線滑翔披風全開、集滿風力飛越斷崖！";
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

  const recenter = $("[data-act=recenter]", r);
  if (recenter) recenter.onclick = () => {
    P.calibrated = false;
    const b = $("#hp-banner", r);
    if (b) b.textContent = "請隨意哼一聲舒服的中音，系統會自動對齊你的音域！";
  };

  /* Touch lane buttons for Mode A (voices for 1.3s so Hold Ribbons charge cleanly, while Silence button silences immediately!) */
  $$("[data-lane-btn]", r).forEach((b) => (b.onclick = () => {
    audioContext();
    const ln = Number(b.dataset.laneBtn);
    P.touchSilenced = false;
    P.loom.lane = ln;
    const offsets = [3.5, 0, -3.5];
    P.touchMidi = (P.centerMidi || 57) + offsets[ln];
    P.touchHoldUntil = P.clock + 1.35;
    buzz("light");
  }));

  const silBtn = $("[data-act=silence-breath]", r);
  if (silBtn) silBtn.onclick = () => {
    P.touchMidi = null;
    P.touchHoldUntil = 0;
    P.touchSilenced = true;
    setTimeout(() => { if (P) P.touchSilenced = false; }, 1100);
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
        P.touchMidi = (P.centerMidi || 57) + [3.5, 0, -3.5][ln];
        P.touchHoldUntil = P.clock + 1.25;
        buzz("light");
      }
    };
  }

  /* Continuous touch-glide slider pad for Mode B */
  const pad = $("#hp-touch-pad", r);
  if (pad) {
    const setFromEvent = (e) => {
      audioContext();
      if (P.glide) P.glide.simMode = null;
      const rect = pad.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      P.touchMidi = (P.centerMidi || 57) - 3.5 + frac * 11.5;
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
    mode: mode === "glide" ? "glide" : "loom",
    loomStage: 0,
    glideCourse: 0,
    micOn: micReady(),
    centerMidi: 57,
    calibrated: false,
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
    loom: null,
    glide: null,
  };
  if (typeof window !== "undefined") window.LC_HUM_STEP = stepHumProto;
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

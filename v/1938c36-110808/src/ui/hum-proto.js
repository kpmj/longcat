/* Playable Prototype Lab: Zelda-style Forgiving Hum Recognition x Undertale Voice-Box Minigames.
   Completely isolated from normal gameplay and save data — opened only via Dev tools or ?proto=hum for design review. */
import { app, show, esc, $, $$ } from "./app.js";
import { openMic, closeMic, readMic, micReady } from "../audio/mic.js";
import { audioContext, now, demoNote, pianoChord, preparePiano, chime, heardItself } from "../audio/synth.js";
import { noteName } from "../audio/pitch.js";
import { buzz } from "./haptic.js";
import { judgeBustSvg } from "../art/index.js";
import { catHead, COATS } from "../art/print/cat.js";
import { inked } from "../art/print/light.js";
import { PICTURES } from "../art/pictures.js";

/* ---------- Pure testable voice-game mechanics ---------- */

export const HUM_SONGS = [
  {
    id: "onsen",
    place: "onsen",
    time: "golden",
    title: "溫泉暖霧曲 · Mist Call",
    friend: "溫泉小雪猴",
    dirs: ["start", "up", "up", "down"],
    labels: ["起音 ●", "微升 ↗", "再升 ↗", "輕落 ↘"],
    /* Quantized pentatonic offsets from whatever anchor note the singer hums first */
    quant: [0, 2, 5, 2],
    /* Rich in-game musical callback (melody + warm chord offsets) played back in the singer's own key */
    answerNotes: [
      [0, 0.0, 0.28], [2, 0.28, 0.28], [4, 0.56, 0.3], [7, 0.88, 0.42],
      [9, 1.32, 0.28], [7, 1.62, 0.3], [4, 1.94, 0.32], [7, 2.28, 0.75],
    ],
    answerChords: [[0, 4, 7, 11], [-3, 0, 4, 7], [0, 4, 7, 14]],
    winLine: "小雪猴聽懂了！溫泉蒸氣化作金霧，替水豚織上一排暖毛線 ✨",
    quirkLine: "🤪 意外哼成《柚子亂舞曲》！大柚子咚一聲掉到水豚頭上，織出搞笑捲捲線！",
  },
  {
    id: "shrine",
    place: "shrine",
    time: "golden",
    title: "楓稻搖鈴曲 · Bell Echo",
    friend: "守社小白狐",
    dirs: ["start", "down", "up", "down", "up"],
    labels: ["起音 ●", "微降 ↘", "回升 ↗", "微降 ↘", "上揚 ↗"],
    quant: [4, 0, 4, 0, 7],
    answerNotes: [
      [4, 0.0, 0.25], [7, 0.26, 0.25], [9, 0.52, 0.35], [12, 0.9, 0.45],
      [9, 1.38, 0.25], [7, 1.65, 0.28], [12, 1.96, 0.8],
    ],
    answerChords: [[0, 4, 7, 12], [2, 5, 9, 12], [0, 7, 12, 16]],
    winLine: "鳥居金鈴噹啷作響！白狐跟著和聲跳起舞，紅楓葉旋成一排金線 🍁",
    quirkLine: "🤪 哼成《狐狸偷吃豆皮曲》！白狐歪頭偷笑，還是幫你把毛線勾好了！",
  },
  {
    id: "market",
    place: "harbourmarket",
    time: "night",
    title: "港町祭典曲 · Pier Jam",
    friend: "章魚燒柴犬",
    dirs: ["start", "same", "up", "down"],
    labels: ["起音 ●", "持平 —", "跳高 ⤴", "滑落 ↘"],
    quant: [0, 0, 7, 4],
    answerNotes: [
      [0, 0.0, 0.22], [0, 0.24, 0.22], [7, 0.48, 0.34], [9, 0.84, 0.24],
      [7, 1.1, 0.24], [4, 1.36, 0.26], [2, 1.64, 0.24], [0, 1.9, 0.72],
    ],
    answerChords: [[0, 4, 7], [5, 9, 12], [0, 4, 7, 12]],
    winLine: "港灣燈籠全數點亮！柴犬老闆拋起章魚燒跟著大合奏 🏮",
    quirkLine: "🤪 意外觸發《烤焦章魚燒進行曲》！柴犬手忙腳亂翻鍋，水豚憋笑點頭！",
  },
];

/* Forgiving relative-contour matcher (Zelda Hum-Mode spirit):
   - "start": any comfortable human note [36..82] becomes the singer's anchor (`Do`)!
   - "up": anything >= +0.75 semitones above previous hummed note matches!
   - "down": anything <= -0.75 semitones below previous hummed note matches!
   - "same": anything within +-1.85 semitones of previous hummed note matches!
   Even when off-contour (`kind: "quirk"`), it advances playfully rather than failing, triggering the Easter Egg if >= 2 steps quirk! */
export function matchContourStep(dir, midi, prevMidi) {
  if (!Number.isFinite(midi)) return { ok: false, kind: "none", delta: 0 };
  if (dir === "start" || !Number.isFinite(prevMidi)) return { ok: true, kind: "good", delta: 0 };
  const delta = midi - prevMidi;
  if (dir === "up") return delta >= 0.75 ? { ok: true, kind: "good", delta } : { ok: true, kind: "quirk", delta };
  if (dir === "down") return delta <= -0.75 ? { ok: true, kind: "good", delta } : { ok: true, kind: "quirk", delta };
  if (dir === "same") return Math.abs(delta) <= 1.85 ? { ok: true, kind: "good", delta } : { ok: true, kind: "quirk", delta };
  return { ok: true, kind: "good", delta };
}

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

/* Undertale Blue-Soul / Siren Sky-Box altitude mapper:
   Silence gently parachutes to cloud floor (y = 178); voiced hum lifts smoothly from y = 174 up to y = 34. */
export function sirenLiftTarget(midi, centerMidi = 57) {
  if (!Number.isFinite(midi)) return { voiced: false, y: 178 };
  const norm = Math.max(-3.5, Math.min(7.5, midi - centerMidi));
  const frac = (norm + 3.5) / 11.0; // 0 (bottom) .. 1 (top)
  return { voiced: true, y: Math.round(174 - frac * 140) };
}

/* ---------- Live Prototype Screen State ---------- */

const CAT_SOUL_SVG = inked(catHead(0, 0, 0.76, "normal", 1, COATS.ginger, "point"));
const LOOM_Y = [52, 108, 164];
const LOOM_NOTES = [0, 2, 4, 7, 9, 7, 4, 2, 4, 7, 12, 9, 7, 4, 2, 0];

let P = null;

function stopLoop() {
  if (!P) return;
  if (P.raf) cancelAnimationFrame(P.raf);
  P.raf = 0;
  for (const t of P.timers) clearTimeout(t);
  P.timers.length = 0;
}

function leaveProto() {
  if (P) {
    stopLoop();
    if (P.micOn) closeMic();
    P = null;
  }
}

function playTone(midi, dur = 0.32, vol = 0.55, delay = 0) {
  if (app.S?.settings?.sound === false) return;
  const ac = audioContext();
  if (!ac) return;
  const m = Math.max(42, Math.min(84, Math.round(midi)));
  demoNote("musicbox", now() + 0.02 + delay, m, dur, "ah", { vol });
}

function playAnswerArrangement(song, anchorMidi, quirky = false) {
  if (app.S?.settings?.sound === false) return 1.6;
  const ac = audioContext();
  if (!ac) return 1.6;
  const root = Math.max(48, Math.min(69, Math.round(anchorMidi || 58)));
  const t0 = now() + 0.08;
  if (quirky) {
    /* Comedic bouncy off-key ragtime riff */
    const riff = [[0, 0, 0.18], [3, 0.19, 0.18], [6, 0.38, 0.22], [5, 0.62, 0.18], [0, 0.84, 0.16], [12, 1.04, 0.48]];
    for (const [semi, dt, dur] of riff) demoNote("musicbox", t0 + dt, root + semi, dur, "ah", { vol: 0.58 });
    chime([392, 466, 554, 523]);
    return 1.65;
  }
  for (const [semi, dt, dur] of song.answerNotes) {
    demoNote("musicbox", t0 + dt, root + semi, dur, "ah", { vol: 0.62 });
  }
  const chordMidis = song.answerChords.flat().map((d) => root + d);
  preparePiano(chordMidis, 1500).then((ok) => {
    if (!ok || !P) return;
    const tc = now() + 0.03;
    song.answerChords.forEach((ch, i) => {
      pianoChord(ch.map((d) => root + d), tc + i * 0.68, 0.65, 0.42);
    });
  }).catch(() => {});
  return 2.4;
}

function friendImgHref(place) {
  return PICTURES[place]?.animal?.href || PICTURES.onsen?.monkey?.href || "";
}

function judgeCardSvg(place, time, face, stitchCount) {
  const steps = Math.min(12, Math.max(1, stitchCount));
  return judgeBustSvg({
    place,
    time,
    face,
    headItem: stitchCount >= 3,
    animate: true,
    garments: [
      { zone: "scarf", steps, look: "coral", kind: "point", animal: "cat", yarn: { color: "coral", type: "rib" } },
      { zone: "bottom", steps: Math.min(12, steps + 2), look: "cream", kind: "fold", animal: "cat", yarn: { color: "gold", type: "cable" } },
    ],
  });
}

function resetHumState() {
  if (!P) return;
  P.hum = {
    idx: 0,
    anchor: null,
    prevRaw: null,
    notes: [],
    holdT: 0,
    holdBuf: [],
    gapT: 0.3,
    needGap: false,
    quirks: 0,
    status: "waiting", // waiting | answering | done | quirk
    banner: "隨意用任何舒服的音高哼第 1 顆音（自動定調，完全不用趕拍！）",
    yuzuDrop: false,
  };
}

function resetLoomState(active = false) {
  if (!P) return;
  const items = [];
  for (let i = 0; i < 16; i++) {
    const lane = [1, 0, 1, 2, 1, 0, 2, 1, 0, 1, 2, 1, 2, 1, 0, 0][i];
    items.push({ id: i, kind: "spool", lane, tSpawn: 0.8 + i * 1.05, x: 360, hit: false, semi: LOOM_NOTES[i % LOOM_NOTES.length] });
    if (i % 3 === 1 && i < 13) {
      const hazLane = (lane + 1) % 3;
      items.push({ id: 100 + i, kind: "pinecone", lane: hazLane, tSpawn: 1.32 + i * 1.05, x: 360, hit: false, semi: 0 });
    }
  }
  P.loom = {
    running: active,
    done: false,
    elapsed: 0,
    duration: 18.5,
    lane: 1,
    catY: LOOM_Y[1],
    caught: 0,
    totalSpools: 16,
    bumps: 0,
    tailPts: [],
    items,
    banner: active ? "哼高／中／低音（或直接點三條毛線弦）接住金線軸！" : "點「▶ 開始 18 秒織布小遊戲」，用哼唱高低或點弦操控貓魂！",
  };
}

function resetSkyState(active = false) {
  if (!P) return;
  const targets = [
    { id: 1, kind: "lantern", x: 350, y: 118, tSpawn: 0.6, charge: 0, lit: false, semi: 0 },
    { id: 2, kind: "lantern", x: 350, y: 92,  tSpawn: 3.4, charge: 0, lit: false, semi: 4 },
    { id: 3, kind: "bell",    x: 350, y: 46,  tSpawn: 6.4, charge: 0, lit: false, semi: 7 },
    { id: 4, kind: "lantern", x: 350, y: 124, tSpawn: 9.2, charge: 0, lit: false, semi: 2 },
    { id: 5, kind: "bell",    x: 350, y: 44,  tSpawn: 12.0, charge: 0, lit: false, semi: 9 },
    { id: 6, kind: "lantern", x: 350, y: 82,  tSpawn: 14.6, charge: 0, lit: false, semi: 12 },
  ];
  P.sky = {
    running: active,
    done: false,
    elapsed: 0,
    duration: 18.5,
    catY: 174,
    aura: 0,
    litCount: 0,
    bellsRung: 0,
    targets,
    banner: active ? "出聲哼唱＝發光升空點天燈；向上滑音 woo~↑ 敲響高空金鈴！" : "點「▶ 開始 18 秒天燈飛行」，出聲升空、換氣降落雲朵！",
  };
}

/* ---------- Frame Loop & Mode Updates ---------- */

function readActivePitch() {
  if (!P) return null;
  if (P.touchMidi != null) return { midi: P.touchMidi, conf: 0.99, source: "touch" };
  if (!P.micOn) return null;
  const f = readMic();
  if (!f || f.midi == null || (f.conf ?? 1) < 0.48) return null;
  if (heardItself(f.midi)) return null;
  return { midi: f.midi, conf: f.conf, source: "mic" };
}

function setJudgeMood(face, ttl = 1.4) {
  if (!P) return;
  P.face = face;
  P.faceUntil = performance.now() / 1000 + ttl;
  const jEl = $("#hp-judge");
  if (jEl) jEl.innerHTML = judgeCardSvg(currentSong().place, currentSong().time, P.face, P.stitches);
}

function currentSong() {
  return HUM_SONGS[P?.songIdx || 0] || HUM_SONGS[0];
}

function acceptHumNote(rawMidi) {
  if (!P || P.mode !== "hum") return;
  const H = P.hum, song = currentSong();
  if (H.status !== "waiting" || H.idx >= song.dirs.length) return;

  const dir = song.dirs[H.idx];
  const res = matchContourStep(dir, rawMidi, H.prevRaw);
  if (!res.ok) return;

  if (H.idx === 0) {
    H.anchor = Math.round(rawMidi);
    P.centerMidi = H.anchor;
  }
  H.prevRaw = rawMidi;
  if (res.kind === "quirk") H.quirks++;

  const quantMidi = (H.anchor ?? Math.round(rawMidi)) + song.quant[H.idx] + (res.kind === "quirk" ? 1 : 0);
  H.notes.push({ raw: rawMidi, quant: quantMidi, kind: res.kind });
  H.idx++;
  H.needGap = true;
  H.gapT = 0;
  H.holdT = 0;
  H.holdBuf.length = 0;

  playTone(quantMidi, 0.34, 0.58);
  buzz("light");
  setJudgeMood(res.kind === "quirk" ? "brow" : H.idx === 1 ? "ear-flick" : H.idx === 2 ? "head-tilt" : "pleased", 1.2);

  if (H.idx >= song.dirs.length) {
    /* Phrase complete! Trigger Zelda-style in-game musical callback! */
    const isQuirk = H.quirks >= 2;
    H.status = "answering";
    H.yuzuDrop = isQuirk;
    H.banner = isQuirk ? "🎵 咦？！這個走音輪廓觸發了隱藏曲目……" : `🎵 聽懂了（基準音 ${noteName(H.anchor)}）！世界正在用音樂回應你……`;
    paintStageOnly();
    const tWait = setTimeout(() => {
      if (!P || P.mode !== "hum") return;
      const dur = playAnswerArrangement(song, H.anchor, isQuirk);
      P.stitches = Math.min(12, P.stitches + 1);
      H.status = isQuirk ? "quirk" : "done";
      H.banner = isQuirk ? song.quirkLine : song.winLine;
      buzz("success");
      setJudgeMood(isQuirk ? "smirk" : "applause", 4.0);
      P.ignoreMicUntil = performance.now() / 1000 + dur + 0.25;
      paintStageOnly();
    }, 340);
    P.timers.push(tWait);
  } else {
    const nextLabel = song.labels[H.idx];
    H.banner = `已點亮 ${H.idx}/${song.dirs.length}！下一顆請隨意哼：「${nextLabel}」`;
    paintStageOnly();
  }
}

function stepHumMode(dt, voice) {
  const H = P.hum;
  if (H.status !== "waiting") return;
  if (performance.now() / 1000 < P.ignoreMicUntil) return;

  if (!voice) {
    H.gapT += dt;
    if (H.gapT >= 0.085) {
      H.needGap = false;
      H.holdT = 0;
      H.holdBuf.length = 0;
    }
    return;
  }

  /* Allow legato humming without stopping breath if pitch moved clearly >= 1.35 semitones from last locked note */
  if (H.needGap && H.prevRaw != null && Math.abs(voice.midi - H.prevRaw) >= 1.35) {
    H.needGap = false;
    H.holdT = 0;
    H.holdBuf.length = 0;
  }
  if (H.needGap) return;

  H.gapT = 0;
  H.holdT += dt;
  H.holdBuf.push(voice.midi);
  if (H.holdBuf.length > 8) H.holdBuf.shift();

  if (H.holdT >= 0.13 && H.holdBuf.length >= 3) {
    const sorted = [...H.holdBuf].sort((a, b) => a - b);
    const med = sorted[sorted.length >> 1];
    acceptHumNote(med);
  }
}

function stepLoomMode(dt, voice) {
  const L = P.loom;
  if (voice) {
    if (!P.calibrated) { P.centerMidi = Math.round(voice.midi); P.calibrated = true; }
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
  const speed = 132; // px/sec across 352-wide box
  const catX = 68;

  L.tailPts.unshift({ x: catX - 10, y: L.catY });
  for (const pt of L.tailPts) pt.x -= speed * dt * 0.75;
  while (L.tailPts.length > 26) L.tailPts.pop();

  for (const it of L.items) {
    if (it.hit || L.elapsed < it.tSpawn) continue;
    it.x = 346 - (L.elapsed - it.tSpawn) * speed;
    if (Math.abs(it.x - catX) <= 20 && Math.abs(LOOM_Y[it.lane] - L.catY) <= 23) {
      it.hit = true;
      if (it.kind === "spool") {
        L.caught++;
        playTone((P.centerMidi || 58) + it.semi, 0.26, 0.55);
        buzz("light");
        const faces = ["pleased", "ear-flick", "head-tilt", "nod", "applause"];
        setJudgeMood(faces[Math.min(faces.length - 1, Math.floor(L.caught / 3))], 1.1);
      } else {
        L.bumps++;
        playTone((P.centerMidi || 58) - 5, 0.16, 0.35);
        setJudgeMood("oops", 0.65);
      }
    }
  }

  if (L.elapsed >= L.duration) {
    L.running = false;
    L.done = true;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    buzz("success");
    setJudgeMood("score10", 4.0);
    L.banner = `🎉 織布完成！接到 ${L.caught}/${L.totalSpools} 顆金線軸，長貓尾巴直接織上水豚圍巾！`;
    paintStageOnly();
  }
  drawLoomSvg();
}

function stepSkyMode(dt, voice) {
  const K = P.sky;
  if (voice && !P.calibrated) { P.centerMidi = Math.round(voice.midi); P.calibrated = true; }
  const lift = sirenLiftTarget(voice ? voice.midi : null, P.centerMidi);
  K.catY += (lift.y - K.catY) * Math.min(1, dt * (lift.voiced ? 8.5 : 4.2));
  K.aura += ((lift.voiced ? 1 : 0) - K.aura) * Math.min(1, dt * 10);

  if (!K.running || K.done) {
    drawSkySvg();
    return;
  }
  K.elapsed += dt;
  const speed = 96;
  const catX = 78;

  for (const tg of K.targets) {
    if (K.elapsed < tg.tSpawn) continue;
    tg.x = 346 - (K.elapsed - tg.tSpawn) * speed;
    if (tg.lit) continue;
    const dist = Math.hypot(tg.x - catX, tg.y - K.catY);
    if (tg.kind === "bell") {
      if (dist <= 28) {
        tg.lit = true;
        K.bellsRung++;
        playTone((P.centerMidi || 58) + tg.semi, 0.55, 0.65);
        chime([784, 1046, 1318]);
        buzz("success");
        setJudgeMood("applause", 1.3);
      }
    } else if (dist <= 34 && lift.voiced) {
      tg.charge = Math.min(1, tg.charge + dt * 2.4);
      if (tg.charge >= 1) {
        tg.lit = true;
        K.litCount++;
        playTone((P.centerMidi || 58) + tg.semi, 0.48, 0.58);
        buzz("light");
        setJudgeMood("pleased", 1.1);
      }
    }
  }

  if (K.elapsed >= K.duration) {
    K.running = false;
    K.done = true;
    P.stitches = Math.min(12, P.stitches + 1);
    chime([523, 659, 784, 1046]);
    buzz("success");
    setJudgeMood("applause", 4.0);
    K.banner = `🏮 飛行完成！點亮 ${K.litCount} 盞氣息天燈、敲響 ${K.bellsRung} 顆高空風鈴！`;
    paintStageOnly();
  }
  drawSkySvg();
}

/* ---------- Live SVG Renderers for the 3 Play Boxes ---------- */

function drawHumBoxSvg() {
  const song = currentSong(), H = P.hum;
  const n = song.dirs.length;
  const stepX = 280 / Math.max(1, n - 1);
  const yMap = song.quant.map((q) => 136 - q * 8.5);

  let pathD = "";
  yMap.forEach((y, i) => {
    const x = 36 + i * stepX;
    pathD += (i === 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}` : ` L${x.toFixed(1)} ${y.toFixed(1)}`);
  });

  const runes = song.dirs.map((_, i) => {
    const x = 36 + i * stepX, y = yMap[i];
    const done = i < H.idx, active = i === H.idx && H.status === "waiting";
    const noteInfo = H.notes[i];
    const fill = done ? (noteInfo?.kind === "quirk" ? "#f4a97b" : "#f4b93c") : active ? "#fff3c7" : "#f2e7d0";
    const stroke = active ? "#bf452d" : "#262122";
    const sw = active ? 3 : 2.2;
    const tag = done ? noteName(noteInfo.quant) : song.labels[i];
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
      ${active ? `<circle r="24" fill="#fde7a8" opacity="0.55"><animate attributeName="r" values="20;26;20" dur="1.3s" repeatCount="indefinite"/></circle>` : ""}
      <circle r="18" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
      <text y="4" text-anchor="middle" font-size="11.5" font-weight="800" fill="#262122">${done ? "♪" : i + 1}</text>
      <text y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4a3728">${esc(tag)}</text>
    </g>`;
  }).join("");

  const yuzu = H.yuzuDrop
    ? `<g transform="translate(298 46)"><circle r="18" fill="#f3b229" stroke="#262122" stroke-width="2.2"/><path d="M0 -18Q7 -26 14 -20Q7 -14 0 -18Z" fill="#5e9a57" stroke="#262122" stroke-width="1.6"/><text y="32" text-anchor="middle" font-size="10" font-weight="800" fill="#bf452d">歪樓彩蛋!</text></g>`
    : "";

  return `<svg class="hp-box-svg" viewBox="0 0 352 204" aria-label="Hum Spell Box">
    <rect x="2" y="2" width="348" height="200" rx="16" fill="#fffdf6" stroke="#262122" stroke-width="2.6"/>
    <path d="${pathD}" fill="none" stroke="#d9c6a0" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>
    ${runes}
    ${yuzu}
    <text x="176" y="190" text-anchor="middle" font-size="11" font-weight="700" fill="#7c6855">
      ${H.anchor ? `已自動鎖定你的舒適調：${noteName(H.anchor)} = Do` : "無節拍器 · 用你最舒服的音高隨時開口"}
    </text>
  </svg>`;
}

function drawLoomSvg() {
  const el = $("#hp-loom-svg");
  if (!el || !P) return;
  const L = P.loom;
  const catX = 68;
  const strings = LOOM_Y.map((y, idx) => {
    const on = L.lane === idx;
    const lbl = idx === 0 ? "高 High" : idx === 1 ? "中 Mid" : "低 Low";
    return `<g class="hp-str-hit" data-lane="${idx}">
      <rect x="6" y="${y - 24}" width="340" height="48" fill="transparent"/>
      <line x1="14" y1="${y}" x2="338" y2="${y}" stroke="${on ? "#bf452d" : "#cbb792"}" stroke-width="${on ? 3.4 : 2}" stroke-dasharray="${on ? "none" : "5 4"}"/>
      <text x="20" y="${y - 9}" font-size="10" font-weight="800" fill="${on ? "#bf452d" : "#8c7762"}">${lbl}</text>
    </g>`;
  }).join("");

  /* Trailing Longcat woven yarn body inside the box */
  let tailD = "";
  if (L.tailPts.length >= 2) {
    tailD = `M${catX - 6} ${L.catY.toFixed(1)} ` + L.tailPts.slice(0, Math.min(24, 4 + L.caught * 2)).map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  }

  let objs = "";
  for (const it of L.items) {
    if (it.hit || L.elapsed < it.tSpawn - 0.45) continue;
    const y = LOOM_Y[it.lane];
    if (L.elapsed < it.tSpawn) {
      if (it.kind === "pinecone") {
        objs += `<text x="330" y="${y + 4}" text-anchor="middle" font-size="13" font-weight="900" fill="#bf452d">⚠</text>`;
      }
      continue;
    }
    if (it.x < -20 || it.x > 362) continue;
    if (it.kind === "spool") {
      objs += `<g transform="translate(${it.x.toFixed(1)} ${y})">
        <circle r="13" fill="#f4b93c" stroke="#262122" stroke-width="2"/>
        <path d="M-7 -5H7M-8 0H8M-7 5H7" stroke="#9c6308" stroke-width="1.6" stroke-linecap="round"/>
      </g>`;
    } else {
      objs += `<g transform="translate(${it.x.toFixed(1)} ${y})">
        <circle r="12" fill="#8d5b3c" stroke="#262122" stroke-width="2"/>
        <path d="M-5 -4L5 4M-5 4L5 -4" stroke="#f6efe0" stroke-width="1.6" stroke-linecap="round"/>
      </g>`;
    }
  }

  const pct = Math.min(100, Math.round((L.elapsed / L.duration) * 100));
  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="#fffdf6" stroke="#262122" stroke-width="2.6"/>
    ${strings}
    ${tailD ? `<path d="${tailD}" fill="none" stroke="#e07b58" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${tailD}" fill="none" stroke="#262122" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>` : ""}
    ${objs}
    <g transform="translate(${catX} ${L.catY.toFixed(1)})">${CAT_SOUL_SVG}</g>
    <rect x="18" y="194" width="316" height="6" rx="3" fill="#eadcc2"/>
    <rect x="18" y="194" width="${(3.16 * pct).toFixed(1)}" height="6" rx="3" fill="#bf452d"/>
    <text x="332" y="22" text-anchor="end" font-size="11.5" font-weight="800" fill="#262122">🧶 ${L.caught}/${L.totalSpools}</text>`;
}

function drawSkySvg() {
  const el = $("#hp-sky-svg");
  if (!el || !P) return;
  const K = P.sky;
  const catX = 78;

  let items = "";
  for (const tg of K.targets) {
    if (K.elapsed < tg.tSpawn) continue;
    if (tg.x < -26 || tg.x > 368) continue;
    if (tg.kind === "bell") {
      items += `<g transform="translate(${tg.x.toFixed(1)} ${tg.y})">
        <line x1="0" y1="-44" x2="0" y2="-12" stroke="#262122" stroke-width="2"/>
        <circle r="15" fill="${tg.lit ? "#ffe37e" : "#e8c468"}" stroke="#262122" stroke-width="2.1"/>
        <text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#262122">${tg.lit ? "✨" : "🔔"}</text>
      </g>`;
    } else {
      const rHalo = 22 + tg.charge * 8;
      items += `<g transform="translate(${tg.x.toFixed(1)} ${tg.y})">
        <circle r="${rHalo.toFixed(1)}" fill="${tg.lit ? "#ffd56b" : "#fde9b8"}" opacity="${tg.lit ? 0.55 : 0.35}" stroke="#d4961a" stroke-dasharray="3 3"/>
        <rect x="-11" y="-14" width="22" height="28" rx="7" fill="${tg.lit ? "#ff9f4a" : "#efe1c6"}" stroke="#262122" stroke-width="2"/>
        <text y="4" text-anchor="middle" font-size="10.5" font-weight="800" fill="#262122">${tg.lit ? "暖" : "燈"}</text>
      </g>`;
    }
  }

  const auraR = (20 + K.aura * 11).toFixed(1);
  const pct = Math.min(100, Math.round((K.elapsed / K.duration) * 100));
  el.innerHTML = `
    <rect x="2" y="2" width="348" height="206" rx="16" fill="#212d42" stroke="#262122" stroke-width="2.6"/>
    <circle cx="48" cy="36" r="1.6" fill="#fffdf6" opacity=".7"/><circle cx="152" cy="28" r="1.8" fill="#fffdf6" opacity=".8"/><circle cx="268" cy="42" r="1.5" fill="#fffdf6" opacity=".6"/>
    <!-- Cozy cloud floor where resting breath lands safely -->
    <g fill="#f6efe0" stroke="#262122" stroke-width="1.8">
      <ellipse cx="62" cy="194" rx="46" ry="13"/><ellipse cx="148" cy="196" rx="54" ry="14"/><ellipse cx="246" cy="194" rx="52" ry="13"/><ellipse cx="322" cy="196" rx="38" ry="12"/>
    </g>
    ${items}
    <g transform="translate(${catX} ${K.catY.toFixed(1)})">
      ${K.aura > 0.06 ? `<circle r="${auraR}" fill="#ffd97d" opacity="${(0.32 * K.aura).toFixed(2)}"/>` : ""}
      ${CAT_SOUL_SVG}
    </g>
    <rect x="18" y="196" width="316" height="5" rx="2.5" fill="rgba(255,255,255,.24)"/>
    <rect x="18" y="196" width="${(3.16 * pct).toFixed(1)}" height="5" rx="2.5" fill="#ffd56b"/>
    <text x="334" y="22" text-anchor="end" font-size="11" font-weight="800" fill="#fffdf6">🏮 ${K.litCount} · 🔔 ${K.bellsRung}</text>`;
}

/* ---------- UI Painting & Wiring ---------- */

function paintStageOnly() {
  if (!P || !P.root) return;
  const song = currentSong();
  const jEl = $("#hp-judge", P.root);
  if (jEl) jEl.innerHTML = judgeCardSvg(song.place, song.time, P.face, P.stitches);
  const fImg = $("#hp-friend-img", P.root);
  if (fImg) fImg.setAttribute("href", friendImgHref(song.place));
  const fName = $("#hp-friend-name", P.root);
  if (fName) fName.textContent = song.friend;

  const bannerEl = $("#hp-banner", P.root);
  if (bannerEl) {
    bannerEl.textContent = P.mode === "hum" ? P.hum.banner : P.mode === "loom" ? P.loom.banner : P.sky.banner;
  }
  const boxWrap = $("#hp-box-wrap", P.root);
  if (boxWrap && P.mode === "hum") {
    boxWrap.innerHTML = drawHumBoxSvg();
  }
}

function startRaf() {
  if (!P || P.raf) return;
  P.lastT = performance.now() / 1000;
  const tickFrame = () => {
    if (!P) return;
    const t = performance.now() / 1000;
    const dt = Math.min(0.06, Math.max(0.004, t - P.lastT));
    P.lastT = t;

    if (P.face !== "neutral" && t > P.faceUntil) {
      P.face = "neutral";
      const jEl = $("#hp-judge", P.root);
      if (jEl) jEl.innerHTML = judgeCardSvg(currentSong().place, currentSong().time, P.face, P.stitches);
    }

    const voice = readActivePitch();
    const meterEl = $("#hp-mic-readout", P.root);
    if (meterEl) {
      meterEl.textContent = voice
        ? `🎵 ${noteName(Math.round(voice.midi))}`
        : P.micOn ? "🎤 聆聽中…" : "🎤 點此開麥";
    }

    if (P.mode === "hum") stepHumMode(dt, voice);
    else if (P.mode === "loom") stepLoomMode(dt, voice);
    else if (P.mode === "sky") stepSkyMode(dt, voice);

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
  const btn = $("#hp-mic-btn", P.root);
  if (btn) btn.classList.toggle("on", P.micOn);
}

function runSimulatedHum(quirky = false) {
  if (!P || P.mode !== "hum") return;
  audioContext();
  resetHumState();
  paintStageOnly();
  const song = currentSong();
  /* Deliberately pick a casual random key (e.g. Eb3 = 51) + sloppy +0.65 semitone human drift to prove forgiveness! */
  const base = 53;
  const seq = quirky
    ? [base, base - 3.2, base - 6.1, base - 8.4, base - 9.5].slice(0, song.dirs.length)
    : song.quant.map((q, i) => base + q + (i % 2 ? 0.62 : -0.45));
  seq.forEach((m, idx) => {
    const tid = setTimeout(() => {
      if (!P || P.mode !== "hum") return;
      acceptHumNote(m);
    }, 220 + idx * 520);
    P.timers.push(tid);
  });
}

function renderBody() {
  if (!P || !P.root) return;
  const song = currentSong();
  let controls = "";
  let boxHtml = "";

  if (P.mode === "hum") {
    boxHtml = drawHumBoxSvg();
    controls = `
      <div class="hp-songs">
        ${HUM_SONGS.map((s, i) => `<button class="hp-chip${i === P.songIdx ? " on" : ""}" data-song="${i}">${esc(s.title.split(" · ")[0])}</button>`).join("")}
      </div>
      <div class="hp-pad" id="hp-touch-pad" role="slider" aria-label="Touch Hum Slider">
        <span>👆 不方便出聲？按住這裡左右滑動就能模擬哼唱高低！</span>
      </div>
      <div class="hp-actions">
        <button class="btn small" data-act="hear">▶ 聽示範靈感</button>
        <button class="btn small primary" data-act="sim-good">✨ 模擬走音哼唱(照過)</button>
        <button class="btn small" data-act="sim-quirk">🤪 模擬哼歪彩蛋</button>
        <button class="btn small ghost" data-act="reset-hum">↻ 重哼</button>
      </div>`;
  } else if (P.mode === "loom") {
    boxHtml = `<svg class="hp-box-svg" id="hp-loom-svg" viewBox="0 0 352 210" aria-label="3-String Yarn Loom"></svg>`;
    controls = `
      <div class="hp-lane-btns">
        <button class="btn small" data-lane-btn="0">⬆ 高音弦 High</button>
        <button class="btn small" data-lane-btn="1">● 中音弦 Mid</button>
        <button class="btn small" data-lane-btn="2">⬇ 低音弦 Low</button>
      </div>
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-loom">${P.loom.running ? "↻ 重新開始波次" : "▶ 開始 18 秒織布小遊戲"}</button>
        <button class="btn small" data-act="recenter">🎯 重新抓我的中音</button>
      </div>`;
  } else {
    boxHtml = `<svg class="hp-box-svg" id="hp-sky-svg" viewBox="0 0 352 210" aria-label="Sky-Bell Breath Box"></svg>`;
    controls = `
      <div class="hp-pad" id="hp-touch-pad" role="slider" aria-label="Touch Breath Slider">
        <span>👆 按住並往右滑＝模擬向上滑音升空敲鈴（放開＝換氣降落雲朵）</span>
      </div>
      <div class="hp-actions">
        <button class="btn small primary" data-act="start-sky">${P.sky.running ? "↻ 重新飛行" : "▶ 開始 18 秒天燈飛行"}</button>
        <button class="btn small" data-act="recenter">🎯 重新抓基準音</button>
      </div>`;
  }

  P.root.innerHTML = `
    <div class="hp-wrap">
      <header class="hp-top">
        <button class="btn small" data-act="exit">← 返回</button>
        <b class="hp-title">Zelda × Undertale 唱歌原型</b>
        <button class="hp-mic${P.micOn ? " on" : ""}" id="hp-mic-btn"><span id="hp-mic-readout">${P.micOn ? "🎤 聆聽中…" : "🎤 點此開麥"}</span></button>
      </header>

      <nav class="hp-tabs" role="tablist">
        <button class="hp-tab${P.mode === "hum" ? " on" : ""}" data-mode="hum">1. 自由哼唱咒</button>
        <button class="hp-tab${P.mode === "loom" ? " on" : ""}" data-mode="loom">2. 三線織布盒</button>
        <button class="hp-tab${P.mode === "sky" ? " on" : ""}" data-mode="sky">3. 氣息天燈盒</button>
      </nav>

      <section class="hp-stage">
        <div class="hp-judge" id="hp-judge">${judgeCardSvg(song.place, song.time, P.face, P.stitches)}</div>
        <div class="hp-friend-card">
          <svg viewBox="0 0 90 90" class="hp-friend-svg"><image id="hp-friend-img" href="${friendImgHref(song.place)}" x="6" y="6" width="78" height="78" preserveAspectRatio="xMidYMax meet"/></svg>
          <small id="hp-friend-name">${esc(song.friend)}</small>
        </div>
      </section>

      <p class="hp-banner" id="hp-banner">${esc(P.mode === "hum" ? P.hum.banner : P.mode === "loom" ? P.loom.banner : P.sky.banner)}</p>

      <div class="hp-box-wrap" id="hp-box-wrap">${boxHtml}</div>

      <div class="hp-controls">${controls}</div>
    </div>`;

  if (P.mode === "loom") drawLoomSvg();
  if (P.mode === "sky") drawSkySvg();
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
    for (const t of P.timers) clearTimeout(t);
    P.timers.length = 0;
    P.mode = b.dataset.mode;
    P.touchMidi = null;
    if (P.mode === "hum") resetHumState();
    if (P.mode === "loom") resetLoomState(false);
    if (P.mode === "sky") resetSkyState(false);
    renderBody();
  }));

  $$("[data-song]", r).forEach((b) => (b.onclick = () => {
    P.songIdx = Number(b.dataset.song) || 0;
    resetHumState();
    renderBody();
  }));

  const hearBtn = $("[data-act=hear]", r);
  if (hearBtn) hearBtn.onclick = () => {
    audioContext();
    const song = currentSong();
    const base = P.hum.anchor || P.centerMidi || 58;
    P.ignoreMicUntil = performance.now() / 1000 + song.quant.length * 0.42 + 0.3;
    song.quant.forEach((q, i) => playTone(base + q, 0.32, 0.55, i * 0.4));
  };

  const simGood = $("[data-act=sim-good]", r);
  if (simGood) simGood.onclick = () => runSimulatedHum(false);

  const simQuirk = $("[data-act=sim-quirk]", r);
  if (simQuirk) simQuirk.onclick = () => runSimulatedHum(true);

  const rstHum = $("[data-act=reset-hum]", r);
  if (rstHum) rstHum.onclick = () => { resetHumState(); paintStageOnly(); };

  const startLoom = $("[data-act=start-loom]", r);
  if (startLoom) startLoom.onclick = () => {
    audioContext();
    resetLoomState(true);
    renderBody();
    if (!P.micOn) toggleMic();
  };

  const startSky = $("[data-act=start-sky]", r);
  if (startSky) startSky.onclick = () => {
    audioContext();
    resetSkyState(true);
    renderBody();
    if (!P.micOn) toggleMic();
  };

  const recenter = $("[data-act=recenter]", r);
  if (recenter) recenter.onclick = () => {
    P.calibrated = false;
    const b = $("#hp-banner", r);
    if (b) b.textContent = "請隨意哼一聲舒服的中音，系統會自動對齊你的音域！";
  };

  $$("[data-lane-btn]", r).forEach((b) => (b.onclick = () => {
    audioContext();
    const ln = Number(b.dataset.laneBtn);
    P.loom.lane = ln;
    buzz("light");
  }));

  const boxWrap = $("#hp-box-wrap", r);
  if (boxWrap && P.mode === "loom") {
    boxWrap.onclick = (e) => {
      const hit = e.target.closest?.("[data-lane]");
      if (hit) {
        audioContext();
        P.loom.lane = Number(hit.dataset.lane);
        buzz("light");
      }
    };
  }

  /* Touch-to-hum slider pad for silent testing on phone or desktop */
  const pad = $("#hp-touch-pad", r);
  if (pad) {
    const setFromEvent = (e) => {
      audioContext();
      const rect = pad.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const base = (P.hum?.anchor || P.centerMidi || 57) - 4;
      P.touchMidi = base + frac * 12;
    };
    pad.addEventListener("pointerdown", (e) => { pad.setPointerCapture?.(e.pointerId); setFromEvent(e); });
    pad.addEventListener("pointermove", (e) => { if (P.touchMidi != null) setFromEvent(e); });
    const endTouch = () => { P.touchMidi = null; };
    pad.addEventListener("pointerup", endTouch);
    pad.addEventListener("pointercancel", endTouch);
  }
}

export function renderHumProto(root, { back = "home", mode = "hum" } = {}) {
  leaveProto();
  P = {
    root,
    back,
    mode,
    songIdx: 0,
    micOn: micReady(),
    centerMidi: 57,
    calibrated: false,
    touchMidi: null,
    ignoreMicUntil: 0,
    stitches: 2,
    face: "pleased",
    faceUntil: 0,
    raf: 0,
    lastT: 0,
    timers: [],
    hum: null,
    loom: null,
    sky: null,
  };
  resetHumState();
  resetLoomState(false);
  resetSkyState(false);
  renderBody();
  /* Auto-open microphone if permission was already granted in this session */
  openMic().then((ok) => {
    if (!P) return;
    P.micOn = !!ok;
    const btn = $("#hp-mic-btn", P.root);
    if (btn) btn.classList.toggle("on", P.micOn);
  }).catch(() => {});
  startRaf();
}

app.screens["hum-proto"] = { fullscreen: true, render: renderHumProto, leave: leaveProto };

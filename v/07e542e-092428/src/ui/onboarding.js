/* First run (game-flow board, section 3): the title, a page that says what the microphone is for before the
   phone asks, your range (decision 1: lowest note, then highest), the onsen's letter, then the first garment,
   which is also the tutorial. */
import { app, show, sheet, closeSheet, esc, $, readVoice, prepareVoice, touchVoice } from "./app.js";
import * as St from "../state.js";
import { sceneSvg, letterSvg, judgeBustSvg, loaf, stampSvg } from "../art/index.js";
import { createHold, feedHold, rangeFrom, HOLD_SECONDS } from "../drill/range.js";
import { audioContext, audioSink, wakeAudio, chime, demoNote, now } from "../audio/synth.js";
import { closeMic } from "../audio/mic.js";
import { isNativeIos, nativeOpenSettings } from "../native.js";
import { noteName } from "../audio/pitch.js";
import { ZONES, placeById, RETURN_ADDRESS } from "../content.js";
import { warmTakeAudio } from "./take-screen.js";

function welcome(root) {
  stopStory();
  const S = app.S;
  const waiting = ZONES.map((z) => St.garmentSpec(S, "onsen", "morning", z.id));
  root.innerHTML = `
    <div class="scene-wrap">${sceneSvg({ place: "onsen", time: "morning", garments: waiting, baskets: [], cushion: null, animate: true, seed: 1, landscape: true, headItem: false })}</div>
    <section class="intro">
      <h1>Longcat &amp; the Judge</h1>
      <p>Sing a little. The cats grow around the capybara. No scores, and wrong notes count too.</p>
      <button class="btn primary big" data-a="start">Start</button>
    </section>`;
  $("[data-a=start]", root).onclick = () => {
    audioContext();
    wakeAudio(250).catch(() => {});
    show("onboard", { step: "story" });
  };
}

/* ---------- Option A: One-Room Living-Room Time-Lapse & Doorstep Letter ----------
   All four beats play out continuously inside the Judge's living room (`livingroom`):
   1. Warm golden hour: bamboo needles click & weave to her 4-note Yuzu Bath hum, Judge's ear flicks.
   2. Winter arrives: light cools, snow drifts past the window, clock spins & slows, needles stop mid-row, Judge & cats sleep.
   3. A letter slides across the floor: Judge looks down, cats hop awake; player taps the envelope to open it.
   4. The letter unfolds with the same 4 Yuzu Bath notes & her P.S. ("Bring the cats. Bring whatever is on the needles."). */
let ST = null;

function stopStory() {
  if (!ST) return;
  clearTimeout(ST.timer);
  ST.nodes.forEach((n) => { try { n.stop(); } catch { /* ignore */ } });
  ST = null;
}

function playStoryMotif(midis, stepSec = 0.36, vol = 0.42) {
  if (!ST || app.S?.settings?.sound === false || !audioContext()) return;
  ST.nodes.forEach((n) => { try { n.stop(); } catch { /* ignore */ } });
  ST.nodes = [];
  const t0 = now() + 0.04;
  midis.forEach((m, i) => {
    const dur = i === midis.length - 1 ? 0.95 : stepSec * 0.92;
    ST.nodes.push(demoNote("musicbox", t0 + i * stepSec, m, dur, "ah", { vol }));
  });
}

function playEnvelopeSlide() {
  const ac = app.S?.settings?.sound !== false && audioContext();
  if (!ac) return;
  try {
    const len = Math.floor(ac.sampleRate * 0.16), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.05));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = "bandpass"; f.frequency.value = 1550; g.gain.value = 0.24;
    s.connect(f); f.connect(g); g.connect(audioSink(ac));
    s.start();
  } catch { /* ignore */ }
}

/* The old lady (the Knitter) in warm storybook silhouette & hands only (never showing a face):
   her silver bun, shawl shoulder, and knitted cream sweater cuffs clasping the bamboo needles.
   In Beat 1 (winter), #st-knitter fades out like watercolor memory while the needles stay frozen mid-row. */
function storyKnitterSvg() {
  return `<g id="st-knitter" class="st-knitter">
    <g class="st-knit-sway">
      <!-- Soft warm shoulder & shawl silhouette on the left foreground -->
      <path d="M-12 248 C18 242 54 258 72 296 L84 378 L-12 396 Z" fill="#8b4d3b" stroke="#262122" stroke-width="2" stroke-linejoin="round" opacity=".92"/>
      <path d="M-8 258 C20 256 48 272 64 304 L72 346 C44 334 16 334 -8 340 Z" fill="#c77d58" opacity=".45"/>
      <!-- Silver hair bun & gentle head silhouette (facing right toward the needles & Judge) -->
      <circle cx="8" cy="216" r="15" fill="#d9d6cf" stroke="#262122" stroke-width="1.8"/>
      <line x1="-2" y1="204" x2="20" y2="224" stroke="#bf452d" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M12 200 C36 196 54 214 52 238 C50 256 36 264 20 262 C4 260 0 242 2 224 C3 210 7 202 12 200 Z" fill="#e6e2da" stroke="#262122" stroke-width="1.9"/>
      <path d="M18 205 C34 204 45 216 44 232" fill="none" stroke="#b9b3a7" stroke-width="1.4" stroke-linecap="round"/>
      <!-- Warm cream knit sleeves reaching gently toward the bamboo needles -->
      <path d="M16 312 C38 334 52 356 76 374 L64 390 C38 372 18 352 0 330 Z" fill="#f3e6cf" stroke="#262122" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M48 310 C82 326 112 346 136 366 L124 382 C98 364 68 346 38 332 Z" fill="#f3e6cf" stroke="#262122" stroke-width="1.9" stroke-linejoin="round"/>
      <!-- Gentle hands clasping the left & right needles -->
      <g class="st-hand-l">
        <ellipse cx="75" cy="382" rx="12" ry="9" transform="rotate(-16 75 382)" fill="#efc9a8" stroke="#262122" stroke-width="1.7"/>
        <path d="M68 380 Q76 375 83 381" fill="none" stroke="#b58360" stroke-width="1.2" stroke-linecap="round"/>
      </g>
      <g class="st-hand-r">
        <ellipse cx="131" cy="374" rx="12" ry="9" transform="rotate(18 131 374)" fill="#efc9a8" stroke="#262122" stroke-width="1.7"/>
        <path d="M124 374 Q131 369 138 375" fill="none" stroke="#b58360" stroke-width="1.2" stroke-linecap="round"/>
      </g>
    </g>
  </g>`;
}

function storyBasketSvg() {
  return `<g id="st-basket" class="st-knitting">
    <g class="st-strip">
      <path d="M92 395 Q85 422 92 446 L120 446 Q114 422 120 395 Z" fill="#bf452d" stroke="#262122" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M91 408 H118 M90 420 H117 M91 432 H118" stroke="#f6efe0" stroke-width="1.4" opacity=".68" stroke-linecap="round"/>
    </g>
    <g class="st-needle-l">
      <line x1="62" y1="360" x2="115" y2="413" stroke="#262122" stroke-width="4.6" stroke-linecap="round"/>
      <line x1="62" y1="360" x2="115" y2="413" stroke="#e5cb9c" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="60" cy="358" r="4.3" fill="#bf452d" stroke="#262122" stroke-width="1.5"/>
    </g>
    <g class="st-needle-r">
      <line x1="148" y1="358" x2="95" y2="413" stroke="#262122" stroke-width="4.6" stroke-linecap="round"/>
      <line x1="148" y1="358" x2="95" y2="413" stroke="#e5cb9c" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="150" cy="356" r="4.3" fill="#bf452d" stroke="#262122" stroke-width="1.5"/>
    </g>
    <circle cx="90" cy="426" r="19" fill="#bf452d" stroke="#262122" stroke-width="1.8"/>
    <path d="M77 420 Q90 412 103 422 M76 430 Q90 422 104 431" fill="none" stroke="#f6efe0" stroke-width="1.3" opacity=".65"/>
    <circle cx="118" cy="430" r="16" fill="#5d8ba3" stroke="#262122" stroke-width="1.8"/>
    <path d="M62 432 L70 468 H140 L148 432 Z" fill="#c99a62" stroke="#262122" stroke-width="2" stroke-linejoin="round"/>
    <rect x="58" y="427" width="94" height="8" rx="4" fill="#ead2a8" stroke="#262122" stroke-width="1.8"/>
    <path d="M68 445 H142 M70 457 H140" stroke="#8f6838" stroke-width="1.4"/>
  </g>`;
}

function storyWindowSnowSvg() {
  const flakes = [[58, 70, 2.8], [86, 94, 2.2], [118, 68, 3], [142, 92, 2.4], [72, 128, 2.6], [128, 122, 2.2], [96, 146, 2.8]];
  return `<g id="st-snow" class="st-layer-off">
    <svg x="40" y="50" width="120" height="150" viewBox="40 50 120 150">
      <rect x="40" y="50" width="120" height="150" fill="#b8cedc" opacity=".46"/>
      <g class="st-snowfall">${flakes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf6"/>`).join("")}</g>
      <g class="st-snowfall s2">${flakes.map(([x, y, r]) => `<circle cx="${x + 8}" cy="${y - 28}" r="${(r * 0.9).toFixed(1)}" fill="#fffdf6"/>`).join("")}</g>
      <path d="M40 193 Q72 185 100 192 Q132 184 160 193 V200 H40 Z" fill="#fffdf6"/>
      <path d="M100 50V200M40 125H160" stroke="#1d3150" stroke-width="2" fill="none"/>
    </svg>
  </g>`;
}

const sliceSvg = (svg) => svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');

function storyStep(root, initialBeat = 0, replay = false) {
  stopStory();
  const S = app.S;
  const p = placeById("onsen");
  const bareSpecs = ["bottom", "scarf", "top"].map((id) => St.garmentSpec(S, "onsen", "morning", id));
  const catsAwakeSvg = bareSpecs.map((c, i) => loaf(0, 0, i === 1 ? -1 : 1, c, "normal", 1.12, c.zone, "morning"));
  const catsSleepSvg = bareSpecs.map((c, i) => loaf(0, 0, i === 1 ? -1 : 1, c, "sleep", 1.12, c.zone, "morning"));

  const warmScene = sliceSvg(sceneSvg({ place: "livingroom", time: "golden", garments: [], animate: true, landscape: true, grain: false, headItem: false, face: "ear-flick" }));
  const onsenScene = sliceSvg(sceneSvg({ place: "onsen", time: "morning", garments: bareSpecs, baskets: [], animate: true, landscape: true, grain: false, headItem: false, face: "neutral" }));
  const coldScenes = {
    sleep: sliceSvg(sceneSvg({ place: "livingroom", time: "morning", garments: [], animate: true, landscape: true, grain: false, headItem: false, face: "content-sleep" })),
    look: sliceSvg(sceneSvg({ place: "livingroom", time: "morning", garments: [], animate: true, landscape: true, grain: false, headItem: false, face: "look-down" })),
    nod: sliceSvg(sceneSvg({ place: "livingroom", time: "morning", garments: [], animate: true, landscape: true, grain: false, headItem: false, face: "nod" })),
  };

  /* Opening Animation V2: 6-beat cinematic sequence tying her unfinished knitting to the 10-stop line & postcards */
  const BEATS = [
    {
      eyebrow: "Memory · Her Living Room",
      line: "She never knitted a row without singing it. One breath, one row — and she never once learned to cast off.",
      dur: 5200,
    },
    {
      eyebrow: "Her Favourite Line · 10 Stops",
      /* the designer, 2026-12-08: 「為什麼水豚會離開家 然後去尋找她 老婆婆一開始是去哪裡為什麼」, then 「改」. Where she went and
         why the judge goes after her are said here: every autumn she rode her line to her friends, and last autumn
         she did not come back (true on a second reading; her death is never said). */
      line: "Every autumn she rode her line, ten stops, to sing with old friends. The Judge kept the chair warm.",
      dur: 5200,
    },
    {
      eyebrow: "Last Winter",
      line: "Last autumn she went as always. Winter came; she did not come back. The Judge did not get up.",
      dur: 5200,
    },
    {
      eyebrow: "One Cold Morning",
      line: "Until one cold morning, a letter slipped under the door — postmarked from the mountain hot spring.",
      dur: 0,
    },
    {
      eyebrow: "A Familiar Handwriting",
      line: "It knew the handwriting at once. On the back, where to write to her.",
      dur: 0,
    },
    {
      eyebrow: "Stop 1 of 10 · Hot Spring",
      line: "So the Judge packed the basket and the unfinished rows, gathered the three cats, and set off for the first stop.",
      dur: 0,
    },
  ];

  const routeRibbon = `
    <div class="st-route-strip" id="st-route-strip" hidden>
      <p class="eyebrow">Ten Stops Along Her Line</p>
      <div class="st-route-row">
        <span class="st-r-stop">${stampSvg("onsen")}<b>1. Hot spring</b></span>
        <span class="st-r-dots">•••</span>
        <span class="st-r-stop">${stampSvg("shrine")}<b>4. Shrine</b></span>
        <span class="st-r-dots">•••</span>
        <span class="st-r-stop">${stampSvg("harbourmarket")}<b>8. Market</b></span>
        <span class="st-r-dots">•••</span>
        <span class="st-r-stop">${stampSvg("station")}<b>10. Station</b></span>
      </div>
    </div>`;

  root.innerHTML = `
    <section class="st-theater" id="st-theater" data-beat="0">
      <div class="st-stage" id="st-stage">
        <div class="st-scene warm" id="st-warm">${warmScene}</div>
        <div class="st-scene cold st-layer-off" id="st-cold">${coldScenes.sleep}</div>
        <div class="st-scene onsen st-layer-off" id="st-onsen">${onsenScene}</div>
        <div class="st-warm-glow" id="st-warm-glow"></div>
        <svg class="st-overlay" id="st-overlay" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="st-door-grad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#fff4cc" stop-opacity=".88"/>
              <stop offset="45%" stop-color="#ffe299" stop-opacity=".32"/>
              <stop offset="100%" stop-color="#ffe299" stop-opacity="0"/>
            </linearGradient>
          </defs>
          ${storyWindowSnowSvg()}
          ${storyBasketSvg()}
          ${storyKnitterSvg()}
          <g id="st-notes" transform="translate(106 334)">
            <g class="st-note"><text x="0" y="0" font-size="24" font-weight="800" fill="#bf452d" stroke="#fffdf6" stroke-width="1">♪</text></g>
            <g class="st-note n2"><text x="28" y="-14" font-size="20" font-weight="800" fill="#1d3150" stroke="#fffdf6" stroke-width=".7">♫</text></g>
            <g class="st-note n3"><text x="-18" y="-10" font-size="18" font-weight="800" fill="#d99526" stroke="#fffdf6" stroke-width=".7">♪</text></g>
          </g>
          <g id="st-cats"></g>
          <g id="st-door-light" class="st-layer-off">
            <rect x="60" y="458" width="280" height="44" fill="url(#st-door-grad)"/>
            <line x1="90" y1="497" x2="310" y2="497" stroke="#fff7d6" stroke-width="3.5" stroke-linecap="round"/>
          </g>
          <g id="st-env-slot"></g>
        </svg>
      </div>
      <div class="st-top">
        <div class="st-dots" id="st-dots">${BEATS.map((_, i) => `<button type="button" class="st-dot" data-b="${i}" aria-label="Story part ${i + 1}"></button>`).join("")}</div>
        <button type="button" class="st-skip" data-a="skip">${replay ? "Close ✕" : "Skip ›"}</button>
      </div>
      ${routeRibbon}
      <button type="button" class="st-open-pill" id="st-open-pill" hidden>✉ Tap the letter to open</button>
      <div class="st-letter-card" id="st-letter-card" hidden>
        <div class="st-let-pic">${letterSvg({ place: "onsen", special: false })}</div>
        ${p.letter.map((l) => `<p>${esc(l)}</p>`).join("")}
        <div class="st-let-ps">P.S. Bring the cats. Bring whatever is on the needles. Write back from every stop.</div>
        <div class="st-let-back"><small>On the back</small>${RETURN_ADDRESS.map((l) => `<span>${esc(l)}</span>`).join("")}</div>
      </div>
      <div class="st-caption">
        <p class="st-eyebrow" id="st-eyebrow"></p>
        <p class="st-line" id="st-line"></p>
        <div class="st-actions">
          <button type="button" class="btn primary big" id="st-next">Next</button>
        </div>
      </div>
    </section>`;

  ST = { beat: -1, timer: 0, nodes: [], coldKey: "sleep" };
  const spots = [[288, 434], [334, 446], [254, 448]];
  const renderCats = (awake, hop) => {
    const src = awake ? catsAwakeSvg : catsSleepSvg;
    const marks = !awake
      ? `<g transform="translate(310 398)"><g class="st-zzz"><text font-size="14" font-weight="800" fill="#1d3150">z</text></g><g class="st-zzz z2"><text x="12" y="-10" font-size="18" font-weight="800" fill="#1d3150">Z</text></g></g>`
      : hop ? `<g transform="translate(306 390)"><text font-size="22" font-weight="900" fill="#bf452d">!</text></g>` : "";
    return spots.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="${hop ? `st-cat-hop d${i + 1}` : ""}">${src[i]}</g></g>`).join("") + marks;
  };

  const leaveStory = () => { stopStory(); show(replay ? "settings" : "onboard", replay ? {} : { step: "mic" }); };

  const applyBeat = (b, withSound = true) => {
    if (!ST) return;
    clearTimeout(ST.timer); ST.timer = 0;
    ST.beat = b;
    const info = BEATS[b];
    $("#st-theater", root).dataset.beat = String(b);
    $("#st-eyebrow", root).textContent = info.eyebrow;
    $("#st-line", root).textContent = info.line;
    root.querySelectorAll(".st-dot").forEach((d, i) => d.classList.toggle("on", i === b));

    const coldEl = $("#st-cold", root);
    const wantCold = b <= 2 ? "sleep" : b === 3 ? "look" : "nod";
    if (ST.coldKey !== wantCold) {
      coldEl.innerHTML = coldScenes[wantCold];
      ST.coldKey = wantCold;
    }
    const isWarm = b <= 1;
    const isOnsen = b === 5;
    coldEl.classList.toggle("st-layer-off", isWarm || isOnsen);
    coldEl.classList.toggle("st-clock-spin", b === 2);
    $("#st-onsen", root).classList.toggle("st-layer-off", !isOnsen);
    $("#st-overlay", root).classList.toggle("st-layer-off", isOnsen);
    $("#st-warm-glow", root).classList.toggle("st-layer-off", !isWarm);
    $("#st-knitter", root).classList.toggle("st-faded", !isWarm);
    $("#st-snow", root).classList.toggle("st-layer-off", isWarm || isOnsen);
    $("#st-basket", root).classList.toggle("st-knitting", isWarm);
    $("#st-notes", root).classList.toggle("st-layer-off", !isWarm);
    $("#st-door-light", root).classList.toggle("st-layer-off", b !== 3);

    $("#st-cats", root).innerHTML = isWarm ? renderCats(true, false) : b === 2 ? renderCats(false, false) : renderCats(true, true);

    const envSlot = $("#st-env-slot", root);
    if (b === 3) {
      envSlot.innerHTML = `<g class="st-env" id="st-env-svg"><rect x="-42" y="-26" width="84" height="52" rx="6" fill="#fbf4e4" stroke="#262122" stroke-width="2.2"/><path d="M-40 -24 L0 6 L40 -24" fill="none" stroke="#262122" stroke-width="2" stroke-linejoin="round"/><rect x="18" y="-20" width="14" height="16" fill="#5d8ba3" stroke="#262122" stroke-width="1.3"/><circle cx="0" cy="5" r="7" fill="#bf452d" stroke="#262122" stroke-width="1.5"/></g>`;
      const envEl = $("#st-env-svg", root);
      if (envEl) envEl.onclick = (e) => { e.stopPropagation(); applyBeat(4, true); };
    } else {
      envSlot.innerHTML = "";
    }

    $("#st-route-strip", root).hidden = b !== 1;
    $("#st-open-pill", root).hidden = b !== 3;
    $("#st-letter-card", root).hidden = b !== 4;

    const nextBtn = $("#st-next", root);
    if (b < 3) {
      nextBtn.textContent = "Next";
      nextBtn.className = "btn st-ghost-btn big";
    } else if (b === 3) {
      nextBtn.textContent = "Open the letter";
      nextBtn.className = "btn primary big";
    } else if (b === 4) {
      nextBtn.textContent = "Pack the needles →";
      nextBtn.className = "btn primary big";
    } else {
      nextBtn.textContent = replay ? "Done" : "Step into Stop 1: Hot Spring →";
      nextBtn.className = "btn primary big";
    }

    if (withSound) {
      if (b === 0) playStoryMotif([69, 60, 62, 65, 67], 0.36, 0.42);
      else if (b === 1) playStoryMotif([64, 67, 69, 72], 0.34, 0.36);
      else if (b === 2) playStoryMotif([65, 60], 0.58, 0.26);
      else if (b === 3) playEnvelopeSlide();
      else if (b === 4) playStoryMotif([69, 60, 62, 65], 0.34, 0.45);
      else if (b === 5) playStoryMotif([60, 64, 67, 72], 0.28, 0.46);
    }

    if (info.dur > 0) {
      const mine = ST;
      ST.timer = setTimeout(() => { if (ST === mine && ST.beat === b) applyBeat(b + 1, true); }, info.dur);
    }
  };

  $("[data-a=skip]", root).onclick = leaveStory;
  $("#st-open-pill", root).onclick = () => applyBeat(4, true);
  $("#st-stage", root).onclick = () => {
    if (!ST) return;
    if (ST.beat < 5) applyBeat(ST.beat + 1, true);
  };
  $("#st-next", root).onclick = () => {
    if (ST.beat < 5) applyBeat(ST.beat + 1, true);
    else leaveStory();
  };
  root.querySelectorAll(".st-dot").forEach((d) => {
    d.onclick = () => applyBeat(Number(d.dataset.b), true);
  });

  applyBeat(Math.max(0, Math.min(5, initialBeat)), true);
}

/* Before the phone's own question: what the judge listens for and what it never keeps.
   After allowing the mic, ALWAYS measure the singer's vocal range first! */
function micStep(root) {
  root.innerHTML = `
    <section class="range mic-intro">
      <div class="bust">${judgeBustSvg({ face: "head-tilt", place: "onsen", time: "morning", garments: [], animate: true, headItem: false })}</div>
      <h2>The judge needs to hear you</h2>
      <p class="muted">We’ll quickly measure your comfortable voice range so every cat sings right where it feels easy.</p>
      <ul class="dots-list"><li>It listens for pitch: how high or low you sing.</li><li>Nothing is recorded.</li><li>Nothing leaves this phone.</li></ul>
      <button class="btn primary big" data-a="allow">Allow microphone &amp; measure range</button>
      <p class="muted small">Your phone will ask next. Tap “Allow”.</p>
    </section>`;
  const enterHome = () => {
    const S = app.S;
    St.readLetter(S, "onsen");
    S.onboarded = true;
    St.setFtue(S, "pick");
    app.save();
    show("home");
  };
  $("[data-a=allow]", root).onclick = async () => {
    audioContext();
    const ok = await prepareVoice();
    if (ok) return show("range", { from: "onboard" });
    micBlocked(() => show("onboard", { step: "mic" }), enterHome, "Skip for now");
  };
}

/* The microphone was refused: say how to fix it, not why. */
export function micBlocked(retry, away, awayLabel = "Home") {
  const native = isNativeIos();
  const steps = native
    ? `<ol class="fix"><li>Open iPhone <b>Settings → Longcat</b>.</li><li>Turn on <b>Microphone</b>.</li><li>Come back and tap “Try again”.</li></ol>`
    : `<ol class="fix"><li>Tap the <b>ᴀA</b> or lock icon in the address bar.</li><li>Set <b>Microphone</b> to <b>Allow</b>.</li><li>Come back and tap “Try again”.</li></ol>`;
  const el = sheet(`<h3>Singing needs the microphone</h3><p class="muted">${native ? "Microphone access is turned off in iPhone Settings." : "This page isn’t allowed to use it yet."} Nothing is recorded and nothing leaves this phone.</p>
    ${steps}
    <div class="row">${native ? `<button class="btn primary" data-a="settings">Open Settings</button><button class="btn" data-a="retry">Try again</button>` : `<button class="btn primary" data-a="retry">Try again</button>`}<button class="btn" data-a="away">${esc(awayLabel)}</button></div>
    ${app.S.dev.panel ? `<button class="btn ghost" data-a="touch">Use the touch voice (testing)</button>` : ""}`, { dismissable: false });
  const sBtn = el.querySelector("[data-a=settings]");
  if (sBtn) sBtn.onclick = () => nativeOpenSettings();
  el.querySelector("[data-a=retry]").onclick = () => { closeSheet(true); retry(); };
  el.querySelector("[data-a=away]").onclick = () => { closeSheet(true); away(); };
  const t = el.querySelector("[data-a=touch]");
  if (t) t.onclick = () => { app.S.dev.voice = "touch"; app.save(); closeSheet(true); retry(); };
}

function letterStep(root) {
  const p = placeById("onsen");
  root.innerHTML = `
    <section class="intro letter-intro">
      <div class="letter">${letterSvg({ place: "onsen", special: false })}</div>
      <p class="eyebrow">A letter</p>
      ${p.letter.map((l) => `<p class="letter-line">${esc(l)}</p>`).join("")}
      <p class="muted">When the morning’s three garments are on, a letter invites the judge to sit somewhere new.</p>
      <button class="btn primary big" data-a="go">Go and sit there</button>
    </section>`;
  $("[data-a=go]", root).onclick = () => {
    St.readLetter(app.S, "onsen");
    app.S.onboarded = true;
    app.save();
    show("home");
  };
}

function render(root, { step = "welcome", beat = 0, replay = false } = {}) {
  if (step !== "story") stopStory();
  if (step === "story") return storyStep(root, beat, replay);
  if (step === "letter") return letterStep(root);
  if (step === "mic") return micStep(root);
  welcome(root);
}
app.screens.onboard = { render, fullscreen: true, leave: stopStory };

/* ---------- the range finder ---------- */
let RF = null;
const SIM = { low: 47.3, high: 66.2 }; // what the automatic test voices "sing"

function rangeRender(root, { from = "onboard" } = {}) {
  RF = { from, phase: "low", hold: createHold(), lowHold: null, raf: 0, t0: now(), last: now(), wait: 0, phaseAt: 0 };
  root.innerHTML = `
    <section class="range">
      <p class="eyebrow" id="rf-step">Your range · lowest ● → highest ○</p>
      <h2 id="rf-title">Sing your lowest comfortable note</h2>
      <p class="muted" id="rf-hint">On “ah”, hold it for two seconds. No need to be loud.</p>
      <div class="ring" id="rf-pad">
        <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="84" class="ring-bg"/><circle cx="100" cy="100" r="84" class="ring-fg" id="rf-ring" transform="rotate(-90 100 100)" stroke-dasharray="0 600"/></svg>
        <div class="ring-note"><b id="rf-note">–</b><span id="rf-sub">sing when ready</span></div>
      </div>
      <p class="muted small">Your voice becomes pitch numbers on this device. Nothing is recorded and nothing leaves it.</p>
      <div class="row"><button class="btn ghost" data-a="skip">${from === "onboard" ? "Skip for now, use the default" : "Cancel"}</button></div>
    </section>`;
  const finishToHome = () => {
    const S = app.S;
    St.readLetter(S, "onsen");
    S.onboarded = true;
    St.setFtue(S, "pick");
    app.save();
    warmTakeAudio({ place: "onsen", time: "morning", zone: "bottom", step: 1, seed: "onsen.morning.bottom" });
    show("home");
  };
  $("[data-a=skip]", root).onclick = () => { stopRange(); from === "onboard" ? finishToHome() : show("settings"); };
  const pad = $("#rf-pad", root);
  pad.addEventListener("pointerdown", (e) => { if (app.S.dev.voice !== "touch") return; touchVoice.down = true; touchVoice.midi = RF.phase === "low" ? 47 : 66; pad.setPointerCapture(e.pointerId); });
  pad.addEventListener("pointerup", () => { touchVoice.down = false; });
  prepareVoice().then((ok) => {
    if (!RF) return;
    if (!ok) {
      $("#rf-hint").textContent = "This needs the microphone. Allow it, or skip and measure later in Settings.";
      micBlocked(() => show("range", { from }), () => { stopRange(); from === "onboard" ? show("onboard", { step: "letter" }) : show("settings"); }, from === "onboard" ? "Skip for now" : "Settings");
      return;
    }
    RF.last = now();
    tick();
  });
}

function simVoice(t) {
  const v = app.S.dev.voice;
  if (["god", "tufty", "human", "slide", "half"].includes(v)) return { midi: SIM[RF.phase] + Math.sin(t * 7) * 0.08, conf: 0.95 };
  /* a voice that keeps slipping between the note and the semitone above: must still land the hold */
  if (v === "wobbly") return { midi: SIM[RF.phase] + (Math.sin(t * 5) > 0.2 ? 1 : 0) + Math.sin(t * 23) * 0.15, conf: 0.9 };
  return readVoice(t, null, null);
}

function tick() {
  if (!RF) return;
  const t = now();
  rangeFrame(Math.max(0, Math.min(0.1, t - RF.last)));
  RF && (RF.last = t);
  if (RF && RF.phase !== "done") RF.raf = requestAnimationFrame(tick);
}

export function rangeFrame(dt) {
  if (!RF || RF.phase === "done") return;
  RF.clock = (RF.clock || 0) + dt;
  /* fifteen seconds without catching a note: skipping becomes the main button */
  if (RF.clock - RF.phaseAt > 15 && !RF.hold.caught) document.querySelector("[data-a=skip]")?.classList.replace("ghost", "primary");
  if (RF.wait > 0) { RF.wait -= dt; if (RF.wait <= 0) nextPhase(); return; }
  const f = simVoice(RF.clock);
  feedHold(RF.hold, f, RF.clock);
  const note = document.getElementById("rf-note"), sub = document.getElementById("rf-sub"), ring = document.getElementById("rf-ring");
  if (note) note.textContent = f && f.conf >= 0.5 ? noteName(f.midi) : "–";
  const p = Math.min(1, RF.hold.held / HOLD_SECONDS);
  if (ring) ring.setAttribute("stroke-dasharray", `${(2 * Math.PI * 84 * p).toFixed(1)} 600`);
  if (sub) sub.textContent = RF.hold.caught ? "got it" : f && f.conf >= 0.5 ? `${RF.hold.held.toFixed(1)} s, keep holding` : "sing when ready";
  if (RF.hold.caught) { chime([523, 659]); RF.wait = 0.8; }
}

function nextPhase() {
  if (RF.phase === "low") {
    RF.lowHold = RF.hold.caught;
    RF.phase = "high";
    RF.hold = createHold();
    RF.phaseAt = RF.clock;
    document.querySelector("[data-a=skip]")?.classList.replace("primary", "ghost");
    document.getElementById("rf-step").textContent = "Your range · lowest ✓ → highest ●";
    document.getElementById("rf-title").textContent = "Now your highest note, without straining";
    document.getElementById("rf-hint").textContent = "“ah” again, two seconds. Don’t push.";
    document.getElementById("rf-ring").setAttribute("stroke-dasharray", "0 600");
    return;
  }
  const range = rangeFrom(RF.lowHold, RF.hold.caught);
  const S = app.S;
  S.settings.range = range;
  S.settings.nudge = 0;
  app.save();
  /* Warm the first guided drill's demo voice right while the player views their range result! */
  warmTakeAudio({ place: "onsen", time: "morning", zone: "bottom", step: 1, seed: "onsen.morning.bottom" });
  const from = RF.from;
  stopRange();
  RF = { phase: "done" };
  chime([523, 659, 784, 1046]);
  const root = document.getElementById("screen");
  /* the range on a bar from C2 to C6 */
  const pos = (m) => Math.max(0, Math.min(100, ((m - 36) / 48) * 100)).toFixed(1);
  const okLabel = from === "onboard" ? "Step into the hot spring" : from === "warmup" ? "Keep singing · Step 2" : "OK";
  root.innerHTML = `
    <section class="range">
      <p class="eyebrow">Your range · lowest ✓ → highest ✓</p>
      <h2>Got it</h2>
      <div class="rangebar" role="img" aria-label="${noteName(range.low)} to ${noteName(range.high)}"><i style="left:${pos(range.low)}%;right:${(100 - pos(range.high)).toFixed(1)}%"></i><b style="left:${pos(range.low)}%">${noteName(range.low)}</b><b class="hi" style="left:${pos(range.high)}%">${noteName(range.high)}</b></div>
      <p>Every drill will sit inside this, a little away from the edges.</p>
      <p class="muted small">Change it any time in Settings.</p>
      <button class="btn primary big" data-a="ok">${okLabel}</button>
      <button class="btn ghost" data-a="again">Measure again</button>
    </section>`;
  root.querySelector("[data-a=ok]").onclick = () => {
    if (from === "onboard") {
      const S = app.S;
      St.readLetter(S, "onsen");
      S.onboarded = true;
      St.setFtue(S, "pick");
      app.save();
      return show("home");
    }
    if (from === "warmup") {
      const nt = St.nextTake(app.S);
      return nt ? show("take", { ctx: nt }) : show("home");
    }
    show("settings");
  };
  root.querySelector("[data-a=again]").onclick = () => show("range", { from });
}

function stopRange() {
  if (RF?.raf) cancelAnimationFrame(RF.raf);
  touchVoice.down = false;
  closeMic(); // an open microphone keeps every sound quiet on iPhone; the take opens it again when needed
  RF = null;
}

app.screens.range = { render: rangeRender, fullscreen: true, leave: () => { if (RF && RF.phase !== "done") stopRange(); } };

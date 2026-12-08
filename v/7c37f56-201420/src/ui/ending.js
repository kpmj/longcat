/* Stop 10 Terminus Playable Ending: <Cast Off> (收針)
   Five interactive beats at the end of Her Line (Train Station):
   1. Return to Sender: tap to flip a postcard from Stops 1-9 and reveal the red "RETURN TO SENDER" stamp.
   2. Her Final Letter: the Station Master hands over the last envelope she wrote before winter.
   3. Her Final Row: her row is played once to listen to, then sung stitch by stitch: un-graded, no metronome, at the
      singer's own pace (any voice lights a stitch; a stitch sung near its note turns gold, and nothing is said of
      the others). It is the row the station's hat has been practising ("Her tune, the last row"). A quiet tap
      stands in for a voice, so nobody is stuck.
   4. Cast Off Gesture: drag the final red wool loop off the bamboo needle tip, with the judge and its cats looking on.
   5. Face #13 ("tear-smile") & the 10th Postcard addressed to the friends along the line (content.js PLACES' friends).
   Until 2026-12-07 beat 3 was eight presses of a "Hum stitch" button with no melody heard first, beat 4 showed a
   needle and no judge, and the postcard named the cast of the stops of before 2026-12-06 (the designer's play-test fix). */
import { app, show, esc, $, $$ } from "./app.js";
import * as St from "../state.js";
import { sceneSvg, letterSvg, stampSvg } from "../art/index.js";
import { PLACES, ZONE_IDS, finaleMelody, RETURN_ADDRESS } from "../content.js";
import { audioContext, chime, demoNote, now } from "../audio/synth.js";
import { openMic, closeMic, readMic } from "../audio/mic.js";
import { buzz } from "./haptic.js";

/* the journey's own stops: the stops being tried after the station are no part of the story */
const ROUTE = PLACES.filter((p) => !p.trial);
/* who the tenth postcard goes to: the friend at every stop before the station, and the station master */
export function postcardFriends() {
  const names = ROUTE.slice(0, -1).map((p) => p.friend).filter(Boolean);
  const last = ROUTE[ROUTE.length - 1].friend || "the Station Master";
  return `${names.join(", ")} & ${last.replace(/^The /, "the ")}`;
}
const HUM_HOLD = 0.6;   // seconds of voice that light a stitch: about a note of her row
const NEAR_HOLD = 0.25; // seconds near the stitch's own note (any octave) that turn it gold

let END = null;

function stopEnding() {
  if (!END) return;
  if (END.raf) cancelAnimationFrame(END.raf);
  clearTimeout(END.timer);
  for (const t of END.timers || []) clearTimeout(t);
  if (END.micOn) closeMic();
  END = null;
}

function playNotes(midis, step = 0.34, vol = 0.42) {
  if (app.S?.settings?.sound === false || !audioContext()) return;
  const t0 = now() + 0.04;
  midis.forEach((m, i) => {
    const dur = i === midis.length - 1 ? 1.1 : step * 0.92;
    demoNote("musicbox", t0 + i * step, m, dur, "ah", { vol });
  });
}

function countJourneyStats(S) {
  let rows = 0, folds = 0, stops = 0;
  for (const p of ROUTE) {
    const t = St.takesAt(S, p.id);
    rows += t;
    if (t > 0) stops++;
    const m = S.months[p.id];
    if (m?.morning) {
      for (const z of ZONE_IDS) {
        for (const st of (m.morning[z] || [])) if (st?.tuft) folds++;
      }
    }
  }
  return {
    rows: Math.max(rows, 1),
    folds,
    stops: Math.max(stops, 1),
  };
}

function render(root, { replay = false } = {}) {
  stopEnding();
  const S = app.S;
  const stats = countJourneyStats(S);
  const rootMidi = Math.round(((S.settings.range?.low || 48) + (S.settings.range?.high || 67)) / 2) - 2;
  const melody = finaleMelody("station");
  const finalMidis = melody.rel.map((r) => rootMidi + r);
  const doneGarments = ZONE_IDS.map((z) => St.garmentSpec(S, "station", "golden", z));

  END = {
    beat: 0,
    flipped: false,
    noteIdx: 0,
    holdSec: 0,
    nearSec: 0,
    phase: "listen",   // beat 3: "listen" (her row is played), then "sing"
    heard: false,
    gold: [],
    timers: [],
    castPct: 0,
    castDone: false,
    micOn: false,
    raf: 0,
    timer: 0,
    lastTs: 0,
    replay,
  };

  const leave = () => {
    S.endingDone = true;
    app.save();
    stopEnding();
    show(replay ? "settings" : "home");
  };

  const paint = () => {
    if (!END) return;
    if (END.raf) { cancelAnimationFrame(END.raf); END.raf = 0; }
    if (END.micOn && (END.beat !== 2 || END.phase !== "sing")) { closeMic(); END.micOn = false; }
    if (END.beat !== 2) { for (const t of END.timers) clearTimeout(t); END.timers = []; }

    const b = END.beat;
    const dots = [0, 1, 2, 3, 4].map((i) => `<i class="${i === b ? "on" : i < b ? "done" : ""}"></i>`).join("");
    let stageHtml = "";
    let eyebrow = "";
    let title = "";
    let body = "";
    let ctaHtml = "";

    if (b === 0) {
      /* Beat 1: Station Master's Pouch & Flipped Postcards (RETURN TO SENDER) */
      eyebrow = "Stop 10 · The Station Master’s Pouch";
      title = END.flipped ? "Every postcard came back here." : "He sets a worn bundle on the bench.";
      body = END.flipped
        ? "Nine postcards, each one written back to her. Nobody came for them. He kept every one for you."
        : "The postcards you wrote back to her, from every stop. Tap the top postcard to turn it over.";
      const stamps = ROUTE.slice(0, 4).map((p) => `<span class="end-mini-st">${stampSvg(p.id)}</span>`).join("");
      stageHtml = `
        <div class="end-flip-wrap">
          <button type="button" class="end-pc-card${END.flipped ? " is-flipped" : ""}" id="end-flip" aria-label="Flip postcard over">
            <div class="end-pc-face end-pc-front">
              <div class="end-pc-pic">${sceneSvg({ place: "onsen", time: "golden", garments: doneGarments, baskets: [], animate: false, landscape: true, grain: false, headItem: true, face: "neutral" })}</div>
              <div class="end-pc-cap"><b>Hot spring · Stop 1</b><span>It wrote back to her.</span></div>
              <span class="end-tap-badge">↻ Tap to turn over</span>
            </div>
            <div class="end-pc-face end-pc-back">
              <div class="end-pc-back-top">
                <div class="end-pc-addr">
                  <small>POSTCARD</small>
                  <b>To: ${esc(RETURN_ADDRESS[0])}</b>
                  ${RETURN_ADDRESS.slice(1).map((l) => `<span>${esc(l)}</span>`).join("")}
                </div>
                <div class="end-pc-stamp">${stampSvg("onsen")}</div>
              </div>
              <div class="end-pc-msg">
                <p>“${stats.rows} rows sung across ${stats.stops} ${stats.stops === 1 ? "stop" : "stops"}.${stats.folds ? ` ${stats.folds} dropped ${stats.folds === 1 ? "stitch" : "stitches"}, kept.` : " Every stitch held warm."}”</p>
                <p class="end-sig">— Your Judge</p>
              </div>
              <div class="end-rts-stamp" aria-label="Return to sender">RETURN TO SENDER</div>
              <div class="end-stack-row" aria-hidden="true">${stamps}<span class="end-stack-more">+5 more</span></div>
            </div>
          </button>
        </div>`;
      ctaHtml = END.flipped
        ? `<button type="button" class="btn primary big" id="end-next">Take the last envelope →</button>`
        : `<button type="button" class="btn primary big" id="end-flip-btn">Turn the postcard over</button>`;
    } else if (b === 1) {
      /* Beat 2: Her Final Letter */
      eyebrow = "Kept Since Last Winter";
      title = "Her Final Letter";
      body = "";
      stageHtml = `
        <div class="end-letter-sheet">
          <div class="end-let-head">${letterSvg({ place: "station", special: false })}</div>
          <div class="end-let-body">
            <p>Dear Judge,</p>
            <p>In forty winters of knitting, I have to confess something: <b>I never once learned how to cast off.</b> I only knew how to sing another row.</p>
            <p>You are wearing everything I left on the needles. Please sing my final row for me — and slip the last stitch off the needle.</p>
            <p>I asked the station master to keep your postcards for you. They were always yours.</p>
            <p>Don’t write to me anymore. Write the tenth postcard to the friends who waited for you along the line.</p>
          </div>
        </div>`;
      ctaHtml = `<button type="button" class="btn primary big" id="end-next">🎵 Sing Her Final Row →</button>`;
    } else if (b === 2) {
      /* Beat 3: Her Final Row: listen once, then sing it stitch by stitch (un-graded, no metronome) */
      const allDone = END.noteIdx >= finalMidis.length, listening = END.phase === "listen" && !allDone;
      const golds = END.gold.filter(Boolean).length;
      eyebrow = listening ? "Her Final Row · Listen" : "No Metronome · No Scores";
      title = allDone ? "Every note of her song is warm." : listening ? "This is the row she left on the needle." : "Now sing Her Final Row";
      body = allDone
        ? (golds >= 6 ? "Sung in her own key. Only one stitch remains on the wooden needle." : "The last row is knitted. Only one stitch remains on the wooden needle.")
        : listening
          ? "The row you practised at the station. Listen to it once, all the way through."
          : "One note for each stitch, at your own pace. Each one you sing lights the next.";
      const stitches = finalMidis.map((m, i) => {
        const y = 62 - (melody.rel[i] * 3.4);
        const cls = i < END.noteIdx ? `done${END.gold[i] ? " gold" : ""}` : i === END.noteIdx && !listening ? "now" : "todo";
        return `<g class="end-st-node ${cls}" data-st="${i}" transform="translate(${36 + i * 41} ${y.toFixed(1)})">
          <circle r="13" class="end-st-ring"/>
          <text y="4" text-anchor="middle">${i < END.noteIdx ? "✓" : "♪"}</text>
        </g>`;
      }).join("");
      const pathPts = finalMidis.map((_, i) => `${36 + i * 41},${(62 - melody.rel[i] * 3.4).toFixed(1)}`).join(" L");
      stageHtml = `
        <div class="end-sing-stage">
          <div class="end-sing-judge">${sceneSvg({ place: "station", time: "golden", garments: doneGarments, baskets: [], animate: true, landscape: true, grain: false, headItem: true, face: allDone ? "pleased" : listening ? "slow-blink" : "ear-flick" })}</div>
          <svg class="end-stave" viewBox="0 0 360 96" aria-label="Her Final Row melody">
            <path d="M${pathPts}" fill="none" stroke="#d4961a" stroke-width="2.5" stroke-dasharray="4 4" opacity=".5"/>
            ${stitches}
          </svg>
          <div class="end-sing-meter"><span id="end-mic-say">${allDone ? "Final row complete ✨" : listening ? (END.heard ? "That is the whole row." : "Listening to her row…") : `Stitch ${END.noteIdx + 1} of ${finalMidis.length} · sing its note`}</span></div>
        </div>`;
      ctaHtml = allDone
        ? `<button type="button" class="btn primary big" id="end-next">Cast off the last stitch →</button>`
        : listening
          ? `<div class="row"><button type="button" class="btn" id="end-hear">▶ Hear it again</button><button type="button" class="btn primary big" id="end-ready"${END.heard ? "" : " disabled"}>🎵 Sing it →</button></div>`
          : `<div class="row"><button type="button" class="btn" id="end-hear">▶ Hear her row</button></div>
             <button type="button" class="linkish" id="end-hum-btn">Can’t sing right now? Tap for stitch ${END.noteIdx + 1}</button>`;
    } else if (b === 3) {
      /* Beat 4: Interactive Finger "Cast Off" Gesture */
      eyebrow = "The Final Stitch · Cast Off";
      title = END.castDone ? "Cast off. Clean and warm." : "Slide the last loop off the needle";
      body = END.castDone
        ? "For the first time in forty winters, the row is finished."
        : "Drag the glowing red loop gently to the right, past the tip of the bamboo needle.";
      const loopX = 96 + END.castPct * 188;
      const tailEnd = 290 + END.castPct * 32;
      stageHtml = `
        <div class="end-cast-judge" id="end-cast-judge">${sceneSvg({ place: "station", time: "golden", garments: doneGarments, baskets: [], animate: true, landscape: true, grain: false, headItem: true, face: END.castDone ? "pleased" : "ear-flick" })}</div>
        <div class="end-cast-stage" id="end-cast-pad">
          <svg viewBox="0 24 360 180" class="end-cast-svg" aria-label="Knitting needle cast off gesture">
            <rect y="24" width="360" height="180" rx="18" fill="#f7eedb"/>
            <!-- Soft finished red knitted fabric hanging down -->
            <path d="M46 112 Q118 104 196 112 L188 192 Q118 198 52 190 Z" fill="#bf452d" stroke="#3e2a3c" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M56 130 Q120 124 186 130 M56 150 Q120 144 185 150 M56 170 Q120 164 184 170" fill="none" stroke="#f6efe0" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>
            <!-- Bamboo knitting needle -->
            <line x1="28" y1="104" x2="278" y2="104" stroke="#3e2a3c" stroke-width="12" stroke-linecap="round"/>
            <line x1="28" y1="104" x2="278" y2="104" stroke="#e5c896" stroke-width="7.5" stroke-linecap="round"/>
            <circle cx="28" cy="104" r="9" fill="#bf452d" stroke="#3e2a3c" stroke-width="2"/>
            <!-- Guide arrow -->
            ${!END.castDone ? `<path d="M134 56 H276 M266 46 L278 56 L266 66" fill="none" stroke="#c9862a" stroke-width="3" stroke-dasharray="5 5" stroke-linecap="round" stroke-linejoin="round" opacity=".82"/>` : ""}
            <!-- Trailing wool thread -->
            <path d="M188 112 Q${(188 + loopX) / 2} ${END.castDone ? 104 : 84} ${loopX.toFixed(1)} 104 Q${(loopX + tailEnd) / 2} 122 ${tailEnd.toFixed(1)} 114" fill="none" stroke="#bf452d" stroke-width="5" stroke-linecap="round"/>
            <!-- Draggable final stitch loop -->
            <g id="end-loop-handle" transform="translate(${loopX.toFixed(1)} 104)">
              <circle r="${END.castDone ? 12 : 20}" fill="${END.castDone ? "#bf452d" : "#fff6cf"}" stroke="${END.castDone ? "#3e2a3c" : "#bf452d"}" stroke-width="3.5"/>
              ${END.castDone
                ? `<text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#fffdf6">✓</text>`
                : `<text y="5" text-anchor="middle" font-size="15" font-weight="900" fill="#bf452d">→</text>`}
            </g>
            ${END.castDone ? `<g fill="#f4b93c"><circle cx="288" cy="70" r="5"/><circle cx="314" cy="96" r="4"/><circle cx="268" cy="138" r="4.5"/><circle cx="308" cy="132" r="3.5"/></g>` : ""}
          </svg>
          <p class="end-cast-hint">${END.castDone ? "Knot tied · The scarf is complete." : "← Drag the loop to the right →"}</p>
        </div>`;
      ctaHtml = END.castDone
        ? `<button type="button" class="btn primary big" id="end-next">Turn her letter over →</button>`
        : `<button type="button" class="btn big" id="end-cast-tap">Slip the last stitch off →</button>`;
    } else {
      /* Beat 5: Face #13 ("tear-smile") + Back of Letter P.S. + 10th Postcard to the Nine Friends */
      eyebrow = "Face #13 · End of the Line";
      title = "The Judge smiles through a single tear.";
      body = "";
      stageHtml = `
        <div class="end-final-wrap">
          <div class="end-final-art">${sceneSvg({ place: "station", time: "golden", garments: doneGarments, baskets: [], animate: true, landscape: true, grain: false, headItem: true, face: "tear-smile" })}</div>
          <div class="end-ps-card">
            <span class="eyebrow">Back of Her Letter</span>
            <p>“P.S. The face you are making right now is number thirteen.”</p>
          </div>
          <div class="end-tenth-card">
            <span class="end-tenth-st">${stampSvg("station")}</span>
            <div>
              <b>Postcard #10 · Sent along her line</b>
              <small>To: ${esc(postcardFriends())}.</small>
            </div>
          </div>
        </div>`;
      ctaHtml = `<button type="button" class="btn primary big" id="end-finish">${replay ? "Back to Settings" : "Return to the Station"}</button>`;
    }

    root.innerHTML = `
      <section class="end-screen">
        <div class="end-top">
          <div class="dots">${dots}</div>
          <button type="button" class="linkish" id="end-skip">${replay ? "Close" : "Skip"}</button>
        </div>
        <div class="end-stage">${stageHtml}</div>
        <div class="end-foot">
          <p class="eyebrow">${esc(eyebrow)}</p>
          <h2>${esc(title)}</h2>
          ${body ? `<p class="muted">${esc(body)}</p>` : ""}
          <div class="end-cta">${ctaHtml}</div>
        </div>
      </section>`;

    $("#end-skip", root).onclick = leave;

    if (b === 0) {
      const doFlip = () => {
        if (END.flipped) return;
        END.flipped = true;
        buzz("light");
        playNotes([64, 60], 0.45, 0.34);
        paint();
      };
      $("#end-flip", root).onclick = doFlip;
      const fb = $("#end-flip-btn", root);
      if (fb) fb.onclick = doFlip;
      const nx = $("#end-next", root);
      if (nx) nx.onclick = () => { END.beat = 1; playNotes([67, 64, 60], 0.32, 0.34); paint(); };
    } else if (b === 1) {
      $("#end-next", root).onclick = () => { END.beat = 2; paint(); };
    } else if (b === 2) {
      const allDone = () => END.noteIdx >= finalMidis.length;
      const stepSec = Math.max(0.6, melody.dur || 0.76);
      const clearTimers = () => { for (const t of END.timers) clearTimeout(t); END.timers = []; $$(".end-st-node.lit", root).forEach((g) => g.classList.remove("lit")); };
      /* her row, played through once: each stitch glows as its note sounds */
      const hearRow = (then) => {
        clearTimers();
        /* while the game plays her row itself, the microphone's stitches wait: the loudspeaker is not the singer */
        END.deafUntil = performance.now() + finalMidis.length * stepSec * 1000 + 700;
        playNotes(finalMidis, stepSec, 0.46);
        finalMidis.forEach((_, i) => END.timers.push(setTimeout(() => {
          if (!END || END.beat !== 2) return;
          $$(".end-st-node.lit", root).forEach((g) => g.classList.remove("lit"));
          const g = $(`.end-st-node[data-st="${i}"]`, root);
          if (g) g.classList.add("lit");
        }, 40 + i * stepSec * 1000)));
        END.timers.push(setTimeout(() => {
          if (!END || END.beat !== 2) return;
          $$(".end-st-node.lit", root).forEach((g) => g.classList.remove("lit"));
          if (then) then();
        }, 40 + finalMidis.length * stepSec * 1000 + 500));
      };
      const advanceNote = (near = false) => {
        if (!END || END.beat !== 2 || END.phase !== "sing" || allDone()) return;
        clearTimers();
        const m = finalMidis[END.noteIdx];
        END.gold[END.noteIdx] = !!near;
        playNotes([m], 0.35, 0.34);
        END.deafUntil = performance.now() + 520; // the stitch's own note is not the next stitch's voice
        buzz("light");
        END.noteIdx++;
        END.holdSec = 0;
        END.nearSec = 0;
        if (allDone()) {
          if (END.micOn) { closeMic(); END.micOn = false; }
          paint();
          /* the whole row once more, as one phrase: what was just knitted */
          END.timers.push(setTimeout(() => { if (END && END.beat === 2) { playNotes(finalMidis, stepSec * 0.8, 0.46); chime([523, 659, 784, 1046]); } }, 520));
          return;
        }
        paint();
      };
      const hear = $("#end-hear", root);
      if (hear) hear.onclick = () => hearRow(() => { if (END.phase === "listen" && !END.heard) { END.heard = true; paint(); } });
      const ready = $("#end-ready", root);
      if (ready) ready.onclick = () => { clearTimers(); END.phase = "sing"; paint(); };
      const hb = $("#end-hum-btn", root);
      if (hb) hb.onclick = () => advanceNote(false);
      const nx = $("#end-next", root);
      if (nx) nx.onclick = () => { clearTimers(); END.beat = 3; paint(); };
      /* arriving: her row plays by itself, and Sing waits for its end */
      if (END.phase === "listen" && !END.heard && !END.timers.length) hearRow(() => { END.heard = true; paint(); });

      /* The gentle listener (no grade): any steady voice lights the stitch; a voice near the stitch's own note, in
         any octave, for a moment turns it gold. Nothing is said about a stitch that is not gold. */
      if (END.phase === "sing" && !allDone()) {
        const startLoop = () => {
          END.lastTs = performance.now();
          const tick = (ts) => {
            if (!END || END.beat !== 2 || END.phase !== "sing" || allDone()) return;
            const dt = Math.min(0.1, (ts - END.lastTs) / 1000);
            END.lastTs = ts;
            const f = ts < (END.deafUntil || 0) ? null : readMic();
            if (f && f.conf >= 0.45 && (f.rms || 0) > 0.008) {
              END.holdSec += dt;
              if (Number.isFinite(f.midi)) {
                const off = ((((f.midi - finalMidis[END.noteIdx]) % 12) + 18) % 12) - 6;
                if (Math.abs(off) <= 1) END.nearSec += dt;
              }
              const say = $("#end-mic-say", root);
              if (say) say.textContent = `Listening… stitch ${END.noteIdx + 1} is warming up`;
              if (END.holdSec >= HUM_HOLD) return advanceNote(END.nearSec >= NEAR_HOLD);
            } else {
              END.holdSec = Math.max(0, END.holdSec - dt * 0.6);
            }
            END.raf = requestAnimationFrame(tick);
          };
          END.raf = requestAnimationFrame(tick);
        };
        if (END.micOn) startLoop();
        else openMic().then((ok) => { if (ok && END && END.beat === 2 && END.phase === "sing") { END.micOn = true; startLoop(); } }).catch(() => {});
      }
    } else if (b === 3) {
      const completeCast = () => {
        if (!END || END.castDone) return;
        END.castPct = 1;
        END.castDone = true;
        buzz("success");
        playNotes([60, 64, 67, 72], 0.24, 0.46);
        paint(); // the judge, looking on above the needle, is pleased now
      };
      const pad = $("#end-cast-pad", root);
      if (pad && !END.castDone) {
        let dragging = false;
        const updateFromEvent = (e) => {
          const rect = pad.getBoundingClientRect();
          const x = (e.clientX - rect.left) / Math.max(1, rect.width);
          const p = Math.max(0, Math.min(1, (x - 0.24) / 0.56));
          END.castPct = Math.max(END.castPct, p);
          const h = $("#end-loop-handle", root);
          if (h) h.setAttribute("transform", `translate(${(96 + END.castPct * 188).toFixed(1)} 104)`);
          if (END.castPct >= 0.92) { dragging = false; completeCast(); }
        };
        pad.addEventListener("pointerdown", (e) => { dragging = true; try { pad.setPointerCapture(e.pointerId); } catch {} updateFromEvent(e); });
        pad.addEventListener("pointermove", (e) => { if (dragging) updateFromEvent(e); });
        pad.addEventListener("pointerup", () => { dragging = false; });
      }
      const tapBtn = $("#end-cast-tap", root);
      if (tapBtn) tapBtn.onclick = completeCast;
      const nx = $("#end-next", root);
      if (nx) nx.onclick = () => { END.beat = 4; S.endingDone = true; app.save(); playNotes([67, 64, 62, 60, 64, 67, 72], 0.34, 0.44); paint(); };
    } else {
      $("#end-finish", root).onclick = leave;
    }
  };

  paint();
}

app.screens.ending = { render, fullscreen: true, leave: stopEnding };

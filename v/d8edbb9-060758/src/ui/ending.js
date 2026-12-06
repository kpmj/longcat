/* Stop 10 Terminus Playable Ending: <Cast Off> (收針)
   Five interactive beats at the end of Her Line (Train Station):
   1. Return to Sender: tap to flip a postcard from Stops 1-9 and reveal the red "RETURN TO SENDER" stamp.
   2. Her Final Letter: the Station Master hands over the last envelope she wrote before winter.
   3. Her Final Row: an un-graded, no-metronome, pressure-free 8-note sing-along (works with live mic OR tap-to-hum).
   4. Cast Off Gesture: drag the final red wool loop off the bamboo needle tip to finish the scarf.
   5. Face #13 ("tear-smile") & the 10th Postcard addressed to all nine friends along the line. */
import { app, show, esc, $, $$ } from "./app.js";
import * as St from "../state.js";
import { sceneSvg, letterSvg, stampSvg } from "../art/index.js";
import { PLACES, ZONE_IDS, finaleMelody } from "../content.js";
import { audioContext, chime, demoNote, now } from "../audio/synth.js";
import { openMic, closeMic, readMic } from "../audio/mic.js";
import { buzz } from "./haptic.js";

let END = null;

function stopEnding() {
  if (!END) return;
  if (END.raf) cancelAnimationFrame(END.raf);
  clearTimeout(END.timer);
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
  for (const p of PLACES) {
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
    if (END.micOn && END.beat !== 2) { closeMic(); END.micOn = false; }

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
        ? "Nine postcards, addressed home — every one returned, every one kept safe in his pouch."
        : "The postcards you sent home along her line. Tap the top postcard to turn it over.";
      const stamps = PLACES.slice(0, 4).map((p) => `<span class="end-mini-st">${stampSvg(p.id)}</span>`).join("");
      stageHtml = `
        <div class="end-flip-wrap">
          <button type="button" class="end-pc-card${END.flipped ? " is-flipped" : ""}" id="end-flip" aria-label="Flip postcard over">
            <div class="end-pc-face end-pc-front">
              <div class="end-pc-pic">${sceneSvg({ place: "onsen", time: "golden", garments: doneGarments, baskets: [], animate: false, landscape: true, grain: false, headItem: true, face: "neutral" })}</div>
              <div class="end-pc-cap"><b>Hot spring · Stop 1</b><span>It wrote a postcard home.</span></div>
              <span class="end-tap-badge">↻ Tap to turn over</span>
            </div>
            <div class="end-pc-face end-pc-back">
              <div class="end-pc-back-top">
                <div class="end-pc-addr">
                  <small>POSTCARD</small>
                  <b>To: The Knitter</b>
                  <span>Home</span>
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
            <p>Don’t write to me anymore. Write the tenth postcard to the friends who waited for you along the line.</p>
          </div>
        </div>`;
      ctaHtml = `<button type="button" class="btn primary big" id="end-next">🎵 Sing Her Final Row →</button>`;
    } else if (b === 2) {
      /* Beat 3: Playable Un-Graded Final Row */
      eyebrow = "No Metronome · No Scores";
      title = END.noteIdx >= finalMidis.length ? "Every note of her song is warm." : "Sing or hum Her Final Row";
      body = END.noteIdx >= finalMidis.length
        ? "The last row is knitted. Only one stitch remains on the wooden needle."
        : "Hum gently at your own pace — every breath lights up the next golden stitch.";
      const stitches = finalMidis.map((m, i) => {
        const y = 62 - (melody.rel[i] * 3.4);
        const cls = i < END.noteIdx ? "done" : i === END.noteIdx ? "now" : "todo";
        return `<g class="end-st-node ${cls}" transform="translate(${36 + i * 41} ${y.toFixed(1)})">
          <circle r="13" class="end-st-ring"/>
          <text y="4" text-anchor="middle">${i < END.noteIdx ? "✓" : "♪"}</text>
        </g>`;
      }).join("");
      const pathPts = finalMidis.map((_, i) => `${36 + i * 41},${(62 - melody.rel[i] * 3.4).toFixed(1)}`).join(" L");
      stageHtml = `
        <div class="end-sing-stage">
          <div class="end-sing-judge">${sceneSvg({ place: "station", time: "golden", garments: doneGarments, baskets: [], animate: true, landscape: true, grain: false, headItem: true, face: END.noteIdx >= finalMidis.length ? "pleased" : "ear-flick" })}</div>
          <svg class="end-stave" viewBox="0 0 360 96" aria-label="Her Final Row melody">
            <path d="M${pathPts}" fill="none" stroke="#d4961a" stroke-width="2.5" stroke-dasharray="4 4" opacity=".5"/>
            ${stitches}
          </svg>
          <div class="end-sing-meter"><span id="end-mic-say">${END.noteIdx >= finalMidis.length ? "Final row complete ✨" : `Stitch ${END.noteIdx + 1} of ${finalMidis.length} · hum with your voice or tap below`}</span></div>
        </div>`;
      ctaHtml = END.noteIdx >= finalMidis.length
        ? `<button type="button" class="btn primary big" id="end-next">Cast off the last stitch →</button>`
        : `<div class="row"><button type="button" class="btn primary big" id="end-hum-btn">🎵 Hum stitch ${END.noteIdx + 1} / ${finalMidis.length}</button></div>`;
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
        <div class="end-cast-stage" id="end-cast-pad">
          <svg viewBox="0 0 360 220" class="end-cast-svg" aria-label="Knitting needle cast off gesture">
            <rect width="360" height="220" rx="18" fill="#f7eedb"/>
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
              <small>To: Snow Monkey, Songbirds, Old Squirrel, Bus Driver, Librarian, Hermit Crab, Carrier Pigeon, Egg-Cake Auntie &amp; the Station Master.</small>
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
      const advanceNote = () => {
        if (!END || END.beat !== 2 || END.noteIdx >= finalMidis.length) return;
        const m = finalMidis[END.noteIdx];
        playNotes([m], 0.35, 0.45);
        buzz("light");
        END.noteIdx++;
        END.holdSec = 0;
        if (END.noteIdx >= finalMidis.length) {
          chime([523, 659, 784, 1046]);
          if (END.micOn) { closeMic(); END.micOn = false; }
        }
        paint();
      };
      const hb = $("#end-hum-btn", root);
      if (hb) hb.onclick = advanceNote;
      const nx = $("#end-next", root);
      if (nx) nx.onclick = () => { END.beat = 3; paint(); };

      /* Live gentle mic listener (zero grading: any comfortable voiced hum advances stitch by stitch) */
      if (END.noteIdx < finalMidis.length) {
        const startLoop = () => {
          END.lastTs = performance.now();
          const tick = (ts) => {
            if (!END || END.beat !== 2 || END.noteIdx >= finalMidis.length) return;
            const dt = Math.min(0.1, (ts - END.lastTs) / 1000);
            END.lastTs = ts;
            const f = readMic();
            if (f && f.conf >= 0.45 && (f.rms || 0) > 0.008) {
              END.holdSec += dt;
              const say = $("#end-mic-say", root);
              if (say) say.textContent = `Listening… stitch ${END.noteIdx + 1} warming up`;
              if (END.holdSec >= 0.45) return advanceNote();
            } else {
              END.holdSec = Math.max(0, END.holdSec - dt * 0.6);
            }
            END.raf = requestAnimationFrame(tick);
          };
          END.raf = requestAnimationFrame(tick);
        };
        if (END.micOn) startLoop();
        else openMic().then((ok) => { if (ok && END && END.beat === 2) { END.micOn = true; startLoop(); } }).catch(() => {});
      }
    } else if (b === 3) {
      const completeCast = () => {
        if (!END || END.castDone) return;
        END.castPct = 1;
        END.castDone = true;
        buzz("success");
        playNotes([60, 64, 67, 72], 0.24, 0.46);
        paint();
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

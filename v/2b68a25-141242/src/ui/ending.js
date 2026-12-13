/* Stop 10 Terminus Playable Ending: <Cast Off> (收針)
   Six beats at the end of her line (Train Station). The story is content.js PLACES' "the story in one sentence"; the designer
   chose every part of this on the board docs/design/longcat-story-line (2026-12-08: 「三題都甲」) and asked for the
   red wool (「在最後一站拿到他要的東西然後 把他拿到的東西加進每封信 代表老婆婆」).
   1. Her knitting bag: on the bench, where it has sat since last autumn (the station master's letter: "I have not
      moved it", so his white glove dusts it off and does not set it down); opened, a red scarf
      on the needles, one row short. The station master is never drawn whole.
   2. Her row counter (the monkey's thing of hers, ride 1): the rows the player really sang. She never learned to
      cast off; the judge is wearing everything she left on the needles; one row is left.
   3. Her Final Row: her row is played once to listen to, then sung stitch by stitch: un-graded, no metronome, at the
      singer's own pace (any voice lights a stitch; a stitch sung near its note turns gold, and nothing is said of
      the others). It is the row the station's hat has been practising ("Her tune, the last row"). A quiet tap
      stands in for a voice, so nobody is stuck.
   4. The last stitch: no demo and no note to match, because nobody ever heard her cast off. Any note, held, slides
      the loop off the needle; the judge opens its mouth for the first time. A finger can slide it too.
   5. Face #13 ("tear-smile"); what was left of her red wool, the judge keeps.
   6. The way home, on her own unused return ticket: at each of the nine platforms the judge ties a length of her
      red wool round that friend's card and gives it back, which is how they are told; then home, and the next
      autumn's letters are for the judge.
   Until 2026-12-08 beat 1 was a pouch of the judge's own postcards stamped RETURN TO SENDER, beat 2 her last letter
   (she had planned the journey), beat 4 a finger only, and beat 5 carried her P.S. and a tenth postcard. the designer chose
   the story in which she planned nothing and nobody posts anything. Her death is never said in words, and every
   line stays true read again. */
import { app, show, esc, $, $$ } from "./app.js";
import * as St from "../state.js";
import { sceneSvg, stampSvg } from "../art/index.js";
import { PICTURES, picture } from "../art/pictures.js";
import { benchShot, thingSvg } from "../art/print/ride.js";
import { PLACES, ZONE_IDS, finaleMelody } from "../content.js";
import { audioContext, chime, demoNote, now } from "../audio/synth.js";
import { openMic, closeMic, readMic } from "../audio/mic.js";
import { buzz } from "./haptic.js";

/* the journey's own stops: the stops being tried after the station are no part of the story */
const ROUTE = PLACES.filter((p) => !p.trial);
/* the nine friends who handed over a card for her, in the order the train passes them going home */
export const cardFriends = () => ROUTE.slice(0, -1).reverse();
const HUM_HOLD = 0.6;   // seconds of voice that light a stitch: about a note of her row
const NEAR_HOLD = 0.25; // seconds near the stitch's own note (any octave) that turn it gold
export const LAST_HOLD = 1.6; // seconds of any voice that slide the last stitch off

const RED = "#bf452d", KEY = "#3e2a3c";
/* Her things here are GPT's pictures, picked by the designer on the page tools/art/sets/ending-things.json (2026-12-09):
   PICTURES.ride.knitting, .card and .chair (her bag is benchShot's). Each drawing in code that stood here before
   stays as its picture's stand-in (END_DRAWN, the page's "現在的"). */
const EP = PICTURES.ride || {};
/* what is in her bag: the scarf on the needle, the wool it is knitted from */
const scarfDrawn = () => `<svg viewBox="0 0 200 92" aria-hidden="true">
  <rect x="1" y="1" width="198" height="90" rx="12" fill="#f7eedb" stroke="${KEY}" stroke-width="1.6"/>
  <path d="M30 28 Q80 24 132 28 L128 80 Q80 84 34 80 Z" fill="${RED}" stroke="${KEY}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M35 42 Q80 38 129 42 M35 55 Q80 51 128 55 M35 68 Q80 64 127 68" fill="none" stroke="#f6efe0" stroke-width="1.3" opacity=".55" stroke-linecap="round"/>
  <line x1="16" y1="26" x2="152" y2="26" stroke="${KEY}" stroke-width="7" stroke-linecap="round"/>
  <line x1="16" y1="26" x2="152" y2="26" stroke="#e5c896" stroke-width="4.4" stroke-linecap="round"/>
  <circle cx="16" cy="26" r="5.5" fill="${RED}" stroke="${KEY}" stroke-width="1.4"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${33 + i * 11} 30a4.6 7 0 0 1 9.2 0" fill="none" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" transform="translate(0 -3)"/>`).join("")}
  <path d="M131 30 Q150 34 161 52" fill="none" stroke="${RED}" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="172" cy="64" r="15" fill="${RED}" stroke="${KEY}" stroke-width="1.6"/><path d="M161 58q11 -6 22 3M160 66q12 -4 24 5M165 75q7 -2 14 0" fill="none" stroke="#e8846c" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;
/* the picture of it lies on the same cream card, 180 of its 200 units wide, the card as tall as the picture asks */
const KNIT_W = 180, KNIT_PAD = 9;
export const scarfSvg = () => {
  const p = EP.knitting;
  if (!p) return scarfDrawn();
  const ih = (KNIT_W * p.h) / p.w, ch = ih + 2 * KNIT_PAD;
  return `<svg viewBox="0 0 200 ${ch.toFixed(1)}" aria-hidden="true"><rect x="1" y="1" width="198" height="${(ch - 2).toFixed(1)}" rx="12" fill="#f7eedb" stroke="${KEY}" stroke-width="1.6"/>${picture(p, (200 - KNIT_W) / 2, KNIT_PAD, KNIT_W, ih.toFixed(1))}</svg>`;
};
/* a friend's card for her; `wool`: a length of her red wool tied round it */
const cardDrawn = (wool) => `<svg viewBox="-25 -18 50 36" aria-hidden="true">
  <rect x="-22" y="-14" width="44" height="28" rx="2.5" fill="#fffaf0" stroke="#c9b991" stroke-width="1.2"/>
  <path d="M-15 -6h15M-15 -1h19M-15 4h11" stroke="#d9ccb2" stroke-width="1.5" stroke-linecap="round"/>
  ${wool ? `<path d="M-22 1H22M9 -14V14" stroke="${RED}" stroke-width="2"/><path d="M9 1q-8 -10 -12 -4q-2 5 12 4q8 -10 12 -4q2 5 -12 4" fill="${RED}" stroke="#8f2f1f" stroke-width=".8"/><path d="M9 1l-5 9M9 1l6 8" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/>` : ""}
</svg>`;
/* the card tied with her wool is the picture; a card without it (nothing shows one now) is still the drawing */
export const cardSvg = (wool) => (wool && EP.card
  ? `<svg viewBox="0 0 ${EP.card.w} ${EP.card.h}" aria-hidden="true">${picture(EP.card, 0, 0, EP.card.w, EP.card.h)}</svg>`
  : cardDrawn(wool));
/* her chair at home, the finished scarf hung over its back */
const chairDrawn = () => `<svg viewBox="0 0 44 54" class="end-chair" aria-hidden="true">
  <path d="M11 5V51M33 5V51M11 18H33M11 46H33" fill="none" stroke="#7a5236" stroke-width="3" stroke-linecap="round"/>
  <rect x="7" y="29" width="30" height="6" rx="2" fill="#a9834c" stroke="#7a5236" stroke-width="1.2"/>
  <path d="M6 7Q22 2 38 7V13Q22 8 6 13Z" fill="${RED}" stroke="#8f2f1f" stroke-width="1"/>
  <path d="M5 9h8v24h-8z" fill="${RED}" stroke="#8f2f1f" stroke-width="1"/><path d="M6.5 33v4M9 33v4M11.500 33v4" stroke="${RED}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M31 9h8v13h-8z" fill="${RED}" stroke="#8f2f1f" stroke-width="1"/><path d="M32.500 22v4M35 22v4M37.500 22v4" stroke="${RED}" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M6 16h6M6 23h6M32 15h6" stroke="#f6efe0" stroke-width="1" opacity=".55"/>
</svg>`;
export const chairSvg = () => (EP.chair
  ? `<svg viewBox="0 0 ${EP.chair.w} ${EP.chair.h}" class="end-chair" aria-hidden="true">${picture(EP.chair, 0, 0, EP.chair.w, EP.chair.h)}</svg>`
  : chairDrawn());
/* the drawings alone, for the page they were chosen against (tools/art/claude/ending-things.mjs) */
export const END_DRAWN = { scarf: scarfDrawn, card: cardDrawn, chair: chairDrawn };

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
    opened: false,     // beat 1: her bag has been opened
    noteIdx: 0,
    holdSec: 0,
    nearSec: 0,
    phase: "listen",   // beat 3: "listen" (her row is played), then "sing"
    heard: false,
    gold: [],
    timers: [],
    castPct: 0,
    castDone: false,
    singSec: 0,        // beat 4: how long a voice has been held
    sung: [],          // beat 4: the notes heard, so the row can end on the one that was sung
    home: 0,           // beat 6: 0 the platforms, 1 the cards given back, 2 home
    micOn: false,
    raf: 0,
    timer: 0,
    lastTs: 0,
    replay,
  };
  /* the note the last stitch was sung on, brought into the music box's middle; a finger's stitch ends on C */
  const sungMidi = () => {
    const a = END.sung.slice().sort((x, y) => x - y);
    let m = a.length ? Math.round(a[a.length >> 1]) : 60;
    while (m > 66) m -= 12;
    while (m < 55) m += 12;
    return m;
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
    const micWanted = (END.beat === 2 && END.phase === "sing") || (END.beat === 3 && !END.castDone);
    if (END.micOn && !micWanted) { closeMic(); END.micOn = false; }
    if (END.beat !== 2) { for (const t of END.timers) clearTimeout(t); END.timers = []; }

    const b = END.beat;
    const dots = [0, 1, 2, 3, 4, 5].map((i) => `<i class="${i === b ? "on" : i < b ? "done" : ""}"></i>`).join("");
    let stageHtml = "";
    let eyebrow = "";
    let title = "";
    let body = "";
    let ctaHtml = "";

    if (b === 0) {
      /* Beat 1: her knitting bag, on the bench since last autumn */
      eyebrow = "Stop 10 · The Bench";
      title = END.opened ? "A red scarf on the needles. One row short." : "A white glove dusts off her knitting bag.";
      body = END.opened ? "" : "It has sat on this bench since last autumn. He has not moved it.";
      stageHtml = `
        <button type="button" class="end-bench${END.opened ? " is-open" : ""}" id="end-bag" aria-label="Her knitting bag${END.opened ? ", open" : ". Open it"}">
          ${benchShot({ hand: !END.opened })}
          ${END.opened ? `<span class="end-inside">${scarfSvg()}</span>` : `<span class="end-tap-badge">Tap the bag to open</span>`}
        </button>`;
      ctaHtml = END.opened
        ? `<button type="button" class="btn primary big" id="end-next">Her row counter →</button>`
        : `<button type="button" class="btn primary big" id="end-open-btn">Open her bag</button>`;
    } else if (b === 1) {
      /* Beat 2: her row counter, and the rows that were really sung */
      eyebrow = "Her Row Counter";
      title = `${stats.rows} ${stats.rows === 1 ? "row" : "rows"}.`;
      body = [
        "In forty winters she never learned to cast off. She only knew how to sing another row.",
        "The Judge is wearing everything she left on the needles. One row is left.",
      ];
      stageHtml = `
        <div class="end-count">
          <div class="end-count-pic">${thingSvg("counter")}</div>
          <p>Sung across ${stats.stops} ${stats.stops === 1 ? "stop" : "stops"}.${stats.folds ? ` ${stats.folds} dropped ${stats.folds === 1 ? "stitch" : "stitches"}, kept.` : " Every stitch held warm."}</p>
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
      /* Beat 4: the last stitch. Every row of the game was sung after a demo; this stitch has none and no note to
         match, because nobody ever heard her cast off. Any note, held, slides the loop off: the judge, silent all
         the way, opens its mouth (the "yawn" face is its only open one). A finger can slide it too. */
      eyebrow = "The Last Stitch";
      title = END.castDone ? "Cast off. Clean and warm." : "Nobody ever heard her cast off.";
      body = END.castDone
        ? "For the first time in forty winters, the row is finished."
        : "So there is nothing to listen to first. The Judge opens its mouth. Sing one note, any note, and hold it.";
      const loopX = 96 + END.castPct * 188;
      const tailEnd = 290 + END.castPct * 32;
      stageHtml = `
        <div class="end-cast-judge" id="end-cast-judge">${sceneSvg({ place: "station", time: "golden", garments: doneGarments, baskets: [], animate: true, landscape: true, grain: false, headItem: true, face: END.castDone ? "pleased" : "yawn" })}</div>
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
          <p class="end-cast-hint">${END.castDone ? "Knot tied · The scarf is complete." : "Any note at all · hold it"}</p>
        </div>`;
      ctaHtml = END.castDone
        ? `<button type="button" class="btn primary big" id="end-next">Look at the Judge →</button>`
        : `<button type="button" class="linkish" id="end-cast-tap">Can’t sing right now? Slide the loop off</button>`;
    } else if (b === 4) {
      /* Beat 5: Face #13 ("tear-smile"), and the wool that is left */
      eyebrow = "Face #13 · End of the Line";
      title = "The Judge smiles through a single tear.";
      body = "What was left of her red wool, the Judge kept.";
      stageHtml = `
        <div class="end-final-wrap">
          <div class="end-final-art big">${sceneSvg({ place: "station", time: "golden", garments: doneGarments, baskets: [], animate: true, landscape: true, grain: false, headItem: true, face: "tear-smile" })}</div>
        </div>`;
      ctaHtml = `<button type="button" class="btn primary big" id="end-next">Ride home →</button>`;
    } else {
      /* Beat 6: the way home. The nine platforms in the order the train passes them; then each friend's card, her
         red wool tied round it, given back; then home, and the next autumn */
      const h = END.home;
      eyebrow = h < 2 ? "The Way Home" : "Home";
      title = h === 0 ? "It rode home on her return ticket." : h === 1 ? "It tied a length of her red wool round every card." : "At home it hung the scarf on her chair.";
      body = h === 0 ? "At every platform, someone was waiting to ask." : h === 1 ? "Then it gave each one back. Nobody asked after that." : "The next autumn the letters came again. They were for the Judge. Each was tied with red wool.";
      stageHtml = h < 2
        ? `<div class="end-home${h === 1 ? " is-giving" : ""}">${cardFriends().map((p, i) => `<div class="end-plat" style="--i:${i}"><span class="end-plat-st">${stampSvg(p.id)}</span><span class="end-plat-card">${h === 1 ? cardSvg(true) : ""}</span><small>${esc(p.friend || p.name)}</small></div>`).join("")}</div>`
        : `<div class="end-final-wrap is-home">
            <div class="end-final-art big">${sceneSvg({ place: "livingroom", time: "golden", garments: doneGarments, animate: true, landscape: true, grain: false, headItem: false, face: "content-sleep" })}</div>
            <div class="end-letters" aria-hidden="true">${chairSvg()}${[0, 1, 2].map(() => cardSvg(true)).join("")}</div>
          </div>`;
      ctaHtml = h < 2
        ? `<button type="button" class="btn primary big" id="end-next">${h === 0 ? "Give the cards back →" : "Go home →"}</button>`
        : `<button type="button" class="btn primary big" id="end-finish">${replay ? "Back to Settings" : "Return to the Station"}</button>`;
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
          ${[].concat(body || []).map((l) => `<p class="muted">${esc(l)}</p>`).join("")}
          <div class="end-cta">${ctaHtml}</div>
        </div>
      </section>`;

    $("#end-skip", root).onclick = leave;

    if (b === 0) {
      const open = () => {
        if (END.opened) return;
        END.opened = true;
        buzz("light");
        playNotes([64, 60], 0.45, 0.34);
        paint();
      };
      $("#end-bag", root).onclick = open;
      const ob = $("#end-open-btn", root);
      if (ob) ob.onclick = open;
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
      /* what the game itself was playing a moment ago (her row, once more) is not the singer */
      if (!END.castStarted) { END.castStarted = true; END.deafUntil = performance.now() + 900; }
      const completeCast = () => {
        if (!END || END.castDone) return;
        END.castPct = 1;
        END.castDone = true;
        buzz("success");
        /* the row ends on the note that was sung: its chord, on that note */
        const m = sungMidi();
        playNotes([m, m + 4, m + 7, m + 12], 0.24, 0.46);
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
      /* The voice: any note at all, LAST_HOLD seconds of it, slides the loop off. No demo is played first and
         there is no note to match. Nothing can go wrong here: a breath in the middle does not start it over, and
         the loop never slides back. */
      if (!END.castDone) {
        const startLoop = () => {
          END.lastTs = performance.now();
          const tick = (ts) => {
            if (!END || END.beat !== 3 || END.castDone) return;
            const dt = Math.min(0.1, (ts - END.lastTs) / 1000);
            END.lastTs = ts;
            const fr = ts < (END.deafUntil || 0) ? null : readMic();
            if (fr && fr.conf >= 0.45 && (fr.rms || 0) > 0.008) {
              END.singSec += dt;
              if (Number.isFinite(fr.midi)) END.sung.push(fr.midi);
              const pct = Math.min(1, END.singSec / LAST_HOLD);
              if (pct > END.castPct) {
                END.castPct = pct;
                const h = $("#end-loop-handle", root);
                if (h) h.setAttribute("transform", `translate(${(96 + END.castPct * 188).toFixed(1)} 104)`);
              }
              if (END.singSec >= LAST_HOLD) return completeCast();
            }
            END.raf = requestAnimationFrame(tick);
          };
          END.raf = requestAnimationFrame(tick);
        };
        if (END.micOn) startLoop();
        else openMic().then((ok) => { if (ok && END && END.beat === 3 && !END.castDone) { END.micOn = true; startLoop(); } }).catch(() => {});
      }
      const tapBtn = $("#end-cast-tap", root);
      if (tapBtn) tapBtn.onclick = completeCast;
      const nx = $("#end-next", root);
      if (nx) nx.onclick = () => { END.beat = 4; S.endingDone = true; app.save(); playNotes([67, 64, 62, 60, 64, 67, 72], 0.34, 0.44); paint(); };
    } else if (b === 4) {
      $("#end-next", root).onclick = () => { END.beat = 5; END.home = 0; paint(); };
    } else {
      const nx = $("#end-next", root);
      if (nx) nx.onclick = () => {
        END.home++;
        paint();
        /* nine cards, one after another: a soft note each */
        if (END.home === 1) [60, 62, 64, 67, 69, 72, 74, 76, 79].forEach((m, i) => END.timers.push(setTimeout(() => { if (END && END.beat === 5 && END.home === 1) { playNotes([m], 0.3, 0.24); buzz("light"); } }, 380 + i * 340)));
        else playNotes([67, 64, 62, 60], 0.36, 0.36);
      };
      const fin = $("#end-finish", root);
      if (fin) fin.onclick = leave;
    }
  };

  paint();
}

app.screens.ending = { render, fullscreen: true, leave: stopEnding };

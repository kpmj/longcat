/* The reset beat (design doc section 3): when the third garment of a time is finished, five things happen in
   order, each one putting something away rather than taking it: the postcard is taken, the sky changes, the
   three cats climb down into a basket, the judge looks down at itself and raises a brow, and the three are back
   (since 2026-11-15 a place has three singers all day long, so it is the same three after a nap, not new ones).
   Since 2026-11-14 the middle of it moves (the scene options leaving / react / paws / arriving, see
   docs/art-style.md): the cats let go one by one and run to the basket; the judge, with nothing on, feels a
   breeze, holds its tummy and raises one eyebrow as if that was the plan. Cute, never rude: it is a capybara
   without its hat. */
import { app, show, esc, $ } from "./app.js";
import * as St from "../state.js";
import { sceneSvg, postcardSvg } from "../art/index.js";
import { TIME_IDS, ZONE_IDS, PLACE_IDS, END_ID, OPEN_AFTER, timeById, placeById, onHerLine } from "../content.js";
import { chime } from "../audio/synth.js";
import { openCard } from "./album.js";
import { revealItem, itemLine } from "./prize.js";
import { openUnlockSheet } from "./unlock.js";
import { openLetter } from "./places.js";

function render(root, { place, time }) {
  const S = app.S, real = app.real();
  St.ensureTimeCards(S, place, real);
  app.save();
  const sky = time || St.skyOf(S, place);
  const card = St.monthOf(S, place).cards.find((c) => c.kind === "time") || St.monthOf(S, place).cards[0];
  const p = placeById(place);
  const done = ZONE_IDS.map((z) => St.garmentSpec(S, place, sky, z));
  const special = St.visiting(S);
  const base = { place, special, animate: true, cushion: null, landscape: true, headItem: true };
  const reveal = !St.itemSeen(S, place);
  /* the next stop of this save's journey: after the station there is none, unless the stops being tried are on */
  const ids = St.placeIds(S), nextPlace = ids[ids.indexOf(place) + 1] || null;
  /* the story ends at the station, whatever stops are being tried after it (content.js END_ID) */
  const atEnd = place === END_ID, isEnd = atEnd || !nextPlace;
  const beats = [
    {
      cap: `${p.name} complete — all three garments are on, and a postcard is tucked into your album.`,
      html: card ? postcardSvg({ ...St.cardScene(S, card), caption: card.caption, title: p.name, dateLabel: St.monthLabel(card.date) }) : sceneSvg({ ...base, time: sky, garments: done, baskets: [] }),
      card: !!card,
    },
    {
      /* "The Judge wears all three", not "All three are on": a stop's `at` may itself begin with "on" (the
         sunflower hill, the cloud bridge), and the line read "on on" (the designer, 2026-12-08: 「修」) */
      cap: atEnd ? "All ten stops complete." : isEnd ? "Every stop on the map is complete." : `The Judge wears all three ${p.at}.`,
      scene: { ...base, time: sky, garments: done, baskets: [], face: St.tutorialDone(S) ? "content-sleep" : "pleased", headItem: true },
      end: true,
      reveal,
    },
  ];
  let k = 0;
  const paint = () => {
    const b = beats[k];
    root.innerHTML = `
      <div class="beat-stage${b.card ? " is-card" : ""}">${b.html || sceneSvg(b.scene)}</div>
      <div class="beat-foot">
        <p class="beat-cap">${esc(b.cap)}</p>
        ${b.end && p.nextHook ? `<p class="muted">${esc(p.nextHook)}</p>` : ""}
        ${b.end && nextPlace && !atEnd ? `<p class="muted">✉ ${onHerLine(nextPlace) ? "A letter for her" : "A letter"} has arrived: <b>${esc(placeById(nextPlace).name)}</b> is now open!</p>` : ""}
        <div class="dots">${beats.map((_, i) => `<i class="${i === k ? "on" : ""}"></i>`).join("")}</div>
        ${b.card ? `<button class="btn ghost tight" data-a="share">Share or save this postcard</button>` : ""}
        ${b.end
          ? `<div class="row">${nextPlace && !atEnd ? `<button class="btn primary" data-a="travel">${St.isPlacePaywalled(S, nextPlace) ? `Unlock ${esc(placeById(nextPlace).name)} →` : `✉ Open the letter →`}</button>` : atEnd ? `<button class="btn primary" data-a="ending">Open her knitting bag →</button>` : ""}<button class="btn" data-a="wardrobe">Mix a postcard</button></div>
             <button class="linkish stop-here" data-a="home">Stay at ${esc(p.name)}</button>`
          : `<button class="btn primary" data-a="next">Next</button>`}
      </div>`;
    if (b.reveal) {
      b.reveal = false;
      St.seeItem(S, place);
      app.save();
      const stage = $(".beat-stage", root);
      if (revealItem(stage)) setTimeout(() => { const c = $(".beat-cap", root); if (c && stage.isConnected) c.textContent = `All three are on. ${itemLine(stage)}`; }, 1150);
    }
    const finishBeat = () => { St.markBeatSeen(S, place, sky); app.save(); };
    const n = $("[data-a=next]", root);
    if (n) n.onclick = () => { k++; paint(); };
    const sh = $("[data-a=share]", root);
    if (sh && card) sh.onclick = () => openCard(card);
    const tr = $("[data-a=travel]", root);
    /* The next stop's letter is read before leaving (the designer, 2026-12-08: 「修」): this button used to go at once and
       mark the letter read, so its words and the return address on its back were never seen. The letter's own
       "Go there" does the going (places.js travel: the ride the first time, then Home). A stop that needs the
       pass asks for it first, then shows the letter. */
    if (tr && nextPlace) tr.onclick = () => {
      finishBeat();
      if (St.isPlacePaywalled(S, nextPlace)) return openUnlockSheet({ targetPlace: nextPlace, onUnlock: () => openLetter(nextPlace) });
      openLetter(nextPlace);
    };
    const endBtn = $("[data-a=ending]", root);
    if (endBtn) endBtn.onclick = () => { finishBeat(); show("ending"); };
    const w = $("[data-a=wardrobe]", root);
    if (w) w.onclick = () => { finishBeat(); show("wardrobe", { tab: "dress" }); };
    const h = $("[data-a=home]", root);
    if (h) h.onclick = () => { finishBeat(); show("home"); };
  };
  chime([523, 659, 784, 1046]);
  paint();
}

app.screens.beat = { render, fullscreen: true };

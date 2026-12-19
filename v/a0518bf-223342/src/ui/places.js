/* Illustrated 10-stop Journey Map ("Her Line") & letters: opens from the map pill at the top left of Home.
   Shows all 10 stops along her line in order (Onsen -> Station), highlights where the judge is now and what the
   exact next stop is, and lets the player tap any of the 10 stops to inspect progress, travel, read letters, or
   preview upcoming stops. Unfinished stops keep everything; "not visited yet", never "missed". */
import { app, show, sheet, closeSheet, esc, $, $$, toast } from "./app.js";
import * as St from "../state.js";
import { placeThumbSvg, letterSvg, guestSvg, journeyMapBgSvg, stampSvg, faceIconSvg, MAP_W, MAP_NODES, mapHeight } from "../art/index.js";
import { NEWYEAR_LETTER, VISITORS, ZONES, STEPS, placeById, stageOf, rideInto, onHerLine, HER_NAME } from "../content.js";
import { openUnlockSheet, journeyPrice } from "./unlock.js";
import { arriveAt } from "./ride.js";

/* the stops this save's journey has: the ten of her line, and the five being tried only under Dev tools → Review stops */
const stops = () => St.placeList(app.S);
/* a stop being tried after the station says so, in place of its act */
const actOf = (place) => (placeById(place).trial ? "Further stops · trial" : ACT_NAME[stageOf(place)] || "");
const ACT_NAME = {
  1: "Act I · Warm-up",
  2: "Act II · The Coast Road",
  3: "Act III · Sea & Harbour",
  4: "Act IV · The Summit",
};

export function openPlaces() {
  const PLACES = stops(), MAP_H = mapHeight(PLACES.length);
  const S = app.S, real = app.real();
  St.keepVisit(S, real);
  const opened = St.openedPlaces(S);
  const unread = St.unreadLetters(S);
  const nx = St.nextOpening(S);
  const waiting = St.placeWaiting(S, S.here);
  const doneCount = PLACES.filter((p) => St.garmentsDone(S, p.id) >= 3).length;
  const nextIndex = nx ? PLACES.findIndex((p) => p.id === nx.place) : -1;

  /* Top "Next stop" spotlight banner: always shows what is next at a glance without scrolling */
  let spotlight = "";
  if (waiting) {
    const wp = placeById(waiting), wi = PLACES.findIndex((x) => x.id === waiting) + 1;
    const paywalled = St.isPlacePaywalled(S, waiting);
    spotlight = `<div class="jmap-next-card ready">
      <span class="jmap-mini-stamp">${stampSvg(waiting)}</span>
      <div class="jmap-next-info">
        <span class="eyebrow">${paywalled ? "Full Journey · " : "Next stop ready · "}Stop ${wi} of ${PLACES.length}</span>
        <b>${esc(wp.name)}</b>
        <small>${paywalled ? `Unlock Stops 2–${PLACES.length} + Little Otter (${journeyPrice()})` : esc(wp.friend || wp.seat)}</small>
      </div>
      <button class="btn primary small" data-go-next="${waiting}">${paywalled ? "Unlock" : unread.includes(waiting) ? "Open ✉" : "Go →"}</button>
    </div>`;
  } else if (nx) {
    const np = placeById(nx.place), ni = PLACES.findIndex((x) => x.id === nx.place) + 1;
    const prev = placeById(nx.after);
    const totalNeeded = STEPS * 3;
    const doneSteps = Math.max(0, totalNeeded - nx.left);
    const pct = Math.round((doneSteps / totalNeeded) * 100);
    spotlight = `<button class="jmap-next-card" data-preview="${nx.place}" aria-label="Next stop: ${esc(np.name)}, stop ${ni} of ${PLACES.length}">
      <span class="jmap-mini-stamp">${stampSvg(nx.place)}</span>
      <div class="jmap-next-info">
        <span class="eyebrow">Next stop · Stop ${ni} of ${PLACES.length}</span>
        <b>${esc(np.name)}</b>
        <small>Finish ${esc(prev.name)} (${doneSteps}/${totalNeeded} steps · ${nx.left} to go)</small>
        <span class="jmap-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
      </div>
      <span class="jmap-chev" aria-hidden="true">›</span>
    </button>`;
  } else {
    /* no stop is left to open. Her line is finished only when the last stop's three garments are on: until then
       the card names the last stop and what is left there (it said "finished" on arriving, which was not true) */
    const last = PLACES[PLACES.length - 1], left = 3 - St.garmentsDone(S, last.id);
    spotlight = left > 0
      ? `<div class="jmap-next-card">
      <span class="jmap-mini-stamp">${stampSvg(last.id)}</span>
      <div class="jmap-next-info">
        <span class="eyebrow">Last stop · Stop ${PLACES.length} of ${PLACES.length}</span>
        <b>${esc(last.name)}</b>
        <small>${onHerLine(last.id) ? `Left on her needles here: ${left}` : `${left} of 3 garments to go`}</small>
      </div>
    </div>`
      : `<div class="jmap-next-card complete">
      <span class="jmap-mini-stamp">${stampSvg(last.id)}</span>
      <div class="jmap-next-info">
        <span class="eyebrow">All ${PLACES.length} stops complete</span>
        <b>Her line is finished</b>
        <small>Revisit any stop on the map anytime.</small>
      </div>
    </div>`;
  }

  const visit = !S.visit ? "" : `<button class="place-row visit" data-letter="${esc(S.visit)}">
      <span class="thumb guest">${guestSvg("dragon")}</span>
      <span class="pinfo"><b>New Year visit</b><span>Four guests are here all January. Any of them will sing a garment.</span></span>
      ${unread.includes(S.visit) ? '<span class="badge env">✉</span>' : ""}
    </button>`;

  /* 10 interactive stop pins overlaid on the illustrated woodblock trail map */
  const nodes = PLACES.map((p, i) => {
    const pt = MAP_NODES[i] || { x: 180, y: 74 + i * 76, side: i % 2 ? "left" : "right" };
    const isOpen = opened.includes(p.id);
    const isHere = S.here === p.id;
    const isNext = nx && nx.place === p.id;
    const isWait = waiting === p.id;
    const n = St.garmentsDone(S, p.id);
    const isDone = n >= 3;
    const hasLetter = unread.includes(p.id);
    const cls = [
      "jmap-node",
      `side-${pt.side}`,
      isHere ? "is-here" : "",
      isDone ? "is-done" : "",
      isOpen ? "is-open" : "is-locked",
      isNext || isWait ? "is-next" : "",
    ].filter(Boolean).join(" ");

    const pips = isOpen
      ? `<span class="jmap-pips" aria-hidden="true">${[0, 1, 2].map((k) => `<i${k < n ? ' class="on"' : ""}></i>`).join("")}</span>`
      : "";

    const tag = isHere
      ? `<span class="jmap-tag here">Here</span>`
      : isWait
        ? `<span class="jmap-tag next">Ready</span>`
        : isNext
          ? `<span class="jmap-tag next">Next</span>`
          : isDone
            ? `<span class="jmap-tag done">✓ 3/3</span>`
            : "";

    const sub = isHere
      ? `${n >= 3 ? "All 3 garments on" : `${n} / 3 garments`}`
      : isDone
        ? `${p.friend || "Complete"}`
        : isOpen
          ? (St.takesAt(S, p.id) ? `${n} / 3 garments` : "Not visited yet")
          : isNext
            ? `${nx.left} ${nx.left === 1 ? "step" : "steps"} to unlock`
            : (p.friend || `Stop ${i + 1}`);

    const leftPct = ((pt.x / MAP_W) * 100).toFixed(2);
    const topPct = ((pt.y / MAP_H) * 100).toFixed(2);
    const labelState = isHere ? "Current stop" : isDone ? "Completed" : isOpen ? "Open" : isNext ? "Next stop" : "Locked";

    return `<button class="${cls}" style="left:${leftPct}%;top:${topPct}%" data-map-place="${p.id}" aria-label="Stop ${i + 1} of ${PLACES.length}: ${esc(p.name)}. ${labelState}.">
      <span class="jmap-pin">
        <span class="jmap-stamp">${stampSvg(p.id)}</span>
        <span class="jmap-num">${i + 1}</span>
        ${isHere ? `<span class="jmap-pawn" aria-hidden="true">${faceIconSvg("neutral")}</span>` : ""}
        ${hasLetter ? `<span class="jmap-env" aria-hidden="true">✉</span>` : isDone ? `<span class="jmap-check" aria-hidden="true">✓</span>` : ""}
      </span>
      <span class="jmap-card">
        <span class="jmap-card-top"><em class="jmap-stop-no">Stop ${i + 1}</em>${tag}</span>
        <b>${esc(p.name)}</b>
        <small>${esc(sub)}</small>
        ${pips}
      </span>
    </button>`;
  }).join("");

  const stitchDots = PLACES.map((p) => {
    const isDone = St.garmentsDone(S, p.id) >= 3;
    const isHere = S.here === p.id;
    const isOpen = opened.includes(p.id);
    return `<i class="${isDone ? "done" : isHere ? "here" : isOpen ? "open" : ""}" title="${esc(p.name)}"></i>`;
  }).join("");

  const root = sheet(`
    <div class="jmap-head">
      <div>
        <p class="eyebrow">Her Line · ${PLACES.length} Stops</p>
        <h3>Journey Map</h3>
        ${St.cardsForHer(S) ? `<p class="jmap-cards">Cards for her: <b>${St.cardsForHer(S)}</b></p>` : ""}
      </div>
      <div class="jmap-count">
        <b>${doneCount} / ${PLACES.length}</b>
        <span>completed</span>
      </div>
    </div>
    <div class="jmap-track" aria-hidden="true">${stitchDots}</div>
    ${spotlight}
    ${visit}
    <div class="jmap" role="region" aria-label="Journey map" style="aspect-ratio:${MAP_W} / ${MAP_H}">
      <div class="jmap-bg" aria-hidden="true">${journeyMapBgSvg({ unlockedCount: opened.length, nextIndex, count: PLACES.length })}</div>
      <div class="jmap-nodes">${nodes}</div>
    </div>
    <p class="sub">${!St.canTravel(S) ? "Finish your first garment at the hot spring, then you can travel anywhere that’s open." : `Tap any of the ${PLACES.length} stops to travel, read its letter, or peek ahead.`}</p>
    <button class="btn" data-a="close">Close</button>`, { tall: true });

  $("[data-a=close]", root).onclick = () => closeSheet();

  const vb = $(".place-row[data-letter]", root);
  if (vb) vb.onclick = () => openLetter(vb.dataset.letter);

  const goNextBtn = $("[data-go-next]", root);
  if (goNextBtn) goNextBtn.onclick = () => {
    const target = goNextBtn.dataset.goNext;
    if (St.isPlacePaywalled(S, target)) return openUnlockSheet({ targetPlace: target, onUnlock: () => travel(target) });
    if (unread.includes(target)) return openLetter(target);
    closeSheet(true);
    travel(target);
  };

  const prevBtn = $("[data-preview]", root);
  if (prevBtn) prevBtn.onclick = () => openFuturePlace(prevBtn.dataset.preview);

  $$("[data-map-place]", root).forEach((b) => (b.onclick = () => {
    const place = b.dataset.mapPlace;
    if (!opened.includes(place)) return openFuturePlace(place);
    if (unread.includes(place)) return openLetter(place);
    openPlace(place);
  }));

  /* Gently scroll the current stop (and the next stop below it) into view once the sheet slides in */
  requestAnimationFrame(() => {
    const focus = $(".jmap-node.is-here", root) || $(".jmap-node.is-next", root);
    if (focus && typeof focus.scrollIntoView === "function") {
      try { focus.scrollIntoView({ block: "center", behavior: "instant" }); } catch { /* ignore in JSDOM/older browsers */ }
    }
  });
}

/* Detail card for an opened stop (including the current stop, with a shortcut to Skies or Travel). */
function openPlace(place) {
  const PLACES = stops(), MAP_H = mapHeight(PLACES.length);
  const S = app.S, p = placeById(place), here = S.here === place;
  const idx = PLACES.findIndex((x) => x.id === place) + 1;
  const canGo = place === "onsen" || St.canTravel(S), visited = St.takesAt(S, place) > 0;
  const doneCount = St.garmentsDone(S, place);
  const row = `<span class="wlab">Knits</span>${ZONES.map((z) => {
    const n = St.progress(S, place, "morning", z.id);
    return `<i class="${n >= STEPS ? "done" : n > 0 ? "part" : ""}">${n >= STEPS ? "✓" : n > 0 ? `${n}/${STEPS}` : ""}</i>`;
  }).join("")}`;
  const el = sheet(`
    <div class="phead">
      <span class="thumb">${placeThumbSvg(place, St.skyOf(S, place))}</span>
      <div>
        <p class="eyebrow">Stop ${idx} of ${PLACES.length} · ${esc(actOf(place))}</p>
        <h3>${esc(p.name)}</h3>
        <p class="muted small">${esc(p.friend ? `${p.friend} · ${p.seat}` : p.seat[0].toUpperCase() + p.seat.slice(1))}.</p>
      </div>
    </div>
    <div class="nine"><span></span>${ZONES.map((z) => `<b>${z.name}</b>`).join("")}${row}</div>
    <p class="muted small">${here ? "The judge is sitting here now." : !visited ? `Nothing sung here yet. ${esc(placeById(S.here).name)} keeps everything while you’re away.` : `${doneCount} of 3 garments complete. Everything here waits for you.`}</p>
    ${!canGo ? `<p class="muted small">Finish your first garment at the hot spring, then you can go.</p>` : ""}
    <div class="row">
      ${here
        ? `<button class="btn" data-a="skies">Sky &amp; time</button>${place === "station" && (doneCount >= 3 || S.endingDone) ? `<button class="btn primary" data-a="ending">✉ 〈Cast Off〉</button>` : `<button class="btn primary" data-a="map">← Map</button>`}`
        : `<button class="btn primary" data-a="go" ${canGo ? "" : "disabled"}>${St.isPlacePaywalled(S, place) ? `Unlock (${journeyPrice()})` : "Go there"}</button><button class="btn" data-a="map">← Map</button>`}
    </div>
    ${rideInto(place) && St.rideSeen(S, place) ? `<button class="linkish ride-again" data-a="ride">▶ The way here, again</button>` : ""}`);
  const go = el.querySelector("[data-a=go]");
  if (go) go.onclick = () => {
    if (St.isPlacePaywalled(S, place)) return openUnlockSheet({ targetPlace: place, onUnlock: () => travel(place) });
    closeSheet(true);
    travel(place);
  };
  const sk = el.querySelector("[data-a=skies]");
  if (sk) sk.onclick = () => { closeSheet(true); app.screens.home.openTimes(); };
  const en = el.querySelector("[data-a=ending]");
  if (en) en.onclick = () => { closeSheet(true); show("ending", { replay: false }); };
  const mp = el.querySelector("[data-a=map]");
  if (mp) mp.onclick = () => openPlaces();
  /* the ride into this stop again (ui/ride.js); it ends where the player is */
  const rd = el.querySelector("[data-a=ride]");
  if (rd) rd.onclick = () => { closeSheet(true); show("ride", { to: place }); };
}

/* Preview card for the Next Stop or any future locked stop along the 10-stop journey. */
function openFuturePlace(place) {
  const PLACES = stops(), MAP_H = mapHeight(PLACES.length);
  const S = app.S, p = placeById(place);
  const idx = PLACES.findIndex((x) => x.id === place);
  const nx = St.nextOpening(S);
  const isNext = nx && nx.place === place;
  const prev = idx > 0 ? PLACES[idx - 1] : null;
  const totalNeeded = STEPS * 3;
  const doneSteps = isNext ? Math.max(0, totalNeeded - nx.left) : 0;
  const pct = Math.round((doneSteps / totalNeeded) * 100);
  const el = sheet(`
    <div class="phead future-head">
      <span class="jmap-preview-stamp">${stampSvg(place)}</span>
      <div>
        <p class="eyebrow">${isNext ? "Next stop · " : ""}Stop ${idx + 1} of ${PLACES.length} · ${esc(actOf(place))}</p>
        <h3>${esc(p.name)}</h3>
        <p class="muted small">${esc(p.friend ? `Waiting here: ${p.friend}` : p.seat)}</p>
      </div>
    </div>
    ${isNext
      ? `<div class="jmap-unlock-box">
          <p><b>How to unlock:</b> Finish all 3 garments ${esc(placeById(nx.after).at)}.</p>
          <span class="jmap-bar"><i style="width:${pct}%"></i></span>
          <small class="muted">${doneSteps} / ${totalNeeded} steps done · ${nx.left} ${nx.left === 1 ? "step" : "steps"} to go</small>
        </div>`
      : `<div class="jmap-unlock-box">
          <p><b>Ahead on her line:</b> Opens right after you finish all 3 garments ${prev ? esc(prev.at) : "at the previous stop"}.</p>
          <small class="muted">Stop ${idx + 1} of ${PLACES.length} · ${esc(p.seat[0].toUpperCase() + p.seat.slice(1))}.</small>
        </div>`}
    <div class="row">
      <button class="btn primary" data-a="map">← Back to map</button>
      <button class="btn" data-a="close">Close</button>
    </div>`);
  el.querySelector("[data-a=map]").onclick = () => openPlaces();
  el.querySelector("[data-a=close]").onclick = () => closeSheet();
}

function travel(place) {
  const S = app.S;
  if (place !== "onsen" && !St.canTravel(S)) return toast("Finish your first garment at the hot spring first");
  if (St.isPlacePaywalled(S, place)) return openUnlockSheet({ targetPlace: place, onUnlock: () => travel(place) });
  /* the ride there, the first time (ui/ride.js), then Home */
  if (St.goTo(S, place)) { app.save(); arriveAt(place); }
}

/* A letter: two lines, and a choice. On her line it is a friend's letter to her (content.js PLACES). Reading it
   never moves the player. */
export function openLetter(place) {
  const PLACES = stops(), MAP_H = mapHeight(PLACES.length);
  if (!place) return;
  if (St.isVisitLetter(place)) return openVisitLetter(place);
  const S = app.S, p = placeById(place), special = false;
  const lines = p.letter;
  const canGo = place === "onsen" || St.canTravel(S);
  const el = sheet(`
    <div class="letter">${letterSvg({ place, special, to: onHerLine(place) ? HER_NAME : "" })}</div>
    <p class="eyebrow">${onHerLine(place) ? "A letter for her" : "A letter"} · Stop ${PLACES.findIndex((x) => x.id === place) + 1} of ${PLACES.length}</p>
    ${lines.map((l) => `<p class="letter-line">${esc(l)}</p>`).join("")}
    <div class="row">${S.here === place ? `<button class="btn primary" data-a="stay">OK</button>` : `<button class="btn primary" data-a="go" ${canGo ? "" : "disabled"}>Go there</button><button class="btn" data-a="stay">Stay here for now</button>`}</div>
    ${canGo ? "" : `<p class="muted small">Finish your first garment at the hot spring, then you can go.</p>`}`, { onClose: () => { St.readLetter(S, place); app.save(); refreshBadge(); } });
  St.readLetter(S, place);
  app.save();
  const go = el.querySelector("[data-a=go]");
  if (go) go.onclick = () => { closeSheet(true); travel(place); };
  el.querySelector("[data-a=stay]").onclick = () => { closeSheet(true); refreshBadge(); };
}

/* The visit's letter: who has come and what they will do. It asks nothing; the one button leads to Dress up, where
   a guest can be put on a garment, and the other shuts it. */
function openVisitLetter(id) {
  const S = app.S, kind = String(id).split("-")[0];
  const el = sheet(`
    <div class="letter">${letterSvg({ place: S.here, special: true })}</div>
    <p class="eyebrow">A letter</p>
    ${NEWYEAR_LETTER.map((l) => `<p class="letter-line">${esc(l)}</p>`).join("")}
    <div class="guests">${(VISITORS[kind] || []).map((a) => guestSvg(a)).join("")}</div>
    <div class="row"><button class="btn primary" data-a="stay">OK</button><button class="btn" data-a="dress">Dress up</button></div>
    <p class="muted small">Nothing waits on them. The cats sing as always, and the guests go home when January ends.</p>`, { onClose: () => { St.readLetter(S, id); app.save(); refreshBadge(); } });
  St.readLetter(S, id);
  app.save();
  el.querySelector("[data-a=stay]").onclick = () => { closeSheet(true); refreshBadge(); };
  el.querySelector("[data-a=dress]").onclick = () => { closeSheet(true); show("wardrobe", { tab: "dress" }); };
}

function refreshBadge() {
  if (app.screen === "home") show("home", { noAutoPick: true });
}

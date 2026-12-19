/* Home: the judge where it is now, wearing what has been sung. The picture fills the
   whole screen (full-screen home board, 2026-11-14, the designer chose 丁); the controls float on it in one paper surface:
   place and time, music and settings at the top, and a small row of three cats' progress on the sheet that also
   holds the bottom row. Sing itself is the middle button of that bottom row, on every tab (app.js renderDock).
   A cat's cell opens its Garment sheet. Nothing here counts streaks or shows a score.
   Wrapping a finished garment by hand is in the Wardrobe now (ui/wrap.js; the designer, 2026-11-22). */
import { app, show, sheet, closeSheet, esc, toast, $, $$, wireTaps, hopCat, shownTime, visiting, paintDock } from "./app.js";
import { buzz } from "./haptic.js";
import { startMusic, stopMusic, setTune, setPlaceMusic, setTapSource, prepareTaps, tapSound, prepareStation } from "../audio/ambient.js";
import { setFxFiles } from "../audio/synth.js";
import { rebuildAudio } from "../audio/synth.js";
import * as St from "../state.js";
import { openDress, singerLabel, yarnLabel, yarnSwatch } from "./cats.js";
import { openLetter, openPlaces } from "./places.js";
import { wardrobeThumbSvg, placeThumbSvg, stepPoint } from "../art/index.js";
import { homeArt, catIconSvg } from "./home-art.js";
import { fxWanted, startHomeFx, stopHomeFx } from "./home-fx.js";
import { burstOver } from "../art/fx.js";
import { chime } from "../audio/synth.js";
import { PLACES, placeById, timeById, TIMES, ZONES, STEPS, PATTERNS, SOUNDS, garmentName, ladderFor, ladderKey, LADDER_HOW, sylFor, yarnName, END_ID, onHerLine } from "../content.js";
import { tip } from "./tips.js";
import { revealItem, cheerItem, prizeTap, itemLine, ticketTap, openTicket } from "./prize.js";
import { drillForStep } from "../drill/drills.js";
import { openVoiceCard } from "./voice-card.js";
import { warmTakeAudio } from "./take-screen.js";
import * as Sit from "../sit.js";
import { isNativeIos, nativeKeepAwake } from "../native.js";

/* Main page cat order from left to right: Hat (bottom), Scarf (scarf), Body/Top (top) */
const HOME_ZONES = ["bottom", "scarf", "top"].map((id) => ZONES.find((z) => z.id === id)).filter(Boolean);

/* Three cats, one line each: the cat (its coat is the garment's own), twelve ticks, a number. The cat stands for
   the garment's name; the name is read out to a screen reader. */
function garmentCells(S, place, time) {
  const away = visiting(S, place);
  const ftue = !away && S.ftue && S.ftue !== "done" ? S.ftue : null;
  const az = St.activeZone(S, place);
  return HOME_ZONES.map((z) => {
    const n = St.progress(S, place, time, z.id), active = !away && az === z.id, done = n >= STEPS;
    const spot = (ftue === "pick" && z.id === "bottom") || (ftue === "dress" && active);
    /* Only lock to the Hat cat before the very first drill is finished; once step 1 is sung, all cats are free to pick! */
    const locked = (ftue === "pick" || ftue === "sing") && z.id !== "bottom";
    const ticks = Array.from({ length: STEPS }, (_, i) => `<i${i < n ? ' class="on"' : ""}></i>`).join("");
    return `<button class="home-cell${active ? " on" : ""}${done ? " done" : ""}${spot ? " ftue-spot" : ""}${locked ? " ftue-locked" : ""}" data-zone="${z.id}"${locked ? ' aria-disabled="true"' : ""} aria-label="${esc(garmentName(time, z.id))}, ${done ? "done" : `${n} of ${STEPS}`}${active ? ", the one being sung" : ""}">${catIconSvg(St.garmentSpec(S, place, time, z.id), z.id, time)}<span class="home-ticks" aria-hidden="true">${ticks}</span><small aria-hidden="true">${done ? "✓" : n}</small></button>`;
  }).join("");
}

function sceneFor(S, place, real) {
  /* a time of day gone back to: its own picture and garments, with no step lit */
  if (visiting(S, place)) return St.homeScene(S, place, real, { time: shownTime(S, place) });
  const o = St.homeScene(S, place, real);
  const nt = St.nextTake(S, place);
  /* no dashed guide over the steps still to come: the designer found the lines unexplained and asked for them to go (2026-11-14).
     The art still draws one when a scene is given `guide` */
  const glow = app.props.glow;
  if (glow) o.garments = o.garments.map((g) => (g.zone === glow.zone ? { ...g, glow: glow.step } : g));
  return o;
}

/* The picture is laid out for the screen it is on: the judge sits between the top row and the tray, whatever
   the phone's height (home-art.js). It is drawn again when the window changes size. */
let layout = null, resizeT = 0;
function paintArt(root = document.getElementById("screen")) {
  const el = root && $("#home-scene", root);
  if (!el || app.screen !== "home") return;
  const S = app.S, r = root.getBoundingClientRect(), W = r.width || 375, H = r.height || 780;
  const top = $(".home-top", root)?.getBoundingClientRect(), tray = $(".home-tray", root)?.getBoundingClientRect();
  const art = homeArt(sceneFor(S, S.here, app.real()), W, H, top && top.height ? top.bottom - r.top : 92, tray && tray.height ? tray.top - r.top : H - 120);
  layout = art.layout;
  /* a place with an effects layer (the jungle): the picture in two layers with the canvas between (home-fx.js) */
  if (fxWanted(art)) { el.innerHTML = `${art.layers.back}<canvas class="lc-fx-back" aria-hidden="true"></canvas>${art.layers.front}`; startHomeFx(el, art, W, H, { sound: (kind) => { if (S.settings.sound !== false) tapSound(kind, S.here); }, prepare: () => { if (S.settings.sound !== false) prepareStation(); } }); } // (sounds of its own: the station's train coming and going)
  else { el.innerHTML = art.svg; stopHomeFx(el); }
  wireTaps(el); // pat a cat or the judge, tap the yuzu, the lamp, the sun
  if (!el._lcCheer) { el._lcCheer = true; el.addEventListener("click", cheerOnSun); el.addEventListener("click", prizeTap); el.addEventListener("click", ticketTap); }
}
/* the designer, 2026-11-28: "when you click the sun or the moon, if you already finished the entire time stage, then it will
   play the celebration vfx and animation. the one you already made". A time of day whose three garments are all on:
   the sun or moon pressed throws the good take's paper out of itself (art/fx.js), the judge smiles as when patted,
   the three cats hop, and the good take's chime plays. Otherwise the sun or moon only pops, as before. */
function cheerOnSun(e) {
  const t = e.target.closest ? e.target.closest('[data-tap="window"]') : null, S = app.S, el = e.currentTarget;
  if (!t || app.screen !== "home" || !St.timeDone(S, S.here, shownTime(S, S.here))) return;
  const r = t.getBoundingClientRect();
  burstOver(r.left + r.width / 2, r.top + r.height / 2);
  for (const j of el.querySelectorAll('[data-group="judge"]')) {
    j.classList.remove("lc-tapped"); j.getBoundingClientRect(); j.classList.add("lc-tapped");
    clearTimeout(j._lcTap); j._lcTap = setTimeout(() => j.classList.remove("lc-tapped"), 1400);
  }
  ZONES.forEach((z, i) => setTimeout(() => app.screen === "home" && hopCat(el, z.id), 120 + i * 140));
  if (S.settings.sound !== false) chime();
  /* the thing on the head, once it is worn, jumps and turns over with a burst of its own (the designer, 2026-11-28) */
  cheerItem(el);
}
function onResize() { clearTimeout(resizeT); resizeT = setTimeout(() => paintArt(), 120); }
function leaveHome() { stopMusic(); window.removeEventListener("resize", onResize); clearTimeout(resizeT); stopSitting(); }

/* ---------- sitting with them (a Dev tools trial, 2026-12-18; the rules are sit.js) ----------
   While Home is on the screen a second is counted at a time; a row due is knitted here, on the picture, with the
   step's glow and its cat's hop, and no sound (every sound has one place in the game). A finished garment puts the
   next one on by itself; a finished time of day plays its beat as after singing. The screen is kept awake while
   this runs (the app: the phone's idle timer; a browser: a screen wake lock where it has one). A sitting is one
   stretch on Home: away from it for more than a minute, the next one starts again with its quick first row. */
let sitTimer = 0, sitLast = 0, sitSeen = 0, sitSaved = 0, wakeLock = null;
const sitting = { rows: 0 };
const SIT_BREAK = 60000;
function keepAwake(on) {
  if (isNativeIos()) return nativeKeepAwake(on);
  if (!on) { if (wakeLock) wakeLock.release().catch(() => {}); wakeLock = null; return; }
  if (wakeLock && !wakeLock.released) return;
  if (typeof navigator !== "undefined" && navigator.wakeLock?.request) navigator.wakeLock.request("screen").then((l) => { wakeLock = l; }, () => {});
}
function stopSitting() {
  if (!sitTimer) return;
  clearInterval(sitTimer);
  sitTimer = 0;
  keepAwake(false);
  app.save();
}
function startSitting(root) {
  const S = app.S;
  if (!Sit.sitOn(S)) return stopSitting();
  const now = performance.now();
  if (now - sitSeen > SIT_BREAK) sitting.rows = 0;
  sitSeen = sitLast = now;
  keepAwake(true);
  paintSit(root);
  if (sitTimer) return;
  sitTimer = setInterval(sitSecond, 1000);
}
function sitSecond() {
  const S = app.S, now = performance.now(), dt = (now - sitLast) / 1000;
  sitLast = now;
  if (app.screen !== "home" || !Sit.sitOn(S)) return stopSitting();
  if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
  if (now - sitSeen > SIT_BREAK) sitting.rows = 0;
  sitSeen = now;
  keepAwake(true); // a browser lets the lock go when the page is hidden; it is asked for again on return
  const place = S.here;
  if (!Sit.canSit(S, place, { away: visiting(S, place) })) return;
  if (Sit.sitTick(S, sitting, dt)) return knitRow();
  if (now - sitSaved > 30000) { sitSaved = now; app.save(); }
  paintSit();
}
function knitRow() {
  const S = app.S, place = S.here, out = Sit.sitRow(S, place, app.real());
  sitSaved = performance.now();
  app.save();
  if (!out) return paintSit();
  buzz("light");
  if (out.timeDone) return show("beat", { place, time: out.timeDone });
  if (out.garmentDone) {
    const name = garmentName("morning", out.zone).toLowerCase();
    if (out.nextZone) { St.chooseZone(S, place, out.nextZone); app.save(); }
    show("home", { noAutoPick: true, picked: out.nextZone || out.zone, unlockedSky: out.unlockedSky || null });
    /* after the new sky's own line, when there is one */
    const line = `The ${name} is done.${out.nextZone ? ` The ${garmentName("morning", out.nextZone).toLowerCase()} is next.` : ""}`;
    return out.unlockedSky ? setTimeout(() => app.screen === "home" && toast(line), 3200) : toast(line);
  }
  if (out.unlockedSky || out.chose) return show("home", { noAutoPick: true, picked: out.zone, unlockedSky: out.unlockedSky || null, glow: { zone: out.zone, step: out.step } });
  app.props.glow = { zone: out.zone, step: out.step };
  repaintHome();
  paintDock(); // Sing's step number
  const scene = document.getElementById("home-scene");
  if (scene) hopCat(scene, out.zone);
  paintSit();
}
/* the line on Home: which garment, and when its next row comes */
function paintSit(root = document.getElementById("screen")) {
  const el = root && $(".home-sit", root), S = app.S;
  if (!el) return;
  const place = S.here, zone = St.activeZone(S, place) || Sit.sitNextZone(S, place);
  if (!zone || !Sit.canSit(S, place, { away: visiting(S, place) })) { el.hidden = true; return; }
  const left = Sit.sitLeft(S, sitting.rows), when = left < 60 ? "in under a minute" : `in ${Math.ceil(left / 60)} min`;
  el.hidden = false;
  el.textContent = `🧶 ${garmentName("morning", zone)}, row ${Math.min(STEPS, St.progress(S, place, null, zone) + 1)} ${when}`;
}

/* a card says which cat it is about: that cat hops once as its sheet opens.
   During FTUE "pick" and "sing" (before finishing the first drill), only the Hat cat ("bottom") is selectable;
   once the first drill is done ("dress" onward), all three cats can be freely switched! */
function wireCells(root) {
  $$(".home-cell", root).forEach((b) => (b.onclick = () => {
    const S = app.S, z = b.dataset.zone;
    const ftue = !visiting(S, S.here) && S.ftue && S.ftue !== "done" ? S.ftue : null;
    if ((ftue === "pick" || ftue === "sing") && z !== "bottom") {
      hopCat($("#home-scene", root), "bottom");
      toast(ftue === "pick" ? "Start with the Hat cat on the left!" : "Tap Sing below to try the Hat cat first!");
      return;
    }
    hopCat($("#home-scene", root), z);
    if (ftue === "pick") {
      St.chooseZone(S, S.here, "bottom");
      St.setFtue(S, "sing");
      app.save();
      buzz("light");
      paintDock();
      return show("home", { noAutoPick: true, picked: "bottom" });
    }
    if (ftue === "sing") {
      toast("Tap Sing below: every step you sing, the cat grows longer!");
      return;
    }
    openGarment(z, shownTime());
  }));
}
/* the picture and the three cells again, under an open sheet: the garment sheet changes a cat or a yarn */
function repaintHome() {
  const root = document.getElementById("screen"), cells = root && $(".home-cells", root), S = app.S;
  if (!cells || app.screen !== "home") return;
  cells.innerHTML = garmentCells(S, S.here, shownTime(S, S.here));
  wireCells(root);
  paintArt(root);
}

let warnedSave = false;
const musicOn = (S) => S.settings.music !== false && S.settings.sound !== false;

export function renderHome(root) {
  const S = app.S, real = app.real();
  const place = S.here, p = placeById(place);
  const beat = St.beatPending(S, place);
  if (beat) return show("beat", { place, time: beat });
  const time = St.currentTime(S, place);
  const shown = shownTime(S, place), away = visiting(S, place);
  /* a time not reached yet, opened by the dev tools' switch: looked at, not sung */
  const ahead = away && !St.reachedTimes(S, place).includes(shown);
  /* sitting with them (Dev tools): no garment chosen, the next one goes on by itself instead of the picker */
  if (Sit.canSit(S, place, { away }) && St.needsPick(S, place)) {
    const z = Sit.sitNextZone(S, place);
    if (z && St.chooseZone(S, place, z)) { app.save(); setTimeout(paintDock, 0); } // the dock was drawn before this page
  }
  const nt = St.nextTake(S, place);
  /* who is visiting follows the date; Home is where a day that has turned is first noticed */
  St.keepVisit(S, real);
  const unread = St.unreadLetters(S).filter((x) => x !== "onsen" || !S.onboarded);
  const special = St.visiting(S);
  /* all three on: the place is done; the middle button of the bottom row turns into Mix outfits */
  let noteHtml = "";
  if (!time && !away) {
    const more = St.placeWaiting(S, place);
    noteHtml = more
      ? `${esc(`All three are on. ${placeById(more).name} is waiting.`)} <button class="linkish" data-act="places">Open map ›</button>`
      : "Every stop is complete!";
  } else if (!away && !(S.ftue && S.ftue !== "done") && onHerLine(place)) {
    /* the story's one sentence, where every stop shows it (content.js PLACES): what of hers is still to finish here */
    noteHtml = esc(`Left on her needles here: ${3 - St.garmentsDone(S, place)}`);
  }
  const stopIdx = Math.max(1, PLACES.findIndex((x) => x.id === place) + 1), stopCount = St.placeIds(S).length;
  const mapIco = `<svg class="home-map-ico" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 5.2L7.5 3.2L12.5 5.2L17.5 3.2V14.8L12.5 16.8L7.5 14.8L2.5 16.8Z"/><path d="M7.5 3.2V14.8M12.5 5.2V16.8"/></svg>`;
  const T = timeById(shown), nowName = timeById(time || "night").name.toLowerCase();
  const ftue = !away && S.ftue && S.ftue !== "done" ? S.ftue : null;
  const az = St.activeZone(S, place);
  const activeCat = az ? singerLabel(S, St.singerAt(S, place, shown, az)) : "";
  const ftueBanner =
    ftue === "pick" ? `<div class="ftue-ribbon"><span>📖</span><p>The mountain mist is chilly on the judge’s ears. <b>Tap the Hat cat on the left</b> to choose it first.</p></div>` :
    ftue === "sing" ? `<div class="ftue-ribbon"><span>🎵</span><p><b>${esc(activeCat || "Your Hat cat")}</b> is ready on the judge’s head. Tap <b>Sing</b> below: every step you sing, it grows longer.</p></div>` :
    ftue === "dress" ? `<div class="ftue-ribbon"><span>🧶</span><p>Look — <b>${esc(activeCat || "your Hat cat")} grew longer</b> on the judge’s head, still in bare fur! Tap its glowing box to add cozy yarn.</p></div>` : "";
  root.innerHTML = `
    <div class="home-art" id="home-scene"></div>
    <header class="home-top">
      <div class="home-where">
        <button class="home-pill paper map-pill" data-act="places" aria-label="${esc(p.name)}, stop ${stopIdx} of ${stopCount}. Open the journey map">${mapIco}<b>${esc(p.name)}</b><span class="map-stop-tag">${stopIdx}/${stopCount}</span><i aria-hidden="true">▾</i></button>
        <button class="home-pill paper time${away ? " away" : ""}" data-act="times" aria-label="${esc(T.name)}${ahead ? ", looking ahead" : away ? ", looking back" : ""}. Open the times of day"><span>${esc(T.name)}</span><i aria-hidden="true">▾</i></button>
      </div>
      <div class="home-tools">${unread.length ? `<button class="home-ico paper letter" data-act="letter" aria-label="A letter">✉<i></i></button>` : ""}<button class="home-ico paper voice" data-act="voice" aria-label="My voice growth">∿</button><button class="home-ico paper music${musicOn(S) ? "" : " off"}" data-act="music" aria-pressed="${musicOn(S)}" aria-label="Music">♪</button></div>
    </header>
    ${special ? '<span class="home-special paper">New Year visit</span>' : ""}
    ${Sit.sitOn(S) ? '<span class="home-sit paper" role="status" hidden></span>' : ""}
    <section class="home-tray paper" aria-label="The three garments">
      ${ftueBanner}
      <div class="home-tray-head">
        ${away ? `<p class="home-note away">${ahead ? `Looking ahead at the ${esc(T.name.toLowerCase())} (dev tools).` : `Looking back at the ${esc(T.name.toLowerCase())}.`} <button class="linkish" data-act="now">Back to ${esc(nowName)}</button></p>` : noteHtml ? `<p class="home-note">${noteHtml}</p>` : `<p class="home-note">Mode</p>`}
        <div class="home-mode-toggle" role="group" aria-label="Play mode switch">
          <button class="hmt-btn${St.playMode(S) === "drill" ? " on" : ""}" data-play-mode="drill" aria-pressed="${St.playMode(S) === "drill"}">🎵 Drill</button>
          <button class="hmt-btn${St.playMode(S) === "game" ? " on" : ""}" data-play-mode="game" aria-pressed="${St.playMode(S) === "game"}">🎮 Game</button>
        </div>
      </div>
      <div class="home-cells">${garmentCells(S, place, shown)}</div>
    </section>`;
  const singBtn = document.querySelector("#dock .dock-sing");
  if (singBtn) singBtn.classList.toggle("ftue-spot", ftue === "sing");
  paintArt(root);
  /* the place done and its thing not yet seen arriving (a save from before 2026-11-28, or the last picture after the
     night skipped): it falls onto the head here */
  if (St.itemWon(S, place) && !St.itemSeen(S, place)) {
    St.seeItem(S, place);
    app.save();
    const scene = $("#home-scene", root);
    if (revealItem(scene, { cats: () => ZONES.forEach((z, i) => setTimeout(() => app.screen === "home" && hopCat(scene, z.id), i * 140)) })) setTimeout(() => app.screen === "home" && !(place === END_ID && !St.ticketRead(S)) && toast(itemLine(scene)), 1300);
    /* the station's is the return ticket: once it has landed it is held out to be read, the first time (ui/prize.js) */
    if (place === END_ID && !St.ticketRead(S)) setTimeout(() => app.screen === "home" && app.S.here === END_ID && !document.querySelector("#sheet-root .sheet") && openTicket(), 3200);
  }
  window.removeEventListener("resize", onResize);
  window.addEventListener("resize", onResize);
  /* the home page has its own quiet music, in the colour of the time of day; it stops when the page is left */
  /* Coming back from singing (or from the beat that follows it) the page first settles: the phone has just let
     the microphone go and the result's sounds may still ring. Then the music comes up slowly. */
  const afterTake = app.from === "take" || app.from === "beat";
  setTune(S.dev.homeMusic);
  setPlaceMusic(S.dev.placeMusic !== false); // a stop with music of its own plays it (Dev tools can turn that off)
  /* what can be pressed has sound files (the jungle's, the hot spring's, a cat's, the capybara's): fetched now,
     about 250 kB, so that the first press already plays one */
  setTapSource(S.dev.tapSounds);
  setFxFiles(S.dev.tapSounds !== "page");
  if (S.settings.sound !== false) prepareTaps(); // a cat, the capybara and its yuzu are at every place
  if (musicOn(S)) startMusic(shown, afterTake ? { delay: 0.6, fade: 2.6, place } : { fade: 1.2, place }); else stopMusic();
  /* Preload the next take's demo voice & drill sounds in the background while the player is on Home */
  if (!away && time) {
    setTimeout(() => {
      if (app.screen !== "home") return;
      if (nt) warmTakeAudio(nt);
      else warmTakeAudio(HOME_ZONES.map((z) => ({ place, time, zone: z.id, step: Math.min(STEPS, St.progress(S, place, time, z.id) + 1), seed: `${place}.${time}.${z.id}` })));
    }, 150);
  }
  /* one tap on the note turns the music off or on (the designer, 2026-11-14); the same setting as the one in Settings */
  const mb = $("[data-act=music]", root);
  if (mb) mb.onclick = () => {
    if (S.settings.sound === false) return toast("All game sound is off. Turn it on in Settings first.");
    S.settings.music = S.settings.music === false;
    app.save();
    const on = musicOn(S);
    mb.classList.toggle("off", !on);
    mb.setAttribute("aria-pressed", String(on));
    /* turning the music on also makes a fresh sound context: when a phone has gone silent, off and on again is what
       a player tries, and this makes that the cure (play-test, 2026-11-14) */
    if (on) { rebuildAudio(); startMusic(shown, { place }); } else stopMusic();
    toast(on ? "Music on" : "Music off");
  };
  $$("[data-go]", root).forEach((b) => (b.onclick = () => show(b.dataset.go)));
  /* a card says which cat it is about: that cat hops once as its sheet opens */
  wireCells(root);
  /* the garment just put on (Wear this one, the picker): its cat hops once */
  if (app.props.picked) setTimeout(() => app.screen === "home" && hopCat(document.getElementById("home-scene"), app.props.picked), 250);
  /* the chips at the top left say where the judge is and when: the first opens the 10-stop journey map, the
     second the skies / times of day of this place */
  $$("[data-act=places]", root).forEach((b) => (b.onclick = () => openPlaces()));
  const tc = $("[data-act=times]", root);
  if (tc) tc.onclick = () => openTimes();
  if (app.props.unlockedSky) {
    const sk = app.props.unlockedSky;
    setTimeout(() => app.screen === "home" && toast(sk === "golden" ? "✨ Golden hour sky & 3 patterned yarns unlocked!" : "🌙 Night sky & 3 Nordic yarns unlocked!"), 400);
  }
  const nb = $("[data-act=now]", root);
  if (nb) nb.onclick = () => { const r = St.reachedTimes(S, place); St.setSky(S, place, r[r.length - 1] || "morning"); app.save(); show("home", { noAutoPick: true }); };
  const lb = $("[data-act=letter]", root);
  if (lb) lb.onclick = () => openLetter(unread[0]);
  const vb = $("[data-act=voice]", root);
  if (vb) vb.onclick = () => openVoiceCard();
  $$("[data-play-mode]", root).forEach((b) => (b.onclick = () => {
    const next = b.dataset.playMode;
    if (St.playMode(S) === next) return;
    St.setPlayMode(S, next);
    app.save();
    buzz("light");
    paintDock();
    $$("[data-play-mode]", root).forEach((x) => {
      const on = x.dataset.playMode === next;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
    });
    toast(next === "game" ? "Game Mode on — tap Play below!" : "Drill Mode on — tap Sing below!");
  }));
  /* with no garment chosen the picker opens by itself. For a few hours on 2026-11-28 it opened only in the tutorial
     and a tap on a waiting cat sang its garment, with a tip; the designer tried it and took it back the same day: 「如果點最一開始的三隻貓咪 還是地方原本的動畫就好 不要馬上開始唱 也不用提示詞」
     (a waiting cat is patted like any other, wireTaps) */
  if (!nt && time && !away && !app.props.noAutoPick && (!S.ftue || S.ftue === "done")) setTimeout(() => app.screen === "home" && document.getElementById("home-scene") && openPicker(), 350);
  if (!app.canSave && !warnedSave) { warnedSave = true; setTimeout(() => toast("This browser won’t remember your progress."), 600); }
  if (!away) setTimeout(() => homeTips(root, nt, unread), 450);
  startSitting(root);
}

/* the home's one-time tips: the first step, the first letter */
function homeTips(root, nt, unread) {
  if (app.screen !== "home" || document.querySelector("#sheet-root:not([hidden])")) return;
  const S = app.S, scene = $("#home-scene", root);
  if (!scene || (S.ftue && S.ftue !== "done")) return;
  /* a step of a garment, as a place on the screen: across (0 to 1) and down (px) the picture */
  const at = (zone, step) => { const pt = stepPoint(zone, step), px = layout ? (layout.judgePx || layout.toPx)(pt.x, pt.y) : { x: pt.x, y: pt.y }; return { x: px.x / Math.max(1, scene.getBoundingClientRect().width), y: px.y }; };
  const glow = app.props.glow;
  if (glow && St.takesAt(S, S.here) === 1) {
    const left = STEPS - glow.step, name = garmentName(St.currentTime(S, S.here) || "morning", glow.zone).toLowerCase();
    const p = at(glow.zone, glow.step);
    if (tip("step", scene, { text: `That’s one step. ${left === 11 ? "Eleven" : left} more and the ${name} is done.`, at: "below", x: p.x, y: p.y + 24 })) return;
  }
  const lb = $("[data-act=letter]", root);
  if (lb && unread.length) tip("letter", lb, { at: "below", x: 0.3 });
}

/* Which garment next: the player chooses (decided 2026-11-11). Colours come with the garment.
   `except` leaves out the garment being worn (Wear another one). */
export function openPicker({ after = null, except = null, tipText = null, singNow = true } = {}) {
  const S = app.S, place = S.here, time = St.currentTime(S, place);
  if (!time) return;
  const left = HOME_ZONES.filter((z) => !St.garmentDone(S, place, time, z.id) && z.id !== except);
  if (!left.length) return;
  const first = !St.tutorialDone(S) && S.faces === 0;
  const fresh = ZONES.every((z) => St.progress(S, place, time, z.id) === 0);
  const el = sheet(`
    <h3>${after ? esc(after) + "<br>" : ""}${except ? "Wear which one instead?" : fresh ? "Which one first?" : "Which one next?"}</h3>
    <p class="muted">${first ? "The first one is also the tutorial: twelve short steps, one at a time." : except ? "The one you’re wearing keeps its steps and waits for you." : "Each garment trains one thing: the scarf agility, the top breath, the hat range."}</p>
    <div class="pick-row">${left.map((z) => `<button class="pick" data-zone="${z.id}">
      ${wardrobeThumbSvg({ zone: z.id, ...St.garmentSpec(S, place, time, z.id), steps: STEPS })}
      <b>${esc(garmentName(time, z.id))}</b><em>${esc(z.aim)}</em><span>${esc(SOUNDS[z.id].cat)} · “${sylFor(z.id, time)}” · ${St.progress(S, place, time, z.id)} / ${STEPS}</span></button>`).join("")}</div>`, { onClose: () => {} });
  $$(".pick", el).forEach((b) => (b.onclick = () => {
    St.chooseZone(S, place, b.dataset.zone);
    app.save();
    closeSheet(true);
    const nt = singNow ? St.nextTake(S, place) : null;
    if (nt) show("take", { ctx: nt });
    else show("home", { noAutoPick: true, picked: b.dataset.zone });
  }));
  if (tipText) setTimeout(() => tip("garment", el.querySelector("h3"), { text: tipText, at: "above" }), 380);
}

/* The Garment sheet: one garment's twelve steps at a glance, and the way to wear another one mid-way
   (game-flow board, decision D). During the tutorial the first garment is worn to the end. */
const PATTERN_NAME = Object.fromEntries(PATTERNS.map((x) => [x.id, x.name]));
/* a garment's `look.fur` is how thick its knitting is: a cat's own fur no longer changes with the time (the designer, 2026-11-14) */
const KNIT = { short: "thin knit", mid: "medium knit", long: "thick knit" };
const upper = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export function openGarment(zone, time = St.currentTime(app.S, app.S.here) || "night") {
  const S = app.S, place = S.here;
  const g = St.garmentSpec(S, place, time, zone), steps = St.stepsOf(S, place, time, zone);
  /* a time not reached yet (open only through the dev tools' switch) is looked at: nothing to sing or wear there */
  const ahead = !St.reachedTimes(S, place).includes(time);
  const n = steps.length, done = n >= STEPS, active = !ahead && St.activeZone(S, place) === zone;
  const z = ZONES.find((x) => x.id === zone), name = garmentName(time, zone);
  const folds = steps.map((st, i) => (st?.tuft ? i + 1 : 0)).filter(Boolean);
  const others = ZONES.filter((x) => x.id !== zone && !St.garmentDone(S, place, time, x.id));
  const lockedBeforeFirst = S.ftue === "pick" || S.ftue === "sing";
  const grid = ladderFor(zone, time, place).map((d, i) => {
    const k = i + 1, isGold = !!(steps[i]?.gold), st = k <= n ? (folds.includes(k) ? "fold" : isGold ? "done gold" : "done") : k === n + 1 && !done ? "next" : "todo";
    /* the stop's own drill (content.js `place`): its step carries the stop's stamp colour and says "only here" to a reader */
    const own = d.place ? " own" : "", ownSay = d.place ? `, only ${placeById(d.place).at}` : "";
    return k <= n
      ? `<button class="gstep ${st}${own}" data-step="${k}" aria-label="Sing step ${k}, ${esc(d.name)}${esc(ownSay)}, again"><b>${k}${isGold ? ' <i class="gstar" aria-hidden="true">★</i>' : ""} <i aria-hidden="true">↻</i></b><span>${esc(d.name)}</span></button>`
      : `<div class="gstep ${st}${own}" aria-label="Step ${k}, ${esc(d.name)}${esc(ownSay)}"><b>${k}</b><span>${esc(d.name)}</span></div>`;
  }).join("");
  let buttons = "", note = "";
  if (done) {
    /* opened from the Wardrobe's page it needs no way there */
    const inWardrobe = app.screen === "wardrobe";
    note = inWardrobe ? "" : "It’s in the Wardrobe now.";
    buttons = inWardrobe
      ? `<div class="row"><button class="btn" data-a="finale">🎵 Sing melody</button><button class="btn primary" data-a="close">OK</button></div>`
      : `<div class="row"><button class="btn" data-a="finale">🎵 Melody</button><button class="btn" data-a="wardrobe">Wardrobe</button><button class="btn primary" data-a="close">OK</button></div>`;
  } else if (ahead) {
    note = "This time of day isn’t reached yet. It is open for looking only, in the dev tools.";
    buttons = `<button class="btn primary" data-a="close">OK</button>`;
  } else if (active) {
    buttons = `<div class="row"><button class="btn primary" data-a="sing">Sing step ${n + 1}</button>${others.length && !lockedBeforeFirst ? `<button class="btn" data-a="other">Wear another one</button>` : ""}</div>`;
  } else if (lockedBeforeFirst) {
    note = "Finish the first step with the Hat cat first, then you can switch to any cat anytime.";
    buttons = `<button class="btn primary" data-a="close">OK</button>`;
  } else {
    note = St.activeZone(S, place) ? `The ${garmentName(time, St.activeZone(S, place)).toLowerCase()} keeps its steps and waits for you.` : "";
    buttons = `<div class="row"><button class="btn primary" data-a="wear">Wear this one</button><button class="btn" data-a="close">Not now</button></div>`;
  }
  const ownKey = St.yarnKey("morning", zone), wornKey = St.yarnKeyOf(S, place, time, zone);
  const quickYarns = [
    { key: St.NO_YARN, label: "Bare fur", yarn: null },
    { key: ownKey, label: yarnLabel(St.yarnAt(place, ownKey)), yarn: St.yarnAt(place, ownKey) },
    ...St.collectedYarns(S, place).filter((c) => c.key !== ownKey).map((c) => ({ key: c.key, label: yarnLabel(c.yarn), yarn: c.yarn })),
  ];
  const isFtueDress = S.ftue === "dress" && active;
  const nextStep = Math.min(STEPS, n + 1);
  const el = sheet(`
    <div class="ghead">${wardrobeThumbSvg({ ...g, steps: done ? STEPS : g.steps })}<div><p class="eyebrow">${esc(z.aim)} · ${esc(SOUNDS[zone].cat)} · next “${sylFor(zone, time, nextStep)}”</p><h3>${esc(name)} · ${n} / ${STEPS}</h3><p class="muted small">${g.yarn ? `${esc(upper(yarnName(g.yarn)))}, ${KNIT[g.look.fur] || ""}` : `Bare fur: ${esc((PATTERN_NAME[g.look.pattern] || "").toLowerCase())} on ${esc(g.look.palette)}`}.</p><button class="who-btn" data-a="cat">${esc(singerLabel(S, g.singer))} · change cat ›</button></div></div>
    ${!ahead ? `<div class="g-yarn-box${isFtueDress ? " is-ftue" : ""}">
      <div class="g-yarn-head"><b>Material</b><span>${isFtueDress ? "She left wool on the needles — tap to dress your cat!" : "Bare fur or unlocked yarns"}</span></div>
      <div class="dress-yarns">${quickYarns.map((c) => `<button class="coat${wornKey === c.key ? " on" : ""}${isFtueDress && c.key === ownKey && wornKey === St.NO_YARN ? " ftue-spot" : ""}" data-qyarn="${c.key}" aria-pressed="${wornKey === c.key}">${yarnSwatch(c.yarn, time)}<span>${esc(c.label)}</span></button>`).join("")}</div>
    </div>` : ""}
    <p class="muted small"><b>${esc(z.aim)}:</b> ${esc(z.how)}. Steps 1–4 hum “mm”, 5–8 “oo”, 9–12 “ah”.</p>
    <div class="gsteps">${grid}</div>
    ${n ? `<p class="muted small">Tap a step you’ve sung to sing it again.</p>` : ""}
    ${folds.length ? `<p class="muted small">${folds.length === 1 ? `Step ${folds[0]} has a fold: one note got away there.` : `Steps ${folds.join(", ")} have folds: a note got away there.`} It’s part of the ${esc(name.toLowerCase())} now.</p>` : ""}
    ${note ? `<p class="muted small">${esc(note)}</p>` : ""}
    ${buttons}`, { onClose: () => { if (S.ftue === "dress" && active) { St.setFtue(S, "done"); app.save(); show("home", { noAutoPick: true }); } } });
  const on = (a, fn) => { const b = el.querySelector(`[data-a=${a}]`); if (b) b.onclick = fn; };
  on("close", () => closeSheet());
  el.querySelectorAll("[data-qyarn]").forEach((b) => (b.onclick = () => {
    if (!St.setYarn(S, place, time, zone, b.dataset.qyarn)) return;
    const wasDress = S.ftue === "dress";
    if (wasDress) St.setFtue(S, "done");
    app.save();
    buzz("success");
    repaintHome();
    if (wasDress) {
      closeSheet(true);
      show("home", { noAutoPick: true, picked: zone });
      toast(b.dataset.qyarn === St.NO_YARN ? "Bare fur kept! Tap Sing anytime." : "Cozy yarn on! Tap Sing anytime for step 2.");
    } else {
      closeSheet(true);
      openGarment(zone, time);
    }
  }));
  on("wardrobe", () => { closeSheet(true); if (app.screen !== "wardrobe") show("wardrobe", { tab: "dress" }); });
  /* in the Wardrobe the choices are in the page itself: it puts this one in the picture and shows them */
  on("cat", () => { closeSheet(true); if (app.screen === "wardrobe") app.screens.wardrobe.openPiece(zone, time); else openDress(zone, time); });
  on("sing", () => { if (S.ftue === "dress") { St.setFtue(S, "done"); app.save(); } closeSheet(true); show("take", { ctx: St.nextTake(S, place) }); });
  on("finale", () => { closeSheet(true); show("take", { ctx: { place, time, zone, step: STEPS, finale: true, seed: `${place}.${time}.${zone}` }, carded: true }); });
  on("other", () => { if (S.ftue === "dress") { St.setFtue(S, "done"); app.save(); } closeSheet(true); openPicker({ except: zone }); });
  on("wear", () => { if (S.ftue === "dress") St.setFtue(S, "done"); St.chooseZone(S, place, zone); app.save(); closeSheet(true); show("home", { noAutoPick: true, picked: zone }); });
  el.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => { closeSheet(true); askRedo(place, time, zone, Number(b.dataset.step)); }));
}

/* Singing an earlier step again: the new take replaces that step (its shape and its folds) once it is sung;
   a silent take keeps the old one. It counts as practice, never as progress. */
/* The times of day of this place. the designer, 2026-11-14: tap the time chip "so I can go back to the previous time and
   redo the drill to fix the imperfect ones"; it was a list of garments, three to a time, each opening its sheet.
   the designer, 2026-11-25: the player should be able to jump to a time of day and see the judge's picture as it is there,
   which that list never showed. Now it is three cards with the place's picture at each time: tapping a time the
   player has reached makes Home that time of day (`app.visit`): its picture, sky, music and three garments, whose
   steps can be sung again from their sheets. A time not reached yet is shown and cannot be opened, unless the dev
   tools' switch is on (the designer, 2026-11-28, for testing only): then it opens for looking. Nothing here moves progress. */
function openTimes() {
  const S = app.S, place = S.here, reached = St.reachedTimes(S, place), open = St.visitableTimes(S, place), shown = shownTime(S, place);
  const doneCount = St.garmentsDone(S, place), totalSteps = St.takesAt(S, place);
  const unlockHint = [
    "Unlocked from the start · 3 plain yarns",
    reached.includes("golden") ? "Unlocked · +3 patterned yarns" : `Unlocks after 1 garment (${Math.max(1, STEPS - totalSteps)} steps to go) · +3 patterned yarns`,
    reached.includes("night") ? "Unlocked · +3 Nordic yarns" : `Unlocks after 2 garments (${Math.max(1, STEPS * 2 - totalSteps)} steps to go) · +3 Nordic yarns`,
  ];
  const cards = TIMES.map((t, i) => {
    const ok = open.includes(t.id), early = ok && !reached.includes(t.id), here = t.id === shown;
    const line = early ? "Preview only (dev tools)." : unlockHint[i];
    const badge = here ? '<span class="badge">Active</span>' : !ok ? '<span class="badge quiet">Locked</span>' : '<span class="tod-go" aria-hidden="true">Switch ›</span>';
    return `<button class="place-row tod${here ? " here" : ""}${ok ? "" : " future"}" data-time="${t.id}" ${ok && !here ? "" : "disabled"} aria-label="${esc(t.name)}. ${esc(here ? "Active sky." : ok ? "Switch sky." : "Locked.")}">
      <span class="thumb">${placeThumbSvg(place, t.id)}</span>
      <span class="pinfo"><b>${esc(t.name)}</b><span>${esc(t.weather)}</span><span>${esc(line)}</span></span>
      ${badge}</button>`;
  }).join("");
  const el = sheet(`
    <h3>Sky &amp; time of day</h3>
    <p class="muted small">Switch the sky and music ${esc(placeById(place).at)} anytime — purely cosmetic, and your 3 garments keep growing right where you are.${S.dev.allTimes ? " Dev tools: locked skies are open to preview." : ""}</p>
    <section class="places">${cards}</section>
    <button class="btn" data-a="close">Close</button>`, { tall: true });
  el.querySelector("[data-a=close]").onclick = () => closeSheet();
  el.querySelectorAll(".tod:not([disabled])").forEach((b) => (b.onclick = () => {
    St.setSky(S, place, b.dataset.time);
    app.save();
    closeSheet(true);
    show("home", { noAutoPick: true });
  }));
}

function askRedo(place, time, zone, step) {
  const d = ladderFor(zone, time, place)[step - 1], name = garmentName(time, zone);
  const el = sheet(`
    <h3>Sing step ${step} again?</h3>
    <p class="muted">${esc(name)} · ${esc(d.name)}. What you sing now takes the place of this step, folds and all. Nothing moves forward or back.</p>
    <div class="row"><button class="btn primary" data-a="go">Sing it again</button><button class="btn" data-a="no">Not now</button></div>`);
  el.querySelector("[data-a=go]").onclick = () => {
    closeSheet(true);
    const back = app.screen === "wardrobe" ? "wardrobe" : "home";
    show("take", { ctx: { place, time, zone, step, drill: drillForStep(step, zone, time, place), seed: `${place}.${zone}`, back }, retake: true, outcome: null });
  };
  el.querySelector("[data-a=no]").onclick = () => { closeSheet(true); openGarment(zone, time); };
}

app.screens.home = { render: renderHome, repaint: repaintHome, openPicker, openGarment, openTimes, leave: leaveHome, sitting: () => ({ rows: sitting.rows, running: !!sitTimer, left: Sit.sitLeft(app.S, sitting.rows) }), sitSecond: (n = 1, dt = 1) => { for (let i = 0; i < n && app.screen === "home"; i++) { sitLast = performance.now() - dt * 1000; sitSecond(); } } };

/* The app shell: the save, a tiny router, bottom sheets, toasts and the voice source.
   Screens register themselves in `screens`; nothing here knows what a screen draws. */
import { SAVE_KEY, loadSave, writeSave, freshSave, newIn, markSeen, noteTap, currentTime, skyOf, reachedTimes, visitableTimes, nextTake, beatPending, homeScene, pat, activeZone, playMode } from "../state.js";
import { nativeSave, nativeRestoreSave } from "../native.js";
import { sceneParts } from "../art/index.js";
import { tapSound, stopMusic } from "../audio/ambient.js";
import { drawZone } from "../art/index.js";
import { hideTip } from "./tips.js";
import { readMic, openMic, micReady, setMicMode } from "../audio/mic.js";
import { setMuted } from "../audio/synth.js";
import { VOICES, late } from "../drill/take.js";
const LATE_VOICE = late(VOICES.good, 0.12); // in tune, heard 0.12 s after the beat, as a phone's microphone does
import { applyDrillEdits, drillEditCount, CHARM_DEEDS } from "../content.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const storage = (() => { try { return window.localStorage; } catch { return null; } })();
/* can this browser keep the save? (a private window may not) */
const canSave = (() => { try { storage.setItem("longcat-probe", "1"); storage.removeItem("longcat-probe"); return true; } catch { return false; } })();

export const app = {
  S: null,
  /* Going back to a time of day (the designer, 2026-11-25): { place, time } while Home shows a time of day other than the
     one being sung, or null. It is where the player is looking, not progress: it is not saved, and it ends with a
     tap on "Back to …", on Sing, or by going to another place. */
  visit: null,
  screen: null,
  screens: {},
  props: {},
  real: () => new Date(),
  save() {
    writeSave(storage, app.S);
    try { nativeSave(JSON.stringify(app.S)); } catch { /* ignore */ }
  },
  /* Start over clears the player's month, not the designer's drill edits (dev tools → Drill editor has its own undo) */
  reset() { const keep = app.S?.dev?.drillEdits || null; app.S = freshSave(app.real()); app.S.dev.drillEdits = keep; app.save(); },
  canSave,
};

export function boot() {
  /* If running inside the iPhone app and localStorage was cleared or port changed, restore from native backup */
  try {
    const backed = nativeRestoreSave();
    if (backed && storage && !storage.getItem(SAVE_KEY)) storage.setItem(SAVE_KEY, backed);
  } catch { /* ignore */ }
  app.S = loadSave(storage, app.real());
  if (new URLSearchParams(location.search).has("dev")) app.S.dev.panel = true;
  app.S.dev.drillEdits = drillEditCount(app.S.dev.drillEdits) ? applyDrillEdits(app.S.dev.drillEdits) : null;
  setMuted(!app.S.settings.sound);
  setMicMode(app.S.dev.micMode);
}

/* ---------- router ----------
   Four tabs: Home, Wardrobe, Store, Settings (the designer, 2026-11-15; Store and Settings changed places the same day). The Store is where the Wardrobe's Cats tab went;
   Settings took the Album's spot (it was the gear on Home) and the Album is a tab of the Wardrobe; Places opens
   from the chip at the top left of Home. */
const BAG = `<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 7.4h12.8l-1 9.6H4.6z"/><path d="M7.1 7.4V6a2.9 2.9 0 0 1 5.8 0v1.4"/></svg>`;
const COG = `<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linejoin="round"><circle cx="10" cy="10" r="7.1" stroke-width="2.6" stroke-dasharray="2.79 2.79"/><circle cx="10" cy="10" r="5.2" stroke-width="1.7"/><circle cx="10" cy="10" r="1.7" stroke-width="1.5"/></svg>`;
const DOCK = [
  { id: "home", label: "Home", icon: "⌂" },
  { id: "wardrobe", label: "Wardrobe", icon: "◫" },
  { id: "store", label: "Store", icon: BAG },
  { id: "settings", label: "Settings", icon: COG },
];
/* The sky of where the player is, for the strip at the top of every tab: the colour at the top of that place's
   picture at that time of day (the art's L.up), a paler band under it, and the sun or moon of that time. */
const SKY = { morning: ["#5d7ea3", "#c9553f"], golden: ["#d27a58", "#fdf3cf"], night: ["#0e1a30", "#f2ecd6"] };
const skyCache = {};
const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
function paintSky() {
  const S = app.S, place = S.here, time = shownTime(S, place), k = `${place}.${time}`;
  if (!skyCache[k]) {
    let up = null;
    try { up = sceneParts(homeScene(S, place, app.real(), { animate: false, time })).L.up; } catch { /* a place with no picture yet */ }
    const sky = /^#[0-9a-fA-F]{6}$/.test(up || "") ? up : SKY[time][0];
    skyCache[k] = [sky, mixHex(sky, "#f6efe0", 0.32), SKY[time][1]];
  }
  const [sky, sky2, sun] = skyCache[k], st = document.body.style;
  st.setProperty("--sky", sky); st.setProperty("--sky2", sky2); st.setProperty("--sun", sun);
}

export function show(name, props = {}) {
  const prev = app.screen;
  if (prev && app.screens[prev]?.leave) app.screens[prev].leave();
  closeSheet(true);
  hideTip();
  app.from = prev || null;
  app.screen = name;
  if (name !== "home") stopMusic(); // the music is Home's (a tune tried out in the dev tools stops here too)
  if (name === "wardrobe") { markSeen(app.S, name); app.save(); }
  app.props = props;
  const root = $("#screen");
  root.className = `screen screen-${name}`;
  root.innerHTML = "";
  const def = app.screens[name];
  const full = def?.fullscreen;
  $("#dock").hidden = !!full;
  document.body.classList.toggle("is-full", !!full);
  document.body.classList.toggle("is-home", name === "home");
  document.body.classList.toggle("is-take", name === "take");
  paintSky();
  paintDock();
  def?.render(root, props);
  root.scrollTop = 0;
  /* the Wardrobe scrolls the page itself (its top stays put), so a new screen starts at the top of the page too */
  if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
}
export const refresh = () => show(app.screen, app.props);
/* The dots of the bottom row. The Album is a tab of the Wardrobe, so a new postcard puts its dot on the Wardrobe
   (and on that tab, ui/wardrobe.js) until the tab is looked at. */
export function paintDock() {
  app.badge = { wardrobe: newIn(app.S, "wardrobe") || newIn(app.S, "album") };
  renderDock();
}

/* The bottom row: two tabs, Sing, two tabs (full-screen home board, 2026-11-14). Sing is the same button on every
   tab and starts the next step from wherever it is pressed. With no garment chosen yet it says Pick and goes to the
   picker on Home; with all nine on it says Mix and opens the Wardrobe's "Mix a postcard". */
/* The time of day Home shows: the one being sung, or one the player has gone back to. Only a time already reached
   can be gone back to (the dev tools can open all three: visitableTimes); a visit that no longer fits (another
   place, a place started again, the dev switch turned off) is dropped. */
/* The cosmetic sky Home shows (Morning / Golden hour / Night). Any unlocked sky can be worn while singing;
   only dev-tools peeking at an unreached sky counts as `visiting` (look-only). */
export function shownTime(S = app.S, place = S.here) {
  return skyOf(S, place);
}
export const visiting = (S = app.S, place = S.here) => !reachedTimes(S, place).includes(skyOf(S, place));

function singButton() {
  const S = app.S, place = S.here;
  if (!currentTime(S, place)) return { big: "Mix", small: "a postcard", label: "Mix a postcard", go: () => show("wardrobe", { tab: "dress" }) };
  if (S.ftue === "pick") return { big: "Pick", small: "the Hat cat", label: "Tap the Hat cat on the left first", go: () => {
    if (app.screen !== "home") return show("home", { noAutoPick: true });
    /* "Pick the Hat cat" picks the Hat cat: the button presses the glowing box for the player. It used to hop the
       cat and say a sentence, and nothing else (the feedback of 2026-12-07 and 2026-12-11). Only if the box is not
       there does it still say where to tap. */
    const cell = document.querySelector('.home-cell[data-zone="bottom"]');
    if (cell) return cell.click();
    hopCat($("#home-scene"), "bottom"); toast("Tap the glowing Hat cat box on the left!");
  } };
  const nt = nextTake(S, place);
  if (!nt) return { big: "Pick", small: "a garment", label: "Pick a garment", go: () => (app.screen === "home" ? app.screens.home.openPicker() : show("home")) };
  const isGame = playMode(S) === "game";
  return {
    big: isGame ? "Play" : "Sing",
    small: isGame ? `stage ${nt.step}` : `step ${nt.step}`,
    label: isGame ? `Play stage ${nt.step}` : `Sing step ${nt.step}, ${nt.drill.name}`,
    go: () => {
      if (S.ftue === "dress") { S.ftue = "done"; app.save(); }
      return beatPending(S, place) ? show("home") : show(isGame ? "game" : "take", { ctx: nextTake(S, place) });
    },
  };
}
function renderDock() {
  const d = $("#dock");
  const tab = (t) => `<button class="tab${app.screen === t.id ? " on" : ""}" data-tab="${t.id}" aria-label="${t.label}"${app.screen === t.id ? ' aria-current="page"' : ""}><span class="ti" aria-hidden="true">${t.icon}</span><span>${t.label}</span>${app.badge?.[t.id] ? '<i class="dot" aria-label="something new"></i>' : ""}</button>`;
  const sing = singButton();
  d.innerHTML = `${DOCK.slice(0, 2).map(tab).join("")}<button class="dock-sing" data-act="sing" aria-label="${esc(sing.label)}"><b>${sing.big}</b><span>${esc(sing.small)}</span></button>${DOCK.slice(2).map(tab).join("")}`;
  $$(".tab", d).forEach((b) => (b.onclick = () => show(b.dataset.tab)));
  /* Sing is always the next step of the time being sung: a visit to another time of day ends with it */
  $(".dock-sing", d).onclick = () => { app.visit = null; sing.go(); };
}

/* ---------- sheets and toasts ---------- */
let sheetClose = null;
export function sheet(html, { onClose = null, dismissable = true, tall = false } = {}) {
  closeSheet(true);
  const root = $("#sheet-root");
  root.innerHTML = `<div class="scrim"></div><section class="sheet${tall ? " tall" : ""}" role="dialog" aria-modal="true"><div class="grab-zone${dismissable ? "" : " still"}" aria-hidden="true"><div class="grab"></div></div>${html}</section>`;
  root.hidden = false;
  requestAnimationFrame(() => root.classList.add("up"));
  sheetClose = onClose;
  if (dismissable) {
    $(".scrim", root).onclick = () => closeSheet();
    swipeToClose(root);
  }
  return $(".sheet", root);
}
/* A sheet that can be closed is also pulled down to close it, as a phone's own sheets are (the designer, 2026-12-06, of the
   Journey Map: "This type of menu I can't swipe down to close it please make it work"). A finger that moves down
   from where the sheet is scrolled to its top carries the sheet with it; let go far enough down, or with a quick
   flick, and it slides away and closes as a tap on the scrim does; otherwise it springs back. Anywhere else (the
   sheet scrolled down, a list inside it scrolled, a sideways move along a shelf) the finger scrolls as before, except
   on the bar with the grab, which stays at the top of a scrolled sheet (the Journey Map opens scrolled to the stop
   the player is at) and always pulls. */
const PULL_CLOSE = 110, PULL_FLICK = 0.55; // px, and px per ms
export function swipeToClose(root) {
  const el = $(".sheet", root), scrim = $(".scrim", root);
  if (!el) return;
  let y0 = 0, x0 = 0, dy = 0, trail = [], state = "idle"; // idle | wait | pull | scroll; trail: the last moves, [y, ms]
  /* is there something between the finger and the sheet that is scrolled down, which a pull should scroll instead? */
  const scrolledAbove = (t) => {
    for (let n = t; n && n !== el.parentNode; n = n.parentNode) if (n.nodeType === 1 && n.scrollTop > 0) return true;
    return false;
  };
  const move = (d) => {
    el.style.transform = `translate(-50%, ${Math.round(d)}px)`;
    if (scrim) scrim.style.opacity = String(Math.max(0, 1 - d / Math.max(200, el.offsetHeight)));
  };
  const settle = () => { el.style.transform = ""; if (scrim) scrim.style.opacity = ""; setTimeout(() => { if (scrim && state === "idle") scrim.style.transition = ""; }, 300); };
  el.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) { state = "idle"; return; }
    const p = e.touches[0];
    y0 = p.clientY; x0 = p.clientX; dy = 0; trail = [[y0, e.timeStamp]];
    /* the bar with the grab stays at the top however far the sheet is scrolled: from there it always pulls */
    state = e.target.closest && e.target.closest(".grab-zone") ? "wait" : scrolledAbove(e.target) ? "scroll" : "wait";
  }, { passive: true });
  el.addEventListener("touchmove", (e) => {
    if (state === "idle" || state === "scroll") return;
    const p = e.touches[0], ddy = p.clientY - y0, ddx = p.clientX - x0;
    if (state === "wait") {
      if (Math.abs(ddy) < 6 && Math.abs(ddx) < 6) return;
      /* up, or sideways: the page's own scroll */
      if (ddy <= 0 || Math.abs(ddx) > Math.abs(ddy)) { state = "scroll"; return; }
      state = "pull"; y0 = p.clientY; // start from here, so the sheet does not jump
      el.style.transition = "none";
      if (scrim) scrim.style.transition = "none";
    }
    if (e.cancelable) e.preventDefault(); // the sheet moves, the page under it does not scroll or bounce
    dy = Math.max(0, p.clientY - y0);
    move(dy);
    trail.push([p.clientY, e.timeStamp]);
    while (trail.length > 2 && e.timeStamp - trail[0][1] > 100) trail.shift();
  }, { passive: false });
  const end = (e) => {
    if (state !== "pull") { state = "idle"; return; }
    state = "idle";
    /* how fast the finger went down over its last tenth of a second; held still before letting go, it is no flick
       (the finger's place when it lets go is where it last moved, so the speed is taken from the moves) */
    const [a, b] = [trail[0], trail[trail.length - 1]];
    const speed = trail.length > 1 && e.timeStamp - b[1] < 80 ? (b[0] - a[0]) / Math.max(1, b[1] - a[1]) : 0;
    if (dy > PULL_CLOSE || (speed > PULL_FLICK && dy > 24)) {
      const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { closeSheet(); return; }
      el.style.transition = "transform .22s cubic-bezier(.3, .6, .4, 1)";
      if (scrim) { scrim.style.transition = "opacity .22s"; scrim.style.opacity = "0"; }
      el.style.transform = "translate(-50%, 100%)";
      let done = false;
      const finish = () => { if (done) return; done = true; if ($(".sheet", root) === el) closeSheet(); };
      el.addEventListener("transitionend", finish, { once: true });
      setTimeout(finish, 300);
    } else {
      /* spring back with the sheet's own easing (not in an animation frame: a phone may hold those back) */
      el.style.transition = "";
      if (scrim) scrim.style.transition = "opacity .28s";
      void el.offsetHeight;
      settle();
    }
  };
  el.addEventListener("touchend", end);
  el.addEventListener("touchcancel", end);
}
export function closeSheet(silent = false) {
  const root = $("#sheet-root");
  if (!root || root.hidden) return;
  root.classList.remove("up");
  root.hidden = true;
  root.innerHTML = "";
  const cb = sheetClose;
  sheetClose = null;
  if (!silent && cb) cb();
}
let toastT = 0;
export function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("on"), 2400);
}

/* ---------- the voice ----------
   mic is the real thing. The others are test tools (design doc: touch voice stays a test tool):
   god = sings everything in tune, human = a little flat and shaky (still on the note), wobbly = drifts a
   semitone either side (close), tufty = one clear miss per phrase, half = stops halfway, silent = nothing,
   touch = press the lane. */
/* How the lane draws the cat when the notes are short. The first is the game's own; the rest are kept for
   comparing (see lane-body.js). */
export const LANE_MODES = [
  { id: "snap", name: "The game’s: a thin line inside the notes, following the voice" },
  { id: "trace", name: "Before: fat following the voice, thread between" },
  { id: "slim", name: "B · One slim body, no fat pieces" },
  { id: "stub", name: "C · The head and its short trail, no body" },
];
export const VOICE_MODES = [
  { id: "mic", name: "Microphone" },
  { id: "god", name: "Auto-singer, in tune" },
  { id: "human", name: "Auto-singer, a little flat" },
  { id: "late", name: "Auto-singer, in tune, heard 0.12 s late" },
  { id: "low", name: "Auto-singer, an octave low" },
  { id: "slide", name: "Auto-singer, slides between notes" },
  { id: "wobbly", name: "Auto-singer, drifting (close)" },
  { id: "tufty", name: "Auto-singer, one wrong note" },
  { id: "half", name: "Auto-singer, stops halfway" },
  { id: "silent", name: "Silence" },
  { id: "touch", name: "Press the lane to sing" },
];
export const touchVoice = { down: false, midi: null };
export async function prepareVoice() {
  if (app.S.dev.voice !== "mic") return true;
  if (micReady()) return true;
  return openMic();
}
/* One frame of voice. note = the note under the playhead (null between notes); T = the running take. */
export function readVoice(t, note, T) {
  switch (app.S.dev.voice) {
    case "god": return VOICES.good(t, note, T);
    case "tufty": return VOICES.tufty(t, note, T);
    case "human": return VOICES.human(t, note, T);
    case "late": return LATE_VOICE(t, note, T);
    case "low": { const f = VOICES.human(t, note, T); return f ? { ...f, midi: f.midi - 12 } : null; }
    case "slide": return VOICES.slide(t, note, T);
    case "wobbly": return VOICES.wobbly(t, note, T);
    case "half": return VOICES.half(t, note, T);
    case "silent": return null;
    case "touch": return touchVoice.down && touchVoice.midi != null ? { midi: touchVoice.midi + Math.sin(t * 29) * 0.03, conf: 0.95 } : null;
    default: return readMic();
  }
}

/* The cat of one garment hops once: the garment whose card was tapped on the home page, or the one just put on.
   Nothing stays on the picture (the designer, 2026-11-14). The art marks the cat's pieces with data-zone; with reduced
   motion nothing moves. */
export function hopCat(el, zone) {
  const z = drawZone(zone);
  if (!el || !z) return;
  for (const x of el.querySelectorAll(`[data-zone="${z}"]`)) {
    x.classList.remove("lc-picked");
    x.getBoundingClientRect(); // restart the hop when picked again
    x.classList.add("lc-picked");
    clearTimeout(x._lcPick);
    x._lcPick = setTimeout(() => x.classList.remove("lc-picked"), 900);
  }
}

/* A falling leaf pressed (the designer, 2026-11-28: "Make the leaves clickable. When it's clicked it falls down even quicker.
   User can only click it once"): its fall runs three and a half times as fast to the ground, and a second press
   does nothing; once it has landed and comes down again from the top it is a new leaf, and answers again. A leaf
   on Home's effects layer is answered there (home-fx.js). No sound; nothing with less motion (no fall to hurry). */
function leafTap(t) {
  if (t._lcFast) return;
  const a = t.getAnimations ? t.getAnimations().find((x) => x.animationName === "lc-leaf") : null;
  if (!a) return;
  t._lcFast = true;
  a.playbackRate = 3.5;
  t.addEventListener("animationiteration", () => { a.playbackRate = 1; t._lcFast = false; }, { once: true });
}

/* A pat on a cat or on the judge is counted (state.js pat). The save is written a moment after the last pat, not at
   every one of a quick run of them, and at once when the page is put away. */
let patTimer = 0;
const keepPats = () => { clearTimeout(patTimer); patTimer = 0; app.save(); };
function countPat(who) {
  if (!pat(app.S, who)) return;
  clearTimeout(patTimer);
  patTimer = setTimeout(keepPats, 1200);
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden && patTimer) keepPats(); });

/* A drawing answers a touch: pat a cat or the judge, tap the yuzu, the lamp, the sun. The art marks what can be tapped
   with data-tap and does the rest in CSS (ART_CSS); data-group makes several pieces answer as one. */
export function wireTaps(el) {
  if (!el) return;
  el.onclick = (e) => {
    const t = e.target.closest ? e.target.closest("[data-tap]") : null;
    /* a thing that cannot be pressed for now (data-locked: the station's signal while its train is out) does nothing */
    if (!t || !el.contains(t) || t.hasAttribute("data-locked")) return;
    if (t.dataset.tap === "leaf") { if (app.S.settings.sound !== false && !t._lcFast) tapSound("leaf", app.S.here); return leafTap(t); }
    const group = t.dataset.group, els = group ? [...el.querySelectorAll(`[data-group="${group}"]`)] : [t];
    if (app.S.settings.sound !== false) tapSound(t.dataset.tap, app.S.here);
    countPat(t.dataset.tap);
    /* the thing may be one the stop's deed asks for (the jungle's three animals): the last of them wins the charm,
       and Home, drawn again, lets it fall onto the judge's head */
    if (app.screen === "home" && noteTap(app.S, app.S.here, t.dataset.tap)) { app.save(); setTimeout(() => app.screen === "home" && show("home", { noAutoPick: true }), 650); }
    else if (app.screen === "home" && CHARM_DEEDS[app.S.here]?.kind === "taps" && CHARM_DEEDS[app.S.here].taps.includes(t.dataset.tap)) app.save();
    /* a thing that stays changed when pressed (the jungle's heart, red or pink): the art names a class with
       data-toggle, and it goes on the page's root, so it holds while the picture is drawn again; it is not saved */
    if (t.dataset.toggle) document.documentElement.classList.toggle(t.dataset.toggle);
    for (const x of els) {
      x.classList.remove("lc-tapped");
      x.getBoundingClientRect(); // restart the animation when tapped again
      x.classList.add("lc-tapped");
      clearTimeout(x._lcTap);
      x._lcTap = setTimeout(() => x.classList.remove("lc-tapped"), 1400);
    }
  };
}

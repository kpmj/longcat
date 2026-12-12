/* The save, and everything derived from it. Pure functions over a plain object; the browser layer persists it.
   The save is only "things that happened" (design doc section 8): takes, garments with each step's shape, the
   judge's learned faces, the singing days, each month's postcards, the treats earned and spent and the cats
   brought home. Nothing in it ever goes down (treats are earned minus spent, and both only grow). */
import {
  STEPS, ZONE_IDS, TIME_IDS, TIMES, PLACES, PLACE_IDS, ROUTE_IDS, OPEN_AFTER, CALENDAR_LAUNCH, VISIT_MONTHS, VISITORS,
  TUTORIAL_FACES, MIX_LINE, placeById, timeById, garmentLook, garmentName, kindFor, yarnFor,
  TREATS, FREE_CATS, SHOP_CATS, SHOP_ANIMALS, isAnimal, priceOf, catCoat, knitOf, knitGarment, drillKey, CHARM_DEEDS, rideInto, RIDES,
} from "./content.js";
import { drillForStep } from "./drill/drills.js";
import { growAfter } from "./drill/sls.js";

export const SAVE_KEY = "longcat-save-v1";
export const VERSION = 1;
const MAX_TAKES = 4000;

/* ---------- dates (local calendar days, as YYYY-MM-DD) ---------- */
const pad = (n) => String(n).padStart(2, "0");
export const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parseDay(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
export function nowFor(S, real = new Date()) {
  const d = new Date(real.getTime());
  d.setDate(d.getDate() + (S?.dev?.dayOffset || 0));
  return d;
}
export const todayKey = (S, real) => dateKey(nowFor(S, real));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function monthLabel(key) {
  const d = parseDay(key);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/* ---------- the save ---------- */
export function freshSave(real = new Date()) {
  return {
    v: VERSION,
    created: dateKey(real),
    here: "onsen",
    onboarded: false,
    ftue: "pick",                    // guided story tutorial on Home: "pick" -> "sing" -> "dress" -> "done"
    fullJourney: false,              // Free trial covers Stop 1 (Hot Spring); one-time unlock ($1.99) opens Stops 2-10 + Little Otter
    endingDone: false,               // true once the player completes the Stop 10 <Cast Off> playable finale
    settings: { range: null, nudge: 0, sound: true, music: true, letterNotify: false, flowMode: true },
    voice: { bestBreath: 0, bestLow: null, bestHigh: null, bestCombo: 0, goldSteps: 0, smoothed: 0, finales: 0, firstShapes: {}, latestShapes: {} },
    faces: 0,
    journal: [],
    takes: [],
    months: {},
    letters: [],
    opened: [],                      // places the calendar had opened before 2026-11-24: they stay open
    station: true,                   // the living room's month became the station's (2026-11-28); see livingroomToStation
    visit: visitId(dateKey(real)),   // who is visiting now ("newyear-2027"), or null; see keepVisit
    tips: [],                        // one-time tips already shown
    said: [],                        // syllables the cat has already said once on its own
    heard: [],                       // drills the player has met (ids): their card does not come up by itself again; see heardDrill
    noDemo: [],                      // drills whose demo the player turned off on their card (a trial, 2026-12-10); see demoOff
    ticketRead: false,               // the return ticket has been looked at (content.js RETURN_TICKET)
    rides: [],                       // the stops whose ride in has been seen (content.js RIDES); see rideToShow
    lag: null,                       // seconds this phone and singer run behind the beat, as the last takes measured it; see keepLag
    marks: { album: 0, wardrobe: 0 }, // how much the album and wardrobe held when last opened (the dock's dots)
    cats: [...FREE_CATS],            // the singers that are the player's for good: cat kinds and animal ids
    catNames: {},                    // the names the player gave them
    pats: { cat: 0, judge: 0 },      // how often a cat and the judge were patted, counted from 2026-11-28 on; see pat
    treats: { earned: 0, spent: 0, day: null, n: 0 }, // n = the takes that earned treats on `day`
    dev: { dayOffset: 0, voice: "mic", panel: false, shortBody: "snap", demoVoice: "rec2", recVoice: true, voice2: true, drillEdits: null, homeMusic: "yuzu", yuzuHome: true, micMode: "speaker", between: "both", firstNote: true, headDelay: null, view: "sweep", allTimes: false, unlockAll: false, allLocations: false, freeTreats: false, reviewStops: false, replayRides: false,
      /* three trials of the singing itself, behind Dev tools (the designer, 2026-12-10: 「甲乙丙」, docs/feedback/2026-12-10-gameplay.md):
         a chord under the singer ("off" | "soft" | "full"), less waiting, and singing well staying on the garment */
      tryChord: "off", tryWait: false, tryMark: false,
      /* six trials of making a step a game, behind Dev tools (the designer, 2026-12-11: all six 「做成開關」 on the board
         docs/design/longcat-drills-fun.md); see tryFun */
      tryReveal: false, tryPrize: false, tryRise: false, tryActing: false, tryAnimal: false, tryDuet: false,
      /* six changes from the SLS study (the designer, 2026-12-12: all six 「做成開關」 on the board
         docs/design/longcat-sls-drills.md, then 甲乙丙丁戊 into the game for everyone the same day); see trySls.
         `slsTop`: how far the hat's top has grown (丙); `slsLive`: this save has had 甲 to 戊 turned on once */
      slsSemi: true, slsUphold: true, slsGrow: true, slsNoo: true, slsFast: true, slsEnough: false, slsTop: 0, slsLive: true },
  };
}

/* 2026-11-28: the train station took the judge's living room's month (the designer: "Replace the judges living room with the
   station"), and its three cats and yarns. A save from before keeps what it had there, once: the month (its garments,
   which go on with the same cats, and its postcards, each still showing the living room), its letter, its being
   open, and the player being there */
function livingroomToStation(o) {
  if (o.station) return o;
  const r = (id) => (id === "livingroom" ? "station" : id), out = { ...o, station: true };
  if (Array.isArray(o.opened)) out.opened = o.opened.map(r);
  if (Array.isArray(o.letters)) out.letters = o.letters.map(r);
  if (o.here === "livingroom") out.here = "station";
  if (o.months && typeof o.months === "object" && o.months.livingroom && !o.months.station) {
    out.months = { ...o.months, station: o.months.livingroom };
    delete out.months.livingroom;
  }
  return out;
}

/* 2026-12-06: the 7 redesigned handcrafted stops replace the 7 legacy middle stops, preserving all
   opened stops, letters, garments, and postcards cleanly across saves. */
const LEGACY_PLACE_MAP = {
  camping: "teaterrace",
  bus: "shrine",
  library: "bookterrace",
  beach: "sunflower",
  rooftop: "rainyeaves",
  nightmarket: "harbourmarket",
  skilift: "kitevalley",
};
function legacyPlacesToNewSeven(o) {
  const r = (id) => LEGACY_PLACE_MAP[id] || id;
  const out = { ...o };
  if (Array.isArray(o.opened)) out.opened = [...new Set(o.opened.map(r))];
  if (Array.isArray(o.letters)) out.letters = [...new Set(o.letters.map(r))];
  if (o.here && LEGACY_PLACE_MAP[o.here]) out.here = r(o.here);
  if (o.months && typeof o.months === "object") {
    const months = { ...o.months };
    for (const [oldId, newId] of Object.entries(LEGACY_PLACE_MAP)) {
      if (months[oldId] && !months[newId]) {
        months[newId] = months[oldId];
        delete months[oldId];
      }
    }
    out.months = months;
  }
  return out;
}

export function migrate(o, real = new Date()) {
  const base = freshSave(real);
  if (!o || typeof o !== "object" || o.v !== VERSION) return base;
  o = legacyPlacesToNewSeven(livingroomToStation(o));
  const S = { ...base, ...o };
  S.settings = { ...base.settings, ...(o.settings || {}) };
  S.voice = cleanVoice(o.voice);
  S.ftue = FTUE_STEPS.includes(o.ftue) ? o.ftue : (S.onboarded ? "done" : "pick");
  /* 2026-11-14: cat kinds are cast per month (content.js kindFor), no longer a setting; an old choice is dropped */
  delete S.settings.kinds;
  S.dev = { ...base.dev, ...(o.dev || {}) };
  /* 2026-11-24: places open by singing, not by the date. What the calendar had opened in this save stays open */
  S.opened = Array.isArray(o.opened) ? o.opened.filter((id) => PLACE_IDS.includes(id)) : PLACE_IDS.filter((id, i) => i > 0 && calendarKey(i) <= todayKey(S, real));
  /* and a place the player has been to is never shut again, however it was opened (the dev panel's date, say) */
  for (const id of PLACE_IDS.slice(1)) if (!S.opened.includes(id) && (S.here === id || S.letters.includes(id) || takesAt(S, id) > 0)) S.opened.push(id);
  /* preserve full-journey access for existing saves that already traveled past Stop 1 */
  if (typeof o.fullJourney === "boolean") S.fullJourney = o.fullJourney;
  else S.fullJourney = S.here !== "onsen" || PLACE_IDS.slice(1).some((id) => takesAt(S, id) > 0);
  S.endingDone = !!o.endingDone;
  /* 2026-12-07: the journey is the ten stops; the stops being tried after the station are the designer's to look at (Dev
     tools, "Review stops"). A save that has already been to one keeps seeing them: nothing it has is hidden. */
  if (typeof o.dev?.reviewStops !== "boolean") S.dev.reviewStops = PLACE_IDS.some((id) => !ROUTE_IDS.includes(id) && (S.here === id || takesAt(S, id) > 0));
  keepVisit(S, real);
  /* 2026-11-14: the recorded voice became the demo voice. A save from before it existed holds whichever synthesised
     voice was picked last; it moves to the recorded one once, and the Dev panel can still choose another. */
  if (!o.dev || !o.dev.recVoice) { S.dev.demoVoice = "rec"; S.dev.recVoice = true; }
  /* 2026-11-27: the recorded voice was made a second time, edited from the recordings instead of synthesised, and
     chosen as the game's voice. A save that holds the first making moves to the second once; a save where the Dev
     panel had picked some other voice keeps it. */
  if (!o.dev || !o.dev.voice2) { if (S.dev.demoVoice === "rec") S.dev.demoVoice = "rec2"; S.dev.voice2 = true; }
  /* 2026-11-27: "Yuzu Bath" became Home's tune. A save from before holds whichever tune the Dev panel had last
     (the music box, unless it was changed); it moves to the new one once, and the Dev panel can still choose. */
  if (!o.dev || !o.dev.yuzuHome) { S.dev.homeMusic = "yuzu"; S.dev.yuzuHome = true; }
  /* 2026-12-06: between two sets the next set's first note is sung again, beside the chords (take-screen.js
     playCues). A save that holds the old default, chords alone, moves to both once; a pick made after this stays. */
  if (!o.dev || !o.dev.firstNote) { if (S.dev.between === "chords") S.dev.between = "both"; S.dev.firstNote = true; }
  /* 2026-12-12: 甲 to 戊 of the SLS study are the game's (the designer: 「可以把甲乙丙丁戊都放進正式版裡面嗎」). A save from
     before, where they were Dev tools' trials and off, turns them on once; Dev tools can still turn one off. */
  if (!o.dev || !o.dev.slsLive) { for (const k of ["slsSemi", "slsUphold", "slsGrow", "slsNoo", "slsFast"]) S.dev[k] = true; S.dev.slsLive = true; }
  for (const k of ["journal", "takes", "letters"]) if (!Array.isArray(S[k])) S[k] = [];
  if (!S.months || typeof S.months !== "object") S.months = {};
  /* 2026-11-14: coats (swapped fur) became yarn (a swapped sleeve); an old month's coat swaps are dropped */
  for (const m of Object.values(S.months)) if (m && typeof m === "object") delete m.coats;
  if (!PLACE_IDS.includes(S.here)) S.here = "onsen";
  if (!Array.isArray(S.tips)) S.tips = [];
  if (!Array.isArray(S.said)) S.said = [];
  /* 2026-12-08: the rides between the stops. A save from before has seen none: each plays once, the first time its
     stop is reached after this, and is on the map after that */
  S.rides = Array.isArray(o.rides) ? [...new Set(o.rides.filter((id) => typeof id === "string" && rideInto(id)))] : [];
  S.lag = Number.isFinite(o.lag) ? Math.min(LAG_KEEP_MAX, Math.max(0, o.lag)) : null;
  /* 2026-11-24: the drills the player has met. A save from before has met the drill of every step it has sung */
  if (!Array.isArray(o.heard)) {
    S.heard = [];
    for (const place of Object.keys(S.months)) for (const t of TIME_IDS) for (const z of ZONE_IDS)
      for (let k = 1; k <= Math.min(STEPS, progress(S, place, t, z)); k++) hearDrill(S, drillKey(drillForStep(k, z, t)));
  } else S.heard = o.heard.filter((id) => typeof id === "string");
  /* 2026-12-10: the drills whose demo the player turned off (a trial behind Dev tools; see demoOff) */
  S.noDemo = Array.isArray(o.noDemo) ? o.noDemo.filter((id) => typeof id === "string") : [];
  /* 2026-11-15: treats and cats of one's own. A save from before starts with the four free cats and no treats */
  S.cats = [...new Set([...FREE_CATS, ...(Array.isArray(o.cats) ? o.cats.filter((id) => typeof id === "string") : [])])];
  S.catNames = o.catNames && typeof o.catNames === "object" ? { ...o.catNames } : {};
  /* 2026-11-28: pats are counted. A save from before starts at none: what was patted earlier was never kept */
  S.pats = { cat: patCount(o.pats && o.pats.cat), judge: patCount(o.pats && o.pats.judge) };
  S.treats = { ...base.treats, ...(o.treats && typeof o.treats === "object" ? o.treats : {}) };
  for (const k of ["earned", "spent", "n"]) S.treats[k] = Math.max(0, Math.floor(Number(S.treats[k]) || 0));
  /* 2026-11-15: the album's dot counts postcards only; a mark that also counted the faces would hide new cards */
  if (S.marks && S.marks.album > allCards(S).length) S.marks = { ...S.marks, album: allCards(S).length };
  /* a save from before the dots: everything in it counts as seen */
  if (!o.marks || typeof o.marks !== "object") S.marks = drawerCounts(S);
  return S;
}

export function loadSave(storage, real = new Date()) {
  try {
    const raw = storage?.getItem(SAVE_KEY);
    return migrate(raw ? JSON.parse(raw) : null, real);
  } catch {
    return freshSave(real);
  }
}
export function writeSave(storage, S) {
  try { storage?.setItem(SAVE_KEY, JSON.stringify(S)); return true; } catch { return false; }
}

/* ---------- places: each place is 1 pass (3 garments = 36 steps); finishing all 3 opens the next stop ---------- */
const SLOT = "morning";
function calendarKey(index) {
  const m0 = CALENDAR_LAUNCH.month - 1 + index;
  return `${CALENDAR_LAUNCH.year + Math.floor(m0 / 12)}-${pad((m0 % 12) + 1)}-01`;
}
/* THE STOPS OF THE JOURNEY (the designer, 2026-12-07: 「我只想要十個地點 後面的是給我自己去審核用的 … 正式發行是看不到的」).
   The player's journey is the ten stops of her line (content.js ROUTE_IDS). The stops being tried after the station
   (`trial`) exist only while Dev tools → "Review stops" is on: then they stand after the station, each opening when
   the one before is done. Everything that lists, counts or opens stops for the player asks here, never PLACE_IDS. */
export const reviewStops = (S) => !!S?.dev?.reviewStops;
export const placeIds = (S) => (reviewStops(S) ? PLACE_IDS : ROUTE_IDS);
export const placeList = (S) => (reviewStops(S) ? PLACES : PLACES.filter((p) => !p.trial));
export function setReviewStops(S, on) {
  S.dev = S.dev || {};
  S.dev.reviewStops = !!on;
  if (!placeIds(S).includes(S.here)) S.here = ROUTE_IDS[ROUTE_IDS.length - 1];
  return S.dev.reviewStops;
}
export function openedPlaces(S) {
  const ids = placeIds(S);
  if (S.dev?.allLocations) return [...ids];
  const kept = Array.isArray(S.opened) ? S.opened : [];
  return ids.filter((id, i) => i === 0 || kept.includes(id) || monthDone(S, ids[i - 1]));
}
/* the next place to open, the place before it, and how many steps are left to finish its 3 garments */
export function nextOpening(S) {
  const ids = placeIds(S), open = openedPlaces(S), i = ids.findIndex((id) => !open.includes(id));
  if (i < 0) return null;
  const after = ids[i - 1];
  return { place: ids[i], after, left: ZONE_IDS.reduce((n, z) => n + STEPS - Math.min(STEPS, progress(S, after, SLOT, z)), 0) };
}
/* an open place with something left to sing, other than `but` */
export const placeWaiting = (S, but = null) => openedPlaces(S).find((p) => p !== but && !monthDone(S, p)) || null;

/* ---------- a visit: the one thing the calendar still does ----------
   Switched off for now (content.js VISIT_MONTHS is empty, the designer 2026-11-27), so `S.visit` is always null.
   The save says who is visiting ("newyear-2027": which visit, and the year, so that its letter comes again the next
   year). It is set from the date when the game is opened and whenever Home is drawn (keepVisit), so that everything
   that draws a singer can ask the save and not the clock. */
export const visitOn = (key) => VISIT_MONTHS[Number(String(key || "").slice(5, 7))] || false;
function visitId(key) { const v = visitOn(key); return v ? `${v}-${key.slice(0, 4)}` : null; }
export function keepVisit(S, real) { S.visit = visitId(todayKey(S, real)); return S.visit; }
export const visiting = (S) => (S.visit ? String(S.visit).split("-")[0] : false);
/* the guests who may sing any garment anywhere while they are here */
export const visitors = (S) => VISITORS[visiting(S)] || [];
export const isVisitLetter = (id) => !PLACE_IDS.includes(id);

/* ---------- one place (1 pass = 3 garments; Morning / Golden / Night are pure cosmetic sky & yarn unlocks) ---------- */
export function monthOf(S, place) {
  if (!S.months[place]) S.months[place] = { active: {}, g: {}, cards: [], seen: {}, first: null, sky: "morning" };
  return S.months[place];
}
const peek = (S, place) => S.months[place] || { active: {}, g: {}, cards: [], seen: {}, first: null, sky: "morning" };
const gkey = (time, zone) => `${time}.${zone}`;

export const stepsOf = (S, place, _time, zone) => peek(S, place).g[gkey(SLOT, zone)] || [];
export const progress = (S, place, _time, zone) => stepsOf(S, place, SLOT, zone).length;
export const garmentDone = (S, place, _time, zone) => progress(S, place, SLOT, zone) >= STEPS;
export const garmentsDone = (S, place) => ZONE_IDS.filter((z) => garmentDone(S, place, SLOT, z)).length;
/* The cards her friends hand the judge to take home to her (content.js PLACES' nextHook): one from every stop of
   her line it has finished, but the last, where the station master hands over her bag instead. They are given back
   on the way home, in the ending, and the count is gone. */
export const cardsForHer = (S) => (S.endingDone ? 0 : ROUTE_IDS.slice(0, -1).filter((id) => garmentsDone(S, id) >= 3).length);
export const takesAt = (S, place) => ZONE_IDS.reduce((n, z) => n + progress(S, place, SLOT, z), 0);
export const monthDone = (S, place) => garmentsDone(S, place) >= ZONE_IDS.length;
export const timeDone = (S, place) => monthDone(S, place);

/* Cosmetic time-of-day skies unlock as you progress through a place's 3 garments:
   Start -> Morning; 1 garment (or 12 total steps) -> Golden hour; 2 garments (or 24 total steps) -> Night. */
export function reachedTimes(S, place) {
  if (S.dev?.allLocations) return [...TIME_IDS];
  const done = garmentsDone(S, place), steps = takesAt(S, place);
  const out = ["morning"];
  if (done >= 1 || steps >= STEPS) out.push("golden");
  if (done >= 2 || steps >= STEPS * 2) out.push("night");
  return out;
}
export const visitableTimes = (S, place) => (S.dev && S.dev.allTimes ? [...TIME_IDS] : reachedTimes(S, place));
export function skyOf(S, place) {
  const ok = visitableTimes(S, place), stored = peek(S, place).sky;
  if (stored && ok.includes(stored)) return stored;
  const reached = reachedTimes(S, place);
  return reached[reached.length - 1] || "morning";
}
export function setSky(S, place, time) {
  if (!TIME_IDS.includes(time) || !visitableTimes(S, place).includes(time)) return false;
  monthOf(S, place).sky = time;
  return true;
}
export const currentTime = (S, place) => (monthDone(S, place) ? null : skyOf(S, place));

/* THE HEAD CHARM IS WON BY THE STOP'S OWN DEED, or by finishing the stop (content.js CHARM_DEEDS; the designer, 2026-12-07).
   What a deed needs is kept with the stop (`deed` in its record): the things pressed, the skies sung under, the
   best run of notes, the longest steady note, the days sung, steps sung again, postcards made, gold stitches on
   the stop's own drills. All of it only grows, so a charm once won stays won. Nothing here is asked of a singer who
   cannot sing in tune: the stop finished gives the charm as it always did. */
const deedOf = (S, place) => { const d = peek(S, place).deed; return d && typeof d === "object" ? d : {}; };
const deedMark = (S, place) => { const m = monthOf(S, place); if (!m.deed || typeof m.deed !== "object") m.deed = {}; return m.deed; };
const count = (x) => Math.max(0, Number(x) || 0), listOf = (x) => (Array.isArray(x) ? x : []);
/* how far the stop's deed is: { kind, have, need, done }, or null where the stop has none */
export function deedProgress(S, place) {
  const D = CHARM_DEEDS[place];
  if (!D) return null;
  const d = deedOf(S, place);
  const have = D.kind === "garment" ? garmentsDone(S, place)
    : D.kind === "taps" ? D.taps.filter((t) => listOf(d.taps).includes(t)).length
    : D.kind === "skies" ? TIME_IDS.filter((t) => listOf(d.skies).includes(t)).length
    : D.kind === "days" ? new Set(listOf(d.days)).size
    : D.kind === "things" ? thingsHeld(S).length
    : D.kind === "steady" ? Math.floor(count(d.steady) * 10) / 10
    : count(d[D.kind]);
  return { kind: D.kind, have: Math.min(D.need, have), need: D.need, done: have >= D.need };
}
export const deedDone = (S, place) => !!deedProgress(S, place)?.done;
/* Her things the judge carries: one from each ride it has really taken (the ride seen, and the stop it goes to
   open: a ride watched from Settings before its stop is reached hands nothing over). All nine give the station's
   return ticket (content.js CHARM_DEEDS, RETURN_TICKET). */
export const thingsHeld = (S) => { const open = openedPlaces(S); return RIDES.filter((r) => rideSeen(S, r.to) && open.includes(r.to)).map((r) => r.thing); };
/* the back of the ticket has been read (the ticket turns itself over the first time it is worn; after that a tap does) */
export const ticketRead = (S) => !!S.ticketRead;
export function readTicket(S) { S.ticketRead = true; }
/* what the square under the time's seal says: the deed's own words, and how far it is where it is counted */
export function deedHint(S, place) {
  const D = CHARM_DEEDS[place], p = deedProgress(S, place);
  if (!D || !p) return null;
  const far = p.need > 1 && p.have > 0 && !p.done ? ` (${D.kind === "steady" ? `${p.have} s` : p.have} of ${p.need}${D.kind === "steady" ? " s" : ""})` : "";
  return `${D.hint}${far}`;
}
export const itemWon = (S, place) => monthDone(S, place) || deedDone(S, place);
/* A counted take, told to the stop's deed. True when this take won the charm (the caller lets it fall at Home). */
export function noteTakeDeed(S, place, { time = null, combo = 0, steadySec = 0, gold = false, own = false, retake = false } = {}, real = new Date()) {
  if (!CHARM_DEEDS[place]) return false;
  const was = itemWon(S, place), d = deedMark(S, place);
  if (TIME_IDS.includes(time) && !listOf(d.skies).includes(time)) d.skies = [...listOf(d.skies), time];
  const day = todayKey(S, real);
  if (!listOf(d.days).includes(day)) d.days = [...listOf(d.days), day].slice(-6);
  d.combo = Math.max(count(d.combo), Math.floor(count(combo)));
  d.steady = Math.max(count(d.steady), Math.round(count(steadySec) * 10) / 10);
  if (gold && own) d.ownGold = count(d.ownGold) + 1;
  if (retake) d.retake = count(d.retake) + 1;
  return !was && itemWon(S, place);
}
/* a thing pressed at Home: true when it was the last one the stop's deed wanted */
export function noteTap(S, place, id) {
  const D = CHARM_DEEDS[place];
  if (!D || D.kind !== "taps" || !D.taps.includes(id) || listOf(deedOf(S, place).taps).includes(id)) return false;
  const was = itemWon(S, place), d = deedMark(S, place);
  d.taps = [...listOf(d.taps), id];
  return !was && itemWon(S, place);
}
/* a postcard of the stop made by the player (Dress up's shutter) */
export function notePostcard(S, place) {
  if (!CHARM_DEEDS[place]) return false;
  const was = itemWon(S, place), d = deedMark(S, place);
  d.postcard = count(d.postcard) + 1;
  return !was && itemWon(S, place);
}
export const itemSeen = (S, place) => !!peek(S, place).item;
/* A cheat for looking at them (the designer, 2026-12-06: 「請加unlock所有頭上小物的cheat toggle off的話就是看現在每個地點的進度」):
   while it is on, the judge wears every place's head item, whatever the place's progress. It only changes what is
   shown: nothing is won or marked as seen by it (itemWon, itemSeen and a postcard's `item` stay the save's own), so
   switched off, every place shows its own progress again, and an item not yet won still falls in when it is. */
export const allItems = (S) => !!S.dev?.allItems;
export function setAllItems(S, on) {
  S.dev = S.dev || {};
  S.dev.allItems = !!on;
  return { on: S.dev.allItems };
}
/* what Home shows on the judge's head (the square under the time seal while it is not there) */
export const itemShown = (S, place) => allItems(S) || itemWon(S, place);
export const wearsItem = (S, place) => allItems(S) || (itemWon(S, place) && itemSeen(S, place));
export function seeItem(S, place) { monthOf(S, place).item = true; }

export function activeZone(S, place) {
  if (monthDone(S, place)) return null;
  const act = peek(S, place).active || {};
  const z = act[SLOT] || act.golden || act.night || null;
  return z && !garmentDone(S, place, SLOT, z) ? z : null;
}
export const needsPick = (S, place) => !monthDone(S, place) && activeZone(S, place) === null;

export function chooseZone(S, place, zone) {
  if (monthDone(S, place) || !ZONE_IDS.includes(zone) || garmentDone(S, place, SLOT, zone)) return false;
  monthOf(S, place).active[SLOT] = zone;
  return true;
}

/* The judge learns one face per step of the first garment (the tutorial), so faces = steps sung, up to 12. */
export const tutorialDone = (S) => S.faces >= STEPS;
export const latestFace = (S) => (S.faces > 0 ? TUTORIAL_FACES[Math.min(S.faces, STEPS) - 1].id : "neutral");
export const canTravel = (S) => tutorialDone(S) || !!S.dev?.allLocations;

export const isPlacePaywalled = (S, place) => place !== "onsen" && !S.fullJourney && !S.dev?.unlockAll && !S.dev?.allLocations;
export function unlockFullJourney(S) {
  S.fullJourney = true;
  const hadOtter = ownsCat(S, "otter");
  if (!hadOtter) {
    if (!Array.isArray(S.cats)) S.cats = [...FREE_CATS];
    S.cats.push("otter");
  }
  return { unlocked: true, gotOtter: !hadOtter };
}

/* Reversible toggle: unlocks all 10 stops, all 3 times of day, free travel & Little Otter while ON,
   and cleanly restores normal progression when turned OFF. */
export function setAllLocations(S, on) {
  S.dev = S.dev || {};
  S.dev.allLocations = !!on;
  if (on) {
    unlockFullJourney(S);
    S.ftue = "done";
  } else {
    const open = openedPlaces(S);
    if (!open.includes(S.here)) S.here = "onsen";
  }
  return { on: S.dev.allLocations, count: openedPlaces(S).length };
}
export const unlockAllLocations = (S) => ({ ok: true, ...setAllLocations(S, true) });
export function setFreeTreats(S, on) {
  S.dev = S.dev || {};
  S.dev.freeTreats = !!on;
  return { on: S.dev.freeTreats, total: treatsOf(S) };
}

/* The ride into a stop (content.js RIDES; ui/ride.js): it plays by itself the first time the stop is reached, once,
   and can be watched again from the stop's card on the map. `rideToShow` is the ride to play on arriving, or null */
export const rideSeen = (S, to) => Array.isArray(S.rides) && S.rides.includes(to);
export const rideToShow = (S, to) => (rideInto(to) && (!rideSeen(S, to) || replayRides(S)) ? rideInto(to) : null);
/* A cheat (the designer, 2026-12-08: 「設計一個cheat讓我每當選擇下個地點能夠重複播放這個動畫」): while it is on, the ride into a
   stop plays every time the stop is reached, seen or not. Off, each plays once again as before; it never touches
   which rides were seen (S.rides). In Settings → Help and in Dev tools */
export const replayRides = (S) => !!(S.dev && S.dev.replayRides);
export function setReplayRides(S, on) {
  S.dev = S.dev || {};
  S.dev.replayRides = !!on;
  return { on: S.dev.replayRides };
}
export function seeRide(S, to) {
  if (!rideInto(to) || rideSeen(S, to)) return false;
  S.rides = [...(Array.isArray(S.rides) ? S.rides : []), to];
  return true;
}

export function goTo(S, place) {
  if (!openedPlaces(S).includes(place)) return false;
  if (place !== "onsen" && !canTravel(S)) return false;
  S.here = place;
  return true;
}

/* The next take: where, which garment, which step, which drill (using the 10-place 4-Act progression). */
export function nextTake(S, place = S.here) {
  const zone = activeZone(S, place);
  if (!zone || monthDone(S, place)) return null;
  const time = skyOf(S, place);
  const step = progress(S, place, SLOT, zone) + 1;
  return { place, time, zone, step, drill: drillForStep(step, zone, time, place), seed: `${place}.${zone}` };
}

/* ---------- how far behind the beat the voice is heard ----------
   Every take measures it (match.js: the median of the first sung notes) and forgives it in the grade. The save
   keeps a running value so that the next take can draw its first notes in the right place before it has measured
   anything (ui/lane-body.js). Only takes sung into the microphone count. It is a number about timing, kept on this
   phone like the rest of the save; no sound is kept. */
const LAG_KEEP_MAX = 0.3;
export const knownLag = (S) => (Number.isFinite(S.lag) ? S.lag : null);
export function keepLag(S, lat) {
  if (!Number.isFinite(lat)) return knownLag(S);
  const x = Math.min(LAG_KEEP_MAX, Math.max(0, lat));
  S.lag = Math.round((S.lag == null ? x : S.lag + (x - S.lag) * 0.4) * 1000) / 1000;
  return S.lag;
}

/* ---------- the drills the player has met ----------
   A drill is met once a take of it reaches the count. A drill not met yet shows its card first (take-screen.js).
   It was made on 2026-11-24 so that the demo would play by itself only the first time, the take giving the first
   note alone after that; the designer played it and asked for the whole phrase back on every take the same day ("the player
   doesn't know what notes to sing next"), so the list now decides the card and nothing about the demo. */
export const heardDrill = (S, id) => Array.isArray(S.heard) && S.heard.includes(id);
export function hearDrill(S, id) {
  if (!Array.isArray(S.heard)) S.heard = [];
  if (id && !S.heard.includes(id)) S.heard.push(id);
}
/* ---------- the three trials of the singing (Dev tools, 2026-12-10) ----------
   Off for every player: each is a switch the designer turns on to sing with it. `tryChord`: the set's chord sounds softly
   under the singer. `tryWait`: the next step's demo starts as soon as the cat has grown, and a drill's demo can be
   turned off on its card, drill by drill (S.noDemo). `tryMark`: a gold step is drawn as a gold thread, each garment
   has a finish of its own to win (a step's `fin`), a step sung again never loses either, and a run of notes is
   counted inside one take. Turning a switch off puts the game back as players have it; nothing a switch showed is
   taken out of the save (a step keeps its `gold` and `fin`, a drill its place in `noDemo`), it is only not used. */
export const TRY_CHORDS = ["off", "soft", "full"];
export const tryChord = (S) => (TRY_CHORDS.includes(S?.dev?.tryChord) ? S.dev.tryChord : "off");
export const tryWait = (S) => !!S?.dev?.tryWait;
export const tryMark = (S) => !!S?.dev?.tryMark;
export function setTry(S, what, value) {
  S.dev = S.dev || {};
  if (what === "chord") S.dev.tryChord = TRY_CHORDS.includes(value) ? value : "off";
  else if (what === "wait") S.dev.tryWait = !!value;
  else if (what === "mark") {
    S.dev.tryMark = !!value;
    /* the reveal and the prize stand on what a take won (tryFun): without it they have nothing to show */
    if (!value) for (const k of FUN_NEEDS_MARK) if (S.dev[FUN_KEYS[k]]) S.dev[FUN_KEYS[k]] = false;
  }
  return { chord: tryChord(S), wait: tryWait(S), mark: tryMark(S) };
}
/* ---------- six trials of making a step a game (Dev tools, 2026-12-11) ----------
   the designer's picks on the board docs/design/longcat-drills-fun.md: all six as switches. Off for every player, each on
   its own switch; what each does is in drill/fun.js and where it happens in ui/take-screen.js.
     reveal  the end of a step is a reveal, the celebration has three sizes
     prize   the garment's finish is on the note area before the singing
     rise    the effects follow this step, and one counter is left of three
     acting  the judge loses its straight face through a clean run
     animal  a stop's own drill is its animal's round (the hot spring first)
     duet    call and response: the judge sings a set, the singer answers
   The reveal and the prize show what a take won, which is worked out only with `tryMark` on (丙 of 2026-12-10):
   turning either on turns that on, and turning that off turns them off. Nothing a switch showed is taken out of the
   save; turning all of them off puts the game back as players have it. */
export const FUN = ["reveal", "prize", "rise", "acting", "animal", "duet"];
const FUN_KEYS = { reveal: "tryReveal", prize: "tryPrize", rise: "tryRise", acting: "tryActing", animal: "tryAnimal", duet: "tryDuet" };
const FUN_NEEDS_MARK = ["reveal", "prize"];
export const tryFun = (S, what) => !!(FUN_KEYS[what] && S?.dev?.[FUN_KEYS[what]]);
export const funOn = (S) => Object.fromEntries(FUN.map((k) => [k, tryFun(S, k)]));

/* ---------- six changes from the SLS study (2026-12-12) ----------
   the designer's picks on the board docs/design/longcat-sls-drills.md: all six as switches, each its own; the same day 甲 to
   戊 went into the game for everyone (on in a new save, and turned on once in an old one: migrate), and 己 (That's
   enough) stayed a trial, off. Dev tools can turn any of them off or on. The rules are in drill/sls.js.
   `slsTop` is kept when 丙 is turned off, so turning it on again goes on from where the singer was. */
export const SLS_IDS = ["semi", "uphold", "grow", "noo", "fast", "enough"];
const SLS_KEYS = { semi: "slsSemi", uphold: "slsUphold", grow: "slsGrow", noo: "slsNoo", fast: "slsFast", enough: "slsEnough" };
export const trySls = (S, what) => !!(SLS_KEYS[what] && S?.dev?.[SLS_KEYS[what]]);
export const slsOn = (S) => Object.fromEntries(SLS_IDS.map((k) => [k, trySls(S, k)]));
export function setSls(S, what, on) {
  S.dev = S.dev || {};
  if (!SLS_KEYS[what]) return slsOn(S);
  S.dev[SLS_KEYS[what]] = !!on;
  return slsOn(S);
}
/* what planTake is given (drill/drills.js `sls`), or null with every switch off */
export function slsPlan(S) {
  const on = slsOn(S);
  if (!SLS_IDS.some((k) => on[k])) return null;
  return { semi: on.semi, uphold: on.uphold, noo: on.noo, fast: on.fast, ...(on.grow ? { grow: Math.max(0, Math.floor(S.dev.slsTop || 0)) } : {}) };
}
/* after a counted hat take with 丙 on: the top grows a semitone when the last set's top note was on the note */
export function growHatTop(S, plan, grade) {
  if (!trySls(S, "grow")) return false;
  const before = Math.max(0, Math.floor(S.dev.slsTop || 0)), after = growAfter(before, { plan, grade });
  S.dev.slsTop = after;
  return after > before;
}
export function setFun(S, what, on) {
  S.dev = S.dev || {};
  if (!FUN_KEYS[what]) return funOn(S);
  S.dev[FUN_KEYS[what]] = !!on;
  if (on && FUN_NEEDS_MARK.includes(what)) S.dev.tryMark = true;
  return funOn(S);
}
/* a drill's demo, turned off by the player on its card: only a drill already met, and only while the trial is on */
export const demoOff = (S, id) => tryWait(S) && heardDrill(S, id) && Array.isArray(S.noDemo) && S.noDemo.includes(id);
export function setDemoOff(S, id, off) {
  if (!Array.isArray(S.noDemo)) S.noDemo = [];
  if (!id) return false;
  const at = S.noDemo.indexOf(id);
  if (off && at < 0) S.noDemo.push(id);
  if (!off && at >= 0) S.noDemo.splice(at, 1);
  return S.noDemo.includes(id);
}

/* ---------- pats ---------- */
/* How often the player has patted a cat and the judge (the designer, 2026-11-28, on the board docs/design/longcat-story-play.md:
   count them from now on). A number only: nothing is earned by it and nothing reads it yet. It is for the label at
   the end of the story, which says what the player did ("Cats patted: 214."). */
const patCount = (n) => Math.max(0, Math.floor(Number(n) || 0));
export function pat(S, who) {
  if (who !== "cat" && who !== "judge") return 0;
  if (!S.pats || typeof S.pats !== "object") S.pats = { cat: 0, judge: 0 };
  S.pats[who] = patCount(S.pats[who]) + 1;
  return S.pats[who];
}

/* ---------- recording ---------- */
function logTake(S, ctx, grade, retake, real) {
  S.takes.push({
    date: todayKey(S, real), at: nowFor(S, real).toISOString(), place: ctx.place, time: ctx.time, zone: ctx.zone,
    step: ctx.step, drill: drillForStep(ctx.step, ctx.zone, ctx.time, ctx.place).id, retake, counted: !!grade.counted, voiced: grade.voicedRatio ?? null,
  });
  if (S.takes.length > MAX_TAKES) S.takes.splice(0, S.takes.length - MAX_TAKES);
}
/* folds = where along the take each off note sat (0 to 1); tuft = "this step has a fold", also what older saves have */
const stepRecord = (grade, S, real) => {
  const folds = Array.isArray(grade.folds) ? grade.folds.slice(0, 12) : grade.tuft ? [0.5] : [];
  const gold = !!(grade.counts && grade.counts.off === 0 && grade.counts.mid === 0 && grade.counts.good > 0);
  /* fin: the garment's own finish, won by this take (drill/finish.js: a tassel, a bobble, a pompom). The take sets it
     only with the trial on (tryMark), so no other save gains the field */
  return { shape: grade.shape || null, tuft: folds.length > 0, folds, gold, ...(grade.fin ? { fin: true } : {}), voiced: grade.voicedRatio ?? null, at: todayKey(S, real) };
};

/* Every completed take that heard a voice grows the garment one step, whatever the grade. */
export function recordTake(S, ctx, grade, real = new Date()) {
  logTake(S, ctx, grade, false, real);
  if (!grade.counted) return { counted: false };
  const m = monthOf(S, ctx.place);
  const k = gkey(SLOT, ctx.zone);
  const list = m.g[k] || (m.g[k] = []);
  if (list.length >= STEPS || list.length !== ctx.step - 1) return { counted: false, stale: true };
  const beforeTimes = reachedTimes(S, ctx.place);
  list.push(stepRecord(grade, S, real));
  if (!m.first) m.first = todayKey(S, real);
  const today = todayKey(S, real);
  if (!S.journal.includes(today)) { S.journal.push(today); S.journal.sort(); }
  S.here = ctx.place;
  let learned = null;
  if (S.faces < STEPS) { S.faces++; learned = TUTORIAL_FACES[S.faces - 1]; }
  const afterTimes = reachedTimes(S, ctx.place);
  const unlockedSky = afterTimes.find((t) => !beforeTimes.includes(t)) || null;
  if (unlockedSky) m.sky = unlockedSky;
  const out = { counted: true, step: list.length, learned, garmentDone: false, timeDone: null, monthDone: false, unlockedSky, treats: earnTreats(S, real) };
  if (list.length >= STEPS) {
    out.garmentDone = true;
    const gBonus = TREATS.garmentBonus || 0;
    if (gBonus > 0) {
      S.treats.earned += gBonus;
      out.treats.bonus = (out.treats.bonus || 0) + gBonus;
      out.treats.total = treatsOf(S);
    }
    if (m.active[SLOT] === ctx.zone) m.active[SLOT] = null;
    if (monthDone(S, ctx.place)) {
      out.timeDone = skyOf(S, ctx.place);
      out.monthDone = true;
      const pBonus = TREATS.placeBonus || 0;
      if (pBonus > 0) {
        S.treats.earned += pBonus;
        out.treats.bonus = (out.treats.bonus || 0) + pBonus;
        out.treats.total = treatsOf(S);
      }
    }
  }
  return out;
}

/* 重唱這一步: only right after the step, replaces its shape, never advances, never costs anything. */
export function retakeStep(S, ctx, grade, real = new Date()) {
  logTake(S, ctx, grade, true, real);
  if (!grade.counted) return { counted: false };
  const list = stepsOf(S, ctx.place, SLOT, ctx.zone);
  if (!list[ctx.step - 1]) return { counted: false, stale: true };
  const before = list[ctx.step - 1], rec = stepRecord(grade, S, real);
  /* the trial (tryMark): what singing well left on a step stays when the step is sung again, so a second try can
     only add to it. Without the trial a step sung again is the new take's, as it always was. */
  if (tryMark(S)) { rec.gold = rec.gold || !!before.gold; if (before.fin) rec.fin = true; }
  list[ctx.step - 1] = rec;
  return { counted: true, step: ctx.step, retake: true, treats: earnTreats(S, real) };
}

/* ---------- treats and cats (the designer, 2026-11-14 and 15; content.js has the rules in words) ----------
   Treats: every finished take that heard a voice earns the same, whatever the grade and whether it is a new step or
   one sung again, for the first TREATS.perDay takes of a day; after that singing goes on and earns nothing, so
   nobody sings their voice sore for them. No streaks: a day missed costs nothing. */
export const treatsOf = (S) => {
  const real = Math.max(0, (S.treats?.earned || 0) - (S.treats?.spent || 0));
  return S.dev?.freeTreats ? Math.max(9999, real) : real;
};
export function earnTreats(S, real = new Date()) {
  const t = S.treats || (S.treats = { earned: 0, spent: 0, day: null, n: 0 }), today = todayKey(S, real);
  if (t.day !== today) { t.day = today; t.n = 0; }
  if (t.n >= TREATS.perDay) return { got: 0, left: 0, total: treatsOf(S) };
  t.n++;
  t.earned += TREATS.take;
  /* first = this take is the one that made a cat affordable: the result sheet shows the way to the shop once */
  const total = treatsOf(S);
  return { got: TREATS.take, left: TREATS.perDay - t.n, total, first: total >= TREATS.cat && total - TREATS.take < TREATS.cat };
}
export const ownsCat = (S, id) => (S.cats || []).includes(id);
/* the cats that live at a place: its cast of three, by zone */
export const catsHere = (place) => ZONE_IDS.map((z) => kindFor(place, z));
/* what can be brought home from here: the place's own cats and the shelf, without the ones already at home */
export function shelfAt(S, place) {
  const free = (id) => !ownsCat(S, id);
  return { here: catsHere(place).filter(free), cats: SHOP_CATS.filter(free), animals: SHOP_ANIMALS.filter(free) };
}
export function canBuy(S, id, place = S.here) {
  const s = shelfAt(S, place);
  return [...s.here, ...s.cats, ...s.animals].includes(id) && treatsOf(S) >= priceOf(id);
}
export function buyCat(S, id, place = S.here) {
  if (!canBuy(S, id, place)) return false;
  if (!S.dev?.freeTreats) S.treats.spent += priceOf(id);
  S.cats.push(id);
  return true;
}
export const catName = (S, id) => (S.catNames && typeof S.catNames[id] === "string" ? S.catNames[id] : "");
export function nameCat(S, id, name) {
  if (!ownsCat(S, id)) return false;
  const n = String(name || "").replace(/\s+/g, " ").trim().slice(0, 14);
  if (!S.catNames || typeof S.catNames !== "object") S.catNames = {};
  if (n) S.catNames[id] = n; else delete S.catNames[id];
  return true;
}
/* Who sings a garment. A place has three singers, one per zone, the same at every time of day: its own three cats
   until the player puts in one of theirs ("玩家選，每月有貓來玩") or a guest who is visiting. Stored per place as
   cast[zone] = id, only for the zones the player changed. A singer who may no longer sing here (a guest who has
   gone home) falls back to the place's own. */
const homeSinger = (place, time, zone) => kindFor(place, zone);
/* the place's own three, by zone */
export const homeCast = (place, time) => Object.fromEntries(ZONE_IDS.map((z) => [z, homeSinger(place, time, z)]));
const maySing = (S, place, id) => ownsCat(S, id) || catsHere(place).includes(id) || visitors(S).includes(id);
export function castAt(S, place, time) {
  const stored = peek(S, place).cast || {}, out = {}, used = new Set();
  for (const z of ZONE_IDS) { const id = stored[z]; if (id && maySing(S, place, id) && !used.has(id)) { out[z] = id; used.add(id); } }
  for (const z of ZONE_IDS) if (!out[z]) { const id = homeSinger(place, time, z); out[z] = id; used.add(id); }
  return out;
}
export const singerAt = (S, place, time, zone) => castAt(S, place, time)[zone];
/* put a singer on a zone. If it was singing another zone, the two change places. False when it may not sing here */
export function setSinger(S, place, time, zone, id) {
  if (!ZONE_IDS.includes(zone) || !maySing(S, place, id)) return false;
  const now = castAt(S, place, time), m = monthOf(S, place);
  if (!m.cast || typeof m.cast !== "object") m.cast = {};
  const from = ZONE_IDS.find((z) => now[z] === id);
  if (from === zone) return true;
  if (from) m.cast[from] = now[zone];
  m.cast[zone] = id;
  return true;
}
/* a singer as the art takes it. A cat's coat is its own; an animal has one look (the art's GUEST_PAL). `fur` only
   sets how thick the knitting is, and it is the singer's own (content.js knitOf; until 2026-11-22 the time of day's) */
function singerLook(place, time, zone, id) {
  const base = { ...garmentLook(place, time, zone), fur: knitOf(id) };
  return isAnimal(id) ? { animal: id, kind: "point", look: base } : { animal: "cat", kind: id, look: { ...base, ...catCoat(id) } };
}
/* a garment by name, with the size its singer gives it: "Thick scarf", "Light top" */
export const garmentTitle = (S, place, time, zone) => knitGarment(knitOf(singerAt(S, place, time, zone)), zone);

/* ---------- what the art draws ---------- */
export function garmentSpec(S, place, time, zone, extra = {}) {
  const steps = stepsOf(S, place, time, zone);
  const n = Math.min(STEPS, steps.length);
  const shapes = Array.from({ length: STEPS }, (_, i) => (i < n ? steps[i]?.shape || null : null));
  const tufts = Array.from({ length: STEPS }, (_, i) => (i < n ? !!steps[i]?.tuft : false));
  const folds = Array.from({ length: STEPS }, (_, i) => (i < n && Array.isArray(steps[i]?.folds) ? steps[i].folds : null));
  const golds = Array.from({ length: STEPS }, (_, i) => (i < n ? !!steps[i]?.gold : false));
  const fins = Array.from({ length: STEPS }, (_, i) => (i < n ? !!steps[i]?.fin : false));
  const singer = singerAt(S, place, time, zone), yarn = yarnOf(S, place, time, zone), who = singerLook(place, time, zone, singer);
  /* `fur` is the knit weight of the sleeve. With no sleeve it would be the cat's fur, which stays short all day */
  if (!yarn) who.look = { ...who.look, fur: "short" };
  /* marks: the trial that draws the gold thread and the finishes is on (art/print/garments.js); off, the art gets none */
  return { zone, ...who, singer, yarn, steps: n, shapes, tufts, folds, golds, fins, marks: tryMark(S), wrap: wrapOf(S, place, time, zone), ...extra };
}

/* ---------- a wrap laid by hand (the designer, 2026-11-15) ----------
   While a garment is being sung, and when its twelfth step is done, the game wraps it round the judge itself. After
   that the player may wrap it again by hand: a few strokes drawn on the judge, each one a turn of the garment
   ("可以先圍一圈再圍斜斜的"). The strokes are kept per garment in the month, as lists of [x, y] in the picture's own
   400 x 500; a garment with none is wrapped the game's way, and taking the strokes away goes back to that ("馬上圍成
   原本系統圍好的"). Where a garment may be drawn (the hat on the head, and so on) and how long it may be is the
   art's to say (art wrapArea) and the wrap screen's to keep (ui/wrap.js); here a wrap only has to be well formed. */
export const WRAP_MAX = { strokes: 12, points: 120 };
function cleanWrap(w) {
  if (!Array.isArray(w)) return null;
  const out = [];
  for (const s of w.slice(0, WRAP_MAX.strokes)) {
    if (!Array.isArray(s)) continue;
    const pts = [];
    for (const p of s.slice(0, WRAP_MAX.points)) {
      if (!Array.isArray(p) || typeof p[0] !== "number" || typeof p[1] !== "number" || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
      pts.push([Math.round(Math.max(0, Math.min(400, p[0])) * 10) / 10, Math.round(Math.max(0, Math.min(500, p[1])) * 10) / 10]);
    }
    if (pts.length >= 2) out.push(pts);
  }
  return out.length ? out : null;
}
/* a finished garment's own wrap, or null for the game's */
export function wrapOf(S, place, _time, zone) {
  const w = peek(S, place).wraps?.[gkey(SLOT, zone)];
  return w && garmentDone(S, place, SLOT, zone) ? cleanWrap(w) : null;
}
/* keep a wrap for a finished garment; nothing (or nothing drawable) puts the game's wrap back. False when the
   garment is not finished */
export function setWrap(S, place, _time, zone, strokes) {
  if (!ZONE_IDS.includes(zone) || !garmentDone(S, place, SLOT, zone)) return false;
  const m = monthOf(S, place), w = cleanWrap(strokes);
  if (!m.wraps || typeof m.wraps !== "object") m.wraps = {};
  if (w) m.wraps[gkey(SLOT, zone)] = w; else delete m.wraps[gkey(SLOT, zone)];
  return true;
}
/* this place's finished garments, the ones that can be wrapped by hand */
export function wrappable(S, place) {
  const sky = skyOf(S, place);
  return ZONE_IDS.filter((z) => garmentDone(S, place, SLOT, z)).map((z) => ({ time: sky, zone: z }));
}

export const yarnKey = (time, zone) => gkey(time, zone);
export const NO_YARN = "none";
const yarnParts = (key) => { const [t, z] = String(key).split("."); return TIME_IDS.includes(t) && ZONE_IDS.includes(z) ? { time: t, zone: z } : null; };
/* the yarn a key stands for at this place: the designed yarn of that sky & zone */
export const yarnAt = (place, key) => { const src = yarnParts(key); return src ? yarnFor(place, src.time, src.zone) : null; };
/* Cosmetic yarns unlocked at this place:
   - Each finished garment collects its Morning plain yarn;
   - Unlocking Golden hour (1 garment or 12 steps) unlocks all 3 Golden patterned yarns;
   - Unlocking Night (2 garments or 24 steps) unlocks all 3 Night Nordic yarns! */
export function collectedYarns(S, place) {
  const reached = reachedTimes(S, place), out = [];
  for (const z of ZONE_IDS) {
    if (garmentDone(S, place, SLOT, z)) out.push({ key: gkey("morning", z), time: "morning", zone: z, yarn: yarnFor(place, "morning", z) });
  }
  if (reached.includes("golden")) {
    for (const z of ZONE_IDS) out.push({ key: gkey("golden", z), time: "golden", zone: z, yarn: yarnFor(place, "golden", z) });
  }
  if (reached.includes("night")) {
    for (const z of ZONE_IDS) out.push({ key: gkey("night", z), time: "night", zone: z, yarn: yarnFor(place, "night", z) });
  }
  return out;
}
export const FTUE_STEPS = ["pick", "sing", "dress", "done"];
export function setFtue(S, step) {
  if (FTUE_STEPS.includes(step)) S.ftue = step;
  return S.ftue;
}

/* which yarn a garment is in, as a key: every new garment starts bare (NO_YARN) until dressed in its own
   Morning yarn or any unlocked cosmetic yarn at this place. */
export function yarnKeyOf(S, place, _time, zone) {
  const own = gkey(SLOT, zone), k = peek(S, place).yarns?.[own];
  if (!k || k === NO_YARN) return NO_YARN;
  if (k === own) return own;
  return collectedYarns(S, place).some((c) => c.key === k) ? k : NO_YARN;
}
export const yarnOf = (S, place, time, zone) => yarnAt(place, yarnKeyOf(S, place, time, zone));
/* put a yarn on a garment (NO_YARN: bare fur; null or its own key: its own Morning yarn; unlocked key: cosmetic yarn). */
export function setYarn(S, place, _time, zone, key) {
  const own = gkey(SLOT, zone), m = monthOf(S, place);
  if (!m.yarns || typeof m.yarns !== "object") m.yarns = {};
  if (key === NO_YARN) { delete m.yarns[own]; return true; }
  if (!key || key === own) { m.yarns[own] = own; return true; }
  if (!collectedYarns(S, place).some((c) => c.key === key)) return false;
  m.yarns[own] = key;
  return true;
}

export function basketsFor() { return []; }

export function homeScene(S, place = S.here, real, extra = {}) {
  const cur = extra.time || skyOf(S, place);
  const garments = ZONE_IDS.map((z) => garmentSpec(S, place, cur, z));
  return {
    place, time: cur, face: extra.face || "neutral", garments, baskets: [],
    cushion: null, special: visiting(S), animate: true, seed: takesAt(S, place),
    landscape: true,
    headItem: itemShown(S, place), prize: !itemShown(S, place),
    ...extra,
  };
}

/* ---------- postcards ---------- */
export function cardCaption(place, bg, set, cats = null) {
  const p = placeById(place);
  const names = ZONE_IDS.map((z, i) => {
    const n = cats ? knitGarment(knitOf(cats[z]), z) : garmentName(set[z], z);
    return i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1);
  }).join(", ");
  const same = ZONE_IDS.every((z) => set[z] === bg);
  return `The judge ${p.at}. ${timeById(bg).name}. ${names}. ${same ? p.lines[bg] : MIX_LINE}`;
}
function newCard(S, place, kind, bg, set, real) {
  const m = monthOf(S, place);
  const card = {
    id: `${place}-${kind}-${m.cards.length + 1}-${Date.now().toString(36)}`, kind, place, bg, set: { ...set },
    /* a postcard keeps the singers and the yarns as they were when it was taken, whatever is changed afterwards */
    cats: Object.fromEntries(ZONE_IDS.map((z) => [z, singerAt(S, place, set[z], z)])),
    yarns: Object.fromEntries(ZONE_IDS.map((z) => [z, yarnKeyOf(S, place, set[z], z)])),
    /* and the way each garment was wrapped (null = the game's way) */
    wraps: Object.fromEntries(ZONE_IDS.map((z) => [z, wrapOf(S, place, set[z], z)])),
    caption: cardCaption(place, bg, set, Object.fromEntries(ZONE_IDS.map((z) => [z, singerAt(S, place, set[z], z)]))), date: todayKey(S, real),
    /* whether the judge had the thing on its head when the card was taken; a card from before 2026-11-28 has no
       word for it and shows it, as it was drawn then */
    item: itemWon(S, place),
  };
  m.cards.push(card);
  return card;
}
export function ensureTimeCards(S, place, real) {
  if (!monthDone(S, place)) return [];
  const m = monthOf(S, place);
  if (m.cards.some((c) => c.kind === "time")) return [];
  const bg = skyOf(S, place);
  return [newCard(S, place, "time", bg, { scarf: bg, top: bg, bottom: bg }, real)];
}
export function mixable(S, place) {
  const zones = {};
  const skies = reachedTimes(S, place);
  for (const z of ZONE_IDS) zones[z] = garmentDone(S, place, SLOT, z) ? [SLOT] : [];
  const allDone = ZONE_IDS.every((z) => zones[z].length > 0);
  return { zones, skies, any: allDone && skies.length > 1 };
}
export function dressStart(S, place) {
  const bg = skyOf(S, place);
  return { bg, set: { scarf: bg, top: bg, bottom: bg } };
}
export function addMixCard(S, place, set, bg, real) {
  if (!reachedTimes(S, place).includes(bg)) return null;
  if (!monthDone(S, place)) return null;
  return newCard(S, place, "mix", bg, { scarf: bg, top: bg, bottom: bg }, real);
}
export function cardScene(S, card, extra = {}) {
  const garments = ZONE_IDS.map((z) => {
    const g = garmentSpec(S, card.place, card.set[z], z);
    /* a card from before cats could be chosen (it has `kinds`, or nothing) shows the place's own cat in the coat
       it wore at that time of day, as it did then; an older card still has no yarns and shows each garment's own */
    const who = card.cats?.[z]
      ? singerLook(card.place, card.set[z], z, card.cats[z])
      : { animal: "cat", kind: card.kinds?.[z] || kindFor(card.place, z), look: garmentLook(card.place, card.set[z], z) };
    const bare = card.yarns?.[z] === NO_YARN;
    if (bare) who.look = { ...who.look, fur: "short" };
    /* a card from before garments could be wrapped by hand has no `wraps`: it shows the game's wrap, as it did */
    return { ...g, ...who, yarn: bare ? null : yarnAt(card.place, card.yarns?.[z]) || yarnFor(card.place, card.set[z], z), wrap: card.wraps ? cleanWrap(card.wraps[z]) : null };
  });
  return { place: card.place, time: card.bg, face: "neutral", garments, baskets: [], cushion: null, special: visitOn(card.date), animate: false, seed: 7, headItem: card.item !== false, ...extra };
}
/* What the album and the wardrobe hold, for the dock's "something new" dots. The album is its postcards: the
   judge's faces are no longer kept there (the designer, 2026-11-15: an Easter egg, not a list). */
export function drawerCounts(S) {
  return {
    album: allCards(S).length,
    wardrobe: placeIds(S).reduce((n, p) => n + garmentsDone(S, p), 0),
  };
}
export const newIn = (S, drawer) => drawerCounts(S)[drawer] > (S.marks?.[drawer] || 0);
export function markSeen(S, drawer) { S.marks = { ...(S.marks || {}), [drawer]: drawerCounts(S)[drawer] }; }

/* One-time tips. */
export const tipSeen = (S, id) => S.tips.includes(id);
export function seeTip(S, id) { if (!S.tips.includes(id)) S.tips.push(id); }

export const allCards = (S) => placeIds(S).flatMap((p) => peek(S, p).cards || []);

/* The place-completion beat plays once when all 3 garments of a place are finished. */
export const beatPending = (S, place) => (monthDone(S, place) && !peek(S, place).seen?.place ? skyOf(S, place) : null);
export function markBeatSeen(S, place, time) { const seen = monthOf(S, place).seen; seen.place = true; if (time) seen[time] = true; }

/* ---------- letters ---------- */
/* a letter per open place, and one for the visit while it lasts */
export const unreadLetters = (S) => [...openedPlaces(S), ...(S.visit ? [S.visit] : [])].filter((p) => !S.letters.includes(p));
export function readLetter(S, place) { if (!S.letters.includes(place)) S.letters.push(place); }

/* ---------- dev cheats (the dev panel only) ---------- */
export function devFillGarment(S, place, real, { tufts = false } = {}) {
  const nt = nextTake(S, place);
  if (!nt) return null;
  let out = null;
  for (let s = nt.step; s <= STEPS; s++) {
    out = recordTake(S, { ...nt, step: s }, devGrade(tufts && s % 4 === 2), real);
  }
  return out;
}
export function devGrade(tuft = false) {
  return { counted: true, tuft, folds: tuft ? [0.3, 0.7] : [], voicedRatio: 0.9, shape: Array.from({ length: 12 }, (_, i) => Math.round(Math.sin(i * 1.7) * 30) / 100) };
}
export function devAdvanceToNextMonth(S, real = new Date()) {
  const d = nowFor(S, real);
  const next = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12);
  const days = Math.round((next - new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)) / 86400000);
  S.dev.dayOffset += Math.max(1, days);
}
/* Start a place again (the designer, 2026-11-24: "a cheat to reset all progress in the current location"). Everything the
   place holds goes: its garments, the garment chosen, who sings, the yarns, the wraps, the beats seen and its
   postcards. Everything else stays: the other places, the cats, the treats, the faces learned, the days sung and
   the log of takes. Every place open now stays open, also one that this place's morning had opened. */
export function devResetPlace(S, place = S.here) {
  if (!PLACE_IDS.includes(place)) return false;
  const open = openedPlaces(S);
  delete S.months[place];
  S.opened = PLACE_IDS.filter((id, i) => i > 0 && open.includes(id));
  /* the dock's dots count what the album and wardrobe hold: bring the marks down with them */
  const c = drawerCounts(S);
  S.marks = { ...(S.marks || {}), album: Math.min(S.marks?.album || 0, c.album), wardrobe: Math.min(S.marks?.wardrobe || 0, c.wardrobe) };
  return true;
}

/* ---------- personal voice records ("My voice" growth card) ----------
   Non-shaming milestones that only ever move forward: widest cleanly landed notes, longest steady breath hold,
   highest in-a-row combo, gold-stitched steps, smoothed folds, and Day 1 vs Today shape snapshots per drill shape. */
function cleanShapeMap(m) {
  const out = {};
  if (!m || typeof m !== "object") return out;
  for (const [k, v] of Object.entries(m)) {
    if (typeof k !== "string" || !v || typeof v !== "object" || !Array.isArray(v.shape)) continue;
    out[k] = {
      name: typeof v.name === "string" ? v.name.slice(0, 40) : k,
      date: typeof v.date === "string" ? v.date : "",
      shape: v.shape.slice(0, 12).map((x) => (x == null || !Number.isFinite(x) ? null : Math.max(-1, Math.min(1, x)))),
    };
  }
  return out;
}
function cleanVoice(o) {
  const base = { bestBreath: 0, bestLow: null, bestHigh: null, bestCombo: 0, goldSteps: 0, smoothed: 0, finales: 0, firstShapes: {}, latestShapes: {} };
  if (!o || typeof o !== "object") return base;
  return {
    bestBreath: Math.max(0, Number.isFinite(Number(o.bestBreath)) ? Math.round(Number(o.bestBreath) * 100) / 100 : 0),
    bestLow: o.bestLow != null && Number.isFinite(Number(o.bestLow)) ? Math.round(Number(o.bestLow)) : null,
    bestHigh: o.bestHigh != null && Number.isFinite(Number(o.bestHigh)) ? Math.round(Number(o.bestHigh)) : null,
    bestCombo: Math.max(0, Math.floor(Number(o.bestCombo) || 0)),
    goldSteps: Math.max(0, Math.floor(Number(o.goldSteps) || 0)),
    smoothed: Math.max(0, Math.floor(Number(o.smoothed) || 0)),
    finales: Math.max(0, Math.floor(Number(o.finales) || 0)),
    firstShapes: cleanShapeMap(o.firstShapes),
    latestShapes: cleanShapeMap(o.latestShapes),
  };
}

export function recordVoiceMetrics(S, { plan, grade, combo = 0, steadySec = 0, smoothed = false, finale = false, real = new Date() } = {}) {
  S.voice = cleanVoice(S.voice);
  const v = S.voice;
  const milestones = { newHigh: false, newLow: false, newBreath: false, newCombo: false, gold: false, smoothed: false };
  if (!grade || !grade.counted) return milestones;

  const isGold = !!(grade.counts && grade.counts.off === 0 && grade.counts.mid === 0 && grade.counts.good > 0);
  if (isGold) { v.goldSteps++; milestones.gold = true; }
  if (smoothed) { v.smoothed++; milestones.smoothed = true; }
  if (finale) v.finales++;

  if (combo > v.bestCombo) { v.bestCombo = combo; milestones.newCombo = true; }
  const bSec = Math.round(Math.max(0, Number(steadySec) || 0) * 10) / 10;
  if (bSec > v.bestBreath) { v.bestBreath = bSec; milestones.newBreath = true; }

  /* Widest notes actually landed cleanly ("good") in this take */
  if (plan && Array.isArray(plan.notes) && Array.isArray(grade.notes)) {
    for (let i = 0; i < plan.notes.length; i++) {
      if (grade.notes[i]?.verdict !== "good") continue;
      const m = Math.round(plan.notes[i].midi);
      if (v.bestLow === null || m < v.bestLow) { v.bestLow = m; milestones.newLow = true; }
      if (v.bestHigh === null || m > v.bestHigh) { v.bestHigh = m; milestones.newHigh = true; }
    }
  }

  /* Save first & latest shape per drill key for Day 1 vs Today visual comparison */
  const dk = plan?.drill ? drillKey(plan.drill) : null;
  if (dk && Array.isArray(grade.shape) && grade.shape.some((x) => x !== null)) {
    const snap = { name: plan.drill.name || dk, date: todayKey(S, real), shape: grade.shape.slice(0, 12) };
    if (!v.firstShapes[dk]) v.firstShapes[dk] = snap;
    else v.latestShapes[dk] = snap;
  }
  return milestones;
}

export function voiceSummary(S) {
  const v = cleanVoice(S.voice);
  const totalTakes = Array.isArray(S.takes) ? S.takes.filter((t) => t.counted).length : 0;
  const days = Array.isArray(S.journal) ? S.journal.length : 0;
  /* Pick the best Day 1 vs Today pair (preferring one that actually has both first and latest) */
  let compare = null;
  for (const [k, latest] of Object.entries(v.latestShapes)) {
    if (v.firstShapes[k]) { compare = { key: k, first: v.firstShapes[k], latest }; break; }
  }
  if (!compare) {
    const firstKey = Object.keys(v.firstShapes)[0];
    if (firstKey) compare = { key: firstKey, first: v.firstShapes[firstKey], latest: null };
  }
  return { ...v, totalTakes, days, compare };
}

export { TIMES, PLACES };

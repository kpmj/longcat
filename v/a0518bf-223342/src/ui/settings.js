/* Settings (game-flow board, section 6): a tab of the bottom row (the designer, 2026-11-15; it was a full page behind the
   gear on Home). Four groups: your voice (range,
   key, hear the first note), the microphone (and a test), sound and letters, help. Cat kinds moved to the
   Wardrobe. The dev tools the designer uses to walk the whole month stay at the very bottom, marked as testing only. */
import { app, show, sheet, closeSheet, esc, $, $$, toast, shownTime, VOICE_MODES, LANE_MODES } from "./app.js";
import { lastTakeText } from "../drill/pitchlog.js";
import * as St from "../state.js";
import { ZONES, timeById, garmentName, sylFor, drillEditCount, placeById, RIDES } from "../content.js";
import { DEFAULT_RANGE, planTake, chordOf, CHORD_SPLIT, HEAD_DELAY } from "../drill/drills.js";
import { noteName } from "../audio/pitch.js";
import { setMuted, hum, audioContext, now, demoNote, prepareDemo, audioState, audioReport, playBuffer, pianoChord, preparePiano, setFxFiles, setDrillFiles, prepareDrill, endDrill, tick, click, chime, noteCue } from "../audio/synth.js";
import { loadFile } from "../audio/files.js";
import { DEMO_VOICES } from "../audio/demo-voices.js";
import { MUSIC, MUSIC_PLACES, setTune, setPlaceMusic, startMusic, stopMusic, setTapSource, prepareTaps, tapSound, musicState } from "../audio/ambient.js";
import { openMic, closeMic, readMic, micReady, MIC_MODES, setMicMode, micMode } from "../audio/mic.js";
import { isNativeIos, nativeMicState } from "../native.js";
import { SIT_MINUTES, sitOn, sitMinutes, setSit } from "../sit.js";
import { resetTips } from "./tips.js";
import { openVoiceCard } from "./voice-card.js";

/* the first note of the next step, in the current key */
function firstNote(S) {
  const nt = St.nextTake(S) || { step: 1, time: "morning", seed: "onsen.morning.scarf" };
  const plan = planTake({ step: nt.step, time: nt.time, zone: nt.zone, range: S.settings.range, nudge: S.settings.nudge, seed: nt.seed, sls: St.slsPlan(S) });
  return { midi: plan.notes[0].midi, step: nt.step };
}

async function micState() {
  if (micReady()) return "allowed";
  if (isNativeIos()) return nativeMicState();
  try { const p = await navigator.permissions?.query({ name: "microphone" }); if (p) return p.state === "granted" ? "allowed" : p.state === "denied" ? "blocked" : "ask"; } catch {}
  return "ask";
}
const MIC_LINE = {
  allowed: ["ok", "Allowed", "Pitch only. Nothing is recorded and nothing leaves this phone."],
  ask: ["", "Not asked yet", "The game asks the first time you sing. Pitch only, nothing is recorded."],
  blocked: ["no", "Blocked", isNativeIos() ? "Open iPhone Settings → Longcat and turn on Microphone." : "In the address bar, tap the ᴀA or lock icon and set Microphone to Allow."],
};

function render(root) {
  const S = app.S;
  const r = S.settings.range, range = r || DEFAULT_RANGE;
  const fn = firstNote(S), nud = S.settings.nudge;
  root.innerHTML = `
    <header class="topbar"><div class="where"><span class="place">Settings</span></div></header>
    <section class="settings">
      <div class="card"><h4>Your voice</h4>
        <div class="set"><span><b>My voice growth</b><small>Range, longest breath, gold stitches &amp; Day 1 vs today</small></span><button class="btn small primary" data-a="voice">Open</button></div>
        <div class="set"><span><b>Range</b><small>${r ? `${noteName(r.low)} – ${noteName(r.high)}` : `Not measured. Using ${noteName(DEFAULT_RANGE.low)} – ${noteName(DEFAULT_RANGE.high)}`}</small></span><button class="btn small" data-a="range">${r ? "Measure again" : "Measure"}</button></div>
        <div class="set"><span><b>Key</b><small>Moves every drill up or down</small></span><div class="nudge"><button class="btn small" data-a="down" aria-label="A semitone lower" ${nud <= -5 ? "disabled" : ""}>Lower</button><b>${nud > 0 ? "+" : ""}${nud}</b><button class="btn small" data-a="up" aria-label="A semitone higher" ${nud >= 5 ? "disabled" : ""}>Higher</button></div></div>
        <div class="set"><span><b>First note of step ${fn.step}</b><small>${noteName(fn.midi)}</small></span><button class="btn small" data-a="hear">▶ Hear it</button></div>
      </div>
      <div class="card"><h4>Microphone</h4>
        <div class="set"><span><b id="mic-state">…</b><small id="mic-note">&nbsp;</small></span><button class="btn small" data-a="test">Test it</button></div>
      </div>
      <div class="card"><h4>Sound and letters</h4>
        <label class="toggle"><input type="checkbox" data-a="flow" ${S.settings.flowMode !== false ? "checked" : ""}><span>Flow mode (auto-advance steps 1–11 without full popups)</span></label>
        <label class="toggle"><input type="checkbox" data-a="sound" ${S.settings.sound ? "checked" : ""}><span>Game sound (the hum, the bells, taps on the home page)</span></label>
        <label class="toggle"><input type="checkbox" data-a="music" ${S.settings.music !== false ? "checked" : ""}><span>Music on the home page</span></label>
        <label class="toggle"><input type="checkbox" data-a="letters" ${S.settings.letterNotify ? "checked" : ""}><span>Tell me when a letter arrives</span></label>
        <p class="muted small">Only a letter, never a daily reminder. Phone notifications aren’t built yet; for now the letter shows up in the game.</p>
      </div>
      <div class="card"><h4>Help</h4>
        <div class="set"><span><b>Opening story</b><small>Replay the four-screen opening</small></span><button class="btn small" data-a="story">Watch</button></div>
        <div class="set"><span><b>Station finale 〈Cast Off〉</b><small>Play the Stop 10 ending: her knitting bag, her final row &amp; the last stitch</small></span><button class="btn small" data-a="ending">Play</button></div>
        <div class="set rides-set"><span><b>The rides between stops</b><small>Watch the ride into any stop (1 is the hot spring to the jungle)</small></span><span class="ride-picks">${RIDES.map((r) => `<button class="btn small" data-ride="${r.to}" aria-label="The ride to ${esc(placeById(r.to).name)}">${r.n}</button>`).join("")}</span></div>
        <label class="toggle"><input type="checkbox" data-a="unlock-locations" ${S.dev.allLocations ? "checked" : ""}><span>Unlock all locations, times of day &amp; Little Otter</span></label>
        <label class="toggle"><input type="checkbox" data-a="free-treats" ${S.dev.freeTreats ? "checked" : ""}><span>Unlimited treats (9,999 in Store)</span></label>
        <label class="toggle"><input type="checkbox" data-a="all-items" ${S.dev.allItems ? "checked" : ""}><span>Wear every stop’s head item (off: each stop’s own progress)</span></label>
        <label class="toggle"><input type="checkbox" data-a="replay-rides" ${S.dev.replayRides ? "checked" : ""}><span>Play the ride every time you go to a stop (off: only the first time)</span></label>
        <div class="set"><span><b>Show the tips again</b></span><button class="btn small" data-a="tips">Reset</button></div>
        <div class="set"><span><b>Start over</b><small>Clears progress, postcards and range in this browser</small></span><button class="btn small danger-line" data-a="reset">Clear</button></div>
      </div>
      <p class="sub">Longcat &amp; the Judge · demo build · <button class="linkish" data-a="dev">dev tools (testing only)</button></p>
    </section>`;
  micState().then((st) => {
    const [cls, name, note] = MIC_LINE[st], a = $("#mic-state", root), b = $("#mic-note", root);
    if (a) a.innerHTML = `<i class="mic-dot ${cls}"></i>${esc(name)}`;
    if (b) b.textContent = note;
  });
  $("[data-a=voice]", root).onclick = () => openVoiceCard();
  $("[data-a=range]", root).onclick = () => show("range", { from: "settings" });
  const nudge = (d) => { S.settings.nudge = Math.max(-5, Math.min(5, S.settings.nudge + d)); app.save(); render(root); };
  $("[data-a=down]", root).onclick = () => nudge(-1);
  $("[data-a=up]", root).onclick = () => nudge(1);
  $("[data-a=hear]", root).onclick = () => { audioContext(); hum(now() + 0.05, firstNote(S).midi, 1.4); };
  $("[data-a=test]", root).onclick = () => openMicTest();
  $("[data-a=flow]", root).onchange = (e) => { S.settings.flowMode = e.target.checked; app.save(); toast(e.target.checked ? "Flow mode on." : "Flow mode off: full result after every step."); };
  $("[data-a=sound]", root).onchange = (e) => { S.settings.sound = e.target.checked; setMuted(!S.settings.sound); app.save(); };
  $("[data-a=music]", root).onchange = (e) => { S.settings.music = e.target.checked; app.save(); };
  $("[data-a=letters]", root).onchange = (e) => { S.settings.letterNotify = e.target.checked; app.save(); if (e.target.checked) toast("Noted. Notifications aren’t built yet; letters show up in the game."); };
  $("[data-a=story]", root).onclick = () => { audioContext(); show("onboard", { step: "story", replay: true }); };
  $("[data-a=ending]", root).onclick = () => { audioContext(); show("ending", { replay: true }); };
  /* the rides, for looking at them without singing every stop (ui/ride.js); back here after */
  $$("[data-ride]", root).forEach((b) => (b.onclick = () => { audioContext(); show("ride", { to: b.dataset.ride, done: () => show("settings") }); }));
  $("[data-a=unlock-locations]", root).onchange = (e) => {
    const on = e.target.checked;
    St.setAllLocations(S, on);
    app.save();
    if (on && S.settings.sound !== false) { audioContext(); chime([523, 659, 784, 1046]); }
    toast(on ? "✨ All stops, all times of day & Little Otter unlocked!" : "Normal location & time progression restored.");
  };
  $("[data-a=free-treats]", root).onchange = (e) => {
    const on = e.target.checked;
    St.setFreeTreats(S, on);
    app.save();
    toast(on ? "🐟 Unlimited treats on (9,999 in Store)." : "Unlimited treats off.");
  };
  $("[data-a=all-items]", root).onchange = (e) => {
    const on = e.target.checked;
    St.setAllItems(S, on);
    app.save();
    toast(on ? "🎀 The judge wears every stop’s head item." : "Head items follow each stop’s progress again.");
  };
  $("[data-a=replay-rides]", root).onchange = (e) => {
    St.setReplayRides(S, e.target.checked);
    app.save();
    toast(e.target.checked ? "🚂 The ride plays every time you go to a stop." : "Each ride plays only the first time again.");
  };
  $("[data-a=tips]", root).onclick = () => { resetTips(); toast("The tips will show again."); };
  $("[data-a=dev]", root).onclick = () => openDev();
  $("[data-a=reset]", root).onclick = () => confirmReset();
}

/* Test the microphone: a moving level bar and the note it hears, so a player can tell what is wrong. */
export async function openMicTest() {
  audioContext();
  const help = isNativeIos()
    ? "If the bar doesn’t move: check iPhone Settings → Longcat → Microphone, and that nothing covers the bottom microphone."
    : "If the bar doesn’t move: check that this page may use the microphone (the ᴀA or lock icon in the address bar), and that nothing covers it.";
  const el = sheet(`<h3>Say “ahh”</h3><div class="meter"><i id="mt-bar"></i></div>
    <div class="heard"><b id="mt-note">–</b><span id="mt-say">Listening…</span></div>
    <p class="muted small">${help}</p>
    <button class="btn primary" data-a="done">Done</button>`, { onClose: () => end() });
  let raf = 0, live = true;
  /* close the microphone again: on iPhone an open microphone keeps every sound quiet, like a call */
  const end = () => { if (!live) return; live = false; cancelAnimationFrame(raf); closeMic(); };
  el.querySelector("[data-a=done]").onclick = () => { end(); closeSheet(); if (app.screen === "settings") show("settings"); };
  const ok = await openMic();
  if (!ok) { el.querySelector("#mt-say").textContent = "The microphone isn’t allowed yet."; return; }
  const loop = () => {
    if (!live || !document.getElementById("mt-bar")) return end();
    const f = readMic(), lvl = f ? Math.min(1, (f.rms || 0) * 12) : 0;
    document.getElementById("mt-bar").style.width = `${Math.round(lvl * 100)}%`;
    const heard = f && f.conf >= 0.5;
    document.getElementById("mt-note").textContent = heard ? noteName(f.midi) : "–";
    document.getElementById("mt-say").textContent = heard ? "The judge can hear you." : lvl > 0.05 ? "Something, but not a sung note yet." : "Listening…";
    raf = requestAnimationFrame(loop);
  };
  loop();
}

function confirmReset() {
  const el = sheet(`<h3>Start over?</h3><p class="muted">This clears the progress, postcards and range saved in this browser. It can’t be undone.</p>
    <div class="row"><button class="btn danger" data-a="yes">Clear and start over</button><button class="btn" data-a="no">Keep everything</button></div>`, { dismissable: false });
  el.querySelector("[data-a=yes]").onclick = () => { closeSheet(true); app.reset(); show("onboard"); };
  el.querySelector("[data-a=no]").onclick = () => closeSheet();
}

/* ---------- dev tools ---------- */
/* what the jungle's birds, acorn and heart sound like when pressed (ambient.js `tapSound`) */
const DRILL_SOURCES = [
  { id: "files", name: "Sound files (sampled instruments)" },
  { id: "page", name: "Made in the page (as before)" },
];
const TAP_SOURCES = [
  { id: "files", name: "Sound files (instruments, recordings, the designer's voice)" },
  { id: "page", name: "Made in the page (as before)" },
];
/* the singing screen's finer motion, a trial (take-screen.js, 2026-11-28): each piece on or off */
const DRILL_FX = [
  { id: "note", name: "A note that lands throws a puff of yarn and stars" },
  { id: "miss", name: "A note that gets away shakes and loses grey fluff" },
  { id: "combo", name: "A run of good notes: the print's stars, ink notes and paper" },
  { id: "head", name: "The cat's head stretches, leans and squashes as it moves" },
];
/* what sounds in the rest before the next round (take-screen.js `playCues`) */
/* Dev: how long after its beat a note reaches the cat's head (drills.js HEAD_DELAY; null = the game's) */
const HEAD_DELAYS = [null, 0, 0.1, 0.3, 0.5];
const BETWEEN = [
  { id: "chords", name: "Two quick piano chords (this round’s, the next one’s), then Go" },
  { id: "sung", name: "The cat sings the next first note (as before)" },
  { id: "both", name: "Both" },
];
/* trials of making a step a game (state.js setFun; drill/fun.js; docs/design/longcat-drills-fun.md): the designer picked
   「做成開關」 for all six, 2026-12-11; on 2026-12-12 rise, acting and animal went into the game, duet was taken out */
const TRY_FUN = [
  { id: "reveal", name: "The end of a step is a reveal", note: "After the last note the judge holds still for a moment, then answers in one of three sizes: a nod; stars and a slow clap when the garment’s finish was won; paper and the 10 when every note landed. The gold frame is the gold step’s alone. The cat grows as much as ever. Turns on “Singing well stays on the garment”." },
  { id: "prize", name: "The prize is on the note area before you sing", note: "The hat’s pompom sits on the highest note (the lowest in a drill that comes down), the scarf’s tassel after a round whose hops are gold, the top’s bobble on its last long note. Won, it hops onto the cat’s head; out of reach, it fades. Turns on “Singing well stays on the garment”." },
  { id: "rise", name: "The effects follow this step", note: "Stars, music, the rainbow and the paper come at a quarter, a half, three quarters and all of this step’s notes on the note, instead of 5, 10, 15 and 25 in a row. One counter is left: the corner of the note area." },
  { id: "acting", name: "The judge loses its straight face", note: "Through a clean run: an ear, a tilt of the head, the eyes close, it nods and sways with the beat, and a whole clean step breaks it on the last note." },
  { id: "animal", name: "The stop’s animal has its rounds (hot spring only)", note: "At the steps whose drill is the hot spring’s own, the snow monkey sits by the judge, hops when a note lands and answers when the step is knitted. Its call is the one it has at Home, for now." },
];
/* six trials from the SLS study (state.js setSls; drill/sls.js; docs/design/longcat-sls-drills.md): the designer picked
   「做成開關」 for all six, 2026-12-12 */
const TRY_SLS = [
  { id: "semi", name: "甲 Sets a half step apart, one way", note: "Every take of two sets or more: each set a half step above the last (below, for a shape that comes down), never up and back. A short scarf or hat shape sings six sets; the top keeps its number. No more sets than your range has room for." },
  { id: "uphold", name: "乙 Top: the long note at the top", note: "Steps 1 to 4: three notes up, the same long note held there, two notes home. From step 5, a shared top shape holds its top note longest (new names and cards); a stop’s own drill stays. A natural vibrato on a long note is praised; nothing is said without one." },
  { id: "grow", name: "丙 Hat: its top grows when you land it", note: "When the last set’s top note is on the note, the next hat climbs one half step further, at most three past the top of your range. It never comes down." },
  { id: "noo", name: "丁 Hat and scarf: “noo” on steps 5 to 8", note: "Instead of “oo”; the top keeps “oo”. The demo voice already has it." },
  { id: "fast", name: "戊 Scarf: quicker", note: "Steps 9 to 12 a note every 0.46, 0.43, 0.40 and 0.38 s (it was about 0.6), and every step a little quicker each act: ×0.92, ×0.84, ×0.76 from the third stop, never under 0.38 s. The matcher’s window is made to fit the shorter notes, for these steps only." },
  { id: "enough", name: "己 Hat: That’s enough", note: "From the second set, a button ends the take after the sets you have sung. It counts; the sets you leave are not off. The hat’s card says so." },
];
const PLACE_MUSIC = [
  { id: "place", name: "Each stop's own, where it has one" },
  { id: "home", name: "Home's tune at every stop" },
];
export function openDev() {
  const S = app.S, real = app.real();
  const place = S.here, time = St.currentTime(S, place), nt = St.nextTake(S, place);
  const last = S.takes.slice(-5).reverse().map((t) => `${t.date} ${t.time}.${t.zone} step ${t.step}${t.retake ? " again" : ""}: ${t.counted ? "counted" : "not counted"} · voiced ${t.voiced ?? "–"}`).join("<br>");
  const el = sheet(`
    <h3>Dev tools</h3>
    <p class="muted small">Today is ${St.todayKey(S, real)} (offset ${S.dev.dayOffset} days) · sound ${audioState()} · faces learned ${S.faces} / 12 · sung on ${S.journal.length} days · ${S.takes.length} takes</p>
    <div class="try-box">
      <h4>Try: sitting with them (2026-12-18)</h4>
      <p class="muted small">From the board “The capybara keeps you company”. While Home is open the garment grows a row every few minutes, with nothing to sing; the first row of a sitting comes after a minute. Only while the screen is on: Home keeps it awake. Leaving loses nothing. A row counts as a sung step does, treats too. With no garment chosen, the next one goes on by itself. Singing works as before. Off for players.</p>
      <div class="radio"><label><input type="checkbox" name="trysit" ${sitOn(S) ? "checked" : ""}> <span><b>Sit with them</b><small>A line on Home says which garment and when the next row comes.</small></span></label></div>
      <div class="radio">${SIT_MINUTES.map((m) => `<label><input type="radio" name="sitmin" value="${m}" ${sitMinutes(S) === m ? "checked" : ""}> A row every ${m === 1 ? "minute (to check it quickly)" : `${m} minutes`}</label>`).join("")}</div>
    </div>
    <div class="try-box">
      <h4>Try: Zelda × Undertale singing game prototype (2026-12-13)</h4>
      <p class="muted small">Playable prototype of the three proposed voice-game modes (1. Forgiving Contour Hum + World Musical Callback, 2. 3-String Yarn Loom Box, 3. Sky-Bell Breath Box). Runs in its own sandbox without touching your save.</p>
      <button class="btn small primary" data-a="hum-proto">Open playable demo</button>
    </div>
    <div class="try-box">
      <h4>Try: a step as a game (2026-12-11)</h4>
      <p class="muted small">Each on its own switch. The effects, the judge’s face and the animal are in the game for everyone; turn one off to see the game without it. Singing well staying on the garment, the reveal and the prize are trials, off for players; the reveal and the prize turn the first on. (Call and response, the chord under the singer and Less waiting were taken out on 2026-12-12.)</p>
      <div class="radio">
        <label><input type="checkbox" name="trymark" ${St.tryMark(S) ? "checked" : ""}> <span><b>Singing well stays on the garment</b><small>A step with every note on the note gets a gold thread. Each garment has one more thing to win: a tassel on the scarf (one whole set clean), a bobble on the top (every held note steady), a pompom on the hat (the highest note landed, or the lowest in a drill that comes down). A step sung again never loses them. “In a row” counts inside one step.</small></span></label>
        ${TRY_FUN.map((v) => `<label><input type="checkbox" name="tryfun" value="${v.id}" ${St.tryFun(S, v.id) ? "checked" : ""}> <span><b>${esc(v.name)}</b><small>${esc(v.note)}</small></span></label>`).join("")}
      </div>
    </div>
    <div class="try-box">
      <h4>From the SLS study (2026-12-12)</h4>
      <p class="muted small">Six changes from the board, each on its own switch. 甲 to 戊 are in the game for everyone; turn one off to hear the game without it. 己 is a trial, off for players. The hat’s top is now ${S.dev.slsTop || 0} half step${(S.dev.slsTop || 0) === 1 ? "" : "s"} past where it stops for players.</p>
      <div class="radio">${TRY_SLS.map((v) => `<label><input type="checkbox" name="trysls" value="${v.id}" ${St.trySls(S, v.id) ? "checked" : ""}> <span><b>${esc(v.name)}</b><small>${esc(v.note)}</small></span></label>`).join("")}</div>
      <button class="btn small" data-a="sls-top">Put the hat’s top back</button>
    </div>
    <h4>Sound, live</h4>
    <p class="muted small">If the phone goes quiet, take a screenshot of this line. The clock should keep moving.</p>
    <p class="muted small" data-sound-live>…</p>
    <h4>Drills</h4>
    <p class="muted small">Move the twelve steps of a time of day, or change a drill’s notes and speed. ${drillEditCount(S.dev.drillEdits) ? `${drillEditCount(S.dev.drillEdits)} changed on this phone.` : "Nothing changed yet."}</p>
    <button class="btn small" data-a="drills">Open the drill editor</button>
    <h4>Voice source</h4>
    <div class="radio">${VOICE_MODES.map((v) => `<label><input type="radio" name="voice" value="${v.id}" ${S.dev.voice === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <h4>Microphone</h4>
    <p class="muted small">How the phone plays while it listens. If the cat stops following your voice, or the sound crackles, try the other one.</p>
    <div class="radio">${MIC_MODES.map((v) => `<label><input type="radio" name="micmode" value="${v.id}" ${micMode() === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <h4>Cat body on short notes</h4>
    <div class="radio">${LANE_MODES.map((v) => `<label><input type="radio" name="lane" value="${v.id}" ${(S.dev.shortBody || "snap") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <h4>Demo voice</h4>
    <div class="radio">${DEMO_VOICES.map((v) => `<label><input type="radio" name="demo" value="${v.id}" ${(S.dev.demoVoice || "rec2") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <button class="btn small" data-a="hear-demo">▶ Hear five notes</button>
    <h4>Note area</h4>
    <p class="muted small">How a take is drawn. Sweep: the chart stands still and the cat’s head moves across it; a long drill moves on once the head is a third of the way in. Scroll: the head stands still and the notes come to it.</p>
    <div class="radio">${[["sweep", "Sweep (the game’s)"], ["scroll", "Scroll, as before"]].map(([id, name]) => `<label><input type="radio" name="view" value="${id}" ${(S.dev.view || "sweep") === id ? "checked" : ""}> ${name}</label>`).join("")}</div>
    <h4>Head delay</h4>
    <p class="muted small">How long after its beat a note reaches the cat’s head while you sing. The grade follows the picture. The beat, the count, the chords and Go do not move.</p>
    <div class="radio">${HEAD_DELAYS.map((d) => `<label><input type="radio" name="headdelay" value="${d ?? ""}" ${(S.dev.headDelay ?? null) === d ? "checked" : ""}> ${d == null ? `The game’s (${HEAD_DELAY} s)` : d === 0 ? "None: on the beat" : `${d} s`}</label>`).join("")}</div>
    <h4>Between rounds</h4>
    <p class="muted small">What sounds in the rest before the next round of a drill. The chords are piano notes rendered from a sampled upright: two beats before the round the chord of the round just sung and, half a beat later, the chord of the round to come; the screen says Go on the next beat.</p>
    <div class="radio">${BETWEEN.map((v) => `<label><input type="radio" name="between" value="${v.id}" ${(S.dev.between || "chords") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <button class="btn small" data-a="hear-rest">▶ Hear one rest (C, then up to D)</button>
    <h4>Sounds of things you press</h4>
    <p class="muted small">From sampled instruments, recordings and the designer's voice: the jungle's birds, acorn, heart, monkey and cat; the hot spring's sun or moon, lantern and yuzu in the water; the capybara and the yuzu on its head; a cat; and the sounds after a take at the hot spring and in the jungle. Or all of them as the page made them before.</p>
    <div class="radio">${TAP_SOURCES.map((v) => `<label><input type="radio" name="taps" value="${v.id}" ${(S.dev.tapSounds || "files") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <div class="row">${["bird-1", "bird-2", "bird-3", "acorn", "heart", "monkey", "window", "lamp", "dunk", "yuzu", "judge", "cat"].map((k) => `<button class="btn small" data-hear-tap="${k}">▶ ${k}</button>`).join("")}</div>
    <h4>Sounds of a take</h4>
    <p class="muted small">From sampled instruments (2026-11-28): the beat (a shaker, with a cajon's slap on a note's beat), the count (a woodblock), the end of each note (glockenspiel, vibraphone, marimba, in tune with the note), the combo chimes and the chimes after a take, a finished time of day and the range. Or all of them as the page made them before.</p>
    <div class="radio">${DRILL_SOURCES.map((v) => `<label><input type="radio" name="drillsounds" value="${v.id}" ${(S.dev.drillSounds || "files") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <div class="row">${["tick", "accent", "count", "go", "good", "mid", "off", "combo", "chime"].map((k) => `<button class="btn small" data-hear-drill="${k}">▶ ${k}</button>`).join("")}</div>
    <h4>Home music</h4>
    <p class="muted small">F is Home's tune: rendered from sampled instruments, one file for each time of day. A to D are the earlier tunes, made in the page; E is four bars that tried the path. Pick one and it plays while this panel is open; it is the tune Home plays from then on.</p>
    <div class="radio">${MUSIC.map((v) => `<label><input type="radio" name="music" value="${v.id}" ${(S.dev.homeMusic || "yuzu") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <h4>Music of a stop</h4>
    <p class="muted small">Home's tune (F) as it sounds at a stop: the same tune, note for note, with the stop's own things over it. Under the Rainy Eaves: rain, drips from the eaves, a soft dark piano. At the Night Market: a festival drum, a small bell, a plucked zither. Each has a morning, a golden hour and a night. Home plays it when it is at that stop; or Home's own tune at every stop. A button plays one here while this panel is open.</p>
    <div class="radio">${PLACE_MUSIC.map((v) => `<label><input type="radio" name="placemusic" value="${v.id}" ${(S.dev.placeMusic === false ? "home" : "place") === v.id ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    ${["", ...MUSIC_PLACES].map((pl) => `<div class="row"><span class="muted small">${esc(pl ? placeById(pl).name : "Home's own")}</span>${["morning", "golden", "night"].map((t) => `<button class="btn small" data-hear-music="${pl}.${t}">▶ ${t}</button>`).join("")}</div>`).join("")}
    <h4>Singing screen motion (trial)</h4>
    <p class="muted small">Finer motion on the singing screen, each piece on its own. Off for everyone else. Sing a take with some on and some off, and say which to keep.</p>
    <div class="radio">${DRILL_FX.map((v) => `<label><input type="checkbox" name="drillfx" value="${v.id}" ${S.dev.drillFx && S.dev.drillFx[v.id] ? "checked" : ""}> ${esc(v.name)}</label>`).join("")}</div>
    <button class="btn small" data-a="drillfx-all">All four on</button>
    <h4>Trial sounds</h4>
    <p class="muted small">The first chord rendered from a sampled piano (2026-11-26), as one file. The chords of a take are now put together from single notes: see "Between rounds" above.</p>
    <button class="btn small" data-a="hear-chord">▶ Hear the chord (piano, C)</button>
    <h4>Times of day &amp; Full Journey</h4>
    <p class="muted small">Toggle locked skies for previewing, or switch between Free Trial (Stop 1) and Full Journey Pass (Stops 2–10 + Otter).</p>
    <div class="radio">
      <label><input type="checkbox" name="alltimes" ${S.dev.allTimes ? "checked" : ""}> Every time of day open</label>
      <label><input type="checkbox" name="fulljourney" ${S.fullJourney ? "checked" : ""}> Full Journey unlocked (Stops 2–10 + Otter)</label>
      <label><input type="checkbox" name="alllocations" ${S.dev.allLocations ? "checked" : ""}> All locations &amp; times of day unlocked</label>
      <label><input type="checkbox" name="reviewstops" ${S.dev.reviewStops ? "checked" : ""}> Review stops: the five being tried after the station (players never see them)</label>
      <label><input type="checkbox" name="freetreats" ${S.dev.freeTreats ? "checked" : ""}> Unlimited treats (9,999)</label>
      <label><input type="checkbox" name="allitems" ${S.dev.allItems ? "checked" : ""}> Every stop’s head item worn (off: its own progress)</label>
      <label><input type="checkbox" name="replayrides" ${S.dev.replayRides ? "checked" : ""}> The ride plays every time a stop is reached (off: only the first time)</label>
    </div>
    <h4>Progress (${esc(place)} · ${time ? timeById(time).name : "all nine"}${nt ? ` · ${garmentName(nt.time, nt.zone)}, step ${nt.step}` : ""})</h4>
    <div class="grid2">
      <button class="btn small" data-a="one" ${nt ? "" : "disabled"}>Count this step</button>
      <button class="btn small" data-a="tuft" ${nt ? "" : "disabled"}>Count it, with two folds</button>
      <button class="btn small" data-a="garment" ${nt ? "" : "disabled"}>Finish this garment</button>
      <button class="btn small" data-a="time" ${time ? "" : "disabled"}>Finish this time of day</button>
    </div>
    <h4>Start a place again</h4>
    <p class="muted small">Empties the place you pick only: its garments, yarns, wraps and postcards. Your cats, treats and the other places stay. It cannot be undone.</p>
    <div class="reset-place">
      <select name="resetplace" aria-label="The place to start again">${St.placeList(S).map((p) => `<option value="${esc(p.id)}" ${p.id === place ? "selected" : ""}>${esc(p.name)}${p.id === place ? " (here)" : ""}</option>`).join("")}</select>
      <button class="btn small" data-a="reset-place">Start this place again</button>
    </div>
    <h4>Date</h4>
    <div class="grid2">
      <button class="btn small" data-a="day">+1 day</button>
      <button class="btn small" data-a="month">Jump to the 1st of next month</button>
      <button class="btn small" data-a="today">Back to today</button>
      <button class="btn small" data-a="range">Measure range</button>
    </div>
    <h4>Last take's pitch numbers</h4>
    <p class="muted small">What the tracker read, frame by frame. Numbers only, no sound. Copy them and paste them into the chat to debug.</p>
    <button class="btn small" data-a="pitchlog">Copy the numbers</button>
    <textarea class="pitchlog" readonly hidden></textarea>
    <h4>Last five takes</h4>
    <p class="muted small mono">${last || "none yet"}</p>`, { tall: true, onClose: () => {
      if (app.screen !== "home") return stopMusic();
      /* a stop's music tried out here: Home goes back to its own stop and time of day */
      setPlaceMusic(S.dev.placeMusic !== false);
      if (S.settings.sound !== false && S.settings.music !== false) startMusic(shownTime(S, S.here), { fade: 0.6, place: S.here });
    } });
  const hpBtn = el.querySelector("[data-a=hum-proto]");
  if (hpBtn) hpBtn.onclick = () => { const from = app.screen || "home"; closeSheet(true); show("hum-proto", { back: from }); };
  const pl = el.querySelector("[data-a=pitchlog]"), ta = el.querySelector(".pitchlog");
  pl.onclick = async () => {
    const text = lastTakeText();
    if (!text) return toast("Sing a take first.");
    try { await navigator.clipboard.writeText(text); toast("Copied. Paste it into the chat."); }
    catch { ta.hidden = false; ta.value = text; ta.focus(); ta.select(); toast("Select all and copy."); }
  };
  /* the trials of the singing: each on its own; the next take reads them when it starts */
  /* "Singing well stays on the garment" (the trial of 2026-12-10) sits first in the box of a step as a game since
     2026-12-12 (the designer drew an arrow there): the reveal and the prize stand on it */
  const tm = el.querySelector("input[name=trymark]");
  /* sitting with them (2026-12-18): Home starts or stops counting when it is drawn again */
  const sitBox = el.querySelector("input[name=trysit]");
  sitBox.onchange = () => { setSit(S, sitBox.checked); done(null); toast(sitBox.checked ? `Sitting with them: a row every ${sitMinutes(S) === 1 ? "minute" : `${sitMinutes(S)} minutes`} while Home is open.` : "Sitting with them: off."); };
  $$("input[name=sitmin]", el).forEach((i) => (i.onchange = () => { setSit(S, undefined, i.value); app.save(); toast(`A row every ${i.value === "1" ? "minute" : `${i.value} minutes`}.`); }));
  /* the six trials of a step as a game: each on its own; the reveal and the prize stand on what a take won, so they
     turn "Singing well stays on the garment" on, and turning that off turns them off (state.js setFun, setTry) */
  const funBoxes = $$("input[name=tryfun]", el), syncFun = () => { funBoxes.forEach((i) => (i.checked = St.tryFun(S, i.value))); tm.checked = St.tryMark(S); };
  tm.onchange = () => { St.setTry(S, "mark", tm.checked); app.save(); syncFun(); toast(tm.checked ? "Gold threads and finishes are drawn from now on." : "Garments are drawn as players have them."); };
  const slsBoxes = $$("input[name=trysls]", el), syncSls = () => slsBoxes.forEach((i) => (i.checked = St.trySls(S, i.value)));
  slsBoxes.forEach((i) => (i.onchange = () => { St.setSls(S, i.value, i.checked); app.save(); syncSls(); toast(`${TRY_SLS.find((v) => v.id === i.value).name.slice(2)}: ${i.checked ? "on. Sing a step." : "off."}`); }));
  const slsTop = el.querySelector("[data-a=sls-top]");
  if (slsTop) slsTop.onclick = () => { S.dev.slsTop = 0; app.save(); toast("The hat’s top is back where players have it."); };
  funBoxes.forEach((i) => (i.onchange = () => { St.setFun(S, i.value, i.checked); app.save(); syncFun(); toast(`${TRY_FUN.find((v) => v.id === i.value).name}: ${i.checked ? "on. Sing a step." : "off."}`); }));
  $$("input[name=micmode]", el).forEach((i) => (i.onchange = () => { S.dev.micMode = i.value; setMicMode(i.value); closeMic(); app.save(); toast(`Microphone: ${MIC_MODES.find((v) => v.id === i.value).name}`); }));
  $$("input[name=demo]", el).forEach((i) => (i.onchange = () => { S.dev.demoVoice = i.value; app.save(); hearDemo(); }));
  const hearDemo = async () => { audioContext(); const m = firstNote(S).midi, hs = sylFor("bottom", St.currentTime(S, place) || "morning"), kind = await prepareDemo(S.dev.demoVoice, hs, [0, 2, 4].map((d) => m + d)); [0, 2, 4, 2, 0].forEach((d, k) => demoNote(kind, now() + 0.08 + k * 0.6, m + d, 0.52, hs)); };
  el.querySelector("[data-a=hear-demo]").onclick = hearDemo;
  $$("input[name=drillsounds]", el).forEach((i) => (i.onchange = () => { S.dev.drillSounds = i.value; app.save(); setDrillFiles(i.value !== "page"); toast(`Sounds of a take: ${DRILL_SOURCES.find((v) => v.id === i.value).name}`); }));
  /* each drill sound once, as a take would play it (its files loaded as for a take on C4, E4, G4) */
  $$("[data-hear-drill]", el).forEach((b) => (b.onclick = async () => {
    audioContext(); setDrillFiles(S.dev.drillSounds !== "page");
    await prepareDrill([60, 64, 67]);
    const k = b.dataset.hearDrill, t = now() + 0.05;
    if (k === "tick" || k === "accent") tick(t, k === "accent");
    else if (k === "count" || k === "go") click(t, k === "go");
    else if (k === "combo") chime([1319, 1568, 1760]);
    else if (k === "chime") chime();
    else noteCue(k, 64);
    setTimeout(endDrill, 1500);
  }));
  $$("input[name=taps]", el).forEach((i) => (i.onchange = () => { S.dev.tapSounds = i.value; app.save(); setTapSource(i.value); prepareTaps(); setFxFiles(i.value !== "page"); toast(`Sounds of things you press: ${TAP_SOURCES.find((v) => v.id === i.value).name}`); }));
  $$("[data-hear-tap]", el).forEach((b) => (b.onclick = () => {
    if (S.settings.sound === false) return toast("All game sound is off. Turn it on in Settings first.");
    audioContext(); setTapSource(S.dev.tapSounds); prepareTaps();
    tapSound(b.dataset.hearTap, ["monkey"].includes(b.dataset.hearTap) ? "jungle" : null); // the first press may still be the page's sound: its file is on the way
  }));
  /* the singing screen's finer motion: each piece on or off (take-screen.js reads S.dev.drillFx when a take starts) */
  const keepDrillFx = () => { S.dev.drillFx = Object.fromEntries($$("input[name=drillfx]", el).map((i) => [i.value, i.checked])); app.save(); };
  $$("input[name=drillfx]", el).forEach((i) => (i.onchange = () => { keepDrillFx(); toast(`${DRILL_FX.find((v) => v.id === i.value).name}: ${i.checked ? "on" : "off"}`); }));
  el.querySelector("[data-a=drillfx-all]").onclick = () => { $$("input[name=drillfx]", el).forEach((i) => (i.checked = true)); keepDrillFx(); toast("All four on. Sing a take."); };
  /* every time of day open for looking (state.js visitableTimes); turned off, a visit to a time not reached ends */
  const allTimes = el.querySelector("input[name=alltimes]");
  allTimes.onchange = () => { S.dev.allTimes = allTimes.checked; app.save(); toast(allTimes.checked ? "Every time of day is open. Tap the time at the top left of Home." : "Only the times reached are open."); };
  const fj = el.querySelector("input[name=fulljourney]");
  if (fj) fj.onchange = () => {
    if (fj.checked) St.unlockFullJourney(S);
    else S.fullJourney = false;
    app.save();
    toast(S.fullJourney ? "Full Journey unlocked (Stops 2–10 + Otter)." : "Switched to Free Trial mode (Stop 1 free).");
  };
  const al = el.querySelector("input[name=alllocations]");
  if (al) al.onchange = () => { St.setAllLocations(S, al.checked); app.save(); toast(al.checked ? "All locations & times of day unlocked." : "Normal location & time progression restored."); };
  const rs = el.querySelector("input[name=reviewstops]");
  if (rs) rs.onchange = () => { St.setReviewStops(S, rs.checked); app.save(); toast(rs.checked ? "The five stops being tried stand after the station." : "Ten stops, as players have them."); };
  const ft = el.querySelector("input[name=freetreats]");
  if (ft) ft.onchange = () => { St.setFreeTreats(S, ft.checked); app.save(); toast(ft.checked ? "Unlimited treats on." : "Unlimited treats off."); };
  const ai = el.querySelector("input[name=allitems]");
  if (ai) ai.onchange = () => { St.setAllItems(S, ai.checked); app.save(); toast(ai.checked ? "Every stop’s head item worn." : "Head items follow each stop’s progress again."); };
  const rr = el.querySelector("input[name=replayrides]");
  if (rr) rr.onchange = () => { St.setReplayRides(S, rr.checked); app.save(); toast(rr.checked ? "The ride plays every time a stop is reached." : "Each ride plays only the first time again."); };
  $$("input[name=view]", el).forEach((i) => (i.onchange = () => { S.dev.view = i.value; app.save(); toast(i.value === "scroll" ? "Note area: scroll" : "Note area: sweep"); }));
  $$("input[name=headdelay]", el).forEach((i) => (i.onchange = () => { S.dev.headDelay = i.value === "" ? null : Number(i.value); app.save(); toast(`Head delay: ${i.value === "" ? HEAD_DELAY : i.value} s`); }));
  $$("input[name=between]", el).forEach((i) => (i.onchange = () => { S.dev.between = i.value; app.save(); toast(`Between rounds: ${BETWEEN.find((v) => v.id === i.value).name}`); }));
  /* one rest as a take plays it, at 100 beats a minute: the chord of a round in C for a beat, then the chord of the
     next round, a whole tone up, for two beats; the round would begin where it stops */
  el.querySelector("[data-a=hear-rest]").onclick = async () => {
    if (S.settings.sound === false) return toast("All game sound is off. Turn it on in Settings first.");
    audioContext();
    const home = chordOf(60).home, next = chordOf(62).next, beat = 0.6, t = now() + 0.1;
    if (!(await preparePiano([...home, ...next]))) return toast("The piano notes did not load.");
    pianoChord(home, t, CHORD_SPLIT * beat * 0.95);
    pianoChord(next, t + CHORD_SPLIT * beat, (2 - CHORD_SPLIT) * beat * 0.95 - 0.25 * beat);
  };
  /* the trial chord: 0.8 puts it about where the recorded voice sits (both measured, neither heard: a draft) */
  el.querySelector("[data-a=hear-chord]").onclick = () => {
    if (S.settings.sound === false) return toast("All game sound is off. Turn it on in Settings first.");
    const c = audioContext();
    loadFile(c, "drill.chord.trial").then((e) => playBuffer(e.buf, { t: now() + 0.05, lead: e.lead, vol: 0.8 }), () => toast("The chord's file did not load."));
  };
  $$("input[name=music]", el).forEach((i) => (i.onchange = () => { S.dev.homeMusic = i.value; app.save(); setTune(i.value);
    /* away from Home the music is not playing: start it so the tune can be heard here; it stops when the panel closes */
    if (S.settings.sound === false) return toast("All game sound is off. Turn it on in Settings first.");
    startMusic(time || "night", { fade: 0.6 });
    toast(`Home music: ${MUSIC.find((v) => v.id === i.value).name}`);
  }));
  $$("input[name=placemusic]", el).forEach((i) => (i.onchange = () => { S.dev.placeMusic = i.value !== "home"; app.save(); setPlaceMusic(S.dev.placeMusic); toast(`Music of a stop: ${PLACE_MUSIC.find((v) => v.id === i.value).name}`); }));
  $$("[data-hear-music]", el).forEach((b) => (b.onclick = () => {
    if (S.settings.sound === false) return toast("All game sound is off. Turn it on in Settings first.");
    const [pl, t] = b.dataset.hearMusic.split(".");
    setTune("yuzu"); setPlaceMusic(true); // whatever is chosen above: this button plays the one it names
    startMusic(t, { fade: 0.6, place: pl || null });
    toast(`${pl ? placeById(pl).name : "Home's own"}, ${t}`);
  }));
  $$("input[name=lane]", el).forEach((i) => (i.onchange = () => { S.dev.shortBody = i.value; app.save(); toast(`Short notes: ${LANE_MODES.find((v) => v.id === i.value).name}`); }));
  $$("input[name=voice]", el).forEach((i) => (i.onchange = () => { S.dev.voice = i.value; app.save(); toast(`Voice source: ${VOICE_MODES.find((v) => v.id === i.value).name}`); }));
  const done = (out, name = "") => {
    app.save();
    closeSheet(true);
    if (out?.timeDone) return show("beat", { place, time: out.timeDone });
    if (out?.garmentDone) { show("home", { noAutoPick: true }); return setTimeout(() => app.screens.home.openPicker({ after: `The ${(name || "garment").toLowerCase()} is on.` }), 300); }
    show("home");
  };
  /* the sound as it is now, twice a second while the sheet is open (the designer, 2026-11-28: no sound on the phone at
     times): the context's state and rate, its clock, what the phone was told the sound is, how many contexts this
     visit has made, and the music's own state */
  const live = el.querySelector("[data-sound-live]");
  const paint = () => {
    if (!live.isConnected) return clearInterval(liveTimer);
    const a = audioReport(), m = musicState();
    live.textContent = `context ${a.state}${a.rate ? ` at ${a.rate} Hz` : ""} · clock ${a.clock ?? "–"} s · session ${a.session} · contexts made ${a.made}` +
      ` · music ${m.wanted ? "wanted" : "off"}, ${m.playing ? "playing" : "not playing"}, ${m.looping ? "sounding" : "no sound yet"}${m.file ? ` (${m.file.split(".").pop()})` : ""}`;
  };
  const liveTimer = setInterval(paint, 500);
  paint();
  const act = (a, fn) => { const b = el.querySelector(`[data-a=${a}]`); if (b) b.onclick = fn; };
  act("one",() => done(St.recordTake(S, St.nextTake(S, place), St.devGrade(false), real)));
  act("tuft", () => done(St.recordTake(S, St.nextTake(S, place), St.devGrade(true), real)));
  act("garment", () => { const name = garmentName(nt.time, nt.zone); const out = St.devFillGarment(S, place, real, { tufts: true }); done(out, name); });
  act("time", () => {
    let out = null;
    for (const z of ZONES) if (!St.garmentDone(S, place, time, z.id)) { St.chooseZone(S, place, z.id); out = St.devFillGarment(S, place, real, { tufts: true }); }
    done(out);
  });
  /* the place picked in the list (the designer, 2026-12-12: "be able to select which place"; it starts on the place shown);
     the button asks once more before anything goes, and a new pick asks again */
  let sure = false;
  const pick = el.querySelector("select[name=resetplace]"), resetBtn = el.querySelector("[data-a=reset-place]");
  pick.onchange = () => { sure = false; resetBtn.textContent = "Start this place again"; };
  act("reset-place", () => {
    const id = pick.value;
    if (!St.placeIds(S).includes(id)) return;
    if (!sure) { sure = true; resetBtn.textContent = `Tap again to empty ${placeById(id).name}`; return; }
    St.devResetPlace(S, id);
    toast(`${placeById(id).name} starts again.`);
    done(null);
  });
  act("drills", () => { closeSheet(true); show("drills", { time: time || "morning" }); });
  act("day", () => { S.dev.dayOffset++; done(null); });
  act("month", () => { St.devAdvanceToNextMonth(S, real); done(null); });
  act("today", () => { S.dev.dayOffset = 0; done(null); });
  act("range", () => { closeSheet(true); show("range", { from: "settings" }); });
}

app.screens.settings = { render };

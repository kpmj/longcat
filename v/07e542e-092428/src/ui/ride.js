/* The ride between two stops (the designer chose 丁 on the board docs/design/longcat-interludes, 2026-12-08: 「按「Go to 下一站」
   之後播，點一下可以跳過，地圖上可以重看」, one English line a shot). Seven shots, each a picture (art/print/ride.js)
   and the narrator's line (content.js RIDES): the friend and her thing, the post box, the train, the window, the
   window passing to the next stop, its platform, the pouch at the end of the line.
   - It plays by itself the first time a stop is reached (state.js rideToShow; places.js travel and beat.js call it
     after the player has already moved, so leaving half way loses nothing), and again from the stop's card on the map.
   - A shot goes on by itself after its line has had time to be read; a tap goes on at once; Skip ends it. The last shot
     waits for a tap. With reduced motion nothing slides, the shots only change.
   - The music is the two stops' own: the one left at first, the one arrived at from the window on. */
import { app, show, esc, $ } from "./app.js";
import * as St from "../state.js";
import { RIDES, RIDE_SHOTS, rideInto, ZONE_IDS } from "../content.js";
import { rideShot } from "../art/print/ride.js";
import { sceneParts } from "../art/index.js";
import { startMusic } from "../audio/ambient.js";
import { buzz } from "./haptic.js";

/* how long a shot stays: long enough to read its line */
export const shotMs = (line) => Math.max(2600, Math.min(4600, 1500 + String(line).length * 45));
const musicOn = (S) => S.settings.music !== false && S.settings.sound !== false;
let timer = null, R = null;

/* the judge as it leaves the stop: everything sung there on, the stop's charm on its head */
function judgeFaces(S, ride) {
  const time = ride.time[0], garments = ZONE_IDS.map((z) => St.garmentSpec(S, ride.from, time, z));
  const of = (face) => sceneParts({ place: ride.from, time, garments, headItem: true, animate: true, landscape: true, face }).character;
  return { neutral: of("neutral"), look: of("look-down"), ear: of("ear-flick") };
}

function render(root, props = {}) {
  const ride = rideInto(props.to) || RIDES[0], S = app.S;
  /* seen once it has begun: leaving half way does not make it play again */
  if (St.seeRide(S, ride.to)) app.save();
  const things = RIDES.slice(0, ride.n).map((r) => r.thing);
  R = { ride, k: 0, judge: judgeFaces(S, ride), things, done: props.done || (() => show("home")) };
  root.innerHTML = `
    <section class="ride" aria-label="On the way to ${esc(ride.to)}">
      <div class="ride-stage" id="ride-stage"></div>
      <div class="ride-top"><span class="ride-dots">${RIDE_SHOTS.map((_, i) => `<i data-i="${i}"></i>`).join("")}</span><button type="button" class="linkish ride-skip" data-a="skip">Skip</button></div>
      <div class="ride-foot"><p class="ride-line" id="ride-line" aria-live="polite"></p><p class="ride-tap" id="ride-tap" hidden>Tap to arrive</p></div>
    </section>`;
  $("[data-a=skip]", root).onclick = (e) => { e.stopPropagation(); finish(); };
  $(".ride", root).onclick = () => next();
  if (musicOn(S)) startMusic(ride.time[0], { place: ride.from, fade: 2 });
  paint(root);
}

function paint(root = $("#screen")) {
  if (!R || !root) return;
  const { ride, k } = R, shot = RIDE_SHOTS[k], line = ride.lines[shot];
  const stage = $("#ride-stage", root);
  if (!stage) return;
  /* every shot still there fades out and goes, however fast the taps came */
  for (const old of [...stage.children]) if (!old.classList.contains("is-out")) { old.classList.add("is-out"); setTimeout(() => old.remove(), 420); }
  const el = document.createElement("div");
  el.className = `ride-shot ride-${shot}`;
  el.innerHTML = rideShot(ride, shot, { judge: R.judge, things: R.things });
  stage.appendChild(el);
  $("#ride-line", root).textContent = line;
  root.querySelectorAll(".ride-dots i").forEach((d, i) => d.classList.toggle("on", i <= k));
  const last = k === RIDE_SHOTS.length - 1;
  $("#ride-tap", root).hidden = true;
  if (shot === "pass" && musicOn(app.S)) startMusic(ride.time[1], { place: ride.to, fade: 2.5 });
  if (shot === "post" || shot === "arrive") buzz("light");
  clearTimeout(timer);
  timer = setTimeout(() => { if (last) { const t = $("#ride-tap", root); if (t) t.hidden = false; } else next(); }, shotMs(line));
}

function next() {
  if (!R) return;
  if (R.k >= RIDE_SHOTS.length - 1) return finish();
  R.k++;
  paint();
}

function finish() {
  clearTimeout(timer);
  const done = R && R.done;
  R = null;
  if (done) done();
}

app.screens.ride = {
  render,
  fullscreen: true,
  leave() { clearTimeout(timer); timer = null; R = null; },
};

/* After the player has moved to `to`: its ride if it has not been seen, else Home */
export function arriveAt(to) {
  if (St.rideToShow(app.S, to)) return show("ride", { to });
  show("home");
}

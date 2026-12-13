/* Boot: load the save, register the screens, open the right one. */
import { app, boot, show, $ } from "./ui/app.js";
import "./ui/home.js";
import "./ui/take-screen.js";
import "./ui/beat.js";
import "./ui/ending.js";
import "./ui/ride.js";
import "./ui/wardrobe.js";
import "./ui/album.js";
import "./ui/places.js";
import "./ui/settings.js";
import "./ui/drill-editor.js";
import "./ui/onboarding.js";
import { humFrames, humState } from "./ui/hum-screen.js";
import { runFrames, running } from "./ui/take-screen.js";
import { rangeFrame } from "./ui/onboarding.js";
import { openDev } from "./ui/settings.js";
import { syncPurchase } from "./ui/unlock.js";
import { ART_CSS } from "./art/index.js";
import * as St from "./state.js";

const style = document.createElement("style");
style.textContent = ART_CSS;
document.head.appendChild(style);

boot();
if (app.S.dev.panel) {
  const b = document.createElement("button");
  b.className = "dev-fab";
  b.textContent = "Dev";
  b.setAttribute("aria-label", "Dev tools");
  b.onclick = () => openDev();
  document.body.appendChild(b);
}
show(app.S.onboarded ? "home" : "onboard");
syncPurchase();

/* When running as a published web / Safari Home-Screen app (/v/<ver>/src/main.js), check own-origin version.txt
   so newly deployed builds load right away instead of waiting on Safari's HTML cache. */
const verMatch = String(import.meta.url || "").match(/\/v\/([^/]+)\/src\/main\.js/);
if (verMatch) {
  const curVer = verMatch[1];
  const verUrl = new URL("../../version.txt", import.meta.url).href;
  const checkLatest = () => {
    if (app.screen === "take") return;
    fetch(`${verUrl}?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : ""))
      .then((txt) => {
        const latest = txt.trim();
        if (latest && latest !== curVer) {
          const u = new URL(location.href);
          u.searchParams.set("v", latest);
          location.replace(u.href);
        }
      })
      .catch(() => {});
  };
  checkLatest();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkLatest(); });
}

/* Test hook for the browser pane, where animation frames are throttled. */
window.LC = {
  get S() { return app.S; },
  get screen() { return app.screen; },
  get take() { return running(); },
  St,
  show,
  run: (seconds, fps) => runFrames(seconds, fps),
  range: (seconds, fps = 60) => { for (let i = 0; i < seconds * fps; i++) rangeFrame(1 / fps); },
  voice: (v) => { app.S.dev.voice = v; app.save(); },
  lane: (m) => { app.S.dev.shortBody = m; app.save(); },
  click: (sel) => { const el = $(sel); if (el) el.click(); return !!el; },
  combo: (n) => { if (n != null) app.combo = n; return app.combo || 0; },
  resetPlace: (place = app.S.here) => { const ok = St.devResetPlace(app.S, place); if (ok) { app.save(); show("home"); } return ok; },
  unlockAll: (on = true) => { const r = St.setAllLocations(app.S, on); app.save(); show("home", { noAutoPick: true }); return r; },
  freeTreats: (on = true) => { const r = St.setFreeTreats(app.S, on); app.save(); return r; },
  /* the hum game's demo (Dev tools): advance it, read where it is */
  hum: { run: (seconds, fps) => humFrames(seconds, fps), get state() { return humState(); } },
  allItems: (on = true) => { const r = St.setAllItems(app.S, on); app.save(); show("home", { noAutoPick: true }); return r; },
};

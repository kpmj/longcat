/* One-time Full Journey Unlock sheet ($1.99): Stop 1 (Hot Spring) is 100% free to finish;
   unlocking opens Stops 2-10, the complete story & <Cast Off> finale, and gifts the exclusive Little Otter. */
import { app, sheet, closeSheet, esc, toast } from "./app.js";
import * as St from "../state.js";
import { guestSvg, stampSvg } from "../art/index.js";
import { FULL_JOURNEY_PRICE, placeById } from "../content.js";
import { buzz } from "./haptic.js";
import { chime } from "../audio/synth.js";

export function openUnlockSheet({ targetPlace = null, onUnlock = null } = {}) {
  const S = app.S;
  if (!St.isPlacePaywalled(S, targetPlace || "jungle")) {
    if (onUnlock) onUnlock();
    return;
  }
  const dest = targetPlace ? placeById(targetPlace) : null;
  const stamps = ["jungle", "shrine", "harbourmarket", "station"].map((id) => `<span class="ulk-st">${stampSvg(id)}</span>`).join("");
  const el = sheet(`
    <div class="ulk-hero">
      <div class="ulk-otter">${guestSvg("otter")}<span class="ulk-gift-tag">Included free</span></div>
      <div>
        <p class="eyebrow">Full Journey Pass · One-time</p>
        <h3>Continue Her Journey</h3>
        <p class="muted small">${dest ? `${esc(dest.name)} and the rest of her 10-stop line await.` : "Stop 1 (Hot Spring) is always free. Unlock the full 10-stop line forever."}</p>
      </div>
    </div>
    <div class="ulk-stamps" aria-hidden="true">${stamps}<span class="ulk-more">+5 more stops</span></div>
    <ul class="ulk-list">
      <li><b>9 more scenic stops (Stops 2–10)</b> — Jungle, Tea Terraces, Torii Shrine, Sea Bookshop, Sunflower Hill, Rainy Eaves, Night Market, Kite Valley &amp; Train Station.</li>
      <li><b>Complete story &amp; playable 〈Cast Off〉 finale</b> — 324 progressive vocal rows &amp; Face #13.</li>
      <li><b>Bonus Long Animal: Little Otter</b> — joins your cats immediately and sings at any stop.</li>
    </ul>
    <p class="ulk-promise">One-time purchase · ${esc(FULL_JOURNEY_PRICE)} · No subscription, no ads, yours forever.</p>
    <div class="row">
      <button type="button" class="btn primary big" data-a="buy">Unlock Full Journey · ${esc(FULL_JOURNEY_PRICE)}</button>
    </div>
    <div class="row tight">
      <button type="button" class="btn" data-a="restore">Restore purchase</button>
      <button type="button" class="btn ghost" data-a="close">Stay at Hot Spring (Free)</button>
    </div>
    <p class="muted small" style="text-align:center">TestFlight &amp; web preview: tapping Unlock activates the full journey free for testing.</p>`, { tall: true });

  const completeUnlock = (restored = false) => {
    const res = St.unlockFullJourney(S);
    app.save();
    buzz("success");
    if (S.settings.sound !== false) chime([523, 659, 784, 1046]);
    closeSheet(true);
    toast(restored
      ? "Purchase restored · All 10 stops unlocked!"
      : res.gotOtter
        ? "✨ Full Journey unlocked + Little Otter joined your cats!"
        : "✨ Full Journey unlocked — all 10 stops are open!");
    if (onUnlock) onUnlock();
  };

  el.querySelector("[data-a=buy]").onclick = () => {
    try { window.webkit?.messageHandlers?.longcatPurchase?.postMessage({ product: "full_journey" }); } catch {}
    completeUnlock(false);
  };
  el.querySelector("[data-a=restore]").onclick = () => completeUnlock(true);
  el.querySelector("[data-a=close]").onclick = () => closeSheet();
}

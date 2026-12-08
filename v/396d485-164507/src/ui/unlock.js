/* One-time Full Journey Unlock sheet ($1.99): Stop 1 (Hot Spring) is 100% free to finish;
   unlocking opens Stops 2-10, the complete story & <Cast Off> finale, and gifts the exclusive Little Otter. */
import { app, sheet, closeSheet, esc, toast } from "./app.js";
import * as St from "../state.js";
import { guestSvg, stampSvg } from "../art/index.js";
import { FULL_JOURNEY_PRICE, placeById } from "../content.js";
import { buzz } from "./haptic.js";
import { chime } from "../audio/synth.js";
import { isNativeIos, nativeIapPrice, nativeIapBuy, nativeIapRestore, nativeIapOwned } from "../native.js";

/* In the iPhone app the pass is bought from Apple, in the player's own currency; the price shown is the App
   Store's once it is known. On the web there is nothing to buy: Unlock opens everything for the test. */
let storePrice = null;
export const journeyPrice = () => storePrice || FULL_JOURNEY_PRICE;
const fetchPrice = async () => {
  if (!isNativeIos() || storePrice) return storePrice;
  storePrice = await nativeIapPrice();
  return storePrice;
};

/* What the App Store already knows on this phone: a pass bought before (a reinstall, another iPhone with the same
   Apple ID, Ask to Buy approved later) opens the journey without a tap. Called at launch and by Swift. */
export async function syncPurchase() {
  if (!isNativeIos()) return;
  fetchPrice();
  if (app.S.fullJourney) return;
  if (await nativeIapOwned()) grant();
}
function grant() {
  if (app.S.fullJourney) return null;
  const res = St.unlockFullJourney(app.S);
  app.save();
  return res;
}
if (typeof window !== "undefined") window.__lcPurchased = () => { if (grant()) toast("Full Journey unlocked. Every stop is open!"); };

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
        <p class="muted small">${dest ? `${esc(dest.name)} and the rest of her line await.` : "Stop 1 (Hot Spring) is always free. Unlock the whole line forever."}</p>
      </div>
    </div>
    <div class="ulk-stamps" aria-hidden="true">${stamps}<span class="ulk-more">and 5 more</span></div>
    <ul class="ulk-list">
      <li><b>9 more stops (Stops 2–10)</b> — Jungle, Tea Terraces, Torii Shrine, Sea Bookshop, Sunflower Hill, Rainy Eaves, Night Market, Kite Valley &amp; Train Station.</li>
      <li><b>Complete story &amp; playable 〈Cast Off〉 finale</b> — 324 more steps to sing, her last letter &amp; Face #13.</li>
      <li><b>Bonus Long Animal: Little Otter</b> — joins your cats immediately and sings at any stop.</li>
    </ul>
    <p class="ulk-promise">One-time purchase · <span data-price>${esc(journeyPrice())}</span> · No subscription, no ads, yours forever.</p>
    <div class="row">
      <button type="button" class="btn primary big" data-a="buy">Unlock Full Journey · <span data-price>${esc(journeyPrice())}</span></button>
    </div>
    <div class="row tight">
      <button type="button" class="btn" data-a="restore">Restore purchase</button>
      <button type="button" class="btn ghost" data-a="close">Stay at Hot Spring (Free)</button>
    </div>
    <p class="muted small ulk-note" style="text-align:center">${isNativeIos() ? "Paid once through the App Store. Restore brings it back on a new iPhone." : "Web preview: Unlock opens every stop free for the test."}</p>`, { tall: true });
  const note = el.querySelector(".ulk-note"), buttons = [...el.querySelectorAll("[data-a=buy], [data-a=restore]")];
  const busy = (on, words) => { buttons.forEach((b) => { b.disabled = on; }); if (words) note.textContent = words; };
  fetchPrice().then((p) => { if (p) el.querySelectorAll("[data-price]").forEach((s) => { s.textContent = p; }); });

  const completeUnlock = (restored = false) => {
    const res = grant() || { gotOtter: false };
    buzz("success");
    if (S.settings.sound !== false) chime([523, 659, 784, 1046]);
    closeSheet(true);
    toast(restored
      ? "Purchase restored · All stops unlocked!"
      : res.gotOtter
        ? "✨ Full Journey unlocked + Little Otter joined your cats!"
        : "✨ Full Journey unlocked — every stop is open!");
    if (onUnlock) onUnlock();
  };

  el.querySelector("[data-a=buy]").onclick = async () => {
    if (!isNativeIos()) return completeUnlock(false);
    busy(true, "Asking the App Store…");
    const r = await nativeIapBuy();
    if (r?.state === "purchased") return completeUnlock(false);
    if (r?.state === "pending") return busy(false, "Waiting for approval. The stops open by themselves once it comes.");
    if (r?.state === "cancelled") return busy(false, "Paid once through the App Store. Restore brings it back on a new iPhone.");
    busy(false, "The App Store could not finish it. Nothing was charged. Please try again in a moment.");
  };
  el.querySelector("[data-a=restore]").onclick = async () => {
    if (!isNativeIos()) return completeUnlock(true);
    busy(true, "Asking the App Store…");
    const r = await nativeIapRestore();
    if (r?.owned) return completeUnlock(true);
    busy(false, r?.ok ? "No Full Journey Pass was found for this Apple ID." : "The App Store could not be reached. Please try again in a moment.");
  };
  el.querySelector("[data-a=close]").onclick = () => closeSheet();
}

/* The thing on the judge's head is a place's reward (the designer, 2026-11-28: 「水豚頭上的小物只有在同一個地點全部都做完才會
   出現 請做一個出現獎勵的animation 加上vfx 可以用點太陽的時候慶祝的vfx 之後點太陽頭上小物會跟著動加上慶祝的vfx」).
   - It is worn once the stop's own deed is done, or all of the place's garments are on (state.js itemWon; the designer,
     2026-12-07: a deed of the stop's own, so nobody has to finish everything first; content.js CHARM_DEEDS).
   - Then it falls onto the head once: the last picture after the night (ui/beat.js), or Home if that was missed.
     Where it lands, the paper burst of a finished time of day (art/fx.js burstOver), the judge smiling as when
     patted, the cats hopping and a chime.
   - After that, the sun or moon pressed (ui/home.js cheerOnSun) makes it jump and turn over, with a burst of its own.
   - Until then a square under Home's time seal shows it (ui/home-art.js); pressed, it says what it is. */
import { app, sheet, closeSheet, esc } from "./app.js";
import * as St from "../state.js";
import { HEAD_ITEMS, placeById, RIDES, RETURN_TICKET, END_ID } from "../content.js";
import { RIDE_THINGS } from "../art/print/ride.js";
import { burstOver } from "../art/fx.js";
import { chime } from "../audio/synth.js";
import { bubble } from "./tips.js";

/* when the falling thing lands: art/css.js lc-item-arrive, .45 s late, down at 58 % of 1.2 s */
const LANDS = 1150;
export const itemName = (id) => HEAD_ITEMS[id] || "a small thing";
const idOf = (root) => { const it = root && root.querySelector(".lc-item"); return it ? it.dataset.tap : null; };
export const itemLine = (root) => `The judge wears ${itemName(idOf(root))} on its head now.`;

const replay = (x, cls, ms) => {
  x.classList.remove(cls);
  x.getBoundingClientRect(); // start it again if it is already playing
  x.classList.add(cls);
  clearTimeout(x[`_${cls}`]);
  x[`_${cls}`] = setTimeout(() => x.classList.remove(cls), ms);
};
const middle = (x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* The thing falls onto the head (root: the picture it is in). Returns false when there is nothing to put on.
   cats: makes the place's cats hop as it lands (Home has them by garment). */
export function revealItem(root, { cats = null } = {}) {
  const it = root && root.querySelector(".lc-item");
  if (!it) return false;
  replay(it, "lc-item-arrive", 2200);
  setTimeout(() => {
    if (!it.isConnected) return;
    burstOver(...middle(it));
    for (const j of root.querySelectorAll('[data-group="judge"]')) replay(j, "lc-tapped", 1400);
    if (cats) cats();
    if (app.S.settings.sound !== false) chime([784, 988, 1175, 1568]);
  }, LANDS);
  return true;
}

/* The sun or moon pressed with the place done: the thing jumps, turns over once and throws its own burst */
export function cheerItem(root) {
  const it = root && root.querySelector(".lc-item");
  if (!it) return;
  replay(it, "lc-item-cheer", 1300);
  setTimeout(() => it.isConnected && burstOver(...middle(it)), 420);
}

/* The square under the time's seal, pressed: what finishing here gives, in a bubble under it */
export function prizeTap(e) {
  const t = e.target.closest ? e.target.closest('[data-tap="prize"]') : null;
  if (!t) return;
  const p = placeById(app.S.here), deed = St.deedHint(app.S, app.S.here);
  /* the stop's own deed (content.js CHARM_DEEDS), and how far it is; a stop without one says what finishing gives */
  bubble(t, deed || `Put all three garments on ${p.at} and the judge gets ${itemName(t.dataset.item)} for its head.`, { at: "below", ms: 6000 });
}

/* THE RETURN TICKET (the station's charm; content.js RETURN_TICKET). Its front says what it is and shows her nine
   things, the ones carried in colour; turned over, its back is in her hand and tells what the whole journey was.
   It opens by itself the first time the ticket is worn at the station (ui/home.js), and after that whenever the
   ticket on the judge's head is pressed there. */
const thingIcon = (id, held) => `<svg viewBox="-13 -13 26 26" class="tk-thing${held ? "" : " missing"}" aria-hidden="true">${RIDE_THINGS[id] || ""}</svg>`;
export function openTicket({ back = false } = {}) {
  const S = app.S, held = St.thingsHeld(S), all = held.length >= RIDES.length, T = RETURN_TICKET;
  const paint = (turned) => {
    const el = sheet(`
      <p class="eyebrow">${turned ? "The back of the ticket · in her hand" : "The return ticket"}</p>
      <div class="tk${turned ? " tk-back" : ""}" role="img" aria-label="${turned ? "The back of the return ticket" : "A return train ticket"}">
        ${turned
          ? T.back.map((l) => `<p>${esc(l)}</p>`).join("")
          : `<b class="tk-big">${esc(T.front[0])}</b><span>${esc(T.front[1])}</span><span>${esc(T.front[2])}</span>
             <div class="tk-fare"><small>${esc(T.fare)} · ${held.length} of ${RIDES.length}</small><div class="tk-things">${RIDES.map((r) => thingIcon(r.thing, held.includes(r.thing))).join("")}</div></div>
             <i class="tk-punch" aria-hidden="true"></i>`}
      </div>
      ${turned || all ? "" : `<p class="muted">${esc(T.locked)}</p>`}
      <div class="row">${turned
        ? `<button class="btn" data-a="turn">Turn it back</button><button class="btn primary" data-a="ok">Keep it</button>`
        : all ? `<button class="btn" data-a="ok">Keep it</button><button class="btn primary" data-a="turn">Turn it over →</button>` : `<button class="btn primary" data-a="ok">Keep it</button>`}</div>`);
    const turn = el.querySelector("[data-a=turn]");
    if (turn) turn.onclick = () => paint(!turned);
    el.querySelector("[data-a=ok]").onclick = () => closeSheet(true);
    if (turned && !St.ticketRead(S)) { St.readTicket(S); app.save(); }
  };
  paint(back && all);
}
/* the ticket on the judge's head, pressed at the station */
export function ticketTap(e) {
  const t = e.target.closest ? e.target.closest('.lc-item[data-tap="ticket"]') : null;
  if (!t || app.S.here !== END_ID || !St.wearsItem(app.S, END_ID)) return;
  openTicket();
}

/* What singing well leaves on a garment (a trial behind Dev tools; the designer, 2026-12-10, picked 丙 of
   docs/feedback/2026-12-10-gameplay.md: 「唱得好，要留在衣服上」; state.js tryMark, drill/finish.js).
   - goldThread: a gold step (every note on the note) has a row of small gold stitches along its piece of the row.
   - finishMark: the garment's own finish, at the middle of the step that won it: a tassel hanging under the scarf,
     a bobble on the top, a pompom on the hat. In the garment's own colours, small, with the gold of the thread only
     where the tassel is tied.
   Only ever something more: a step without them gets nothing in their place. Flat shapes with a line a shade deeper
   than their own colour, as everything on the judge has (docs/art-style.md); no filter, no glow. */
import { f } from "../util.js";
import { deeper } from "./light.js";

export const GOLD = "#f2c64e", GOLD_DK = "#96670f";
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("")}`; };
const safe = (c, d) => (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? c : d);
const dp = (P) => P.map((q, i) => `${i ? "L" : "M"}${f(q.x)} ${f(q.y)}`).join("");

/* P: the middle line of the piece, as points { x, y }; k: the picture's scale (1 on the judge) */
export function goldThread(P, k = 1) {
  if (!Array.isArray(P) || P.length < 2) return "";
  const d = dp(P), dash = `${f(3.2 * k)} ${f(4.2 * k)}`;
  return `<g class="lc-won lc-won-thread" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${GOLD_DK}" stroke-width="${f(2.9 * k)}" stroke-dasharray="${dash}"/><path d="${d}" stroke="${GOLD}" stroke-width="${f(1.6 * k)}" stroke-dasharray="${dash}"/></g>`;
}

/* kind: "tassel" | "bobble" | "pompom"; q: the point on the row's middle line; hw: half the row's width there;
   main: the garment's colour; alt: its second colour (the yarn's, or the cat's own deeper fur); k: scale */
export function finishMark(kind, q, hw, { main = "#bf452d", alt = "#f3ead6" } = {}, k = 1) {
  if (!q) return "";
  const x = q.x, y = q.y, a = safe(main, "#bf452d"), b = safe(alt, "#f3ead6");
  if (kind === "tassel") {
    /* it hangs straight down from the row's edge: the lower edge where the row runs across, and the outer edge (away
       from the judge's middle, x 200) where the row itself hangs down, so it is never laid over its own row */
    const tx = Number.isFinite(q.tx) ? q.tx : 1, ty = Number.isFinite(q.ty) ? q.ty : 0;
    let nx = -ty, ny = tx;
    if (Math.abs(ny) < .4) { if ((nx < 0) !== (x < 200)) { nx = -nx; ny = -ny; } }
    else if (ny < 0) { nx = -nx; ny = -ny; }
    const ax = x + nx * hw * .8, y0 = y + ny * hw * .8 + (Math.abs(ny) < .4 ? 0 : -hw * .08), L = 10.5 * k, wd = 3.3 * k, lt = mix(a, "#fff6e0", .22), dk = deeper(a, .5);
    return `<g class="lc-won lc-won-tassel"><path d="M${f(ax)} ${f(y0 - 1.2 * k)}v${f(3.4 * k)}" fill="none" stroke="${dk}" stroke-width="${f(1.4 * k)}" stroke-linecap="round"/>`
      + `<path d="M${f(ax - wd * .55)} ${f(y0 + 2.2 * k)}Q${f(ax - wd * 1.2)} ${f(y0 + L * .72)} ${f(ax - wd)} ${f(y0 + L)}H${f(ax + wd)}Q${f(ax + wd * 1.2)} ${f(y0 + L * .72)} ${f(ax + wd * .55)} ${f(y0 + 2.2 * k)}Z" fill="${lt}" stroke="${dk}" stroke-width="${f(.95 * k)}" stroke-linejoin="round"/>`
      + `<path d="M${f(ax - wd * .34)} ${f(y0 + 5.4 * k)}V${f(y0 + L - .8 * k)}M${f(ax + wd * .34)} ${f(y0 + 5.4 * k)}V${f(y0 + L - .8 * k)}" fill="none" stroke="${dk}" stroke-width="${f(.6 * k)}" stroke-linecap="round" opacity=".75"/>`
      + `<path d="M${f(ax - wd * .72)} ${f(y0 + 3.7 * k)}H${f(ax + wd * .72)}" fill="none" stroke="${GOLD_DK}" stroke-width="${f(2.4 * k)}" stroke-linecap="round"/><path d="M${f(ax - wd * .72)} ${f(y0 + 3.7 * k)}H${f(ax + wd * .72)}" fill="none" stroke="${GOLD}" stroke-width="${f(1.3 * k)}" stroke-linecap="round"/></g>`;
  }
  const lt = mix(b, "#fff6e0", .3), dk = deeper(mix(b, a, .35), .5), shade = mix(lt, dk, .26);
  if (kind === "bobble") {
    /* a smooth knitted ball: a soft shade on its lower side, a small light on its upper */
    const r = 3.6 * k;
    return `<g class="lc-won lc-won-bobble"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${lt}" stroke="${dk}" stroke-width="${f(.95 * k)}"/><path d="M${f(x + r * .78)} ${f(y - r * .3)}A${f(r * .84)} ${f(r * .84)} 0 0 1 ${f(x - r * .3)} ${f(y + r * .78)}A${f(r * 1.25)} ${f(r * 1.25)} 0 0 0 ${f(x + r * .78)} ${f(y - r * .3)}Z" fill="${shade}"/><circle cx="${f(x - r * .32)}" cy="${f(y - r * .34)}" r="${f(r * .2)}" fill="#fffaf0"/></g>`;
  }
  if (kind === "pompom") {
    /* a fluffy ball: small rounds crowded round one in the middle, so its edge is bumpy, where the bobble's is smooth */
    const R = 2.5 * k, r = 2.25 * k, ring = [20, 80, 140, 200, 260, 320].map((d) => [x + R * Math.cos(d * Math.PI / 180), y + R * Math.sin(d * Math.PI / 180)]);
    return `<g class="lc-won lc-won-pompom"><g fill="${dk}">${ring.map(([cx, cy]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + .9 * k)}"/>`).join("")}</g><g fill="${lt}">${ring.map(([cx, cy]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>`).join("")}<circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}"/></g>`
      + `<path d="M${f(x - 2.4 * k)} ${f(y - 1 * k)}q${f(1.1 * k)} ${f(-1.5 * k)} ${f(2.3 * k)} ${f(-.3 * k)}M${f(x - .2 * k)} ${f(y + .5 * k)}q${f(1.3 * k)} ${f(-1.3 * k)} ${f(2.5 * k)} 0M${f(x - 2 * k)} ${f(y + 2 * k)}q${f(1.1 * k)} ${f(-1.2 * k)} ${f(2.2 * k)} 0" fill="none" stroke="${shade}" stroke-width="${f(.7 * k)}" stroke-linecap="round"/></g>`;
  }
  return "";
}
/* drill/finish.js names a garment's finish by the game's zone id: `bottom` is the hat */
export const FINISH_OF_ZONE = { scarf: "tassel", top: "bobble", bottom: "pompom", hat: "pompom" };

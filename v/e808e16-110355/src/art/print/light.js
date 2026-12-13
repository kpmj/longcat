/* Light and line on the judge and what it wears. the designer's picks on the style board (2026-11-28,
   docs/design/longcat-char-style.md): direction 丙, coloured lines and soft light; of the light, the shadow on the
   ground, the shade on the side away from the sun with a lit edge on the side toward it, and the colour of the time of
   day. No paper grain. Only the capybara (print/scene.js decides).

   The board's samples did the light with SVG filters. Here it is worked out once, as plain shapes: a filter runs again
   on every frame while anything under it moves, and on Home the judge always moves a little.
   - inked(svg): every key line takes a deeper shade of its own shape's colour and is a little thinner; a line with no
     shape of its own is a warm deep brown.
   - tinted(svg, tint): every colour multiplied by the time of day's light (no change in the morning).
   - shading(parts, light): the shade and the lit edge. The parts are the outlines of the judge and its garments, in
     the scene's units, each with its owner (the group it is drawn in: the feet, the body, the head, one garment).
     The outline of them all together is laid on a fine grid; the shade is what is left of it when a copy is moved
     toward the sun (up and to the sun's side), softened, and kept inside the outline; the lit edge the same, with a
     small move away. Each owner gets the part on itself, drawn inside its own group, so it moves with it (a pat, a
     hop, the head's shake) and never lies over the scenery. The cats' heads and tails, the ears and the thing on the
     head move on their own and are left out; the time of day's colour still reaches them.
   - groundShadow(light): a soft dark oval under the feet, away from the sun.
   Since 2026-11-28 the things and animals of a place are lit too (the designer: "the objects and the animals in the world
   aren't impacted by the light and the shadow"): a generated one from pictures lit for each time of day
   (art/pictures.js inLight, tools/art/light.py, which does what `shading` does from its alpha), one drawn in code
   with thingLight below, and contactShadow at the foot of what stands. */
import { f } from "../util.js";
import { GRAIN_TILE, GRAIN_UNITS } from "./grain.js";

export const KEY = "#262122";
/* which side the sun is on at each place: 1 on the right (the station), -1 on the left (the hot spring, the jungle,
   and any place not named) */
export const SUN_SIDE = { station: 1, onsen: -1, jungle: -1 };
/* the shade's and the lit edge's colours and strengths, the light's colour and the ground shadow's strength, by time
   of day: the board's samples, as the designer saw them */
export const LIGHT = {
  morning: { shadow: "#3b2a4a", sa: .26, rim: "#fff8e8", ra: .34, tint: null, ground: .2 },
  golden: { shadow: "#5a2d3a", sa: .32, rim: "#ffd391", ra: .5, tint: "#ffe6c4", ground: .26 },
  night: { shadow: "#1c2240", sa: .38, rim: "#cfdcff", ra: .3, tint: "#aebbe0", ground: .32 },
};
/* A place whose own light at a time differs from the rest. The bridge at night (the designer, 2026-12-06: "This scene looks a
   bit too dark on the animals can you light them up a bit or add more lights in the scene"): its sky is the darkest
   of all, so the judge, the cats and the animals take less of the night's blue, and the lit edge is warm, from the
   lamps on its two posts (newseven.js lights them) */
export const PLACE_LIGHT = {
  kitevalley: { night: { tint: "#d3d9f0", sa: .3, rim: "#ffd9a8", ra: .46 } },
};
export const lightAt = (place, time) => (LIGHT[time] ? { ...LIGHT[time], ...((PLACE_LIGHT[place] || {})[time] || {}) } : null);
/* grain: the paper grain too (style.js GRAIN, or a page that asks) */
export const lightOf = (place, time, grain = false) => (LIGHT[time] ? { place, time, side: SUN_SIDE[place] || -1, ...lightAt(place, time), grain: !!grain } : null);

/* ---- colours ---- */
const rgb = h => { h = h.slice(1); if (h.length === 3) h = h.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const times = (a, b) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v * B[i] / 255)); };

/* the line round a shape: its own colour taken most of the way to a deep plum; a loose line (or a group's key-coloured
   outline under fur tufts) a warm deep brown. Lines are 72 % as wide; a wide band under fur, whose edge is the line,
   loses as much as a line would */
const DEEP = "#2c2133", LOOSE = "#4a3428";
const lineOf = fill => (fill ? mix(fill, DEEP, .58) : LOOSE);
/* a colour taken toward the deep plum by t (the lines' own way of going darker) */
export const deeper = (c, t = .58) => mix(c, DEEP, t);

/* The edge round a garment (the designer, 2026-11-28: "I'm wondering if the clothes edge could use less obvious edge too to
   make it more smooth. Can you generate a few options for me to pick"): the band under the knitting that shows past
   it. `rim`: how far it shows past the knitting on each side, in scene units (null: the key line as before, which
   `inked` makes warm brown and 72 %); `deep`: how far the garment's own colour is taken toward the deep plum for it.
   The cuffs follow with their own colour. GARMENT_EDGE is the game's */
export const GARMENT_EDGES = {
  now: null,
  own: { rim: 1.76, deep: .58 },
  thin: { rim: .95, deep: .42 },
  none: { rim: 0, deep: .3 },
};
/* the designer's pick on the board (docs/design/longcat-garment-edge.md, 2026-11-28): the garment's own deeper colour */
export const GARMENT_EDGE = "own";
export const edgeOf = (id) => GARMENT_EDGES[id] !== undefined ? GARMENT_EDGES[id] : GARMENT_EDGES[GARMENT_EDGE];
const thinner = w => (w > 6 ? w - 2 * 2.7 * .28 : w * .72);
const TAG = /<(path|rect|circle|ellipse|polygon|polyline|line|g)\b([^>]*?)(\/?)>/g;
/* keys: the line colours to treat as key lines (a place draws its own in its ink: indigo, dusk plum, night navy;
   the designer, 2026-11-28, of the jungle's log: "This piece of wood is still with thicker edge"). A loose line in a place's
   own ink keeps its colour and is only thinner */
export function inked(svg, keys = [KEY]) {
  const K = keys.map(k => k.toLowerCase());
  return String(svg).replace(TAG, (m, tag, attrs, close) => {
    let a = attrs;
    const key = K.find(k => a.toLowerCase().includes(`stroke="${k}"`));
    if (key) {
      const fill = (a.match(/\sfill="(#[0-9a-fA-F]{3,6})"/) || [])[1], own = fill && !K.includes(fill.toLowerCase()) ? fill : null;
      a = a.replace(new RegExp(`stroke="${key}"`, "i"), `stroke="${own ? lineOf(own) : key === KEY.toLowerCase() ? LOOSE : key}"`);
      a = a.replace(/stroke-width="([0-9.]+)"/, (s, w) => `stroke-width="${Math.round(thinner(+w) * 100) / 100}"`);
    }
    if (tag === "g" && a.includes(`fill="${KEY}"`)) a = a.replace(`fill="${KEY}"`, `fill="${LOOSE}"`);
    return a === attrs ? m : `<${tag}${a}${close}>`;
  });
}
/* every colour in a fill, a stroke or a gradient stop, multiplied by the light's colour */
export function tinted(svg, tint) {
  if (!tint) return String(svg);
  const memo = new Map();
  return String(svg).replace(/\b(fill|stroke|stop-color)="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/g, (m, k, c) => {
    if (!memo.has(c)) memo.set(c, times(c, tint));
    return `${k}="${memo.get(c)}"`;
  });
}

/* The paper grain (on the board; the designer left it out, then asked to see it beside, and then in the game, 2026-11-28): a
   small tile of faint dark specks (print/grain.js, made by tools/art/grain.mjs), repeated. On the big parts (the feet,
   the body, the head, each garment) it is one shape, the part's outline, laid with the shade (shading below). On the
   small things that move on their own (the ears, the cats, the thing on the head) every shape with a colour of its
   own, and every wide band of fur, is drawn again with the tile (grained); a shape that is already see-through is
   left, so no place gets the specks twice, and so is a key line's band. Off unless asked for (style.js GRAIN, or
   sceneParts o.grain). grainDefs goes once into each picture that has grain */
export const grainDefs = (id = "lc-grain", scale = 1) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${GRAIN_UNITS}" height="${GRAIN_UNITS}"${scale !== 1 ? ` patternTransform="scale(${Math.round(scale * 1000) / 1000})"` : ""}><image href="${GRAIN_TILE}" width="${GRAIN_UNITS}" height="${GRAIN_UNITS}"/></pattern>`;
/* The same grain over a whole picture: the scenery and the place's things, which are pictures and do not move about the
   picture (the designer, 2026-11-28, of the judge with the grain and the scenery without: 「Does it make sense to change all of them
   and add 紙紋to them?」, then 「照你建議的做」). One shape over everything behind the judge, w x h from 0 0 in the picture's
   units; scale: the size of the picture's units against the judge's, so the specks are as big as on the judge */
export const grainLayer = (w, h, scale = 1, id = "lc-grain-layer") => `${grainDefs(id, scale)}<rect width="${w}" height="${Math.round(h * 10) / 10}" fill="url(#${id})" pointer-events="none"/>`;
export function grained(svg) {
  return String(svg).replace(/<(path|rect|circle|ellipse|polygon)\b([^>]*?)\/>/g, (m, tag, attrs) => {
    if (/\s(opacity|fill-opacity|stroke-dasharray|id)=/.test(attrs)) return m;
    const fill = (attrs.match(/\sfill="([^"]*)"/) || [])[1], w = +((attrs.match(/\sstroke-width="([0-9.]+)"/) || [])[1] || 0);
    let a;
    if (fill && fill[0] === "#") a = attrs.replace(/\sfill="[^"]*"/, ' fill="url(#lc-grain)"').replace(/\sstroke="[^"]*"/, ' stroke="none"');
    else if (fill === "none" && w > 6 && /\sstroke="#/.test(attrs) && !attrs.includes(`stroke="${KEY}"`) && !attrs.includes(`stroke="${LOOSE}"`)) a = attrs.replace(/\sstroke="[^"]*"/, ' stroke="url(#lc-grain)"');
    else return m;
    return `${m}<${tag}${a} pointer-events="none"/>`;
  });
}

/* the shadow on the ground: a soft oval under the feet, a little away from the sun (scene units; the feet stand on
   y 461). A gradient, not a blur */
export function groundShadow(L, cx = 200, cy = 452) {
  if (!L) return "";
  return `<radialGradient id="lc-ground"><stop offset="0" stop-color="#1b1622"/><stop offset=".55" stop-color="#1b1622" stop-opacity=".75"/><stop offset="1" stop-color="#1b1622" stop-opacity="0"/></radialGradient>`
    + `<ellipse cx="${f(cx - L.side * 14)}" cy="${cy}" rx="140" ry="19" fill="url(#lc-ground)" opacity="${L.ground}" pointer-events="none"/>`;
}

/* the same under a thing that stands on something (the lantern on its rock, a bird or the monkey on the log, the
   signal on the platform): a small soft oval at its foot, a little away from the sun, as dark as the judge's */
export function contactShadow(L, cx, cy, rx, ry) {
  if (!L) return "";
  return `<radialGradient id="lc-contact"><stop offset="0" stop-color="#1b1622"/><stop offset=".5" stop-color="#1b1622" stop-opacity=".7"/><stop offset="1" stop-color="#1b1622" stop-opacity="0"/></radialGradient>`
    + `<ellipse cx="${f(cx - L.side * rx * .18)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#lc-contact)" opacity="${f(Math.min(.5, L.ground + .12) * 100) / 100}" pointer-events="none"/>`;
}

/* ---- outlines ---- */
/* a path's outline as polygons, from absolute and relative M L H V C Q Z (what the judge's outlines use); a curve is
   cut into short straight pieces */
export function pathPolys(d, step = 3) {
  const out = [], tok = String(d).match(/[MLHVCQZmlhvcqz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || [];
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0, cur = null;
  const n = () => +tok[i++];
  const push = (px, py) => { if (!cur) { cur = [[x, y]]; out.push(cur); } cur.push([px, py]); x = px; y = py; };
  const curve = (pts) => {
    const [p0, ...cs] = pts, len = cs.reduce((a, p, k) => a + Math.hypot(p[0] - (k ? cs[k - 1] : p0)[0], p[1] - (k ? cs[k - 1] : p0)[1]), 0);
    const m = Math.max(2, Math.ceil(len / step));
    for (let k = 1; k <= m; k++) {
      const t = k / m, u = 1 - t;
      if (cs.length === 2) push(u * u * p0[0] + 2 * u * t * cs[0][0] + t * t * cs[1][0], u * u * p0[1] + 2 * u * t * cs[0][1] + t * t * cs[1][1]);
      else push(u ** 3 * p0[0] + 3 * u * u * t * cs[0][0] + 3 * u * t * t * cs[1][0] + t ** 3 * cs[2][0], u ** 3 * p0[1] + 3 * u * u * t * cs[0][1] + 3 * u * t * t * cs[1][1] + t ** 3 * cs[2][1]);
    }
  };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "Z") { if (cur) cur = null; x = sx; y = sy; continue; }
    if (C === "M") { const px = n() + ox, py = n() + oy; cur = [[px, py]]; out.push(cur); x = sx = px; y = sy = py; cmd = rel ? "l" : "L"; continue; }
    if (C === "L") { push(n() + ox, n() + oy); continue; }
    if (C === "H") { push(n() + ox, y); continue; }
    if (C === "V") { push(x, n() + oy); continue; }
    if (C === "Q") { const c1 = [n() + ox, n() + oy], e = [n() + ox, n() + oy]; curve([[x, y], c1, e]); continue; }
    if (C === "C") { const c1 = [n() + ox, n() + oy], c2 = [n() + ox, n() + oy], e = [n() + ox, n() + oy]; curve([[x, y], c1, c2, e]); continue; }
    i++;
  }
  return out.filter(p => p.length > 2);
}
/* an ellipse as a polygon, turned by rot degrees */
export function ellPoly(cx, cy, rx, ry, rot = 0, n = 40) {
  const c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180);
  return Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c]; });
}

/* ---- the grid ---- */
/* the grid's cells are `res` scene units wide: 1 for the judge on Home and the singing screen, 2 for a postcard in the
   album, which is small (a quarter of the work) */
function gridFor(parts, RES = 1) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const see = (x, y, r = 0) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  for (const p of parts) for (const s of p.shapes) {
    if (s.poly) for (const [x, y] of s.poly) see(x, y);
    if (s.line) for (const [x, y] of s.line) see(x, y, s.w / 2);
  }
  const pad = 20; // room for the moves and the softening, so every outline closes
  x0 -= pad; y0 -= pad;
  const W = Math.ceil((x1 + pad - x0) / RES), H = Math.ceil((y1 + pad - y0) / RES);
  return { x0, y0, W, H, r: RES };
}
function fillPoly(G, a, poly) {
  const RES = G.r;
  const n = poly.length, xs = [];
  let ya0 = Infinity, ya1 = -Infinity;
  for (const p of poly) { ya0 = Math.min(ya0, p[1]); ya1 = Math.max(ya1, p[1]); }
  const j0 = Math.max(0, Math.floor((ya0 - G.y0) / RES) - 1), j1 = Math.min(G.H - 1, Math.ceil((ya1 - G.y0) / RES) + 1);
  for (let j = j0; j <= j1; j++) {
    const y = G.y0 + (j + .5) * RES;
    xs.length = 0;
    for (let k = 0, m = n - 1; k < n; m = k++) {
      const [xa, ya] = poly[m], [xb, yb] = poly[k];
      if ((ya <= y && y < yb) || (yb <= y && y < ya)) xs.push(xa + (y - ya) / (yb - ya) * (xb - xa));
    }
    if (xs.length < 2) continue;
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k] - G.x0) / RES - .5)), i1 = Math.min(G.W - 1, Math.floor((xs[k + 1] - G.x0) / RES - .5));
      for (let i = i0; i <= i1; i++) a[j * G.W + i] = 1;
    }
  }
}
/* a thick line: round at its ends and joins, as the garments' rows are drawn. Laid as discs close together (at most a
   third of the radius apart, so the edge between two is off by less than a hundredth of the width), each disc filled
   row by row */
function fillLine(G, a, line, w) {
  const RES = G.r;
  const r = w / 2, step = Math.max(.3, r / 3), disc = (cx, cy) => {
    const j0 = Math.max(0, Math.ceil((cy - r - G.y0) / RES - .5)), j1 = Math.min(G.H - 1, Math.floor((cy + r - G.y0) / RES - .5));
    for (let j = j0; j <= j1; j++) {
      const dy = G.y0 + (j + .5) * RES - cy, hw = Math.sqrt(Math.max(0, r * r - dy * dy));
      const i0 = Math.max(0, Math.ceil((cx - hw - G.x0) / RES - .5)), i1 = Math.min(G.W - 1, Math.floor((cx + hw - G.x0) / RES - .5));
      a.fill(1, j * G.W + i0, j * G.W + i1 + 1);
    }
  };
  if (line.length) disc(line[0][0], line[0][1]);
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = line[k - 1], [bx, by] = line[k], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let q = 1; q <= n; q++) disc(ax + (bx - ax) * q / n, ay + (by - ay) * q / n);
  }
}
function raster(G, shapes) {
  const a = new Uint8Array(G.W * G.H);
  for (const s of shapes) { if (s.poly) fillPoly(G, a, s.poly); if (s.line) fillLine(G, a, s.line, s.w); }
  return a;
}
/* inside, and not inside once moved by (dx, dy) cells: what a copy moved that way leaves uncovered */
function leftOver(G, U, dx, dy) {
  const out = new Float32Array(G.W * G.H);
  for (let j = 0; j < G.H; j++) for (let i = 0; i < G.W; i++) {
    const k = j * G.W + i;
    if (!U[k]) continue;
    const si = i - dx, sj = j - dy;
    out[k] = si >= 0 && sj >= 0 && si < G.W && sj < G.H && U[sj * G.W + si] ? 0 : 1;
  }
  return out;
}
/* two box blurs, one after another, along each way: close enough to a gaussian of sigma s (in cells) */
function soften(G, a, s) {
  const r = Math.max(1, Math.round((Math.sqrt(6 * s * s + 1) - 1) / 2)), n = 2 * r + 1, W = G.W, H = G.H, tmp = new Float32Array(a.length);
  /* one box blur along a line of len values, from src to dst, starting at o, step d */
  const line = (src, dst, o, d, len) => {
    let sum = 0;
    for (let k = 0; k <= r && k < len; k++) sum += src[o + k * d];
    for (let k = 0; k < len; k++) {
      dst[o + k * d] = sum / n;
      if (k + r + 1 < len) sum += src[o + (k + r + 1) * d];
      if (k - r >= 0) sum -= src[o + (k - r) * d];
    }
  };
  for (let p = 0; p < 2; p++) {
    for (let j = 0; j < H; j++) line(a, tmp, j * W, 1, W);
    for (let i = 0; i < W; i++) line(tmp, a, i, W, H);
  }
  return a;
}
/* One owner's share of a field, cut out on its own small grid with an empty border, and the cells where anything is:
   the outlines are only looked for there */
function windowOf(G, F, O, box) {
  const RES = G.r;
  const [i0, j0, i1, j1] = box, w = i1 - i0 + 3, h = j1 - j0 + 3, v = new Float32Array(w * h);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * G.W + i; if (O[k]) v[(j - j0 + 1) * w + i - i0 + 1] = F[k]; }
  const act = [];
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) { const k = y * w + x; if (v[k] > 0 || v[k + 1] > 0 || v[k + w] > 0 || v[k + w + 1] > 0) act.push(k); }
  return { w, h, v, act, r: RES, ox: G.x0 + (i0 - .5) * RES, oy: G.y0 + (j0 - .5) * RES, l1: new Int32Array(2 * w * h).fill(-1), l2: new Int32Array(2 * w * h).fill(-1) };
}
/* the outlines where a window's field crosses a level (marching squares), as closed loops in scene units. An edge's
   key: twice the index of its first corner, plus one for the edge going down */
function contours(Wn, level) {
  const { w, v, act, l1, l2, r: RES } = Wn, used = [];
  const link = (p, q) => {
    if (l1[p] < 0) { l1[p] = q; used.push(p); } else l2[p] = q;
    if (l1[q] < 0) { l1[q] = p; used.push(q); } else l2[q] = p;
  };
  for (const k of act) {
    const a = v[k], b = v[k + 1], c = v[k + w + 1], d = v[k + w];
    const idx = (a >= level ? 8 : 0) | (b >= level ? 4 : 0) | (c >= level ? 2 : 0) | (d >= level ? 1 : 0);
    if (idx === 0 || idx === 15) continue;
    const T = 2 * k, B = 2 * (k + w), L = 2 * k + 1, R = 2 * (k + 1) + 1, mid = (a + b + c + d) / 4 >= level;
    switch (idx) {
      case 1: case 14: link(L, B); break;
      case 2: case 13: link(B, R); break;
      case 3: case 12: link(L, R); break;
      case 4: case 11: link(T, R); break;
      case 6: case 9: link(T, B); break;
      case 7: case 8: link(T, L); break;
      case 5: if (mid) { link(T, L); link(B, R); } else { link(T, R); link(L, B); } break;
      case 10: if (mid) { link(T, R); link(L, B); } else { link(T, L); link(B, R); } break;
    }
  }
  const pos = key => {
    const down = key & 1, i = key >> 1, x = i % w, y = (i - x) / w, p = v[i], q = down ? v[i + w] : v[i + 1];
    const t = p === q ? .5 : Math.max(0, Math.min(1, (level - p) / (q - p)));
    return [Wn.ox + (x + (down ? 0 : t)) * RES, Wn.oy + (y + (down ? t : 0)) * RES];
  };
  const loops = [];
  for (const start of used) {
    if (l1[start] === -2) continue;
    const loop = [];
    let prev = -1, cur = start;
    while (cur >= 0 && l1[cur] !== -2) {
      loop.push(pos(cur));
      const n1 = l1[cur], n2 = l2[cur], next = n1 !== prev && n1 >= 0 && l1[n1] !== -2 ? n1 : n2 >= 0 && l1[n2] !== -2 ? n2 : -1;
      l1[cur] = -2;
      prev = cur;
      cur = next;
    }
    if (loop.length > 3) loops.push(loop);
  }
  for (const k of used) { l1[k] = -1; l2[k] = -1; }
  return loops;
}
/* fewer points where a loop runs straight (Douglas-Peucker, tol in scene units) */
function simplify(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    let far = -1, fd = tol;
    for (let k = a + 1; k < b; k++) { const d = Math.abs((pts[k][0] - ax) * dy - (pts[k][1] - ay) * dx) / L; if (d > fd) { fd = d; far = k; } }
    if (far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}
/* a closed loop is cut in two at the point farthest from its start, and each half made simpler on its own */
function simplifyLoop(l, tol) {
  let far = 0, fd = -1;
  for (let k = 1; k < l.length; k++) { const d = (l[k][0] - l[0][0]) ** 2 + (l[k][1] - l[0][1]) ** 2; if (d > fd) { fd = d; far = k; } }
  return [...simplify(l.slice(0, far + 1), tol).slice(0, -1), ...simplify([...l.slice(far), l[0]], tol).slice(0, -1)];
}
const one = v => Math.round(v * 10) / 10;
const loopsPath = loops => loops.map(l => { const s = simplifyLoop(l, .2); return s.length > 2 ? "M" + s.map(([x, y]) => `${one(x)} ${one(y)}`).join("L") + "Z" : ""; }).join("");

/* the shade in STEPS layers, each a little stronger toward the edge, so that together they reach the board's strength */
const STEPS = 7;
const MEMO = new Map();
export function shading(parts, L, res = 1, scale = 1) {
  if (!L || !parts || !parts.length) return {};
  const key = JSON.stringify([L.place, L.time, L.grain, res, scale, parts]);
  if (MEMO.has(key)) return MEMO.get(key);
  const G = gridFor(parts, res), RES = G.r, owners = [...new Set(parts.map(p => p.owner))];
  const own = owners.map(owner => raster(G, parts.filter(p => p.owner === owner).flatMap(p => p.shapes)));
  /* each owner's box on the grid, from its shapes */
  const boxes = owners.map(owner => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const sh of parts.filter(p => p.owner === owner).flatMap(p => p.shapes)) for (const [x, y] of sh.poly || sh.line) { const r = sh.line ? sh.w / 2 : 0; x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); }
    return [Math.max(0, Math.floor((x0 - G.x0) / RES) - 1), Math.max(0, Math.floor((y0 - G.y0) / RES) - 1), Math.min(G.W - 1, Math.ceil((x1 - G.x0) / RES) + 1), Math.min(G.H - 1, Math.ceil((y1 - G.y0) / RES) + 1)];
  });
  const U = new Uint8Array(G.W * G.H);
  for (const O of own) for (let k = 0; k < O.length; k++) U[k] |= O[k];
  /* toward the light: up and to the sun's side, as on the board (11 and 9 units); the lit edge a third as far, away */
  const cell = v => Math.round(v / RES);
  const shade = soften(G, leftOver(G, U, cell(L.side * 11 * scale), cell(-9 * scale)), 3.5 * scale / RES);
  const rim = soften(G, leftOver(G, U, cell(-L.side * 3.85 * scale), cell(3.15 * scale)), 1.6 * scale / RES);
  const a = 1 - (1 - L.sa) ** (1 / STEPS);
  const out = {};
  owners.forEach((owner, n) => {
    const O = own[n], S = windowOf(G, shade, O, boxes[n]), R = windowOf(G, rim, O, boxes[n]);
    /* the grain on this part: its outline, laid with the tile, under the shade */
    let m = "";
    if (L.grain) { const d = loopsPath(contours(windowOf(G, O, O, boxes[n]), .5)); if (d) m += `<path d="${d}" fill="url(#lc-grain)" fill-rule="evenodd"/>`; }
    /* a part marked light: false (the garments: cloth takes no shine, the designer, 2026-11-28) gets the grain only. It still
       counts in the outline, so the judge's own shade runs on under it as before */
    const lightless = parts.some(p => p.owner === owner && p.light === false);
    for (let s = 0; s < STEPS && !lightless; s++) { const d = loopsPath(contours(S, (s + .5) / STEPS * .9)); if (d) m += `<path d="${d}" fill="${L.shadow}" fill-opacity="${f(a * 1000) / 1000}" fill-rule="evenodd"/>`; }
    const dr = lightless ? "" : loopsPath(contours(R, .45));
    if (dr) m += `<path d="${dr}" fill="${L.rim}" fill-opacity="${L.ra}" fill-rule="evenodd"/>`;
    if (m) out[owner] = `<g class="lc-lit" pointer-events="none">${m}</g>`;
  });
  if (MEMO.size > 24) MEMO.delete(MEMO.keys().next().value);
  Object.freeze(out);
  MEMO.set(key, out);
  return out;
}
/* LIGHT ON THE PLACE'S OWN DRAWN THINGS (the designer, 2026-11-28: "I found out the objects and the animals in the world aren't
   impacted by the light and the shadow can you add to them?"): the seat (the jungle's log, the hot spring's stones,
   the station's bench), the branches, the clock's post. The generated ones (the animals, the lantern, the engine) have
   pictures lit for each time of day (art/pictures.js inLight, tools/art/light.mjs); these are drawn here, so they take
   the judge's shade and lit edge from their outlines (shapes: { poly } or { line, w }, in the print's units), drawn over
   them. `scale` makes the moves shorter: a branch ten units thick would be all shade with the judge's. Their colours
   are already the time's (places/kit.js tint), so no tint here */
export function thingLight(place, time, shapes, scale = .5) {
  const L = lightOf(place, time);
  return L && shapes.length ? shading([{ owner: "thing", shapes }], L, 1, scale).thing || "" : "";
}
/* a rectangle with round corners as a polygon */
export function rectPoly(x, y, w, h, r = 0) {
  r = Math.min(r, w / 2, h / 2);
  if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const out = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180);
  return out;
}
/* where a part's shading goes in the markup, until it is worked out (print/scene.js puts it there or takes it out) */
export const slot = owner => `<!--lc-lit:${owner}-->`;
export const fillSlots = (svg, over) => String(svg).replace(/<!--lc-lit:([\w-]+)-->/g, (m, k) => (over && over[k]) || "");

/* The rides between the stops (content.js RIDES, ui/ride.js): one picture per shot, 180 x 320, drawn to fill the
   phone (sliced). the designer chose them on the board docs/design/longcat-interludes (丁: the train window, then the pouch,
   2026-12-08). The places, their friends, the engine and the judge are the game's own; the carriage, her nine things,
   the post box, the station master's glove and his pouch are GPT's pictures (the designer's picks on the page
   tools/art/sets/interludes.json, all GPT, 2026-12-08: PICTURES.ride), lit for the time of day; the station sign,
   the postcards and the letter are drawn here. Each picture's drawing in code stays as its stand-in (RIDE_PARTS, the
   pick page's "Claude").
   What moves is CSS (ART_CSS, `rd-*`): translate and opacity only, so no pivot can drift in WKWebView. Keep the
   things that matter inside x 18 to 162: on the iPhone app's taller screen the sides are cut. */
import { PICTURES, inLight, picture } from "../pictures.js";
import { placeById, ROUTE_IDS } from "../../content.js";

export const RIDE_W = 180, RIDE_H = 320;
const f = (n) => Math.round(n * 10) / 10;
const INK = "#262122", CARD = "#fffdf6", EDGE = "#c9b991", RED = "#bf452d", NAVY = "#22304f", MUTED = "#6c6a78";
const WOOD = "#7a5236", WOOD2 = "#5e3d27", SEAT = "#2f5d50", SEAT2 = "#3f7565", BRASS = "#c9a24a";
const SERIF = "'Noto Serif TC', 'Hiragino Mincho ProN', 'Songti TC', serif", SANS = "-apple-system, 'Nunito', 'PingFang TC', sans-serif";
const rr = (x, y, w, h, o = {}) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${o.r ?? 5}" fill="${o.fill || CARD}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 1.2}"` : ""}${o.op != null ? ` opacity="${o.op}"` : ""}/>`;
const text = (x, y, s, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-family="${o.serif ? SERIF : SANS}" font-size="${o.size || 10}" font-weight="${o.w || 700}" fill="${o.fill || INK}" text-anchor="${o.anchor || "start"}"${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;

/* each stop's name on its title seal (print/places), for the station sign */
export const RIDE_KANJI = { onsen: "湯之里", jungle: "雨之森", teaterrace: "茶之丘", shrine: "楓稻寺", bookterrace: "海書店", sunflower: "花之丘", rainyeaves: "雨港屋", harbourmarket: "漁港市", kitevalley: "星之台", station: "驛之里" };

/* ---------- the game's pictures ---------- */
const backOf = (place, time) => (PICTURES[place] && (PICTURES[place][time === "morning" ? "back" : `back-${time}`] || PICTURES[place].back)) || null;
const back = (place, time, x = 0, y = 0, w = RIDE_W, h = RIDE_H) => { const p = backOf(place, time); return p ? picture(p, x, y, w, h, "xMidYMid slice") : rr(x, y, w, h, { fill: "#cfdde6", r: 0 }); };
/* the stop's friend: the hot spring's snow monkey, the jungle's red bird, the others' own animal */
const friendPic = (place) => { const P = PICTURES[place] || {}; return P.monkey || P["bird-1"] || P.animal || null; };
const friend = (place, time, x, y, w, o = {}) => {
  const p = friendPic(place);
  if (!p) return "";
  const pic = inLight(p, time), h = (w * p.h) / p.w;
  return `<g class="${o.cls || ""}"${o.flip ? ` transform="translate(${f(2 * x + w)} 0) scale(-1 1)"` : ""}>${picture(pic, f(x), f(y + (o.bottom ? -h : 0)), f(w), f(h))}</g>`;
};
const engine = (time, x, y, w) => { const p = PICTURES.station && PICTURES.station.engine; return p ? picture(inLight(p, time), f(x), f(y), f(w), f((w * p.h) / p.w)) : ""; };
/* the judge as Home draws it (sceneParts' character, in the print's 400 x 500), placed by its box */
const judgeAt = (character, x, y, w) => `<svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f((w * 500) / 340)}" viewBox="30 0 340 500" overflow="visible">${character}</svg>`;

/* ---------- drawn here ---------- */
const platform = (y = 236, c = "#b39a76") => rr(-4, y, RIDE_W + 8, RIDE_H - y + 4, { fill: c, r: 0 }) + rr(-4, y, RIDE_W + 8, 5, { fill: "#e8d9b8", r: 0 }) + Array.from({ length: 8 }, (_, k) => `<path d="M${k * 24 + 6} ${y + 9}v${RIDE_H - y}" stroke="#9a8262" stroke-width="1"/>`).join("");
/* a station sign: the stop's name, its English name, and the stops either side */
export function rideSign(x, y, to) {
  const i = ROUTE_IDS.indexOf(to), prev = ROUTE_IDS[i - 1], next = ROUTE_IDS[i + 1], w = 132, h = 58;
  return `<g transform="translate(${f(x)} ${f(y)})"><path d="M${f(w * 0.2)} ${h}v40M${f(w * 0.8)} ${h}v40" stroke="#58606b" stroke-width="3"/>${rr(0, 0, w, h, { fill: CARD, r: 4, stroke: "#58606b", sw: 1.6 })}${text(w / 2, 24, RIDE_KANJI[to] || "", { size: 17, w: 900, anchor: "middle", serif: true, ls: 2 })}${text(w / 2, 36, placeById(to).name, { size: 8.4, anchor: "middle", fill: MUTED })}${rr(0, 41, w, 17, { fill: NAVY, r: 0 })}${prev ? text(5, 53, `← ${RIDE_KANJI[prev] || ""}`, { size: 8.4, fill: CARD, serif: true }) : ""}${next ? text(w - 5, 53, `${RIDE_KANJI[next] || ""} →`, { size: 8.4, fill: CARD, serif: true, anchor: "end" }) : text(w - 5, 53, "end of the line", { size: 7.4, fill: "#f3dfae", anchor: "end" })}</g>`;
}
const postbox = (x, y, k = 1) => `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><rect x="-22" y="-6" width="44" height="92" fill="${RED}" stroke="${INK}" stroke-width="2"/><ellipse cx="0" cy="-6" rx="24" ry="12" fill="#d0543a" stroke="${INK}" stroke-width="2"/><rect x="-16" y="10" width="32" height="6" rx="2" fill="${INK}"/><path d="M-7 32h14M-7 37h14M0 37v11" stroke="${CARD}" stroke-width="2.6"/><rect x="-26" y="84" width="52" height="8" fill="#58606b"/></g>`;
const postcard = (k = 1, stamp = 0) => `<g transform="scale(${k})"><rect x="-22" y="-14" width="44" height="28" rx="2" fill="#fffaf0" stroke="${EDGE}" stroke-width="1"/><path d="M2 -9v18" stroke="#d9ccb2" stroke-width=".8"/><rect x="11" y="-10" width="8" height="9" fill="none" stroke="${RED}" stroke-width=".9"/><path d="M5 2h14M5 6h10" stroke="${MUTED}" stroke-width=".8"/><path d="M-18 -6h16M-18 -2h13M-18 2h15" stroke="#9aa3b5" stroke-width=".8"/>${stamp ? `<path d="M-22 14l8 -8l3 3l-8 8z" fill="${RED}" opacity="${stamp > 1 ? 0.9 : 0.55}"/>` : ""}</g>`;
const envelope = () => `<rect x="-18" y="-12" width="36" height="24" rx="2" fill="#f7efdf" stroke="${INK}" stroke-width="1.2"/><path d="M-18 -12L0 2L18 -12" fill="none" stroke="${INK}" stroke-width="1.1"/><circle cx="0" cy="2" r="3.4" fill="${RED}"/>`;
const steam = (x, y) => `<g class="rd-steam" fill="${CARD}" opacity=".85"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x + 10}" cy="${y - 9}" r="11"/><circle cx="${x + 24}" cy="${y - 14}" r="13"/></g>`;
const speed = (x, y, w, n = 5) => `<g class="rd-speed">${Array.from({ length: n }, (_, k) => `<path d="M${f(x + (k % 2) * 10)} ${f(y + k * 9)}h${f(w - (k % 3) * 12)}" stroke="${CARD}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`).join("")}</g>`;

/* her nine things, about 22 wide round 0,0 (Claude's versions; the pick page has GPT's beside them) */
export const RIDE_THINGS = {
  counter: `<rect x="-7" y="-9" width="14" height="18" rx="4" fill="${BRASS}" stroke="#8f6f26" stroke-width="1.2"/><rect x="-4.5" y="-5" width="9" height="6" rx="1" fill="${CARD}" stroke="#8f6f26" stroke-width=".8"/><rect x="-2" y="-13" width="4" height="4" rx="1" fill="${BRASS}" stroke="#8f6f26" stroke-width="1"/>`,
  pipe: `<circle r="9.5" fill="#c9cfd6" stroke="#7d8692" stroke-width="1.2"/><circle r="4" fill="#8f98a3" stroke="#6b737e" stroke-width=".8"/>${Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return `<circle cx="${f(Math.cos(a) * 7.3)}" cy="${f(Math.sin(a) * 7.3)}" r=".9" fill="#4a525c"/>`; }).join("")}<path d="M9 2q6 4 3 10" fill="none" stroke="${RED}" stroke-width="1.3"/>`,
  cup: `<path d="M-9 -6h18l-2.5 14h-13z" fill="#e9e1cf" stroke="#a79d86" stroke-width="1.2"/><path d="M-8.2 -1.5h16.4l-1.3 7h-13.8z" fill="#3f7565" stroke="#2c574a" stroke-width=".8"/><path d="M-7.6 1.6h15.2" stroke="#f3e6cf" stroke-width=".9" stroke-dasharray="1.6 1.2"/><path d="M6 -1.5q3 4 0 6" fill="none" stroke="#3f7565" stroke-width="1"/><path d="M-3 -11q2 -3 0 -5M2 -11q2 -3 0 -5" fill="none" stroke="#b9b3a7" stroke-width="1"/>`,
  ema: `<path d="M-11 -3l11 -8l11 8v12h-22z" fill="#e4c48e" stroke="#a5824a" stroke-width="1.2"/><path d="M-4 -7q4 -6 8 0" fill="none" stroke="${RED}" stroke-width="1.3"/><path d="M-6 0h12M-6 4h9" stroke="#8a6a3c" stroke-width=".9"/>`,
  book: `<rect x="-8" y="-11" width="16" height="21" rx="1.5" fill="#2f5d50" stroke="#1d3a32" stroke-width="1.2"/><rect x="-5" y="-8" width="10" height="5" rx="1" fill="#4f7a6c"/><path d="M3 -11v12l2 -2l2 2v-12" fill="${RED}"/><ellipse cx="-8" cy="4" rx="2" ry="3.4" fill="#f4b93c" stroke="#b07a1c" stroke-width=".6"/>`,
  seeds: `<rect x="-8" y="-11" width="16" height="21" rx="1" fill="#fffaf0" stroke="#b9ab8c" stroke-width="1.1"/><path d="M-8 -7h16" stroke="#b9ab8c" stroke-width=".8"/><circle cx="0" cy="1" r="4.2" fill="#f4b93c" stroke="#a0661c" stroke-width=".8"/><circle cx="0" cy="1" r="1.8" fill="#6a4a2a"/><path d="M0 5v4" stroke="#4f7040" stroke-width="1"/>`,
  pattern: `<rect x="-10" y="-11" width="20" height="22" rx="1" fill="#fffaf0" stroke="#b9ab8c" stroke-width="1.1"/>${Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => `<rect x="${f(-8 + c * 2.7)}" y="${f(-9 + r * 2.7)}" width="2.3" height="2.3" fill="${(r * 7 + c * 3) % 5 === 0 ? RED : "none"}" stroke="#9aa3b5" stroke-width=".4"/>`).join("")).join("")}<path d="M-8 6h16" stroke="${RED}" stroke-width="1.2" stroke-dasharray="1.4 1"/>`,
  mitten: `<path d="M-6 9v-12q0 -8 7 -8q7 0 7 8v12z" fill="${RED}" stroke="#8a2e1e" stroke-width="1.2"/><path d="M-6 -1q-5 -1 -5 -6q0 -3 3 -3" fill="${RED}" stroke="#8a2e1e" stroke-width="1.2"/><path d="M-6 6h14" stroke="#f3e6cf" stroke-width="2.2"/>`,
  yarn: `<circle r="8.5" fill="${RED}" stroke="#8a2e1e" stroke-width="1.2"/><path d="M-6 -4q6 -3 12 2M-7 1q7 -2 13 3M-4 6q4 -1 8 0" fill="none" stroke="#e8846c" stroke-width="1"/><path d="M7 4q8 4 4 10" fill="none" stroke="${RED}" stroke-width="1.4"/>`,
};
const RP = PICTURES.ride || {};
/* a picture of the rides, `long` units on its long side, lit for the time; flip: turned over left to right */
const ridePic = (id, time, x, y, long, o = {}) => {
  const p = RP[id], s = long / Math.max(p.w, p.h), w = p.w * s, h = p.h * s;
  return `<g${o.flip ? ` transform="translate(${f(2 * x + w)} 0) scale(-1 1)"` : ""}>${picture(inLight(p, time), f(x), f(y), f(w), f(h))}</g>`;
};
const thing = (id, x, y, k = 1, cls = "", time = "morning") => {
  if (RP[id]) { const p = RP[id], long = 17 * k, s = long / Math.max(p.w, p.h); return `<g transform="translate(${f(x)} ${f(y)})"><g class="${cls}">${ridePic(id, time, -(p.w * s) / 2, -(p.h * s) / 2, long)}</g></g>`; }
  return `<g transform="translate(${f(x)} ${f(y)})"><g class="${cls}"><g transform="scale(${k})">${RIDE_THINGS[id] || ""}</g></g></g>`;
};

/* the carriage: a box seat by the window, the judge on the left, her seat across on the right */
const WIN = { x: 14, y: 34, w: 152, h: 112, r: 10 }, WIN_PIC = { x: 19, y: 86, w: 142, h: 91, r: 6 };
let clipN = 0;
function windowView(from, to, times, o = {}) {
  const pic = !!RP.carriage && !o.drawn, id = `rd-win-${++clipN}`, { x, y, w, h, r } = pic ? WIN_PIC : WIN, ph = (w * 16) / 9, top = y - ph * 0.22;
  const a = picture(backOf(from, times[0]) || {}, x, top, w, ph, "xMidYMid slice");
  /* the next stop comes in from the right, behind a diagonal edge */
  const b = to ? `<g class="rd-pass"><g clip-path="url(#${id}-b)">${picture(backOf(to, times[1]) || {}, x, top, w, ph, "xMidYMid slice")}</g><path d="M${x} ${y}L${x - 26} ${y + h}" stroke="${CARD}" stroke-width="3" opacity=".6"/></g>` : "";
  const snow = o.snow ? `<g class="rd-snow">${Array.from({ length: 26 }, (_, k) => `<circle cx="${f(x + ((k * 37) % w))}" cy="${f(y + ((k * 53) % h))}" r="${1 + (k % 3) * 0.6}" fill="${CARD}" opacity=".9"/>`).join("")}</g>` : "";
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><clipPath id="${id}-b"><path d="M${x} ${y}H${x + w + 30}V${y + h}H${x - 26}Z"/></clipPath></defs>`
    + `<g clip-path="url(#${id})">${a}${b}${to ? speed(x + 8, y + 30, w * 0.6) : ""}${snow}</g>`
    + (pic ? "" : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${WOOD2}" stroke-width="5"/><path d="M${x} ${y + h * 0.42}h${w}" stroke="${WOOD2}" stroke-width="3"/>`);
}
function carriage(win, o = {}) {
  const things = o.things || [];
  if (RP.carriage && !o.drawn) {
    /* the right seat's cushion runs from x 123, its top at 230: rows of three, the front row first, the back drawn
       first so the front lies over it */
    const heap = things.map((id, k) => ({ id, k, r: Math.floor(k / 3), c: k % 3 })).sort((a, b) => b.r - a.r)
      .map((t) => thing(t.id, 131 + t.c * 14 + (t.r % 2) * 4, 247 - t.r * 11, 0.86, t.k === things.length - 1 && o.newest ? "rd-pop" : "", o.time)).join("");
    return win + picture(RP.carriage, 0, 0, RIDE_W, RIDE_H, "xMidYMid slice") + heap + (o.judge ? judgeAt(o.judge, -14, 104, 104) : "");
  }
  return rr(-4, -4, RIDE_W + 8, RIDE_H + 8, { fill: WOOD, r: 0 }) + Array.from({ length: 6 }, (_, k) => `<path d="M-4 ${8 + k * 26}H${RIDE_W + 4}" stroke="${WOOD2}" stroke-width=".8" opacity=".5"/>`).join("")
    + `<path d="M6 14H174" stroke="${BRASS}" stroke-width="2.6" stroke-linecap="round"/><path d="M6 22H174" stroke="${BRASS}" stroke-width="1.6" stroke-linecap="round"/>${Array.from({ length: 22 }, (_, k) => `<path d="M${10 + k * 7.6} 14l3.8 8" stroke="${BRASS}" stroke-width=".7" opacity=".8"/>`).join("")}`
    + win
    + `<path d="M18 36q-6 30 2 52q6 -2 8 -6q-6 -20 -2 -46z" fill="#c9b07a" stroke="#8f7442" stroke-width="1"/><path d="M162 36q6 30 -2 52q-6 -2 -8 -6q6 -20 2 -46z" fill="#c9b07a" stroke="#8f7442" stroke-width="1"/>`
    + rr(-4, 236, RIDE_W + 8, 90, { fill: "#4a3a2e", r: 0 }) + rr(56, 150, 68, 7, { fill: "#d8c9a6", r: 2, stroke: WOOD2, sw: 1 }) + `<path d="M90 157v20" stroke="${WOOD2}" stroke-width="3"/>`
    + rr(112, 156, 64, 66, { fill: SEAT, r: 8, stroke: "#1d3a32", sw: 1.4 }) + rr(108, 206, 72, 34, { fill: SEAT2, r: 8, stroke: "#1d3a32", sw: 1.4 })
    + things.map((id, k) => thing(id, 121 + (k % 3) * 17, 196 - Math.floor(k / 3) * 21 + (k % 2) * 2, 0.74, k === things.length - 1 && o.newest ? "rd-pop" : "")).join("")
    + rr(-6, 156, 64, 66, { fill: SEAT, r: 8, stroke: "#1d3a32", sw: 1.4 }) + rr(-6, 206, 76, 34, { fill: SEAT2, r: 8, stroke: "#1d3a32", sw: 1.4 })
    + (o.judge ? judgeAt(o.judge, -14, 104, 104) : "");
}
/* the station master is never drawn: his navy sleeve and a white glove only */
const glove = (stampOn = false) => `<path d="M-80 -16L-8 -12L-8 14L-80 18Z" fill="${NAVY}" stroke="#141d33" stroke-width="1.6"/><path d="M-14 -13v26" stroke="${BRASS}" stroke-width="3"/><circle cx="-24" cy="-3" r="2.4" fill="${BRASS}"/><circle cx="-24" cy="7" r="2.4" fill="${BRASS}"/>${stampOn ? `<rect x="8" y="10" width="12" height="7" rx="1.5" fill="${RED}"/><rect x="11" y="-4" width="6" height="15" rx="3" fill="#8a6040"/>` : ""}<path d="M-9 -11q14 -6 26 -2q6 2 4 7q8 0 7 6q6 2 3 7q3 5 -4 7l-28 2q-8 0 -8 -6z" fill="#fbfaf6" stroke="#9c958a" stroke-width="1.5"/>`;
function pouch(n, red) {
  const cards = Array.from({ length: Math.min(n, 9) }, (_, i) => `<g transform="translate(${f(-5 + i * 2.6)} ${f(-6 - i * 1.4)}) rotate(${-8 + i * 2})"><g class="${i === n - 1 ? "rd-card" : ""}">${postcard(0.68, i === n - 1 && red ? red : 0)}</g></g>`).join("");
  return `<path d="M-30 -18q30 -14 60 0" fill="none" stroke="#5a3a22" stroke-width="3"/>${cards}<path d="M-30 -6h60v30q0 10 -10 10h-40q-10 0 -10 -10z" fill="#8a5a34" stroke="#5a3a22" stroke-width="1.8"/><path d="M-30 -6q30 22 60 0" fill="#a06c40" stroke="#5a3a22" stroke-width="1.6"/><circle cx="0" cy="8" r="3.2" fill="${BRASS}" stroke="#8f6f26" stroke-width="1"/>`;
}
const desk = () => rr(-4, 200, RIDE_W + 8, 124, { fill: "#6e4a32", r: 0 }) + rr(-4, 200, RIDE_W + 8, 6, { fill: "#8a6040", r: 0 }) + `<circle cx="140" cy="44" r="40" fill="#f4d28a" opacity=".25"/><path d="M140 0v26" stroke="${INK}" stroke-width="1.4"/><path d="M126 38l14 -12l14 12z" fill="#2e5b4a" stroke="${INK}" stroke-width="1.4"/>` + rr(0, 0, RIDE_W, 200, { fill: "#3b2f3a", r: 0, op: 0.35 });

/* ---------- the seven shots ----------
   ride: a content.js RIDES entry; o: { judge: the judge's character markup per face { neutral, look, ear }, things:
   the ids on the seat so far (this ride's last) } */
export function rideShot(ride, shot, o = {}) {
  const { from, to, n } = ride, [t0, t1] = ride.time, J = o.judge || {};
  const things = o.things || [ride.thing];
  const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${RIDE_W} ${RIDE_H}" preserveAspectRatio="xMidYMid slice" class="rd-svg" role="img" aria-hidden="true">${inner}</svg>`;
  switch (shot) {
    case "off": return wrap(back(from, t0) + platform() + judgeAt(J.neutral || "", -10, 120, 108) + friend(from, t0, 84, 234, 76, { bottom: true, cls: "rd-hop" }) + thing(ride.thing, 122, 226, 1.25, "rd-pop", t0));
    case "post": {
      /* GPT's post box: 130 tall, its slot at 30 % of its height */
      const box = RP.postbox ? ridePic("postbox", t0, 96 - (130 * RP.postbox.w) / RP.postbox.h / 2, 121, 130) : postbox(96, 150, 1.25), slot = RP.postbox ? 121 + 130 * 0.3 : 150;
      return wrap(back(from, t0) + rr(0, 0, RIDE_W, RIDE_H, { fill: CARD, r: 0, op: 0.3 }) + platform(250) + box + `<g transform="translate(96 ${f(slot)}) rotate(-14)"><g class="rd-drop">${postcard(1.05)}</g></g>` + judgeAt(J.look || J.neutral || "", -40, 150, 96));
    }
    case "board": return wrap(back(from, t0) + platform() + `<g class="rd-train">${engine(t0, -30, 168, 210)}${steam(36, 160)}</g>` + friend(from, t0, 112, 252, 62, { bottom: true, cls: "rd-hop", flip: true }));
    case "seat": return wrap(carriage(windowView(from, null, [t0, t1], { snow: from === "onsen" }), { things, newest: true, judge: J.neutral, time: t0 }));
    case "pass": return wrap(carriage(windowView(from, to, [t0, t1], { snow: to === "station" }), { things, judge: J.ear || J.neutral, time: t0 }));
    case "arrive": return wrap(back(to, t1) + platform(246, to === "station" ? "#8a7a62" : "#b39a76") + rideSign(24, 120, to) + (to === "station" ? judgeAt(J.neutral || "", 96, 168, 70) : friend(to, t1, 112, 116, 52, { bottom: true })) + `<g transform="translate(64 214) rotate(-8)"><g class="rd-drop">${envelope()}</g></g>`);
    case "pouch": {
      const red = n >= 7 ? 2 : n >= 4 ? 1 : 0;
      const bench = to === "station";
      if (RP.pouch && RP.glove) {
        /* GPT's pouch (its opening at 47 % of its height) and the glove turned to reach in from the right edge; the
           new postcard drops in behind the pouch's front. From ride 4 the hand holds a stamp */
        /* on the desk (its top at 200), or on the station's bench */
        const ph = bench ? 74 : 110, pw = (ph * RP.pouch.w) / RP.pouch.h, px = 90 - pw / 2, py = (bench ? 202 : 205) - ph, mouth = py + ph * 0.42;
        const card = `<g transform="translate(90 ${f(mouth)}) rotate(-4)"><g class="rd-card">${postcard(0.7, red)}</g></g>`;
        const gy = bench ? py - 8 : py + 10, stamp = n >= 4 && !bench ? `<g transform="translate(${f(px + pw - 18)} ${f(gy + 34)})"><rect x="-6" y="0" width="12" height="7" rx="1.5" fill="${RED}"/><rect x="-3" y="-13" width="6" height="14" rx="3" fill="#8a6040"/></g>` : "";
        const hand = `<g class="rd-glove">${/* the bear paw (the designer's pick): its fur at the wrist kept inside the taller iPhone screen */ ridePic("glove", "morning", px + pw - 30, gy, 110, { flip: true })}${stamp}</g>`;
        const ground = bench
          ? back("station", "night") + rr(0, 0, RIDE_W, RIDE_H, { fill: "#1b1830", r: 0, op: 0.35 }) + rr(20, 196, 140, 10, { fill: "#8a6a48", r: 3 }) + `<path d="M34 206v30M146 206v30" stroke="#8a6a48" stroke-width="5"/>`
          : desk();
        return wrap(ground + card + ridePic("pouch", bench ? "night" : "morning", px, py, ph) + hand);
      }
      if (bench) return wrap(back("station", "night") + rr(0, 0, RIDE_W, RIDE_H, { fill: "#1b1830", r: 0, op: 0.35 }) + rr(20, 196, 140, 10, { fill: "#8a6a48", r: 3 }) + `<path d="M34 206v30M146 206v30" stroke="#8a6a48" stroke-width="5"/>` + `<g transform="translate(92 176) scale(1.25)">${pouch(n, red)}</g>` + `<g transform="translate(176 150) rotate(18) scale(.9)"><g class="rd-glove">${glove()}</g></g>`);
      return wrap(desk() + `<path d="M90 30v34" stroke="${INK}" stroke-width="1.4"/><circle cx="90" cy="30" r="3" fill="${BRASS}"/>` + `<g transform="translate(90 102) scale(1.3)">${pouch(n, red)}</g>` + `<g transform="translate(150 ${n >= 4 ? 150 : 70}) rotate(${n >= 4 ? 6 : 24}) scale(.85)"><g class="rd-glove">${glove(n >= 4)}</g></g>`);
    }
    default: return wrap("");
  }
}

/* the drawn parts on their own, for the pick page beside GPT's (tools/art/claude/interludes.mjs) */
export const RIDE_PARTS = { postbox, glove, pouch, carriage, windowView };

/* The 7 handcrafted new stops (2026-12-06 V2 landmark-locked placement, silky smooth 14-way bespoke animations,
   and 7 zero-reuse bespoke Canvas VFX systems):
   - Misty Tea Terraces (`teaterrace`, 茶之丘): Tanuki on right tea-hut stone steps, Teapot by left bamboo basin
   - Thousand Torii Steps (`shrine`, 楓稻寺): Ema & Bell hanging from left vermilion torii beam, Kitsune beside right stone lantern
   - Seaside Arch Bookshop (`bookterrace`, 海書店): Spectacled Owl perched high on right bookshelf under brass lamp, Ship-in-a-Bottle on left shelf
   - Sunflower Windmill Hill (`sunflower`, 花之丘): Hedgehog nestled mid-high in right sunflower hill, Watering Can at left windmill foot
   - Hydrangea Rainy Eaves (`rainyeaves`, 雨港屋): Rain Frog among right wet hydrangeas, Snail on left rain-chain stone basin rim
   - Lantern Night Market Pier (`harbourmarket`, 漁港市): Chef Shiba running left striped-awning stall, Takoyaki Boat on right harbour pier
   - Cloud Suspension Bridge (`kitevalley`, 星之台): Cloud Momonga perched high on right tower by koinobori, Pinwheel on left bridge post

   Every animal and prop is drawn inside the 400 x 711 tall picture (`tall.inner` and `view`), locking pixel-perfectly
   onto its real architectural/natural background landmark across every iPhone aspect ratio! */
import { makePlace, floorBand, KEY } from "./kit.js";
import { PICTURES, picture, inLight } from "../../pictures.js";
import { framesImage } from "../../frames.js";
import { thingLight, rectPoly, contactShadow, lightOf } from "../light.js";

const INK = KEY;
const TALL = [400, 711];
const live = on => on("x") !== "";

const backOf = (pics, time) => (time === "golden" ? pics["back-golden"] : time === "night" ? pics["back-night"] : pics.back) || pics.back;

/* Low open bench behind the Judge's feet (zero giant backboard — matches Train Station's clean bench) */
function lowBench(placeId, c, q, time) {
  return q.r(30, 452, 12, 22, c.b, 1.6) + q.r(358, 452, 12, 22, c.b, 1.6) + q.r(30, 462, 340, 6, c.b, 1.4, 2)
    + q.r(14, 438, 372, 16, c.l, 2, 4) + q.l("M18 446H382", 1, .35) + q.s("M40 444h50M150 445h60M260 444h56", c.b, 1.2, .6)
    + thingLight(placeId, time, [[30, 452, 12, 22], [358, 452, 12, 22], [30, 462, 340, 6], [14, 438, 372, 16, 4]].map(([x, y, w, h, r]) => ({ poly: rectPoly(x, y, w, h, r) })), .5);
}

/* Two musical notes that float up when a hero animal is tapped */
function notesAt(cx, topY, dir = 1) {
  const note = (dx, dy, delay) => `<g transform="translate(${cx + dx * dir} ${topY + dy})"><g class="lc-note" style="--lc-x:${8 * dir}px;animation-delay:${delay}s"><ellipse cx="-2.6" cy="0" rx="3.2" ry="2.5" fill="${INK}"/><path d="M.4 0V-11Q4.5 -10 6 -5.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/></g></g>`;
  return note(12, 4, 0) + note(24, 12, .16);
}

/* Helper: wraps artwork around an explicit SVG pivot (px, py) so iOS WKWebView/Safari animates at silky 60fps
   with zero fill-box bounding-box drift (especially around nested <svg> sprite strips). */
const around = (x, y, tapCls, idleCls, inner, on) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g${on(tapCls)}><g${on(idleCls)}><g transform="translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})">${inner}</g></g></g></g>`;

function buildHandcraftedPlace(cfg) {
  const pics = PICTURES[cfg.id];
  const [ax, ay, aw, ah] = cfg.animalBox;
  const [px, py, pw, ph] = cfg.propBox;
  const acx = ax + aw / 2, afy = ay + ah;
  const pcx = px + pw / 2, pfy = py + ph;
  const noteDir = acx > 200 ? -1 : 1;

  /* Draws the animal & prop in exact 400 x 711 tall-background coordinates so they stay locked
     onto their real background landmarks (steps, shelf, torii beam, stall, basin, tower) on every phone! */
  function drawLandmarkCast(time, on) {
    const L = lightOf(cfg.id, time);
    const anim = live(on);
    const tap = (kind, inner) => (anim ? `<g data-tap="${kind}">${inner}</g>` : inner);

    /* Interactive scene prop with its own unique continuous idle + tap CSS motion around its true physical pivot */
    const propPic = inLight(pics.prop, time);
    const propHit = `<rect x="${px - 10}" y="${py - 10}" width="${pw + 20}" height="${ph + 20}" fill="${INK}" fill-opacity="0"/>`;
    const propShadow = cfg.propGround ? contactShadow(L, pcx, pfy - 2, pw * .36, 4.2) : "";
    const propArt = picture(propPic, px, py, pw, ph, cfg.propAlign || "xMidYMax meet");

    let propMotion;
    if (cfg.propSplitPinwheel) {
      /* Pinwheel: bamboo stick stays planted firmly in the red bridge post while the 4 blades spin 360° smoothly
         around the exact center brass pin (50%, 33%)! */
      const k = Math.min(pw / propPic.w, ph / propPic.h);
      const iw = propPic.w * k, ih = propPic.h * k;
      const ix = px + (pw - iw) / 2, iy = py + (ph - ih);
      const hubX = ix + iw * 0.50, hubY = iy + ih * 0.33;
      const stickL = ix + iw * 0.455, stickR = ix + iw * 0.545, stickY = iy + ih * 0.56;
      const cidStick = `lc-pw-s-${cfg.id}-${time}`, cidBlades = `lc-pw-b-${cfg.id}-${time}`;
      /* Single non-overlapping polygon for blades (everything except the vertical stick strip below stickY) */
      const bladesPoly = `M${(ix - 2).toFixed(1)} ${(iy - 2).toFixed(1)}H${(ix + iw + 2).toFixed(1)}V${(iy + ih + 2).toFixed(1)}H${stickR.toFixed(1)}V${stickY.toFixed(1)}H${stickL.toFixed(1)}V${(iy + ih + 2).toFixed(1)}H${(ix - 2).toFixed(1)}Z`;
      const cleanDefs = `<defs>`
        + `<clipPath id="${cidStick}"><rect x="${(stickL - 1.5).toFixed(1)}" y="${stickY.toFixed(1)}" width="${(stickR - stickL + 3).toFixed(1)}" height="${(ih * 0.46).toFixed(1)}"/></clipPath>`
        + `<clipPath id="${cidBlades}"><path d="${bladesPoly}"/></clipPath>`
        + `</defs>`;
      const stickLayer = `<g clip-path="url(#${cidStick})">${propArt}</g>`;
      const bladesLayer = around(hubX, hubY, cfg.propTap, cfg.propIdle, `<g clip-path="url(#${cidBlades})">${propArt}</g>`, on);
      propMotion = `${cleanDefs}${stickLayer}${bladesLayer}`;
    } else {
      const [pvx, pvy] = cfg.propPivot || [0.5, 0.96];
      propMotion = around(px + pw * pvx, py + ph * pvy, cfg.propTap, cfg.propIdle, propArt, on);
    }
    const propSvg = tap(`prop-${cfg.id}`, `${propHit}${propShadow}${propMotion}`);

    /* Hero animal with dual-layer silky motion pivoted around its exact ground foot point (acx, afy - 2):
       outer = bespoke tap physics, middle = continuous 60fps smooth idle breathing/sway, inner = 8-frame sprite strip */
    const animalPic = inLight(pics.animal, time);
    const stripPic = pics["animal-frames"] ? inLight(pics["animal-frames"], time) : null;
    const animalHit = `<rect x="${ax - 8}" y="${ay - 8}" width="${aw + 16}" height="${ah + 16}" fill="${INK}" fill-opacity="0"/>`;
    const animalShadow = contactShadow(L, acx, afy - 2, aw * .36, 4.8);
    const animalArt = anim && stripPic
      ? framesImage(animalPic, stripPic, `${cfg.id}-animal`, ax, ay, aw, ah, "xMidYMax meet")
      : picture(animalPic, ax, ay, aw, ah, "xMidYMax meet");
    const animalMotion = around(acx, afy - 2, cfg.animalTap, cfg.animalIdle, animalArt, on);
    const animalSvg = tap(`animal-${cfg.id}`, `${animalHit}${animalShadow}${animalMotion}${anim ? notesAt(acx, ay, noteDir) : ""}`);

    return propSvg + animalSvg;
  }

  const tallInner = (time, on, fit) => picture(backOf(pics, time), 0, 0, TALL[0], TALL[1], fit) + drawLandmarkCast(time, on);

  return makePlace({
    name: cfg.kanji,
    grounds: cfg.grounds,
    crop: "0 200 400 400",
    stampCrop: "0 180 400 470",
    bandY: 480,
    tones: cfg.tones,
    floor: cfg.floor,
    ownColours: true,
    judge: { item: cfg.item },
    view: (V, q, time, on) => `<svg x="0" y="0" width="400" height="${TALL[1]}" viewBox="0 0 ${TALL[0]} ${TALL[1]}">${tallInner(time, on, "xMidYMin slice")}</svg>`,
    things: () => "",
    tall: (V, q, time, on) => ({ box: `0 0 ${TALL[0]} ${TALL[1]}`, inner: tallInner(time, on, "xMidYMid slice") }),
    motion: time => ({
      tall: TALL,
      bespoke: { kind: cfg.id, time },
      taps: {
        [`animal-${cfg.id}`]: { space: "tall", at: [acx, ay + ah * .46], fn: cfg.animalTapFn },
        [`prop-${cfg.id}`]: { space: "tall", at: [pcx, py + ph * .46], fn: cfg.propTapFn },
      },
    }),
    seat: (c, q, time) => lowBench(cfg.id, c, q, time),
    band: (c, y0, q) => floorBand(y0, c.fill, c.k, q.l(Array.from({ length: 9 }, (_, i) => `M${i * 48 + 12} ${y0}V500`).join(""), 1, .4)),
  });
}

const SPECS = [
  {
    id: "teaterrace", kanji: "茶之丘", item: "dango",
    grounds: { morning: "#cde0d2", golden: "#e6b482", night: "#253440" },
    tones: { a: "#8e7350", b: "#5d4a34", l: "#c6a87c" },
    floor: ["#b8bca6", "#8c927d"],
    /* Tanuki sits on right thatched tea-hut stone steps clear of Judge's lower-right cat; Teapot stands flush on left bamboo terrace */
    animalBox: [318, 344, 80, 90], animalIdle: "lc-idle-tanuki", animalTap: "lc-tap-tanuki", animalTapFn: "sip",
    propBox: [4, 348, 72, 92], propIdle: "lc-idle-teapot", propTap: "lc-tap-teapot", propGround: true, propPivot: [0.5, 0.96], propTapFn: "pour",
  },
  {
    id: "shrine", kanji: "楓稻寺", item: "foxmask",
    grounds: { morning: "#c2d4e4", golden: "#e2a274", night: "#1f2a40" },
    tones: { a: "#a4533e", b: "#6c3326", l: "#c87d63" },
    floor: ["#cbc6be", "#9e9890"],
    /* Kitsune sits on right stone shrine step clear of Judge's cat; Ema hangs directly from left upper red torii crossbeam (top y=240) */
    animalBox: [318, 434, 80, 96], animalIdle: "lc-idle-kitsune", animalTap: "lc-tap-kitsune", animalTapFn: "ring",
    propBox: [12, 240, 68, 98], propIdle: "lc-idle-ema", propTap: "lc-tap-ema", propGround: false, propAlign: "xMidYMin meet", propPivot: [0.5, 0.04], propTapFn: "ring",
  },
  {
    id: "bookterrace", kanji: "海書店", item: "minibook",
    grounds: { morning: "#8c613e", golden: "#8e5534", night: "#332620" },
    tones: { a: "#8c5c3a", b: "#5d3b24", l: "#b88258" },
    floor: ["#cfa068", "#a87b48"],
    /* Owl perched high on right walnut bookshelf centered directly beneath glowing brass lamp; Ship-in-a-Bottle rests cleanly on left shelf */
    animalBox: [320, 306, 78, 88], animalIdle: "lc-idle-owl", animalTap: "lc-tap-owl", animalTapFn: "hoot",
    propBox: [4, 318, 72, 50], propIdle: "lc-idle-bottle", propTap: "lc-tap-bottle", propGround: true, propPivot: [0.5, 0.90], propTapFn: "waves",
  },
  {
    id: "sunflower", kanji: "花之丘", item: "minisunflower",
    grounds: { morning: "#6ea4df", golden: "#e6a468", night: "#1c2842" },
    tones: { a: "#9e7246", b: "#6c4c2c", l: "#c89b66" },
    floor: ["#dab879", "#b59153"],
    /* Hedgehog nestled mid-high inside the right golden sunflower hillside clear of Judge's cat; Watering Can sits at foot of left windmill */
    animalBox: [320, 368, 78, 92], animalIdle: "lc-idle-hedgehog", animalTap: "lc-tap-hedgehog", animalTapFn: "nibble",
    propBox: [4, 444, 76, 70], propIdle: "lc-idle-can", propTap: "lc-tap-can", propGround: true, propPivot: [0.62, 0.88], propTapFn: "water",
  },
  {
    id: "rainyeaves", kanji: "雨港屋", item: "lotusumbrella",
    grounds: { morning: "#8aa8c2", golden: "#c89d8a", night: "#212d3f" },
    tones: { a: "#785c48", b: "#4f3c2e", l: "#a38368" },
    floor: ["#8e9ca8", "#6d7b88"],
    /* Rain Frog squats among right wet hydrangeas clear of Judge's cat; Snail creeps on left mossy stone basin rim beneath pouring copper rain chain */
    animalBox: [318, 442, 80, 92], animalIdle: "lc-idle-frog", animalTap: "lc-tap-frog", animalTapFn: "shake",
    propBox: [8, 456, 72, 58], propIdle: "lc-idle-snail", propTap: "lc-tap-snail", propGround: true, propPivot: [0.5, 0.95], propTapFn: "pearl",
  },
  {
    id: "harbourmarket", kanji: "漁港市", item: "minilantern",
    grounds: { morning: "#2f446b", golden: "#c8785c", night: "#141d34" },
    tones: { a: "#7c5840", b: "#523828", l: "#a87e5e" },
    floor: ["#535b6e", "#3c4252"],
    /* Chef Shiba runs his left striped-awning glowing food stall; Takoyaki Boat sits cleanly on right harbour pier railing */
    animalBox: [4, 426, 86, 98], animalIdle: "lc-idle-shiba", animalTap: "lc-tap-shiba", animalTapFn: "sizzle",
    propBox: [320, 434, 76, 52], propIdle: "lc-idle-takoyaki", propTap: "lc-tap-takoyaki", propGround: true, propPivot: [0.5, 0.92], propTapFn: "sizzle",
  },
  {
    id: "kitevalley", kanji: "星之台", item: "crane",
    grounds: { morning: "#a8c7e4", golden: "#e39f7e", night: "#1d2a44" },
    tones: { a: "#a35b42", b: "#6d3a2a", l: "#c98566" },
    floor: ["#d2c0a4", "#a89578"],
    /* Cloud Momonga perched high on right vermilion bridge tower right beside flying koinobori; Pinwheel mounted cleanly onto left red bridge post */
    animalBox: [316, 304, 80, 90], animalIdle: "lc-idle-momonga", animalTap: "lc-tap-momonga", animalTapFn: "gust",
    propBox: [2, 404, 66, 98], propIdle: "lc-idle-pinwheel", propTap: "lc-tap-pinwheel", propGround: true, propSplitPinwheel: true, propTapFn: "gust",
  },
];

export const NEW_SEVEN = Object.fromEntries(SPECS.map(s => [s.id, buildHandcraftedPlace(s)]));
export const NEW_SEVEN_IDS = SPECS.map(s => s.id);

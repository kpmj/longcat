/* The 7 handcrafted new stops (2026-12-06, the designer's picks):
   - Misty Tea Terraces (`teaterrace`, 茶之丘)
   - Thousand Torii Steps (`shrine`, 楓稻寺)
   - Cloud Suspension Bridge (`kitevalley`, 星之台)
   - Sunflower Windmill Hill (`sunflower`, 花之丘)
   - Lantern Night Market Pier (`harbourmarket`, 漁港市)
   - Hydrangea Rainy Eaves (`rainyeaves`, 雨港屋)
   - Seaside Arch Bookshop (`bookterrace`, 海書店)

   Each place follows the gold-standard tall-picture architecture of `jungle.js` and `station.js`:
   - Full 9:16 morning / golden / night woodblock backgrounds (GPT V3)
   - Low open wooden bench seat (ZERO giant chair backboard) with `thingLight`
   - Hero animal with 8-frame sprite strip animation (`framesImage`), morning/golden/night `inLight` shading,
     `contactShadow`, tap hop + floating musical notes
   - Interactive scene prop with `inLight` shading, idle motion & tap animation
   - Custom head charm on the Judge's head (`judge.item`)
   - Bespoke Canvas VFX (`motion`) in `src/art/fx.js` + `src/ui/home-fx.js` */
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
  return note(12, 6, 0) + note(24, 14, .16);
}

function buildHandcraftedPlace(cfg) {
  const pics = PICTURES[cfg.id];
  const [ax, ay, aw, ah] = cfg.animalBox;
  const [px, py, pw, ph] = cfg.propBox;
  const acx = ax + aw / 2, afy = ay + ah;
  const pcx = px + pw / 2, pfy = py + ph;
  const noteDir = acx > 200 ? -1 : 1;

  function drawThings(V, q, time, on) {
    const L = lightOf(cfg.id, time);
    const anim = live(on);
    const tap = (kind, inner) => (anim ? `<g data-tap="${kind}">${inner}</g>` : inner);

    /* Interactive scene prop */
    const propPic = inLight(pics.prop, time);
    const propHit = `<rect x="${px - 8}" y="${py - 8}" width="${pw + 16}" height="${ph + 16}" fill="${INK}" fill-opacity="0"/>`;
    const propShadow = cfg.propGround ? contactShadow(L, pcx, pfy - 2, pw * .36, 4.5) : "";
    const propArt = picture(propPic, px, py, pw, ph, "xMidYMax meet");
    const propMotion = cfg.propIdle
      ? `<g${on(cfg.propTap)}><g${on(cfg.propIdle)}>${propArt}</g></g>`
      : `<g${on(cfg.propTap)}>${propArt}</g>`;
    const propSvg = tap(`prop-${cfg.id}`, `${propHit}${propShadow}${propMotion}`);

    /* Hero animal (8-frame animated strip on Home; crisp frame-1 still on postcards/reduced motion) */
    const animalPic = inLight(pics.animal, time);
    const stripPic = pics["animal-frames"] ? inLight(pics["animal-frames"], time) : null;
    const animalHit = `<rect x="${ax - 6}" y="${ay - 6}" width="${aw + 12}" height="${ah + 12}" fill="${INK}" fill-opacity="0"/>`;
    const animalShadow = contactShadow(L, acx, afy - 2, aw * .36, 5);
    const animalArt = anim && stripPic
      ? framesImage(animalPic, stripPic, `${cfg.id}-animal`, ax, ay, aw, ah, "xMidYMax meet")
      : picture(animalPic, ax, ay, aw, ah, "xMidYMax meet");
    const animalSvg = tap(`animal-${cfg.id}`, `${animalHit}${animalShadow}<g${on("lc-hop-fr")}>${animalArt}</g>${anim ? notesAt(acx, ay, noteDir) : ""}`);

    return propSvg + animalSvg;
  }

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
    view: (V, q, time) => `<svg x="0" y="0" width="400" height="${TALL[1]}" viewBox="0 0 ${TALL[0]} ${TALL[1]}">${picture(backOf(pics, time), 0, 0, TALL[0], TALL[1], "xMidYMin slice")}</svg>`,
    things: drawThings,
    tall: (V, q, time) => ({ box: `0 0 ${TALL[0]} ${TALL[1]}`, inner: picture(backOf(pics, time), 0, 0, TALL[0], TALL[1], "xMidYMid slice") }),
    motion: time => ({
      tall: TALL,
      ...cfg.motion(time),
      taps: {
        [`animal-${cfg.id}`]: { at: [acx, ay + ah * .42], ...cfg.animalTapFx },
        [`prop-${cfg.id}`]: { at: [pcx, py + ph * .45], ...cfg.propTapFx },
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
    animalBox: [314, 348, 86, 100],
    propBox: [6, 294, 88, 112], propIdle: "lc-prop-sway", propTap: "lc-prop-ring", propGround: false,
    animalTapFx: { colours: ["#d4e8b4", "#8db46d", "#f6efe0"], count: 12, speed: .72 },
    propTapFx: { colours: ["#f8f7f2", "#e3ecd8", "#b9d4a2"], count: 14, speed: .65 },
    motion: time => ({
      leaves: { strips: [[10, 96], [306, 392]], from: 92, to: 520, greens: time === "night" ? ["#243d38", "#355a50", "#4d7c6a", "#78a690"] : time === "golden" ? ["#4f6b3a", "#6e8e48", "#a4b85e", "#d6cf78"] : ["#2e5e3d", "#487f52", "#75ab6b", "#a9cf8b"], every: [2.8, 5.0] },
      steam: { sources: [[50, 355], [344, 392]], pale: time === "night" ? "#d5e4ec" : "#f8f7f2", rate: 2.0 },
      ...(time === "night" ? { motes: { strips: [[14, 96], [304, 390]], from: 130, to: 470, colours: ["#e6f299", "#f8f4b4"], rate: 2.4, driftY: -8 } } : {}),
    }),
  },
  {
    id: "shrine", kanji: "楓稻寺", item: "foxmask",
    grounds: { morning: "#c2d4e4", golden: "#e2a274", night: "#1f2a40" },
    tones: { a: "#a4533e", b: "#6c3326", l: "#c87d63" },
    floor: ["#cbc6be", "#9e9890"],
    animalBox: [314, 348, 86, 100],
    propBox: [12, 236, 78, 116], propIdle: "lc-prop-sway", propTap: "lc-prop-ring", propGround: false,
    animalTapFx: { colours: ["#f6d77c", "#bf452d", "#f8f2e2"], count: 14, speed: .78, motes: true },
    propTapFx: { colours: ["#f6d77c", "#ebb229", "#f6efe0"], count: 14, speed: .82, motes: true },
    motion: time => ({
      leaves: { strips: [[10, 96], [306, 392]], from: 120, to: 520, greens: time === "night" ? ["#6e2a26", "#9a3b2c", "#b87a30", "#d4a64a"] : ["#9b2d23", "#c9412b", "#e37e2e", "#ebb229"], every: [2.2, 4.2] },
      motes: { strips: [[14, 96], [304, 390]], from: 180, to: 480, colours: time === "night" ? ["#f6d77c", "#ffeab3"] : ["#f6e18b", "#f3b07c"], rate: time === "night" ? 3.4 : 1.6, driftY: -10 },
    }),
  },
  {
    id: "kitevalley", kanji: "星之台", item: "crane",
    grounds: { morning: "#a8c7e4", golden: "#e39f7e", night: "#1d2a44" },
    tones: { a: "#a35b42", b: "#6d3a2a", l: "#c98566" },
    floor: ["#d2c0a4", "#a89578"],
    animalBox: [312, 348, 88, 100],
    propBox: [12, 336, 76, 114], propIdle: "lc-prop-bob", propTap: "lc-prop-whirl", propGround: true,
    animalTapFx: { colours: ["#f6efe0", "#bf452d", "#5d8eb8"], count: 12, speed: .85, gust: true },
    propTapFx: { colours: ["#ebb229", "#bf452d", "#33517a", "#f6efe0"], count: 15, speed: .95, gust: true },
    motion: time => ({
      wind: { from: 130, to: 490, colour: time === "night" ? "#c2d2e6" : time === "golden" ? "#fce3c8" : "#ffffff", line: time === "night" ? "#b7cde6" : "#ffffff", rate: 1.8 },
      ...(time === "night" ? { motes: { strips: [[14, 100], [300, 388]], from: 90, to: 380, colours: ["#fff6d1", "#cfe1f6"], rate: 2.2, driftY: -4 } } : {}),
    }),
  },
  {
    id: "sunflower", kanji: "花之丘", item: "minisunflower",
    grounds: { morning: "#6ea4df", golden: "#e6a468", night: "#1c2842" },
    tones: { a: "#9e7246", b: "#6c4c2c", l: "#c89b66" },
    floor: ["#dab879", "#b59153"],
    animalBox: [4, 344, 92, 104],
    propBox: [312, 362, 84, 82], propIdle: "", propTap: "lc-prop-pop", propGround: true,
    animalTapFx: { colours: ["#ebb229", "#f8dc75", "#76a85c"], count: 13, speed: .78, motes: true },
    propTapFx: { colours: ["#cfe8f6", "#8cc5e4", "#f8f7f2", "#f6d77c"], count: 16, speed: .92 },
    motion: time => ({
      motes: { strips: [[12, 100], [300, 388]], from: 120, to: 500, colours: time === "night" ? ["#e9f09c", "#f8e48e"] : ["#ffe36e", "#fff4b8", "#f4b938"], rate: time === "night" ? 3.2 : 2.8, driftY: -8 },
      leaves: { strips: [[12, 96], [306, 390]], from: 160, to: 510, greens: time === "night" ? ["#8a7a38", "#b39a44", "#c9b252", "#e0ca6e"] : ["#d99a1e", "#ebb229", "#f6cb42", "#fae078"], every: [3.2, 5.4] },
    }),
  },
  {
    id: "harbourmarket", kanji: "漁港市", item: "minilantern",
    grounds: { morning: "#2f446b", golden: "#c8785c", night: "#141d34" },
    tones: { a: "#7c5840", b: "#523828", l: "#a87e5e" },
    floor: ["#535b6e", "#3c4252"],
    animalBox: [4, 344, 92, 104],
    propBox: [312, 384, 84, 58], propIdle: "", propTap: "lc-prop-pop", propGround: true,
    animalTapFx: { colours: ["#f6d77c", "#bf452d", "#f8f2e2"], count: 14, speed: .82, motes: true },
    propTapFx: { colours: ["#f8f2e2", "#f6d77c", "#d98a4a"], count: 14, speed: .7 },
    motion: time => ({
      steam: { sources: [[346, 392], [44, 412]], pale: "#f8eee0", rate: 2.3 },
      motes: { strips: [[12, 98], [300, 390]], from: 140, to: 470, colours: ["#f8c860", "#f47a44", "#ffe8a4"], rate: time === "night" ? 3.8 : 2.6, driftY: -16 },
      shimmer: { x: 312, y: 446, w: 80, h: 90, colours: time === "night" ? ["#f8c860", "#f48a4a", "#ffeeb2"] : ["#f6d77c", "#e8b47c"], rate: 5.0 },
    }),
  },
  {
    id: "rainyeaves", kanji: "雨港屋", item: "lotusumbrella",
    grounds: { morning: "#8aa8c2", golden: "#c89d8a", night: "#212d3f" },
    tones: { a: "#785c48", b: "#4f3c2e", l: "#a38368" },
    floor: ["#8e9ca8", "#6d7b88"],
    animalBox: [314, 348, 86, 100],
    propBox: [14, 376, 82, 66], propIdle: "lc-prop-bob", propTap: "lc-prop-pop", propGround: true,
    animalTapFx: { colours: ["#cfe6f4", "#9fc4df", "#8ab886"], count: 15, speed: .86, splash: true },
    propTapFx: { colours: ["#b4b8e6", "#9fc4df", "#eef6fa"], count: 12, speed: .68, splash: true },
    motion: time => ({
      rain: { from: 98, to: 525, rippleY: 518, colour: time === "golden" ? "#f5dcc4" : time === "night" ? "#a6bed4" : "#dbeaf5", rate: 26 },
    }),
  },
  {
    id: "bookterrace", kanji: "海書店", item: "minibook",
    grounds: { morning: "#8c613e", golden: "#8e5534", night: "#332620" },
    tones: { a: "#8c5c3a", b: "#5d3b24", l: "#b88258" },
    floor: ["#cfa068", "#a87b48"],
    animalBox: [314, 348, 86, 100],
    propBox: [10, 384, 90, 58], propIdle: "lc-prop-bob", propTap: "lc-prop-pop", propGround: true,
    animalTapFx: { colours: ["#f6e18b", "#cfe1f2", "#c9855a"], count: 12, speed: .7, motes: true },
    propTapFx: { colours: ["#9fd3e8", "#cfeaf6", "#f8f7f2"], count: 14, speed: .76 },
    motion: time => ({
      motes: { strips: [[18, 102], [298, 382]], from: 130, to: 470, colours: time === "night" ? ["#f8dc82", "#ffeec0"] : ["#fff2bf", "#f5d78a"], rate: 2.5, driftY: -6 },
      shimmer: { x: 40, y: 360, w: 68, h: 64, colours: time === "night" ? ["#9eb8d6", "#d2e4f4"] : time === "golden" ? ["#f8cc82", "#fce3b0"] : ["#c8ecfa", "#ffffff"], rate: 3.2 },
    }),
  },
];

export const NEW_SEVEN = Object.fromEntries(SPECS.map(s => [s.id, buildHandcraftedPlace(s)]));
export const NEW_SEVEN_IDS = SPECS.map(s => s.id);

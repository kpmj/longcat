/* The five stops of 2026-12-07 (the designer: 「現在請你再生成5個地點 試試看一鍵生成 都不需要我的干涉 請你先把他們在遊戲裡面放在
   車站後面」): Lighthouse Cape (`lighthouse`, 燈之岬), Indigo River (`dyeriver`, 藍之川), Wool Hill (`woolhill`, 羊之原),
   Moon-Viewing Hill (`moonhill`, 月見台) and Blossom Bridge (`sakurabridge`, 櫻之橋). Made by docs/place-playbook.md
   with no direction given; what was chosen for each, and why, is its `plan` in tools/art/sets/five-more.json and
   docs/later.md. They stand after the station as candidates until the designer settles which stops the journey has.

   Each is a stop as the seven are (places/newseven.js `place`): a tall picture for every time of day with its ground
   pinned under the judge, an animal with eight frames, a thing, a charm, all generated. What is their own:

   - WHAT IS OF THE PICTURE AND ANSWERS, drawn here over it in its units, each a kind and a motion no other stop has
     (places/more-css.js): the lighthouse's beam and a bell buoy; bubbles in the dyer's vats and a fish that leaps;
     the barn's weathercock and far sheep that cross their fence; pampas plumes and a bamboo blind; a moored boat and
     the canal's water, whose petals turn into a ring (the effects layer).
   - THE THING moves as that thing does, not with a hop: the telescope tilts and sweeps, the dye pot rocks and
     settles, the hay bale rolls, the mortar takes a thump, the shamisen's strings shiver (`prop.move`).
   - THE EFFECT (`motion`, art/fx.js, ui/home-fx.js) is one no other stop has: crests on the sea, dragonflies,
     dandelion seeds, a shooting star at night, petals in rafts on the water.
   - WHERE THINGS STAND was read off each picture under a grid (tools/art/shots.mjs --bare --grid tall): on something
     the picture has (the seal on the rock ledge, the crab on a stepping stone, the ewe by the rail fence and the bale
     by the barn door, the mortar on the pavilion's veranda, the turtle on the bridge's stone footing), or on the
     ground beside the judge (the telescope, the dye pot, the rabbit, the shamisen). */
import { tint } from "./kit.js";
import { place, INK, live, f1 } from "./newseven.js";

const cls = (on, name) => (live(on) ? ` class="${name}"` : "");
const clear = `fill="${INK}" fill-opacity="0"`;
const tints = (o, time) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, tint(v, time)]));

/* ---------- the lighthouse cape ---------- */

/* The lamp of the lighthouse: from dusk its glass glows; at night its beam turns, slowly, seen from the side as a
   wedge that narrows, crosses to the other side and widens again (lc-beam). Pressed at any time the beam goes round
   once (audio: fx.tap.beacon). `at`: the lamp; `r`: its glow; `reach`: how long the beam is */
function beaconOf(b, time, on) {
  const night = time === "night", lit = time !== "morning", [x, y] = b.at;
  const glow = lit ? `<circle cx="${x}" cy="${y}" r="${b.r}" fill="#f4d566" opacity="${night ? .32 : .2}"/><circle cx="${x}" cy="${y}" r="${f1(b.r * .42)}" fill="#fff1c2" opacity=".55"/>` : "";
  const wedge = `<path d="M0 -2.5L${b.reach} ${f1(-b.reach * .17)}V${f1(b.reach * .17)}L0 2.5Z" fill="#fff3c4"/>`;
  if (!live(on)) return glow + (night ? `<g transform="translate(${x} ${y})" opacity=".26">${wedge}</g>` : "");
  return `<g data-tap="beacon"><circle cx="${x}" cy="${y}" r="${b.r + 8}" ${clear}/>${glow}<g transform="translate(${x} ${y})"><g class="lc-beam ${night ? "lc-beam-night" : "lc-beam-day"}"${night ? ' opacity=".3"' : ""}>${wedge}</g></g></g>`;
}
/* A bell buoy out on the sea: a red float with a little frame and a bell in it, rocking on the swell about its
   waterline (lc-buoy), hard when pressed (audio: fx.tap.buoy). `at`: where it meets the water; `s`: its size
   against the drawing (18 wide, 26 high) */
function buoyOf(b, time, on) {
  const c = tints({ red: "#bf452d", cream: "#f6efe0", iron: "#3b4a5c", brass: "#d9a13a", water: "#e6eff5", deep: "#8f2f20" }, time);
  const body = `<path d="M-5 -8L-2 -22H2L5 -8" fill="none" stroke="${c.iron}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3.700 -14H3.700" stroke="${c.iron}" stroke-width="1"/>`
    + `<path d="M-2.600 -11.500Q-2.600 -16 0 -16Q2.600 -16 2.600 -11.500Z" fill="${c.brass}" stroke="${c.iron}" stroke-width=".7"/><circle cx="0" cy="-10.600" r=".9" fill="${c.iron}"/>`
    + `<circle cx="0" cy="-23.700" r="2" fill="${c.red}" stroke="${c.deep}" stroke-width=".7"/>`
    + `<path d="M-9 0Q-9.500 -7 -6 -8H6Q9.500 -7 9 0Z" fill="${c.red}" stroke="${c.deep}" stroke-width=".9" stroke-linejoin="round"/><path d="M-8.600 -3.600H8.600" stroke="${c.cream}" stroke-width="1.7"/>`;
  const water = `<path d="M-14 1Q-7 -1.600 0 1Q7 3.600 14 1" fill="none" stroke="${c.water}" stroke-width="1.2" stroke-linecap="round" opacity=".85"/>`;
  const at = `transform="translate(${b.at[0]} ${b.at[1]}) scale(${b.s})"`;
  if (!live(on)) return `<g ${at}>${body}${water}</g>`;
  return `<g data-tap="buoy" ${at}><circle cx="0" cy="-11" r="19" ${clear}/><g class="lc-buoy">${body}</g>${water}</g>`;
}

/* ---------- the dyer's river ---------- */

/* The two big vats of the picture: the indigo in them works, and a bubble comes up now and then (lc-bub); pressed, a
   run of them (audio: fx.tap.vats). Only shapes over the picture. `mouths`: each vat's surface [x, y, half its width];
   `hit`: what is pressed */
function vatsOf(v, time, on) {
  if (!live(on)) return "";
  const fill = tint("#bcd3ea", time), line = tint("#2e4a78", time);
  let i = 0;
  const bubbles = v.mouths.map(([x, y, rx]) => [-.5, .05, .5].map((k, j) => `<circle class="lc-bub" style="--i:${i++}" cx="${f1(x + k * rx)}" cy="${f1(y - 1 - (j % 2))}" r="${f1(2.2 + (j % 2) * .8)}" fill="${fill}" fill-opacity=".85" stroke="${line}" stroke-width=".8"/>`).join("")).join("");
  const [hx, hy, hw, hh] = v.hit;
  return `<g data-tap="vats"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" ${clear}/>${bubbles}</g>`;
}
/* An ayu in the river by the stepping stones: now and then its fin shows on the water (lc-fin); pressed, it leaps in
   an arc and is gone again (lc-ayu; audio: fx.tap.ayu), and the water splashes where it lands (motion.puffs). A still
   shows the water alone. `at`: where it leaves the water; it comes down 28 further on */
function ayuOf(a, time, on) {
  if (!live(on)) return "";
  const c = tints({ belly: "#dfe6dc", back: "#6f8a6a", line: "#52685a", eye: "#2c3a36" }, time), [x, y] = a.at;
  const fish = `<path d="M7.500 0Q3 -3.300 -3 -1.600L-7.500 -3.400L-6 0L-7.500 3.400L-3 1.600Q3 3.300 7.500 0Z" fill="${c.belly}" stroke="${c.line}" stroke-width=".7" stroke-linejoin="round"/>`
    + `<path d="M6.200 -.700Q2 -2.900 -3.200 -1.500Q1 -1.100 6.200 -.700Z" fill="${c.back}"/><circle cx="5" cy="-.300" r=".6" fill="${c.eye}"/>`;
  return `<g data-tap="ayu"><ellipse cx="${x + 14}" cy="${y - 8}" rx="24" ry="21" ${clear}/><g transform="translate(${x} ${y})">`
    + `<path class="lc-fin" d="M0 0L3.200 -4.200L5.400 0Z" fill="${c.back}" stroke="${c.line}" stroke-width=".6" stroke-linejoin="round"/>`
    + `<g class="lc-ayu" style="transform-box:fill-box;transform-origin:50% 50%">${fish}</g></g></g>`;
}

/* ---------- the wool hill ---------- */

/* The barn's weathercock, on the spike of its roof: an iron arrow with a cock on it, trembling in the wind (lc-vane:
   seen from the side, a vane that turns shows narrower); pressed, it swings right round twice and settles (audio:
   fx.tap.vane). `at`: the spike's top; `s`: its size against the drawing (34 wide, 20 high) */
function vaneOf(v, time, on) {
  const iron = tint("#39404b", time);
  const rod = `<path d="M0 1V-9" stroke="${iron}" stroke-width="1.3" stroke-linecap="round"/>`;
  const top = `<path d="M-13 -9H12" stroke="${iron}" stroke-width="1.4" stroke-linecap="round"/><path d="M15.500 -9L10 -12.200V-5.800Z" fill="${iron}"/><path d="M-13 -9L-16.500 -12.500M-13 -9L-16.500 -5.500M-10.500 -9L-14 -12.500M-10.500 -9L-14 -5.500" stroke="${iron}" stroke-width="1.1" stroke-linecap="round"/>`
    + `<path d="M-4.500 -10Q-5 -13.400 -2.500 -14.400Q-2.800 -17.200 -.6 -17.800Q.2 -19.600 1.700 -18.700Q3.300 -18.200 2.700 -16.600L4.600 -16L2.700 -15.400Q2.700 -12.800 4.800 -12.200Q5.600 -10.800 4.400 -10Z" fill="${iron}"/><path d="M-4.300 -10.400Q-8.800 -11.200 -8.200 -16.600Q-5.600 -15 -4.500 -12.600Z" fill="${iron}"/>`;
  const at = `transform="translate(${v.at[0]} ${v.at[1]}) scale(${v.s})"`;
  if (!live(on)) return `<g ${at}>${rod}${top}</g>`;
  return `<g data-tap="vane" ${at}><rect x="-19" y="-23" width="38" height="28" ${clear}/>${rod}<g class="lc-vane">${top}</g></g>`;
}
/* The far flock: a few sheep in a row before the far fence of the picture. One grazes (lc-graze). Pressed, they hop
   over the fence one after another (lc-sheep, lc-sheep-hop; audio: fx.tap.flock), and stay behind it until pressed
   again: the page keeps which side (data-toggle lc-flock-over, as the jungle's heart keeps its colour). The fence's
   rails and posts are drawn again over them, where the picture has them, so that a sheep behind it is behind it.
   `at`: the foot of the first sheep; `gap`: from one to the next; `over`: [dx, dy], how far each goes to cross;
   `fence`: [x0, x1, the two rails' y, the posts' top and bottom]; `posts`: their x */
function flockOf(f, time, on) {
  const c = tints({ wool: "#f7f2e6", line: "#b3a58c", face: "#8a7a6a", wood: "#e6cb98", dark: "#a98a5c" }, time), [x, y] = f.at;
  const sheep = graze => `<path d="M-2.600 -1V2.400M2.200 -1V2.400" stroke="${c.face}" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="0" cy="-3.400" rx="5.200" ry="3.500" fill="${c.wool}" stroke="${c.line}" stroke-width=".7"/>`
    + `<circle cx="-3.200" cy="-5.400" r="1.900" fill="${c.wool}" stroke="${c.line}" stroke-width=".6"/><circle cx="0" cy="-6.400" r="2" fill="${c.wool}" stroke="${c.line}" stroke-width=".6"/><circle cx="3" cy="-5.600" r="1.800" fill="${c.wool}" stroke="${c.line}" stroke-width=".6"/><ellipse cx="0" cy="-3.600" rx="4.300" ry="2.500" fill="${c.wool}"/>`
    + `<g${graze && live(on) ? ' class="lc-graze"' : ""}><ellipse cx="5.400" cy="-4" rx="1.900" ry="1.600" fill="${c.face}"/><path d="M4.200 -5.200L3.300 -6.300" stroke="${c.face}" stroke-width=".9" stroke-linecap="round"/></g>`;
  const n = f.n || 3, span = (n - 1) * f.gap, [dx, dy] = f.over, [x0, x1, r0, r1, top, bottom] = f.fence;
  const rails = `M${x0} ${r0}H${x1}M${x0} ${r1}H${x1}`, posts = f.posts.map(px => `M${px} ${top}V${bottom}`).join("");
  const fence = `<path d="${rails}" stroke="${c.dark}" stroke-width="1.7" stroke-linecap="round" fill="none"/><path d="${rails}" stroke="${c.wood}" stroke-width="1" stroke-linecap="round" fill="none"/>`
    + `<path d="${posts}" stroke="${c.dark}" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="${posts}" stroke="${c.wood}" stroke-width="1.7" stroke-linecap="round" fill="none"/>`;
  const one = i => `<g transform="translate(${f1(x + i * f.gap)} ${y}) scale(${f.s || 1})">${sheep(i === 0)}</g>`;
  if (!live(on)) return Array.from({ length: n }, (_, i) => one(i)).join("") + fence;
  return `<g data-tap="flock" data-toggle="lc-flock-over"><rect x="${f1(x - 8)}" y="${f1(y + dy - 12)}" width="${f1(span + 16)}" height="${f1(-dy + 17)}" ${clear}/>`
    + Array.from({ length: n }, (_, i) => `<g class="lc-sheep" style="--i:${i};--lc-x:${dx}px;--lc-y:${dy}px"><g class="lc-sheep-hop" style="--i:${i}">${one(i)}</g></g>`).join("") + fence + `</g>`;
}

/* ---------- the moon-viewing hill ---------- */

/* Pampas plumes, drawn here over the picture's clump: each leans a little in the air (lc-plume), and pressed a wave
   runs through them, one bowing after another (audio: fx.tap.susuki). `list`: each plume's foot, its height, how far
   its top leans, and its size; `hit`: what is pressed */
function plumesOf(p, time, on) {
  const c = tints({ plume: "#f6efdc", line: "#c9ad7c", stalk: "#9aa06a" }, time);
  const one = ([x, y, len, lean, s = 1], i) => {
    const head = `<g transform="translate(${lean} ${-len}) rotate(${f1(lean * 1.6)}) scale(${s})"><path d="M0 2Q-1 -9 -8 -16Q-17 -22 -26 -19Q-18 -17 -15 -11Q-22 -13 -27 -9Q-19 -8 -15 -3Q-21 -3 -24 1Q-15 0 -9 3Q-4 4 0 2Z" fill="${c.plume}" stroke="${c.line}" stroke-width=".9" stroke-linejoin="round"/>`
      + `<path d="M-2 0Q-6 -8 -17 -13M-3 1Q-9 -3 -19 -5" fill="none" stroke="${c.line}" stroke-width=".6" stroke-linecap="round" opacity=".7"/></g>`;
    const g = `<path d="M0 0Q${f1(lean * .2)} ${f1(-len * .6)} ${lean} ${-len + 2}" fill="none" stroke="${c.stalk}" stroke-width="1.4" stroke-linecap="round"/>${head}`;
    return `<g transform="translate(${x} ${y})"><g${live(on) ? ` class="lc-plume" style="--i:${i}"` : ""}>${g}</g></g>`;
  };
  const plumes = p.list.map(one).join("");
  if (!live(on)) return plumes;
  const [hx, hy, hw, hh] = p.hit;
  return `<g data-tap="susuki"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" ${clear}/>${plumes}</g>`;
}
/* The pavilion's bamboo blind, hanging in its window: pressed, it rolls up to its top and comes down again
   (lc-blind; audio: fx.tap.sudare). `box`: where it hangs, x y w h */
function blindOf(b, time, on) {
  const c = tints({ slat: time === "night" ? "#e8cf8c" : "#dcc893", line: "#a88a52", cord: "#8c4a34", roll: "#b99a62" }, time), [x, y, w, h] = b.box;
  const lines = Array.from({ length: Math.floor(h / 3.2) }, (_, i) => `M.800 ${f1(3.2 * (i + 1))}H${f1(w - .8)}`).join("");
  const slats = `<rect x="0" y="0" width="${w}" height="${h}" fill="${c.slat}" stroke="${c.line}" stroke-width=".8"/><path d="${lines}" stroke="${c.line}" stroke-width=".5" opacity=".75"/>`
    + `<path d="M${f1(w * .25)} 0V${h}M${f1(w * .75)} 0V${h}" stroke="${c.cord}" stroke-width=".9"/><rect x="-.800" y="${f1(h - 1.6)}" width="${f1(w + 1.6)}" height="2.600" rx="1.300" fill="${c.roll}" stroke="${c.line}" stroke-width=".6"/>`;
  const roll = `<rect x="-1.200" y="-3" width="${f1(w + 2.4)}" height="4.200" rx="2.100" fill="${c.roll}" stroke="${c.line}" stroke-width=".7"/>`;
  if (!live(on)) return `<g transform="translate(${x} ${y})">${slats}${roll}</g>`;
  return `<g data-tap="sudare"><rect x="${x - 5}" y="${y - 6}" width="${w + 12}" height="${h + 12}" ${clear}/><g transform="translate(${x} ${y})"><g class="lc-blind">${slats}</g>${roll}</g></g>`;
}

/* ---------- the blossom bridge ---------- */

/* A flat-bottomed boat moored on the canal: it tugs a little at its mooring (lc-boat), and pressed it drifts out and
   comes back (audio: fx.tap.boat). `at`: the middle of its waterline; `s`: its size against the drawing (56 long) */
function boatOf(b, time, on) {
  const c = tints({ hull: "#9a6a44", dark: "#6c4a30", in: "#c59a6c", pole: "#d9c08a", cloth: "#bf452d", water: "#e8f1f2" }, time);
  const boat = `<path d="M13 -5L20 -31" stroke="${c.dark}" stroke-width="2.300" stroke-linecap="round"/><path d="M13 -5L20 -31" stroke="${c.pole}" stroke-width="1.300" stroke-linecap="round"/>`
    + `<path d="M-27 -6Q-23 3 -14 3H15Q23 3 29 -7L21 -5.500H-20Z" fill="${c.hull}" stroke="${c.dark}" stroke-width="1" stroke-linejoin="round"/><path d="M-20 -5.500H21" stroke="${c.in}" stroke-width="1.600" stroke-linecap="round"/>`
    + `<rect x="-9" y="-8.500" width="11" height="3.400" rx="1.200" fill="${c.cloth}" stroke="${c.dark}" stroke-width=".7"/>`;
  const water = `<path d="M-30 4Q-22 2 -14 4.200M2 5Q11 3 20 5.200" fill="none" stroke="${c.water}" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>`;
  const at = `transform="translate(${b.at[0]} ${b.at[1]}) scale(${b.s})"`;
  if (!live(on)) return `<g ${at}>${boat}${water}</g>`;
  return `<g data-tap="boat" ${at}><rect x="-31" y="-33" width="62" height="40" ${clear}/><g class="lc-boat">${boat}</g>${water}</g>`;
}
/* The canal's water, where the petals float: only places to press (ellipses [x, y, rx, ry]); the petals answer on the
   effects layer by turning into a ring (motion.rafts; audio: fx.tap.rafts) */
function waterOf(list, on) {
  if (!live(on)) return "";
  return `<g data-tap="rafts">${list.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${clear}/>`).join("")}</g>`;
}

const SPECS = [
  {
    id: "lighthouse", kanji: "燈之岬", item: "glassfloat", pin: [566, 440],
    grounds: { morning: "#a9c4e0", golden: "#e8b08c", night: "#1c2a44" },
    tones: { a: "#8a7a6a", b: "#5c5148", l: "#c2b29c" }, floor: ["#e9dcc4", "#c4b497"],
    up: { morning: "#91b1d7", golden: "#bd8ea2", night: "#172e57" }, down: { morning: "#f3e4d0", golden: "#fce3c5", night: "#516181" },
    /* the keeper seal on the flat rock ledge under the pine; the telescope on the terrace, looking out to sea */
    animal: { on: "tall", at: [377, 517], w: 34 },
    prop: { on: "print", at: [50, 477], w: 50, move: "scope", pivot: [.5, .48] },
    beacon: { at: [23, 224], r: 15, reach: 150 },
    buoy: { at: [326, 438], s: 1.1 },
    extra(time, on) { return beaconOf(this.beacon, time, on) + buoyOf(this.buoy, time, on); },
    /* crests on the sea, where it shows beside the judge */
    motion: time => ({ swell: { box: [286, 394, 358, 468], pale: tint("#f4f8fa", time), line: tint("#4f7396", time) } }),
  },
  {
    id: "dyeriver", kanji: "藍之川", item: "skein", pin: [562, 440],
    grounds: { morning: "#b7cfe2", golden: "#e9b78a", night: "#1e2b42" },
    tones: { a: "#8c6a4a", b: "#5e4630", l: "#c0a07a" }, floor: ["#e6d2b8", "#c2a988"],
    up: { morning: "#a0bdde", golden: "#8fa9c8", night: "#132853" }, down: { morning: "#ead7c5", golden: "#f8cfa4", night: "#43526f" },
    /* the dyer crab on the near stepping stone; the working pot on the deck before the big vats */
    animal: { on: "tall", at: [33, 541], w: 56 },
    prop: { on: "print", at: [351, 477], w: 50, move: "wobble" },
    vats: { mouths: [[364, 463, 24], [384, 481, 13]], hit: [326, 448, 74, 62] },
    ayu: { at: [30, 492] },
    extra(time, on) { return vatsOf(this.vats, time, on) + ayuOf(this.ayu, time, on); },
    /* dragonflies over the river; the water splashes where the fish comes down */
    motion: time => ({
      dragonflies: { box: [6, 424, 100, 500], n: 2, body: tint("#bf452d", time), wing: tint("#eaf4f6", time) },
      puffs: { ayu: { at: [58, 493], tall: true, delay: 620, colours: [tint("#f2f9fc", time), tint("#cfe3ea", time), tint("#a9c6d6", time)], count: 8 } },
    }),
  },
  {
    id: "woolhill", kanji: "羊之原", item: "sheepbell", pin: [560, 440],
    grounds: { morning: "#a9c8e6", golden: "#ecbf86", night: "#1d2c44" },
    tones: { a: "#9a5a44", b: "#683a2c", l: "#c58a70" }, floor: ["#b9cf8e", "#93ad6c"],
    up: { morning: "#a0c0e0", golden: "#d89899", night: "#1b305a" }, down: { morning: "#adc186", golden: "#a59e50", night: "#617b63" },
    /* the knitting ewe in front of the rail fence under the birches; the hay bale before the barn's door */
    animal: { on: "tall", at: [356, 549], w: 56 },
    prop: { on: "tall", at: [44, 552], w: 54, move: "roll", pivot: [.5, .5] },
    vane: { at: [17.5, 212], s: .82 },
    flock: { at: [322, 443.5], gap: 9.5, n: 3, over: [-3.5, -14.5], s: .8, fence: [316, 340, 424.5, 428.2, 421.8, 430.8], posts: [318, 328, 338] },
    extra(time, on) { return vaneOf(this.vane, time, on) + flockOf(this.flock, time, on); },
    /* dandelion seeds on the wind */
    motion: time => ({ fluff: { box: [0, 300, 400, 540], pale: tint("#fbf8ee", time) } }),
  },
  {
    id: "moonhill", kanji: "月見台", item: "moonpin", pin: [576, 440],
    grounds: { morning: "#b3c6e2", golden: "#e9b48e", night: "#1a2742" },
    tones: { a: "#9a744a", b: "#684c2e", l: "#c9a474" }, floor: ["#e0cdb6", "#bca689"],
    up: { morning: "#abc2e1", golden: "#b67b88", night: "#192f54" }, down: { morning: "#dcc5b3", golden: "#f0bd95", night: "#b29d8e" },
    /* the rabbit with its mallet on the deck before the pampas; the mortar on the pavilion's veranda */
    animal: { on: "print", at: [352, 476], w: 38 },
    prop: { on: "tall", at: [46, 532], w: 50, move: "thud" },
    plumes: { list: [[392, 520, 150, -26, 1.1], [384, 524, 96, -30, 1], [396, 528, 58, -34, .95], [372, 530, 40, -22, .7]], hit: [306, 350, 94, 190] },
    blind: { box: [6, 326, 27, 96] },
    extra(time, on) { return blindOf(this.blind, time, on) + plumesOf(this.plumes, time, on); },
    /* a shooting star now and then, at night only; flour off the mortar when it is thumped */
    motion: time => ({
      ...(time === "night" ? { stars: { box: [0, 110, 400, 330] } } : {}),
      puffs: { "prop-moonhill": { at: [46, 500], tall: true, colours: ["#ffffff", tint("#f6efe0", time), tint("#e9dcc4", time)], count: 9 } },
    }),
  },
  {
    id: "sakurabridge", kanji: "櫻之橋", item: "sakuramochi", pin: [563, 440],
    grounds: { morning: "#b4c8e4", golden: "#eab79a", night: "#1c2944" },
    tones: { a: "#a4533e", b: "#6c3326", l: "#c87d63" }, floor: ["#d4cfc9", "#aaa49c"],
    up: { morning: "#aac4e3", golden: "#e4b2b2", night: "#172a53" }, down: { morning: "#cbc5c5", golden: "#d1bdb4", night: "#6e7796" },
    /* the old turtle on the bridge's stone footing; the shamisen leaning by the foot of the cherry tree */
    animal: { on: "tall", at: [372, 455], w: 56 },
    prop: { on: "print", at: [48, 477], w: 30, move: "twang" },
    boat: { at: [363, 530], s: 1 },
    water: [[60, 482, 16, 26], [300, 520, 34, 14]],
    extra(time, on) { return waterOf(this.water, on) + boatOf(this.boat, time, on); },
    /* petals in rafts on the water; pressed, those near turn into a ring */
    motion: time => ({ rafts: { box: [0, 458, 400, 548], ring: [60, 484], colours: ["#f6c9d3", "#f9dbe1", "#eeb0c0"].map(c => tint(c, time)), line: tint("#c9869a", time) } }),
  },
];

export const MORE = Object.fromEntries(SPECS.map(s => [s.id, place(s)]));
export const MORE_IDS = SPECS.map(s => s.id);
/* where things are, for the tests and the boards */
export const MORE_SPECS = Object.fromEntries(SPECS.map(s => [s.id, s]));

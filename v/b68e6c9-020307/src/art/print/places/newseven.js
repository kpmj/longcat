/* The seven stops between the jungle and the station (2026-12-06): Misty Tea Terraces (`teaterrace`, 茶之丘), Thousand
   Torii Steps (`shrine`, 楓稻寺), Seaside Arch Bookshop (`bookterrace`, 海書店), Sunflower Windmill Hill (`sunflower`,
   花之丘), Hydrangea Rainy Eaves (`rainyeaves`, 雨港屋), Lantern Night Market Pier (`harbourmarket`, 漁港市) and Cloud
   Suspension Bridge (`kitevalley`, 星之台). Each has a tall picture for every time of day, an animal with eight
   frames, a thing, and a charm for the judge's head, all generated (docs/later.md).

   Made again the same day after the designer's look at them: 「我覺得小動物和物件的animation有點太複雜 請依照溫泉叢林和火車物件的
   動畫和vfx當作參考然後重新製作」 and 「Judge不用一直坐在板凳上面 請把物件和動物放置在合理的位置」. So, as the jungle and the hot
   spring do it:

   - NO BENCH. The judge sits on the place's own ground: the grass, the shrine's stone step, the bookshop's floor, the
     path, the stone under the eaves, the street, the bridge's deck. For that the picture's ground line is pinned under
     the judge (`pin`: [y in the tall picture, y in the print]): in the print the picture is drawn that much higher,
     and Home moves it the same way on every phone (ui/home-art.js, `tall.pin`).
   - WHERE THINGS STAND. On something the picture has: the tanuki on the tea house's stone steps, the ema hanging from
     the torii's beam, the flying squirrel on the bridge's post with the pinwheel tied to the other (`on: "tall"`, the
     tall picture's units, so they keep to their landmark); or on the ground beside the judge, in the two strips Home
     leaves free (`on: "print"`, the print's units, so they keep beside the judge): the kettle, the fox on the step,
     the hedgehog and the watering can on the path, the frog and the snail on the wet stone, the shiba before its
     stall. What needs something under it gets it drawn here: the owl and the ship in a bottle on piles of books, the
     takoyaki on a crate.
   - HOW THEY MOVE, the jungle's red bird for every animal: its frames blink and do one small thing now and then
     (art/frames.js), and pressed it hops through its happy frames while two notes rise. A thing stands still and
     hops when pressed (the hot spring's bucket); what hangs sways and swings when pressed (the station's chime); the
     pinwheel turns, faster when pressed; a lamp flickers from dusk and flares when pressed (the hot spring's
     lantern). Over the bookshop's sea a seagull glides to and fro, drawn here, and cries when pressed.
   - THE EFFECTS LAYER (`motion`, ui/home-fx.js), one calm thing a place, from what the jungle and the hot spring
     have: bamboo leaves and the kettle's steam, maple and ginkgo leaves, sunflower petals, the stall's steam, and
     rain beyond the eaves. The bookshop and the bridge have none. */
import { makePlace, floorBand, KEY, tint, pen } from "./kit.js";
import { PICTURES, picture, inLight, cutAt } from "../../pictures.js";
import { framesImage } from "../../frames.js";
import { thingLight, rectPoly, contactShadow, lightOf } from "../light.js";

export const INK = KEY;
const CREAM = "#f6efe0";
const TALL = [400, 711];
export const live = on => on("x") !== "";
export const f1 = v => (+v).toFixed(1);
const backOf = (pics, time) => (time === "golden" ? pics["back-golden"] : time === "night" ? pics["back-night"] : pics.back) || pics.back;

/* the box a thing is drawn in: `at` is the middle of its foot, or of its top when it hangs; `w` its width */
const boxOf = (t, pic) => { const h = t.w * pic.h / pic.w; return [t.at[0] - t.w / 2, t.hang ? t.at[1] : t.at[1] - h, t.w, h]; };

/* two notes that rise over an animal when it is pressed (the jungle's birds) */
const notes = (cx, top) => [[-7, 0, 0], [8, 7, .16]].map(([dx, dy, d]) => `<g transform="translate(${f1(cx + dx)} ${f1(top + dy)})"><g class="lc-note" style="--lc-x:${dx < 0 ? -6 : 6}px;animation-delay:${d}s"><ellipse cx="-2.6" cy="0" rx="3.2" ry="2.5" fill="${INK}"/><path d="M.4 0V-11Q4.5 -10 6 -5.5" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/></g></g>`).join("");

/* ---------- what is drawn here for a thing to stand on ---------- */
const BOOKS = ["#33517a", "#bf452d", "#d9a13a", "#5d8a63", "#8c5c3a"];
/* a pile of `n` books lying flat, its foot at x base, each 10 high; the top one's top is at base - 10 n */
function books(id, time, x, base, w, n, first = 0) {
  const q = pen(INK), shapes = [];
  let out = "";
  for (let i = 0; i < n; i++) {
    const bw = w - (i % 2) * 7 - i * 2, bx = x - bw / 2 + (i % 2 ? 3 : -2), by = base - (i + 1) * 10, back = i % 2 ? bx : bx + bw - 6.5;
    out += q.r(bx, by, bw, 10, tint(BOOKS[(i + first) % BOOKS.length], time), 1.4, 1.6)
      + `<rect x="${f1(back)}" y="${f1(by + 2.2)}" width="6.5" height="5.6" fill="${tint(CREAM, time)}" stroke="${INK}" stroke-width=".8"/>`
      + q.l(`M${f1(i % 2 ? bx + bw - 6 : bx + 6)} ${f1(by + 1.8)}v6.4`, .8, .5);
    shapes.push({ poly: rectPoly(bx, by, bw, 10, 1.6) });
  }
  return contactShadow(lightOf(id, time), x, base - 1, w * .56, 3.4) + out + thingLight(id, time, shapes, .4);
}
/* a wooden crate, its foot at x base */
function crate(id, time, x, base, w, h) {
  const q = pen(INK), x0 = x - w / 2, y0 = base - h, wood = tint("#b98a56", time), dk = tint("#8f6740", time);
  return contactShadow(lightOf(id, time), x, base - 1, w * .6, 3.6)
    + q.r(x0, y0, w, h, wood, 1.5, 1.5) + q.r(x0, y0, 6, h, dk, 1.2, 1) + q.r(x0 + w - 6, y0, 6, h, dk, 1.2, 1)
    + q.l(`M${f1(x0 + 6)} ${f1(y0 + h / 3)}H${f1(x0 + w - 6)}M${f1(x0 + 6)} ${f1(y0 + h * 2 / 3)}H${f1(x0 + w - 6)}`, 1, .55)
    + thingLight(id, time, [{ poly: rectPoly(x0, y0, w, h, 1.5) }], .4);
}
const STANDS = { books, crate };
/* how high a stand is */
const standTop = s => (s.kind === "books" ? s.n * 10 : s.h);

/* ---------- what the judge sits on, where the ground alone is too bare (the print's units) ---------- */
const SEATS = {
  /* the tea terraces: a red felt cloth spread on the grass, as at an open-air tea */
  felt: (id, c, q, time) => q.p("M86 451H314L328 485H72Z", tint("#b8402c", time), 1.6) + q.l("M77 479H323", 1, .35)
    + thingLight(id, time, [{ poly: [[86, 451], [314, 451], [328, 485], [72, 485]] }], .5),
};

/* ---------- one thing in its moving and pressable groups ---------- */
function animalOf(cfg, pics, time, on) {
  const a = cfg.animal, pic = inLight(pics.animal, time), strip = pics["animal-frames"] ? inLight(pics["animal-frames"], time) : null;
  const [x, y, w, h] = boxOf(a, pics.animal), cx = x + w / 2, foot = y + h, anim = live(on);
  /* its frames inside the group that hops (art/frames.js: lc-hop-fr), as the jungle's red bird has them */
  const art = anim && strip ? framesImage(pic, strip, `${cfg.id}-animal`, x, y, w, h, "xMidYMax meet") : picture(pic, x, y, w, h, "xMidYMax meet");
  const m = `<rect x="${f1(x - 5)}" y="${f1(y - 5)}" width="${f1(w + 10)}" height="${f1(h + 10)}" fill="${INK}" fill-opacity="0"/>`
    + contactShadow(lightOf(cfg.id, time), cx, foot - 1.5, w * .36, 3.6)
    + `<g${on("lc-hop-fr")}>${art}</g>` + (anim ? notes(cx, y) : "");
  return anim ? `<g data-tap="animal-${cfg.id}">${m}</g>` : m;
}
/* the pinwheel: its stick stays tied to the post while the four sails turn round the pin (`hub` and `stick` are
   measured on the picture, as parts of its width and height) */
const PIN = { hub: [.5, .33], stick: [.455, .545, .56] };
function propOf(cfg, pics, time, on) {
  const p = cfg.prop, pic = inLight(pics.prop, time), anim = live(on), cls = name => (anim ? ` class="${name}"` : "");
  const [x, y, w, h] = boxOf(p, pics.prop), cx = x + w / 2, foot = y + h;
  const art = picture(pic, x, y, w, h, p.hang ? "xMidYMin meet" : "xMidYMax meet");
  const hit = `<rect x="${f1(x - 6)}" y="${f1(y - 6)}" width="${f1(w + 12)}" height="${f1(h + 12)}" fill="${INK}" fill-opacity="0"/>`;
  let m;
  if (p.move === "sway") m = `<g${cls("lc-sway")}>${art}</g>`; // hangs: sways, and swings when pressed
  else if (p.move === "spin") {
    const hx = x + w * PIN.hub[0], hy = y + h * PIN.hub[1], sl = x + w * PIN.stick[0], sr = x + w * PIN.stick[1], sy = y + h * PIN.stick[2];
    const ids = [`lc-pw-s-${cfg.id}-${time}`, `lc-pw-b-${cfg.id}-${time}`];
    m = `<defs><clipPath id="${ids[0]}"><rect x="${f1(sl - 1.5)}" y="${f1(sy)}" width="${f1(sr - sl + 3)}" height="${f1(y + h - sy + 2)}"/></clipPath>`
      + `<clipPath id="${ids[1]}"><path d="M${f1(x - 2)} ${f1(y - 2)}H${f1(x + w + 2)}V${f1(y + h + 2)}H${f1(sr)}V${f1(sy)}H${f1(sl)}V${f1(y + h + 2)}H${f1(x - 2)}Z"/></clipPath></defs>`
      + `<g clip-path="url(#${ids[0]})">${art}</g>`
      + `<g transform="translate(${f1(hx)} ${f1(hy)})"><g${cls("lc-pin-go")}><g${cls("lc-pin")}><g transform="translate(${f1(-hx)} ${f1(-hy)})" clip-path="url(#${ids[1]})">${art}</g></g></g></g>`;
  } else if (p.move) {
    /* a motion of its own (the stops of 2026-12-07: nothing repeated, docs/place-playbook.md): the class `lc-<move>`
       in art/css.js, turning about `pivot` (parts of its box; its foot's middle unless given) */
    const [px, py] = p.pivot || [.5, 1];
    m = contactShadow(lightOf(cfg.id, time), cx, foot - 1.5, w * .38, 3.4) + `<g${cls(`lc-${p.move}`)}${anim ? ` style="transform-box:fill-box;transform-origin:${f1(px * 100)}% ${f1(py * 100)}%"` : ""}>${art}</g>`;
  } else m = (p.hang ? "" : contactShadow(lightOf(cfg.id, time), cx, foot - 1.5, w * .38, 3.4)) + `<g${cls("lc-hop")}>${art}</g>`; // stands: hops when pressed
  return anim ? `<g data-tap="prop-${cfg.id}">${hit}${m}</g>` : m;
}
/* a lamp of the picture: its light flickers from dusk (`always`: at every time) and flares when pressed; in the
   morning it is out, and pressed it lights up a moment (the hot spring's lantern) */
function lampOf(l, time, on) {
  if (!live(on)) return "";
  const lit = l.always || time !== "morning", o = time === "night" ? .3 : .2;
  /* one lamp (`at`, `r`), or several that answer as one (`spots`: [x, y, r] each; the shrine's two stone lanterns) */
  const spots = l.spots || [[l.at[0], l.at[1], l.r]];
  const glow = spots.map(([x, y, r]) => (lit ? `<g class="lc-flicker"><circle cx="${x}" cy="${y}" r="${r}" fill="#f4d566" opacity="${o}"/></g>` : `<g class="lc-lampflash" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="#f4d566" opacity=".3"/></g>`)).join("");
  const hit = spots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${INK}" fill-opacity="0"/>`).join("");
  /* its own kind, so its own sound (audio: fx.tap.lamp-book, fx.tap.lamp-market, fx.tap.lamp-shrine); CSS knows every lamp by `lamp` or `lamp-…` */
  return `<g data-tap="${l.tap}">${hit}${glow}</g>`;
}

/* The seagull over the sea, seen through the bookshop's arch (the designer, 2026-12-06: "For the sea bookshop can you render
   clickable seagull flies in the sky. When user clicks it it makes sound"). Drawn here, in the tall picture's units,
   in the sky above the judge's head: it glides across the arch and back, turning at each side, rising and sinking a
   little, its wings beating slowly (two drawings shown in turn); pressed, it cries (audio: fx.tap.seagull), beats
   its wings fast and hops. A still shows it gliding. `at`: the middle of its flight; `span`: how far to each side; `size`: how big against the drawing below (26 wide) */
const GULL = { body: "#fbf8f0", wing: "#c5ced8", tip: "#414b5a", beak: "#e3a222", line: "#59636f" };
function gullOf(g, time, on) {
  const anim = live(on), cls = name => (anim ? ` class="${name}"` : ""), c = Object.fromEntries(Object.entries(GULL).map(([k, v]) => [k, tint(v, time)]));
  const st = `stroke="${c.line}" stroke-width=".9" stroke-linejoin="round"`;
  const wings = (d, tips) => `<path d="${d}" fill="${c.wing}" ${st}/><path d="${tips}" fill="${c.tip}"/>`;
  /* wings up, and wings down (each: the far wing, then the near one) */
  const up = wings("M-1 0Q-5 -9 -12 -9.500Q-8 -5 -4 1.500ZM1.500 0Q4 -8 10 -11Q7.500 -5 4.500 1.500Z", "M-12 -9.500Q-10 -9 -8.600 -6.800L-10.200 -7.200ZM10 -11Q8.800 -9.600 8.200 -7.600L9.400 -8.400Z");
  const down = wings("M-1 0Q-7 -1 -12.500 4Q-7 3.500 -3.500 2.500ZM1.500 0Q7 -1.500 11.500 3.500Q7 3.500 4 2.500Z", "M-12.500 4Q-10.500 3 -9 2.900L-10 3.800ZM11.500 3.500Q9.800 2.700 8.400 2.700L9.400 3.400Z");
  const body = `<path d="M-6 1L-10.500 .200L-9.500 2.600Z" fill="${c.wing}" ${st}/><ellipse cx="0" cy="1.300" rx="6.200" ry="3" fill="${c.body}" ${st}/><circle cx="5.400" cy="-.800" r="2.700" fill="${c.body}" ${st}/>`
    + `<path d="M7.700 -1.200L11 -.300L7.700 .500Z" fill="${c.beak}" ${st}/><circle cx="6.200" cy="-1.300" r=".550" fill="${c.tip}"/>`;
  const bird = `<g${cls("lc-hop")}>${body}${anim ? `<g class="lc-gull-up">${up}</g><g class="lc-gull-down">${down}</g>` : down}</g>`;
  const m = anim ? `<g data-tap="seagull"><circle r="19" fill="${INK}" fill-opacity="0"/>${bird}</g>` : bird;
  return `<g transform="translate(${g.at[0]} ${g.at[1]}) scale(${g.size})"><g${cls("lc-gull-fly")} style="--lc-x:${f1(g.span / g.size)}px"><g${cls("lc-gull-bob")}>${m}</g></g></g>`;
}

/* The windmill of the sunflower hill (the designer, 2026-12-06: "For sunflower hill, please make the windmill move and
   clickable"). Its four sails were painted into the three backgrounds, standing still; they were taken off the
   pictures (tools/art/sunflower_unsail.py) and are drawn here instead, in the tall picture's units, turning round
   the hub: slowly all the time (lc-mill), and half a turn more in a gust when the mill is pressed (lc-mill-go;
   audio: fx.tap.windmill). The mill's cap and tower in the picture are part of what is pressed. A still shows the
   sails where the picture had them. `at`: the hub; `r`: a sail's length; `turn`: where the sails stand in a still */
const MILL = { wood: "#b5713a", dark: "#7c4c28", spar: "#c88d52", hub: "#bd7436", cloth: "#fff6e4" };
function millOf(m, time, on) {
  const anim = live(on), cls = name => (anim ? ` class="${name}"` : ""), c = Object.fromEntries(Object.entries(MILL).map(([k, v]) => [k, tint(v, time)]));
  const R = m.r, near = R * .24, w0 = R * .15, w1 = R * .19, half = y => w0 + (w1 - w0) * (-near - y) / (R - near);
  /* one sail, pointing up from the hub at 0 0: a lattice of two by four, wider at its far end, on a spar */
  const frame = `M${f1(-w0)} ${f1(-near)}L${f1(-w1)} ${f1(-R)}H${f1(w1)}L${f1(w0)} ${f1(-near)}Z`;
  const bars = [1, 2, 3].map(i => { const y = -near - (R - near) * i / 4; return `M${f1(-half(y))} ${f1(y)}H${f1(half(y))}`; }).join("");
  const two = (d, wide, fill) => `<path d="${d}" fill="none" stroke="${c.dark}" stroke-width="${f1(wide + 1.5)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${f1(wide)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const sail = `<path d="${frame}" fill="${c.cloth}" fill-opacity="${time === "night" ? .12 : .2}"/>` + two(frame, 3.3, c.wood) + two(bars, 2.6, c.wood) + two(`M0 0V${f1(-R)}`, 3.6, c.spar);
  const sails = `<g transform="rotate(${m.turn})">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${sail}</g>`).join("")}</g>`;
  const hub = `<circle r="${f1(R * .095)}" fill="${c.hub}" stroke="${c.dark}" stroke-width="1.4"/><circle r="${f1(R * .03)}" fill="${c.dark}" opacity=".55"/>`;
  const at = `transform="translate(${m.at[0]} ${m.at[1]})"`;
  if (!anim) return `<g ${at}>${sails}${hub}</g>`;
  /* what is pressed: the sails themselves, a round about the hub, and the mill's cap and tower in the picture */
  return `<g data-tap="windmill"><path d="${m.body}" fill="${INK}" fill-opacity="0"/><g ${at}><circle r="${f1(R * .3)}" fill="${INK}" fill-opacity="0"/><g class="lc-mill-go"><g class="lc-mill">${sails}</g></g>${hub}</g></g>`;
}

/* ---------- what the designer circled on the pictures (2026-12-06: "Can you create clickable events for the things I
   circle?"), and the shrine's stone lanterns, which the designer asked me to find ("I think we also need something clickable
   at the background for stop 4 please help me find it") ---------- */

/* A thing cut out of the background (tools/art/cut_out.py: the teru teru bozu, the kites, the carp streamer): its
   picture of the time where it was painted, moving about `pivot` (parts of its box): `sway` swings from its string
   (the station's chime), `kite` bobs and tilts on the wind and dances when pressed, `koi` ripples and swims when
   pressed. Its hit area is its box, a little larger, and stays still. A still shows it where it was painted */
function cutOf(c, pics, time, on) {
  const pic = cutAt(pics[c.pic], time), [x, y, w, h] = pic.box, art = picture(pic, x, y, w, h, "none");
  if (!live(on)) return art;
  const [px, py] = c.pivot || [.5, 0];
  const style = `transform-box:fill-box;transform-origin:${f1(px * 100)}% ${f1(py * 100)}%${c.delay ? `;animation-delay:${c.delay}s` : ""}`;
  return `<g data-tap="${c.tap}"><rect x="${f1(x - 4)}" y="${f1(y - 4)}" width="${f1(w + 8)}" height="${f1(h + 8)}" fill="${INK}" fill-opacity="0"/><g class="lc-${c.move}" style="${style}">${art}</g></g>`;
}

/* The tea terraces' bamboo spout (kakei) over its stone basin: rings spread on the water now and then; pressed, the
   water gushes, the rings come quick, and drops splash up off the basin (motion.puffs). `mouth` where the water
   leaves the bamboo, `lands` where it meets the water, `pool` the water's middle and its two radii */
function kakeiOf(k, time, on) {
  if (!live(on)) return "";
  const water = tint("#f2f9fc", time), [mx, my] = k.mouth, [lx, ly] = k.lands, [px, py, rx, ry] = k.pool;
  const ring = d => `<ellipse class="lc-ripple" style="animation-delay:${d}s" cx="${lx}" cy="${f1(ly + 1)}" rx="${f1(rx * .34)}" ry="${f1(ry * .34)}" fill="none" stroke="${water}" stroke-width="1.1"/>`;
  return `<g data-tap="kakei"><rect x="${f1(px - rx - 4)}" y="${f1(my - 10)}" width="${f1(rx * 2 + 8)}" height="${f1(py + ry - my + 14)}" fill="${INK}" fill-opacity="0"/>`
    + `<g class="lc-gush"><path d="M${mx} ${my}Q${f1(mx + (lx - mx) * .9)} ${f1(my + 3)} ${lx} ${ly}" fill="none" stroke="${water}" stroke-width="3.4" stroke-linecap="round"/></g>`
    + ring(0) + ring(-1.8) + `</g>`;
}

/* The rainy eaves' rain chain (kusari-doi) down to the stone basin: now and then a drop runs down it from cup to cup;
   pressed, drops run down it at once, twice, and splash in the basin (motion.puffs). `x` the chain, `cups` each cup's
   lip, `basin` the water */
function kusariOf(k, time, on) {
  if (!live(on)) return "";
  const water = tint("#eef5fb", time), line = tint("#8fb0cc", time);
  const stops = [...k.cups, k.basin[1]];
  const drops = k.cups.map((y, i) => `<g transform="translate(${k.x} ${f1(y + 4)})"><ellipse class="lc-drip" style="--lc-y:${f1(stops[i + 1] - y - 6)}px;animation-delay:${+(i * .15).toFixed(2)}s" rx="2.2" ry="3.2" fill="${water}" stroke="${line}" stroke-width=".7"/></g>`).join("");
  return `<g data-tap="kusari"><rect x="${k.x - 18}" y="${k.cups[0] - 14}" width="36" height="${f1(k.basin[1] - k.cups[0] + 22)}" fill="${INK}" fill-opacity="0"/>${drops}</g>`;
}

/* Lamps painted on the picture that are lit at night (the bridge's two post-top lamps; the designer, 2026-12-06: "This scene
   looks a bit too dark on the animals can you light them up a bit or add more lights in the scene"): a glow round
   each, flickering a little in the game, and the warm light they throw on the deck below. Only at night, in a still
   too; nothing to press. The animals and the judge take the place's own night light (print/light.js PLACE_LIGHT) */
function glowOf(g, time, on) {
  if (time !== "night") return "";
  const warm = "#f4d566", flick = live(on) ? ' class="lc-flicker"' : "";
  return g.lamps.map(([x, y], i) => `<g${flick}${i ? ' style="animation-delay:-1.4s"' : ""}><circle cx="${x}" cy="${y}" r="38" fill="${warm}" opacity=".1"/><circle cx="${x}" cy="${y}" r="17" fill="${warm}" opacity=".24"/><circle cx="${x}" cy="${y}" r="7" fill="#fff1c2" opacity=".5"/></g>`).join("")
    + g.pools.map(([x, y, rx]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${f1(rx * .2)}" fill="${warm}" opacity=".1"/>`).join("");
}

/* Things of the picture that are pressed where they stand, and answer on the effects layer (the designer, 2026-12-06: "Stop 4
   and stop 8 don't have too many clickable background. Can you find one for each location?"): the shrine's maple and
   its ginkgo, which let leaves fall when shaken (motion.shake), and the market stall's bamboo steamers, which let
   off a cloud of steam (motion.puffs). Each is only a place to press, an ellipse [x, y, rx, ry] or several */
function spotsOf(list, on) {
  if (!live(on)) return "";
  return list.map(sp => `<g data-tap="${sp.tap}">${sp.at.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK}" fill-opacity="0"/>`).join("")}</g>`).join("");
}

export function place(cfg) {
  const pics = PICTURES[cfg.id], [G, P] = cfg.pin;
  const THINGS = [["animal", animalOf], ["prop", propOf]];
  /* what stands on the picture, in its units, and what stands beside the judge, in the print's */
  const onTall = (time, on) => THINGS.filter(([k]) => cfg[k].on === "tall").map(([, draw]) => draw(cfg, pics, time, on)).join("") + (cfg.lamp ? lampOf(cfg.lamp, time, on) : "") + (cfg.gull ? gullOf(cfg.gull, time, on) : "") + (cfg.mill ? millOf(cfg.mill, time, on) : "")
    + (cfg.cuts || []).map(c => cutOf(c, pics, time, on)).join("") + (cfg.kakei ? kakeiOf(cfg.kakei, time, on) : "") + (cfg.kusari ? kusariOf(cfg.kusari, time, on) : "")
    /* what a stop draws of its own over the picture, in its units (places/more.js) */
    + (cfg.extra ? cfg.extra(time, on) : "");
  const onPrint = (time, on) => THINGS.filter(([k]) => cfg[k].on !== "tall").map(([k, draw]) => {
    const t = cfg[k], s = t.stand;
    return (s ? STANDS[s.kind](cfg.id, time, t.at[0], t.at[1] + standTop(s), s.w, s.kind === "books" ? s.n : s.h, s.first) : "") + draw(cfg, pics, time, on);
  }).join("");
  const scenery = (time, on) => picture(backOf(pics, time), 0, 0, TALL[0], TALL[1], "xMidYMin slice") + (cfg.glow ? glowOf(cfg.glow, time, on) : "")
    /* (under everything else of the picture: where a tree's place to press meets the ema, the ema is pressed) */
    + (cfg.spots ? spotsOf(cfg.spots, on) : "") + onTall(time, on);
  return makePlace({
    name: cfg.kanji,
    grounds: cfg.grounds,
    /* the round window and the stamp show the picture where its landmarks are, now that it is drawn higher */
    crop: `0 ${Math.max(0, 200 + P - G)} 400 400`,
    stampCrop: `0 ${Math.max(0, 180 + P - G)} 400 470`,
    bandY: 480,
    tones: cfg.tones,
    floor: cfg.floor,
    ownColours: true,
    up: cfg.up,
    down: time => ({ fill: cfg.down[time] }),
    judge: { item: cfg.item },
    /* the print: the picture drawn so its ground line is under the judge */
    view: (V, q, time, on) => `<g transform="translate(0 ${P - G})">${scenery(time, on)}</g>`,
    things: (V, q, time, on) => onPrint(time, on),
    /* Home: the picture whole, pinned the same way (ui/home-art.js) */
    tall: (V, q, time, on) => ({ box: `0 0 ${TALL[0]} ${TALL[1]}`, pin: [G, P], inner: scenery(time, on) }),
    motion: cfg.motion ? time => ({ tall: TALL, ...cfg.motion(time) }) : null,
    seat: (c, q, time) => (cfg.seat ? SEATS[cfg.seat](cfg.id, c, pen(INK), time) : ""),
    /* a floor for the portrait print only; on the picture the judge sits on the picture's own ground */
    bandOnView: false,
    band: (c, y0, q) => floorBand(y0, c.fill, c.k, q.l(Array.from({ length: 9 }, (_, i) => `M${i * 48 + 12} ${y0}V500`).join(""), 1, .4)),
  });
}

export const steamOf = time => (time === "night" ? "#c3d1df" : time === "golden" ? "#fbefdc" : "#f8f7f2");
/* leaves coming down a strip (the tall picture's units): [underside, .., the two top sides] in the light of the time */
const leaves = (time, strips, from, to, colours, every) => ({ strips, from, to, greens: colours.map(c => tint(c, time)), every });

const SPECS = [
  {
    id: "teaterrace", kanji: "茶之丘", item: "dango", pin: [566, 440], seat: "felt",
    grounds: { morning: "#cde0d2", golden: "#e6b482", night: "#253440" },
    tones: { a: "#8e7350", b: "#5d4a34", l: "#c6a87c" }, floor: ["#b8bca6", "#8c927d"],
    up: { morning: "#b0d0ca", golden: "#d0aaa0", night: "#1d3756" }, down: { morning: "#688362", golden: "#70754a", night: "#28415f" },
    /* the tanuki with its tea on the stone steps up to the tea house; the kettle on its tripod on the grass */
    animal: { on: "tall", at: [369, 533], w: 60 },
    prop: { on: "print", at: [48, 478], w: 54 },
    /* the bamboo spout over the stone basin behind the kettle (the designer circled it) */
    kakei: { mouth: [42.5, 475], lands: [47.5, 503], pool: [47, 505, 27, 6] },
    /* bamboo leaves from the two stands of bamboo, now and then; a little steam off the kettle, more when it is pressed */
    motion: time => ({
      leaves: leaves(time, [[8, 92], [312, 392]], 150, 552, ["#2f5a45", "#4b7d5c", "#79a574", "#b1cb98"], [4.5, 7.5]),
      steam: { sources: [[45, 438]], pale: steamOf(time), rate: .55, size: .55 },
      puffs: { "prop-teaterrace": { at: [45, 436], colours: [steamOf(time), "#ffffff"], count: 7 },
        kakei: { at: [47.5, 503], tall: true, colours: [tint("#f2f9fc", time), tint("#cfe3ea", time), tint("#a9c6d6", time)], count: 9 } },
    }),
  },
  {
    id: "shrine", kanji: "楓稻寺", item: "foxmask", pin: [605, 455],
    grounds: { morning: "#c2d4e4", golden: "#e2a274", night: "#1f2a40" },
    tones: { a: "#a4533e", b: "#6c3326", l: "#c87d63" }, floor: ["#cbc6be", "#9e9890"],
    up: { morning: "#a5bedd", golden: "#af8392", night: "#192851" }, down: { morning: "#888d9e", golden: "#8f6669", night: "#474d65" },
    /* the fox on the stone step before the lantern; the ema hanging from the left torii's beam */
    animal: { on: "print", at: [351, 474], w: 54 },
    prop: { on: "tall", at: [69, 295], w: 46, hang: true, move: "sway" },
    /* the two stone lanterns either side of the path (the designer: "please help me find it"): pressed, both light up */
    lamp: { tap: "lamp-shrine", spots: [[30, 500, 15], [374, 520, 15]] },
    /* the maple over the left torii and the ginkgo over the right one: pressed, each is shaken and lets its leaves fall */
    spots: [
      { tap: "maple", at: [[32, 165, 36, 52], [92, 300, 34, 24]] },
      { tap: "ginkgo", at: [[352, 262, 46, 66], [284, 380, 20, 40]] },
    ],
    /* maple leaves down the left, where the maple is; ginkgo down the right */
    motion: time => ({
      leaves: [
        leaves(time, [[8, 96]], 200, 590, ["#7e2318", "#9c2c1c", "#bf3724", "#dc542e"], [5, 8.5]),
        leaves(time, [[304, 392]], 240, 590, ["#a8771a", "#c58f1e", "#e3a222", "#f5c742"], [5.5, 9]),
      ],
      shake: { maple: { set: 0, count: 7 }, ginkgo: { set: 1, count: 7 } },
    }),
  },
  {
    /* no cushion under the judge's feet (the designer, 2026-12-06, circling it: 「可以把腳下面那個拿掉」): it stands on the floor */
    id: "bookterrace", kanji: "海書店", item: "minibook", pin: [560, 440],
    grounds: { morning: "#8c613e", golden: "#8e5534", night: "#332620" },
    tones: { a: "#8c5c3a", b: "#5d3b24", l: "#b88258" }, floor: ["#cfa068", "#a87b48"],
    up: { morning: "#955e41", golden: "#954d2d", night: "#72402c" }, down: { morning: "#d18a57", golden: "#c97036", night: "#b56c3b" },
    /* the owl reading on two books, the ship in a bottle on a pile of four, both on the floor beside the judge; the
       brass lamp over the shelves is a thing to press */
    animal: { on: "print", at: [351, 456], w: 58, stand: { kind: "books", w: 52, n: 2, first: 1 } },
    prop: { on: "print", at: [49, 446], w: 56, stand: { kind: "books", w: 50, n: 3 } },
    lamp: { tap: "lamp-book", at: [370, 300], r: 25 },
    /* a seagull over the sea, in the arch's sky above the judge's head */
    gull: { at: [214, 176], span: 30, size: 1.4 },
  },
  {
    id: "sunflower", kanji: "花之丘", item: "minisunflower", pin: [566, 440],
    grounds: { morning: "#6ea4df", golden: "#e6a468", night: "#1c2842" },
    tones: { a: "#9e7246", b: "#6c4c2c", l: "#c89b66" }, floor: ["#dab879", "#b59153"],
    up: { morning: "#3070d2", golden: "#51689e", night: "#172e58" }, down: { morning: "#eaad52", golden: "#ea9e4b", night: "#a67950" },
    /* the hedgehog with its seed on the path at the foot of the sunflowers; the watering can across the path */
    animal: { on: "print", at: [351, 475], w: 58 },
    prop: { on: "print", at: [50, 476], w: 60 },
    /* the windmill on the left: its sails turn, and it is a thing to press */
    mill: { at: [39.6, 237], r: 100, turn: 41, body: "M0 222H7L20 228L60 300V318L54 446H0Z" },
    /* sunflower petals on the wind, now and then; drops off the can's rose when it is pressed */
    motion: time => ({
      leaves: leaves(time, [[10, 96], [304, 390]], 170, 552, ["#b9791c", "#c88a22", "#f2c53d", "#f6d665"], [5, 8.5]),
      puffs: { "prop-sunflower": { at: [25, 444], colours: ["#eef6fa", "#cfe3ea", "#a9c6d6"], count: 10 } },
    }),
  },
  {
    id: "rainyeaves", kanji: "雨港屋", item: "lotusumbrella", pin: [551, 440],
    grounds: { morning: "#8aa8c2", golden: "#c89d8a", night: "#212d3f" },
    tones: { a: "#785c48", b: "#4f3c2e", l: "#a38368" }, floor: ["#8e9ca8", "#6d7b88"],
    up: { morning: "#8b8b99", golden: "#8e717d", night: "#344165" }, down: { morning: "#798fb2", golden: "#717190", night: "#364870" },
    /* the frog under its leaf and the snail, on the wet stone under the eaves, either side of the judge */
    animal: { on: "print", at: [351, 475], w: 58 },
    prop: { on: "print", at: [49, 477], w: 56 },
    /* what the designer circled: the rain chain down the left post and the teru teru bozu under the eaves */
    kusari: { x: 41, cups: [166, 214, 264, 312, 362, 410], basin: [45, 484] },
    cuts: [{ pic: "teru", tap: "teru", move: "sway", pivot: [.5, 0] }],
    /* rain beyond the eaves, from under the roof down to the hydrangeas (the tall picture's units); pressed, the chain
       splashes in its basin */
    motion: time => ({
      rain: { box: [24, 98, 400, 522], colour: time === "night" ? "#b9c8e2" : time === "golden" ? "#f6e6da" : "#eef3f8" },
      puffs: { kusari: { at: [45, 484], tall: true, colours: [tint("#eef5fb", time), tint("#cfe0ee", time), tint("#9fbbd4", time)], count: 9 } },
    }),
  },
  {
    id: "harbourmarket", kanji: "漁港市", item: "minilantern", pin: [560, 446],
    grounds: { morning: "#2f446b", golden: "#c8785c", night: "#141d34" },
    tones: { a: "#7c5840", b: "#523828", l: "#a87e5e" }, floor: ["#535b6e", "#3c4252"],
    up: { morning: "#1c3261", golden: "#514b86", night: "#02143a" }, down: { morning: "#4d4e63", golden: "#625262", night: "#212b4a" },
    /* the shiba before its stall on the left; the takoyaki on a crate by the quay; the big red lantern over the stall
       is a thing to press */
    animal: { on: "print", at: [49, 476], w: 58 },
    prop: { on: "print", at: [351, 452], w: 54, stand: { kind: "crate", w: 46, h: 24 } },
    lamp: { tap: "lamp-market", at: [22, 232], r: 30, always: true },
    /* the stall's two bamboo steamers on its counter, over the shiba: pressed, they let off a cloud of steam */
    spots: [{ tap: "steamer", at: [[35, 461, 23, 17]] }],
    /* steam off the stall's bamboo steamers (the tall picture's units) and off the takoyaki (the print's) */
    motion: time => ({
      steam: { sources: [[351, 430]], tallSources: [[36, 450]], pale: steamOf(time), rate: .9, size: .6 },
      puffs: { "prop-harbourmarket": { at: [351, 428], colours: [steamOf(time), "#ffffff"], count: 7 },
        steamer: { at: [34, 449], tall: true, colours: [steamOf(time), "#ffffff", tint("#f3e3c8", time)], count: 13 } },
    }),
  },
  {
    id: "kitevalley", kanji: "星之台", item: "crane", pin: [584, 440],
    grounds: { morning: "#a8c7e4", golden: "#e39f7e", night: "#1d2a44" },
    tones: { a: "#a35b42", b: "#6d3a2a", l: "#c98566" }, floor: ["#d2c0a4", "#a89578"],
    up: { morning: "#7da6d4", golden: "#7882bf", night: "#20385c" }, down: { morning: "#a97b5c", golden: "#c06d49", night: "#a97b61" },
    /* the flying squirrel with its kite reel on the right post of the bridge's rail; the pinwheel tied to the left one */
    animal: { on: "tall", at: [377, 501], w: 50 },
    prop: { on: "tall", at: [21, 516], w: 44, move: "spin" },
    /* at night the lamps on the two posts are lit, and throw their light on the deck */
    glow: { lamps: [[20, 87], [382, 87]], pools: [[34, 600, 60], [366, 600, 60]] },
    /* what the designer circled: the two kites on the left, each hanging by its strings from the cable, and the carp streamer
       on the right; each turns about where it hangs */
    cuts: [
      { pic: "kite-wave", tap: "kite-wave", move: "kite", pivot: [.706, .09] },
      { pic: "kite-flower", tap: "kite-flower", move: "kite", pivot: [.72, .095], delay: -2.1 },
      { pic: "koinobori", tap: "koinobori", move: "koi", pivot: [.106, .23] },
    ],
  },
];

export const NEW_SEVEN = Object.fromEntries(SPECS.map(s => [s.id, place(s)]));
export const NEW_SEVEN_IDS = SPECS.map(s => s.id);
/* where things are, for the tests and the boards */
export const NEW_SEVEN_SPECS = Object.fromEntries(SPECS.map(s => [s.id, s]));

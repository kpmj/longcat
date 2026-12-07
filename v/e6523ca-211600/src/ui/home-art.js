/* The home picture, filling the whole phone (full-screen home board, 2026-11-14, the designer chose 丁).

   A STAND-IN until the picture is redrawn tall: the scene is still the 400 x 500 print (art/print/scene.js). Here
   its layers are used without the paper frame, the judge is placed between the top row and the tray, the colour at
   the top of the picture is carried up to the top of the screen and the colour at its bottom down to the bottom,
   and the print's title block is set under the top row. When src/art grows a real tall composition, this file is
   what it replaces; the rest of the home screen only needs `homeArt` (the picture and where the judge is in it).

   The art session added what this needs to every place's layers (L.title, L.up, L.down; 2026-11-14) and exports
   sceneParts and loaf from art/index.js. Until that is committed, this reads the two print modules directly and
   falls back to working the same things out from the layers, so it runs on either. */
import { sceneParts } from "../art/print/scene.js";
import { catHead } from "../art/print/cat.js";
import { inked, grained, grainLayer, grainDefs } from "../art/print/light.js";
import { headFor, palFor } from "../art/print/guests.js";
import { lookOf, animalId, kindId } from "../art/palettes.js";

import { NEW_JUDGE } from "../art/style.js";
import { itemMarkup } from "../art/print/judge.js";

/* the judge with the fruit on a bare head, in the print's own 400 x 500 (the new capybara's head is taller) */
const JUDGE_TOP = NEW_JUDGE ? 35 : 51, JUDGE_FEET = 475;
const MARGIN = 22; // clear space above the fruit and under the feet, at the least
/* The judge on Home is smaller than in the print (the designer, 2026-11-28: 「我在想把水豚縮小10% 這樣背景就比較大 看起來也不會
   那麼擠」, after seeing that the judge hides most of a background). The judge, its garments and its cats are drawn
   at HOME_JUDGE of the print round STAND, where its feet are on the seat: they stand where they stood, the seat,
   the place's things and the scenery keep their size, and the room beside and above the head grows. Only Home:
   postcards, the Wardrobe and the singing screen keep the print as it is (wrapping by hand works in its units). */
export const HOME_JUDGE = 0.9;
const STAND = [200, NEW_JUDGE ? 461 : 473];
export const smaller = (inner) => `<g transform="translate(${STAND[0]} ${STAND[1]}) scale(${HOME_JUDGE}) translate(${-STAND[0]} ${-STAND[1]})">${inner}</g>`;

/* Where the judge goes. W, H: the screen in px; top: where the top row ends; bottom: where the tray begins;
   lift: how far the hat has raised the fruit. Everything inside the picture is in units of a 400-wide viewBox. */
export function homeLayout(W, H, top, bottom, lift = 0) {
  const u = 400 / Math.max(1, W), VH = Math.max(300, H * u);
  const T = top * u, B = Math.max(T + 200, bottom * u);
  const tall = JUDGE_FEET - (JUDGE_TOP - lift);
  const s = Math.max(0.5, Math.min(1.1, (B - T - 2 * MARGIN) / tall));
  const feet = (T + B) / 2 + (tall * s) / 2;
  const D = feet - JUDGE_FEET;
  return {
    VH, s, D, T, B,
    /* a point of the print (a place's things) in screen px */
    toPx: (x, y) => ({ x: (200 + (x - 200) * s) / u, y: (JUDGE_FEET + (y - JUDGE_FEET) * s + D) / u }),
    /* a point of the judge or its garments (stepPoint), which Home draws smaller round its feet */
    judgePx: (x, y) => { const X = STAND[0] + (x - STAND[0]) * HOME_JUDGE, Y = STAND[1] + (y - STAND[1]) * HOME_JUDGE; return { x: (200 + (X - 200) * s) / u, y: (JUDGE_FEET + (Y - JUDGE_FEET) * s + D) / u }; },
  };
}

/* The title block (the time's red seal and the place's name) under the top row, smaller than in the print (the designer,
   2026-11-28: 「夕 的那個icon 跟地點eg雨之森可以縮小一點嗎」): TITLE_SCALE of it, round its top right corner (the
   name's strip ends at x 382, y 24 in the print), so it keeps its place and its margins and only grows smaller.
   Postcards keep the print's size. */
export const TITLE_SCALE = 0.8;
const titleOnHome = (title, L) => `<g transform="translate(4 ${(L.T - 16).toFixed(1)}) translate(382 24) scale(${TITLE_SCALE}) translate(-382 -24)">${title}</g>`;
/* Under the time's seal, as big as it, a square with the thing the judge will wear on its head here: what finishing
   the place gives (the designer, 2026-11-28: 「可以在時間icon 朝的下面給一個一樣大小的正方形icon裡面放頭上小物 代表這個關卡可以
   unlock 這個 當unlock 之後就整個拿走icon」). In the title's own units (art/print/places/kit.js titleG: the seal is
   30 wide at 318 24), so it scales with the title. Pressed, it says what it is (ui/prize.js); the clear rect makes it
   easier to hit and stops short of the name's strip at x 352. */
const PRIZE_DOWN = { acorn: 1.4 }; // the acorn's cap makes it taller above its middle than below
const prizeIcon = (item) => `<g data-tap="prize" data-item="${item}" role="button" aria-label="What finishing here gives"><rect x="313" y="56" width="38" height="40" fill="#000" fill-opacity="0"/><rect x="318" y="60" width="30" height="30" fill="#f6efe0" stroke="#bf452d" stroke-width="1.6"/><g class="lc-hop"><g transform="translate(333 ${76.6 + (PRIZE_DOWN[item] || 0)}) scale(.5)">${inked(itemMarkup(item))}</g></g></g>`;
const mix = (hex, to, a) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + parseInt(to.slice(i, i + 2), 16) * a).toString(16).padStart(2, "0")).join("");
const HEX = /fill="(#[0-9a-fA-F]{6})"/;
const isHex = (c) => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c);

/* o: what state.js homeScene gives sceneSvg; W, H, top, bottom as in homeLayout. Returns the picture and the
   layout it was drawn with. */
export function homeArt(o, W, H, top, bottom) {
  const p = sceneParts(o), P = p.L;
  const L = homeLayout(W, H, top, bottom, Number(p.itemLift) || 0);
  /* the colour to carry up and the one to carry down: the art's own word for them, or read off the layers */
  const sky = isHex(P.up) ? P.up : (String(P.back).match(/<rect[^>]*fill="(#[0-9a-fA-F]{6})"/) || [])[1] || P.wall || "#f6efe0";
  const down = P.down && isHex(P.down.fill) ? P.down : { fill: (String(P.front || "").match(HEX) || [])[1] || P.wall || sky, water: p.place === "onsen" };
  const ripple = isHex(down.wave) ? down.wave : mix(down.fill, "#ffffff", 0.35);
  /* the print's frame is the paper edge, its border, then the title block: only the title block is kept */
  const frame = String(P.frame || "");
  const title0 = typeof P.title === "string" ? P.title : /^<path[^>]*evenodd"\/><rect[^>]*fill="none"[^>]*\/>/.test(frame) ? frame.replace(/^<path[^>]*\/><rect[^>]*\/>/, "") : "";
  /* o.prize: the place is not done yet, and the square under the seal shows what it gives */
  const title = title0 && o.prize ? title0 + prizeIcon(p.item) : title0;
  const x0 = 200 - 200 * L.s, y0 = L.D + JUDGE_FEET - JUDGE_FEET * L.s, below = y0 + 496 * L.s;
  /* ripples only where the bottom of the picture is water */
  const waves = !down.water ? "" : [0, 1, 2, 3, 4, 5].map((k) => `<path d="M${-20 + (k % 2) * 30} ${(below + 22 + k * 32).toFixed(1)}q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="${ripple}" stroke-width="2" stroke-linecap="round" opacity=".5"/>`).join("");
  /* A place whose scenery is one tall picture (P.tall, art/print/places/kit.js): the picture fills the phone from the
     top, and over it, where the print would be, come the place's things, then the seat and the judge. Only things
     answer a tap (a bird, a monkey, the sun, the waterfall); the picture itself does not (the designer, 2026-11-28: "I rather
     not have any effect if clicking on nothing"). Nothing of the print's own sky or ground is drawn. */
  const print = (inner) => `<svg x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${(400 * L.s).toFixed(1)}" height="${(500 * L.s).toFixed(1)}" viewBox="0 0 400 500">${inner}</svg>`;
  if (P.tall && P.tall.inner) {
    /* A picture whose ground is pinned under the judge (P.tall.pin: [y in the picture, y in the print]; the seven
       stops of 2026-12-06, whose judge sits on the picture's own ground and not on a bench): it is drawn as wide as
       the phone and moved so that line is where the print's is, on every phone. Where it does not reach, the sky's
       colour is above it (the rect behind) and the ground's colour below it.
       Otherwise (the hot spring, the jungle, the station) the picture starts at the top and is as wide as the phone;
       it is grown, and so cut at the sides, only if it would not reach the tray (L.B), never to cover what the tray
       hides. Until 2026-12-06 it was grown to the whole screen's height, tray and all: in the iPhone app, whose
       screen is taller than a browser's page, that cut a tenth off each side (the designer: "I think the original width of
       these two locations are wider like it was showing more of the right and left side can you expend them").
       Under the picture, behind the tray, is the ground's colour. */
    const [, , bw, bh] = String(P.tall.box).split(/\s+/).map(Number), u = 400 / Math.max(1, W);
    const pin = Array.isArray(P.tall.pin) ? P.tall.pin : null;
    const ts = pin ? 400 / bw : Math.max(400 / bw, Math.min(L.VH, L.B) / bh), ty = pin ? y0 + pin[1] * L.s - pin[0] * ts : 0, tb = ty + bh * ts;
    const picture = `<svg x="${(200 - (bw * ts) / 2).toFixed(1)}" y="${ty.toFixed(1)}" width="${(bw * ts).toFixed(1)}" height="${(bh * ts).toFixed(1)}" viewBox="${P.tall.box}" preserveAspectRatio="xMidYMin meet">${P.tall.inner}</svg>${tb < L.VH ? `<rect y="${(tb - 1).toFixed(1)}" width="400" height="${(L.VH - tb + 1).toFixed(1)}" fill="${down.fill}"/>` : ""}`;
    const scenery = `${picture}${print(P.things || "")}`;
    const open = (cls) => `<svg xmlns="http://www.w3.org/2000/svg"${cls ? ` class="${cls}"` : ""} viewBox="0 0 400 ${L.VH.toFixed(1)}" preserveAspectRatio="xMidYMin slice">`;
    /* the paper grain over the scenery and the place's things (art/print/light.js grainLayer), behind the judge, the
       specks as big as the judge's (it is drawn at s x HOME_JUDGE of the picture's units) */
    const back = `<rect width="400" height="${L.VH.toFixed(1)}" fill="${sky}"/>
${scenery}${p.grain ? grainLayer(400, L.VH, L.s * HOME_JUDGE, "lc-grain-home") : ""}`;
    /* a place that keeps its band on a tall picture (P.frontOnTall: the hot spring's pool) has it in front of the
       judge, and its colour carried on under the print to the bottom of the screen */
    const under = `<rect y="${below.toFixed(1)}" width="400" height="${Math.max(0, L.VH - below).toFixed(1)}" fill="${down.fill}"/>`;
    const band = P.frontOnTall ? `${print(P.front || "")}${p.grain ? grained(under) : under}${waves}` : "";
    const front = `${p.grain ? `<defs>${grainDefs()}</defs>` : ""}${print(`${p.special}${P.seat}${p.shelves}${smaller(p.character)}`)}${band}
${title ? titleOnHome(title, L) : ""}`;
    /* a point of the tall picture in screen px: it fills the width and is cut at the bottom, or grown to reach the
       tray and cut at the sides; a pinned picture is moved down or up by `ty` */
    L.tallPx = (x, y) => ({ x: (200 + (x - bw / 2) * ts) / u, y: (ty + y * ts) / u });
    /* A place with an effects layer (P.motion, art/fx.js) is drawn in two layers as well, so the layer can go
       between them: the scenery and the place's things behind it, the seat, the judge and the title in front */
    return {
      svg: `${open("")}
${back}
${front}
</svg>`,
      layers: P.motion ? { back: `${open("lc-back")}${back}</svg>`, front: `${open("lc-front")}${front}</svg>` } : null,
      motion: P.motion || null,
      layout: L,
    };
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 ${L.VH.toFixed(1)}" preserveAspectRatio="xMidYMin slice">
<rect width="400" height="${L.VH.toFixed(1)}" fill="${sky}"/>
${y0 > 70 ? `<rect width="400" height="${(y0 - 62 * L.s).toFixed(1)}" fill="${mix(sky, "#2a1420", 0.13)}"/>` : ""}
<rect y="${(below - 20).toFixed(1)}" width="400" height="${Math.max(0, L.VH - below + 20).toFixed(1)}" fill="${down.fill}"/>${waves}${p.grain ? grainLayer(400, L.VH, L.s * HOME_JUDGE, "lc-grain-home") : ""}
<svg x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${(400 * L.s).toFixed(1)}" height="${(500 * L.s).toFixed(1)}" viewBox="0 0 400 500">${P.back}${p.special}${P.seat}${p.shelves}${smaller(p.character)}${P.front}</svg>
${title ? titleOnHome(title, L) : ""}
</svg>`;
  return { svg, layout: L };
}

/* The cat of a garment, small: it stands for the garment's name in the progress row. g: state.js garmentSpec.
   Only the face (the designer, 2026-11-14: "instead of showing the whole cat we can just show their face. It's cleaner and
   it's not touching the progress bar"): the whole loaf's tail reached over the ticks beside it. The same head the
   loaf has, in the cat's own coat and ears; the box holds the widest ears and the whiskers, so nothing spills. */
export const CAT_ICON_BOX = "-26 -34.5 52 51"; // measured: the four ear kinds reach from y = -33.5 to 15.5, whiskers to x = 25
const GUEST_ICON_BOX = "-29 -54 71 75"; // a guest's head can be much taller (the rabbit's ears)
export function catIconSvg(g, zone, time) {
  const look = lookOf(g.look, zone, time), animal = animalId(g.animal), kind = kindId(g.kind), pal = palFor(animal, look);
  const head = animal === "cat" ? catHead(0, 0, 1, "normal", 1, pal, kind) : headFor(animal, kind, 0, 0, 1, "normal", 1, pal);
  /* the lines in their own colours, as the cats on the judge have them (art/print/light.js) */
  return `<svg class="cat-ico" viewBox="${animal === "cat" ? CAT_ICON_BOX : GUEST_ICON_BOX}" aria-hidden="true">${inked(head)}</svg>`;
}

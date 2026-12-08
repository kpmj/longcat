/* Illustrated 10-stop journey map ("Her Line") in Longcat's warm Japanese woodblock print style.
   Pure SVG helpers: exports MAP_W, MAP_H, MAP_NODES (exact coordinates for the 10 interactive pins),
   journeyMapBgSvg() for the scenic 4-Act terrain + stitched yarn route, and stampSvg() for mini stop stamps. */
import { f, esc, svgDoc, FONT } from "../util.js";
import { stampArt } from "./cards.js";

export const MAP_W = 360;
export const MAP_H = 1256;
/* the player's map is the ten stops; the five being tried are drawn only for the designer's review (state.js placeList) */
export const MAP_H_ROUTE = 840;
export const mapHeight = (count = 10) => (count > 10 ? MAP_H : MAP_H_ROUTE);

/* 10 stops laid out along a graceful left/right S-curve with generous room for inward labels
   and Act dividers at y = 192, 428, 664. Order matches content.js PLACES. */
export const MAP_NODES = [
  { id: "onsen",         x: 74,  y: 78,  side: "right", act: 1 },
  { id: "jungle",        x: 286, y: 146, side: "left",  act: 1 },
  { id: "teaterrace",    x: 74,  y: 234, side: "right", act: 2 },
  { id: "shrine",        x: 286, y: 310, side: "left",  act: 2 },
  { id: "bookterrace",   x: 74,  y: 386, side: "right", act: 2 },
  { id: "sunflower",     x: 286, y: 472, side: "left",  act: 3 },
  { id: "rainyeaves",    x: 74,  y: 548, side: "right", act: 3 },
  { id: "harbourmarket", x: 286, y: 622, side: "left",  act: 3 },
  { id: "kitevalley",    x: 74,  y: 706, side: "right", act: 4 },
  { id: "station",       x: 286, y: 784, side: "left",  act: 4 },
  /* the stops being tried, after the end of the line (2026-12-07), until the designer settles which stops the journey has */
  { id: "lighthouse",    x: 74,  y: 904,  side: "right", act: 5 },
  { id: "dyeriver",      x: 286, y: 980,  side: "left",  act: 5 },
  { id: "woolhill",      x: 74,  y: 1056, side: "right", act: 5 },
  { id: "moonhill",      x: 286, y: 1132, side: "left",  act: 5 },
  { id: "sakurabridge",  x: 74,  y: 1208, side: "right", act: 5 },
];

export const ACT_LABELS = [
  { y: 20,  text: "ACT I · WARM-UP" },
  { y: 192, text: "ACT II · THE COAST ROAD" },
  { y: 428, text: "ACT III · SEA & HARBOUR" },
  { y: 664, text: "ACT IV · THE SUMMIT" },
  { y: 852, text: "FURTHER STOPS · TRIAL" },
];

const KEY = "#3e2a3c";
const PAPER = "#f5ebd6";
const RED = "#bf452d";
const IND = "#1d3150";
const GOLD = "#c9862a";

export function stampSvg(place, special = false) {
  return svgDoc("0 0 44 52", stampArt(place, special));
}

function compassRose(cx, cy) {
  return `<g transform="translate(${cx} ${cy})" opacity=".72">
    <circle r="13" fill="${PAPER}" stroke="${KEY}" stroke-width="1" opacity=".85"/>
    <path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill="none" stroke="${KEY}" stroke-width=".9"/>
    <path d="M0 -11 L2.4 -2 L0 -1 L-2.4 -2 Z" fill="${RED}"/>
    <text x="0" y="-14" text-anchor="middle" ${FONT} font-size="8" font-weight="800" fill="${KEY}">N</text>
  </g>`;
}

function actBand(y, label) {
  return `<g>
    <line x1="22" y1="${y}" x2="338" y2="${y}" stroke="${KEY}" stroke-width="1" stroke-dasharray="2 4" opacity=".2"/>
    <rect x="108" y="${y - 9}" width="144" height="18" rx="9" fill="${PAPER}" stroke="${KEY}" stroke-width="1" stroke-opacity=".92"/>
    <text x="180" y="${y + 3.5}" text-anchor="middle" ${FONT} font-size="8.5" font-weight="800" letter-spacing="1.1" fill="${KEY}" opacity=".72">${esc(label)}</text>
  </g>`;
}

function terrainArt(withMore = false) {
  /* Act I (y 0..192): Misty mountain ridges, curling hot-spring steam & bamboo leaves */
  const act1 = `<g opacity=".9">
    <path d="M8 122 Q70 52 146 98 T290 80 L352 108 V192 H8 Z" fill="#d9e4db" opacity=".52"/>
    <path d="M8 148 Q95 104 190 132 T352 118 V192 H8 Z" fill="#c7d8ce" opacity=".38"/>
    <!-- Hot spring steam wisps near Stop 1 -->
    <g fill="none" stroke="#fffdf6" stroke-width="2.4" stroke-linecap="round" opacity=".85">
      <path d="M32 94 q-5 -8 0 -16 q5 -8 0 -15"/>
      <path d="M44 102 q-4 -7 0 -14 q4 -7 0 -13"/>
    </g>
    <!-- Bamboo silhouettes on right edge near Stop 2 -->
    <g stroke="#6c8d6a" stroke-width="2" stroke-linecap="round" opacity=".45">
      <path d="M332 102 v76 M342 112 v68 M322 126 v52"/>
      <path d="M332 124 l-10 -6 M332 142 l10 -7 M342 132 l-9 -5 M322 148 l-9 -5" stroke-width="1.6"/>
    </g>
  </g>`;

  /* Act II (y 192..428): Woodland pines, campfire glow, winding road hills & quiet library eaves */
  const act2 = `<g opacity=".9">
    <path d="M8 260 Q110 218 220 256 T352 240 V428 H8 Z" fill="#dfe5cf" opacity=".46"/>
    <path d="M8 345 Q130 318 250 348 T352 332 V428 H8 Z" fill="#d6dcc2" opacity=".34"/>
    <!-- Pine silhouettes near Stop 3 -->
    <g fill="#7d9670" opacity=".36">
      <path d="M24 274 l8 -20 l8 20 z M38 282 l9 -24 l9 24 z M18 292 l7 -16 l7 16 z"/>
      <path d="M318 232 l7 -16 l7 16 z M330 242 l8 -19 l8 19 z"/>
    </g>
    <!-- Subtle coast-road contour near Stop 4 -->
    <path d="M214 294 Q282 280 346 318" fill="none" stroke="#b59d78" stroke-width="10" stroke-linecap="round" opacity=".16"/>
    <!-- Warm bookshop / library roof silhouette near Stop 5 -->
    <g fill="#a38268" opacity=".26">
      <path d="M18 408 h36 v-16 l-18 -11 l-18 11 z"/>
      <rect x="28" y="396" width="6" height="8" rx="1" fill="${PAPER}"/>
      <rect x="38" y="396" width="6" height="8" rx="1" fill="${PAPER}"/>
    </g>
  </g>`;

  /* Act III (y 428..664): Seigaiha harbour waves, rain streaks & warm lantern night */
  const act3 = `<g opacity=".92">
    <!-- Harbour sea sweep on the right near Stop 6 -->
    <path d="M180 428 Q228 470 206 520 T260 600 L352 600 V428 Z" fill="#c7dde6" opacity=".56"/>
    <g fill="none" stroke="#6d99ad" stroke-width="1.3" stroke-linecap="round" opacity=".48">
      <path d="M236 452 q8 -5 16 0 t16 0 t16 0"/>
      <path d="M222 508 q8 -5 16 0 t16 0 t16 0"/>
      <path d="M254 534 q8 -5 16 0 t16 0"/>
    </g>
    <!-- Delicate rain streaks on left near Stop 7 -->
    <g stroke="#7892a4" stroke-width="1.4" stroke-linecap="round" opacity=".38">
      <path d="M24 516 l-5 14 M38 510 l-5 14 M118 522 l-5 14 M30 572 l-5 14 M46 568 l-5 14"/>
    </g>
    <!-- Warm dusk wash & glowing lanterns near Stop 8 -->
    <path d="M150 584 Q240 568 352 586 V664 H150 Z" fill="#2b3852" opacity=".1"/>
    <path d="M206 594 Q282 612 346 592" fill="none" stroke="${KEY}" stroke-width="1" opacity=".32"/>
    <g opacity=".82">
      <circle cx="228" cy="602" r="4.5" fill="#e8684a"/>
      <circle cx="252" cy="605" r="4.5" fill="#f2c45a"/>
      <circle cx="322" cy="601" r="4.5" fill="#e8684a"/>
      <circle cx="338" cy="596" r="4" fill="#f2c45a"/>
    </g>
  </g>`;

  /* Act IV (y 664..840): Snowy mountain peaks, cable car line & terminus tracks + red postbox */
  const act4 = `<g opacity=".95">
    <path d="M8 730 L68 678 L126 726 L204 682 L278 732 L352 692 V832 H8 Z" fill="#d3e0ea" opacity=".62"/>
    <!-- Snow caps -->
    <path d="M68 678 L50 694 Q68 698 86 694 Z" fill="#fffdf8" opacity=".88"/>
    <path d="M204 682 L184 700 Q204 704 224 700 Z" fill="#fffdf8" opacity=".88"/>
    <!-- Diagonal cable-car wire behind Stop 9 -->
    <line x1="16" y1="674" x2="152" y2="736" stroke="${IND}" stroke-width="1.3" stroke-dasharray="3 3" opacity=".4"/>
    <!-- Railway tracks approaching Terminus Stop 10 -->
    <g stroke="${KEY}" opacity=".26" fill="none">
      <path d="M180 818 Q252 818 338 796" stroke-width="1.6"/>
      <path d="M180 824 Q254 824 340 802" stroke-width="1.6"/>
      <path d="M202 816 v10 M222 816 v10 M242 815 v10 M262 813 v10 M282 810 v10 M302 806 v10 M322 801 v10" stroke-width="1.5"/>
    </g>
    <!-- Tiny red postbox silhouette beside Terminus -->
    <g transform="translate(328 756)" opacity=".85">
      <rect x="0" y="6" width="12" height="16" rx="2" fill="${RED}" stroke="${KEY}" stroke-width="1"/>
      <rect x="-1" y="4" width="14" height="3.5" rx="1.5" fill="${RED}" stroke="${KEY}" stroke-width="1"/>
      <rect x="2.5" y="9" width="7" height="1.6" fill="${PAPER}"/>
      <rect x="4.5" y="22" width="3" height="6" fill="${KEY}"/>
    </g>
  </g>`;

  /* Beyond the line (y 852..1256), the stops being tried: a coast, a river, a hill, a ridge, a canal, drawn lightly */
  const more = `<g opacity=".9">
    <path d="M8 930 Q90 912 180 926 T352 916 V968 H8 Z" fill="#cfdfea" opacity=".5"/>
    <path d="M214 1002 Q262 986 300 1002 T352 996" fill="none" stroke="#5f7fa6" stroke-width="2" stroke-linecap="round" opacity=".3"/>
    <path d="M8 1084 Q80 1040 150 1076 T352 1062 V1120 H8 Z" fill="#d7e3c6" opacity=".55"/>
    <path d="M8 1166 Q110 1118 200 1150 T352 1136 V1190 H8 Z" fill="#d8dcea" opacity=".5"/>
    <g fill="#f3cdd6" opacity=".7"><circle cx="150" cy="1214" r="7"/><circle cx="162" cy="1208" r="8"/><circle cx="174" cy="1215" r="6"/></g>
    <path d="M196 1232 Q250 1224 338 1234" fill="none" stroke="#7fa3b0" stroke-width="2" stroke-linecap="round" opacity=".35"/>
  </g>`;

  return `${act1}${act2}${act3}${act4}${withMore ? more : ""}`;
}

function routePath(unlockedCount, nextIndex, count = MAP_NODES.length) {
  let out = "";
  for (let i = 0; i < Math.min(count, MAP_NODES.length) - 1; i++) {
    const a = MAP_NODES[i], b = MAP_NODES[i + 1];
    const midY = (a.y + b.y) / 2;
    const d = `M${f(a.x)} ${f(a.y)} C${f(a.x)} ${f(midY)}, ${f(b.x)} ${f(midY)}, ${f(b.x)} ${f(b.y)}`;
    if (i < unlockedCount - 1) {
      /* Unlocked stitched yarn path */
      out += `<path d="${d}" fill="none" stroke="${KEY}" stroke-width="7.2" stroke-linecap="round" opacity=".13"/>`;
      out += `<path d="${d}" fill="none" stroke="${RED}" stroke-width="4.4" stroke-linecap="round"/>`;
      out += `<path d="${d}" fill="none" stroke="#fff6e6" stroke-width="1.5" stroke-dasharray="3 6" stroke-linecap="round" opacity=".9"/>`;
    } else if (i === unlockedCount - 1 && nextIndex === i + 1) {
      /* Highlighted path pointing directly to the NEXT stop */
      out += `<path d="${d}" fill="none" stroke="#f3c95c" stroke-width="9" stroke-linecap="round" opacity=".38"/>`;
      out += `<path class="jmap-next-path" d="${d}" fill="none" stroke="${GOLD}" stroke-width="3.8" stroke-dasharray="7 6" stroke-linecap="round"/>`;
    } else {
      /* Future stops along her line */
      out += `<path d="${d}" fill="none" stroke="${KEY}" stroke-width="2.5" stroke-dasharray="4 6" stroke-linecap="round" opacity=".26"/>`;
    }
  }
  return out;
}

/* The route goes under the act labels, and the labels and the stops' cards are solid, so it never crosses what is
   written on the map (the designer, 2026-12-06: "Can you make these red lines behind the Ui instead so it's not blocking the Ui") */
export function journeyMapBgSvg({ unlockedCount = 1, nextIndex = 1, count = 10 } = {}) {
  const H = mapHeight(count);
  const bands = ACT_LABELS.filter((b) => b.y < H).map((b) => actBand(b.y, b.text)).join("");
  return svgDoc(
    `0 0 ${MAP_W} ${H}`,
    `<rect width="${MAP_W}" height="${H}" rx="16" fill="${PAPER}"/>
    ${terrainArt(count > 10)}
    <rect x="6" y="6" width="${MAP_W - 12}" height="${H - 12}" rx="12" fill="none" stroke="${KEY}" stroke-width="1.4" opacity=".26"/>
    <rect x="10" y="10" width="${MAP_W - 20}" height="${H - 20}" rx="9" fill="none" stroke="${KEY}" stroke-width=".7" stroke-dasharray="3 3" opacity=".22"/>
    ${compassRose(326, 38)}
    ${routePath(unlockedCount, nextIndex, count)}
    ${bands}`
  );
}

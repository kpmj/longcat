/* Game content: every id, name and line the game uses, in English (the designer, 2026-11-12). Ids match docs/art-contract.md.
   Source: docs/design/longcat-judge-proposals.md (version 12) plus the designer's fourth reply (2026-11-12).
   Anything marked DRAFT is placeholder copy written for the demo, not yet approved by the designer. */

export const STEPS = 12;

export const ZONES = [
  { id: "scarf", name: "Scarf", where: "neck", aim: "Agility", how: "crisp hopping steps and arpeggios" },
  { id: "top", name: "Top", where: "chest to belly", aim: "Breath", how: "long held notes, slow steps and slow scales" },
  { id: "bottom", name: "Hat", where: "head", aim: "Range", how: "gentle fifth & octave sirens and high descending sighs" },
];
export const ZONE_IDS = ZONES.map((z) => z.id);

/* Each time of day has its fur and its weather. `flavour` and `how` are from when a time of day had one ladder
   of drills for all three garments (until 2026-11-25); now each garment has a ladder for each time of day (ZONES:
   aim, how; LADDERS, LADDER_HOW), and no screen shows these two any more. */
export const TIMES = [
  { id: "morning", name: "Morning", fur: "short", weather: "Cool, the mist hasn't lifted", flavour: "Land", how: "short shapes, sung once: landing each note" },
  { id: "golden", name: "Golden hour", fur: "mid", weather: "Warm, the sun low and slanting", flavour: "Move", how: "phrases in three rounds, a step higher or lower each time" },
  { id: "night", name: "Night", fur: "long", weather: "Cold, the steam hangs in the air", flavour: "Carry", how: "about a minute of rounds, up and back; quiet is fine" },
];
export const TIME_IDS = TIMES.map((t) => t.id);

/* Garment names per time and zone (design doc section 1). Every place uses the same nine names for now. */
/* A garment's size is its knit weight, and that comes from the cat that sings it (the designer, 2026-11-22: "I really can't
   tell the size of the scarf … let's have the different cat type to define the size of the scarf"; until then it
   followed the time of day, and Dress up had a row to pick which time's garment to show). The art still calls the
   weight `fur`: short is thin, mid is medium, long is thick. A cat's weight goes with its shape: the bushy and the
   stocky ones knit thick, the sleek ones thin (my assignment, at the designer's word: "assign based on … whatever makes
   sense"). A charm does not change it. */
export const KNITS = [{ id: "short", name: "Thin" }, { id: "mid", name: "Medium" }, { id: "long", name: "Thick" }];
const KNIT_OF = {
  point: "short", big: "short",              // pointy ears and a long tail; big ears and a thin tail: sleek
  small: "mid", curl: "mid", round: "mid",   // small ears and a stub tail; curled ears; round ears: middling
  tuft: "long", fold: "long",                // tufted ears and a bushy tail; folded ears and a short thick tail: plush
  ferret: "short", dachshund: "mid", otter: "long", dragon: "long",
};
export const knitOf = (id) => KNIT_OF[String(id || "").split("+")[0]] || "mid";
export const knitName = (id) => KNITS.find((k) => k.id === knitOf(id)).name;
/* what a garment is called at each weight: "Thin scarf", "Vest", "Wool hat" */
export const GARMENT_NAMES = {
  short: { scarf: "Thin scarf", top: "Light top", bottom: "Light cap" },
  mid: { scarf: "Scarf", top: "Vest", bottom: "Cap" },
  long: { scarf: "Thick scarf", top: "Sweater", bottom: "Wool hat" },
};
/* a garment by its weight, for where the singer is known (state.js garmentTitle) */
export const knitGarment = (knit, zoneId) => (GARMENT_NAMES[knit] || GARMENT_NAMES.mid)[zoneId];

export const PATTERNS = [
  { id: "plain", name: "Plain" }, { id: "twotone", name: "Two-tone" }, { id: "bands3", name: "Three rings" },
  { id: "pale3", name: "Three pale rings" }, { id: "rosettes", name: "Rosettes" }, { id: "stripes5", name: "Five fine stripes" },
  { id: "spots", name: "Spots" }, { id: "bold", name: "One bold band" }, { id: "tabby", name: "Tabby" },
  { id: "pin", name: "Pinstripes" }, { id: "rosebold", name: "Rosettes and a band" }, { id: "freckles", name: "Freckles" },
];
export const PALETTE_NAMES = { grey: "grey", ginger: "ginger", cream: "cream" };

/* The cats. Until 2026-11-14 the kind was a free setting per body part. Now the cats are cast, not chosen (the designer,
   2026-11-14: "每個月有三個不同的貓種 … 玩家沒辦法選哪隻貓是哪個部位 我們可以自己決定 貓的部分沒有解鎖或選擇自由"):
   every month has its own three, one per garment, set in KIND_CAST below. What the player chooses is the coat
   (state.js, coats).
   A cat is a shape (ears and a tail) and maybe a charm by one ear (the designer, the same day: "多畫幾個貓種 也不一定用貓種
   分辨 也可以放一些裝飾品在貓的頭上來創造出不同的貓"). Its id is "shape" or "shape+charm", the `kind` the art takes. */
export const CAT_KINDS = [
  { id: "point", name: "Pointy ears · long tail", short: "Pointy", note: "a long tail curled at the tip" },
  { id: "big", name: "Big ears · thin tail", short: "Big ears", note: "ears set wide" },
  { id: "tuft", name: "Tufted ears · bushy tail", short: "Tufted", note: "a tuft on each ear tip" },
  { id: "small", name: "Small ears · stub tail", short: "Small", note: "the tail is a ball" },
  { id: "fold", name: "Folded ears · short thick tail", short: "Folded", note: "the ear tips fold forward" },
  { id: "curl", name: "Curled ears · rolled tail", short: "Curled", note: "the ears arc back, the tail rolls over" },
  { id: "round", name: "Round ears · ringed tail", short: "Round", note: "two rings near the tail's tip" },
];
export const CAT_CHARMS = [
  { id: "camellia", name: "a camellia" }, { id: "plum", name: "a plum blossom" }, { id: "leaf", name: "a leaf" },
  { id: "bow", name: "a bow" }, { id: "bell", name: "a bell" }, { id: "berry", name: "red berries" },
  /* the jungle's cats wear these (2026-11-23); no other cat does */
  { id: "hibiscus", name: "a hibiscus" }, { id: "feather", name: "a feather" }, { id: "banana", name: "a banana" },
];
/* a cat in words: { shape: "Folded", charm: "a bow" | "" } */
export function catWords(kind) {
  const [shape, charm] = String(kind || "").split("+");
  return { shape: (CAT_KINDS.find((k) => k.id === shape) || CAT_KINDS[0]).short, charm: (CAT_CHARMS.find((c) => c.id === charm) || { name: "" }).name };
}

export const GUESTS = {
  dachshund: { name: "Dachshund", mark: "floppy ears" },
  otter: { name: "Otter", mark: "a flat tail" },
  ferret: { name: "Ferret", mark: "a mask across the face" },
  dragon: { name: "Long dragon", mark: "only at New Year" },
};

/* The drills. Since 2026-11-28 a handful of shapes, the same everywhere (the designer, 2026-11-28: "drill is still too hard to do ... the goal of the drill is not to memorize how the scale goes or
   how complicated it's. Let's reduce the variables of the scale transition and keep the main ones like do mi so do
   so mi do, do re mi fa do fa mi re do, do mi so do do do so so mi do, do mi so do so mi do mi so do so mi do etc";
   on the board that followed, docs/design/longcat-drills-simple.md, the designer chose 甲 one list everywhere and a: the
   step keeps its length, and a shape too long for it is sung in fewer sets). The shapes (`shape`, which also
   names the drill's card, DRILL_CARD below):
     long       do——                                     the top's first four steps, a little longer each step
     arc        do re mi re do                           (mine: the first four steps hold five notes or so)
     arpud      do mi so mi do                           (mine, the short arpud of arp8)
     climb5     do re mi fa so fa mi re do               the designer's (written "do re mi fa do fa mi re do"; read with so)
     arp8       do mi so do so mi do                     the designer's
     arptop     do mi so do do do so so mi do            the designer's (read as: the top do three times, so twice)
     arp8twice  do mi so do so mi do mi so do so mi do   the designer's (arp8 twice without a stop)
   Each step is a drill of its own here (`scarf1` ... `bottom12`, the hat's id being "bottom") so that it has its own
   note length: in a group of four steps each one is a little quicker, the top's held note a little longer. The
   garment says how a shape is sung: the scarf quick (0.55 to 0.7 s a note), the top long (0.9 s or more, its
   first four steps one held note), the hat like the scarf with its sets going to the edge of the range
   (drills.js wayOf). `sets`: fewer sets than the step's rule, where the shape is too long for its seconds (the
   double arpeggio in four, the top's long climbs in three or four). All worked out with planTake and takeSeconds
   on five ranges (docs/design/longcat-drills-simple/build.mjs, and the deal script in docs/later.md); the
   numbers are mine, DRAFT. Plain names as since 2026-11-24 (a step, a skip = a third, a leap = a fifth, the
   top = the octave above).
   rel = semitones above the drill's root (the lowest note is placed in the singer's range); dur = the seconds a
   note gets, the gap before the next note included (drills.js gapOf). What a drill is sung on is not here: the
   sound belongs to the cat (SOUNDS below). How many sets: the step's (drills.js STEP_RULE), unless `sets` says
   fewer.
   2026-12-07: what a stop sings is no longer the same everywhere. The scarf's and the hat's shapes above stay; the
   top has shapes of its own (long notes, slow steps ending on a held note, slow scales); and every stop has a
   drill of its own for each garment (below, and PLACE_LADDERS). `beats`: how many places each note takes.
   Until 2026-11-28 there were nine ladders of twelve different drills, 108 in all, one ladder for each garment at
   each time of day (git history; their board is docs/design/longcat-drill-ladder.md). */
export const DRILL = {
  /* Scarf (Agility): crisp stepped & arpeggiated hops */
  scarf1: { name: "Up three and back", shape: "arc", rel: [0, 2, 4, 2, 0], dur: 0.67 },
  scarf2: { name: "Two skips up and back", shape: "arpud", rel: [0, 4, 7, 4, 0], dur: 0.63 },
  scarf3: { name: "Up three and back", shape: "arc", rel: [0, 2, 4, 2, 0], dur: 0.59 },
  scarf4: { name: "Two skips up and back", shape: "arpud", rel: [0, 4, 7, 4, 0], dur: 0.55 },
  scarf5: { name: "Climbing five", shape: "climb5", rel: [0, 2, 4, 5, 7, 5, 4, 2, 0], dur: 0.64 },
  scarf6: { name: "Skips to the top and back", shape: "arp8", rel: [0, 4, 7, 12, 7, 4, 0], dur: 0.66 },
  scarf7: { name: "Climbing five", shape: "climb5", rel: [0, 2, 4, 5, 7, 5, 4, 2, 0], dur: 0.58 },
  scarf8: { name: "Skips to the top and back", shape: "arp8", rel: [0, 4, 7, 12, 7, 4, 0], dur: 0.57 },
  scarf9: { name: "Climbing five", shape: "climb5", rel: [0, 2, 4, 5, 7, 5, 4, 2, 0], dur: 0.62 },
  scarf10: { name: "Skips to the top and back", shape: "arp8", rel: [0, 4, 7, 12, 7, 4, 0], dur: 0.6 },
  scarf11: { name: "Skips to the top, three on top", shape: "arptop", rel: [0, 4, 7, 12, 12, 12, 7, 7, 4, 0], dur: 0.55 },
  scarf12: { name: "Skips to the top and back, twice", shape: "arp8twice", rel: [0, 4, 7, 12, 7, 4, 0, 4, 7, 12, 7, 4, 0], dur: 0.55, sets: 4 },
  /* Top (Breath / Sustain), made again 2026-12-07 (the designer: 「讓上衣真的不一樣：用長音、慢的音階，名字也不要和圍巾共用」):
     long notes, slow steps that end on a held note (`beats`: how many places each note takes), slow scales. No shape
     and no name here is the scarf's or the hat's. Until then steps 5 to 12 were the scarf's shapes sung slowly. */
  top1: { name: "One long note", shape: "long", rel: [0], dur: 2.27 },
  top2: { name: "One long note", shape: "long", rel: [0], dur: 2.83 },
  top3: { name: "One long note", shape: "long", rel: [0], dur: 3.15 },
  top4: { name: "One long note", shape: "long", rel: [0], dur: 3.64 },
  top5: { name: "Slow sway", shape: "sway", rel: [0, 2, 0], beats: [1, 1, 2], dur: 1.3 },
  top6: { name: "Walk up three and stay", shape: "stay3", rel: [0, 2, 4], beats: [1, 1, 2], dur: 1.1 },
  top7: { name: "Step down and rest", shape: "rest3", rel: [4, 2, 0], beats: [1, 1, 2], dur: 1.1 },
  top8: { name: "Slow sway, both ways", shape: "sway2", rel: [0, 2, 0, -2, 0], beats: [1, 1, 1, 1, 2], dur: 1.05 },
  top9: { name: "A slow wave", shape: "wave", rel: [0, 2, 4, 5, 4, 2, 0], beats: [1, 1, 1, 1, 1, 1, 2], dur: 0.96, sets: 3 },
  top10: { name: "Walk up five and stay", shape: "stay5", rel: [0, 2, 4, 5, 7], beats: [1, 1, 1, 1, 4], dur: 0.95, sets: 3 },
  top11: { name: "A step up, then the long walk down", shape: "rest5", rel: [5, 7, 5, 4, 2, 0], beats: [1, 1, 1, 1, 1, 3], dur: 0.95, sets: 3 },
  top12: { name: "Eight slow steps up", shape: "scale8", rel: [0, 2, 4, 5, 7, 9, 11, 12], dur: 0.9, sets: 3 },
  top13: { name: "Eight slow steps down, and rest", shape: "scale8down", rel: [12, 11, 9, 7, 5, 4, 2, 0], beats: [1, 1, 1, 1, 1, 1, 1, 2], dur: 0.9, sets: 3 },
  /* Hat (Range): distinct from Scarf — wide leaps, high descending sighs, light top-note touches (plain names, no music jargon) */
  bottom1: { name: "Gentle leap up and back", shape: "siren5", rel: [0, 7, 0], dur: 0.86 },
  bottom2: { name: "Easy sigh down", shape: "desc5", rel: [7, 5, 4, 2, 0], dur: 0.68 },
  bottom3: { name: "Gentle leap up and back", shape: "siren5", rel: [0, 7, 0], dur: 0.8 },
  bottom4: { name: "Easy sigh down", shape: "desc5", rel: [7, 5, 4, 2, 0], dur: 0.62 },
  bottom5: { name: "Leap up and step home", shape: "umbrella5", rel: [0, 7, 5, 4, 2, 0], dur: 0.7 },
  bottom6: { name: "Light touch at the top", shape: "siren8", rel: [0, 7, 12, 7, 0], dur: 0.8 },
  bottom7: { name: "Easy sigh down", shape: "desc5", rel: [7, 5, 4, 2, 0], dur: 0.76 },
  bottom8: { name: "Light touch at the top", shape: "siren8", rel: [0, 7, 12, 7, 0], dur: 0.78 },
  bottom9: { name: "Leap up and step home", shape: "umbrella5", rel: [0, 7, 5, 4, 2, 0], dur: 0.72 },
  bottom10: { name: "Spring to the top and back", shape: "echo8", rel: [0, 12, 7, 4, 0], dur: 0.78 },
  bottom11: { name: "To the top, twice", shape: "twice8", rel: [0, 7, 12, 7, 12, 7, 0], dur: 0.7 },
  bottom12: { name: "Spring to the top and back", shape: "echo8", rel: [0, 12, 7, 4, 0], dur: 0.76 },

  /* THE STOPS' OWN DRILLS (the designer, 2026-12-07: 「每一站至少有一種只有這一站才有的練習，名字和地點有關」). One for each
     garment at each of the ten stops, thirty in all: `place` says whose it is, and no other stop's ladder may hold
     it (tests/engine.test.mjs). Each is the garment's own kind of singing (the scarf's quick, the top's long, the
     hat's wide) named after something that is at the stop, and it comes three times in its garment: on the last
     step of each sound (4 "mm", 8 "oo", 12 "ah"), or later where it is too wide for a hum. The notes are mine,
     DRAFT: plain shapes, nothing to memorise. They replace the sea-wave, raindrop and Her-humming drills of
     2026-12-06, which three stops shared under one name. */
  onsen_scarf: { place: "onsen", name: "Water drops", shape: "onsen_scarf", rel: [7, 7, 4, 4, 0], dur: 0.6 },
  onsen_top: { place: "onsen", name: "A long soak", shape: "onsen_top", rel: [2, 0], beats: [1, 3], dur: 1.2 },
  onsen_bottom: { place: "onsen", name: "Steam rising", shape: "onsen_bottom", rel: [0, 4, 7], beats: [1, 1, 2], dur: 0.8 },
  jungle_scarf: { place: "jungle", name: "Bird-call hops", shape: "jungle_scarf", rel: [4, 7, 4, 7, 4, 0], dur: 0.56 },
  jungle_top: { place: "jungle", name: "Down the waterfall", shape: "jungle_top", rel: [7, 4, 0], beats: [2, 1, 3], dur: 1.0 },
  jungle_bottom: { place: "jungle", name: "Monkey swing", shape: "jungle_bottom", rel: [0, 5, 0, 7, 0], dur: 0.7 },
  teaterrace_scarf: { place: "teaterrace", name: "Bamboo clack", shape: "teaterrace_scarf", rel: [0, 2, 4, 5, 7, 0], dur: 0.6 },
  teaterrace_top: { place: "teaterrace", name: "A slow pour", shape: "teaterrace_top", rel: [5, 4, 2, 0], beats: [1, 1, 1, 2], dur: 1.05 },
  teaterrace_bottom: { place: "teaterrace", name: "Over the tea rows", shape: "teaterrace_bottom", rel: [0, 12, 11, 9, 7, 5, 4, 2, 0], dur: 0.62 },
  shrine_scarf: { place: "shrine", name: "Up the torii steps", shape: "shrine_scarf", rel: [0, 2, 4, 5, 7, 9, 7, 5, 4, 2, 0], dur: 0.52 },
  shrine_top: { place: "shrine", name: "A falling maple leaf", shape: "shrine_top", rel: [7, 4, 5, 2, 4, 0], beats: [1, 1, 1, 1, 1, 3], dur: 0.95 },
  shrine_bottom: { place: "shrine", name: "Ring the shrine bell", shape: "shrine_bottom", rel: [0, 12, 7, 12, 0], dur: 0.8 },
  bookterrace_scarf: { place: "bookterrace", name: "Turning pages", shape: "bookterrace_scarf", rel: [0, 4, 2, 5, 4, 7], dur: 0.56 },
  bookterrace_top: { place: "bookterrace", name: "The owl’s long hoot", shape: "bookterrace_top", rel: [4, 4, 0], beats: [1, 1, 3], dur: 0.95 },
  bookterrace_bottom: { place: "bookterrace", name: "Gull over the sea arch", shape: "bookterrace_bottom", rel: [0, 7, 4, 12, 7, 4, 0], dur: 0.74 },
  sunflower_scarf: { place: "sunflower", name: "Bumblebee loops", shape: "sunflower_scarf", rel: [0, 2, 4, 2, 4, 5, 7, 5, 4, 2, 0], dur: 0.55 },
  sunflower_top: { place: "sunflower", name: "A long note in the breeze", shape: "sunflower_top", rel: [0, 2, 0], beats: [3, 1, 2], dur: 1.0 },
  sunflower_bottom: { place: "sunflower", name: "Turn to the sun", shape: "sunflower_bottom", rel: [0, 2, 4, 5, 7, 12], beats: [1, 1, 1, 1, 1, 2], dur: 0.64 },
  rainyeaves_scarf: { place: "rainyeaves", name: "Raindrops on the eaves", shape: "rainyeaves_scarf", rel: [0, 3, 5, 7, 5, 3, 0], dur: 0.62 },
  rainyeaves_top: { place: "rainyeaves", name: "Down the rain chain", shape: "rainyeaves_top", rel: [7, 5, 3, 2, 0], beats: [1, 1, 1, 1, 4], dur: 0.98, sets: 3 },
  rainyeaves_bottom: { place: "rainyeaves", name: "Frog hops", shape: "rainyeaves_bottom", rel: [0, 3, 0, 7, 0, 12, 0], dur: 0.66 },
  harbourmarket_scarf: { place: "harbourmarket", name: "Flip the takoyaki", shape: "harbourmarket_scarf", rel: [0, 4, 7, 12, 7, 12, 7, 4, 0], dur: 0.55 },
  harbourmarket_top: { place: "harbourmarket", name: "A string of lanterns", shape: "harbourmarket_top", rel: [7, 4, 0, 4, 7], dur: 1.2 },
  harbourmarket_bottom: { place: "harbourmarket", name: "The ferry’s horn", shape: "harbourmarket_bottom", rel: [7, 0, -5, 0], beats: [1, 1, 2, 1], dur: 0.8 },
  kitevalley_scarf: { place: "kitevalley", name: "Pinwheel spin", shape: "kitevalley_scarf", rel: [0, 4, 7, 4, 7, 12, 7, 12, 7, 4, 0], dur: 0.5 },
  kitevalley_top: { place: "kitevalley", name: "A long glide", shape: "kitevalley_top", rel: [9, 7, 4, 2, 0], beats: [3, 1, 1, 1, 2], dur: 0.85, sets: 3 },
  kitevalley_bottom: { place: "kitevalley", name: "Let the kite up", shape: "kitevalley_bottom", rel: [0, 7, 12, 14, 12, 7, 0], dur: 0.74 },
  /* the station's three are the three lines of her song; the hat's is the row sung at the ending (FINALE_MELODIES.station) */
  station_scarf: { place: "station", name: "Her tune, humming along", shape: "station_scarf", rel: [0, 2, 4, 7, 4, 2, 0], dur: 0.6 },
  station_top: { place: "station", name: "Her tune, the long line", shape: "station_top", rel: [4, 0, 2, 4, 7, 4, 0], beats: [1, 1, 1, 1, 1, 1, 2], dur: 0.94, sets: 3 },
  station_bottom: { place: "station", name: "Her tune, the last row", shape: "station_bottom", rel: [7, 4, 2, 0, 2, 4, 7, 0], dur: 0.72, sets: 3 },
};
export const DRILL_CARD = {
  arc: ["One smooth curve.", "Sing it on one breath, up and back, like drawing a small hill."],
  arpud: ["Up and back on one breath.", "Don’t stop at the top. Turn round and come home the way you came."],
  climb5: ["Keep it easy all the way up.", "The same hill each round, one step higher. If it gets tight, sing softer, not harder."],
  arp8: ["The whole height in one go.", "Four notes up and the same way down. Let the top one be the lightest."],
  arptop: ["Land on the top and stay a moment.", "Sing the high note three times, lightly, without pushing. Then come home the way you went up."],
  arp8twice: ["Twice to the top without a stop.", "The same arch two times on one breath. Keep the second one as light as the first."],
  long: ["Find the note and stay.", "Breathe in low, start gently, and let the sound run to the end without pushing."],
  sway: ["Lean a step away and come back.", "Three slow notes on one breath, the last one long. Move as little as a boat on still water."],
  sway2: ["Lean up, lean down, come home.", "A step above, home, a step below, home, on one breath. Keep the middle note where it was."],
  stay3: ["Arrive, then stay.", "Two slow steps up and a long note at the top. Save half your breath for the last one."],
  rest3: ["Come down and settle.", "Two slow steps down, then rest on the low note until it is quite still."],
  wave: ["One slow wave, one breath.", "Up four steps and back with no gap between the notes. Pour them together; rest on the last."],
  stay5: ["Five slow steps, and hold the view.", "Walk up without hurrying and stay long on the top note. Short of breath? Start quieter."],
  rest5: ["Over the top, and down to rest.", "Touch the note above, then spend your breath evenly all the way down to a long, still rest."],
  scale8: ["The whole staircase, slowly.", "Eight even steps up on one breath. Keep every step the same size and the same loudness."],
  scale8down: ["All the way down, and rest.", "Eight even steps down. Don’t let the notes sag as you go; land on the last one and stay."],
  siren5: ["A gentle five-step lift.", "Float up to the fifth like a soft yawn, then glide right back down."],
  desc5: ["Start high, sigh down.", "Begin lightly on the top note and let your voice cascade downhill effortlessly."],
  umbrella5: ["Lift up, then coast home.", "Jump lightly to the fifth, then step gently down each note on one smooth breath."],
  siren8: ["Touch the top lightly.", "Rise through the fifth to the octave like a floating feather, then glide back."],
  echo8: ["Leap to the summit.", "Spring straight up to the octave without pushing, then float back through the chord."],
  twice8: ["Touch the top, and once more.", "Up to the top, half-way down, and up again. The second touch should be as light as the first."],
  onsen_scarf: ["Plink, plink, down the rocks.", "Two short notes on each stone, light as drops of water. Don’t hold them; let each one fall."],
  onsen_top: ["Ease in, then stay.", "One note to step into the water, then sink onto the long one. Let it last, like a sigh."],
  onsen_bottom: ["Float up and hang there.", "Two skips up, then stay on the top note like steam over the water. Don’t push; let it rise."],
  jungle_scarf: ["Answer the birds.", "Two quick chirps up and back, then hop home. Short and bright, like a call from a branch."],
  jungle_top: ["Stand at the top, then pour down.", "Hold the high note, slip through the middle, and let the low one spread like the pool below."],
  jungle_bottom: ["Swing out, then swing further.", "A small swing up and back, then a bigger one. Let go at the top; don’t grab the high note."],
  teaterrace_scarf: ["Fill, fill, fill, clack.", "Climb step by step like the bamboo filling with water, then drop straight home in one go."],
  teaterrace_top: ["Pour without spilling.", "Four slow steps down on one breath, as even as tea from the kettle. Rest on the last one."],
  teaterrace_bottom: ["One leap up, then walk the rows down.", "Spring lightly to the top, then come down every step of the hill without hurrying."],
  shrine_scarf: ["Up under the gates and back.", "One light step for each gate, one past the top, and down again. Keep your feet quick and quiet."],
  shrine_top: ["Drift down, side to side.", "A leaf never falls straight. Slide down, lift a little, slide again, and settle long."],
  shrine_bottom: ["Ring it twice, clear and light.", "Leap up like pulling the bell rope, let it swing down, ring once more. Ring; don’t shout."],
  bookterrace_scarf: ["Skip ahead, step back, read on.", "A skip up, a step back, again and again, like flicking through a book. Keep each turn crisp."],
  bookterrace_top: ["Hoo, hoo, hooo.", "Two short calls on one note, then a long low one, round and quiet. It’s a bookshop."],
  bookterrace_bottom: ["Glide up, dip, glide higher.", "Ride up to the middle, dip a little, then soar to the top and come down in three easy glides."],
  sunflower_scarf: ["Loop from flower to flower.", "Up three, back one, up again, then all the way home. Small, busy notes; let them hum."],
  sunflower_top: ["Hold steady while the wind leans on you.", "A long note, a small lift when the breeze comes, and back. She held long notes here."],
  sunflower_bottom: ["Climb the stalk, then lift your face.", "Five easy steps up, then one light leap to the top, and stay there a moment in the light."],
  rainyeaves_scarf: ["A rainy colour.", "The second note sits a little lower and sadder than you expect. Let the drops fall evenly."],
  rainyeaves_top: ["One slow drop at a time.", "Come down link by link in the rainy colour, and let the last note pool at the bottom."],
  rainyeaves_bottom: ["Each hop a little bigger.", "A small hop, a middle one, a big one, landing each time on the same lily pad. Spring up."],
  harbourmarket_scarf: ["Up, toss, toss, down.", "Skip to the top, flick it twice like Chef Shiba’s wrist, skip home. Quick hands, light notes."],
  harbourmarket_top: ["Hang each one and let it glow.", "Five long notes on a sagging line, down to the middle and up. Give each the same light."],
  harbourmarket_bottom: ["Low and round, across the water.", "Step down to home, drop to the horn’s low note, let it sound. Low notes want less air."],
  kitevalley_scarf: ["Spin, and spin higher.", "Two skips up, one back, up to the top, round again and home. The wind turns it; stay light."],
  kitevalley_top: ["Jump, then float.", "Hold the high note like the flying squirrel’s leap, then drift down slowly and land soft."],
  kitevalley_bottom: ["Up, and a little more string.", "Rise to the top, let out one more step above it, reel back in. She sang her highest here."],
  station_scarf: ["The start of her tune.", "The little phrase she hummed while knitting. Sing it easy, like remembering."],
  station_top: ["Her tune, slowly.", "The middle of her song on one long breath. No hurry: she never knitted fast."],
  station_bottom: ["The row she never finished.", "The whole last line of her song. You will need it at the end of the line."],
};
/* the drill's card and whether it has been met go by its shape: a shape met once is met (2026-11-28) */
export const drillKey = (d) => (d && (d.shape || d.id)) || null;
export const drillCard = (id) => { const c = DRILL_CARD[id]; return c ? { goal: c[0], how: c[1] } : null; };
for (const [id, d] of Object.entries(DRILL)) d.id = id;

const LADDER_OF = { scarf: [...Array(12)].map((_, i) => `scarf${i + 1}`), top: [...Array(12)].map((_, i) => `top${i + 1}`), bottom: [...Array(12)].map((_, i) => `bottom${i + 1}`) };
export const LADDERS = Object.fromEntries(["morning", "golden", "night"].flatMap((t) => ["scarf", "top", "bottom"].map((z) => [`${t}.${z}`, [...LADDER_OF[z]]])));
export const LADDER_KEYS = Object.keys(LADDERS);
export const ladderKey = (zoneId, timeId) => { const k = `${timeId}.${zoneId}`; return LADDERS[k] ? k : LADDERS[`golden.${zoneId}`] ? `golden.${zoneId}` : "golden.scarf"; };
export const LADDER_HOW = Object.fromEntries(["morning", "golden", "night"].flatMap((t) => [
  [`${t}.scarf`, "crisp hopping patterns, light and nimble"],
  [`${t}.top`, "long held notes, slow steps that end on a stay, slow scales"],
  [`${t}.bottom`, "fifth & octave sirens and light descending sighs"],
]));

/* 10-Place 4-Act Vocal Progression:
   Act 1 (Places 1-2: onsen, jungle)                           -> gentle 1-2 set foundation
   Act 2 (Places 3-5: teaterrace, shrine, bookterrace)         -> 3-set climbs & descending sighs
   Act 3 (Places 6-8: sunflower, rainyeaves, harbourmarket)    -> the top sung again and again, the rainy colour (3-4 sets)
   Act 4 (Places 9-10: kitevalley, station)                    -> her highest notes, then her song (4 sets)
   What a stop sings is its own ladder (PLACE_LADDERS below); the stage only says how many sets (drills.js ruleOf). */
export const PLACE_STAGE = {
  onsen: 1, jungle: 1,
  teaterrace: 2, shrine: 2, bookterrace: 2,
  sunflower: 3, rainyeaves: 3, harbourmarket: 3,
  kitevalley: 4, station: 4,
  /* the stops being tried after the station (2026-12-07): as much to sing as the stops they may one day stand among */
  lighthouse: 3, dyeriver: 3, woolhill: 3, moonhill: 4, sakurabridge: 4,
};
export const stageOf = (placeId) => PLACE_STAGE[placeId] || 1;

/* THE LADDERS, DEALT AGAIN 2026-12-07 (the designer: 「請重新製作和assign所有的drill」, after the play test found the first two
   stops singing the same thirty-six steps and the next three another same thirty-six). Every stop has its own
   ladder for each garment now: the garment's shapes in an order of its own, and the stop's own drill (`S`) three
   times, or more at the station, whose own drills are her song. `1` to `4` are a stage's plain ladders, without
   any stop's own drill: the stops being tried sing these (Dev tools, Review stops). */
const lad = (prefix, own, steps) => steps.map((k) => (k === "S" ? own : `${prefix}${k}`));
const S = "S";
const PLACE_LADDERS = {
  1: {
    scarf: lad("scarf", null, [1, 2, 1, 2, 3, 4, 3, 4, 5, 2, 5, 6]),
    top: lad("top", null, [1, 2, 2, 3, 3, 4, 5, 6, 5, 7, 6, 8]),
    bottom: lad("bottom", null, [1, 2, 1, 2, 3, 4, 3, 5, 4, 5, 6, 6]),
  },
  2: {
    scarf: lad("scarf", null, [1, 2, 3, 4, 5, 6, 7, 8, 5, 6, 7, 8]),
    top: lad("top", null, [2, 3, 4, 5, 6, 7, 8, 9, 10, 8, 9, 11]),
    bottom: lad("bottom", null, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 9, 10]),
  },
  3: {
    scarf: lad("scarf", null, [2, 4, 5, 6, 7, 8, 9, 10, 11, 10, 11, 12]),
    top: lad("top", null, [3, 4, 6, 7, 9, 10, 11, 12, 13, 10, 12, 13]),
    bottom: lad("bottom", null, [2, 4, 5, 6, 7, 8, 9, 10, 8, 10, 11, 12]),
  },
  4: {
    scarf: lad("scarf", null, [4, 5, 6, 7, 8, 9, 10, 11, 12, 10, 11, 12]),
    top: lad("top", null, [4, 9, 10, 11, 12, 13, 10, 11, 12, 13, 12, 13]),
    bottom: lad("bottom", null, [4, 6, 8, 9, 10, 11, 12, 10, 11, 12, 11, 12]),
  },
  /* Act 1: short shapes, one set, then two */
  onsen: {
    scarf: lad("scarf", "onsen_scarf", [1, 2, 1, S, 3, 2, 5, S, 4, 3, 5, S]),
    top: lad("top", "onsen_top", [1, 2, 3, S, 5, 4, 6, S, 7, 5, 6, S]),
    bottom: lad("bottom", "onsen_bottom", [1, 2, 1, S, 3, 4, 5, S, 4, 5, 6, S]),
  },
  jungle: {
    scarf: lad("scarf", "jungle_scarf", [2, 3, 4, S, 5, 4, 6, S, 7, 6, 5, S]),
    top: lad("top", "jungle_top", [2, 3, 5, S, 4, 7, 8, S, 6, 8, 9, S]),
    bottom: lad("bottom", "jungle_bottom", [2, 1, 4, S, 3, 5, 6, S, 5, 7, 6, S]),
  },
  /* Act 2: three sets from step 5; the whole climbs, the first slow scale */
  teaterrace: {
    scarf: lad("scarf", "teaterrace_scarf", [1, 2, 3, S, 5, 6, 7, S, 8, 5, 6, S]),
    top: lad("top", "teaterrace_top", [2, 3, 4, S, 5, 6, 8, S, 9, 7, 10, S]),
    bottom: lad("bottom", "teaterrace_bottom", [1, 2, 3, 5, 6, S, 7, 8, S, 9, 10, S]),
  },
  shrine: {
    scarf: lad("scarf", "shrine_scarf", [3, 4, 1, S, 6, 7, 8, S, 5, 6, 7, S]),
    top: lad("top", "shrine_top", [3, 4, 5, S, 6, 8, 9, S, 10, 7, 11, S]),
    bottom: lad("bottom", "shrine_bottom", [2, 3, 4, 6, S, 5, 8, S, 9, 10, 8, S]),
  },
  bookterrace: {
    scarf: lad("scarf", "bookterrace_scarf", [2, 1, 4, S, 7, 8, 5, S, 6, 7, 8, S]),
    top: lad("top", "bookterrace_top", [2, 4, 7, S, 8, 9, 10, S, 11, 12, 10, S]),
    bottom: lad("bottom", "bookterrace_bottom", [3, 4, 1, 5, 8, S, 9, 10, S, 7, 10, S]),
  },
  /* Act 3: two sets from the start, four by the end; the top notes sung again and again, the rainy colour */
  sunflower: {
    scarf: lad("scarf", "sunflower_scarf", [3, 4, 5, S, 6, 7, 8, S, 10, 11, 9, S]),
    top: lad("top", "sunflower_top", [3, 4, 6, S, 9, 10, 7, S, 11, 12, 13, S]),
    bottom: lad("bottom", "sunflower_bottom", [2, 3, 5, 6, S, 8, 9, S, 10, 11, 12, S]),
  },
  rainyeaves: {
    scarf: lad("scarf", "rainyeaves_scarf", [2, S, 4, 5, 6, S, 7, 8, S, 10, 11, S]),
    top: lad("top", "rainyeaves_top", [3, S, 5, 8, S, 10, 11, 12, S, 9, 13, S]),
    bottom: lad("bottom", "rainyeaves_bottom", [2, 3, S, 6, 5, S, 9, 10, S, 11, 12, S]),
  },
  harbourmarket: {
    scarf: lad("scarf", "harbourmarket_scarf", [3, 4, 5, S, 6, 7, 8, S, 10, 11, 12, S]),
    top: lad("top", "harbourmarket_top", [4, 6, 7, S, 9, 10, 11, S, 12, 13, 10, S]),
    bottom: lad("bottom", "harbourmarket_bottom", [3, 4, 5, S, 8, 9, 10, S, 11, 12, 9, S]),
  },
  /* Act 4: four sets from step 4; her highest notes, then her song */
  kitevalley: {
    scarf: lad("scarf", "kitevalley_scarf", [4, 5, 6, 7, S, 8, 9, S, 10, 11, 12, S]),
    top: lad("top", "kitevalley_top", [4, 9, 10, S, 11, 12, S, 13, 10, 12, 13, S]),
    bottom: lad("bottom", "kitevalley_bottom", [4, 6, 5, S, 9, 10, S, 11, 12, 8, 11, S]),
  },
  station: {
    scarf: lad("scarf", "station_scarf", [4, S, 6, S, 8, 9, 10, S, 11, S, 12, S]),
    top: lad("top", "station_top", [4, S, 9, S, 10, 11, 12, S, 13, S, 12, S]),
    bottom: lad("bottom", "station_bottom", [4, S, 6, S, 8, 9, 10, S, 11, S, 12, S]),
  },
};
/* the stop whose own drill this is, or null: the garment sheet and the drill's card say so */
export const drillPlace = (d) => (d && d.place) || null;

export function ladderFor(zoneId, timeId = "morning", placeId = null) {
  const z = ZONE_IDS.includes(zoneId) ? zoneId : "scarf";
  /* Honour custom dev drill editor overrides when present */
  const key = ladderKey(zoneId, timeId);
  const baseDefault = BUILT_IN?.ladders?.[key];
  const edited = baseDefault && JSON.stringify(LADDERS[key]) !== JSON.stringify(baseDefault);
  if (edited || !placeId) return LADDERS[key].map((id) => DRILL[id]);
  const spec = PLACE_LADDERS[placeId] || PLACE_LADDERS[stageOf(placeId)] || PLACE_LADDERS[2];
  return (spec[z] || LADDER_OF[z]).map((id) => DRILL[id] || DRILL.scarf1);
}
export const drillAt = (zoneId, timeId, step, placeId = null) => ladderFor(zoneId, timeId, placeId)[Math.max(1, Math.min(STEPS, step)) - 1];

/* The drill editor (dev tools, the designer 2026-11-14): the designer moves and edits drills on the phone. The edits live in the
   save (S.dev.drillEdits) and are laid over the tables above when the game starts and after every change, so
   everything that reads DRILL / LADDERS sees them. Shape: { ladders: { "morning.scarf": [twelve ids] }, drills:
   { id: { name, rel, dur } } }. Nothing here is graded differently. A `climb` saved by an older editor is dropped
   (the step decides the sets), and so is a ladder saved under a garment or a time of day alone, from before there
   were nine. */
const clone = (o) => JSON.parse(JSON.stringify(o));
const BUILT_IN = { drills: clone(DRILL), ladders: clone(LADDERS) };
export const builtInDrills = () => clone(BUILT_IN);
export const DRILL_LIMITS = { notes: 16, low: -12, high: 24, span: 19, durMin: 0.3, durMax: 8 };

/* One drill from untrusted input (a save, or text pasted into the editor); null when it cannot be sung. */
export function cleanDrill(d) {
  if (!d || typeof d !== "object") return null;
  const L = DRILL_LIMITS, dur = Number(d.dur);
  if (!(dur >= L.durMin && dur <= L.durMax)) return null;
  const name = String(d.name ?? "").trim().slice(0, 40) || "Drill";
  if (!Array.isArray(d.rel) || !d.rel.length || d.rel.length > L.notes) return null;
  const rel = d.rel.map(Number);
  if (rel.some((r) => !Number.isInteger(r) || r < L.low || r > L.high)) return null;
  if (Math.max(...rel) - Math.min(...rel) > L.span) return null;
  const out = { name, rel, dur };
  if (typeof d.shape === "string" && /^[a-z0-9_]{1,24}$/.test(d.shape)) out.shape = d.shape;
  if (Number.isInteger(d.sets) && d.sets >= 1 && d.sets <= 5) out.sets = d.sets;
  /* how many places each note takes (the top's held notes): kept only where it fits the notes */
  if (Array.isArray(d.beats) && d.beats.length === rel.length && d.beats.every((b) => Number.isInteger(b) && b >= 1 && b <= 4)) out.beats = [...d.beats];
  if (typeof d.place === "string" && /^[a-z]{1,24}$/.test(d.place)) out.place = d.place;
  return out;
}
/* The whole set of edits, cleaned: anything that does not fit is dropped, never half applied. */
export function cleanDrillEdits(e) {
  const out = { ladders: {}, drills: {} };
  if (!e || typeof e !== "object") return out;
  for (const [id, d] of Object.entries(e.drills || {})) {
    const c = /^[a-z0-9_]{1,24}$/.test(id) ? cleanDrill(d) : null;
    if (c) out.drills[id] = c;
  }
  const known = (id) => typeof id === "string" && (id in out.drills || id in BUILT_IN.drills);
  /* a ladder that names a drill that is gone (the 108 drills of before 2026-11-28) is dropped whole */
  for (const t of LADDER_KEYS) {
    const l = e.ladders?.[t];
    if (Array.isArray(l) && l.length === STEPS && l.every(known)) out.ladders[t] = [...l];
  }
  return out;
}
export const drillEditCount = (e) => Object.keys(e?.ladders || {}).length + Object.keys(e?.drills || {}).length;
/* Lay the edits over the built-in tables (null = back to the built-in ones). Returns what was applied. */
export function applyDrillEdits(e) {
  const c = cleanDrillEdits(e), base = clone(BUILT_IN);
  for (const k of Object.keys(DRILL)) delete DRILL[k];
  Object.assign(DRILL, base.drills, clone(c.drills));
  for (const [id, d] of Object.entries(DRILL)) d.id = id;
  for (const t of LADDER_KEYS) LADDERS[t] = c.ladders[t] || base.ladders[t];
  return c;
}

/* Natural vocal warm-up vowel progression within each 12-step garment:
   Steps 1–4 = "mm" (gentle closed hum), Steps 5–8 = "oo" (focused placement), Steps 9–12 = "ah" (open resonance).
   When step is omitted, falls back cleanly to the time-of-day vowel (morning: mm, golden: oo, night: ah). */
export const SOUNDS = {
  scarf: { cat: "Scarf cat", syl: { morning: "mm", golden: "oo", night: "ah" } },
  top: { cat: "Top cat", syl: { morning: "mm", golden: "oo", night: "ah" } },
  bottom: { cat: "Hat cat", syl: { morning: "mm", golden: "oo", night: "ah" } },
};
export const MOUTH = { mm: "mm", oo: "oo", noo: "oo", woo: "oo", ee: "ee", wee: "ee", ah: "ah", yah: "ah", nah: "ah", la: "ah", nay: "ay" };
export function sylFor(zoneId, timeId = "morning", step = null) {
  if (Number.isFinite(step) && step >= 1) return step <= 4 ? "mm" : step <= 8 ? "oo" : "ah";
  return (SOUNDS[zoneId] || SOUNDS.bottom).syl[timeId] || "mm";
}

/* The judge: the twelve faces it learns in the first garment (design doc section 2). */
export const TUTORIAL_FACES = [
  { id: "ear-flick", name: "Ear flick" }, { id: "brow", name: "One eyebrow up" }, { id: "slow-blink", name: "Slow blink" },
  { id: "nostrils", name: "Flared nostrils" }, { id: "head-tilt", name: "Head tilt" }, { id: "smirk", name: "Smirk" },
  { id: "slow-clap", name: "Slow clap" }, { id: "tear", name: "A single tear" }, { id: "nod", name: "Nod" },
  { id: "score10", name: "Holds up a 10" }, { id: "applause", name: "Wild applause" }, { id: "content-sleep", name: "Dozes off, content" },
];
/* What the judge does at the end of every note: three faces, one per level (the designer, 2026-11-13). The learned
   faces above are for the end of a take in which every note landed. */
export const NOTE_FACE = { good: "pleased", mid: "hmm", off: "oops" };
export const NOTE_WORD = { good: "On the note", mid: "Close", off: "Off the note" };
export const NOTE_GLYPH = { good: "✓", mid: "~", off: "?" };

/* Places open one after another, never by the calendar (the designer, 2026-11-23: "remove the time based mechanics for good.
   And just change the location to be unlocked once the user finishes"; of the board's ways the designer chose "when the
   morning is finished", 2026-11-24): the next place opens when the three garments of OPEN_AFTER are on at the place
   before it. New players always start at place 1. Until then a place opened on the 1st of each month from
   CALENDAR_LAUNCH, which state.js reads once more, to keep open what a save already had open.
   The calendar keeps one thing, and it is never in the way: a visit. In January the New Year's guests come to see
   the judge (it used to be a whole place, the one that opened in January, where guests wrapped instead of cats).
   While they are here any of them may sing any garment at any place, and the pictures are dressed for the New
   Year; a player who does nothing about it loses nothing. How a visit works is DRAFT (docs/later.md).
   SWITCHED OFF (the designer, 2026-11-27: "remove new year visit for now"): VISIT_MONTHS is empty, so no month brings a
   visit: no letter, no row in Places, no lanterns, no guests in "Who sings", and the dragon is nowhere. Everything
   that makes a visit is still here and in state.js; `{ 1: "newyear" }` brings January's back, and the tests still
   run the whole visit with that value. */
export const OPEN_AFTER = "morning";
export const CALENDAR_LAUNCH = { year: 2026, month: 11 };
export const VISIT_MONTHS = {};
export const VISITORS = { newyear: ["dachshund", "otter", "ferret", "dragon"] };

/* lines: one postcard sentence per time. The design doc gave one line per place; the other two are DRAFT.
   letter: the two-line invitation that arrives when the place opens (DRAFT except the doc's example format). */
/* The 10-Stop Canon Story Order (The Knitter's Line):
   Hot Spring -> Jungle -> Campsite -> Back of the Bus -> Library -> Beach -> Rainy Rooftop -> Night Market -> Snowy Cable Car -> Train Station.
   Each stop has a friend who knew the Old Lady and hands the story baton forward to the next stop. */
export const PLACES = [
  { id: "onsen", name: "Hot spring", at: "at the hot spring", seat: "the stone rim, feet in the water", hit: "a water drop, plink", miss: "a plop",
    friend: "Snow Monkey Elder",
    lines: { morning: "The mist hasn't lifted. It's already soaking.", golden: "It didn't say the water was too hot. It soaked.", night: "It didn't say the water was too hot. It fell asleep." },
    letter: ["The hot-spring monkeys invite the judge to soak its feet.", "They say the stone rim is warm, and the birds up the path still hum her chorus."],
    nextHook: "The snow monkey points up the bamboo path: “Those birds still sing the chorus she taught them.”" },
  { id: "jungle", name: "Jungle", at: "in the jungle", seat: "a mossy log", hit: "a bird's chirp", miss: "a monkey's hoot",
    friend: "Canopy Songbirds",
    lines: { morning: "The birds were up first. It let them sing.", golden: "Sunlight through the leaves. It stayed on the log.", night: "The jungle is loud at night. It is not." },
    letter: ["The jungle birds invite the judge to sit on their mossy log.", "They still remember the second line she used to hum while knitting."],
    nextHook: "The songbirds nod toward the emerald hills: “The tea-sipping tanuki boiled the kettle — it kept something of hers.”" },
  { id: "teaterrace", name: "Tea Terraces", at: "at the misty tea terraces", seat: "a bamboo garden bench", hit: "a bamboo water clack", miss: "a rustle of leaves",
    friend: "Tea-Sipping Tanuki",
    lines: { morning: "Mist over the tea rows. The kettle is already warm.", golden: "Amber light on the bamboo. It took a slow sip.", night: "Fireflies in the tea bushes. It stayed past dusk." },
    letter: ["The tea-sipping tanuki invites the judge to the bamboo terraces.", "It says every dropped stitch deserves a quiet cup of matcha."],
    nextHook: "The tanuki points up the vermilion ridge: “Follow the red torii steps — the shrine fox kept her charm.”" },
  { id: "shrine", name: "Torii Shrine", at: "at the thousand torii steps", seat: "a vermilion shrine bench", hit: "a shrine bell ring", miss: "a fluttering maple leaf",
    friend: "Shrine Kitsune",
    lines: { morning: "Autumn leaves on the steps. The fox didn't blink.", golden: "Red gates in low sun. It rang the bell once.", night: "Stone lanterns along the path. It waited quietly." },
    letter: ["The white shrine fox invites the judge beneath the thousand red gates.", "She hung a small wooden prayer here last autumn — your name is on the ribbon."],
    nextHook: "The kitsune bows toward the coast: “Down by the sea is her quiet arch bookshop — the only one that lets you sing.”" },
  { id: "bookterrace", name: "Sea Bookshop", at: "at the seaside arch bookshop", seat: "a walnut reading bench", hit: "a page turning", miss: "a gentle owl hoot",
    friend: "Spectacled Owl",
    lines: { morning: "The arch window opens to the sea. It was first in.", golden: "Sunset across the bookshelves. Still on page one.", night: "The brass lamp is warm. The owl dozed off first." },
    letter: ["The spectacled bookshop owl invites the judge beside the ocean arch.", "Quiet, please. Singing excepted."],
    nextHook: "Inside her overdue book ‘How to Cast Off’ — bookmark still on page one — sits a pressed sunflower petal from the windmill hill." },
  { id: "sunflower", name: "Sunflower Hill", at: "on sunflower windmill hill", seat: "a country garden bench", hit: "a wooden windmill creak", miss: "a bumblebee buzz",
    friend: "Straw-Hat Hedgehog",
    lines: { morning: "Big summer clouds. The windmill turns slowly.", golden: "Honey light across the sunflowers. It stayed still.", night: "The hill is quiet under stars. The barn lamp glows." },
    letter: ["A straw-hat hedgehog invites the judge to the sunflower windmill hill.", "She used to hold long notes against the summer breeze here."],
    nextHook: "Beyond the far ridge, rain clouds gather over the coastal eaves — where a leaf-umbrella frog waits for you." },
  { id: "rainyeaves", name: "Rainy Eaves", at: "under the hydrangea rainy eaves", seat: "a cedar verandah bench", hit: "a copper raindrop", miss: "a soft frog croak",
    friend: "Leaf-Umbrella Frog",
    lines: { morning: "Still raining down the copper chain. It's in no hurry.", golden: "A sun-shower over the hydrangeas. It forgot to count drops.", night: "Town lights shimmer through the mist. It stayed dry." },
    letter: ["The leaf-umbrella frog invites the judge under the cedar eaves.", "It has listened to every rainy chorus along the harbour — and kept something safe."],
    nextHook: "The frog nods toward warm lantern light below the hill: “Ask Chef Shiba at the night market pier. He knew her thirty years.”" },
  { id: "harbourmarket", name: "Night Market", at: "at the lantern night market pier", seat: "a harbour pier bench", hit: "a sizzling takoyaki flip", miss: "a lantern swaying",
    friend: "Takoyaki Chef Shiba",
    lines: { morning: "The lanterns are up early. It claimed the bench first.", golden: "Steam rising off the stalls. It watched without blinking.", night: "Lanterns reflected in the harbour. It's still sitting." },
    letter: ["Chef Shiba invites the judge to the lantern-lit harbour pier.", "He recognized those unfinished knitted rows from across the bustling street."],
    nextHook: "Chef Shiba smiles through the steam: “Her hands could barely hold the needles last winter. Cross the cloud suspension bridge — the end of the line is just ahead.”" },
  { id: "kitevalley", name: "Kite Valley", at: "on the cloud suspension bridge", seat: "a timber bridge bench", hit: "a bamboo pinwheel whirl", miss: "a gust over the valley",
    friend: "Cloud Momonga",
    lines: { morning: "Sea of clouds below the planks. The kites are already up.", golden: "Rose-gold clouds under the red bridge towers. It sat tall.", night: "Starlight over the valley. The kites rest in the wind." },
    letter: ["A goggled cloud flying squirrel invites the judge onto the suspension bridge.", "She used to sing her highest notes out over the clouds from here."],
    nextHook: "Beyond the cloud valley lies a quiet wooden platform and a red postbox — the end of the line." },
  { id: "station", name: "Train station", at: "at the train station", seat: "a platform bench", hit: "the conductor's bell", miss: "a sigh of steam",
    friend: "The Station Master",
    lines: { morning: "The first train is in. It isn't getting on.", golden: "A quiet bench by the tracks. It waits without asking.", night: "The last train left. It kept the bench." },
    letter: ["The station master invites the judge to the bench by the tracks.", "He has kept one last letter for you since last winter."],
    nextHook: "The station master sits beside the bench and opens his pouch — every postcard you wrote her is inside, along with her final letter." },
  /* Five more stops, being tried (the designer, 2026-12-07: 「請你先把他們在遊戲裡面放在車站後面」; docs/place-playbook.md). the designer
     has not settled which stops the journey has, so these stand after the station for now (`trial`): each opens
     when the one before is done, like any stop, and the story's ending stays at the station. Each is a place on her
     line too: where her song went out to sea, where her blue came from, her wool, her count, and the tune itself. */
  { id: "lighthouse", name: "Lighthouse Cape", at: "at the lighthouse cape", seat: "the stone lookout terrace", hit: "a buoy bell, clear over the water", miss: "a wave folding on the rocks", trial: true,
    friend: "Keeper Seal",
    lines: { morning: "The lamp is out. It watches the boats anyway.", golden: "The sea turned to gold. It didn't wave.", night: "The beam went round. It counted along." },
    letter: ["The keeper seal invites the judge up to the lamp on the cape.", "She used to sing to the night boats from here — the light blinked back in her time."],
    nextHook: "The seal tips its cap inland: “That blue she always wore? Ask the crab down at the dyer's river.”" },
  { id: "dyeriver", name: "Indigo River", at: "by the indigo river", seat: "the dyer's wooden deck", hit: "a harp string, like light on water", miss: "a wet cloth, slapped once", trial: true,
    friend: "Dyer Crab",
    lines: { morning: "Blue cloth, still drying. It kept its paws clean.", golden: "The river ran gold over blue. It watched it go.", night: "A light in the dye house. It sat outside." },
    letter: ["The dyer crab invites the judge to the deck by the indigo river.", "Every blue in her winter line was dipped here — it still keeps her colour card."],
    nextHook: "The crab holds up a snipped strand: “The blue is mine. The wool came down from the hill — ask the ewe.”" },
  { id: "woolhill", name: "Wool Hill", at: "on the wool hill", seat: "the mown grass by the barn", hit: "a sheep bell on the hill", miss: "a bleat, far off", trial: true,
    friend: "Knitting Ewe",
    lines: { morning: "Wind over the grass. The ewe is already knitting.", golden: "Long shadows on the hill. It counted sheep and stayed awake.", night: "One window lit in the barn. It kept the ewe company." },
    letter: ["The knitting ewe invites the judge up to the red barn on the hill.", "Her winter wool was shorn here — the ewe has kept her dropped row warm ever since."],
    nextHook: "The ewe nods toward the ridge: “She never could keep count. The rabbit on the moon-viewing hill kept it for her.”" },
  { id: "moonhill", name: "Moon-Viewing Hill", at: "on the moon-viewing hill", seat: "the wooden viewing deck", hit: "a rice-cake pound, right on the beat", miss: "the mallet, a soft miss", trial: true,
    friend: "Moon Rabbit",
    lines: { morning: "Pale sky, silver grass. The mallet is resting.", golden: "The ridge went amber. It waited for the moon.", night: "One pound, one stitch. It nodded in time." },
    letter: ["The moon rabbit invites the judge to the viewing deck on the ridge.", "It pounded the beat while she counted her rows: one pound, one stitch."],
    nextHook: "The rabbit rests its mallet: “The tune is older than her counting. She first hummed it one spring, down by the blossom bridge.”" },
  { id: "sakurabridge", name: "Blossom Bridge", at: "by the blossom bridge", seat: "the stone walk by the canal", hit: "a shamisen string, bright", miss: "a petal landing on the water", trial: true,
    friend: "Old Canal Turtle",
    lines: { morning: "Blossom on the water. It let the petals pass.", golden: "Pink turning to gold. The turtle didn't hurry either.", night: "Petals on the dark water. It hummed, almost." },
    letter: ["The old canal turtle invites the judge to the stone walk by the blossom bridge.", "It was here, the spring she first hummed the tune — it remembers every note, slowly."],
    nextHook: "The turtle blinks, slowly: “That is all of it. The rest she knitted herself.”" },
];
/* the journey as the story tells it: the stops that are not being tried, and its last one, where it ends */
export const ROUTE_IDS = PLACES.filter((p) => !p.trial).map((p) => p.id);
export const END_ID = ROUTE_IDS[ROUTE_IDS.length - 1];
export const PLACE_IDS = PLACES.map((p) => p.id);

/* The rides between the stops (the designer chose 丁 on the board docs/design/longcat-interludes, 2026-12-08: the train
   window, then the pouch). The judge follows her down her line, thinking she is a stop ahead. At each stop's end its
   friend hands the judge one thing of hers; the seat across fills with them. Before it boards it writes back to
   her (RETURN_ADDRESS below), and the last shot shows where that postcard goes. Every ride is the same seven shots
   (ui/ride.js): the friend and her thing (`off`), the post box (`post`), the train (`board`), the window (`seat`),
   the window passing to the next stop (`pass`), the platform there (`arrive`), and the pouch at the end of the line
   (`pouch`). One line each, the narrator's: every one stays true read again after the ending, and her death is never
   said. The twist ("every letter is hers") is the return ticket's, not the rides'. All drafts, the designer's to edit.
   `time`: the light the ride leaves in and arrives in. */
export const RIDES = [
  { to: "jungle", thing: "counter", time: ["morning", "morning"], lines: {
    off: "The monkey kept her row counter. It clicks it when anyone sings.",
    post: "It wrote back, to the address on her letter. Second try, it went in.",
    board: "The monkey got on. Then it got off.",
    seat: "It took the window. The seat across stayed empty.",
    pass: "Snow, then steam, then leaves.",
    arrive: "The birds were already singing her chorus.",
    pouch: "At the end of the line, someone read the address. He kept it." } },
  { to: "teaterrace", thing: "pipe", time: ["morning", "morning"], lines: {
    off: "The birds had her pitch pipe. She blew one note before every row.",
    post: "The second postcard, to the end of the line.",
    board: "A red bird tapped on the window. In time.",
    seat: "Her pitch pipe went on the seat across.",
    pass: "Leaves, then light, then rows of tea.",
    arrive: "The kettle was already warm.",
    pouch: "He kept that one too." } },
  { to: "shrine", thing: "cup", time: ["morning", "golden"], lines: {
    off: "Her cup. The cozy is one row short.",
    post: "The third postcard to her.",
    board: "The tanuki poured tea. The train started. The judge didn't blink.",
    seat: "Three of her things on the seat across.",
    pass: "Tea rows, then maples, then red gates.",
    arrive: "A white fox on the steps. It had been waiting.",
    pouch: "Three now. He read each one." } },
  { to: "bookterrace", thing: "ema", time: ["golden", "morning"], lines: {
    off: "Her wish, from last autumn. The judge's name is on the string. It didn't read the rest.",
    post: "The fourth postcard to her.",
    board: "The fox bowed twice. The judge bowed once. The fox waited.",
    seat: "Her wish went on the seat across, face down.",
    pass: "Red gates, then pines, then the sea.",
    arrive: "A bookshop by the sea. Quiet, please. Singing excepted.",
    pouch: "He stamped something on it first." } },
  { to: "sunflower", thing: "book", time: ["morning", "morning"], lines: {
    off: "Her library book. Overdue since autumn. Still on page one.",
    post: "The fifth postcard to her. The owl checked the stamp.",
    board: "The owl stamped the book overdue. The judge paid one dried fish.",
    seat: "How to Cast Off, on the seat across. Page one.",
    pass: "The sea, then a hill of sunflowers.",
    arrive: "Sunflowers taller than the hedgehog.",
    pouch: "Five. Stamped, and kept." } },
  { to: "rainyeaves", thing: "seeds", time: ["golden", "golden"], lines: {
    off: "She planted these. The packet says: for next summer.",
    post: "The sixth postcard to her.",
    board: "The hedgehog hid in its hat. The hat rolled after the train.",
    seat: "Six of her things on the seat across.",
    pass: "Sunflowers, then clouds, then rain.",
    arrive: "Rain down the copper chain. A frog under a leaf.",
    pouch: "Six. The stamp went thunk." } },
  { to: "harbourmarket", thing: "pattern", time: ["morning", "night"], lines: {
    off: "The frog kept her pattern dry. The last row is written in. Not knitted.",
    post: "The seventh postcard to her, a little damp.",
    board: "The frog shared its leaf. It covered the judge's nose.",
    seat: "It rained all day. The train waited. So did the judge.",
    pass: "Then the rain stopped. Then lanterns.",
    arrive: "Lanterns on the pier. Someone was cooking.",
    pouch: "The ink on the stamp was red." } },
  { to: "kitevalley", thing: "mitten", time: ["night", "morning"], lines: {
    off: "One mitten. She couldn't finish the other. Her hands, he said.",
    post: "The eighth postcard to her.",
    board: "Shiba packed takoyaki for the way. The cats ate it.",
    seat: "Eight of her things on the seat across.",
    pass: "Lanterns, then the sea, then clouds below.",
    arrive: "Kites already up, over a sea of clouds.",
    pouch: "Eight. Red ink, and kept." } },
  { to: "station", thing: "yarn", time: ["golden", "night"], lines: {
    off: "Her kite's tail was the last of her red wool.",
    post: "The ninth postcard to her. Almost there.",
    board: "The momonga rode on the roof to the end of the bridge.",
    seat: "The seat across was full now.",
    pass: "Everyone else got off before the snow.",
    arrive: "The end of the line.",
    pouch: "Someone had been waiting, with a bundle." } },
].map((r, i) => ({ ...r, from: ROUTE_IDS[i], n: i + 1 }));
export const RIDE_SHOTS = ["off", "post", "board", "seat", "pass", "arrive", "pouch"];
/* Where the judge writes back to (the designer, 2026-12-08, 甲: 「既然信件是老婆婆寄出 為什麼她還要叫水豚寄回去 有點不合邏輯」).
   Her letters come from down the line, so a postcard "home" answered nobody. Now each of her nine letters carries a
   return address on its back, and the judge's postcards are its replies to it: the station at the end of the line,
   in the station master's care. It is true (her last letter is in his care), and the judge takes it to mean she is
   waiting there. Nobody ever collects the postcards; the station master keeps them, stamps them RETURN TO SENDER,
   and hands them back when the sender gets off the last train (ui/ending.js). */
export const RETURN_ADDRESS = ["The Knitter", "c/o the Station Master", "End of the Line"];
/* her nine letters carry it: every stop of the journey but the last, whose letter is the station master's own */
export const hasReturnAddress = (place) => ROUTE_IDS.includes(place) && place !== END_ID;
/* the ride that comes into a stop, if one does (none into the first, none into a stop being tried) */
export const rideInto = (to) => RIDES.find((r) => r.to === to) || null;
export const HEAD_ITEMS = {
  yuzu: "a yuzu", acorn: "an acorn", egg: "an onsen egg", towel: "a folded towel", oke: "a tiny bath bucket",
  ticket: "a return train ticket", ekiben: "a station lunch box", toyloco: "a toy steam engine",
  dango: "sanshoku dango", foxmask: "a kitsune mask", crane: "an origami crane",
  minisunflower: "a mini sunflower", minilantern: "a festival lantern",
  lotusumbrella: "a lotus-leaf umbrella", minibook: "a tiny hardcover book",
  glassfloat: "a glass fishing float", skein: "a skein of indigo yarn", sheepbell: "a sheep bell", moonpin: "a crescent-moon hairpin", sakuramochi: "a sakura mochi",
};
/* the judge's living room, out of the calendar since 2026-11-28 (the station took its month). Kept with its drawing
   (art/print/places/all.js), its sounds and its yarns, should it come back */
/* HOW A STOP'S HEAD CHARM IS WON (the designer, 2026-12-07: 「每個地點的頭上小物 必須要做特定的事情 就可以拿到 … 所以玩家不需要玩到
   全部結束才拿到」; the board docs/design/longcat-charms.md, on which the designer chose all five of the agent's picks). Each
   stop has a deed of its own, and each deed shows the player one thing the game can do. `hint` is what the square
   under the time's seal says when it is pressed. Finishing the stop gives the charm too (the board's question 1):
   nobody is shut out by a deed that takes singing in tune (the shrine's, the bookshop's, the kite valley's).
   The station's charm, the return ticket, is won by carrying her nine things: the things the friends hand over on
   the rides between the stops (RIDES above). the designer, 2026-12-08: 「合成一件：車程上拿到的九樣東西就是九樣信物，集滿給回程
   車票」; the board had proposed nine notes of hers, pressed at each stop, and the rides had come since. So the
   ticket comes with the ride into the station, and its back tells the twist (RETURN_TICKET below). A stop being
   tried has no deed.
     things   so many of her things carried
     garment  so many garments finished here          taps    each of these things pressed
     skies    a step sung under each time of day      combo   so many notes in a row on the note
     steady   one note held still so many seconds     days    sung here on so many days, any days
     retake   a step sung again                       postcard  a postcard of this stop made in Dress up
     ownGold  every note landed in one of the stop's own drills */
export const CHARM_DEEDS = {
  onsen: { kind: "garment", need: 1, hint: "An onsen egg. Finish one garment here and it’s cooked." },
  jungle: { kind: "taps", need: 3, taps: ["bird-1", "bird-2", "monkey"], hint: "An acorn. Somebody up there is holding it. Say hello to all three." },
  teaterrace: { kind: "skies", need: 3, hint: "Three colours, three skies. Sing one step under each." },
  shrine: { kind: "combo", need: 10, hint: "A fox mask. Ten notes in a row and the fox lends it." },
  bookterrace: { kind: "steady", need: 3, hint: "A tiny book. Hold one note still for three seconds. Quiet, please." },
  sunflower: { kind: "days", need: 3, hint: "A sunflower. It needs three days. Any three." },
  rainyeaves: { kind: "retake", need: 1, hint: "A leaf umbrella. Sing any step again; the frog likes second tries." },
  harbourmarket: { kind: "postcard", need: 1, hint: "A lantern. Make a postcard of tonight." },
  kitevalley: { kind: "ownGold", need: 1, hint: "A paper crane. Land every note of one of the valley’s own drills." },
  station: { kind: "things", need: 9, hint: "A return ticket. The station master holds it for whoever carries nine things of hers." },
};
/* THE RETURN TICKET, and what is written on its back: the twist the story keeps for the end of the line (the board
   docs/design/longcat-charms.md, twist 甲, which the designer chose: every invitation was written by her). The rides never
   say it (RIDES above: "the twist is the return ticket's"). Her words, in her hand: the designer read the three lines of the
   back on 2026-12-08 and keeps them as they are (「照樣用」). The back can be read once all nine of her things are
   carried. */
export const RETURN_TICKET = {
  front: ["RETURN", "One capybara · cats ride free", "Bought last winter"],
  fare: "Fare: nine things of hers",
  back: [
    "I never could finish a scarf. So I made you a road instead.",
    "Nine friends, nine letters, all in my hand. Nine things left behind, so you would have to come and get them.",
    "Come home when you’ve worn it.",
  ],
  locked: "There is writing on the back, in her hand. It is for someone who carries all nine.",
};

export const LIVINGROOM = { id: "livingroom", name: "The judge's living room", at: "in its own living room", seat: "the armchair", hit: "a teacup touching its saucer", miss: "the cuckoo clock",
  lines: { morning: "It woke up in the armchair. It did not get up.", golden: "It went nowhere this month. This is home.", night: "Half the lights are off. The other half is cat." },
  letter: ["The armchair writes: “You haven't sat in me for ages.”", "This month the judge stays home."] };
/* The order the coats and the cats were dealt in: the first year's twelve, then places added later. A place added in
   the middle of the calendar (the jungle) is dealt last, so it does not move the cats or the coats of the others.
   A place that takes another's month takes its slot (the station, the living room's, 2026-11-28). */
const DEAL_ORDER = ["onsen", "station", "harbourmarket", "train", "sunflower", "bookterrace", "teaterrace", "cinema", "shrine", "museum", "rainyeaves", "kitevalley", "jungle",
  /* dealt after everything else, so no other stop's cats or coats move (2026-12-07) */
  "lighthouse", "dyeriver", "woolhill", "moonhill", "sakurabridge"];
const dealOf = (placeId) => Math.max(0, DEAL_ORDER.indexOf(placeId));
export const placeById = (id) => PLACES.find((p) => p.id === id) || PLACES[0];
export const timeById = (id) => TIMES.find((t) => t.id === id) || TIMES[0];
export const zoneById = (id) => ZONES.find((z) => z.id === id) || ZONES[0];

/* the visit's letter (DRAFT) */
export const NEWYEAR_LETTER = ["Happy New Year. A dachshund, an otter, a ferret and a long dragon have come to see the judge.", "All January any of them will sing a garment for you. Ask them in Dress up."];
export const MIX_LINE = "It says this doesn't match. It didn't take it off.";

/* The nine looks of a place: fur follows the time; each pattern is used once; each colour once per time and
   once per zone (a Latin square). Onsen is the design doc's table; other places rotate it (DRAFT). */
const ONSEN_LOOKS = {
  morning: { scarf: ["plain", "cream"], top: ["pin", "ginger"], bottom: ["freckles", "grey"] },
  golden: { scarf: ["bands3", "ginger"], top: ["rosettes", "grey"], bottom: ["spots", "cream"] },
  night: { scarf: ["bold", "grey"], top: ["tabby", "cream"], bottom: ["twotone", "ginger"] },
};
const PATTERN_IDS = PATTERNS.map((p) => p.id);
const PALETTE_ROT = ["grey", "ginger", "cream"];

export function garmentLook(placeId, timeId, zoneId) {
  const fur = timeById(timeId).fur;
  if (placeId === "onsen") {
    const [pattern, palette] = ONSEN_LOOKS[timeId][zoneId];
    return { fur, pattern, palette };
  }
  const p = dealOf(placeId);
  const ti = TIME_IDS.indexOf(timeId), zi = ZONE_IDS.indexOf(zoneId);
  const pattern = PATTERN_IDS[(p * 5 + ti * 3 + zi * 4) % PATTERN_IDS.length];
  const palette = PALETTE_ROT[(p + ti + zi * 2) % 3];
  return { fur, pattern, palette };
}

/* Each place's three cats, in the order of DEAL_ORDER: [scarf, top, hat]. Thirty-six different cats in a year: no cat
   comes twice, the three of a month have three different shapes and never the same charm, and the shapes run on from
   month to month so each of the seven comes round about five times. The first month keeps the three shapes the game
   began with, one of them plain. */
const KIND_CAST = [
  ["point", "big+bell", "tuft+leaf"],             // onsen
  ["small+camellia", "fold+berry", "curl+bow"],   // station (the living room's until 2026-11-28)
  ["round+plum", "point+leaf", "big+camellia"],   // nightmarket
  ["tuft+berry", "small+bow", "fold+plum"],       // train
  ["curl", "round+bell", "point+berry"],          // beach
  ["big+bow", "tuft+plum", "small"],              // library
  ["fold+bell", "curl+leaf", "round+camellia"],   // camping
  ["point+plum", "big", "tuft+bell"],             // cinema
  ["small+leaf", "fold+camellia", "curl+berry"],  // bus
  ["round+bow", "point+bell", "big+leaf"],        // museum
  ["tuft+camellia", "small+berry", "fold+bow"],   // rooftop
  ["curl+plum", "round+leaf", "point+camellia"],  // skilift
  /* the jungle (2026-11-23): every cat of the forty-nine was already somewhere, so its three wear charms of their own */
  ["tuft+hibiscus", "point+feather", "round+banana"],
  /* the five stops being tried (2026-12-07), in DEAL_ORDER: the jungle's three charms on the shapes that had not
     worn them, so still no cat comes twice. DRAFT: a charm of each place's own would suit them better */
  ["small+feather", "fold+banana", "curl+hibiscus"],   // lighthouse
  ["big+hibiscus", "tuft+feather", "small+banana"],    // dyeriver
  ["round+feather", "point+banana", "fold+hibiscus"],  // woolhill
  ["curl+banana", "big+feather", "round+hibiscus"],    // moonhill
  ["point+hibiscus", "curl+feather", "tuft+banana"],   // sakurabridge
];
export function kindFor(placeId, zoneId) {
  const cast = KIND_CAST[dealOf(placeId) % KIND_CAST.length];
  return cast[Math.max(0, ["scarf", "top", "bottom"].indexOf(zoneId))];
}

/* ---------- treats, and the cats a player owns (the designer, 2026-11-14 and 15) ----------
   Board: docs/design/longcat-yarn-shop-animals.md (the rules) and longcat-shop-screens.md (the screens, layout 甲).
   - Treats are the game's coin ("遊戲幣則是必須得做 drill 來獲得"): the same number for every finished take,
     whatever the grade, a step sung again too, for the first few takes of a day. Never bought with money.
   - A singer is a cat (its id is its kind, "fold+bow") or another long animal (its id is the animal, "otter").
     A cat has one coat of its own, for good ("每隻貓固定一種").
   - The player starts with four cats ("一開始只給四隻免費的貓") and keeps every one brought home ("永久擁有").
   - The three cats of KIND_CAST live at their place: they sing there without being owned, and can be kept for
     treats. The thirty-six of them are a year's cats; the thirteen kinds no place has are the four free ones and
     the shop's shelf, so no cat is in two of these lists.
   - Other long animals are on the shelf too ("甲：長的都可以"). Only the three the art has checked in a sleeve. */
export const TREATS = { take: 15, perDay: 18, garmentBonus: 40, placeBonus: 80, cat: 240, animal: 600 };
export const FULL_JOURNEY_PRICE = "$1.99";
export const FULL_JOURNEY_BONUS = "otter";
export const FREE_CATS = ["tuft", "fold", "round", "point+bow"];
export const SHOP_CATS = ["big+plum", "curl+bell", "small+bell", "fold+leaf", "round+berry", "tuft+bow", "curl+camellia", "big+berry", "small+plum"];
export const SHOP_ANIMALS = ["otter", "dachshund", "ferret"];
/* the coats of the thirteen cats no place has: [pattern, palette] */
const OWN_COATS = {
  tuft: ["plain", "cream"], fold: ["tabby", "grey"], round: ["spots", "ginger"], "point+bow": ["pin", "grey"],
  "big+plum": ["freckles", "cream"], "curl+bell": ["pale3", "cream"], "small+bell": ["plain", "ginger"], "fold+leaf": ["bold", "cream"],
  "round+berry": ["tabby", "grey"], "tuft+bow": ["twotone", "grey"], "curl+camellia": ["stripes5", "ginger"], "big+berry": ["bands3", "ginger"], "small+plum": ["spots", "grey"],
};
export const isAnimal = (id) => Object.prototype.hasOwnProperty.call(GUESTS, id);
export const priceOf = (id) => (isAnimal(id) ? TREATS.animal : TREATS.cat);
/* a cat's own coat, { pattern, palette }: a place's cat keeps the coat it wore there in the morning */
export function catCoat(kind) {
  const own = OWN_COATS[kind];
  if (own) return { pattern: own[0], palette: own[1] };
  for (let p = 0; p < KIND_CAST.length; p++) {
    const j = KIND_CAST[p].indexOf(kind);
    if (j >= 0) { const l = garmentLook(DEAL_ORDER[p % DEAL_ORDER.length], "morning", ["scarf", "top", "bottom"][j]); return { pattern: l.pattern, palette: l.palette }; }
  }
  return { pattern: "plain", palette: "ginger" };
}
/* a singer in words, when it has no name of its own: "Folded, bow" or "Otter" */
export function singerWords(id) {
  if (isAnimal(id)) return GUESTS[id].name;
  const w = catWords(id);
  return w.charm ? `${w.shape}, ${w.charm.replace(/^an? /, "")}` : w.shape;
}
/* one line about it: "Grey. Folded ears, a bow." or "A flat tail." */
export function singerNote(id) {
  if (isAnimal(id)) return `${GUESTS[id].mark.charAt(0).toUpperCase()}${GUESTS[id].mark.slice(1)}.`;
  const p = PALETTE_NAMES[catCoat(id).palette] || "ginger";
  return `${p.charAt(0).toUpperCase()}${p.slice(1)}.`;
}

/* ---------- yarn (the designer, 2026-11-14) ----------
   A garment is a cat in a knitted sleeve, and the sleeve's yarn belongs to the place and the time of day: "每個地點
   的早晨，都是基本的三個顏色，我們系統自己選，搭配那個地點的顏色色調。從第二個時間開始，傍晚和晚上，玩家可以解鎖有
   特色的毛線，像是格子、條紋等等，搭配適合的顏色（也是由系統選擇）". So every place has nine yarns, one per garment:
   three plain ones in the morning, three patterns in two colours at golden hour, three more at night.
   A yarn is { type, a, b, c }: a pattern id (YARN_PATTERNS) and colour ids (YARN_COLOR_NAMES; the art knows the
   colours, src/art/print/yarn.js). a = the ground, b = the second colour, c = a thin third line.
   Rules for choosing them (docs/design/longcat-sleeve-test.md, section 六): a plain yarn or a pattern's main colour
   is one of the place's three strong colours, which must hold on the hat under the fruit and beside a grey, ginger
   or cream cat. Yellows and milk are second colours only.
   DRAFT: the onsen's nine are my proposal on that board, not yet answered by the designer; the other eleven places are a
   first pass made by the same rules. */
export const YARN_PATTERNS = [
  { id: "plain", name: "Plain" }, { id: "stripe", name: "Fine stripes" }, { id: "wide", name: "Wide stripes" }, { id: "check", name: "Gingham" },
  { id: "dots", name: "Dots" }, { id: "zigzag", name: "Zigzag" }, { id: "diamond", name: "Argyle" }, { id: "star", name: "Stars" },
  { id: "fairisle", name: "Fair Isle" }, { id: "snowflake", name: "Snowflake" }, { id: "nordic", name: "Nordic" },
];
export const YARN_COLOR_NAMES = {
  vermilion: "vermilion", indigo: "indigo", moss: "moss", yuzu: "yuzu", milk: "milk", sky: "sky", plum: "plum", teal: "teal", rose: "rose",
  wine: "wine", forest: "forest", navy: "navy", sea: "sea", coral: "coral", lilac: "lilac", mint: "mint", slate: "slate", lantern: "lantern",
};
/* a place's box from its three strong colours, a light one, an accent and a soft one. `turn` moves the yarns round
   the three garments so that neighbouring months do not put the same pattern on the same garment */
function yarnBox([g0, g1, g2], light, accent, soft, turn = 0) {
  const [zA, zB, zC] = [0, 1, 2].map((i) => ["scarf", "bottom", "top"][(i + turn) % 3]);
  return {
    morning: { [zA]: { type: "plain", a: g0 }, [zB]: { type: "plain", a: g1 }, [zC]: { type: "plain", a: g2 } },
    golden: { [zA]: { type: "stripe", a: g0, b: light }, [zB]: { type: turn % 2 ? "zigzag" : "dots", a: g2, b: accent }, [zC]: { type: "check", a: light, b: g1 } },
    /* the night's three are GPT's designs, picked by the designer on 2026-11-27 (docs/art-generation.md): the place's second
       colour as the ground, cream motifs, the first colour as the red accent. Wide stripes, stars and argyle before */
    night: { [zA]: { type: "snowflake", a: g1, b: light, c: g0 }, [zB]: { type: "fairisle", a: turn ? g2 : g1, b: light, c: g0 }, [zC]: { type: "nordic", a: g1, b: light, c: g0 } },
  };
}
const YARN_BOX = {
  onsen: yarnBox(["vermilion", "indigo", "moss"], "milk", "yuzu", "sky", 0),
  jungle: yarnBox(["coral", "navy", "plum"], "milk", "yuzu", "rose", 1), // no green: the leaves behind are green
  livingroom: yarnBox(["wine", "forest", "plum"], "milk", "rose", "lilac", 1),
  /* the station took the living room's month, and for now its yarns (DRAFT: they read on the brown wood and the grey
     roof behind the judge) */
  station: yarnBox(["wine", "forest", "plum"], "milk", "rose", "lilac", 1),
  teaterrace: yarnBox(["vermilion", "plum", "navy"], "milk", "yuzu", "rose", 0),
  shrine: yarnBox(["indigo", "forest", "plum"], "milk", "yuzu", "sky", 2),
  bookterrace: yarnBox(["plum", "forest", "wine"], "milk", "lantern", "lilac", 2),
  sunflower: yarnBox(["navy", "coral", "teal"], "milk", "yuzu", "sky", 1),
  rainyeaves: yarnBox(["teal", "plum", "coral"], "milk", "yuzu", "sky", 1),
  harbourmarket: yarnBox(["vermilion", "navy", "teal"], "milk", "lantern", "sky", 2),
  kitevalley: yarnBox(["indigo", "forest", "vermilion"], "milk", "yuzu", "sky", 2),
  /* the stops being tried (2026-12-07): colours that the place behind does not have (no blue on the cape or by the
     river, no green or red on the hill, no pink under the blossom). DRAFT */
  lighthouse: yarnBox(["coral", "plum", "moss"], "milk", "yuzu", "rose", 0),
  dyeriver: yarnBox(["vermilion", "plum", "forest"], "milk", "lantern", "rose", 1),
  woolhill: yarnBox(["navy", "plum", "teal"], "milk", "yuzu", "lilac", 2),
  moonhill: yarnBox(["wine", "forest", "indigo"], "milk", "lantern", "sky", 0),
  sakurabridge: yarnBox(["navy", "forest", "plum"], "milk", "yuzu", "mint", 1),
  nightmarket: yarnBox(["vermilion", "navy", "teal"], "milk", "lantern", "sky", 2),
  train: yarnBox(["forest", "wine", "navy"], "milk", "yuzu", "mint", 0),
  beach: yarnBox(["sea", "coral", "navy"], "milk", "yuzu", "sky", 1),
  library: yarnBox(["plum", "forest", "wine"], "milk", "lantern", "lilac", 2),
  camping: yarnBox(["vermilion", "forest", "navy"], "milk", "yuzu", "mint", 0),
  cinema: yarnBox(["navy", "plum", "teal"], "milk", "lantern", "lilac", 1),
  bus: yarnBox(["coral", "moss", "plum"], "milk", "yuzu", "rose", 2),
  museum: yarnBox(["slate", "wine", "moss"], "milk", "lantern", "lilac", 0),
  rooftop: yarnBox(["teal", "plum", "coral"], "milk", "yuzu", "sky", 1),
  skilift: yarnBox(["indigo", "forest", "vermilion"], "milk", "yuzu", "sky", 2),
};
/* the yarn a garment is knitted in: its own, designed for that place, time and garment */
export function yarnFor(placeId, timeId, zoneId) {
  const box = YARN_BOX[placeId] || YARN_BOX.onsen, row = box[timeId] || box.morning;
  return { ...(row[zoneId] || row.scarf) };
}
/* "Plain vermilion", "Fine stripes, vermilion and milk" */
export function yarnName(y) {
  const p = YARN_PATTERNS.find((x) => x.id === (y && y.type)) || YARN_PATTERNS[0], a = YARN_COLOR_NAMES[y && y.a] || "wool";
  return p.id === "plain" || !y.b ? `${p.name} ${a}` : `${p.name}, ${a} and ${YARN_COLOR_NAMES[y.b] || "wool"}`;
}

/* A garment by its plain name: "Scarf", "Top", "Hat". The time of day no longer says how big it is, so it no longer
   names it; where the singer is known, state.js garmentTitle gives the name with its size. */
export function garmentName(timeId, zoneId) {
  return (ZONES.find((z) => z.id === zoneId) || ZONES[0]).name;
}

/* Closing melody phrases for all 10 stops ("Her Row" fragments culminating in the full melody at Train Station). */
export const FINALE_MELODIES = {
  onsen: { id: "finale-onsen", title: "Yuzu Bath Hum", note: "Her warm opening hum at the hot spring.", rel: [4, -5, -3, 0, 2, 4, 0], dur: 0.78 },
  jungle: { id: "finale-jungle", title: "Sunlit Canopy Call", note: "The four-note chorus the songbirds kept for her.", rel: [0, 4, 7, 9, 7, 4, 0], dur: 0.72 },
  teaterrace: { id: "finale-teaterrace", title: "Matcha Mist Lullaby", note: "A gentle terraced-hill phrase for tea and breath.", rel: [0, 2, 4, 7, 5, 4, 2, 0], dur: 0.76 },
  shrine: { id: "finale-shrine", title: "Thousand Torii Chime", note: "Clear steps climbing beneath autumn maple gates.", rel: [0, 4, 5, 7, 5, 4, 2, 0], dur: 0.74 },
  bookterrace: { id: "finale-bookterrace", title: "Page-One Whisper", note: "Quiet, please. Singing excepted.", rel: [4, 2, 0, 2, 4, 7, 4], dur: 0.78 },
  sunflower: { id: "finale-sunflower", title: "Windmill Hill Swell", note: "A bright summer breath melody among the sunflowers.", rel: [0, 2, 4, 5, 7, 5, 4, 0], dur: 0.8 },
  rainyeaves: { id: "finale-rainyeaves", title: "Eaves in the Rain", note: "A wistful minor tune under the hydrangea eaves.", rel: [0, 3, 5, 7, 5, 3, 2, 0], dur: 0.78 },
  harbourmarket: { id: "finale-harbourmarket", title: "Lantern Street Tune", note: "Warm and bright beside Chef Shiba's pier stall.", rel: [0, 4, 7, 9, 7, 5, 4, 2, 0], dur: 0.68 },
  kitevalley: { id: "finale-kitevalley", title: "Cloud-Bridge Echo", note: "High and clear over the valley of kites she loved.", rel: [0, 4, 7, 12, 9, 7, 4, 0], dur: 0.74 },
  station: { id: "finale-station", title: "Her Final Row", note: "The complete station melody to cast off the last stitch.", rel: [7, 4, 2, 0, 2, 4, 7, 0], dur: 0.76 },
  /* the stops being tried (2026-12-07). DRAFT */
  lighthouse: { id: "finale-lighthouse", title: "Night-Boat Signal", note: "Long, short, long: the lamp's answer to her song.", rel: [0, 7, 4, 7, 12, 7, 4, 0], dur: 0.76 },
  dyeriver: { id: "finale-dyeriver", title: "Indigo Water Song", note: "The dipping song, in the blue she always wore.", rel: [0, 3, 5, 7, 10, 7, 5, 3, 0], dur: 0.74 },
  woolhill: { id: "finale-woolhill", title: "Shearing-Day Round", note: "Sung to the flock while the wool came off.", rel: [0, 4, 7, 4, 5, 2, 4, 0], dur: 0.76 },
  moonhill: { id: "finale-moonhill", title: "One Pound, One Stitch", note: "The rabbit's beat under her counting.", rel: [0, 7, 7, 9, 7, 4, 2, 0], dur: 0.7 },
  sakurabridge: { id: "finale-sakurabridge", title: "First Spring Hum", note: "Where the tune began, under the blossom.", rel: [4, 2, 0, 2, 4, 7, 9, 7, 4], dur: 0.78 },
};
export const finaleMelody = (placeId) => FINALE_MELODIES[placeId] || FINALE_MELODIES.onsen;

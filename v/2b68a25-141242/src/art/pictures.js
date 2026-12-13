/* Pictures that are files, not drawings. Almost everything in this game is drawn by code; a few pieces are pictures
   that were made outside it and chosen for it (the jungle's scenery, its birds, monkeys and sun: generated with an
   image model and picked piece by piece on 2026-11-27). They live in ./img/ and are named here.

   A place draws one with `picture()`, as an <image> in the print's own units. The address is worked out from this
   module's own, so it holds wherever the game is served from. A picture loads only when something shows it.
   Two things follow from their being files:
   - a postcard drawn to a canvas cannot load them from inside its SVG, so ui/album.js puts them in as data first;
   - a still made outside the browser (a board, a test) carries only the address, and shows the picture only where
     that address can be read. */
const at = name => new URL(`./img/${name}`, import.meta.url).href;
/* LIGHT (the designer, 2026-11-28: "I found out the objects and the animals in the world aren't impacted by the light and the
   shadow can you add to them?"). A thing that stands in the light (an animal, a lantern, the engine) has a picture of
   itself for each time of day, lit as the judge is: the time's colour, a soft shade away from the sun and a lit edge
   toward it (print/light.js). tools/art/light.mjs makes them, into img/<place>/lit/<name>-<time>.png, from `lit`:
   u, the picture's px per print unit as Home draws it (it sizes the shade); flip, when the game draws it turned over;
   tint: "train" for the station's colour matrix in place of the judge's tint. The sun, the scenery and what is
   painted in its own light have none. `inLight` gives the picture of the time */
export const LIT_TIMES = ["morning", "golden", "night"];
const of = (name, w, h, lit) => ({ href: at(name), w, h, ...(lit ? { lit: { ...lit, href: Object.fromEntries(LIT_TIMES.map(t => [t, at(name.replace(/([^/]+)\.png$/, `lit/$1-${t}.png`))])) } } : {}) });

/* a thing cut out of a place's background so that it can move (tools/art/cut_out.py; the designer, 2026-12-06: "Can you
   create clickable events for the things I circle?"): a picture per time of day, and where it was painted, `box`, in
   the tall picture's units (half the picture's px) */
const cut = (place, name, w, h, x, y) => ({ ...of(`${place}/${name}.png`, w, h), box: [x / 2, y / 2, w / 2, h / 2],
  times: { morning: at(`${place}/${name}.png`), golden: at(`${place}/${name}-golden.png`), night: at(`${place}/${name}-night.png`) } });
/* such a picture at a time of day */
export const cutAt = (pic, time) => ({ ...pic, href: (pic.times && pic.times[time]) || pic.href });

export const PICTURES = {
  jungle: {
    /* the scenery: since 2026-11-28 the waterfall (the designer's pick of three ideas, GPT 甲 瀑布, after 「背景沒有什麼特色」),
       painted again at golden hour and at night from the morning picture, each with something of its own (rays
       through the leaves; glowing mushrooms and stars). The first scenery, two trunks and hills, is in git history */
    back: of("jungle/back.jpg", 800, 1422),
    "back-golden": of("jungle/back-golden.jpg", 800, 1422),
    "back-night": of("jungle/back-night.jpg", 800, 1422),
    sun: of("jungle/sun.png", 176, 175),
    "bird-1": of("jungle/bird-1.png", 240, 222, { u: 5.44 }),
    /* the red bird's frames (2026-11-28, the designer's pick on the finer-animation page): eight poses GPT drew from bird-1
       in one sheet, lined up on its feet and side by side, each `cell` wide; `pad` is how far a cell reaches past
       bird-1's own box on each side (left top right bottom, in its px), so frame 1 sits exactly where bird-1 does */
    "bird-1-frames": { ...of("jungle/bird-1-frames.png", 1952, 238, { u: 5.44 }), frames: 8, cell: [244, 238], pad: [2, 14, 2, 2] },
    "bird-2": of("jungle/bird-2.png", 215, 240, { u: 5.77 }),
    "bird-3": of("jungle/bird-3.png", 240, 207, { u: 5.44 }),
    "monkey-sit": of("jungle/monkey-sit.png", 166, 288, { u: 4.8 }),
    "monkey-hang": of("jungle/monkey-hang.png", 155, 304, { u: 3.97 }),
  },
  /* the hot spring made again (the designer's picks on the board, 2026-11-28): GPT's snowy mountain spring (丙 雪山溫泉) for
     each time of day, its stone lantern, its snow monkey, and the shishi-odoshi as two pictures, the stand (its painted
     stream under the tube cut out; the stream is code) and the tube that turns on the peg */
  onsen: {
    back: of("onsen/back.jpg", 800, 1422),
    "back-golden": of("onsen/back-golden.jpg", 800, 1422),
    "back-night": of("onsen/back-night.jpg", 800, 1422),
    lantern: of("onsen/lantern.png", 214, 320, { u: 3.57 }),
    monkey: of("onsen/monkey.png", 320, 256, { u: 4.7 }),
    "shishi-stand": of("onsen/shishi-stand.png", 320, 306),
    "shishi-tube": of("onsen/shishi-tube.png", 320, 86),
  },
  /* the train station, 驛之里 (a proposal, not in the calendar yet): the designer's picks on its two boards of 2026-11-28, all
     GPT's: the station across the tracks in its three times of day, the tank engine that stands on its rails, the
     signal, the clock and the wind chime. A prop's size here is the frame it is drawn in (print/places/
     station-draw.js), the px of GPT's picture before it was made smaller */
  station: {
    back: of("station/back.jpg", 800, 1422),
    "back-golden": of("station/back-golden.jpg", 800, 1422),
    "back-night": of("station/back-night.jpg", 800, 1422),
    engine: of("station/engine.png", 1000, 488, { u: 1.78, tint: "train" }),
    signal: of("station/signal.png", 289, 512, { u: 2.99 }),
    clock: of("station/clock.png", 390, 512, { u: 4.86, flip: true }),
    chime: of("station/chime.png", 172, 512, { u: 5.97 }),
  },
  /* The 7 handcrafted new stops (2026-12-06, the designer's picks: all 7 V3 GPT morning/golden/night backgrounds,
     GPT props & head charms, GPT animals for teaterrace/kitevalley/sunflower and Antigravity animals for
     shrine/harbourmarket/rainyeaves/bookterrace, plus 8-frame GPT animation strips aligned with frames.py) */
  teaterrace: {
    back: of("teaterrace/back.jpg", 800, 1422),
    "back-golden": of("teaterrace/back-golden.jpg", 800, 1422),
    "back-night": of("teaterrace/back-night.jpg", 800, 1422),
    animal: of("teaterrace/animal.png", 276, 320, { u: 3.4 }),
    "animal-frames": { ...of("teaterrace/animal-frames.png", 2376, 329, { u: 3.4 }), frames: 8, cell: [297, 329], pad: [19, 7, 2, 2] },
    prop: of("teaterrace/prop.png", 218, 280, { u: 3.6 }),
    head: of("teaterrace/head.png", 134, 200),
  },
  shrine: {
    back: of("shrine/back.jpg", 800, 1422),
    "back-golden": of("shrine/back-golden.jpg", 800, 1422),
    "back-night": of("shrine/back-night.jpg", 800, 1422),
    animal: of("shrine/animal.png", 221, 320, { u: 3.4 }),
    "animal-frames": { ...of("shrine/animal-frames.png", 2112, 327, { u: 3.4 }), frames: 8, cell: [264, 327], pad: [5, 5, 38, 2] },
    prop: of("shrine/prop.png", 182, 280, { u: 3.8 }),
    head: of("shrine/head.png", 158, 200),
  },
  kitevalley: {
    back: of("kitevalley/back.jpg", 800, 1422),
    "back-golden": of("kitevalley/back-golden.jpg", 800, 1422),
    "back-night": of("kitevalley/back-night.jpg", 800, 1422),
    animal: of("kitevalley/animal.png", 280, 320, { u: 3.4 }),
    "animal-frames": { ...of("kitevalley/animal-frames.png", 2376, 325, { u: 3.4 }), frames: 8, cell: [297, 325], pad: [9, 3, 8, 2] },
    prop: of("kitevalley/prop.png", 172, 280, { u: 3.8 }),
    head: of("kitevalley/head.png", 200, 140),
    /* cut out of the background: the two kites on the left and the carp streamer on the right */
    "kite-wave": cut("kitevalley", "kite-wave", 126, 156, 47, 387),
    "kite-flower": cut("kitevalley", "kite-flower", 132, 158, 39, 546),
    koinobori: cut("kitevalley", "koinobori", 170, 125, 584, 486),
  },
  sunflower: {
    back: of("sunflower/back.jpg", 800, 1422),
    "back-golden": of("sunflower/back-golden.jpg", 800, 1422),
    "back-night": of("sunflower/back-night.jpg", 800, 1422),
    animal: of("sunflower/animal.png", 253, 320, { u: 3.4 }),
    "animal-frames": { ...of("sunflower/animal-frames.png", 2056, 324, { u: 3.4 }), frames: 8, cell: [257, 324], pad: [2, 2, 2, 2] },
    prop: of("sunflower/prop.png", 280, 259, { u: 3.8 }),
    head: of("sunflower/head.png", 185, 200),
  },
  harbourmarket: {
    back: of("harbourmarket/back.jpg", 800, 1422),
    "back-golden": of("harbourmarket/back-golden.jpg", 800, 1422),
    "back-night": of("harbourmarket/back-night.jpg", 800, 1422),
    animal: of("harbourmarket/animal.png", 262, 320, { u: 3.4 }),
    "animal-frames": { ...of("harbourmarket/animal-frames.png", 2296, 324, { u: 3.4 }), frames: 8, cell: [287, 324], pad: [23, 2, 2, 2] },
    prop: of("harbourmarket/prop.png", 280, 174, { u: 3.8 }),
    head: of("harbourmarket/head.png", 118, 200),
  },
  rainyeaves: {
    back: of("rainyeaves/back.jpg", 800, 1422),
    "back-golden": of("rainyeaves/back-golden.jpg", 800, 1422),
    "back-night": of("rainyeaves/back-night.jpg", 800, 1422),
    animal: of("rainyeaves/animal.png", 275, 320, { u: 3.4 }),
    "animal-frames": { ...of("rainyeaves/animal-frames.png", 2440, 330, { u: 3.4 }), frames: 8, cell: [305, 330], pad: [21, 8, 9, 2] },
    prop: of("rainyeaves/prop.png", 280, 211, { u: 3.8 }),
    head: of("rainyeaves/head.png", 183, 200),
    /* cut out of the background: the teru teru bozu under the eaves, with its string */
    teru: cut("rainyeaves", "teru", 73, 172, 615, 200),
  },
  bookterrace: {
    back: of("bookterrace/back.jpg", 800, 1422),
    "back-golden": of("bookterrace/back-golden.jpg", 800, 1422),
    "back-night": of("bookterrace/back-night.jpg", 800, 1422),
    animal: of("bookterrace/animal.png", 272, 320, { u: 3.4 }),
    "animal-frames": { ...of("bookterrace/animal-frames.png", 2208, 324, { u: 3.4 }), frames: 8, cell: [276, 324], pad: [2, 2, 2, 2] },
    prop: of("bookterrace/prop.png", 280, 162, { u: 3.8 }),
    head: of("bookterrace/head.png", 200, 121),
  },
  /* The five stops of 2026-12-07 (places/more.js; the designer: 「之後可以直接把gpt版本直接放進去 這樣就不用等我選」): all GPT's,
     made in one go by tools/art/place-run.mjs from tools/art/sets/five-more.json and put here by place-install.mjs:
     three backgrounds, an animal with its eight frames, a thing and a charm each. `u` is the picture's px for one
     unit of the box its stop draws it in */
  lighthouse: {
    back: of("lighthouse/back.jpg", 800, 1422),
    "back-golden": of("lighthouse/back-golden.jpg", 800, 1422),
    "back-night": of("lighthouse/back-night.jpg", 800, 1422),
    animal: of("lighthouse/animal.png", 166, 320, { u: 4.9 }),
    "animal-frames": { ...of("lighthouse/animal-frames.png", 1360, 324, { u: 4.9 }), frames: 8, cell: [170, 324], pad: [2, 2, 2, 2] },
    prop: of("lighthouse/prop.png", 249, 280, { u: 5.0 }),
    head: of("lighthouse/head.png", 143, 200),
  },
  dyeriver: {
    back: of("dyeriver/back.jpg", 800, 1422),
    "back-golden": of("dyeriver/back-golden.jpg", 800, 1422),
    "back-night": of("dyeriver/back-night.jpg", 800, 1422),
    animal: of("dyeriver/animal.png", 320, 205, { u: 5.7 }),
    "animal-frames": { ...of("dyeriver/animal-frames.png", 2592, 227, { u: 5.7 }), frames: 8, cell: [324, 227], pad: [2, 20, 2, 2] },
    prop: of("dyeriver/prop.png", 250, 280, { u: 5.0 }),
    head: of("dyeriver/head.png", 200, 80),
  },
  woolhill: {
    back: of("woolhill/back.jpg", 800, 1422),
    "back-golden": of("woolhill/back-golden.jpg", 800, 1422),
    "back-night": of("woolhill/back-night.jpg", 800, 1422),
    animal: of("woolhill/animal.png", 275, 320, { u: 4.9 }),
    "animal-frames": { ...of("woolhill/animal-frames.png", 2232, 324, { u: 4.9 }), frames: 8, cell: [279, 324], pad: [2, 2, 2, 2] },
    prop: of("woolhill/prop.png", 280, 269, { u: 5.2 }),
    head: of("woolhill/head.png", 186, 200),
  },
  moonhill: {
    back: of("moonhill/back.jpg", 800, 1422),
    "back-golden": of("moonhill/back-golden.jpg", 800, 1422),
    "back-night": of("moonhill/back-night.jpg", 800, 1422),
    animal: of("moonhill/animal.png", 165, 320, { u: 4.3 }),
    "animal-frames": { ...of("moonhill/animal-frames.png", 1544, 324, { u: 4.3 }), frames: 8, cell: [193, 324], pad: [26, 2, 2, 2] },
    prop: of("moonhill/prop.png", 264, 280, { u: 5.3 }),
    head: of("moonhill/head.png", 190, 200),
  },
  sakurabridge: {
    back: of("sakurabridge/back.jpg", 800, 1422),
    "back-golden": of("sakurabridge/back-golden.jpg", 800, 1422),
    "back-night": of("sakurabridge/back-night.jpg", 800, 1422),
    animal: of("sakurabridge/animal.png", 320, 207, { u: 5.7 }),
    "animal-frames": { ...of("sakurabridge/animal-frames.png", 2592, 237, { u: 5.7 }), frames: 8, cell: [324, 237], pad: [2, 28, 2, 2] },
    prop: of("sakurabridge/prop.png", 107, 280, { u: 3.6 }),
    head: of("sakurabridge/head.png", 200, 161),
  },
  /* the rides between the stops (art/print/ride.js): the designer's picks on the page tools/art/sets/interludes.json, all GPT's
     (2026-12-08). The carriage's window is transparent, the stop's own scenery is drawn behind it (a palette PNG,
     ffmpeg, to keep it light); her nine things and the station master's glove are lit for
     each time of day like the places' things (u: px per print unit, as the rides draw them at a phone's width) */
  ride: {
    carriage: of("ride/carriage.png", 720, 1280),
    counter: of("ride/counter.png", 256, 220, { u: 6.8 }),
    pipe: of("ride/pipe.png", 197, 256, { u: 6.8 }),
    cup: of("ride/cup.png", 169, 256, { u: 6.8 }),
    ema: of("ride/ema.png", 246, 256, { u: 6.8 }),
    book: of("ride/book.png", 256, 169, { u: 6.8 }),
    seeds: of("ride/seeds.png", 234, 256, { u: 6.8 }),
    pattern: of("ride/pattern.png", 253, 256, { u: 6.8 }),
    mitten: of("ride/mitten.png", 256, 200, { u: 6.8 }),
    yarn: of("ride/yarn.png", 256, 110, { u: 6.8 }),
    /* the station master's paw: a bear's, in a white glove (the designer's pick for a cuter hand, 2026-12-08, GPT 乙 on the page
       tools/art/sets/interludes-hand.json) */
    glove: of("ride/glove.png", 512, 217, { u: 2.06 }),
    /* her things in the ending (ui/ending.js): the designer's picks on the page tools/art/sets/ending-things.json, all GPT's
       (2026-12-09). Her knitting bag on the bench is shown turned over, so that its needles stand clear of the glove,
       and is lit for that (`flip`); the other three lie on paper and take no light: the scarf on the needle in the
       bag, a friend's card tied with her red wool, her chair at home with the finished scarf over its back */
    bag: of("ride/bag.png", 368, 512, { u: 4.57, flip: true }),
    knitting: of("ride/knitting.png", 512, 158),
    card: of("ride/card.png", 256, 171),
    chair: of("ride/chair.png", 212, 384),
  },
};

/* the picture lit for the time of day, when it has one (above); any other picture as it is */
export const inLight = (pic, time) => (pic && pic.lit && pic.lit.href[time] ? { ...pic, href: pic.lit.href[time] } : pic);
/* the picture in a box of the drawing: x y w h, and how it sits in the box (SVG's preserveAspectRatio) */
export const picture = (pic, x, y, w, h, fit = "xMidYMid meet") => `<image href="${pic.href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}"/>`;

/* Home's effects layer (2026-11-28). A place that has one (`motion` from its landscape; the jungle) is drawn in two
   SVG layers with a canvas between them (home-art.js), and here the canvas gets what the designer picked on the
   finer-animation page: the waterfall's spray and its splash when pressed, leaves that turn over as they fall, and
   the sitting monkey with its tail swinging, which hops when pressed. The canvas is in Home's own px; the tall
   picture's units and the print's are turned into them with the layout home-art.js drew with.

   Home is drawn again on a resize and under an open sheet: each time the old canvas leaves the page and its loop
   stops (art/fx.js), and a new one starts here. Nothing runs when the player asks for less motion; the picture then
   keeps its own still monkey, drops and leaves. */
import { makeFx, waterSpray, fallingLeaves, bendingTail, steamWisps, snowfall, rainfall, puff, steamPuffs, timetable, seaSwell, dragonflies, seedFluff, shootingStars, petalRafts, lessMotion } from "../art/fx.js";

export const fxWanted = (art) => !!(art && art.motion && art.layers) && !lessMotion();

/* opts.sound(kind): plays a sound of the place's own that no tap starts (the station's train coming and going) */
export function startHomeFx(el, art, W, H, opts = {}) {
  const M = art.motion, L = art.layout, canvas = el.querySelector("canvas.lc-fx-back");
  el.classList.remove("lc-fx-on", "lc-fx-tail");
  el._lcFx = null;
  if (!canvas) return;
  const fx = makeFx(canvas, { width: W, height: H, fps: 30 });
  const state = { water: null, tail: null, leaves: [] };
  if (M.falls) state.water = fx.add(waterSpray({ at: L.tallPx, falls: M.falls, pale: M.falls.pale }));
  /* steam: the hot spring's, rising off the pool beside the judge (`sources`, the print's units); a kettle's or a
     stall's is smaller and thinner (`size`, `rate`), and may rise from the picture itself (`tallSources`, its units) */
  if (M.steam) {
    const at = (list, P) => (list || []).map(([x, y]) => { const p = P(x, y); return [p.x, p.y]; });
    fx.add(steamWisps({ sources: [...at(M.steam.sources, L.toPx), ...at(L.tallPx && M.steam.tallSources, L.tallPx)], pale: M.steam.pale, rate: M.steam.rate || 2.2, scale: L.s * (M.steam.size || 1) }));
  }
  /* the hot spring's snow, from the top of the screen down to the pool's edge, behind the judge (the designer, 2026-11-28:
     "Not too much of them") */
  if (M.snow) state.snow = fx.add(snowfall({ width: W, to: L.toPx(0, M.snow.to).y, scale: L.s, night: M.snow.night }));
  /* leaves down the strips beside the judge's head; a place may have two kinds, each with its own strips (the
     shrine's maple on the left and ginkgo on the right) */
  for (const { strips, from, to, greens, every } of [].concat(M.leaves || [])) {
    state.leaves.push(fx.add(fallingLeaves({ strips: strips.map(([a, b]) => [L.tallPx(a, 0).x, L.tallPx(b, 0).x]), from: L.tallPx(0, from).y, to: L.tallPx(0, to).y, greens, ...(every ? { every } : {}) })));
  }
  /* rain beyond the eaves, in the tall picture's units, behind the judge */
  if (M.rain && L.tallPx) {
    const [x0, y0, x1, y1] = M.rain.box, a = L.tallPx(x0, y0), b = L.tallPx(x1, y1);
    state.rain = fx.add(rainfall({ box: [a.x, a.y, b.x, b.y], colour: M.rain.colour, scale: L.s }));
  }
  /* the five stops of 2026-12-07, one thing each that no other stop has (art/fx.js), all in the tall picture's
     units: crests on the cape's sea, dragonflies over the dyer's river, dandelion seeds over the pasture, a shooting
     star over the moon-viewing hill (its `motion` gives it at night only), petals in rafts on the canal */
  if (L.tallPx) {
    const boxOf = ([x0, y0, x1, y1]) => { const a = L.tallPx(x0, y0), b = L.tallPx(x1, y1); return [a.x, a.y, b.x, b.y]; };
    if (M.swell) state.swell = fx.add(seaSwell({ ...M.swell, box: boxOf(M.swell.box), scale: L.s }));
    if (M.dragonflies) state.flies = fx.add(dragonflies({ ...M.dragonflies, box: boxOf(M.dragonflies.box), scale: L.s }));
    if (M.fluff) state.fluff = fx.add(seedFluff({ ...M.fluff, box: boxOf(M.fluff.box), scale: L.s }));
    if (M.stars) state.stars = fx.add(shootingStars({ ...M.stars, box: boxOf(M.stars.box), scale: L.s }));
    if (M.rafts) state.rafts = fx.add(petalRafts({ ...M.rafts, box: boxOf(M.rafts.box), scale: L.s }));
  }
  /* the train station's locomotive (a proposal, 2026-11-28): a little steam from its chimney while it stands, a gush
     when it is pressed and when it starts off (the designer, 2026-11-28; art/fx.js steamPuffs); and its timetable (the designer's 丁): every so often the signal drops, it whistles and pulls out past the
     judge, and comes in again from the left. Its points are in the print's units; lc-train-run is its group in the
     picture, moved here along the rails */
  if (M.train) {
    /* the points are in the print's units, or in the tall picture's when the train is part of the scenery */
    const S = M.train, P = S.space === "tall" && L.tallPx ? L.tallPx : L.toPx, unit = (P(0, 100).y - P(0, 0).y) / 100;
    state.steam = fx.add(steamPuffs({ at: P(...S.chimney), dir: S.dir, scale: unit, size: S.size || 1, cream: S.night ? "#d4dce6" : "#f6efe0", top: L.T / (400 / W) }));
    const run = el.querySelector(".lc-train-run"), signal = el.querySelector('[data-tap="signal"]');
    if (M.run && run) {
      if (opts.prepare) opts.prepare();
      state.run = fx.add(timetable({ ...M.run,
        move: (dx, v) => { run.style.transform = dx ? `translateX(${dx.toFixed(2)}px)` : ""; state.steam.shift(dx * unit); state.steam.pace(v * unit); },
        /* the signal drops as the train is about to go, and stands up again once it has gone; from the drop until
           the train is back at the platform it cannot be pressed (data-locked; app.js wireTaps, and the tap below) */
        on: (what) => {
          if (signal && what === "clear") { signal.classList.add("lc-clear"); signal.setAttribute("data-locked", ""); }
          if (signal && what === "gone") signal.classList.remove("lc-clear");
          if (signal && what === "in") signal.removeAttribute("data-locked");
          /* starting off, it blows as much steam as when it is pressed */
          if (what === "depart") state.steam.burst();
          /* its sounds: a little departure tune, the whistle and the first chuffs as the signal drops; the last
             chuffs and a ding-dong as it comes to a stop */
          if (what === "clear" && opts.sound) opts.sound("train-out");
          if (what === "near" && opts.sound) opts.sound("train-in");
        } }));
    }
  }
  el.classList.add("lc-fx-on");
  if (M.tail) {
    const img = new Image();
    img.onload = () => {
      if (!canvas.isConnected) return;
      const [x, y, w, h] = M.tail.box, p = L.toPx(x, y), q = L.toPx(x + w, y + h);
      state.tail = fx.add(bendingTail({ img, box: { x: p.x, y: p.y, w: q.x - p.x, h: q.y - p.y, unit: (q.y - p.y) / h }, cut: M.tail.cut, line: M.tail.line, half: M.tail.half }));
      el.classList.add("lc-fx-tail");
    };
    img.src = M.tail.href;
  }
  /* a press on the water splashes; a press on the sitting monkey makes the one on the canvas hop */
  el._lcFx = {
    tap(t) {
      if (t.dataset.tap === "waterfall" && state.water) state.water.splash();
      if (t.dataset.tap === "train" && state.steam) state.steam.burst();
      /* the signal pressed sends a standing train off (the designer, 2026-11-28); it still goes by itself at its time too */
      if (t.dataset.tap === "signal" && state.run && !t.hasAttribute("data-locked")) state.run.go();
      if (t.dataset.tap === "monkey" && state.tail && t.querySelector(".lc-fx-sit")) state.tail.hop();
      /* the shishi-odoshi pressed: as its tube comes down, the water it held splashes off the stone */
      if (t.dataset.tap === "shishi" && M.shishi) { const p = (M.shishi.tall ? L.tallPx : L.toPx)(M.shishi.at[0], M.shishi.at[1]); setTimeout(() => { if (canvas.isConnected) fx.add(puff({ x: p.x, y: p.y, colours: ["#eef6fa", "#cfe3ea", "#a9c6d6"], count: 12, speed: .7, spread: 1.1, life: [.4, .7] })); }, 150); }
      /* a thing that lets something out when it is pressed (`puffs`: a kettle's steam, a watering can's drops), at a
         point of the print or, with `tall`, of the tall picture */
      /* a tree pressed is shaken: leaves of its own kind come loose (`shake`: which of the place's leaves, how many) */
      /* the canal's water pressed: the petals near turn into a slow ring round the spot (`rafts.ring`) */
      if (t.dataset.tap === "rafts" && state.rafts && M.rafts.ring) { const p = L.tallPx(M.rafts.ring[0], M.rafts.ring[1]); state.rafts.swirl(p.x, p.y); }
      const sh = M.shake && M.shake[t.dataset.tap];
      if (sh && state.leaves[sh.set]) state.leaves[sh.set].shake(sh.count);
      const pf = M.puffs && M.puffs[t.dataset.tap];
      if (pf) {
        const p = (pf.tall && L.tallPx ? L.tallPx : L.toPx)(pf.at[0], pf.at[1]);
        const go = () => { if (canvas.isConnected) fx.add(puff({ x: p.x, y: p.y, colours: pf.colours, count: pf.count || 8, speed: .6, spread: 1, scale: L.s, life: [.45, .8] })); };
        /* `delay`: the burst comes that many ms after the press (the fish's splash, when it lands) */
        if (pf.delay) setTimeout(go, pf.delay); else go();
      }
    },
    /* a leaf on the canvas is a thing to press too (the designer, 2026-11-28): it falls quicker, once */
    leafAt: (x, y) => state.leaves.some(l => l.hit(x, y)),
    leafSpots: () => state.leaves.flatMap(l => l.positions),
  };
  if (!el._lcFxWired) {
    el._lcFxWired = true;
    el.addEventListener("click", (e) => { const t = e.target.closest ? e.target.closest("[data-tap]") : null; if (t && el._lcFx) el._lcFx.tap(t); });
    /* first, before anything behind it answers: a press on a leaf is the leaf's. The leaves fall between the
       scenery and the judge, so what the judge's layer covers is the judge's */
    el.addEventListener("click", (e) => {
      if (!el._lcFx || !el._lcFx.leafAt) return;
      const t = e.target.closest ? e.target.closest("[data-tap]") : null;
      if (t && t.closest(".lc-front")) return;
      const r = el.getBoundingClientRect();
      if (el._lcFx.leafAt(e.clientX - r.left, e.clientY - r.top)) e.stopPropagation();
    }, true);
  }
}

/* a Home without an effects layer: nothing of the last one stays on the element */
export function stopHomeFx(el) {
  el.classList.remove("lc-fx-on", "lc-fx-tail");
  el._lcFx = null;
}

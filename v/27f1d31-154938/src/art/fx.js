/* Longcat's own small effects layer (2026-11-27). the designer asked ChatGPT how to make the animation finer and chose to try
   its proposal C (an effects layer with particles and mesh deformation) as I adjusted it: our own few hundred lines
   instead of PixiJS, so the game keeps "no dependencies"; drawn like the prints (flat shapes, the key line, the
   palette; no glow). On the trial page (tools/art/motion.mjs, picks of 2026-11-28) the designer kept all four: the waterfall's
   spray, leaves that turn over, the sitting monkey's tail bent as a mesh, and paper for a good take.

   One canvas over a picture, in that picture's own px (`width`; `k` scales them to the canvas). Everything that moves
   is an effect: { step(dt, t), draw(ctx, t), done }. The loop runs only while there is an effect, at most `fps`
   times a second, and never while the page is hidden. A canvas taken out of the page (Home drawn again, another
   screen) stops its loop and lets go of its listeners at the next frame. Nobody makes one when the player asks for
   less motion (prefers-reduced-motion): the pictures then stand as they are. */
export const INK = "#262122";
export const PALETTE = { red: "#bf452d", yuzu: "#ebb229", indigo: "#33517a", green: "#5d8a63", cream: "#f6efe0", teal: "#3f8fa6" };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const ease = t => 1 - Math.pow(1 - t, 3);

export const lessMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function makeFx(canvas, { width = 393, height = 682, fps = 60, onIdle = null } = {}) {
  const ctx = canvas.getContext("2d");
  const effects = new Set();
  let speed = 1, raf = 0, last = 0, drawn = 0, clock = 0, k = 1, dpr = 1, gone = false;
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(3, window.devicePixelRatio || 1); k = r.width / width || 1;
    canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
  };
  const wipe = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); };
  const destroy = () => { gone = true; effects.clear(); cancelAnimationFrame(raf); raf = 0; document.removeEventListener("visibilitychange", wake); window.removeEventListener("resize", refit); };
  const frame = now => {
    raf = 0;
    if (!canvas.isConnected) return destroy();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)) * speed; last = now; clock += dt;
    for (const e of [...effects]) { e.step(dt, clock); if (e.done) effects.delete(e); }
    if (now - drawn >= 1000 / fps - 4 || !effects.size) {
      drawn = now; wipe();
      ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
      for (const e of effects) e.draw(ctx, clock);
    }
    if (effects.size) { if (!document.hidden) raf = requestAnimationFrame(frame); }
    else if (onIdle) onIdle();
  };
  function wake() { if (!gone && !raf && effects.size && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function refit() { if (!canvas.isConnected) return destroy(); fit(); wake(); }
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("resize", refit);
  fit();
  return {
    add(e) { effects.add(e); wake(); return e; },
    remove(e) { if (e) effects.delete(e); if (!effects.size) wipe(); },
    clear() { effects.clear(); wipe(); },
    set speed(v) { speed = v; }, get speed() { return speed; },
    fit, destroy,
  };
}

/* ---------- particles: small flat things that fly, fall and fade ---------- */
function particles() {
  const list = [];
  return {
    list,
    step(dt) {
      for (const p of list) {
        p.age += dt;
        p.vy += (p.g || 0) * dt;
        if (p.drag) { p.vx *= Math.exp(-p.drag * dt); p.vy *= Math.exp(-p.drag * dt); }
        if (p.fall && p.vy > p.fall) p.vy += (p.fall - p.vy) * Math.min(1, 6 * dt);
        p.x += p.vx * dt + (p.wob ? Math.sin(p.age * p.wobW + p.ph) * p.wob * dt : 0);
        p.y += p.vy * dt;
        p.rot += (p.spin || 0) * dt; p.flip += (p.flipW || 0) * dt;
      }
      for (let i = list.length - 1; i >= 0; i--) if (list[i].age >= list[i].life) list.splice(i, 1);
    },
  };
}
const alphaOf = p => { const f = p.age / p.life; return f < (p.fadeIn || 0) ? f / p.fadeIn : f > 1 - (p.fadeOut || 0.3) ? Math.max(0, (1 - f) / (p.fadeOut || 0.3)) : 1; };

/* WATER: drops off the waterfall and a little spray at its foot, all the time; `splash()` when the water is pressed.
   at(x, y) turns the picture's own units into phone px; falls = { left, right, top, foot } in those units */
export function waterSpray({ at, falls, pale = "#f6fafc", rate = 12, scale = 1 }) {
  const P = particles(); let due = 0;
  const drop = (x, y, vx, vy, r) => P.list.push({ x, y, vx, vy, g: 230, r, age: 0, life: rnd(.55, .9), fadeOut: .35, kind: "drop" });
  const puff = (x, y, r) => P.list.push({ x, y, vx: rnd(-8, 4), vy: rnd(-16, -8), r, grow: rnd(1.6, 2.4), age: 0, life: rnd(.9, 1.4), fadeIn: .15, fadeOut: .6, kind: "puff" });
  const foot = () => { const x = rnd(falls.left - 4, falls.right - 6); return at(x, falls.foot - rnd(4, 10)); };
  return {
    step(dt) {
      due += dt * rate;
      while (due >= 1) { due -= 1; const p = foot(); drop(p.x, p.y, rnd(-34, 8) * scale, rnd(-78, -38) * scale, rnd(1.1, 2.2) * scale); if (Math.random() < .18) puff(p.x, p.y + 2, rnd(4, 7) * scale); }
      P.step(dt);
    },
    draw(ctx) { drawWater(ctx, P.list, pale); },
    splash() {
      /* the water throws drops out of its left side, where it shows on every phone, and the foot bursts */
      for (let i = 0; i < 26; i++) { const y = rnd(falls.top + 50, falls.foot - 20), p = at(falls.left + rnd(-2, 3), y); drop(p.x, p.y, rnd(-95, -35) * scale, rnd(-70, 10) * scale, rnd(1.3, 2.6) * scale); }
      for (let i = 0; i < 22; i++) { const p = foot(); drop(p.x, p.y, rnd(-70, 20) * scale, rnd(-150, -80) * scale, rnd(1.4, 2.8) * scale); }
      for (let i = 0; i < 5; i++) { const p = foot(); puff(p.x, p.y, rnd(7, 11) * scale); }
    },
  };
}
function drawWater(ctx, list, pale) {
  for (const p of list) {
    const a = alphaOf(p); if (a <= 0) continue;
    ctx.globalAlpha = a;
    if (p.kind === "puff") {
      const r = p.r * (1 + (p.grow - 1) * ease(p.age / p.life));
      ctx.globalAlpha = a * .55; ctx.fillStyle = pale;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.5, r, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = pale; ctx.strokeStyle = INK; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/* STEAM off the hot spring's pool beside the judge (2026-11-28): soft flat puffs that rise, widen, sway slowly and
   thin out, a few at a time; already rising when the layer starts. sources: [[x, y], ...] in phone px; rate: puffs a
   second in all */
export function steamWisps({ sources, pale = "#f8f7f2", rate = 2.2, scale = 1 }) {
  const P = particles(); let due = 0;
  const spawn = () => { const [x, y] = pick(sources); P.list.push({ x: x + rnd(-8, 8) * scale, y, vx: rnd(-3, 3) * scale, vy: rnd(-16, -10) * scale, wob: rnd(5, 9) * scale, wobW: rnd(.6, 1.1), ph: rnd(0, 6.3), r: rnd(6, 10) * scale, grow: rnd(2.2, 3), age: 0, life: rnd(3.4, 5), fadeIn: .25, fadeOut: .55 }); };
  const step = dt => { due += dt * rate; while (due >= 1) { due -= 1; spawn(); } P.step(dt); };
  for (let t = 0; t < 4; t += .1) step(.1);
  return {
    step,
    draw(ctx) {
      ctx.fillStyle = pale;
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        const r = p.r * (1 + (p.grow - 1) * ease(p.age / p.life));
        ctx.globalAlpha = a * .42; ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.15, r * .8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = a * .3; ctx.beginPath(); ctx.ellipse(p.x + r * .45, p.y - r * .55, r * .7, r * .55, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* SNOW that comes down from the sky (the hot spring, 2026-11-28; the designer, the same day: "can you add snow particles in the spring location falling from the sky. Not too much of them"): a
   few flat flakes at a time over the whole width, each drifting down slowly and swaying, the bigger ones nearer and a
   little quicker, gone at the pool's edge; already falling when the layer starts. A thin blue-grey edge keeps a
   flake seen against the snowy sky. width: the canvas's px across; from, to: y in px; rate: flakes a second */
export function snowfall({ width, from = -8, to, rate = .9, scale = 1, night = false }) {
  const P = particles(); let due = 0;
  const spawn = () => {
    const near = Math.random(), r = (1.8 + near * 1.8) * scale;
    P.list.push({ x: rnd(-10, width + 10), y: from, vx: rnd(-3, 3) * scale, vy: (24 + near * 18) * scale, wob: rnd(8, 16) * scale, wobW: rnd(.5, 1.1), ph: rnd(0, 6.3), r, age: 0, life: 99, fadeIn: 0 });
  };
  const step = dt => { due += dt * rate; while (due >= 1) { due -= 1; spawn(); } P.step(dt); for (const p of P.list) if (p.y > to) p.age = p.life; };
  for (let t = 0; t < 16; t += .1) step(.1);
  return {
    step,
    /* how many are falling (for the tests) */
    get count() { return P.list.length; },
    draw(ctx) {
      ctx.fillStyle = night ? "#e9eff6" : "#ffffff"; ctx.strokeStyle = night ? "rgba(233,239,246,.35)" : "rgba(108,136,160,.45)"; ctx.lineWidth = .7;
      for (const p of P.list) {
        const a = Math.min(1, (to - p.y) / 30, (p.y - from + 6) / 20); if (a <= 0) continue;
        ctx.globalAlpha = a * .92; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* LEAVES that come down the two strips beside the judge's head, one at a time: each sways, tilts with its sway and
   turns over (its underside a darker green) as a real leaf does. strips: [[x0, x1], ...] in phone px; from: y to
   start at; to: y to be gone by */
export function fallingLeaves({ strips, from, to, greens, every = [2.6, 4.6], scale = 1 }) {
  const P = particles(); let due = .4, side = 0;
  let LEAF = null; // made when first drawn (a page has Path2D, the tests do not)
  const spawn = () => {
    const [x0, x1] = strips[side++ % strips.length];
    P.list.push({ x: rnd(x0, x1), y: from, vx: 0, vy: rnd(20, 27) * scale, wob: rnd(26, 40) * scale, wobW: rnd(1.1, 1.6), ph: rnd(0, 6.3), rot: rnd(-.6, .6), spin: 0, flip: rnd(0, 6.3), flipW: rnd(1.8, 3.2), s: rnd(.85, 1.15) * scale, age: 0, life: 99, fadeIn: 0, colour: Math.random() < .5 ? 2 : 3 });
  };
  return {
    step(dt) {
      due -= dt; if (due <= 0) { spawn(); due = rnd(every[0], every[1]); }
      P.step(dt);
      for (const p of P.list) if (p.y > to) p.age = p.life;
    },
    /* a press at x y (the canvas's px): the nearest leaf within reach that has not been pressed falls three and a
       half times as fast, swaying less and turning over quicker; a leaf answers once (the designer, 2026-11-28). True when
       one did */
    hit(x, y, reach = 20 * scale) {
      let best = null, d0 = reach;
      for (const p of P.list) {
        if (p.tapped) continue;
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < d0 && p.y > from + 8) { d0 = d; best = p; }
      }
      if (!best) return false;
      best.tapped = true; best.vy *= 3.5; best.wob *= .5; best.flipW *= 1.8;
      return true;
    },
    /* where the leaves are now (for the tests) */
    get positions() { return P.list.map(p => ({ x: p.x, y: p.y, vy: p.vy, tapped: !!p.tapped })); },
    draw(ctx) {
      LEAF = LEAF || new Path2D("M0 0Q5 -7 15 -5Q21 -2 23 0Q20 4 14 5Q5 6 0 0Z");
      for (const p of P.list) {
        const tilt = Math.cos(p.age * p.wobW + p.ph) * .7, turn = Math.cos(p.flip);
        const fade = Math.min(1, (to - p.y) / 40, (p.y - from + 12) / 24);
        if (fade <= 0) continue;
        ctx.save(); ctx.globalAlpha = Math.max(0, fade);
        ctx.translate(p.x, p.y); ctx.rotate(p.rot + tilt); ctx.scale(p.s, p.s * (Math.abs(turn) < .12 ? .12 * Math.sign(turn || 1) : turn)); ctx.translate(-11.5, 0);
        ctx.fillStyle = greens[turn < 0 ? 1 : p.colour]; ctx.strokeStyle = INK; ctx.lineWidth = 1 / p.s;
        ctx.fill(LEAF); ctx.stroke(LEAF);
        ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(11, -1.5, 21, 0); ctx.lineWidth = .6 / p.s; ctx.stroke();
        ctx.restore();
      }
    },
  };
}

/* STEAM from a locomotive's chimney (the train station, 2026-11-28, a proposal; the designer: "clicking the train it will
   have the train sound and the steam would move"). Flat cream puffs with the key line, in the print's way: each is
   three or four round lobes, outlined once round all of them (every lobe stroked, then every lobe filled over it),
   that rise, grow, lean with the drift and fade. How much (the designer, 2026-11-28: 「火車的蒸氣在按的時候噴出像現在靜止的一樣多
   靜止的時候噴一點點就好 輪胎附近的蒸氣不需要 在啟動的時候噴出和按一樣多的蒸氣」):
   - standing, a little: a small puff now and then (`rate` a second, at IDLE of the size);
   - `burst()`, when the train is pressed and when it starts off: as much as stood in the air before that day, about
     GUSH puffs of the full size let out over GUSH_S seconds;
   - going, more as it speeds up, from the chimney only: nothing comes out low by the wheels any more.
   at: the chimney's mouth in the canvas's px; dir: the way the steam leans (-1 left); scale: px to one unit of the
   print; size: how big the puffs are against a small chimney (the big locomotive's are about twice); top: puffs fade
   out before they reach it (the top row of buttons). When the train moves, `shift(dx)` moves where the steam comes
   from by dx px and `pace(v)` (px a second) puffs faster; a puff stays where it was let out, so a moving train leaves
   its steam behind it */
const IDLE = .7, GUSH = 4, GUSH_S = .9;
export function steamPuffs({ at, dir = -1, scale = 1, size = 1, cream = PALETTE.cream, rate = .45, top = -1e9 }) {
  const P = particles(); let due = .6, off = 0, speed = 0, gush = 0, gushDue = 0;
  const SHAPES = [[[0, 0, 1], [.72, -.28, .74], [-.66, -.18, .7], [.08, -.72, .66]], [[0, 0, 1], [-.75, -.2, .72], [.6, -.45, .68]], [[0, 0, 1], [.7, .05, .7], [-.55, -.5, .66], [-.8, .15, .6]]];
  const puff = (x, y, r, vx, vy, life, grow) => P.list.push({ x, y, vx, vy, r: r * size, grow, age: 0, life, fadeIn: .1, fadeOut: .45, drag: .45, wob: 7 * scale * size, wobW: rnd(1.4, 2.4), ph: rnd(0, 6.3), lobes: pick(SHAPES), rot: rnd(-.5, .5), spin: rnd(-.25, .25) });
  const up = v => v * (1 + (size - 1) * .5); // a bigger chimney blows a little faster
  /* one puff from the chimney; k: its size against a full one */
  const chimney = (k = 1, lift = 1) => puff(at.x + off + rnd(-1, 1) * scale, at.y - 2 * scale, rnd(4.5, 6) * scale * k, dir * rnd(5, 12) * scale, -up(rnd(26, 36) * lift) * scale, rnd(2.4, 3.1), rnd(2.3, 3));
  return {
    step(dt) {
      const going = speed > 6 * scale;
      due += dt * (rate + Math.min(6, speed / (40 * scale)));
      while (due >= 1) { due -= 1; chimney(going ? 1 : IDLE); }
      if (gush > 0) { gushDue += dt * (GUSH - 1) / GUSH_S; gush -= dt; while (gushDue >= 1) { gushDue -= 1; chimney(1, 1.25); } }
      P.step(dt);
      for (const p of P.list) if (p.y < top + 14 && p.age < p.life * .8) p.life = Math.min(p.life, p.age / .8 + .01);
    },
    /* the train pressed, or starting off: a gush of full puffs (the first at once) */
    burst() { if (gush <= 0) { chimney(1, 1.25); gushDue = 0; gush = GUSH_S; } },
    shift(dx) { off = dx; },
    pace(v) { speed = Math.abs(v); },
    /* how many puffs are in the air (for the tests) */
    get count() { return P.list.length; },
    get positions() { return P.list.map(p => ({ x: p.x, y: p.y })); },
    draw(ctx) {
      ctx.strokeStyle = INK; ctx.fillStyle = cream;
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        const r = p.r * (1 + (p.grow - 1) * ease(p.age / p.life)), lean = Math.sin(p.age * p.wobW + p.ph) * .08;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot + lean);
        ctx.lineWidth = 2.2 * scale;
        for (const pass of ["stroke", "fill"]) for (const [lx, ly, lr] of p.lobes) { ctx.beginPath(); ctx.arc(lx * r, ly * r, lr * r, 0, Math.PI * 2); ctx[pass](); }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* A TIMETABLE for a train that stands, pulls out and comes in again (the train station, 2026-11-28, the designer's 丁). Not
   drawn: each step it says how far along the rails the train is (`move(dx, speed)`, in the units `out` and `back`
   are in) and names what happens as it happens (`on(name)`): "clear" (the signal drops, `clear` seconds before it
   goes), "depart", "gone" (off the screen on the right), "arrive" (it starts coming in from the left), "near" (three
   seconds before it stops), "in" (it has stopped). It stands `stand` seconds, goes over `depart` (speeding up), is away `away`, comes in over `arrive`
   (slowing down); `start` is how far into its stand it begins */
export function timetable({ stand = 40, clear = 2.5, depart = 8, away = 6, arrive = 6, start = 0, out, back, move = () => {}, on = () => {} }) {
  const T = stand + depart + away + arrive, at = { clear: stand - clear, depart: stand, gone: stand + depart, arrive: stand + depart + away, near: stand + depart + away + Math.max(0, arrive - 3) };
  let t = start;
  const where = p => {
    if (p < stand) return [0, 0];
    if (p < stand + depart) { const f = (p - stand) / depart; return [out * f * f, 2 * out * f / depart]; }
    if (p < at.arrive) return [out, 0];
    const f = (p - at.arrive) / arrive; return [back * (1 - f) * (1 - f), 2 * back * (1 - f) / arrive];
  };
  move(...where(start % T));
  return {
    step(dt) {
      const p0 = t % T; t += dt; const p = t % T;
      for (const [name, x] of Object.entries(at)) if ((p0 < x && p >= x) || (p < p0 && (x > p0 || x <= p))) on(name);
      if (p < p0) on("in");
      move(...where(p));
    },
    draw() {},
    /* the signal pressed (the designer, 2026-11-28: "when user press this thing, the train departs. And while the train moves you can't toggle
       that thing anymore until train comes back. It toggles back by itself when train leaves the station"): a train that
       stands goes now, the signal dropping at once and the train `clear` seconds later, as at its time; true if it
       did. One that is going, away or coming in does nothing (false) */
    go() { const p = t % T; if (p >= at.clear) return false; t += at.clear - p - 1e-6; return true; },
    /* standing at the platform, the signal not yet dropped */
    get standing() { return t % T < at.clear; },
    /* where it is in its round, in seconds (for the tests and the board) */
    get time() { return t % T; },
    get length() { return T; },
    skip(to) { t = to; move(...where(t % T)); },
  };
}

/* A GOOD TAKE: a handful of paper pieces thrown up from the judge's head (slips, stars, dots, in the palette with
   the key line) that flutter down turning over, and one thin ring. One shot; done when the last piece is gone */
export function paperBurst({ x, y, scale = 1, count = 44 }) {
  const P = particles(), colours = [PALETTE.red, PALETTE.yuzu, PALETTE.indigo, PALETTE.green, PALETTE.cream, PALETTE.teal];
  for (let i = 0; i < count; i++) {
    const ang = rnd(-Math.PI * .92, -Math.PI * .08), v = rnd(170, 330) * scale;
    P.list.push({ x: x + rnd(-8, 8), y: y + rnd(-4, 6), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 420 * scale, drag: .9, fall: rnd(50, 80) * scale, wob: rnd(20, 50) * scale, wobW: rnd(3, 6), ph: rnd(0, 6.3), rot: rnd(0, 6.3), spin: rnd(-5, 5), flip: rnd(0, 6.3), flipW: rnd(6, 12), age: 0, life: rnd(2.1, 3.1), fadeOut: .22, shape: pick(["slip", "slip", "star", "dot", "tri"]), c: pick(colours), s: rnd(.85, 1.25) * scale });
  }
  let ring = 0;
  return {
    done: false,
    step(dt) { ring += dt; P.step(dt); if (!P.list.length) this.done = true; },
    draw(ctx) {
      if (ring < .55) { const f = ring / .55; ctx.globalAlpha = 1 - f; ctx.strokeStyle = PALETTE.red; ctx.lineWidth = 2.2 * scale * (1 - f * .6); ctx.beginPath(); ctx.arc(x, y, (14 + 70 * ease(f)) * scale, 0, Math.PI * 2); ctx.stroke(); }
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.s * Math.cos(p.flip), p.s);
        ctx.fillStyle = p.c; ctx.strokeStyle = INK; ctx.lineWidth = .9 / p.s; ctx.beginPath();
        if (p.shape === "slip") ctx.rect(-2, -4.2, 4, 8.4);
        else if (p.shape === "dot") ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
        else if (p.shape === "tri") { ctx.moveTo(0, -4); ctx.lineTo(3.8, 3); ctx.lineTo(-3.8, 3); ctx.closePath(); }
        else for (let j = 0; j < 10; j++) { const r = j % 2 ? 2.1 : 5, t = -Math.PI / 2 + j * Math.PI / 5; ctx[j ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r); }
        if (p.shape === "star") ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* A PUFF: a few small things thrown up from x y that fall and fade in under a second: dots of yarn fluff with the key
   line, and `stars` small four-point stars. For a note that lands (the yarn's colours, stars) and for one that gets
   away (grey fluff, slower, no stars) on the singing screen. One shot */
export function puff({ x, y, colours, count = 9, stars = 0, speed = 1, spread = .9, scale = 1, life = [.55, .85] }) {
  const P = particles();
  for (let i = 0; i < count + stars; i++) {
    const ang = -Math.PI / 2 + rnd(-spread, spread), v = rnd(70, 150) * speed * scale;
    P.list.push({ x: x + rnd(-6, 6) * scale, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 320 * scale, drag: 1.2, age: 0, life: rnd(life[0], life[1]), fadeOut: .4, r: rnd(1.6, 3) * scale, c: pick(colours), star: i >= count, rot: rnd(0, 6.3), spin: rnd(-6, 6) });
  }
  return {
    done: false,
    step(dt) { P.step(dt); if (!P.list.length) this.done = true; },
    draw(ctx) {
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.lineWidth = .9 * scale;
        if (p.star) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = PALETTE.yuzu; star4(ctx, 4.6 * scale); ctx.fill(); ctx.stroke(); ctx.restore(); }
        else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    },
  };
}
const star4 = (ctx, r) => { ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * .3 : r, t = -Math.PI / 2 + j * Math.PI / 4; ctx[j ? "lineTo" : "moveTo"](Math.cos(t) * rr, Math.sin(t) * rr); } ctx.closePath(); };
const noteShape = (ctx, s) => { ctx.beginPath(); ctx.ellipse(-2.6 * s, 0, 3.2 * s, 2.5 * s, -.35, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(.4 * s, 0); ctx.lineTo(.4 * s, -11 * s); ctx.quadraticCurveTo(4.5 * s, -10 * s, 6 * s, -5.5 * s); ctx.stroke(); };

/* A RUN OF GOOD NOTES (the singing screen's combo, in the print's way instead of the bright CSS one): in the box
   x y w h, stars that pop up and fade one after another (tier 1 and up), notes in ink that rise and sway (2 and up),
   and paper that falls turning over (4 and up). `tier` can change while it runs; `end()` fades it out */
export function comboSky({ box, tier = 1, scale = 1 }) {
  const { x, y, w, h } = box, P = particles(), spots = [];
  let level = tier, ending = 0, noteDue = 0, paperDue = 0;
  for (let i = 0; i < 7; i++) spots.push({ x: x + rnd(.04, .96) * w, y: y + rnd(.04, .7) * h, ph: rnd(0, 1), per: rnd(1.3, 2.1), s: rnd(.7, 1.15) * scale });
  return {
    done: false,
    set tier(v) { level = v; if (v > 0) ending = 0; },
    end() { ending = ending || .001; },
    step(dt) {
      if (ending) { ending += dt; if (ending > .6) this.done = true; }
      noteDue -= dt; paperDue -= dt;
      if (level >= 2 && noteDue <= 0 && !ending) { noteDue = rnd(.5, .9); P.list.push({ kind: "note", x: x + rnd(.08, .92) * w, y: y + h + 10, vx: 0, vy: -rnd(38, 55) * scale, wob: 18 * scale, wobW: rnd(2, 3), ph: rnd(0, 6), age: 0, life: rnd(2.6, 3.4), fadeIn: .1, fadeOut: .3, s: rnd(.9, 1.2) * scale, rot: 0 }); }
      if (level >= 4 && paperDue <= 0 && !ending) { paperDue = rnd(.12, .22); P.list.push({ kind: "paper", x: x + rnd(0, 1) * w, y: y - 8, vx: 0, vy: rnd(50, 80) * scale, wob: rnd(20, 40) * scale, wobW: rnd(3, 5), ph: rnd(0, 6), rot: rnd(0, 6), spin: rnd(-3, 3), flip: rnd(0, 6), flipW: rnd(5, 9), age: 0, life: h / (60 * scale) + 1, fadeOut: .15, c: pick([PALETTE.red, PALETTE.yuzu, PALETTE.indigo, PALETTE.green, PALETTE.cream]), s: rnd(.8, 1.1) * scale }); }
      P.step(dt);
    },
    draw(ctx, t) {
      const fade = ending ? Math.max(0, 1 - ending / .6) : 1;
      ctx.strokeStyle = INK; ctx.lineWidth = 1.1 * scale;
      if (level >= 1) for (const sp of spots) {
        const k = ((t / sp.per + sp.ph) % 1), pop = k < .5 ? Math.sin(k / .5 * Math.PI) : 0;
        if (pop <= 0) continue;
        ctx.save(); ctx.globalAlpha = fade; ctx.translate(sp.x, sp.y); ctx.scale(pop * sp.s, pop * sp.s); ctx.fillStyle = PALETTE.yuzu; star4(ctx, 9); ctx.lineWidth = 1.2 / Math.max(.3, pop * sp.s); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      for (const p of P.list) {
        const a = alphaOf(p) * fade; if (a <= 0) continue;
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y);
        if (p.kind === "note") { ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * p.s; noteShape(ctx, p.s * 1.3); }
        else { ctx.rotate(p.rot); ctx.scale(p.s * Math.cos(p.flip), p.s); ctx.fillStyle = p.c; ctx.strokeStyle = INK; ctx.lineWidth = .9 / p.s; ctx.beginPath(); ctx.rect(-2.2, -4.4, 4.4, 8.8); ctx.fill(); ctx.stroke(); }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* The paper burst on a canvas of its own over the whole page (class lc-fx-burst, styles.css), at x y in the page's
   px; the canvas goes when the last piece is down. For a good take (take-screen.js) and the sun or moon pressed
   when its time of day is all done (ui/home.js). Nothing with less motion */
export function burstOver(x, y) {
  if (lessMotion() || typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.className = "lc-fx-burst";
  c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const fx = makeFx(c, { width: innerWidth, height: innerHeight, onIdle: () => c.remove() });
  return fx.add(paperBurst({ x, y }));
}

/* A PICTURE WHOSE TAIL BENDS (mesh deformation). A generated picture is one still image; here its tail is cut into
   a strip of triangles along the tail's middle line and each triangle drawn where the bent tail puts it, so the tail
   swings like a rope while the rest of the picture stays as it is. img: the picture; box: where it is drawn, in
   phone px ({ x, y, w, h }, the picture fitted inside as SVG's xMidYMid meet); cut: the picture's row below which
   only the tail is; line: the tail's middle line in the picture's px, from where it leaves the body to its tip;
   half: half its width with the key line. hop() jumps it as the game's hop does, and the tail swings after */
export function bendingTail({ img, box, cut, line, half, swing = .48, period = 2.6 }) {
  const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.min(box.w / iw, box.h / ih);
  const ox = box.x + (box.w - iw * s) / 2, oy = box.y + (box.h - ih * s) / 2;
  /* the middle line again in even steps, with its length along the way */
  const pts = resample(line, 16), lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = lens[lens.length - 1];
  const normals = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [-dy / n, dx / n]; });
  let hopAt = -9, t = 0;
  const bend = (u, time) => {
    /* how far a point u (0 at the body, 1 at the tip) turns: a slow swing that runs down the tail, and after a hop a
       quick wag that dies away */
    const idle = swing * u * Math.sin(time * Math.PI * 2 / period - u * 2.2);
    const since = time - hopAt, kick = since >= 0 && since < 2.4 ? .95 * u * Math.exp(-since / .55) * Math.sin(since * 10 - u * 1.6) : 0;
    return idle + kick;
  };
  const hopY = time => {
    /* the game's lc-hop: up 16 at 35 %, down at 70 %, a small bounce at 85 %, over .7 s (y in the print's units) */
    const f = (time - hopAt) / .7; if (f < 0 || f > 1) return [0, 0];
    const key = [[0, 0, 0], [.35, -16, -10], [.7, 0, 4], [.85, -4, 2], [1, 0, 0]];
    for (let i = 1; i < key.length; i++) if (f <= key[i][0]) { const [f0, y0, r0] = key[i - 1], [f1, y1, r1] = key[i], g = (f - f0) / (f1 - f0), e = g < .5 ? 2 * g * g : 1 - Math.pow(-2 * g + 2, 2) / 2; return [y0 + (y1 - y0) * e, r0 + (r1 - r0) * e]; }
    return [0, 0];
  };
  return {
    hop() { hopAt = t; },
    step(dt, time) { t = time; },
    draw(ctx, time) {
      const [dy, rot] = hopY(time);
      ctx.save();
      /* the hop turns round the feet, as transform-origin 50% 100% does in the game */
      const fx = ox + iw * s / 2, fy = oy + ih * s;
      ctx.translate(fx, fy + dy * (box.unit || 1)); ctx.rotate(rot * Math.PI / 180); ctx.translate(-fx, -fy);
      ctx.translate(ox, oy); ctx.scale(s, s);
      /* the body: the picture above the cut, as it is */
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, iw, cut + .6); ctx.clip(); ctx.drawImage(img, 0, 0); ctx.restore();
      /* the tail: each step of the middle line turned by the bend at its place, joined end to end */
      const q = [pts[0]], ang = [0];
      for (let i = 1; i < pts.length; i++) {
        const a = bend(lens[i] / L, time), dx = pts[i][0] - pts[i - 1][0], dy2 = pts[i][1] - pts[i - 1][1], c = Math.cos(a), sn = Math.sin(a);
        q.push([q[i - 1][0] + dx * c - dy2 * sn, q[i - 1][1] + dx * sn + dy2 * c]); ang.push(a);
      }
      const side = (p, n, a, sign) => { const c = Math.cos(a), sn = Math.sin(a), nx = n[0] * c - n[1] * sn, ny = n[0] * sn + n[1] * c; return [p[0] + sign * half * nx, p[1] + sign * half * ny]; };
      for (let i = 0; i < pts.length - 1; i++) {
        const sA0 = side(pts[i], normals[i], 0, 1), sB0 = side(pts[i], normals[i], 0, -1), sA1 = side(pts[i + 1], normals[i + 1], 0, 1), sB1 = side(pts[i + 1], normals[i + 1], 0, -1);
        const dA0 = side(q[i], normals[i], ang[i], 1), dB0 = side(q[i], normals[i], ang[i], -1), dA1 = side(q[i + 1], normals[i + 1], ang[i + 1], 1), dB1 = side(q[i + 1], normals[i + 1], ang[i + 1], -1);
        triangle(ctx, img, sA0, sB0, sA1, dA0, dB0, dA1);
        triangle(ctx, img, sB0, sB1, sA1, dB0, dB1, dA1);
      }
      ctx.restore();
    },
  };
}
function resample(line, n) {
  const segs = []; let total = 0;
  for (let i = 1; i < line.length; i++) { const l = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]); segs.push(l); total += l; }
  const out = [];
  for (let k = 0; k <= n; k++) {
    let d = total * k / n, i = 0;
    while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
    const f = segs[i] ? Math.min(1, d / segs[i]) : 0;
    out.push([line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f]);
  }
  return out;
}
/* one triangle of a picture (s0 s1 s2, in its px) drawn at d0 d1 d2: clipped to the target triangle, grown by half a
   px so neighbours leave no hairline between them, and the picture moved there by the one affine map that fits */
function triangle(ctx, img, s0, s1, s2, d0, d1, d2) {
  const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3;
  const grow = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * .9, p[1] + dy / l * .9]; };
  const [g0, g1, g2] = [grow(d0), grow(d1), grow(d2)];
  const det = (s1[0] - s0[0]) * (s2[1] - s0[1]) - (s2[0] - s0[0]) * (s1[1] - s0[1]);
  if (Math.abs(det) < 1e-6) return;
  const a = ((d1[0] - d0[0]) * (s2[1] - s0[1]) - (d2[0] - d0[0]) * (s1[1] - s0[1])) / det;
  const b = ((d2[0] - d0[0]) * (s1[0] - s0[0]) - (d1[0] - d0[0]) * (s2[0] - s0[0])) / det;
  const c = ((d1[1] - d0[1]) * (s2[1] - s0[1]) - (d2[1] - d0[1]) * (s1[1] - s0[1])) / det;
  const d = ((d2[1] - d0[1]) * (s1[0] - s0[0]) - (d1[1] - d0[1]) * (s2[0] - s0[0])) / det;
  const e = d0[0] - a * s0[0] - b * s0[1], f = d0[1] - c * s0[0] - d * s0[1];
  ctx.save();
  ctx.beginPath(); ctx.moveTo(g0[0], g0[1]); ctx.lineTo(g1[0], g1[1]); ctx.lineTo(g2[0], g2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, c, b, d, e, f); ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/* ---------- New 7 places woodblock Canvas VFX (flat shapes, key line, zero glow, 30 fps) ---------- */

/* RAIN SHOWERS (Hydrangea Rainy Eaves): delicate diagonal flat rain streaks + soft concentric surface ripples */
export function rainShowers({ width, from = 72, to = 520, colour = "#cfe1ee", rippleY = 510, rate = 26, scale = 1 }) {
  const P = particles(), R = particles(); let due = 0, rDue = 0;
  const spawnDrop = () => P.list.push({
    x: rnd(-10, width + 40), y: from + rnd(-16, 16),
    vx: -58 * scale, vy: rnd(260, 340) * scale,
    len: rnd(12, 22) * scale, age: 0, life: 3, fadeIn: .05, fadeOut: .15,
  });
  const spawnRipple = (x, y) => R.list.push({
    x, y, vx: 0, vy: 0, r: rnd(2, 4) * scale, maxR: rnd(10, 17) * scale,
    age: 0, life: rnd(.55, .85), fadeIn: .08, fadeOut: .55,
  });
  const step = dt => {
    due += dt * rate;
    while (due >= 1) { due -= 1; spawnDrop(); }
    rDue += dt * 4.5;
    while (rDue >= 1) { rDue -= 1; spawnRipple(rnd(16, width - 16), rippleY + rnd(-10, 16) * scale); }
    P.step(dt); R.step(dt);
    for (const p of P.list) if (p.y > to) { if (Math.random() < .18) spawnRipple(p.x, to); p.age = p.life; }
  };
  for (let t = 0; t < 2; t += .08) step(.08);
  return {
    step,
    splash(x, y) { for (let i = 0; i < 6; i++) spawnRipple(x + rnd(-22, 22) * scale, y + rnd(-6, 12) * scale); },
    draw(ctx) {
      ctx.strokeStyle = colour; ctx.lineCap = "round"; ctx.lineWidth = 1.25 * scale;
      for (const p of P.list) {
        const a = Math.min(alphaOf(p), (to - p.y) / 28, (p.y - from + 10) / 24);
        if (a <= 0) continue;
        ctx.globalAlpha = a * .65;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len * .2, p.y + p.len); ctx.stroke();
      }
      ctx.lineWidth = 1.1 * scale;
      for (const r of R.list) {
        const a = alphaOf(r); if (a <= 0) continue;
        const rad = r.r + (r.maxR - r.r) * ease(r.age / r.life);
        ctx.globalAlpha = a * .55;
        ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * .36, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* GLOW MOTES (fireflies, golden pollen, lantern embers, cozy sunbeam dust motes): flat pulsing dots on free side strips */
export function glowMotes({ strips, from = 75, to = 480, colours = ["#f6e18b", "#fff6d1"], rate = 3.2, driftY = -12, scale = 1 }) {
  const P = particles(); let due = 0, side = 0;
  const spawn = () => {
    const [x0, x1] = strips[side++ % strips.length];
    P.list.push({
      x: rnd(x0, x1), y: rnd(from, to),
      vx: rnd(-7, 7) * scale, vy: (driftY + rnd(-5, 5)) * scale,
      wob: rnd(7, 15) * scale, wobW: rnd(.7, 1.5), ph: rnd(0, 6.3),
      r: rnd(1.8, 3.4) * scale, c: pick(colours), age: 0, life: rnd(3.2, 5.6), fadeIn: .28, fadeOut: .38,
    });
  };
  const step = dt => { due += dt * rate; while (due >= 1) { due -= 1; spawn(); } P.step(dt); };
  for (let t = 0; t < 4; t += .1) step(.1);
  return {
    step,
    burst(x, y, n = 10) {
      for (let i = 0; i < n; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(24, 64) * scale;
        P.list.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18 * scale, drag: 1.8, wob: 4 * scale, wobW: 2, ph: rnd(0, 6.3), r: rnd(2.2, 3.8) * scale, c: pick(colours), age: 0, life: rnd(.7, 1.3), fadeIn: .08, fadeOut: .5 });
      }
    },
    draw(ctx, time) {
      for (const p of P.list) {
        const pulse = .65 + .35 * Math.sin(time * 3.1 + p.ph);
        const a = alphaOf(p) * pulse; if (a <= 0) continue;
        ctx.globalAlpha = a * .85; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = .6; ctx.globalAlpha = a * .32; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* WIND RIBBONS & CLOUD WISPS (Cloud Suspension Bridge): airy alpine wind curves + drifting cloud puffs */
export function windClouds({ width, from = 90, to = 460, colour = "#f8f4ea", line = "#ffffff", rate = 1.6, scale = 1 }) {
  const P = particles(); let due = 0;
  const spawn = () => {
    const ribbon = Math.random() < .45;
    P.list.push({
      kind: ribbon ? "ribbon" : "cloud",
      x: -40 * scale, y: rnd(from, to),
      vx: (ribbon ? rnd(70, 115) : rnd(18, 32)) * scale, vy: rnd(-2, 2) * scale,
      w: (ribbon ? rnd(46, 84) : rnd(26, 46)) * scale,
      h: (ribbon ? rnd(4, 9) : rnd(9, 15)) * scale,
      ph: rnd(0, 6.3), age: 0, life: ribbon ? rnd(3.5, 5.2) : rnd(9, 14), fadeIn: .18, fadeOut: .28,
    });
  };
  const step = dt => {
    due += dt * rate;
    while (due >= 1) { due -= 1; spawn(); }
    P.step(dt);
    for (const p of P.list) if (p.x > width + 80 * scale) p.age = p.life;
  };
  for (let t = 0; t < 5; t += .12) step(.12);
  return {
    step,
    gust(y) {
      for (let i = 0; i < 4; i++) P.list.push({ kind: "ribbon", x: rnd(-10, width * .3), y: y + rnd(-35, 35) * scale, vx: rnd(130, 180) * scale, vy: rnd(-8, 4) * scale, w: rnd(56, 92) * scale, h: rnd(5, 10) * scale, ph: rnd(0, 6.3), age: 0, life: 2.2, fadeIn: .1, fadeOut: .35 });
    },
    draw(ctx) {
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "ribbon") {
          ctx.globalAlpha = a * .58; ctx.strokeStyle = line; ctx.lineWidth = 1.6 * scale; ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.bezierCurveTo(p.x + p.w * .35, p.y - p.h, p.x + p.w * .68, p.y + p.h, p.x + p.w, p.y - p.h * .3);
          ctx.stroke();
        } else {
          ctx.globalAlpha = a * .36; ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.w * .5, p.h * .5, 0, 0, Math.PI * 2);
          ctx.ellipse(p.x + p.w * .28, p.y - p.h * .25, p.w * .34, p.h * .42, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* WATER SHIMMER (Lantern Night Market Pier & Seaside Arch Bookshop): crisp horizontal flat woodblock glints */
export function waterShimmer({ x, y, w, h, colours = ["#f5c869", "#f8e4a8"], rate = 4.5, scale = 1 }) {
  const P = particles(); let due = 0;
  const spawn = () => P.list.push({
    x: x + rnd(0, w), y: y + rnd(0, h), vx: rnd(-4, 4) * scale, vy: 0,
    len: rnd(10, 24) * scale, c: pick(colours), age: 0, life: rnd(1.4, 2.6), fadeIn: .35, fadeOut: .45,
  });
  const step = dt => { due += dt * rate; while (due >= 1) { due -= 1; spawn(); } P.step(dt); };
  for (let t = 0; t < 2.5; t += .1) step(.1);
  return {
    step,
    draw(ctx) {
      ctx.lineCap = "round"; ctx.lineWidth = 2.1 * scale;
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        ctx.globalAlpha = a * .72; ctx.strokeStyle = p.c;
        ctx.beginPath(); ctx.moveTo(p.x - p.len / 2, p.y); ctx.lineTo(p.x + p.len / 2, p.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}

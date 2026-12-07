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

/* ---------- 7 Zero-Reuse Bespoke Woodblock Canvas VFX Systems (2026-12-06 V2) ----------
   Each of the 7 handcrafted stops has its own unmistakable signature visual phenomenon —
   zero shared generic motes/leaves across stops, all flat woodblock shapes at 30fps. */

/* 1. TEA TERRACES: pouring bamboo water-spout stream + stone basin ripples + horizontal valley mist ribbons + aroma spirals */
export function teaTerraceFx({ at, time = "morning", scale = 1 }) {
  const P = particles(), R = particles(); let rDue = 0, sDue = 0, mDue = 0;
  const mistCol = time === "night" ? "#a9c5d4" : time === "golden" ? "#fce3c6" : "#f6f5ee";
  const waterCol = time === "night" ? "#9cc3d8" : time === "golden" ? "#f6e6cf" : "#e6f5fa";
  const steamCol = time === "night" ? "#cfe2ec" : "#faf7ef";
  const spawnMist = (initX = null) => {
    const p = at(initX ?? -50, rnd(255, 395));
    P.list.push({ kind: "mist", x: p.x, y: p.y, vx: rnd(7, 14) * scale, vy: 0, w: rnd(56, 102) * scale, h: rnd(9, 16) * scale, age: 0, life: rnd(12, 18), fadeIn: .25, fadeOut: .3 });
  };
  const spawnAroma = (tx, ty) => {
    const p = at(tx + rnd(-5, 5), ty);
    P.list.push({ kind: "aroma", x: p.x, y: p.y, vx: rnd(-2, 2) * scale, vy: rnd(-20, -13) * scale, wob: rnd(6, 10) * scale, wobW: rnd(2.2, 3.4), ph: rnd(0, 6.3), r: rnd(3.2, 5.2) * scale, age: 0, life: rnd(2.2, 3.2), fadeIn: .2, fadeOut: .5 });
  };
  const spawnRipple = () => {
    const b = at(44 + rnd(-4, 4), 514 + rnd(-2, 2));
    R.list.push({ x: b.x, y: b.y, vx: 0, vy: 0, r: 2 * scale, maxR: rnd(14, 21) * scale, age: 0, life: rnd(.9, 1.3), fadeIn: .1, fadeOut: .6 });
  };
  for (let i = 0; i < 4; i++) spawnMist(rnd(10, 340));
  const step = dt => {
    rDue += dt * 1.9; while (rDue >= 1) { rDue -= 1; spawnRipple(); }
    sDue += dt * 1.8; while (sDue >= 1) { sDue -= 1; spawnAroma(Math.random() < .5 ? 42 : 354, Math.random() < .5 ? 366 : 410); }
    mDue += dt * .28; while (mDue >= 1) { mDue -= 1; spawnMist(); }
    P.step(dt); R.step(dt);
  };
  for (let t = 0; t < 2.5; t += .1) step(.1);
  return {
    step,
    pour(x, y) {
      for (let i = 0; i < 16; i++) P.list.push({ kind: "drop", x: x + rnd(-4, 6) * scale, y: y + rnd(-4, 4) * scale, vx: rnd(24, 58) * scale, vy: rnd(-38, -8) * scale, g: 260 * scale, r: rnd(1.8, 3.2) * scale, age: 0, life: rnd(.5, .85), fadeIn: .05, fadeOut: .35 });
      for (let i = 0; i < 6; i++) P.list.push({ kind: "aroma", x: x + rnd(-10, 10) * scale, y: y - 4 * scale, vx: rnd(-8, 8) * scale, vy: rnd(-32, -20) * scale, wob: 8 * scale, wobW: 3.5, ph: rnd(0, 6.3), r: rnd(4, 6.5) * scale, age: 0, life: rnd(1.4, 2.2), fadeIn: .12, fadeOut: .55 });
    },
    sip(x, y) {
      for (let i = 0; i < 8; i++) P.list.push({ kind: "aroma", x: x + rnd(-14, 14) * scale, y: y + rnd(-6, 6) * scale, vx: rnd(-10, 10) * scale, vy: rnd(-30, -18) * scale, wob: 9 * scale, wobW: 3, ph: rnd(0, 6.3), r: rnd(4, 6) * scale, age: 0, life: rnd(1.4, 2.2), fadeIn: .1, fadeOut: .55 });
    },
    draw(ctx, t) {
      /* Continuous flowing water arc out of the left bamboo spout into the mossy stone basin */
      const sp0 = at(44, 495), sp1 = at(44, 514);
      ctx.save();
      ctx.strokeStyle = waterCol; ctx.lineWidth = (2.8 + Math.sin(t * 14) * .45) * scale; ctx.lineCap = "round"; ctx.globalAlpha = .82;
      ctx.beginPath(); ctx.moveTo(sp0.x, sp0.y); ctx.quadraticCurveTo(sp0.x + 2 * scale, (sp0.y + sp1.y) / 2, sp1.x, sp1.y); ctx.stroke();
      ctx.restore();
      /* Basin ripples */
      ctx.strokeStyle = waterCol; ctx.lineWidth = 1.2 * scale;
      for (const r of R.list) {
        const a = alphaOf(r); if (a <= 0) continue;
        const rad = r.r + (r.maxR - r.r) * ease(r.age / r.life);
        ctx.globalAlpha = a * .68; ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * .32, 0, 0, Math.PI * 2); ctx.stroke();
      }
      /* Mist bands, aroma wisps, tea drops */
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "mist") {
          ctx.globalAlpha = a * .22; ctx.fillStyle = mistCol;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.w * .5, p.h * .5, 0, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === "aroma") {
          ctx.globalAlpha = a * .52; ctx.strokeStyle = steamCol; ctx.lineWidth = 1.7 * scale; ctx.lineCap = "round";
          const sw = Math.sin(p.age * 4 + p.ph) * 4 * scale;
          ctx.beginPath(); ctx.moveTo(p.x, p.y + p.r); ctx.quadraticCurveTo(p.x + sw, p.y, p.x - sw * .6, p.y - p.r * 1.4); ctx.stroke();
        } else {
          ctx.globalAlpha = a * .9; ctx.fillStyle = "#c9d98c"; ctx.strokeStyle = INK; ctx.lineWidth = .7;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* 2. TORII SHRINE: real 5-point crimson maple (momiji) & fan-shaped golden ginkgo (ichou) + lantern aura + sacred bell rings */
export function shrineFx({ at, time = "morning", scale = 1 }) {
  const P = particles(), RINGS = particles(); let due = .4, side = 0;
  let MAPLE = null, GINKGO = null;
  const cols = time === "night"
    ? { maple: ["#8f2b22", "#b33b2a"], ginkgo: ["#c7922e", "#dfb54e"] }
    : { maple: ["#bf3724", "#dc542e"], ginkgo: ["#e3a222", "#f5c742"] };
  const strips = [[12, 98], [304, 390]];
  const spawn = (initY = null) => {
    const [x0, x1] = strips[side++ % 2], isMaple = side % 2 === 1;
    const p = at(rnd(x0, x1), initY ?? rnd(125, 165));
    P.list.push({
      kind: isMaple ? "maple" : "ginkgo", x: p.x, y: p.y,
      vx: rnd(-6, 6) * scale, vy: rnd(18, 28) * scale,
      wob: rnd(20, 34) * scale, wobW: rnd(1.0, 1.7), ph: rnd(0, 6.3),
      rot: rnd(0, 6.3), spin: rnd(-1.1, 1.1), flip: rnd(0, 6.3), flipW: rnd(1.8, 3.0),
      s: rnd(.68, .98) * scale, c: pick(isMaple ? cols.maple : cols.ginkgo), age: 0, life: 99,
    });
  };
  const endY = at(0, 545).y;
  for (let i = 0; i < 4; i++) spawn(rnd(160, 440));
  const step = dt => {
    due -= dt; if (due <= 0) { spawn(); due = rnd(1.8, 3.2); }
    P.step(dt); RINGS.step(dt);
    for (const p of P.list) if (p.y > endY) p.age = p.life;
  };
  return {
    step,
    ring(x, y) {
      for (let i = 0; i < 3; i++) RINGS.list.push({ x, y, vx: 0, vy: 0, r: (8 + i * 5) * scale, maxR: (42 + i * 16) * scale, age: -i * .1, life: .85, fadeIn: .1, fadeOut: .55 });
      for (let i = 0; i < 10; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(28, 72) * scale, isMaple = i % 2 === 0;
        P.list.push({ kind: isMaple ? "maple" : "ginkgo", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24 * scale, g: 75 * scale, wob: 12 * scale, wobW: 2.2, ph: rnd(0, 6.3), rot: rnd(0, 6.3), spin: rnd(-3, 3), flip: rnd(0, 6.3), flipW: 4, s: rnd(.55, .82) * scale, c: pick(isMaple ? cols.maple : cols.ginkgo), age: 0, life: rnd(.9, 1.5), fadeOut: .4 });
      }
    },
    draw(ctx, t) {
      /* Subtle breathing warm lantern glow halos at dusk/night */
      if (time !== "morning") {
        const pulse = .22 + .08 * Math.sin(t * 2.6);
        for (const [lx, ly] of [[38, 492], [364, 502]]) {
          const lp = at(lx, ly);
          ctx.globalAlpha = pulse; ctx.fillStyle = "#f8d264";
          ctx.beginPath(); ctx.arc(lp.x, lp.y, 18 * scale, 0, Math.PI * 2); ctx.fill();
        }
      }
      /* Sacred golden shrine-bell soundwave rings */
      ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 1.8 * scale;
      for (const r of RINGS.list) {
        if (r.age < 0) continue;
        const a = alphaOf(r); if (a <= 0) continue;
        const rad = r.r + (r.maxR - r.r) * ease(r.age / r.life);
        ctx.globalAlpha = a * .75; ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke();
      }
      /* Real 5-point maple & fan-shaped ginkgo silhouettes */
      MAPLE = MAPLE || new Path2D("M0 -10L2 -3L9 -5L4 0L8 6L2 4L0 10L-2 4L-8 6L-4 0L-9 -5L-2 -3Z");
      GINKGO = GINKGO || new Path2D("M0 8L-1 2C-7 1 -10 -5 -7 -9C-3 -10 -1 -7 0 -5C1 -7 3 -10 7 -9C10 -5 7 1 1 2Z");
      for (const p of P.list) {
        const fade = p.life < 50 ? alphaOf(p) : Math.min(1, (endY - p.y) / 36);
        if (fade <= 0) continue;
        const turn = Math.cos(p.flip);
        ctx.save(); ctx.globalAlpha = fade * .95;
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.scale(p.s, p.s * (Math.abs(turn) < .18 ? .18 * Math.sign(turn || 1) : turn));
        const path = p.kind === "maple" ? MAPLE : GINKGO;
        ctx.fillStyle = p.c; ctx.strokeStyle = INK; ctx.lineWidth = .9 / p.s;
        ctx.fill(path); ctx.stroke(path);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* 3. KITE VALLEY: scrolling multi-layered cloud-sea billows + sweeping S-curve alpine wind streams */
export function kiteValleyFx({ at, time = "morning", scale = 1 }) {
  const P = particles(); let cDue = 0, wDue = 0;
  const cloudCol = time === "night" ? "#c2d4e8" : time === "golden" ? "#fde0c2" : "#fbf8f2";
  const lineCol = time === "night" ? "#cfe2f7" : time === "golden" ? "#fff0d6" : "#ffffff";
  const spawnCloud = (initX = null) => {
    const p = at(initX ?? -50, rnd(368, 452));
    P.list.push({ kind: "cloud", x: p.x, y: p.y, vx: rnd(10, 20) * scale, vy: 0, w: rnd(42, 72) * scale, h: rnd(16, 24) * scale, age: 0, life: rnd(16, 24), fadeIn: .18, fadeOut: .22 });
  };
  const spawnWind = (yTall = null, fast = false) => {
    const p = at(fast ? rnd(-20, 90) : -60, yTall ?? rnd(135, 360));
    P.list.push({ kind: "wind", x: p.x, y: p.y, vx: (fast ? rnd(155, 220) : rnd(78, 124)) * scale, vy: rnd(-5, 3) * scale, w: (fast ? rnd(76, 122) : rnd(58, 94)) * scale, amp: rnd(6, 12) * scale, age: 0, life: fast ? 2.1 : rnd(3.4, 5.0), fadeIn: .16, fadeOut: .3 });
  };
  for (let i = 0; i < 6; i++) spawnCloud(rnd(0, 360));
  const maxX = at(450, 0).x;
  const step = dt => {
    cDue += dt * .55; while (cDue >= 1) { cDue -= 1; spawnCloud(); }
    wDue += dt * 1.15; while (wDue >= 1) { wDue -= 1; spawnWind(); }
    P.step(dt);
    for (const p of P.list) if (p.x > maxX) p.age = p.life;
  };
  for (let t = 0; t < 3; t += .1) step(.1);
  return {
    step,
    gust(x, y) {
      for (let i = 0; i < 6; i++) spawnWind(rnd(140, 420), true);
      for (let i = 0; i < 8; i++) P.list.push({ kind: "tail", x: x + rnd(-12, 12) * scale, y: y + rnd(-12, 12) * scale, vx: rnd(50, 120) * scale, vy: rnd(-45, -10) * scale, c: pick(["#bf452d", "#ebb229", "#33517a", "#f6efe0"]), r: rnd(2.2, 3.6) * scale, age: 0, life: rnd(.7, 1.2), fadeOut: .45 });
    },
    draw(ctx) {
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "cloud") {
          ctx.globalAlpha = a * .42; ctx.fillStyle = cloudCol;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.w * .5, p.h * .46, 0, 0, Math.PI * 2);
          ctx.ellipse(p.x + p.w * .24, p.y - p.h * .28, p.w * .32, p.h * .42, 0, 0, Math.PI * 2);
          ctx.ellipse(p.x - p.w * .24, p.y - p.h * .16, p.w * .28, p.h * .36, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "wind") {
          ctx.globalAlpha = a * .76; ctx.strokeStyle = lineCol; ctx.lineWidth = 2.0 * scale; ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.bezierCurveTo(p.x + p.w * .34, p.y - p.amp, p.x + p.w * .66, p.y + p.amp, p.x + p.w, p.y - p.amp * .4);
          ctx.stroke();
        } else {
          ctx.globalAlpha = a * .9; ctx.fillStyle = p.c; ctx.strokeStyle = INK; ctx.lineWidth = .7;
          ctx.beginPath(); ctx.rect(p.x, p.y, p.r * 1.8, p.r); ctx.fill(); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* 4. SUNFLOWER HILL: warm diagonal crepuscular sunbeams + figure-8 flying plump bumblebees + parabolic watering-can arc */
export function sunflowerFx({ at, time = "morning", scale = 1 }) {
  const P = particles();
  const bees = [
    { cx: 344, cy: 424, rx: 30, ry: 16, spd: 1.35, ph: 0 },
    { cx: 56,  cy: 458, rx: 24, ry: 13, spd: 1.65, ph: 2.3 },
  ];
  const step = dt => { P.step(dt); };
  return {
    step,
    water(x, y) {
      /* Parabolic water fountain pouring out from the watering can spout onto the sunflowers */
      for (let i = 0; i < 22; i++) {
        P.list.push({
          kind: "water", x: x + 10 * scale + rnd(-4, 4) * scale, y: y - 10 * scale + rnd(-3, 3) * scale,
          vx: rnd(38, 86) * scale, vy: rnd(-54, -18) * scale, g: 240 * scale,
          r: rnd(1.8, 3.1) * scale, age: -i * .018, life: rnd(.55, .9), fadeIn: .05, fadeOut: .3,
        });
      }
    },
    nibble(x, y) {
      for (let i = 0; i < 12; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(24, 64) * scale;
        P.list.push({ kind: "petal", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 26 * scale, g: 90 * scale, rot: rnd(0, 6.3), spin: rnd(-4, 4), r: rnd(3.5, 5.5) * scale, age: 0, life: rnd(.8, 1.3), fadeOut: .45 });
      }
    },
    draw(ctx, t) {
      /* Warm diagonal crepuscular sunbeams (morning/golden) */
      if (time !== "night") {
        ctx.save();
        const beamCol = time === "golden" ? "#ffcf7d" : "#fff8d6";
        for (let i = 0; i < 3; i++) {
          const sway = Math.sin(t * .45 + i * 1.7) * 14 * scale;
          const top = at(220 + i * 75, 0), bot = at(80 + i * 85, 560);
          ctx.globalAlpha = (.08 + .04 * Math.sin(t * .8 + i)) * (time === "golden" ? 1.3 : 1);
          ctx.fillStyle = beamCol;
          ctx.beginPath();
          ctx.moveTo(top.x + sway, top.y); ctx.lineTo(top.x + 34 * scale + sway, top.y);
          ctx.lineTo(bot.x + 62 * scale + sway, bot.y); ctx.lineTo(bot.x + sway, bot.y);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }
      /* Animated figure-8 bumblebees (day/golden) or warm glowing fireflies (night) */
      for (const b of bees) {
        const u = t * b.spd + b.ph;
        const bx = b.cx + Math.sin(u) * b.rx, by = b.cy + Math.sin(u * 2) * b.ry;
        const dx = Math.cos(u) * b.rx;
        const p = at(bx, by);
        if (time === "night") {
          const glow = .45 + .55 * Math.sin(t * 4.2 + b.ph);
          ctx.globalAlpha = glow * .35; ctx.fillStyle = "#f2f08a";
          ctx.beginPath(); ctx.arc(p.x, p.y, 7 * scale, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = glow * .95; ctx.fillStyle = "#fff8c4";
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.6 * scale, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.save(); ctx.translate(p.x, p.y); if (dx < 0) ctx.scale(-1, 1);
          const wingY = Math.sin(t * 42 + b.ph) * 2.2 * scale;
          ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.strokeStyle = INK; ctx.lineWidth = .7 * scale;
          ctx.beginPath(); ctx.ellipse(-1 * scale, -4.5 * scale + wingY * .4, 3.2 * scale, 2.2 * scale, -.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#ebb229"; ctx.beginPath(); ctx.ellipse(0, 0, 4.6 * scale, 3.4 * scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.3 * scale;
          ctx.beginPath(); ctx.moveTo(-1.2 * scale, -3 * scale); ctx.lineTo(-1.2 * scale, 3 * scale); ctx.moveTo(1.4 * scale, -3 * scale); ctx.lineTo(1.4 * scale, 3 * scale); ctx.stroke();
          ctx.restore();
        }
      }
      /* Parabolic water drops & sunflower petals */
      for (const p of P.list) {
        if (p.age < 0) continue;
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "water") {
          ctx.globalAlpha = a * .92; ctx.fillStyle = "#b8e4f8"; ctx.strokeStyle = "#3b7699"; ctx.lineWidth = .8;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.save(); ctx.globalAlpha = a * .95; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = "#ebb229"; ctx.strokeStyle = INK; ctx.lineWidth = .7;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * .48, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* 5. NIGHT MARKET PIER: undulating harbour lantern reflections + rising stall charcoal embers + dancing bonito flakes */
export function harbourMarketFx({ at, time = "morning", scale = 1 }) {
  const P = particles(); let eDue = 0, sDue = 0;
  const spawnEmber = () => {
    const right = Math.random() < .35;
    const p = at(right ? rnd(320, 386) : rnd(16, 90), right ? rnd(375, 445) : rnd(325, 435));
    P.list.push({ kind: "ember", x: p.x, y: p.y, vx: rnd(-5, 7) * scale, vy: rnd(-30, -16) * scale, wob: rnd(6, 12) * scale, wobW: rnd(1.8, 3), ph: rnd(0, 6.3), r: rnd(1.7, 2.9) * scale, c: pick(["#ffca58", "#ff8442", "#ffe89e"]), age: 0, life: rnd(1.8, 3.0), fadeIn: .15, fadeOut: .5 });
  };
  const spawnSteam = () => {
    const src = Math.random() < .55 ? [42, 418] : [354, 446];
    const p = at(src[0] + rnd(-8, 8), src[1]);
    P.list.push({ kind: "steam", x: p.x, y: p.y, vx: rnd(-3, 3) * scale, vy: rnd(-22, -13) * scale, wob: 6 * scale, wobW: 1.8, ph: rnd(0, 6.3), r: rnd(4.5, 7.5) * scale, grow: 2.0, age: 0, life: rnd(2.0, 3.0), fadeIn: .2, fadeOut: .55 });
  };
  const step = dt => {
    eDue += dt * (time === "night" ? 3.2 : 2.0); while (eDue >= 1) { eDue -= 1; spawnEmber(); }
    sDue += dt * 2.2; while (sDue >= 1) { sDue -= 1; spawnSteam(); }
    P.step(dt);
  };
  for (let t = 0; t < 2.5; t += .1) step(.1);
  return {
    step,
    sizzle(x, y) {
      /* Dancing wavy golden bonito flakes (katsuobushi) + sizzling steam rings */
      for (let i = 0; i < 12; i++) P.list.push({ kind: "bonito", x: x + rnd(-12, 12) * scale, y: y + rnd(-6, 6) * scale, vx: rnd(-24, 24) * scale, vy: rnd(-52, -26) * scale, g: 55 * scale, rot: rnd(0, 6.3), spin: rnd(-5, 5), wob: 10 * scale, wobW: 6, ph: rnd(0, 6.3), r: rnd(4, 6.5) * scale, age: 0, life: rnd(.9, 1.4), fadeOut: .4 });
      for (let i = 0; i < 5; i++) P.list.push({ kind: "steam", x: x + rnd(-10, 10) * scale, y: y - 4 * scale, vx: rnd(-6, 6) * scale, vy: rnd(-32, -20) * scale, wob: 7 * scale, wobW: 2.2, ph: rnd(0, 6.3), r: rnd(5, 8) * scale, grow: 2.2, age: 0, life: rnd(1.2, 1.8), fadeIn: .1, fadeOut: .55 });
    },
    draw(ctx, t) {
      /* Undulating golden & vermilion lantern reflections shimmering across the right harbour water */
      const rows = [486, 496, 507, 518, 530, 542];
      ctx.lineCap = "round";
      rows.forEach((ry, i) => {
        const shift = Math.sin(t * 2.4 + i * 1.1) * 5 * scale;
        const p = at(358, ry), w = (16 + (i % 3) * 8) * scale;
        ctx.strokeStyle = i % 2 === 0 ? "#f8c85a" : "#e87846";
        ctx.lineWidth = (2.2 + (i % 2) * .6) * scale;
        ctx.globalAlpha = (.45 + .22 * Math.sin(t * 3.1 + i * 1.4)) * (time === "night" ? 1.25 : .95);
        ctx.beginPath(); ctx.moveTo(p.x - w * .5 + shift, p.y); ctx.lineTo(p.x + w * .5 + shift, p.y); ctx.stroke();
      });
      /* Steam, charcoal embers, dancing bonito flakes */
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "steam") {
          const r = p.r * (1 + (p.grow - 1) * ease(p.age / p.life));
          ctx.globalAlpha = a * .34; ctx.fillStyle = "#faf0e2";
          ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.1, r * .75, 0, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === "ember") {
          ctx.globalAlpha = a * .92; ctx.fillStyle = p.c;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.save(); ctx.globalAlpha = a * .92; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = "#e6b88a"; ctx.strokeStyle = "#8a5332"; ctx.lineWidth = .8;
          ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.quadraticCurveTo(0, -p.r * .6, p.r, 0); ctx.quadraticCurveTo(0, p.r * .5, -p.r, 0); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* 6. RAINY EAVES: live copper lotus rain-chain trickle + mossy basin splash + slanted rain & umbrella shake spray */
export function rainyEavesFx({ at, time = "morning", scale = 1 }) {
  const P = particles(), R = particles(); let dDue = 0, cDue = 0;
  const col = time === "golden" ? "#f6dec4" : time === "night" ? "#a6c2da" : "#d9ecf8";
  const topY = at(0, 108).y, botY = at(0, 542).y;
  const wMax = at(410, 0).x;
  const spawnRain = () => P.list.push({ kind: "rain", x: rnd(-10, wMax + 40), y: topY + rnd(-10, 14), vx: -52 * scale, vy: rnd(260, 340) * scale, len: rnd(14, 24) * scale, age: 0, life: 3, fadeIn: .05, fadeOut: .15 });
  const spawnChainDrop = () => {
    const p = at(46 + rnd(-2, 2), 148);
    P.list.push({ kind: "chain", x: p.x, y: p.y, vx: 0, vy: rnd(135, 165) * scale, r: rnd(1.8, 2.8) * scale, age: 0, life: 3 });
  };
  const spawnRipple = (x, y, maxR = 14) => R.list.push({ x, y, vx: 0, vy: 0, r: 2 * scale, maxR: maxR * scale, age: 0, life: rnd(.5, .8), fadeIn: .08, fadeOut: .6 });
  const basinY = at(46, 492).y;
  const step = dt => {
    dDue += dt * 24; while (dDue >= 1) { dDue -= 1; spawnRain(); }
    cDue += dt * 7.5; while (cDue >= 1) { cDue -= 1; spawnChainDrop(); }
    P.step(dt); R.step(dt);
    for (const p of P.list) {
      if (p.kind === "rain" && p.y > botY) { if (Math.random() < .22) spawnRipple(p.x, botY, rnd(8, 13)); p.age = p.life; }
      if (p.kind === "chain" && p.y > basinY) { spawnRipple(p.x, basinY, rnd(10, 17)); p.age = p.life; }
    }
  };
  for (let t = 0; t < 2; t += .08) step(.08);
  return {
    step,
    shake(x, y) {
      /* Wide lotus-umbrella water-drop fan spray! */
      for (let i = 0; i < 20; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        P.list.push({ kind: "spray", x: x + dir * rnd(4, 18) * scale, y: y - 22 * scale + rnd(-6, 6) * scale, vx: dir * rnd(35, 92) * scale, vy: rnd(-65, -18) * scale, g: 260 * scale, r: rnd(1.7, 3.0) * scale, age: 0, life: rnd(.55, .9), fadeOut: .35 });
      }
      spawnRipple(x, y + 26 * scale, 18);
    },
    pearl(x, y) {
      for (let i = 0; i < 10; i++) P.list.push({ kind: "spray", x: x + rnd(-8, 8) * scale, y: y + rnd(-4, 4) * scale, vx: rnd(-32, 32) * scale, vy: rnd(-55, -20) * scale, g: 180 * scale, r: rnd(2, 3.2) * scale, age: 0, life: rnd(.55, .85), fadeOut: .4 });
      spawnRipple(x, y + 12 * scale, 15);
    },
    draw(ctx) {
      ctx.strokeStyle = col; ctx.lineCap = "round";
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "rain") {
          ctx.globalAlpha = a * .6; ctx.lineWidth = 1.2 * scale;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.len * .18, p.y + p.len); ctx.stroke();
        } else {
          ctx.globalAlpha = a * .92; ctx.fillStyle = col; ctx.strokeStyle = "#487496"; ctx.lineWidth = .75;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = col;
        }
      }
      ctx.strokeStyle = col; ctx.lineWidth = 1.15 * scale;
      for (const r of R.list) {
        const a = alphaOf(r); if (a <= 0) continue;
        const rad = r.r + (r.maxR - r.r) * ease(r.age / r.life);
        ctx.globalAlpha = a * .62; ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * .34, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/* 7. SEA BOOKSHOP: volumetric diagonal arch-window sunbeam shafts + drifting ocean sailboats + warm lamp halo + sea bubbles */
export function bookTerraceFx({ at, time = "morning", scale = 1 }) {
  const P = particles(); let dDue = 0;
  const boat = { x: 82, dir: 1 };
  const spawnDust = () => {
    const p = at(rnd(58, 342), rnd(155, 485));
    P.list.push({ kind: "dust", x: p.x, y: p.y, vx: rnd(-5, 5) * scale, vy: rnd(-8, -3) * scale, wob: rnd(5, 10) * scale, wobW: rnd(.6, 1.2), ph: rnd(0, 6.3), r: rnd(1.5, 2.6) * scale, age: 0, life: rnd(4, 6.5), fadeIn: .3, fadeOut: .4 });
  };
  const step = dt => {
    dDue += dt * 2.8; while (dDue >= 1) { dDue -= 1; spawnDust(); }
    boat.x += boat.dir * 3.4 * dt;
    if (boat.x > 106) boat.dir = -1;
    if (boat.x < 72) boat.dir = 1;
    P.step(dt);
  };
  for (let t = 0; t < 3; t += .12) step(.12);
  return {
    step,
    waves(x, y) {
      /* Aqua sea-foam bubbles rising out of the ship-in-a-bottle */
      for (let i = 0; i < 12; i++) P.list.push({ kind: "bubble", x: x + rnd(-14, 14) * scale, y: y + rnd(-6, 4) * scale, vx: rnd(-12, 12) * scale, vy: rnd(-46, -24) * scale, wob: 8 * scale, wobW: 3.2, ph: rnd(0, 6.3), r: rnd(2.2, 4.4) * scale, age: 0, life: rnd(.9, 1.5), fadeIn: .1, fadeOut: .45 });
    },
    hoot(x, y) {
      /* Warm brass-gold scholarly sparkles & glints */
      for (let i = 0; i < 10; i++) {
        const a = rnd(0, Math.PI * 2), sp = rnd(18, 52) * scale;
        P.list.push({ kind: "spark", x, y: y - 10 * scale, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 12 * scale, drag: 1.5, r: rnd(2.4, 4.0) * scale, age: 0, life: rnd(.7, 1.2), fadeIn: .1, fadeOut: .5 });
      }
    },
    draw(ctx, t) {
      /* Drifting tiny white sailboat on the blue ocean horizon visible inside the left arch window */
      const bp = at(boat.x, 342 + Math.sin(t * 2.2) * 1.4);
      ctx.save(); ctx.translate(bp.x, bp.y); if (boat.dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = time === "night" ? "#d5e0ec" : "#fffbf0"; ctx.strokeStyle = INK; ctx.lineWidth = .85 * scale;
      ctx.beginPath(); ctx.moveTo(0, -11 * scale); ctx.lineTo(7 * scale, -1 * scale); ctx.lineTo(0, -1 * scale); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#8a5a3a"; ctx.beginPath(); ctx.moveTo(-5.5 * scale, 0); ctx.lineTo(6.5 * scale, 0); ctx.lineTo(4.5 * scale, 2.8 * scale); ctx.lineTo(-3.5 * scale, 2.8 * scale); ctx.closePath(); ctx.fill();
      ctx.restore();
      /* Volumetric arch-window diagonal light shaft (morning/golden) OR warm brass pendant lamp cone (night) */
      ctx.save();
      if (time === "night") {
        const lp = at(358, 294), botL = at(298, 495), botR = at(410, 495);
        ctx.globalAlpha = .22 + .05 * Math.sin(t * 2.2); ctx.fillStyle = "#ffd97d";
        ctx.beginPath(); ctx.moveTo(lp.x - 10 * scale, lp.y); ctx.lineTo(lp.x + 10 * scale, lp.y); ctx.lineTo(botR.x, botR.y); ctx.lineTo(botL.x, botL.y); ctx.closePath(); ctx.fill();
      } else {
        const sw = Math.sin(t * .4) * 8 * scale;
        const p0 = at(72, 185), p1 = at(162, 185), p2 = at(348, 535), p3 = at(235, 535);
        ctx.globalAlpha = time === "golden" ? .19 : .14; ctx.fillStyle = time === "golden" ? "#ffd28a" : "#fff8dc";
        ctx.beginPath(); ctx.moveTo(p0.x + sw, p0.y); ctx.lineTo(p1.x + sw, p1.y); ctx.lineTo(p2.x + sw, p2.y); ctx.lineTo(p3.x + sw, p3.y); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      /* Swirling dust motes, aqua bubbles, gold scholarly sparkles */
      for (const p of P.list) {
        const a = alphaOf(p); if (a <= 0) continue;
        if (p.kind === "dust") {
          ctx.globalAlpha = a * (.5 + .35 * Math.sin(t * 2.8 + p.ph)); ctx.fillStyle = time === "night" ? "#ffe496" : "#fff5cc";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (p.kind === "bubble") {
          ctx.globalAlpha = a * .85; ctx.fillStyle = "rgba(195,235,248,.65)"; ctx.strokeStyle = "#3c7e9e"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.globalAlpha = a * .95; ctx.fillStyle = "#f8d86b";
          ctx.beginPath(); ctx.moveTo(p.x, p.y - p.r); ctx.lineTo(p.x + p.r * .35, p.y - p.r * .35); ctx.lineTo(p.x + p.r, p.y); ctx.lineTo(p.x + p.r * .35, p.y + p.r * .35); ctx.lineTo(p.x, p.y + p.r); ctx.lineTo(p.x - p.r * .35, p.y + p.r * .35); ctx.lineTo(p.x - p.r, p.y); ctx.lineTo(p.x - p.r * .35, p.y - p.r * .35); ctx.closePath(); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

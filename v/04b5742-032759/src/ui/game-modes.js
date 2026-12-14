/* Pure testable engines for the 3 pitch-free voice gameplay mechanics:
   1. Voice Tension Bobber ("bobber"): Stardew-style fishing tension bar driven by voice loudness (RMS dynamics).
   2. Red Light, Yarn Cat! ("freeze"): Sustained-breath sprint vs instant freeze when the resident animal peeks!
   3. Animal Rhythm Echo ("echo"): Pitch-free call-and-response tap / hold / rest rhythm duel. */

/* ---------- 1. Voice Tension Bobber (Volume Dynamics: Soft <-> Loud, 100% Pitch-Free) ---------- */

export function normalizeLoudness(rms, onsetThr = 0.011) {
  if (!Number.isFinite(rms) || rms <= onsetThr * 0.65) return 0;
  /* Maps comfortable soft hum (~1.2x threshold) to ~0.35 (hover) and lively voice (~4.5x threshold) to 1.0 (lift) */
  const peakRef = Math.max(0.065, onsetThr * 4.8);
  const raw = (rms - onsetThr * 0.65) / Math.max(0.01, peakRef - onsetThr * 0.65);
  return Math.max(0, Math.min(1, Math.pow(Math.max(0, raw), 0.72)));
}

export function createBobberState(variant = "calm") {
  return {
    elapsed: 0,
    duration: 20.0,
    barY: 0.30,       // 0 = bottom, 1 = top (normalized vertical track)
    barVy: 0,
    barHalfH: 0.17,   // Generous 34% track capture window!
    fishY: 0.42,
    loudness: 0,
    inside: false,
    catchProg: 0.16,  // 0..1 progress per catch
    catches: 0,
    targetCatches: 2,
    variant,          // "calm" | "darty"
    splashUntil: 0,
    popText: "",
    popUntil: 0,
  };
}

export function stepBobberPhysics(B, { rms = 0, onsetThr = 0.011, dt = 0.02, overrideLoudness = null } = {}) {
  B.elapsed += dt;
  const loud = overrideLoudness != null ? Math.max(0, Math.min(1, overrideLoudness)) : normalizeLoudness(rms, onsetThr);
  B.loudness += (loud - B.loudness) * Math.min(1, dt * 16);

  /* Playful yet readable fish trajectory in [0.16, 0.84] */
  const t = B.elapsed;
  if (B.variant === "darty") {
    B.fishY = 0.50 + Math.sin(t * 1.45) * 0.24 + Math.sin(t * 2.9 + 0.8) * 0.11;
  } else {
    B.fishY = 0.50 + Math.sin(t * 1.05) * 0.26 + Math.cos(t * 1.9) * 0.07;
  }
  B.fishY = Math.max(0.14, Math.min(0.86, B.fishY));

  /* Snappy, zero-lag Stardew-style buoyancy: loud lifts briskly, soft hum (~0.36) hovers steadily, silence drops right away! */
  const targetVy = B.loudness >= 0.36
    ? ((B.loudness - 0.36) / 0.64) * 1.05
    : -((0.36 - B.loudness) / 0.36) * 0.88;
  B.barVy += (targetVy - B.barVy) * Math.min(1, dt * 10.5);
  B.barY += B.barVy * dt;

  const minY = B.barHalfH, maxY = 1 - B.barHalfH;
  if (B.barY < minY) { B.barY = minY; B.barVy = Math.max(0, -B.barVy * 0.25); }
  if (B.barY > maxY) { B.barY = maxY; B.barVy = Math.min(0, -B.barVy * 0.25); }

  B.inside = Math.abs(B.fishY - B.barY) <= B.barHalfH + 0.03;
  let caughtNow = false;
  if (B.inside) {
    B.catchProg = Math.min(1, B.catchProg + dt * 0.31);
    if (B.catchProg >= 1) {
      B.catches++;
      B.catchProg = 0.14;
      caughtNow = true;
    }
  } else {
    B.catchProg = Math.max(0.05, B.catchProg - dt * 0.055);
  }

  return {
    inside: B.inside,
    caughtNow,
    won: B.catches >= B.targetCatches,
    done: B.catches >= B.targetCatches || B.elapsed >= B.duration,
  };
}

/* ---------- 2. Red Light, Yarn Cat! (Sustained Voice Sprint + Instant Freeze) ---------- */

export function createFreezeState(variant = "classic") {
  return {
    elapsed: 0,
    duration: 23.0,
    progress: 0,      // 0..1 sprint distance to Golden Yarn Ball
    sustainSec: 0,    // consecutive green-light voicing for turbo sprint!
    light: "green",   // "green" | "warn" | "red"
    lightTimer: 0,
    lightDur: variant === "quick" ? 2.4 : 2.9,
    cycleIdx: 0,
    caughtCount: 0,
    cleanFreezes: 0,
    foulThisRed: false,
    shakeUntil: 0,
    voiced: false,
    variant,
    popText: "",
    popUntil: 0,
  };
}

export function stepFreezeState(F, { voiced = false, dt = 0.02 } = {}) {
  F.elapsed += dt;
  F.lightTimer += dt;
  F.voiced = !!voiced;

  let event = null; // "warn" | "red" | "green" | "foul" | "clean_freeze" | "win"

  if (F.light === "green") {
    if (voiced) {
      F.sustainSec += dt;
      const turbo = F.sustainSec >= 0.85 ? 1.32 : 1.0;
      F.progress = Math.min(1, F.progress + dt * 0.125 * turbo);
    } else {
      F.sustainSec = Math.max(0, F.sustainSec - dt * 2.5);
    }
    if (F.lightTimer >= F.lightDur) {
      F.light = "warn";
      F.lightTimer = 0;
      F.lightDur = F.variant === "quick" ? 0.62 : 0.78;
      event = "warn";
    }
  } else if (F.light === "warn") {
    /* Player can still greedily sprint during yellow warning — thrilling risk/reward! */
    if (voiced) {
      F.progress = Math.min(1, F.progress + dt * 0.11);
    }
    if (F.lightTimer >= F.lightDur) {
      F.light = "red";
      F.lightTimer = 0;
      F.lightDur = F.variant === "quick" ? 1.35 : 1.55;
      F.foulThisRed = false;
      F.sustainSec = 0;
      event = "red";
    }
  } else if (F.light === "red") {
    /* 0.20s forgiving human reaction grace window before enforcing strict silence! */
    if (F.lightTimer >= 0.20 && voiced && !F.foulThisRed) {
      F.foulThisRed = true;
      F.caughtCount++;
      F.progress = Math.max(0, F.progress - 0.16);
      event = "foul";
    }
    if (F.lightTimer >= F.lightDur) {
      if (!F.foulThisRed) {
        F.cleanFreezes++;
        event = "clean_freeze";
      } else {
        event = "green";
      }
      F.light = "green";
      F.lightTimer = 0;
      F.cycleIdx++;
      const greenDurs = F.variant === "quick" ? [2.1, 2.6, 1.8, 2.5] : [2.8, 2.4, 3.0, 2.3];
      F.lightDur = greenDurs[F.cycleIdx % greenDurs.length];
    }
  }

  const won = F.progress >= 1;
  if (won) event = "win";

  return {
    event,
    won,
    done: won || F.elapsed >= F.duration,
  };
}

/* ---------- 3. Animal Rhythm Echo (Pitch-Free Tap / Hold / Rest Call-and-Response) ---------- */

export function evaluateRhythmToken(kind, { onsetDelta = 0, heldSec = 0, voicedDuringRest = false } = {}) {
  if (kind === "rest") {
    return voicedDuringRest ? { ok: false, grade: "noisy" } : { ok: true, grade: "clean_rest" };
  }
  if (kind === "tap") {
    return Math.abs(onsetDelta) <= 0.30
      ? { ok: true, grade: Math.abs(onsetDelta) <= 0.14 ? "perfect" : "good" }
      : { ok: false, grade: "miss" };
  }
  if (kind === "hold") {
    return heldSec >= 0.36
      ? { ok: true, grade: heldSec >= 0.54 ? "perfect" : "good" }
      : { ok: false, grade: "short" };
  }
  return { ok: false, grade: "unknown" };
}

export function buildEchoPhrases(variant = "classic") {
  const raw = variant === "syncopated"
    ? [
        {
          title: "Phrase 1: Long━━ · Tap · Tap",
          callStart: 0.4,
          replyStart: 2.7,
          tokens: [
            { off: 0.0,  kind: "hold", dur: 0.62, semi: 0 },
            { off: 0.90, kind: "tap",  semi: 4 },
            { off: 1.40, kind: "tap",  semi: 7 },
          ],
        },
        {
          title: "Phrase 2: Tap · Tap · 🤫Rest · Long━━",
          callStart: 5.2,
          replyStart: 7.8,
          tokens: [
            { off: 0.0,  kind: "tap",  semi: 7 },
            { off: 0.48, kind: "tap",  semi: 9 },
            { off: 0.98, kind: "rest", semi: 0 },
            { off: 1.48, kind: "hold", dur: 0.70, semi: 12 },
          ],
        },
        {
          title: "Finale: Tap · Tap · Tap · Tap · Long━━!",
          callStart: 10.8,
          replyStart: 13.5,
          tokens: [
            { off: 0.0,  kind: "tap",  semi: 0 },
            { off: 0.38, kind: "tap",  semi: 2 },
            { off: 0.76, kind: "tap",  semi: 4 },
            { off: 1.14, kind: "tap",  semi: 7 },
            { off: 1.54, kind: "hold", dur: 0.75, semi: 12 },
          ],
        },
      ]
    : [
        {
          title: "Phrase 1: Tap · Tap · Long━━",
          callStart: 0.4,
          replyStart: 2.6,
          tokens: [
            { off: 0.0,  kind: "tap",  semi: 0 },
            { off: 0.55, kind: "tap",  semi: 4 },
            { off: 1.10, kind: "hold", dur: 0.65, semi: 7 },
          ],
        },
        {
          title: "Phrase 2: Tap · 🤫Rest · Tap · Long━━",
          callStart: 5.2,
          replyStart: 7.7,
          tokens: [
            { off: 0.0,  kind: "tap",  semi: 4 },
            { off: 0.55, kind: "rest", semi: 0 },
            { off: 1.10, kind: "tap",  semi: 7 },
            { off: 1.65, kind: "hold", dur: 0.65, semi: 12 },
          ],
        },
        {
          title: "Finale: Tap · Tap · Tap · Long━━!",
          callStart: 10.6,
          replyStart: 13.1,
          tokens: [
            { off: 0.0,  kind: "tap",  semi: 7 },
            { off: 0.45, kind: "tap",  semi: 9 },
            { off: 0.90, kind: "tap",  semi: 7 },
            { off: 1.35, kind: "hold", dur: 0.75, semi: 12 },
          ],
        },
      ];

  return raw.map((ph) => ({
    ...ph,
    tokens: ph.tokens.map((tk) => ({
      ...tk,
      callPlayed: false,
      done: false,
      grade: "",
      held: 0,
      callTime: ph.callStart + tk.off,
      hitTime: ph.replyStart + tk.off,
    })),
  }));
}

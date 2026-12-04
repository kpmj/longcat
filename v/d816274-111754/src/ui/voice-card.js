/* "My voice" growth card: non-shaming personal records (widest cleanly landed notes, longest steady breath,
   best combo, gold stitches, smoothed folds) and a Day 1 vs Today pitch-shape comparison. */
import { app, show, sheet, closeSheet, esc } from "./app.js";
import * as St from "../state.js";
import { DEFAULT_RANGE } from "../drill/drills.js";
import { noteName } from "../audio/pitch.js";

function shapePath(shape, W = 280, H = 70) {
  const mid = H / 2, amp = H * 0.36;
  const pts = [];
  for (let i = 0; i < shape.length; i++) {
    const v = shape[i];
    if (v == null) continue;
    const x = 14 + (i / Math.max(1, shape.length - 1)) * (W - 28);
    const y = mid - v * amp;
    pts.push(`${pts.length ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

function compareSvg(compare) {
  if (!compare) {
    return `<p class="muted small">Sing two takes of the same shape to see your Day 1 line beside today’s.</p>`;
  }
  const W = 280, H = 74;
  const p1 = shapePath(compare.first.shape, W, H);
  const p2 = compare.latest ? shapePath(compare.latest.shape, W, H) : "";
  return `
    <div class="vc-compare">
      <div class="vc-comp-head">
        <b>${esc(compare.first.name)}</b>
        <span class="vc-legend">
          <i class="vc-dot first"></i>First (${esc(compare.first.date || "day 1")})
          ${compare.latest ? `<i class="vc-dot latest"></i>Latest (${esc(compare.latest.date || "today")})` : ""}
        </span>
      </div>
      <svg viewBox="0 0 ${W} ${H}" class="vc-svg" role="img" aria-label="Pitch line comparison">
        <line x1="8" x2="${W - 8}" y1="${H / 2}" y2="${H / 2}" stroke="#cbb894" stroke-width="1.5" stroke-dasharray="4 4"/>
        ${p1 ? `<path d="${p1}" fill="none" stroke="#b98b63" stroke-width="2.6" stroke-dasharray="5 3" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>` : ""}
        ${p2 ? `<path d="${p2}" fill="none" stroke="#2f8a4a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
      </svg>
      <p class="muted small">${compare.latest ? "Closer to the centre dashed line means steadier pitch." : "Sing this shape once more to overlay today’s line."}</p>
    </div>`;
}

export function openVoiceCard() {
  const S = app.S;
  const sum = St.voiceSummary(S);
  const setRange = S.settings.range || DEFAULT_RANGE;
  const pos = (m) => Math.max(0, Math.min(100, ((m - 36) / 48) * 100)).toFixed(1);
  const hasLanded = sum.bestLow != null && sum.bestHigh != null;

  const el = sheet(`
    <p class="eyebrow">My voice · ${sum.totalTakes} ${sum.totalTakes === 1 ? "take" : "takes"} · ${sum.days} ${sum.days === 1 ? "day" : "days"}</p>
    <h3>How your voice is growing</h3>
    <div class="vc-range-box">
      <div class="vc-range-head">
        <b>Comfortable range</b>
        <span>${hasLanded ? `Cleanly landed: ${noteName(sum.bestLow)} – ${noteName(sum.bestHigh)}` : `Set: ${noteName(setRange.low)} – ${noteName(setRange.high)}`}</span>
      </div>
      <div class="rangebar" role="img" aria-label="Voice range">
        <i style="left:${pos(setRange.low)}%;right:${(100 - Number(pos(setRange.high))).toFixed(1)}%"></i>
        ${hasLanded ? `<em class="vc-landed" style="left:${pos(sum.bestLow)}%;right:${(100 - Number(pos(sum.bestHigh))).toFixed(1)}%"></em>` : ""}
        <b style="left:${pos(hasLanded ? sum.bestLow : setRange.low)}%">${noteName(hasLanded ? sum.bestLow : setRange.low)}</b>
        <b class="hi" style="left:${pos(hasLanded ? sum.bestHigh : setRange.high)}%">${noteName(hasLanded ? sum.bestHigh : setRange.high)}</b>
      </div>
    </div>
    <div class="vc-grid">
      <div class="vc-stat"><em>${sum.bestBreath > 0 ? `${sum.bestBreath.toFixed(1)}s` : "–"}</em><span>Longest steady breath</span></div>
      <div class="vc-stat"><em>${sum.bestCombo > 0 ? `${sum.bestCombo}` : "–"}</em><span>Best notes in a row</span></div>
      <div class="vc-stat gold"><em>✨ ${sum.goldSteps}</em><span>Gold stitches</span></div>
      <div class="vc-stat"><em>🧶 ${sum.smoothed}</em><span>Folds smoothed</span></div>
    </div>
    ${compareSvg(sum.compare)}
    <div class="row">
      <button class="btn" data-a="range">Measure range</button>
      <button class="btn primary" data-a="close">Close</button>
    </div>`, { tall: true });

  el.querySelector("[data-a=close]").onclick = () => closeSheet();
  el.querySelector("[data-a=range]").onclick = () => { closeSheet(true); show("range", { from: "settings" }); };
}

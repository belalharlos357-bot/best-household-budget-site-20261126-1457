// HomeLedger v2 — hand-drawn SVG charts. No libraries, no network: every
// chart is a string of SVG built from the numbers passed in.

function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, fromDeg, toDeg) {
  const [x1, y1] = polar(cx, cy, r, fromDeg);
  const [x2, y2] = polar(cx, cy, r, toDeg);
  const large = toDeg - fromDeg > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

// Donut of spending by category. `parts` is [{label, value, color}].
// `center` is the two-line label drawn in the hole.
export function donut(parts, center) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = 110, cy = 110, r = 78, w = 30;
  let angle = 0;
  const slices = parts.map((p) => {
    const sweep = (p.value / total) * 360;
    const d = arcPath(cx, cy, r, angle + 0.6, angle + sweep - 0.6);
    angle += sweep;
    return `<path d="${d}" fill="none" stroke="${p.color}" stroke-width="${w}" />`;
  }).join('');
  const legend = parts.map((p) =>
    `<div class="leg"><span class="dot" style="background:${p.color}"></span>${p.label} — $${p.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>`
  ).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 220 220" role="img" aria-label="Spending by category">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#efe7d8" stroke-width="${w}" />${slices}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-big">${center[0]}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-small">${center[1]}</text>
  </svg><div class="legend">${legend}</div></div>`;
}

// Horizontal bars: [{label, value, max, color, note}]
export function hbars(rows) {
  return rows.map((r) => {
    const w = Math.max(0, Math.min(100, (r.value / r.max) * 100));
    return `<div class="hbar-row"><span class="hbar-label">${r.label}</span>
      <div class="hbar-track"><div class="hbar-fill" style="width:${w.toFixed(1)}%;background:${r.color}"></div></div>
      <span class="hbar-val">${r.note}</span></div>`;
  }).join('');
}

// Two-line chart: months on the x axis, income and spending as lines.
export function trendChart(points) {
  // points: [{label, income, spent}]
  const W = 640, H = 220, padL = 52, padB = 28, padT = 14;
  const max = Math.max(...points.flatMap((p) => [p.income, p.spent])) * 1.08;
  const x = (i) => padL + (i * (W - padL - 16)) / (points.length - 1);
  const y = (v) => H - padB - ((v / max) * (H - padB - padT));
  const line = (key) => points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ');
  const dots = (key, color) => points.map((p, i) =>
    `<circle cx="${x(i).toFixed(1)}" cy="${y(p[key]).toFixed(1)}" r="4" fill="${color}" />`).join('');
  const labels = points.map((p, i) =>
    `<text x="${x(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" class="axis">${p.label}</text>`).join('');
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = H - padB - (f * (H - padB - padT));
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - 16}" y2="${gy.toFixed(1)}" class="grid" />
      <text x="${padL - 6}" y="${(gy + 4).toFixed(1)}" text-anchor="end" class="axis">$${Math.round((max * f) / 1000)}k</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Income versus spending by month">
    ${grid}
    <path d="${line('income')}" fill="none" stroke="#1d7a5f" stroke-width="3" />
    <path d="${line('spent')}" fill="none" stroke="#c25e7a" stroke-width="3" />
    ${dots('income', '#1d7a5f')}${dots('spent', '#c25e7a')}
    ${labels}
  </svg>
  <div class="chart-key"><span><i style="background:#1d7a5f"></i>Income</span><span><i style="background:#c25e7a"></i>Spent</span></div>`;
}

// Progress ring for a goal: fraction 0..1, colour, centre label.
export function ring(frac, color, centre) {
  const r = 34, c = 2 * Math.PI * r;
  const shown = Math.max(0, Math.min(1, frac));
  return `<svg viewBox="0 0 84 84" class="ring" role="img" aria-label="${centre}">
    <circle cx="42" cy="42" r="${r}" fill="none" stroke="#efe7d8" stroke-width="9" />
    <circle cx="42" cy="42" r="${r}" fill="none" stroke="${color}" stroke-width="9"
      stroke-dasharray="${(shown * c).toFixed(1)} ${c.toFixed(1)}" stroke-linecap="round"
      transform="rotate(-90 42 42)" />
    <text x="42" y="46" text-anchor="middle" class="ring-num">${centre}</text>
  </svg>`;
}

// HomeLedger — small SVG charts, drawn by hand (no library).
// A donut of spending by category and grouped bars of income vs spending.

export function donut(segments, size) {
  // segments: [{ label, value, color }]. Returns an SVG string.
  const total = segments.reduce((s, g) => s + g.value, 0);
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  let circles = '';
  for (const g of segments) {
    if (g.value <= 0 || total <= 0) continue;
    const frac = g.value / total;
    circles += `<circle cx="100" cy="100" r="${r}" fill="none" stroke="${g.color}" stroke-width="34" stroke-dasharray="${(frac * c).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-offset * c).toFixed(1)}" />`;
    offset += frac;
  }
  const rows = segments
    .filter((g) => g.value > 0)
    .map(
      (g) =>
        `<li><span class="dot" style="background:${g.color}"></span>${g.label}<b>$${Math.round(g.value).toLocaleString('en-US')}</b></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Spending by category">${circles}<text x="100" y="96" text-anchor="middle" class="donut-big">$${Math.round(total).toLocaleString('en-US')}</text><text x="100" y="118" text-anchor="middle" class="donut-small">in November</text></svg><ul class="legend">${rows}</ul></div>`;
}

export function monthBars(months, height) {
  // months: [{ month, income, spent }]. Grouped bars, income vs spent.
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) || 1;
  const w = 560;
  const h = height || 220;
  const gap = 14;
  const bw = (w - gap * (months.length - 1)) / months.length / 2 - 2;
  let bars = '';
  months.forEach((m, i) => {
    const x0 = i * (bw * 2 + gap);
    const hi = (m.income / max) * (h - 34);
    const hs = (m.spent / max) * (h - 34);
    bars += `<rect x="${x0.toFixed(1)}" y="${(h - 24 - hi).toFixed(1)}" width="${bw}" height="${hi.toFixed(1)}" rx="3" fill="#2f5d50"><title>${m.month} income $${m.income.toLocaleString('en-US')}</title></rect>`;
    bars += `<rect x="${(x0 + bw + 2).toFixed(1)}" y="${(h - 24 - hs).toFixed(1)}" width="${bw}" height="${hs.toFixed(1)}" rx="3" fill="#d97b29"><title>${m.month} spent $${m.spent.toLocaleString('en-US')}</title></rect>`;
    bars += `<text x="${(x0 + bw).toFixed(1)}" y="${h - 6}" text-anchor="middle" class="bar-label">${m.month}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" class="bars" role="img" aria-label="Income versus spending by month">${bars}</svg>
  <p class="chart-key"><span class="dot" style="background:#2f5d50"></span>Income <span class="dot" style="background:#d97b29"></span>Spent</p>`;
}

export function rateLine(points, width, height) {
  // points: [{ label, value }] savings rate in percent. Polyline chart.
  const w = width || 560;
  const h = height || 180;
  const max = Math.max(20, ...points.map((p) => p.value));
  const xs = points.map((_, i) => 30 + (i * (w - 60)) / Math.max(1, points.length - 1));
  const ys = points.map((p) => h - 30 - (p.value / max) * (h - 60));
  const line = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  const dots = xs
    .map((x, i) => `<circle cx="${x.toFixed(1)}" cy="${ys[i].toFixed(1)}" r="4" fill="#1d7a5f" /><text x="${x.toFixed(1)}" y="${(ys[i] - 10).toFixed(1)}" text-anchor="middle" class="bar-label">${points[i].value}%</text><text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle" class="bar-label">${points[i].label}</text>`)
    .join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="bars" role="img" aria-label="Savings rate by month"><path d="${line}" fill="none" stroke="#1d7a5f" stroke-width="2.5" />${dots}</svg>`;
}

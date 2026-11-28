// HomeLedger — money formatting and the arithmetic every page shares.
// All totals are computed from the transaction list, never typed in.

export function fmt(amount) {
  return '$' + Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmt0(amount) {
  return '$' + Math.round(Number(amount)).toLocaleString('en-US');
}

export function fmtDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function sumWhere(txs, pred) {
  return txs.reduce((s, t) => (pred(t) ? s + t.amount : s), 0);
}

export function totalIncome(txs) {
  return sumWhere(txs, (t) => t.kind === 'income');
}

export function totalSpent(txs) {
  return sumWhere(txs, (t) => t.kind === 'expense');
}

export function spentByCategory(txs) {
  const out = {};
  for (const t of txs) {
    if (t.kind !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function plannedTotal(budgets) {
  return Object.values(budgets).reduce((s, v) => s + Number(v), 0);
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

// Savings rate: share of income not spent (savings transfers count as spent,
// because the money left the checking account).
export function savingsRate(income, spent) {
  if (!income) return 0;
  return Math.max(0, Math.round(((income - spent) / income) * 1000) / 10);
}

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

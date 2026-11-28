// HomeLedger v2 — money math. All totals are derived from the transaction
// rows, never typed. Amounts are dollars; cents are rounded only for
// display so the books always reconcile to the cent.

export function fmt(n) {
  const v = Math.round(n * 100) / 100;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtSigned(n) {
  return (n < 0 ? '−' : '') + fmt(Math.abs(n));
}

export function monthOf(tx) {
  return tx.date.slice(0, 7);
}

export function inMonth(txs, key) {
  return txs.filter((t) => monthOf(t) === key);
}

export function sumKind(txs, kind) {
  const raw = txs.filter((t) => t.kind === kind).reduce((s, t) => s + t.amount, 0);
  return Math.round(raw * 100) / 100; // cents only — never leak float dust into totals
}

export function incomeOf(txs, key) {
  return sumKind(inMonth(txs, key), 'income');
}

export function spentOf(txs, key) {
  return sumKind(inMonth(txs, key), 'expense');
}

export function leftOf(txs, key) {
  return incomeOf(txs, key) - spentOf(txs, key);
}

// Expense totals per category for one month, as a plain object.
export function spendByCat(txs, key) {
  const out = {};
  for (const t of inMonth(txs, key)) {
    if (t.kind !== 'expense') continue;
    out[t.category] = Math.round(((out[t.category] || 0) + t.amount) * 100) / 100;
  }
  return out;
}

// Total planned across all budget lines, plus the set-aside line.
export function plannedTotal(budgets, setAside) {
  const lines = Object.values(budgets).reduce((s, v) => s + v, 0);
  return { lines, setAside, total: lines + setAside };
}

// Zero-based check: income minus everything assigned.
export function readyToAssign(income, budgets, setAside) {
  return Math.round((income - plannedTotal(budgets, setAside).total) * 100) / 100;
}

// Available in a category = planned − spent. Negative means overspent.
export function availableIn(budgeted, spent) {
  return Math.round((budgeted - spent) * 100) / 100;
}

// Projected finish month for a goal, counting forward from November 2026.
export function finishMonth(goal) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return 'Reached';
  const months = Math.ceil(remaining / Math.max(goal.monthly, 1));
  const d = new Date(2026, 10 + months, 1); // Nov 2026 + months
  return d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}

export function pct(n, d) {
  if (!d) return 0;
  return Math.round((n / d) * 100);
}

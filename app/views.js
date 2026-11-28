// HomeLedger v2 — the six pages. Every view is a pure function of the
// live state: it takes (state, ui) and returns HTML. Nothing here touches
// the DOM or storage; app.js owns that. All figures come from money.js.

import { CATEGORIES, GROUPS, BUDGETS, SET_ASIDE, GOALS, BILLS, MONTHS, MONTHLY_HISTORY, HOUSEHOLD } from './data.js';
import { fmt, fmtSigned, incomeOf, spentOf, leftOf, spendByCat, plannedTotal, readyToAssign, availableIn, finishMonth, pct } from './money.js';
import { donut, hbars, trendChart, ring } from './charts.js';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function catColor(key) {
  const c = CATEGORIES.find((x) => x.key === key);
  return c ? c.color : '#6b7f8f';
}

function monthPills(ui) {
  const here = ui.page;
  return `<div class="month-tabs" role="group" aria-label="Month">${MONTHS.map((m) => {
    const href = here === 'home' ? `#/${m.key}` : `#/${here}/${m.key}`;
    return `<a href="${href}" class="${ui.month === m.key ? 'on' : ''}">${m.label}</a>`;
  }).join('')}</div>`;
}

function monthLabel(key) {
  return (MONTHS.find((m) => m.key === key) || MONTHS[1]).label;
}

// ---------- Dashboard ----------

export function viewDashboard(state, ui) {
  const key = ui.month;
  const income = incomeOf(state.txs, key);
  const spent = spentOf(state.txs, key);
  const left = leftOf(state.txs, key);
  const byCat = spendByCat(state.txs, key);
  const otherKey = key === '2026-11' ? '2026-10' : '2026-11';
  const otherSpent = spentOf(state.txs, otherKey);
  const delta = spent - otherSpent;
  const deltaPct = otherSpent ? Math.round((delta / otherSpent) * 100) : 0;

  // Overspend + near-limit alerts, computed live from plan vs activity.
  // Overspent rows come first; the dashboard shows at most three, and
  // points at the Budget page for the rest.
  const bad = [];
  const warn = [];
  for (const cat of Object.keys(BUDGETS)) {
    const avail = availableIn(BUDGETS[cat], byCat[cat] || 0);
    if (avail < 0) bad.push(`<li class="alert bad"><strong>${cat} is ${fmt(Math.abs(avail))} over plan.</strong> Its ${fmt(BUDGETS[cat])} plan is spent — cover it from a surplus category on the Budget page.</li>`);
    else if ((byCat[cat] || 0) >= BUDGETS[cat] * 0.85) warn.push(`<li class="alert warn"><strong>${cat} is ${pct(byCat[cat], BUDGETS[cat])}% through its ${fmt(BUDGETS[cat])} plan</strong> — ${fmt(avail)} left.</li>`);
  }
  const alerts = [...bad, ...warn];
  const shownAlerts = alerts.slice(0, 3);
  const extraAlerts = alerts.length - shownAlerts.length;

  // Safe to spend until the Dec 3 payday: what's left after the bills due
  // before payday (Dec 1 rent).
  const beforePayday = BILLS.filter((b) => b.due < '2026-12-03').reduce((s, b) => s + b.amount, 0);
  const safe = Math.round((left - beforePayday) * 100) / 100;

  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const donutParts = topCats.map(([k, v]) => ({ label: k, value: v, color: catColor(k) }));
  const bars = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => ({
    label: k, value: v, max: BUDGETS[k] || v, color: catColor(k),
    note: `${fmt(v)} of ${fmt(BUDGETS[k] || 0)}`,
  }));

  const recent = [...state.txs].filter((t) => t.date.startsWith(key)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
  const nextBills = [...BILLS].sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  const billTotal = BILLS.reduce((s, b) => s + b.amount, 0);

  return `
  <section class="hero">
    <div>
      <p class="kicker">${esc(HOUSEHOLD.name)} · ${monthLabel(key)}</p>
      <h1>${monthLabel(key)} at a glance</h1>
      <p class="lede">Income ${fmt(income)} · Spent ${fmt(spent)} · <strong>${delta <= 0 ? 'Down' : 'Up'} ${fmt(Math.abs(delta))} (${deltaPct}%) vs ${monthLabel(otherKey)}</strong></p>
    </div>
    <div class="hero-num-block"><span class="hero-label">Left to budget</span><span class="hero-num">${fmt(left)}</span></div>
  </section>
  ${monthPills(ui)}
  ${shownAlerts.length ? `<ul class="alerts">${shownAlerts.join('')}</ul>${extraAlerts > 0 ? `<p class="panel-note">+ ${extraAlerts} more warning${extraAlerts > 1 ? 's' : ''} — see the Budget page.</p>` : ''}` : ''}
  <section class="cards">
    <div class="stat"><span class="stat-label">Income</span><span class="stat-num">${fmt(income)}</span><span class="stat-sub">2 salaries + freelance</span></div>
    <div class="stat"><span class="stat-label">Spent</span><span class="stat-num">${fmt(spent)}</span><span class="stat-sub">${state.txs.filter((t) => t.date.startsWith(key) && t.kind === 'expense').length} expenses</span></div>
    <div class="stat"><span class="stat-label">Left</span><span class="stat-num">${fmt(left)}</span><span class="stat-sub">Savings rate ${pct(left, income)}%</span></div>
    <div class="stat safe"><span class="stat-label">Safe to spend until Dec 3 payday</span><span class="stat-num">${fmt(safe)}</span><span class="stat-sub">After Dec 1 rent (${fmt(beforePayday)})</span></div>
  </section>
  <section class="grid-2">
    <div class="panel"><h2>Where November went</h2>${donut(donutParts, [fmt(spent), 'spent in ' + (key === '2026-11' ? 'November' : 'October')])}</div>
    <div class="panel"><h2>Biggest lines vs plan</h2>${hbars(bars)}
      <p class="panel-note">Bars stop at the plan: anything past it is overspent.</p></div>
  </section>
  <section class="grid-2">
    <div class="panel"><h2>Upcoming bills — December</h2>
      <ul class="bill-list">${nextBills.map((b) => `<li><span><strong>${esc(b.payee)}</strong><br><small>Due ${b.due.slice(5)} · ${esc(b.category)}${b.est ? ' · estimated' : ''}</small></span><strong>${fmt(b.amount)}</strong></li>`).join('')}</ul>
      <p class="panel-note">${BILLS.length} bills · ${fmt(billTotal)} due in December. <a href="#/bills">See the full calendar →</a></p></div>
    <div class="panel"><h2>Savings goals</h2>
      <div class="goal-strip">${state.goals.map((g) => `<div class="goal-mini">${ring(g.saved / g.target, '#1d7a5f', pct(g.saved, g.target) + '%')}<div><strong>${esc(g.name)}</strong><br><small>${fmt(g.saved)} of ${fmt(g.target)} · finishes ${finishMonth(g)}</small></div></div>`).join('')}</div>
      <p class="panel-note"><a href="#/goals">Open goals →</a></p></div>
  </section>
  <section class="panel"><h2>Recent transactions</h2>
    <table class="tx-table"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>
    ${recent.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.payee)}</td><td>${esc(t.category)}</td><td class="num ${t.kind}">${t.kind === 'income' ? '+' : '−'}${fmt(t.amount)}</td></tr>`).join('')}
    </tbody></table>
    <p class="panel-note"><a href="#/transactions/${key}">All ${monthLabel(key)} transactions →</a></p></section>`;
}

// ---------- Transactions ----------

function txRow(t, editing) {
  return `<tr>
    <td>${t.date.slice(5)}</td>
    <td>${esc(t.payee)}${t.note ? `<br><small>${esc(t.note)}</small>` : ''}</td>
    <td><span class="dot" style="background:${catColor(t.category)}"></span>${esc(t.category)}</td>
    <td class="num ${t.kind}">${t.kind === 'income' ? '+' : '−'}${fmt(t.amount)}</td>
    <td class="row-actions"><button data-action="edit-tx" data-id="${t.id}">Edit</button>
    <button data-action="del-tx" data-id="${t.id}">Delete</button></td>
  </tr>`;
}

export function viewTransactions(state, ui) {
  const key = ui.month;
  let rows = [...state.txs].filter((t) => t.date.startsWith(key));
  if (ui.type !== 'all') rows = rows.filter((t) => t.kind === ui.type);
  if (ui.cat !== 'All') rows = rows.filter((t) => t.category === ui.cat);
  if (ui.q) {
    const q = ui.q.toLowerCase();
    rows = rows.filter((t) => (t.payee + ' ' + (t.note || '') + ' ' + t.category).toLowerCase().includes(q));
  }
  rows.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const spent = spentOf(state.txs, key);
  const income = incomeOf(state.txs, key);
  const editing = state.editing ? state.txs.find((t) => t.id === state.editing) : null;
  const cats = ['All', ...CATEGORIES.map((c) => c.key)];

  return `
  <h1>Transactions</h1>
  ${monthPills(ui)}
  <p class="lede">${rows.length} shown · ${fmt(income)} in · ${fmt(spent)} out in ${monthLabel(key)}</p>
  <div class="filters">
    <label>Type <select id="f-type"><option value="all" ${ui.type === 'all' ? 'selected' : ''}>All</option><option value="income" ${ui.type === 'income' ? 'selected' : ''}>Income</option><option value="expense" ${ui.type === 'expense' ? 'selected' : ''}>Expenses</option></select></label>
    <label>Category <select id="f-cat">${cats.map((c) => `<option ${ui.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label>Search <input id="f-q" type="search" placeholder="Payee, note or category" value="${esc(ui.q)}"></label>
  </div>
  <table class="tx-table"><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>
  ${rows.map((t) => txRow(t, editing)).join('') || '<tr><td colspan="5">Nothing matches these filters.</td></tr>'}
  </tbody></table>
  <section class="panel form-panel"><h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
  <form id="tx-form">
    <label>Date <input name="date" type="date" value="${editing ? editing.date : key + '-28'}"></label>
    <label>Type <select name="kind"><option value="expense" ${!editing || editing.kind === 'expense' ? 'selected' : ''}>Expense</option><option value="income" ${editing && editing.kind === 'income' ? 'selected' : ''}>Income</option></select></label>
    <label>Category <select name="category">${CATEGORIES.map((c) => `<option ${editing && editing.category === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}<option ${editing && editing.category === 'Income' ? 'selected' : ''}>Income</option></select></label>
    <label>Payee <input name="payee" type="text" placeholder="Who was paid?" value="${editing ? esc(editing.payee) : ''}"></label>
    <label>Amount <input name="amount" type="number" step="0.01" placeholder="0.00" value="${editing ? editing.amount : ''}"></label>
    <label>Note <input name="note" type="text" placeholder="Optional" value="${editing ? esc(editing.note || '') : ''}"></label>
    <p class="form-error" id="tx-error" role="alert"></p>
    <div class="form-row"><button type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
    ${editing ? '<button type="button" data-action="cancel-edit">Cancel</button>' : ''}</div>
  </form></section>`;
}

// ---------- Budget (zero-based) ----------

export function viewBudget(state, ui) {
  const key = ui.month;
  const income = incomeOf(state.txs, key);
  const byCat = spendByCat(state.txs, key);
  const plan = plannedTotal(state.budgets, SET_ASIDE);
  const ready = readyToAssign(income, state.budgets, SET_ASIDE);
  const spent = spentOf(state.txs, key);

  const groupRows = GROUPS.map((g) => {
    const cats = CATEGORIES.filter((c) => c.group === g);
    const gPlan = cats.reduce((s, c) => s + (state.budgets[c.key] || 0), 0);
    const gSpent = cats.reduce((s, c) => s + (byCat[c.key] || 0), 0);
    const rows = cats.map((c) => {
      const budgeted = state.budgets[c.key] || 0;
      const activity = byCat[c.key] || 0;
      const avail = availableIn(budgeted, activity);
      const over = avail < 0;
      const surplus = Object.keys(state.budgets).filter((k) => availableIn(state.budgets[k], byCat[k] || 0) > 0 && k !== c.key);
      return `<tr class="${over ? 'over' : ''}">
        <td><span class="dot" style="background:${c.color}"></span>${c.key}</td>
        <td><span class="plan-cell">$<input data-plan="${c.key}" type="number" value="${budgeted}" aria-label="${c.key} plan"> <button data-action="save-plan" data-cat="${c.key}">Save</button></span></td>
        <td class="num">${fmt(activity)}</td>
        <td class="num ${over ? 'neg' : 'pos'}">${fmtSigned(avail)}</td>
        <td>${over ? `<form class="cover-form" data-cat="${c.key}"><span>Cover ${fmt(Math.abs(avail))} from </span><select name="from">${surplus.map((s) => `<option>${s}</option>`).join('')}</select> <button type="submit">Move money</button></form>` : (activity >= budgeted * 0.85 && budgeted > 0 ? '<span class="tag warn">Almost used</span>' : '<span class="tag ok">On track</span>')}</td>
      </tr>`;
    }).join('');
    return `<tr class="group-head"><td colspan="2">${g}</td><td class="num">${fmt(gSpent)}</td><td class="num">${fmtSigned(gPlan - gSpent)}</td><td></td></tr>${rows}`;
  }).join('');

  return `
  <h1>Budget — every dollar has a job</h1>
  ${monthPills(ui)}
  <section class="assign-strip ${ready === 0 ? 'zero' : 'left'}">
    <div><span class="assign-label">Ready to Assign</span><span class="assign-num">${fmt(ready)}</span></div>
    <p>${ready === 0
      ? `All ${fmt(income)} of ${monthLabel(key)} income is assigned — plan ${fmt(plan.lines)} + set aside ${fmt(plan.setAside)} for next month. That zero is the whole point.`
      : ready > 0
        ? `${fmt(ready)} is still unassigned. Give it a job below.`
        : `Over-assigned by ${fmt(Math.abs(ready))} — lower a plan below.`}</p>
  </section>
  <section class="cards">
    <div class="stat"><span class="stat-label">Funds for ${monthLabel(key)}</span><span class="stat-num">${fmt(income)}</span></div>
    <div class="stat"><span class="stat-label">Budgeted</span><span class="stat-num">${fmt(plan.lines)}</span></div>
    <div class="stat"><span class="stat-label">Spent so far</span><span class="stat-num">${fmt(spent)}</span></div>
    <div class="stat"><span class="stat-label">Set aside for next month</span><span class="stat-num">${fmt(plan.setAside)}</span></div>
  </section>
  <table class="budget-table"><thead><tr><th>Category</th><th>Budgeted</th><th>Activity</th><th>Available</th><th>Status</th></tr></thead><tbody>
  ${groupRows}
  <tr class="group-head"><td colspan="2">Set aside for next month</td><td class="num">—</td><td class="num">${fmt(SET_ASIDE)}</td><td><span class="tag ok">Funded</span></td></tr>
  <tr class="total-row"><td>Total</td><td class="num">${fmt(plan.total)}</td><td class="num">${fmt(spent)}</td><td class="num">${fmtSigned(income - spent)}</td><td></td></tr>
  </tbody></table>
  <p class="lede">Overspent a category? The “Move money” button takes the shortfall from a category with money left — the household adjusts instead of pretending it did not happen.</p>`;
}

// ---------- Goals ----------

export function viewGoals(state) {
  return `
  <h1>Savings goals</h1>
  <p class="lede">Four sinking funds. Each one gets a fixed monthly contribution, and the finish month is projected from what is left — add money and the date moves closer.</p>
  <section class="goal-grid">
  ${state.goals.map((g) => `
    <article class="goal panel">
      <div class="goal-top">${ring(g.saved / g.target, '#1d7a5f', pct(g.saved, g.target) + '%')}
      <div><h2>${esc(g.name)}</h2><p class="goal-detail">${esc(g.detail)}</p></div></div>
      <p class="goal-nums">${fmt(g.saved)} of ${fmt(g.target)}</p>
      <div class="goal-bar"><div style="width:${pct(g.saved, g.target)}%"></div></div>
      <p class="goal-meta">${fmt(g.monthly)} a month · finishes <strong>${finishMonth(g)}</strong> · ${fmt(g.target - g.saved)} to go</p>
      <form class="contrib" data-goal="${g.id}">
        <label>Add <input name="amount" type="number" step="0.01" placeholder="0.00"></label>
        <button type="button" data-action="preset" data-amt="25">$25</button>
        <button type="button" data-action="preset" data-amt="50">$50</button>
        <button type="button" data-action="preset" data-amt="100">$100</button>
        <button type="submit">Contribute</button>
        <span class="form-error"></span>
      </form>
    </article>`).join('')}
  </section>
  <section class="panel form-panel"><h2>Add a goal</h2>
  <form id="goal-form">
    <label>Name <input name="name" type="text" placeholder="e.g. Roof repair"></label>
    <label>Target <input name="target" type="number" step="0.01" placeholder="0.00"></label>
    <label>Already saved <input name="saved" type="number" step="0.01" placeholder="0.00"></label>
    <label>Monthly <input name="monthly" type="number" step="0.01" placeholder="100"></label>
    <p class="form-error" role="alert"></p>
    <div class="form-row"><button type="submit">Add goal</button></div>
  </form></section>`;
}

// ---------- Bills ----------

export function viewBills() {
  const total = BILLS.reduce((s, b) => s + b.amount, 0);
  const byDay = {};
  for (const b of BILLS) byDay[Number(b.due.slice(8))] = b;
  const firstDow = new Date(2026, 11, 1).getDay(); // Dec 1 2026 is a Tuesday
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push('<td class="cal-blank"></td>');
  for (let d = 1; d <= 31; d++) {
    const b = byDay[d];
    cells.push(b
      ? `<td class="cal-bill"><strong>${d}</strong><span>${esc(b.payee.split(' ')[0])} ${fmt(b.amount)}</span></td>`
      : `<td><strong>${d}</strong></td>`);
  }
  while (cells.length % 7 !== 0) cells.push('<td class="cal-blank"></td>');
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join('')}</tr>`);
  const income = 6550; // both December paychecks land Dec 3
  const leftAfterBills = Math.round((income - total) * 100) / 100;

  return `
  <h1>Bills — December 2026</h1>
  <p class="lede">${BILLS.length} bills · <strong>${fmt(total)} due</strong> · both paychecks land Dec 3 (${fmt(income)}) — <strong>${fmt(leftAfterBills)} left for everything else</strong> once bills are paid.</p>
  <section class="panel"><h2>December calendar</h2>
  <table class="calendar"><thead><tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr></thead><tbody>${rows.join('')}</tbody></table>
  <p class="panel-note">Shaded days are bill days. Estimated amounts are marked.</p></section>
  <section class="panel"><h2>All December bills</h2>
  <table class="tx-table"><thead><tr><th>Due</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>
  ${[...BILLS].sort((a, b) => a.due.localeCompare(b.due)).map((b) => `<tr><td>Dec ${Number(b.due.slice(8))}</td><td>${esc(b.payee)}</td><td>${esc(b.category)}</td><td class="num">${fmt(b.amount)}</td><td>${b.est ? 'Estimated' : 'Scheduled'}</td></tr>`).join('')}
  </tbody></table></section>
  <section class="panel"><h2>Which paycheck covers what</h2>
  <p>Maya's Dec 3 paycheck (${fmt(HOUSEHOLD.paychecks[0].amount)}) covers the bills due Dec 1–6 — rent, power and streaming (${fmt(1850 + 120 + 27.48)}). Leo's Dec 3 paycheck (${fmt(HOUSEHOLD.paychecks[1].amount)}) covers the rest, Dec 11–18 (${fmt(120 + 65 + 43 + 58)}). Nothing is due after a payday is missed.</p></section>`;
}

// ---------- Reports ----------

export function viewReports(state) {
  const nov = spendByCat(state.txs, '2026-11');
  const oct = spendByCat(state.txs, '2026-10');
  const novSpent = spentOf(state.txs, '2026-11');
  const octSpent = spentOf(state.txs, '2026-10');
  const novIncome = incomeOf(state.txs, '2026-11');
  const trend = [...MONTHLY_HISTORY,
    { month: 'Oct 2026', income: incomeOf(state.txs, '2026-10'), spent: octSpent },
    { month: 'Nov 2026', income: novIncome, spent: novSpent }];

  const cats = [...new Set([...Object.keys(oct), ...Object.keys(nov)])].sort((a, b) => (nov[b] || 0) - (nov[a] || 0));
  const momRows = cats.map((c) => {
    const o = oct[c] || 0, n = nov[c] || 0, d = Math.round((n - o) * 100) / 100;
    return `<tr><td><span class="dot" style="background:${catColor(c)}"></span>${c}</td><td class="num">${fmt(o)}</td><td class="num">${fmt(n)}</td><td class="num ${d > 0 ? 'neg' : 'pos'}">${d > 0 ? '+' : ''}${fmtSigned(d)}</td></tr>`;
  }).join('');

  const top = Object.entries(nov).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const biggest = [...state.txs].filter((t) => t.kind === 'expense' && t.date.startsWith('2026-11')).sort((a, b) => b.amount - a.amount).slice(0, 5);

  const insights = [
    `November spending was ${fmt(novSpent)} — ${fmtSigned(novSpent - octSpent)} (${pct(Math.abs(novSpent - octSpent), octSpent)}%) vs October's ${fmt(octSpent)}.`,
    `Housing is still the biggest line at ${fmt(nov.Housing || 0)} — ${pct(nov.Housing || 0, novSpent)}% of November spending. Rent does not move; everything else is negotiable.`,
    `Groceries ran ${fmt(Math.abs(availableIn(BUDGETS.Groceries, nov.Groceries || 0)))} over its ${fmt(BUDGETS.Groceries)} plan — the ${fmt(128.55)} Thanksgiving shop on Nov 25 was the month's biggest food spend.`,
    `The household set aside ${fmt(nov.Savings || 0)} in November — a ${pct(nov.Savings || 0, novIncome)}% savings rate on ${fmt(novIncome)} of income.`,
    `Kyoto trip is ${pct(1850, 2400)}% funded; at ${fmt(300)} a month it finishes ${finishMonth({ saved: 1850, target: 2400, monthly: 300 })}.`,
  ];

  return `
  <h1>Reports</h1>
  <p class="lede">Six months of income vs spending, October vs November line by line, and what the numbers are actually saying.</p>
  <section class="panel"><h2>Income vs spending — Jun to Nov 2026</h2>${trendChart(trend)}</section>
  <section class="grid-2">
    <div class="panel"><h2>October vs November, by category</h2>
    <table class="tx-table"><thead><tr><th>Category</th><th class="num">Oct</th><th class="num">Nov</th><th class="num">Change</th></tr></thead><tbody>${momRows}</tbody></table></div>
    <div>
      <div class="panel"><h2>Top spending — November</h2><ol class="ranked">${top.map(([k, v]) => `<li><span>${k}</span><strong>${fmt(v)} · ${pct(v, novSpent)}%</strong></li>`).join('')}</ol></div>
      <div class="panel"><h2>Largest single spends — November</h2><ol class="ranked">${biggest.map((t) => `<li><span>${esc(t.payee)} · ${t.date.slice(5)}</span><strong>${fmt(t.amount)}</strong></li>`).join('')}</ol></div>
    </div>
  </section>
  <section class="panel"><h2>What the numbers say</h2>
  <ul class="insights">${insights.map((s) => `<li>${s}</li>`).join('')}</ul></section>`;
}

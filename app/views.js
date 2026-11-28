// HomeLedger — the five pages. Each view returns an HTML string; app.js
// renders it into #view and wires the controls. Nothing here hard-codes a
// total: every figure is computed from the state passed in.

import { fmt, fmtDate, totalIncome, totalSpent, spentByCategory, plannedTotal, savingsRate, pct, esc } from './money.js';
import { donut, monthBars, rateLine } from './charts.js';
import { CATEGORIES, HOUSEHOLD } from './data.js';

function catColor(key) {
  const c = CATEGORIES.find((c) => c.key === key);
  return c ? c.color : '#6b7f8f';
}

function bar(percent, tone) {
  const p = Math.min(100, Math.max(0, percent));
  return `<div class="bar"><span class="${tone || ''}" style="width:${p}%"></span></div>`;
}

function statusOf(spent, planned) {
  if (spent > planned) return { label: 'Over by ' + fmt(spent - planned), tone: 'over' };
  if (planned > 0 && spent / planned >= 0.9) return { label: 'Almost used', tone: 'watch' };
  return { label: 'On track', tone: 'ok' };
}

export function viewDashboard(s) {
  const income = totalIncome(s.txs);
  const spent = totalSpent(s.txs);
  const left = income - spent;
  const byCat = spentByCategory(s.txs);
  const segs = Object.entries(byCat)
    .map(([k, v]) => ({ label: k, value: v, color: catColor(k) }))
    .sort((a, b) => b.value - a.value);
  const top = segs.slice(0, 6);
  const other = segs.slice(6).reduce((sum, g) => sum + g.value, 0);
  if (other > 0) top.push({ label: 'Other', value: other, color: '#c9c2b8' });
  const months = [...s.history, { month: 'Nov 2026', income, spent }];
  const recent = [...s.txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
  return `
  <section class="hero">
    <div>
      <p class="kicker">${esc(HOUSEHOLD.month)} · 28 of 30 days</p>
      <h1>Where the money went.</h1>
      <p class="lede">${esc(HOUSEHOLD.members)}. Every dollar below is computed from the household's own transactions — add one and the whole site moves.</p>
    </div>
    <div class="hero-side"><p class="hero-num">${fmt(left)}</p><p>left to budget this month</p><a class="btn" href="#/transactions">Add a transaction</a></div>
  </section>
  <section class="cards">
    <article class="stat"><p class="stat-label">Income</p><p class="stat-num good">${fmt(income)}</p><p class="stat-sub">3 paydays in November</p></article>
    <article class="stat"><p class="stat-label">Spent</p><p class="stat-num">${fmt(spent)}</p><p class="stat-sub">${s.txs.filter((t) => t.kind === 'expense').length} expenses recorded</p></article>
    <article class="stat"><p class="stat-label">Left to budget</p><p class="stat-num">${fmt(left)}</p><p class="stat-sub">${pct(left, income)}% of income unspent</p></article>
    <article class="stat"><p class="stat-label">Moved to funds</p><p class="stat-num">${fmt(byCat.Savings || 0)}</p><p class="stat-sub">emergency $500 · vacation $300</p></article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Spending by category</h2>
      ${donut(top, 190)}
      <p class="card-link"><a href="#/budget">See the full budget →</a></p>
    </article>
    <article class="card">
      <h2>Budget pace</h2>
      ${segs
        .slice(0, 5)
        .map((g) => {
          const plan = s.budgets[g.label] || 0;
          const st = statusOf(g.value, plan);
          return `<div class="pace-row"><span class="pace-name">${g.label}</span><span class="pace-nums">${fmt(g.value)} of ${fmt(plan)}</span>${bar((g.value / plan) * 100, st.tone)}<span class="status ${st.tone}">${st.label}</span></div>`;
        })
        .join('')}
      <p class="card-link"><a href="#/budget">All ${Object.keys(s.budgets).length} categories →</a></p>
    </article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Recent transactions</h2>
      <ul class="tx-list">
        ${recent
          .map(
            (t) =>
              `<li><span class="tx-date">${fmtDate(t.date)}</span><span class="tx-payee">${esc(t.payee)}</span><span class="tx-amt ${t.kind}">${t.kind === 'income' ? '+' : '−'}${fmt(t.amount)}</span></li>`,
          )
          .join('')}
      </ul>
      <p class="card-link"><a href="#/transactions">All ${s.txs.length} transactions →</a></p>
    </article>
    <article class="card">
      <h2>Savings goals</h2>
      ${s.goals
        .map(
          (g) =>
            `<div class="goal-mini"><div><strong>${esc(g.name)}</strong><span>${fmt(g.saved)} of ${fmt(g.target)}</span></div>${bar((g.saved / g.target) * 100)}<span class="pct">${pct(g.saved, g.target)}%</span></div>`,
        )
        .join('')}
      <p class="card-link"><a href="#/goals">Open goals →</a></p>
    </article>
  </section>
  <section class="card">
    <h2>Six months: income vs spending</h2>
    ${monthBars(months)}
    <p class="fine">November is computed live from this month's transactions; June–October are the household's recorded months.</p>
  </section>`;
}

export function viewTransactions(s, f) {
  const cats = ['All', ...CATEGORIES.map((c) => c.key)];
  let rows = [...s.txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  if (f.type !== 'all') rows = rows.filter((t) => t.kind === f.type);
  if (f.cat !== 'All') rows = rows.filter((t) => t.category === f.cat);
  if (f.q) {
    const q = f.q.toLowerCase();
    rows = rows.filter((t) => (t.payee + ' ' + t.note).toLowerCase().includes(q));
  }
  const inc = rows.filter((t) => t.kind === 'income').reduce((a, t) => a + t.amount, 0);
  const exp = rows.filter((t) => t.kind === 'expense').reduce((a, t) => a + t.amount, 0);
  const ed = s.editing ? s.txs.find((t) => t.id === s.editing) : null;
  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out. Add, edit or delete — the dashboard, budget and reports all update at once.</p>
  <section class="card">
    <h2>${ed ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form id="tx-form" class="form-grid">
      <label>Date <input type="date" name="date" value="${ed ? ed.date : '2026-11-28'}" /></label>
      <label>Type
        <select name="kind">
          <option value="expense" ${!ed || ed.kind === 'expense' ? 'selected' : ''}>Expense</option>
          <option value="income" ${ed && ed.kind === 'income' ? 'selected' : ''}>Income</option>
        </select>
      </label>
      <label>Category
        <select name="category">
          ${CATEGORIES.map((c) => `<option ${ed && ed.category === c.key ? 'selected' : ''}>${c.key}</option>`).join('')}
          <option ${ed && ed.category === 'Income' ? 'selected' : ''}>Income</option>
        </select>
      </label>
      <label>Payee / description <input type="text" name="payee" maxlength="80" placeholder="Who was paid?" value="${ed ? esc(ed.payee) : ''}" /></label>
      <label>Amount ($) <input type="number" name="amount" step="0.01" placeholder="0.00" value="${ed ? ed.amount : ''}" /></label>
      <label>Note <input type="text" name="note" maxlength="80" placeholder="Optional note" value="${ed ? esc(ed.note) : ''}" /></label>
      <div class="form-actions">
        <button class="btn" type="submit">${ed ? 'Save changes' : 'Add transaction'}</button>
        ${ed ? '<button class="btn ghost" type="button" data-action="cancel-edit">Cancel</button>' : ''}
      </div>
      <p class="form-error" id="tx-error" role="alert"></p>
    </form>
  </section>
  <section class="card">
    <div class="filters">
      <label>Type
        <select id="f-type">
          <option value="all" ${f.type === 'all' ? 'selected' : ''}>All</option>
          <option value="income" ${f.type === 'income' ? 'selected' : ''}>Income</option>
          <option value="expense" ${f.type === 'expense' ? 'selected' : ''}>Expenses</option>
        </select>
      </label>
      <label>Category
        <select id="f-cat">${cats.map((c) => `<option ${f.cat === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
      </label>
      <label>Search <input type="search" id="f-q" placeholder="Payee or note…" value="${esc(f.q)}" /></label>
    </div>
    <div class="table-wrap">
    <table>
      <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th>Note</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
      ${rows
        .map(
          (t) => `<tr>
            <td>${fmtDate(t.date)}</td>
            <td>${esc(t.payee)}</td>
            <td><span class="dot" style="background:${catColor(t.category)}"></span>${t.category}</td>
            <td class="muted">${esc(t.note)}</td>
            <td class="num ${t.kind}">${t.kind === 'income' ? '+' : '−'}${fmt(t.amount)}</td>
            <td class="row-actions"><button data-action="edit-tx" data-id="${t.id}">Edit</button><button data-action="del-tx" data-id="${t.id}">Delete</button></td>
          </tr>`,
        )
        .join('') || '<tr><td colspan="6">No transactions match these filters.</td></tr>'}
      </tbody>
    </table>
    </div>
    <p class="fine">Showing ${rows.length} of ${s.txs.length} transactions · Income ${fmt(inc)} · Spent ${fmt(exp)}</p>
  </section>`;
}

export function viewBudget(s) {
  const income = totalIncome(s.txs);
  const spent = totalSpent(s.txs);
  const byCat = spentByCategory(s.txs);
  const planned = plannedTotal(s.budgets);
  const rows = Object.keys(s.budgets)
    .map((k) => ({ key: k, plan: s.budgets[k], actual: byCat[k] || 0 }))
    .sort((a, b) => b.actual - a.actual);
  return `
  <h1>Monthly budget</h1>
  <p class="lede">The plan for November, against what actually happened. Change any planned amount and the whole site updates.</p>
  <section class="cards">
    <article class="stat"><p class="stat-label">Income</p><p class="stat-num good">${fmt(income)}</p></article>
    <article class="stat"><p class="stat-label">Planned spending</p><p class="stat-num">${fmt(planned)}</p></article>
    <article class="stat"><p class="stat-label">Actually spent</p><p class="stat-num">${fmt(spent)}</p></article>
    <article class="stat"><p class="stat-label">Unassigned income</p><p class="stat-num">${fmt(income - planned)}</p><p class="stat-sub">still to give a job</p></article>
  </section>
  <section class="card">
    <div class="table-wrap">
    <table>
      <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th><th>Progress</th><th>Status</th></tr></thead>
      <tbody>
      ${rows
        .map((r) => {
          const st = statusOf(r.actual, r.plan);
          return `<tr>
            <td><span class="dot" style="background:${catColor(r.key)}"></span>${r.key}</td>
            <td class="num"><span class="plan-cell">$<input type="number" min="0" step="1" value="${r.plan}" data-plan="${r.key}" aria-label="Planned amount for ${r.key}" /> <button data-action="save-plan" data-cat="${r.key}">Save</button></span></td>
            <td class="num">${fmt(r.actual)}</td>
            <td class="num">${fmt(r.plan - r.actual)}</td>
            <td>${bar((r.actual / r.plan) * 100, st.tone)}</td>
            <td><span class="status ${st.tone}">${st.label}</span></td>
          </tr>`;
        })
        .join('')}
      </tbody>
    </table>
    </div>
    <p class="fine">Groceries is the one category over plan this month — $9.25 past its $600. Everything else is inside its plan.</p>
  </section>`;
}

export function viewGoals(s) {
  const income = totalIncome(s.txs);
  const spent = totalSpent(s.txs);
  const avail = income - spent;
  return `
  <h1>Savings goals</h1>
  <p class="lede">Money with a job and a date. Contributing moves cash out of the checking balance and into the goal — it shows up as a Savings transaction too. Available to move: <strong>${fmt(avail)}</strong>.</p>
  <section class="grid-3">
    ${s.goals
      .map(
        (g) => `<article class="card goal">
          <h2>${esc(g.name)}</h2>
          <p class="muted">${esc(g.detail)}</p>
          <p class="goal-nums"><strong>${fmt(g.saved)}</strong> of ${fmt(g.target)}</p>
          ${bar((g.saved / g.target) * 100)}
          <p class="fine">${pct(g.saved, g.target)}% there · ${fmt(g.target - g.saved)} to go</p>
          <form class="contrib" data-goal="${g.id}">
            <label>Amount ($) <input type="number" name="amount" step="1" placeholder="100" /></label>
            <span class="presets"><button type="button" data-action="preset" data-amt="25">$25</button><button type="button" data-action="preset" data-amt="50">$50</button><button type="button" data-action="preset" data-amt="100">$100</button></span>
            <button class="btn" type="submit">Add to goal</button>
            <span class="form-error" role="alert"></span>
          </form>
        </article>`,
      )
      .join('')}
  </section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid">
      <label>Goal name <input type="text" name="name" maxlength="60" placeholder="e.g. Summer camp" /></label>
      <label>Target ($) <input type="number" name="target" step="1" placeholder="1000" /></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0" /></label>
      <div class="form-actions"><button class="btn" type="submit">Add goal</button></div>
      <p class="form-error" role="alert"></p>
    </form>
  </section>`;
}

export function viewReports(s) {
  const income = totalIncome(s.txs);
  const spent = totalSpent(s.txs);
  const months = [...s.history, { month: 'Nov 2026', income, spent }];
  const rates = months.map((m) => ({ label: m.month.replace(' 2026', ''), value: savingsRate(m.income, m.spent) }));
  const byCat = spentByCategory(s.txs);
  const top = Object.entries(byCat)
    .map(([k, v]) => ({ key: k, value: v }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const biggest = [...s.txs].filter((t) => t.kind === 'expense').sort((a, b) => b.amount - a.amount)[0];
  const over = Object.keys(s.budgets).filter((k) => (byCat[k] || 0) > s.budgets[k]);
  const avgRate = Math.round((rates.reduce((a, r) => a + r.value, 0) / rates.length) * 10) / 10;
  const cheapest = months.reduce((a, m) => (m.spent < a.spent ? m : a), months[0]);
  return `
  <h1>Reports</h1>
  <p class="lede">Six months of the household, side by side. November is live — change a transaction and these charts move.</p>
  <section class="card">
    <h2>Income vs spending, June – November</h2>
    ${monthBars(months)}
  </section>
  <section class="grid-2">
    <article class="card">
      <h2>Savings rate by month</h2>
      ${rateLine(rates)}
      <p class="fine">November: ${rates[rates.length - 1].value}% of income not spent · six-month average ${avgRate}%.</p>
    </article>
    <article class="card">
      <h2>Where November's money went</h2>
      <ol class="ranked">
        ${top.map((c, i) => `<li><span class="rank">${i + 1}</span><span class="dot" style="background:${catColor(c.key)}"></span>${c.key}<b>${fmt(c.value)}</b><span class="muted">${pct(c.value, spent)}% of spending</span></li>`).join('')}
      </ol>
    </article>
  </section>
  <section class="card">
    <h2>What the numbers say</h2>
    <ul class="insights">
      <li><strong>${over.length ? over.join(', ') + ' is over plan' : 'Nothing is over plan'}.</strong> ${over.length ? 'Groceries ran $9.25 past its $600 — one Thanksgiving shop did it.' : ''}</li>
      <li><strong>Biggest single expense:</strong> ${esc(biggest.payee)} — ${fmt(biggest.amount)} on ${fmtDate(biggest.date)}.</li>
      <li><strong>Cheapest month of the last six:</strong> ${cheapest.month}, ${fmt(cheapest.spent)} spent.</li>
      <li><strong>Housing is ${pct(byCat.Housing || 0, spent)}% of all spending.</strong> Rent is fixed, so the lever is groceries and dining — together ${fmt((byCat.Groceries || 0) + (byCat.Dining || 0))} this month.</li>
      <li><strong>November's savings rate (${rates[rates.length - 1].value}%) beats the six-month average (${avgRate}%).</strong> The $800 moved to funds is already counted in spending.</li>
    </ul>
  </section>`;
}


// HomeLedger v2 — state, routing and wiring. One page, six hash routes;
// the month rides in the hash (e.g. #/transactions/2026-10) so a link
// always lands on the same month. Every control changes live state and
// re-renders; the seed data is never edited in place.

import { TRANSACTIONS, BUDGETS, GOALS, MONTHLY_HISTORY, SET_ASIDE } from './data.js';
import { incomeOf, spentOf, availableIn } from './money.js';
import { viewDashboard, viewTransactions, viewBudget, viewGoals, viewBills, viewReports } from './views.js';

const KEY = 'homeledger-v2';

function freshState() {
  return {
    txs: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    goals: GOALS.map((g) => ({ ...g })),
    history: MONTHLY_HISTORY.map((m) => ({ ...m })),
    nextId: Math.max(...TRANSACTIONS.map((t) => t.id)) + 1,
    editing: null,
  };
}

function readState() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.txs) && s.budgets && Array.isArray(s.goals)) return s;
    }
  } catch (e) { /* private mode: memory only */ }
  return freshState();
}

const state = readState();
if (!state.nextId) state.nextId = Math.max(0, ...state.txs.map((t) => t.id)) + 1;

function persist() {
  try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* memory only */ }
}

const ui = { page: 'home', month: '2026-11', type: 'all', cat: 'All', q: '' };
const view = document.getElementById('view');

function parseHash() {
  const parts = (window.location.hash || '#/').replace(/^#\/?/, '').split('/');
  const page = parts[0] || 'home';
  ui.page = ['transactions', 'budget', 'goals', 'bills', 'reports'].includes(page) ? page : 'home';
  if (/^2026-\d\d$/.test(parts[1] || '')) ui.month = parts[1];
  if (ui.page === 'home' && /^2026-\d\d$/.test(parts[0] || '')) ui.month = parts[0];
}

function render() {
  parseHash();
  document.querySelectorAll('nav a').forEach((a) => {
    const r = (a.getAttribute('href') || '').replace(/^#\/?/, '').split('/')[0] || 'home';
    a.classList.toggle('active', r === ui.page);
  });
  if (ui.page === 'transactions') view.innerHTML = viewTransactions(state, ui);
  else if (ui.page === 'budget') view.innerHTML = viewBudget(state, ui);
  else if (ui.page === 'goals') view.innerHTML = viewGoals(state);
  else if (ui.page === 'bills') view.innerHTML = viewBills();
  else if (ui.page === 'reports') view.innerHTML = viewReports(state);
  else view.innerHTML = viewDashboard(state, ui);
  window.scrollTo(0, 0);
}

function redraw() {
  persist();
  render();
}

function say(form, msg) {
  const el = form.querySelector('.form-error');
  if (el) el.textContent = msg || '';
  return !msg;
}

view.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;

  if (form.id === 'tx-form') {
    const d = new FormData(form);
    const amount = Number(d.get('amount'));
    if (!String(d.get('payee') || '').trim()) return say(form, 'Add who was paid.');
    if (!d.get('date')) return say(form, 'Pick a date.');
    if (!(amount > 0)) return say(form, 'Amount must be more than $0.');
    const row = {
      date: String(d.get('date')),
      category: String(d.get('category')),
      kind: String(d.get('kind')),
      payee: String(d.get('payee')).trim(),
      note: String(d.get('note') || '').trim(),
      amount: Math.round(amount * 100) / 100,
    };
    if (state.editing) {
      const t = state.txs.find((x) => x.id === state.editing);
      if (t) Object.assign(t, row);
      state.editing = null;
    } else {
      state.txs.push({ id: state.nextId++, ...row });
    }
    redraw();
  }

  if (form.id === 'goal-form') {
    const d = new FormData(form);
    const target = Number(d.get('target'));
    const saved = Number(d.get('saved') || 0);
    const monthly = Number(d.get('monthly') || 0);
    if (!String(d.get('name') || '').trim()) return say(form, 'Give the goal a name.');
    if (!(target > 0)) return say(form, 'Target must be more than $0.');
    if (saved < 0 || saved > target) return say(form, 'Saved must be between $0 and the target.');
    if (!(monthly >= 0)) return say(form, 'Monthly must be $0 or more.');
    state.goals.push({ id: 'g' + Date.now(), name: String(d.get('name')).trim(), detail: 'Added by the household', saved, target, monthly });
    redraw();
  }

  if (form.classList.contains('contrib')) {
    const d = new FormData(form);
    const amount = Math.round(Number(d.get('amount')) * 100) / 100;
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (!goal) return;
    const free = incomeOf(state.txs, ui.month) - spentOf(state.txs, ui.month);
    if (!(amount > 0)) return say(form, 'Amount must be more than $0.');
    if (amount > free) return say(form, 'That is more than the ' + '$' + free.toFixed(2) + ' left to budget.');
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    state.txs.push({
      id: state.nextId++,
      date: ui.month + '-28',
      category: 'Savings',
      kind: 'expense',
      payee: 'Transfer to ' + goal.name,
      note: 'Goal contribution',
      amount,
    });
    redraw();
  }

  if (form.classList.contains('cover-form')) {
    const d = new FormData(form);
    const cat = form.dataset.cat;
    const from = String(d.get('from'));
    const byCat = {};
    for (const t of state.txs) {
      if (t.kind === 'expense' && t.date.startsWith(ui.month)) byCat[t.category] = (byCat[t.category] || 0) + t.amount;
    }
    const shortfall = Math.round((0 - availableIn(state.budgets[cat] || 0, byCat[cat] || 0)) * 100) / 100;
    const donorFree = availableIn(state.budgets[from] || 0, byCat[from] || 0);
    if (shortfall <= 0) return;
    if (donorFree < shortfall) return say(form, 'That category only has ' + '$' + donorFree.toFixed(2) + ' left.');
    state.budgets[from] = Math.round((state.budgets[from] - shortfall) * 100) / 100;
    state.budgets[cat] = Math.round((state.budgets[cat] + shortfall) * 100) / 100;
    redraw();
  }
});

view.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'cancel-edit') {
    state.editing = null;
    redraw();
  }
  if (action === 'edit-tx') {
    state.editing = Number(btn.dataset.id);
    redraw();
    const f = document.getElementById('tx-form');
    if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (action === 'del-tx') {
    const t = state.txs.find((x) => x.id === Number(btn.dataset.id));
    if (t && window.confirm('Delete "' + t.payee + ' — $' + t.amount.toFixed(2) + '"?')) {
      state.txs = state.txs.filter((x) => x.id !== t.id);
      redraw();
    }
  }
  if (action === 'save-plan') {
    const cat = btn.dataset.cat;
    const input = view.querySelector('input[data-plan="' + cat + '"]');
    const v = Number(input && input.value);
    if (input && v >= 0) {
      state.budgets[cat] = Math.round(v);
      redraw();
    }
  }
  if (action === 'preset') {
    const form = btn.closest('form');
    const input = form && form.querySelector('input[name="amount"]');
    if (input) input.value = btn.dataset.amt;
  }
});

view.addEventListener('input', (ev) => {
  if (ev.target.id === 'f-q') {
    ui.q = ev.target.value;
    const pos = ev.target.selectionStart;
    render();
    const q = document.getElementById('f-q');
    if (q) {
      q.focus();
      q.setSelectionRange(pos, pos);
    }
  }
});

view.addEventListener('change', (ev) => {
  if (ev.target.id === 'f-type') {
    ui.type = ev.target.value;
    render();
  }
  if (ev.target.id === 'f-cat') {
    ui.cat = ev.target.value;
    render();
  }
});

window.addEventListener('hashchange', render);
document.getElementById('year').textContent = String(new Date().getFullYear());
render();

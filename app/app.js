// HomeLedger — state, routing and wiring. The site is one page with five
// hash routes; every control below actually changes the state and re-renders.

import { TRANSACTIONS, BUDGETS, GOALS, MONTHLY_HISTORY } from './data.js';
import { totalIncome, totalSpent } from './money.js';
import { viewDashboard, viewTransactions, viewBudget, viewGoals, viewReports } from './views.js';

const STORE_KEY = 'homeledger-v1';

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.txs) && s.budgets && Array.isArray(s.goals)) return s;
    }
  } catch (e) {
    // Storage unavailable (private mode, hosted CSP): in-memory only.
  }
  return {
    txs: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    goals: GOALS.map((g) => ({ ...g })),
    history: MONTHLY_HISTORY.map((m) => ({ ...m })),
    nextId: Math.max(...TRANSACTIONS.map((t) => t.id)) + 1,
    editing: null,
  };
}

const state = loadState();
if (!state.history) state.history = MONTHLY_HISTORY.map((m) => ({ ...m }));
if (!state.nextId) state.nextId = Math.max(...state.txs.map((t) => t.id), 0) + 1;

function save() {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    // In-memory only; the site still works.
  }
}

const filters = { type: 'all', cat: 'All', q: '' };
const view = document.getElementById('view');

function route() {
  const hash = window.location.hash || '#/';
  const name = hash.replace(/^#\/?/, '').split('/')[0];
  document.querySelectorAll('nav a').forEach((a) => {
    const r = (a.getAttribute('href') || '').replace(/^#\/?/, '').split('/')[0];
    a.classList.toggle('active', r === name);
  });
  if (name === 'transactions') view.innerHTML = viewTransactions(state, filters);
  else if (name === 'budget') view.innerHTML = viewBudget(state);
  else if (name === 'goals') view.innerHTML = viewGoals(state);
  else if (name === 'reports') view.innerHTML = viewReports(state);
  else view.innerHTML = viewDashboard(state);
  window.scrollTo(0, 0);
}

function rerender() {
  save();
  route();
}

function formError(form, msg) {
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
    if (!d.get('payee').trim()) return formError(form, 'Add who was paid.');
    if (!d.get('date')) return formError(form, 'Pick a date.');
    if (!(amount > 0)) return formError(form, 'Amount must be more than $0.');
    const row = {
      date: d.get('date'),
      kind: d.get('kind'),
      category: d.get('category'),
      payee: d.get('payee').trim(),
      note: (d.get('note') || '').trim(),
      amount: Math.round(amount * 100) / 100,
    };
    if (state.editing) {
      const t = state.txs.find((t) => t.id === state.editing);
      if (t) Object.assign(t, row);
      state.editing = null;
    } else {
      state.txs.push({ id: state.nextId++, ...row });
    }
    rerender();
  }
  if (form.id === 'goal-form') {
    const d = new FormData(form);
    const target = Number(d.get('target'));
    const saved = Number(d.get('saved') || 0);
    if (!d.get('name').trim()) return formError(form, 'Give the goal a name.');
    if (!(target > 0)) return formError(form, 'Target must be more than $0.');
    if (saved < 0 || saved > target) return formError(form, 'Saved must be between $0 and the target.');
    state.goals.push({ id: 'g' + Date.now(), name: d.get('name').trim(), detail: 'Added by the household', saved, target });
    rerender();
  }
  if (form.classList.contains('contrib')) {
    const d = new FormData(form);
    const amount = Math.round(Number(d.get('amount')) * 100) / 100;
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    if (!goal) return;
    const avail = totalIncome(state.txs) - totalSpent(state.txs);
    if (!(amount > 0)) return formError(form, 'Amount must be more than $0.');
    if (amount > avail) return formError(form, 'That is more than the ' + '$' + avail.toFixed(2) + ' left to budget.');
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    state.txs.push({
      id: state.nextId++,
      date: '2026-11-28',
      kind: 'expense',
      category: 'Savings',
      payee: 'Transfer to ' + goal.name,
      note: 'Goal contribution',
      amount,
    });
    rerender();
  }
});

view.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === 'cancel-edit') {
    state.editing = null;
    rerender();
  }
  if (action === 'edit-tx') {
    state.editing = Number(btn.dataset.id);
    rerender();
    const f = document.getElementById('tx-form');
    if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (action === 'del-tx') {
    const t = state.txs.find((t) => t.id === Number(btn.dataset.id));
    if (t && window.confirm('Delete "' + t.payee + ' — $' + t.amount.toFixed(2) + '"?')) {
      state.txs = state.txs.filter((x) => x.id !== t.id);
      rerender();
    }
  }
  if (action === 'save-plan') {
    const cat = btn.dataset.cat;
    const input = view.querySelector('input[data-plan="' + cat + '"]');
    const v = Number(input && input.value);
    if (input && v >= 0) {
      state.budgets[cat] = Math.round(v);
      rerender();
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
    filters.q = ev.target.value;
    const pos = ev.target.selectionStart;
    route();
    const q = document.getElementById('f-q');
    if (q) {
      q.focus();
      q.setSelectionRange(pos, pos);
    }
  }
});

view.addEventListener('change', (ev) => {
  if (ev.target.id === 'f-type') {
    filters.type = ev.target.value;
    route();
  }
  if (ev.target.id === 'f-cat') {
    filters.cat = ev.target.value;
    route();
  }
});

window.addEventListener('hashchange', route);

document.getElementById('year').textContent = String(new Date().getFullYear());
route();

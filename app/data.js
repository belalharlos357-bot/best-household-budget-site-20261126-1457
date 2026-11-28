// HomeLedger — seed data for the Rivera household, November 2026.
// Every figure below is the household's own record: the app computes all
// totals, category sums and progress from these rows, so nothing on screen
// is a hand-typed total. Amounts are US dollars.

export const HOUSEHOLD = {
  name: 'The Rivera Family',
  month: 'November 2026',
  monthKey: '2026-11',
  members: 'Maya & Leo Rivera, Nora (7), and Biscuit the dog',
  home: 'Maple Court, 2-bed apartment',
};

export const CATEGORIES = [
  { key: 'Housing', color: '#2f5d50' },
  { key: 'Groceries', color: '#d97b29' },
  { key: 'Dining', color: '#c25e7a' },
  { key: 'Transport', color: '#4a7fa5' },
  { key: 'Utilities', color: '#7a6a53' },
  { key: 'Health', color: '#5b8c5a' },
  { key: 'Entertainment', color: '#8a6fc0' },
  { key: 'Kids', color: '#e0a458' },
  { key: 'Clothing', color: '#6b7f8f' },
  { key: 'Pets', color: '#b08968' },
  { key: 'Subscriptions', color: '#9a8c98' },
  { key: 'Savings', color: '#1d7a5f' },
  { key: 'Giving', color: '#c98a2e' },
];

// Monthly plan per category (November 2026). Groceries is planned at $600
// on purpose: the household spent $609.25, so the budget page honestly
// shows one category over plan.
export const BUDGETS = {
  Housing: 1850,
  Groceries: 600,
  Dining: 220,
  Transport: 280,
  Utilities: 250,
  Health: 200,
  Entertainment: 150,
  Kids: 320,
  Clothing: 120,
  Pets: 100,
  Subscriptions: 30,
  Savings: 800,
  Giving: 100,
};

export const TRANSACTIONS = [
  { id: 1, date: '2026-11-03', kind: 'income', category: 'Income', payee: 'Maya Rivera — salary', note: 'Product designer, November pay', amount: 4600 },
  { id: 2, date: '2026-11-03', kind: 'income', category: 'Income', payee: 'Leo Rivera — salary', note: 'Middle-school teacher, November pay', amount: 1950 },
  { id: 3, date: '2026-11-17', kind: 'income', category: 'Income', payee: 'Leo Rivera — freelance', note: 'Weekend illustration gig', amount: 300 },
  { id: 4, date: '2026-11-01', kind: 'expense', category: 'Housing', payee: 'Maple Court Apartments', note: 'November rent', amount: 1850 },
  { id: 5, date: '2026-11-02', kind: 'expense', category: 'Groceries', payee: "Whole Foods", note: 'Weekly shop', amount: 142.38 },
  { id: 6, date: '2026-11-04', kind: 'expense', category: 'Transport', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 48.2 },
  { id: 7, date: '2026-11-05', kind: 'expense', category: 'Utilities', payee: 'City Power', note: 'October electricity', amount: 118.44 },
  { id: 8, date: '2026-11-06', kind: 'expense', category: 'Subscriptions', payee: 'Netflix + Spotify', note: 'Streaming bundle', amount: 27.48 },
  { id: 9, date: '2026-11-07', kind: 'expense', category: 'Groceries', payee: "Trader Joe's", note: 'Weekly shop', amount: 96.12 },
  { id: 10, date: '2026-11-08', kind: 'expense', category: 'Transport', payee: 'Metro Transit', note: 'Monthly pass — Maya', amount: 85 },
  { id: 11, date: '2026-11-09', kind: 'expense', category: 'Health', payee: 'CVS Pharmacy', note: 'Allergy meds + vitamins', amount: 42.18 },
  { id: 12, date: '2026-11-10', kind: 'expense', category: 'Dining', payee: "Luigi's Pizza", note: 'Friday pizza night', amount: 38.5 },
  { id: 13, date: '2026-11-11', kind: 'expense', category: 'Kids', payee: 'City Swim School', note: 'Nora — swim lessons, November', amount: 120 },
  { id: 14, date: '2026-11-12', kind: 'expense', category: 'Utilities', payee: 'NorthLink Internet', note: 'Fiber 500 Mbps', amount: 65 },
  { id: 15, date: '2026-11-13', kind: 'expense', category: 'Groceries', payee: 'Farmers Market', note: 'Vegetables + eggs', amount: 54.76 },
  { id: 16, date: '2026-11-14', kind: 'expense', category: 'Health', payee: 'Peak Fitness', note: 'Gym membership', amount: 43 },
  { id: 17, date: '2026-11-15', kind: 'expense', category: 'Entertainment', payee: 'Cineplex', note: 'Movie night — 2 tickets + popcorn', amount: 34 },
  { id: 18, date: '2026-11-16', kind: 'expense', category: 'Transport', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 44.6 },
  { id: 19, date: '2026-11-17', kind: 'expense', category: 'Utilities', payee: 'City Water', note: 'Water + sewer', amount: 57.3 },
  { id: 20, date: '2026-11-18', kind: 'expense', category: 'Kids', payee: 'Lincoln Elementary', note: 'School lunch top-up — Nora', amount: 60 },
  { id: 21, date: '2026-11-19', kind: 'expense', category: 'Dining', payee: 'Bangkok Thai', note: 'Takeout — pad thai + curry', amount: 46.75 },
  { id: 22, date: '2026-11-20', kind: 'expense', category: 'Groceries', payee: 'Costco', note: 'Bulk shop — pantry + paper goods', amount: 187.44 },
  { id: 23, date: '2026-11-21', kind: 'expense', category: 'Health', payee: 'Bright Smile Dental', note: 'Check-up copay — Leo', amount: 95 },
  { id: 24, date: '2026-11-22', kind: 'expense', category: 'Transport', payee: 'Downtown Garage', note: 'Parking — museum trip', amount: 55 },
  { id: 25, date: '2026-11-23', kind: 'expense', category: 'Entertainment', payee: 'Maple Books', note: "Children's books — Nora", amount: 28.9 },
  { id: 26, date: '2026-11-24', kind: 'expense', category: 'Clothing', payee: 'Outdoor Co.', note: 'Winter coat — Leo', amount: 89.99 },
  { id: 27, date: '2026-11-24', kind: 'expense', category: 'Giving', payee: 'Food Bank', note: 'Thanksgiving food drive', amount: 50 },
  { id: 28, date: '2026-11-25', kind: 'expense', category: 'Groceries', payee: 'Whole Foods', note: 'Thanksgiving dinner shop', amount: 128.55 },
  { id: 29, date: '2026-11-26', kind: 'expense', category: 'Dining', payee: 'Corner Café', note: 'Coffee + pastries', amount: 18.4 },
  { id: 30, date: '2026-11-27', kind: 'expense', category: 'Pets', payee: 'Happy Paws Vet', note: 'Biscuit — annual check-up', amount: 76 },
  { id: 31, date: '2026-11-28', kind: 'expense', category: 'Savings', payee: 'Emergency fund', note: 'Monthly transfer', amount: 500 },
  { id: 32, date: '2026-11-28', kind: 'expense', category: 'Savings', payee: 'Vacation fund', note: 'Monthly transfer — Kyoto trip', amount: 300 },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', detail: 'Six months of essentials, in a high-yield savings account', saved: 4200, target: 6000 },
  { id: 'g2', name: 'Kyoto family trip', detail: 'Flights + stay, March 2027 — Nora turns 8 there', saved: 1850, target: 2400 },
  { id: 'g3', name: 'New car down payment', detail: 'Replace the 2012 CR-V within two years', saved: 3100, target: 8000 },
];

// Past months, as the household recorded them (income vs spending).
// November is computed live from TRANSACTIONS, not typed here.
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 6550, spent: 4380 },
  { month: 'Jul 2026', income: 6850, spent: 4610 },
  { month: 'Aug 2026', income: 6850, spent: 4920 },
  { month: 'Sep 2026', income: 6700, spent: 4350 },
  { month: 'Oct 2026', income: 6850, spent: 4580 },
];

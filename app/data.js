// HomeLedger v2 — seed data for the Rivera household, October + November 2026.
// Every figure on screen is computed from these rows by the app: no total
// on any page is typed by hand. Amounts are US dollars. October was built
// to reconcile exactly: income $6,850.00, spending $4,580.00.

export const HOUSEHOLD = {
  name: 'The Rivera Family',
  members: 'Maya & Leo Rivera, Nora (7), and Biscuit the dog',
  home: 'Maple Court, 2-bed apartment',
  paychecks: [
    { who: 'Maya — product designer', day: 3, amount: 4600 },
    { who: 'Leo — middle-school teacher', day: 3, amount: 1950 },
  ],
};

export const MONTHS = [
  { key: '2026-10', label: 'October 2026' },
  { key: '2026-11', label: 'November 2026' },
];

// Groups follow the zero-based budgeting shape: every dollar is assigned to
// a group, and the budget page shows Budgeted / Activity / Available per
// category with a running "Ready to Assign" that must read $0.00.
export const CATEGORIES = [
  { key: 'Housing', group: 'Bills & utilities', color: '#2f5d50' },
  { key: 'Utilities', group: 'Bills & utilities', color: '#7a6a53' },
  { key: 'Transport', group: 'Bills & utilities', color: '#4a7fa5' },
  { key: 'Subscriptions', group: 'Bills & utilities', color: '#9a8c98' },
  { key: 'Groceries', group: 'Everyday needs', color: '#d97b29' },
  { key: 'Health', group: 'Everyday needs', color: '#5b8c5a' },
  { key: 'Kids', group: 'Everyday needs', color: '#e0a458' },
  { key: 'Pets', group: 'Everyday needs', color: '#b08968' },
  { key: 'Dining', group: 'Fun & wants', color: '#c25e7a' },
  { key: 'Entertainment', group: 'Fun & wants', color: '#8a6fc0' },
  { key: 'Clothing', group: 'Fun & wants', color: '#6b7f8f' },
  { key: 'Savings', group: 'Savings & giving', color: '#1d7a5f' },
  { key: 'Giving', group: 'Savings & giving', color: '#c98a2e' },
];

export const GROUPS = ['Bills & utilities', 'Everyday needs', 'Fun & wants', 'Savings & giving'];

// Monthly plan. The "Set aside for next month" line is the zero-based
// closer: plan ($5,020) + set-aside ($1,830) = income ($6,850), so Ready
// to Assign reads $0.00. Groceries is planned at $600 on purpose: the
// household spent $609.25 in November, so the budget page honestly shows
// one category overspent — and offers to cover it from a surplus category.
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

export const SET_ASIDE = 1830;

export const TRANSACTIONS = [
  // ---- October 2026: income $6,850.00 ----
  { id: 1, date: '2026-10-02', category: 'Income', kind: 'income', payee: 'Maya Rivera — salary', note: 'Product designer, October pay', amount: 4600 },
  { id: 2, date: '2026-10-02', category: 'Income', kind: 'income', payee: 'Leo Rivera — salary', note: 'Middle-school teacher, October pay', amount: 1950 },
  { id: 3, date: '2026-10-16', category: 'Income', kind: 'income', payee: 'Leo Rivera — freelance', note: 'Weekend illustration gig', amount: 300 },
  // ---- October 2026: spending $4,580.00 ----
  { id: 4, date: '2026-10-01', category: 'Housing', kind: 'expense', payee: 'Maple Court Apartments', note: 'October rent', amount: 1850 },
  { id: 5, date: '2026-10-03', category: 'Groceries', kind: 'expense', payee: 'Whole Foods', note: 'Weekly shop', amount: 138.2 },
  { id: 6, date: '2026-10-04', category: 'Transport', kind: 'expense', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 46.8 },
  { id: 7, date: '2026-10-05', category: 'Utilities', kind: 'expense', payee: 'City Power', note: 'September electricity', amount: 121.6 },
  { id: 8, date: '2026-10-06', category: 'Subscriptions', kind: 'expense', payee: 'Netflix + Spotify', note: 'Streaming bundle', amount: 27.48 },
  { id: 9, date: '2026-10-06', category: 'Dining', kind: 'expense', payee: 'Bangkok Thai', note: 'Takeout — pad thai', amount: 42.5 },
  { id: 10, date: '2026-10-07', category: 'Health', kind: 'expense', payee: 'CVS Pharmacy', note: 'Allergy meds', amount: 38.4 },
  { id: 11, date: '2026-10-08', category: 'Groceries', kind: 'expense', payee: "Trader Joe's", note: 'Weekly shop', amount: 102.45 },
  { id: 12, date: '2026-10-08', category: 'Pets', kind: 'expense', payee: 'Happy Paws Vet', note: 'Biscuit — booster shots', amount: 52 },
  { id: 13, date: '2026-10-09', category: 'Transport', kind: 'expense', payee: 'Metro Transit', note: 'Monthly pass — Maya', amount: 85 },
  { id: 14, date: '2026-10-10', category: 'Entertainment', kind: 'expense', payee: 'Cineplex', note: 'Movie night — 2 tickets', amount: 34 },
  { id: 15, date: '2026-10-11', category: 'Kids', kind: 'expense', payee: 'City Swim School', note: 'Nora — swim lessons, October', amount: 120 },
  { id: 16, date: '2026-10-12', category: 'Utilities', kind: 'expense', payee: 'NorthLink Internet', note: 'Fiber 500 Mbps', amount: 65 },
  { id: 17, date: '2026-10-13', category: 'Health', kind: 'expense', payee: 'Peak Fitness', note: 'Gym membership', amount: 43 },
  { id: 18, date: '2026-10-14', category: 'Dining', kind: 'expense', payee: "Luigi's Pizza", note: 'Friday pizza night', amount: 36.75 },
  { id: 19, date: '2026-10-15', category: 'Groceries', kind: 'expense', payee: 'Farmers Market', note: 'Vegetables + eggs', amount: 88.3 },
  { id: 20, date: '2026-10-15', category: 'Clothing', kind: 'expense', payee: 'Outdoor Co.', note: 'Rain jacket — Maya', amount: 64.99 },
  { id: 21, date: '2026-10-17', category: 'Entertainment', kind: 'expense', payee: 'Maple Books', note: "Picture books — Nora", amount: 24.5 },
  { id: 22, date: '2026-10-18', category: 'Transport', kind: 'expense', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 52.4 },
  { id: 23, date: '2026-10-19', category: 'Utilities', kind: 'expense', payee: 'City Water', note: 'Water + sewer', amount: 54.9 },
  { id: 24, date: '2026-10-20', category: 'Kids', kind: 'expense', payee: 'Lincoln Elementary', note: 'School lunch top-up — Nora', amount: 60 },
  { id: 25, date: '2026-10-21', category: 'Health', kind: 'expense', payee: 'Bright Smile Dental', note: 'Cleaning — Maya', amount: 28.75 },
  { id: 26, date: '2026-10-22', category: 'Groceries', kind: 'expense', payee: 'Costco', note: 'Bulk shop — pantry goods', amount: 164.1 },
  { id: 27, date: '2026-10-22', category: 'Pets', kind: 'expense', payee: 'Petco', note: 'Dog food + treats', amount: 34.75 },
  { id: 28, date: '2026-10-23', category: 'Dining', kind: 'expense', payee: 'Corner Café', note: 'Brunch — family of three', amount: 58.2 },
  { id: 29, date: '2026-10-24', category: 'Entertainment', kind: 'expense', payee: 'Cineplex', note: 'Saturday matinee + popcorn', amount: 41 },
  { id: 30, date: '2026-10-25', category: 'Clothing', kind: 'expense', payee: 'Old Navy', note: 'School clothes — Nora', amount: 38.5 },
  { id: 31, date: '2026-10-26', category: 'Kids', kind: 'expense', payee: 'Maple Book Fair', note: 'Book fair — Nora', amount: 45 },
  { id: 32, date: '2026-10-27', category: 'Transport', kind: 'expense', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 57.23 },
  { id: 33, date: '2026-10-28', category: 'Savings', kind: 'expense', payee: 'Emergency fund', note: 'Monthly transfer', amount: 500 },
  { id: 34, date: '2026-10-28', category: 'Savings', kind: 'expense', payee: 'Vacation fund', note: 'Monthly transfer — Kyoto trip', amount: 300 },
  { id: 35, date: '2026-10-29', category: 'Groceries', kind: 'expense', payee: 'Whole Foods', note: 'Weekly shop', amount: 89.2 },
  { id: 36, date: '2026-10-30', category: 'Giving', kind: 'expense', payee: 'Food Bank', note: 'Monthly donation', amount: 75 },
  // ---- November 2026: income $6,850.00 ----
  { id: 37, date: '2026-11-03', category: 'Income', kind: 'income', payee: 'Maya Rivera — salary', note: 'Product designer, November pay', amount: 4600 },
  { id: 38, date: '2026-11-03', category: 'Income', kind: 'income', payee: 'Leo Rivera — salary', note: 'Middle-school teacher, November pay', amount: 1950 },
  { id: 39, date: '2026-11-17', category: 'Income', kind: 'income', payee: 'Leo Rivera — freelance', note: 'Weekend illustration gig', amount: 300 },
  // ---- November 2026: spending ----
  { id: 40, date: '2026-11-01', category: 'Housing', kind: 'expense', payee: 'Maple Court Apartments', note: 'November rent', amount: 1850 },
  { id: 41, date: '2026-11-02', category: 'Groceries', kind: 'expense', payee: 'Whole Foods', note: 'Weekly shop', amount: 142.38 },
  { id: 42, date: '2026-11-04', category: 'Transport', kind: 'expense', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 48.2 },
  { id: 43, date: '2026-11-05', category: 'Utilities', kind: 'expense', payee: 'City Power', note: 'October electricity', amount: 118.44 },
  { id: 44, date: '2026-11-06', category: 'Subscriptions', kind: 'expense', payee: 'Netflix + Spotify', note: 'Streaming bundle', amount: 27.48 },
  { id: 45, date: '2026-11-07', category: 'Groceries', kind: 'expense', payee: "Trader Joe's", note: 'Weekly shop', amount: 96.12 },
  { id: 46, date: '2026-11-08', category: 'Transport', kind: 'expense', payee: 'Metro Transit', note: 'Monthly pass — Maya', amount: 85 },
  { id: 47, date: '2026-11-09', category: 'Health', kind: 'expense', payee: 'CVS Pharmacy', note: 'Allergy meds + vitamins', amount: 42.18 },
  { id: 48, date: '2026-11-10', category: 'Dining', kind: 'expense', payee: "Luigi's Pizza", note: 'Friday pizza night', amount: 38.5 },
  { id: 49, date: '2026-11-11', category: 'Kids', kind: 'expense', payee: 'City Swim School', note: 'Nora — swim lessons, November', amount: 120 },
  { id: 50, date: '2026-11-12', category: 'Utilities', kind: 'expense', payee: 'NorthLink Internet', note: 'Fiber 500 Mbps', amount: 65 },
  { id: 51, date: '2026-11-13', category: 'Groceries', kind: 'expense', payee: 'Farmers Market', note: 'Vegetables + eggs', amount: 54.76 },
  { id: 52, date: '2026-11-14', category: 'Health', kind: 'expense', payee: 'Peak Fitness', note: 'Gym membership', amount: 43 },
  { id: 53, date: '2026-11-15', category: 'Entertainment', kind: 'expense', payee: 'Cineplex', note: 'Movie night — 2 tickets + popcorn', amount: 34 },
  { id: 54, date: '2026-11-16', category: 'Transport', kind: 'expense', payee: 'Shell', note: 'Fuel — Honda CR-V', amount: 44.6 },
  { id: 55, date: '2026-11-17', category: 'Utilities', kind: 'expense', payee: 'City Water', note: 'Water + sewer', amount: 57.3 },
  { id: 56, date: '2026-11-18', category: 'Kids', kind: 'expense', payee: 'Lincoln Elementary', note: 'School lunch top-up — Nora', amount: 60 },
  { id: 57, date: '2026-11-19', category: 'Dining', kind: 'expense', payee: 'Bangkok Thai', note: 'Takeout — pad thai + curry', amount: 46.75 },
  { id: 58, date: '2026-11-20', category: 'Groceries', kind: 'expense', payee: 'Costco', note: 'Bulk shop — pantry + paper goods', amount: 187.44 },
  { id: 59, date: '2026-11-21', category: 'Health', kind: 'expense', payee: 'Bright Smile Dental', note: 'Check-up copay — Leo', amount: 95 },
  { id: 60, date: '2026-11-22', category: 'Transport', kind: 'expense', payee: 'Downtown Garage', note: 'Parking — museum trip', amount: 55 },
  { id: 61, date: '2026-11-23', category: 'Entertainment', kind: 'expense', payee: 'Maple Books', note: "Children's books — Nora", amount: 28.9 },
  { id: 62, date: '2026-11-24', category: 'Clothing', kind: 'expense', payee: 'Outdoor Co.', note: 'Winter coat — Leo', amount: 89.99 },
  { id: 63, date: '2026-11-24', category: 'Giving', kind: 'expense', payee: 'Food Bank', note: 'Thanksgiving food drive', amount: 50 },
  { id: 64, date: '2026-11-25', category: 'Groceries', kind: 'expense', payee: 'Whole Foods', note: 'Thanksgiving dinner shop', amount: 128.55 },
  { id: 65, date: '2026-11-26', category: 'Dining', kind: 'expense', payee: 'Corner Café', note: 'Coffee + pastries', amount: 18.4 },
  { id: 66, date: '2026-11-27', category: 'Pets', kind: 'expense', payee: 'Happy Paws Vet', note: 'Biscuit — annual check-up', amount: 76 },
  { id: 67, date: '2026-11-28', category: 'Savings', kind: 'expense', payee: 'Emergency fund', note: 'Monthly transfer', amount: 500 },
  { id: 68, date: '2026-11-28', category: 'Savings', kind: 'expense', payee: 'Vacation fund', note: 'Monthly transfer — Kyoto trip', amount: 300 },
];

// Savings goals. "monthly" is the household's planned contribution; the
// app projects the finish month from (target − saved) / monthly.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', detail: 'Six months of essentials, in a high-yield savings account', saved: 4200, target: 6000, monthly: 500 },
  { id: 'g2', name: 'Kyoto family trip', detail: 'Flights + stay, March 2027 — Nora turns 8 there', saved: 1850, target: 2400, monthly: 300 },
  { id: 'g3', name: 'New car down payment', detail: 'Replace the 2012 CR-V within two years', saved: 3100, target: 8000, monthly: 200 },
  { id: 'g4', name: 'Holiday gifts', detail: 'Gifts for family + Nora, buy by Dec 20', saved: 320, target: 600, monthly: 100 },
];

// Bills due in December 2026, as the household scheduled them. "est" marks
// the two amounts that vary month to month; the rest are fixed.
export const BILLS = [
  { due: '2026-12-01', payee: 'Maple Court Apartments', category: 'Housing', amount: 1850, est: false },
  { due: '2026-12-05', payee: 'City Power', category: 'Utilities', amount: 120, est: true },
  { due: '2026-12-06', payee: 'Netflix + Spotify', category: 'Subscriptions', amount: 27.48, est: false },
  { due: '2026-12-11', payee: 'City Swim School', category: 'Kids', amount: 120, est: false },
  { due: '2026-12-12', payee: 'NorthLink Internet', category: 'Utilities', amount: 65, est: false },
  { due: '2026-12-14', payee: 'Peak Fitness', category: 'Health', amount: 43, est: false },
  { due: '2026-12-18', payee: 'City Water', category: 'Utilities', amount: 58, est: true },
];

// Earlier months, as the household recorded them (income vs spending).
// October and November are computed live from TRANSACTIONS, not typed here.
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 6550, spent: 4380 },
  { month: 'Jul 2026', income: 6850, spent: 4610 },
  { month: 'Aug 2026', income: 6850, spent: 4920 },
  { month: 'Sep 2026', income: 6700, spent: 4350 },
];

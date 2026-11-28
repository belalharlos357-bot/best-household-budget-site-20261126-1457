# HomeLedger v2 — The Rivera Family Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/belalharlos357-bot/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/belalharlos357-bot/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the Rivera family, October and November 2026:
**68 real transactions, $6,850.00 of income a month, every dollar assigned
a job.** Zero-based budget with Ready to Assign at exactly $0.00, a
cover-overspending control, a December bills calendar, four savings goals
with projected finish months, and month-over-month reports.

- **Dashboard** — month switcher, Left to budget, safe-to-spend until the
  Dec 3 payday, overspend alerts, spending donut, budget-vs-actual bars,
  upcoming bills, goals, recent transactions.
- **Transactions** — 68 rows across two months, month switcher, type and
  category filters, search, add / edit / delete with live totals.
- **Budget** — grouped categories (Bills & utilities, Everyday needs,
  Fun & wants, Savings & giving) with Budgeted / Activity / Available,
  plan editing, and a working “move money” control that covers an
  overspent category from a surplus one.
- **Goals** — four sinking funds with monthly contributions, progress
  rings and projected finish months; contributing adds a transaction.
- **Bills** — December 2026 calendar with every bill on its due day,
  totals, and which paycheck covers what.
- **Reports** — six-month income-vs-spending trend, October vs November
  by category, top spending, largest spends, and five plain-language
  insights computed from the data.

Static site: Node 22, standard library only, zero network requests.
Run `node main.ts` (or `MAKEFUN_OUTPUT_DIR=out node main.ts`) to build
`/output` with the app, the screenshots and the dossier.

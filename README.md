# BudgetBoard

[![BudgetBoard](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/haryatijos-9/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/haryatijos-9/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

**BudgetBoard** is an offline household-budget dashboard for the Hartley household — one board for the whole month's money. It runs entirely from static files in a browser, on desktop and on a phone, with no network requests at runtime. All figures are saved in the browser (localStorage) on the device only.

## What it does

- **Dashboard** — income, spending, money left and bills due at a glance; a donut of spending by category, planned-vs-spent bars, recent transactions and what's coming up.
- **Budget Board** — every budget category as a card in three columns: On track, Watch closely, Over budget. Change a card's monthly plan and the totals follow at once.
- **Transactions** — the full November list, filterable by category or income, with add and delete. Adding a transaction updates the dashboard, board and charts immediately.
- **Bills & Calendar** — a November calendar with every bill on its due day, plus a bill list where each bill can be marked paid or unpaid.
- **Savings Goals** — four goals with progress bars; add money to any goal and watch it move.
- **Insights** — six months of income vs spending on a trend chart, the biggest spend, the savings rate, and a short to-do list for the week.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## Files

- `app/index.html` — the shell: header nav, month picker, footer links
- `app/style.css` — the whole visual theme (pine green, warm paper, amber)
- `app/data.js` — seed figures for the Hartley household, November 2026
- `app/store.js` — state, localStorage persistence and all totals
- `app/charts.js` — canvas donut, planned-vs-spent bars and trend line (no library)
- `app/views.js` — one render function per page
- `app/main.js` — entry point: routing and reset
- `main.ts` — the hand-in program
- `serve.ts` — local static server for testing

Built for the [best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457) bounty on make.fun.

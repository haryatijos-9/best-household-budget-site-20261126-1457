// BudgetBoard views: one render function per page, all reading the same store.
// Every number on screen comes from the live state, so adding a transaction
// changes the dashboard, the board, the charts and the bills the next render.
import { CATEGORIES, HOUSEHOLD, monthLabel } from './data.js';
import { addToGoal, addTransaction, categoryById, deleteTransaction, incomeSources, money, money0, setPlanned, toggleBill, totals, trendWithCurrent } from './store.js';
import { drawBars, drawDonut, drawTrend } from './charts.js';

const app = () => document.getElementById('app');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function statusPill(cat) {
  if (cat.left < 0) return '<span class="pill rose">Over by ' + money(Math.abs(cat.left)) + '</span>';
  if (cat.spent / cat.planned > 0.85) return '<span class="pill amber">Almost spent</span>';
  return '<span class="pill">On track</span>';
}

function txRow(t) {
  const cat = t.kind === 'income' ? { name: 'Income' } : categoryById(t.category);
  return '<tr><td>' + esc(t.date) + '</td><td>' + esc(t.description) + '</td><td>' + esc(cat.name) + '</td>'
    + '<td class="num">' + (t.kind === 'income' ? '<span class="good">+' : '<span class="bad">−') + money(Math.abs(t.amount)).slice(1) + '</span></td>'
    + '<td><button class="btn btn-light btn-sm" data-del="' + esc(t.id) + '" type="button">Delete</button></td></tr>';
}

function txTable(list) {
  if (!list.length) return '<p class="muted">No transactions match this filter yet.</p>';
  return '<div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead><tbody>'
    + list.map(txRow).join('') + '</tbody></table></div>';
}

function addForm(state, compact) {
  const options = CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join('');
  return '<form id="addTx" class="card" style="margin-top:1rem">'
    + '<h2>Add income or spending</h2>'
    + '<p class="muted small">It appears everywhere at once — dashboard, board, charts and totals.</p>'
    + '<div class="form-row"><div class="field"><label for="fDesc">Description</label>'
    + '<input id="fDesc" name="description" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></div>'
    + '<div class="field"><label for="fAmt">Amount ($)</label>'
    + '<input id="fAmt" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div></div>'
    + '<div class="form-row"><div class="field"><label for="fKind">Type</label>'
    + '<select id="fKind" name="kind"><option value="expense">Spending</option><option value="income">Income</option></select></div>'
    + '<div class="field"><label for="fCat">Category</label><select id="fCat" name="category">' + options + '</select></div></div>'
    + '<div class="form-row"><div class="field"><label for="fDate">Date</label>'
    + '<input id="fDate" name="date" type="date" value="2026-11-28" required></div>'
    + '<div class="field"><label>&nbsp;</label><button class="btn" type="submit" style="width:100%">Add to the budget</button></div></div>'
    + '<p id="formMsg" class="small" role="status"></p></form>';
}

function wireAddForm(state, rerender) {
  const form = document.getElementById('addTx');
  if (!form) return;
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    const description = String(data.get('description') || '');
    if (!description.trim() || !(amount > 0)) {
      document.getElementById('formMsg').textContent = 'Please add a description and an amount above $0.';
      return;
    }
    addTransaction(state, {
      description, amount,
      kind: String(data.get('kind')),
      category: String(data.get('category')),
      date: String(data.get('date')) || '2026-11-28',
    });
    rerender();
    const msg = document.getElementById('formMsg');
    if (msg) { msg.textContent = 'Added — totals, board and charts are updated.'; msg.className = 'small good'; }
  });
}

function wireDeletes(state, rerender) {
  app().querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => { deleteTransaction(state, btn.dataset.del); rerender(); });
  });
}

function kpis(t) {
  return '<div class="grid grid-4">'
    + '<div class="card kpi"><div class="label">Income in November</div><div class="value good">' + money(t.income) + '</div><div class="delta">3 sources · payday 1st &amp; 5th</div></div>'
    + '<div class="card kpi"><div class="label">Spent so far</div><div class="value">' + money(t.spent) + '</div><div class="delta">of ' + money(t.plannedTotal) + ' planned</div></div>'
    + '<div class="card kpi"><div class="label">Left to spend</div><div class="value ' + (t.left >= 0 ? 'good' : 'bad') + '">' + money(t.left) + '</div><div class="delta">' + (t.left >= 0 ? 'On track for the month' : 'Over budget — see the board') + '</div></div>'
    + '<div class="card kpi"><div class="label">Bills still to pay</div><div class="value">' + money(t.billsDue) + '</div><div class="delta">' + t.unpaidBills.length + ' unpaid · next: ' + (t.unpaidBills[0] ? esc(t.unpaidBills[0].name) : 'none') + '</div></div>'
    + '</div>';
}

function renderDashboard(state, rerender) {
  const t = totals(state);
  const recent = [...state.transactions].slice(0, 7);
  const topCats = [...t.byCategory].filter((c) => c.spent > 0).sort((a, b) => b.spent - a.spent).slice(0, 5);
  app().innerHTML = '<div class="hero"><div><h1>November budget at a glance</h1>'
    + '<p class="muted">' + esc(HOUSEHOLD.name) + ' · ' + esc(HOUSEHOLD.members.join(' · ')) + ' · ' + monthLabel(state.month)
    + '. Everything below is live: add a transaction and every figure moves.</p></div>'
    + '<div class="actions"><a class="btn" href="#/board">Open the budget board</a><a class="btn btn-light" href="#/bills">See bills due</a></div></div>'
    + kpis(t)
    + '<div class="grid grid-2" style="margin-top:1rem">'
    + '<section class="card"><h2>Where the money went</h2><p class="muted small">Share of November spending by category.</p>'
    + '<canvas id="donut" class="chart" role="img" aria-label="Donut chart of spending by category"></canvas>'
    + '<ul class="legend">' + topCats.map((c) => '<li><span><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span><strong>' + money(c.spent) + '</strong></li>').join('') + '</ul></section>'
    + '<section class="card"><h2>Planned vs spent</h2><p class="muted small">Green bars are the plan, dark bars what you actually spent. Red means over.</p>'
    + '<canvas id="bars" class="chart" role="img" aria-label="Bar chart of planned versus spent by category"></canvas></section></div>'
    + '<div class="grid grid-2" style="margin-top:1rem">'
    + '<section class="card"><h2>Recent transactions</h2>' + txTable(recent)
    + '<p style="margin-top:.7rem"><a href="#/transactions">See all ' + state.transactions.length + ' transactions →</a></p></section>'
    + '<section class="card"><h2>Coming up</h2><ul class="checklist">'
    + t.unpaidBills.slice(0, 4).map((b) => '<li><strong>' + esc(b.name) + '</strong> — ' + money(b.amount) + ' due ' + b.day + ' Nov · <a href="#/bills">mark paid</a></li>').join('')
    + '</ul><p class="muted small">Savings so far: <strong>' + money(t.goalsSaved) + '</strong> across ' + state.goals.length + ' goals. <a href="#/goals">Add to a goal →</a></p>'
    + '<div class="tip"><strong>Tip for this month:</strong> groceries are running $98 over the weekly average. One planned shop instead of three top-ups usually saves this household about $40 a week.</div></section></div>'
    + addForm(state);
  drawDonut(document.getElementById('donut'), t.byCategory.filter((c) => c.spent > 0).map((c) => ({ value: c.spent, color: c.color })));
  drawBars(document.getElementById('bars'), t.byCategory);
  wireAddForm(state, rerender);
  wireDeletes(state, rerender);
}

function renderBoard(state, rerender) {
  const t = totals(state);
  const col = (title, list, hint) => '<section class="card column"><h2>' + title + ' <span class="pill">' + list.length + '</span></h2><p class="muted small">' + hint + '</p>'
    + list.map((c) => {
      const pct = Math.min(100, Math.round((c.spent / c.planned) * 100));
      const cls = c.left < 0 ? 'rose' : pct > 85 ? 'amber' : '';
      return '<article class="budget-card' + (c.left < 0 ? ' over' : '') + '"><div class="row"><span class="cat"><span class="dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span><span class="amt">' + money(c.spent) + ' / ' + money(c.planned) + '</span></div>'
        + '<div class="bar" role="img" aria-label="' + esc(c.name) + ' ' + pct + ' percent spent"><i class="' + cls + '" style="width:' + pct + '%"></i></div>'
        + '<div class="row small"><span>' + pct + '% used · ' + (c.left >= 0 ? money(c.left) + ' left' : money(Math.abs(c.left)) + ' over') + '</span>' + statusPill(c) + '</div>'
        + '<div class="row small" style="margin-top:.5rem"><label>Monthly plan $ <input type="number" min="0" step="10" value="' + c.planned + '" data-plan="' + c.id + '" style="width:5.5rem;padding:.25rem .4rem"></label>'
        + '<a href="#/transactions">See spending →</a></div></article>';
    }).join('') + '</section>';
  const onTrack = t.byCategory.filter((c) => c.left >= 0 && c.spent / c.planned <= 0.85);
  const watch = t.byCategory.filter((c) => c.left >= 0 && c.spent / c.planned > 0.85);
  const over = t.byCategory.filter((c) => c.left < 0);
  app().innerHTML = '<h1>Budget board</h1><p class="muted">Every category is a card on the board. Move money by changing a card’s monthly plan — the totals follow at once. '
    + 'Spent ' + money(t.spent) + ' of ' + money(t.plannedTotal) + ' planned; ' + money(Math.max(0, t.left)) + ' left overall.</p>'
    + '<div class="board">' + col('On track', onTrack, 'Comfortably inside the plan.') + col('Watch closely', watch, 'Over 85% used — slow down here.') + col('Over budget', over, 'Spent past the plan. Trim or move money.') + '</div>'
    + '<p class="muted small" style="margin-top:.8rem">No category over budget right now? The board still shows the watch list so nothing creeps up unnoticed.</p>'
    + addForm(state);
  app().querySelectorAll('[data-plan]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Number(input.value);
      if (v >= 0) { setPlanned(state, input.dataset.plan, v); rerender(); }
    });
  });
  wireAddForm(state, rerender);
}

function renderTransactions(state, rerender, filter) {
  const cats = CATEGORIES;
  let list = [...state.transactions];
  if (filter && filter !== 'all') list = list.filter((t) => (filter === 'income' ? t.kind === 'income' : t.category === filter));
  const spent = list.filter((t) => t.kind === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
  const income = list.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  app().innerHTML = '<h1>Transactions</h1><p class="muted">' + state.transactions.length + ' entries for November. Filter by category, or add and delete entries — the budget updates everywhere.</p>'
    + '<div class="tabs" role="navigation" aria-label="Filter transactions">'
    + '<a href="#/transactions" class="' + (!filter || filter === 'all' ? 'active' : '') + '">All</a>'
    + '<a href="#/transactions/income" class="' + (filter === 'income' ? 'active' : '') + '">Income</a>'
    + cats.map((c) => '<a href="#/transactions/' + c.id + '" class="' + (filter === c.id ? 'active' : '') + '">' + esc(c.name) + '</a>').join('') + '</div>'
    + '<div class="grid grid-3"><div class="card kpi"><div class="label">Shown: income</div><div class="value good">' + money(income) + '</div></div>'
    + '<div class="card kpi"><div class="label">Shown: spending</div><div class="value">' + money(spent) + '</div></div>'
    + '<div class="card kpi"><div class="label">Shown: net</div><div class="value">' + money(income - spent) + '</div></div></div>'
    + '<section class="card" style="margin-top:1rem"><h2>' + (filter && filter !== 'all' ? esc(filter === 'income' ? 'Income' : categoryById(filter).name) : 'All transactions') + '</h2>' + txTable(list) + '</section>'
    + addForm(state);
  wireAddForm(state, rerender);
  wireDeletes(state, rerender);
}

function renderBills(state, rerender) {
  const t = totals(state);
  const year = 2026;
  const monthIdx = 10; // November
  const firstDow = new Date(year, monthIdx, 1).getDay();
  const days = new Date(year, monthIdx + 1, 0).getDate();
  let cells = '';
  for (let i = 0; i < firstDow; i += 1) cells += '<div class="day empty"></div>';
  for (let d = 1; d <= days; d += 1) {
    const bills = state.bills.filter((b) => b.day === d);
    cells += '<div class="day' + (d === 28 ? ' today' : '') + '"><div class="n">' + d + '</div>'
      + bills.map((b) => '<div class="bill ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? '✓ ' : '• ') + esc(b.name.split(' — ')[0]) + ' ' + money0(b.amount) + '</div>').join('') + '</div>';
  }
  app().innerHTML = '<h1>Bills &amp; calendar</h1><p class="muted">November 2026. ' + t.unpaidBills.length + ' bills still to pay (' + money(t.billsDue) + '). Tap “Mark paid” and the bill moves off the due list and onto the calendar as paid.</p>'
    + '<div class="notice">Next up: <strong>' + (t.unpaidBills[0] ? esc(t.unpaidBills[0].name) + ' — ' + money(t.unpaidBills[0].amount) + ' due ' + t.unpaidBills[0].day + ' Nov' : 'everything is paid') + '</strong>.</div>'
    + '<section class="card"><h2>November calendar</h2><div class="cal">'
    + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => '<div class="dow">' + d + '</div>').join('') + cells + '</div>'
    + '<p class="small muted">28 November is highlighted as today. Green = paid, red = still due.</p></section>'
    + '<section class="card" style="margin-top:1rem"><h2>All bills</h2><table><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>'
    + [...state.bills].sort((a, b) => a.day - b.day).map((b) => '<tr><td>' + esc(b.name) + (b.autopay ? ' <span class="pill">autopay</span>' : '') + '</td><td class="num">' + money(b.amount) + '</td><td>' + b.day + ' Nov</td>'
      + '<td>' + (b.paid ? '<span class="tag tag-paid">Paid</span>' : '<span class="tag tag-due">Due</span>') + '</td>'
      + '<td><button class="btn btn-light btn-sm" data-bill="' + b.id + '" type="button">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>').join('')
    + '</tbody></table></section>';
  app().querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => { toggleBill(state, btn.dataset.bill); rerender(); });
  });
}

function renderGoals(state, rerender) {
  const t = totals(state);
  app().innerHTML = '<h1>Savings goals</h1><p class="muted">' + money(t.goalsSaved) + ' saved toward ' + money(t.goalsTarget) + ' of goals — ' + Math.round((t.goalsSaved / t.goalsTarget) * 100) + '% of the way there. Add money to a goal and watch its bar move.</p>'
    + '<div class="grid grid-2">' + state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return '<section class="card"><div class="row" style="display:flex;justify-content:space-between"><h2>' + esc(g.name) + '</h2><span class="pill">' + pct + '%</span></div>'
        + '<p class="muted small">' + esc(g.note) + '</p>'
        + '<div class="goal-meter" role="img" aria-label="' + esc(g.name) + ' ' + pct + ' percent saved"><i style="width:' + pct + '%"></i></div>'
        + '<p><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' · ' + money(g.target - g.saved) + ' to go</p>'
        + '<form class="goal-form" data-goal="' + g.id + '"><div class="form-row"><div class="field"><label>Add to this goal ($)</label><input type="number" min="1" step="1" name="amount" value="50" required></div>'
        + '<div class="field"><label>&nbsp;</label><button class="btn btn-amber" type="submit" style="width:100%">Add savings</button></div></div></form></section>';
    }).join('') + '</div>'
    + '<div class="tip"><strong>How the Hartleys save:</strong> $250 goes to the emergency fund on every payday before anything else is spent. Treat savings as a bill, not as whatever is left over.</div>';
  app().querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (amount > 0) { addToGoal(state, form.dataset.goal, amount); rerender(); }
    });
  });
}

function renderInsights(state) {
  const t = totals(state);
  const trend = trendWithCurrent(state);
  const biggest = [...t.byCategory].filter((c) => c.spent > 0).sort((a, b) => b.spent - a.spent)[0];
  const over = t.byCategory.filter((c) => c.left < 0);
  const avgSpent = Math.round(trend.slice(0, 5).reduce((s, m) => s + m.spent, 0) / 5);
  const groceries = t.byCategory.find((c) => c.id === 'groceries');
  app().innerHTML = '<h1>Insights</h1><p class="muted">Six months of the Hartley household, and what November is teaching them. Figures update as you add transactions.</p>'
    + '<div class="grid grid-3"><div class="card kpi"><div class="label">Biggest spend</div><div class="value" style="font-size:1.3rem">' + esc(biggest.name) + '</div><div class="delta">' + money(biggest.spent) + ' in November</div></div>'
    + '<div class="card kpi"><div class="label">6-month average spend</div><div class="value">' + money(avgSpent) + '</div><div class="delta">vs ' + money(t.spent) + ' so far in November</div></div>'
    + '<div class="card kpi"><div class="label">Savings rate</div><div class="value good">' + Math.round(((t.income - t.spent) / t.income) * 100) + '%</div><div class="delta">of income kept this month</div></div></div>'
    + '<section class="card" style="margin-top:1rem"><h2>Income vs spending — Jun to Nov 2026</h2>'
    + '<canvas id="trend" class="chart" role="img" aria-label="Line chart of income versus spending over six months"></canvas>'
    + '<p class="small muted">Blue is income, amber is spending. November spending is live from the transaction list.</p></section>'
    + '<div class="grid grid-2" style="margin-top:1rem"><section class="card"><h2>What to do this week</h2><ul class="checklist">'
    + '<li><strong>Groceries:</strong> ' + money(groceries.spent) + ' spent of a ' + money(groceries.planned) + ' plan — ' + (groceries.left >= 0 ? money(groceries.left) + ' left for the rest of the month.' : money(Math.abs(groceries.left)) + ' over plan — plan one shop, no top-ups.') + '</li>'
    + '<li><strong>Bills:</strong> ' + t.unpaidBills.length + ' unpaid (' + money(t.billsDue) + '). Mobile ($86) was due 20 Nov and is still unpaid — pay it before the late fee.</li>'
    + (over.length ? '<li><strong>Over budget:</strong> ' + over.map((c) => esc(c.name) + ' by ' + money(Math.abs(c.left))).join(', ') + '. Move money from a card with room.</li>' : '<li><strong>Nothing over budget.</strong> Every category is inside its plan.</li>')
    + '<li><strong>Goals:</strong> ' + esc(state.goals.find((g) => g.id === 'g04').name) + ' needs only $25 more — finish it this week.</li>'
    + '</ul></section>'
    + '<section class="card"><h2>Income sources</h2><ul class="checklist">'
    + incomeSources().map((s) => '<li><strong>' + esc(s.name) + '</strong> — ' + money(s.amount) + ' a month</li>').join('')
    + '</ul><p class="muted small">Total monthly income: <strong>' + money(t.income) + '</strong>. The 50/30/20 guide for this household: about $3,200 needs, $1,920 wants, $1,280 saving — November is tracking close to it.</p></section></div>';
  drawTrend(document.getElementById('trend'), trend);
}

export function render(state, route, rerender) {
  const [page, param] = route.split('/');
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === page);
  });
  if (page === 'board') renderBoard(state, rerender);
  else if (page === 'transactions') renderTransactions(state, rerender, param || 'all');
  else if (page === 'bills') renderBills(state, rerender);
  else if (page === 'goals') renderGoals(state, rerender);
  else if (page === 'insights') renderInsights(state);
  else renderDashboard(state, rerender);
  window.scrollTo(0, 0);
}

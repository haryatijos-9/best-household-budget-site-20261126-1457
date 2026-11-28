// BudgetBoard entry point: loads the saved state, renders the hash route,
// and re-renders whenever the route changes or a view asks for it.
import { loadState, resetState, saveState } from './store.js';
import { render } from './views.js';
import { monthLabel } from './data.js';

const state = loadState();
const monthSelect = document.getElementById('monthSelect');

const MONTHS = ['2026-09', '2026-10', '2026-11'];
monthSelect.innerHTML = MONTHS.map((m) => '<option value="' + m + '"' + (m === state.month ? ' selected' : '') + '>' + monthLabel(m) + '</option>').join('');
monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  saveState(state);
  rerender();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  if (window.confirm('Reset BudgetBoard to the original demo figures? Your added transactions will be removed.')) {
    const fresh = resetState();
    state.transactions = fresh.transactions;
    state.bills = fresh.bills;
    state.goals = fresh.goals;
    state.planned = fresh.planned;
    state.month = fresh.month;
    monthSelect.value = fresh.month;
    rerender();
  }
});

function currentRoute() {
  return (window.location.hash || '#/').replace(/^#\/?/, '');
}

function rerender() {
  const route = currentRoute();
  const titles = {
    '': 'BudgetBoard — Household Budget Dashboard',
    board: 'Budget Board — BudgetBoard',
    transactions: 'Transactions — BudgetBoard',
    bills: 'Bills & Calendar — BudgetBoard',
    goals: 'Savings Goals — BudgetBoard',
    insights: 'Insights — BudgetBoard',
  };
  document.title = titles[route.split('/')[0]] || titles[''];
  render(state, route, rerender);
}

window.addEventListener('hashchange', rerender);
rerender();

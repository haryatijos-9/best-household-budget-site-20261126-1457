// BudgetBoard store: loads the seed data, keeps every change in localStorage,
// and computes the month's totals. No network, no cookies, no accounts.
import { CATEGORIES, HOUSEHOLD, INCOME_SOURCES, SEED_BILLS, SEED_GOALS, SEED_TRANSACTIONS, TREND_MONTHS } from './data.js';

const KEY = 'budgetboard-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function defaultState() {
  return {
    month: HOUSEHOLD.month,
    transactions: clone(SEED_TRANSACTIONS),
    bills: clone(SEED_BILLS),
    goals: clone(SEED_GOALS),
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the page still works for this visit.
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return defaultState();
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Uncategorised', color: '#5c6f61' };
}

export function totals(state) {
  const income = state.transactions.filter((t) => t.kind === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = state.transactions.filter((t) => t.kind === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
  const plannedTotal = CATEGORIES.reduce((s, c) => s + (state.planned[c.id] ?? c.planned), 0);
  const byCategory = CATEGORIES.map((c) => {
    const spentCat = state.transactions
      .filter((t) => t.kind === 'expense' && t.category === c.id)
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    const planned = state.planned[c.id] ?? c.planned;
    return { ...c, planned, spent: spentCat, left: planned - spentCat };
  });
  const unpaidBills = state.bills.filter((b) => !b.paid);
  const billsDue = unpaidBills.reduce((s, b) => s + b.amount, 0);
  const goalsSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return { income, spent, left: income - spent, plannedTotal, byCategory, unpaidBills, billsDue, goalsSaved, goalsTarget };
}

export function trendWithCurrent(state) {
  const months = clone(TREND_MONTHS);
  months[months.length - 1].spent = totals(state).spent;
  return months;
}

export function incomeSources() {
  return INCOME_SOURCES;
}

export function addTransaction(state, entry) {
  const tx = {
    id: 't' + Date.now().toString(36),
    date: entry.date,
    description: entry.description.trim(),
    category: entry.category,
    amount: entry.kind === 'income' ? Math.abs(entry.amount) : -Math.abs(entry.amount),
    kind: entry.kind,
  };
  state.transactions.push(tx);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
  saveState(state);
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function toggleBill(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) bill.paid = !bill.paid;
  saveState(state);
  return bill;
}

export function addToGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
  saveState(state);
  return goal;
}

export function setPlanned(state, id, amount) {
  state.planned[id] = amount;
  saveState(state);
}

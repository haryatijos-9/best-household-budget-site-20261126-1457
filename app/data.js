// BudgetBoard seed data: the Hartley household's November 2026 budget.
// All figures are plain demo data stored in the browser; nothing leaves the device.
export const HOUSEHOLD = {
  name: 'Hartley Household',
  members: ['Maya & Dan Hartley', 'Kids: June (9), Theo (6)'],
  month: '2026-11',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing',   name: 'Housing',     color: '#14532d', planned: 1850 },
  { id: 'groceries', name: 'Groceries',   color: '#1b6b3a', planned: 720 },
  { id: 'transport', name: 'Transport',   color: '#0369a1', planned: 410 },
  { id: 'utilities', name: 'Utilities',   color: '#0e7490', planned: 310 },
  { id: 'dining',    name: 'Dining Out',  color: '#d97706', planned: 240 },
  { id: 'kids',      name: 'Kids & School', color: '#7c3aed', planned: 280 },
  { id: 'health',    name: 'Health',      color: '#be185d', planned: 190 },
  { id: 'fun',       name: 'Fun & Leisure', color: '#b45309', planned: 180 },
  { id: 'other',     name: 'Everything Else', color: '#5c6f61', planned: 150 },
];

export const INCOME_SOURCES = [
  { id: 'salary-maya', name: "Maya's salary", amount: 3850 },
  { id: 'salary-dan',  name: "Dan's salary",  amount: 2400 },
  { id: 'side',        name: 'Weekend market stall', amount: 150 },
];

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: "Maya's salary", category: 'income', amount: 3850, kind: 'income' },
  { id: 't02', date: '2026-11-01', description: 'Rent — Maple Court Apt 4B', category: 'housing', amount: -1450, kind: 'expense' },
  { id: 't03', date: '2026-11-02', description: 'GreenMart weekly shop', category: 'groceries', amount: -148.20, kind: 'expense' },
  { id: 't04', date: '2026-11-03', description: 'Bus passes — November', category: 'transport', amount: -96, kind: 'expense' },
  { id: 't05', date: '2026-11-04', description: 'Electricity — City Power', category: 'utilities', amount: -132.40, kind: 'expense' },
  { id: 't06', date: '2026-11-05', description: "Dan's salary", category: 'income', amount: 2400, kind: 'income' },
  { id: 't07', date: '2026-11-06', description: 'GreenMart weekly shop', category: 'groceries', amount: -162.75, kind: 'expense' },
  { id: 't08', date: '2026-11-07', description: 'Pizza night — Luigis', category: 'dining', amount: -48.50, kind: 'expense' },
  { id: 't09', date: '2026-11-08', description: 'June school trip deposit', category: 'kids', amount: -85, kind: 'expense' },
  { id: 't10', date: '2026-11-09', description: 'Fuel — Route 9 station', category: 'transport', amount: -52.30, kind: 'expense' },
  { id: 't11', date: '2026-11-10', description: 'Water bill — City Water', category: 'utilities', amount: -64.10, kind: 'expense' },
  { id: 't12', date: '2026-11-11', description: 'Pharmacy — Theo inhaler', category: 'health', amount: -38.90, kind: 'expense' },
  { id: 't13', date: '2026-11-12', description: 'GreenMart weekly shop', category: 'groceries', amount: -171.40, kind: 'expense' },
  { id: 't14', date: '2026-11-13', description: 'Cinema — family Saturday', category: 'fun', amount: -54, kind: 'expense' },
  { id: 't15', date: '2026-11-14', description: 'Weekend market stall', category: 'income', amount: 150, kind: 'income' },
  { id: 't16', date: '2026-11-15', description: 'Internet — NorthLink', category: 'utilities', amount: -59, kind: 'expense' },
  { id: 't17', date: '2026-11-16', description: 'Home insurance (monthly)', category: 'housing', amount: -118, kind: 'expense' },
  { id: 't18', date: '2026-11-18', description: 'GreenMart weekly shop', category: 'groceries', amount: -139.55, kind: 'expense' },
  { id: 't19', date: '2026-11-19', description: 'Theo new shoes', category: 'kids', amount: -62.99, kind: 'expense' },
  { id: 't20', date: '2026-11-20', description: 'Takeaway — Noodle House', category: 'dining', amount: -36.80, kind: 'expense' },
  { id: 't21', date: '2026-11-21', description: 'Dentist check — Maya', category: 'health', amount: -75, kind: 'expense' },
  { id: 't22', date: '2026-11-23', description: 'Fuel — Route 9 station', category: 'transport', amount: -48.60, kind: 'expense' },
  { id: 't23', date: '2026-11-24', description: 'GreenMart weekly shop', category: 'groceries', amount: -128.90, kind: 'expense' },
  { id: 't24', date: '2026-11-25', description: 'Library fines & books', category: 'fun', amount: -22.40, kind: 'expense' },
  { id: 't25', date: '2026-11-26', description: 'Birthday gift — Grandma', category: 'other', amount: -45, kind: 'expense' },
  { id: 't26', date: '2026-11-27', description: 'Lunch out — work friends', category: 'dining', amount: -28.75, kind: 'expense' },
];

export const SEED_BILLS = [
  { id: 'b01', name: 'Rent — Maple Court Apt 4B', amount: 1450, day: 1, category: 'housing', paid: true, autopay: true },
  { id: 'b02', name: 'Electricity — City Power', amount: 132.40, day: 5, category: 'utilities', paid: true, autopay: false },
  { id: 'b03', name: 'Water — City Water', amount: 64.10, day: 10, category: 'utilities', paid: true, autopay: false },
  { id: 'b04', name: 'Internet — NorthLink', amount: 59, day: 15, category: 'utilities', paid: true, autopay: true },
  { id: 'b05', name: 'Home insurance', amount: 118, day: 16, category: 'housing', paid: true, autopay: true },
  { id: 'b06', name: 'Mobile — Maya & Dan', amount: 86, day: 20, category: 'utilities', paid: false, autopay: false },
  { id: 'b07', name: 'Car insurance', amount: 94, day: 24, category: 'transport', paid: false, autopay: true },
  { id: 'b08', name: 'Streaming bundle', amount: 24.99, day: 28, category: 'fun', paid: false, autopay: true },
  { id: 'b09', name: 'Gym — Dan', amount: 32, day: 28, category: 'health', paid: false, autopay: false },
];

export const SEED_GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 6000, saved: 4350, note: '$250 a month, automatic on payday.' },
  { id: 'g02', name: 'Summer holiday — Lakeside cabin', target: 2400, saved: 1280, note: 'Book by 15 March to keep the early rate.' },
  { id: 'g03', name: 'New family car deposit', target: 5000, saved: 1640, note: 'Trade-in valued at $2,100 in October.' },
  { id: 'g04', name: "June's bike", target: 320, saved: 295, note: 'Almost there — $25 to go.' },
];

export const TREND_MONTHS = [
  { month: 'Jun 26', income: 6250, spent: 3980 },
  { month: 'Jul 26', income: 6400, spent: 4210 },
  { month: 'Aug 26', income: 6300, spent: 4470 },
  { month: 'Sep 26', income: 6400, spent: 4090 },
  { month: 'Oct 26', income: 6400, spent: 4320 },
  { month: 'Nov 26', income: 6400, spent: 0 }, // November spend is computed live from transactions
];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

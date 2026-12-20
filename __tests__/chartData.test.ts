import {expenseTrend} from '../src/features/reports/chartData';
import {Expense} from '../src/types';

const expense = (date: string, amount: number) => ({expenseDate: date, amountInMinorUnits: amount} as Expense);

test('date chart includes both endpoints and zero-spend dates', () => {
  const points = expenseTrend([expense('2026-12-01', 1200), expense('2026-12-03', 800)], '2026-12-01', '2026-12-03');
  expect(points.map(point => point.amount)).toEqual([1200, 0, 800]);
});

test('long ranges are grouped into readable buckets without losing expenses', () => {
  const points = expenseTrend([expense('2026-01-01', 100), expense('2026-12-31', 300)], '2026-01-01', '2026-12-31');
  expect(points.length).toBeLessThanOrEqual(12);
  expect(points.reduce((total, point) => total + point.amount, 0)).toBe(400);
});

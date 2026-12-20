import {Expense} from '../../types';
import {displayDate, shiftDays} from '../../utils/finance';

export type TrendPoint = {label: string; detail: string; amount: number};

function dayNumber(value: string): number {
  const [year, month, day] = value.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86400000;
}

export function expenseTrend(expenses: Expense[], from: string, to: string): TrendPoint[] {
  const dayCount = dayNumber(to) - dayNumber(from) + 1;
  if (!Number.isInteger(dayCount) || dayCount < 1) return [];

  const bucketSize = Math.max(1, Math.ceil(dayCount / 12));
  const points: TrendPoint[] = [];
  for (let index = 0; index < dayCount; index += bucketSize) {
    const start = shiftDays(from, index);
    const end = shiftDays(from, Math.min(dayCount - 1, index + bucketSize - 1));
    const amount = expenses.reduce(
      (total, expense) => total + (expense.expenseDate >= start && expense.expenseDate <= end ? expense.amountInMinorUnits : 0),
      0,
    );
    points.push({
      label: start.slice(5).replace('-', '/'),
      detail: start === end ? displayDate(start) : `${displayDate(start)} – ${displayDate(end)}`,
      amount,
    });
  }
  return points;
}

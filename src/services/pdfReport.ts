import {Expense, Profile} from '../types';
import {money, sum} from '../utils/finance';

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatDate(value: string, format: string): string {
  const [year, month, day] = value.split('-');
  return format === 'YYYY-MM-DD' ? value
    : format === 'MM/DD/YYYY' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
}

export function buildExpenseReportHtml(expenses: Expense[], profile: Profile, from?: string, to?: string): string {
  const total = sum(expenses);
  const period = from && to ? `${formatDate(from, profile.dateFormat)} – ${formatDate(to, profile.dateFormat)}` : 'All recorded expenses';
  const categories = new Map<string, number>();
  for (const expense of expenses) {
    categories.set(expense.categoryName, (categories.get(expense.categoryName) || 0) + expense.amountInMinorUnits);
  }
  const rankedCategories = [...categories.entries()].sort((a, b) => b[1] - a[1]);
  const categoryRows = rankedCategories.length ? rankedCategories.map(([name, amount]) => {
    const percent = total ? Math.round(amount * 100 / total) : 0;
    return `<div class="category-row"><div class="category-top"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(money(amount, profile.currency))} · ${percent}%</span></div><div class="track"><div class="fill" style="width:${percent}%"></div></div></div>`;
  }).join('') : '<p class="empty">No category spending in this period.</p>';
  const expenseRows = expenses.length ? expenses.map(expense => {
    const note = expense.notes ? `<div class="note">${escapeHtml(expense.notes).replace(/\n/g, '<br/>')}</div>` : '';
    return `<tr><td>${escapeHtml(formatDate(expense.expenseDate, profile.dateFormat))}</td><td><strong>${escapeHtml(expense.name)}</strong>${note}</td><td>${escapeHtml(expense.categoryName)}</td><td>${escapeHtml(expense.paymentMethod)}</td><td class="amount">${escapeHtml(money(expense.amountInMinorUnits, profile.currency))}</td></tr>`;
  }).join('') : '<tr><td colspan="5" class="empty">No expenses in this period.</td></tr>';

  return `<!doctype html>
<html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #18322e; background: #fff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; font-size: 12px; }
  header { padding: 30px 34px 27px; background: #126f60; color: #fff; }
  .brand { font-size: 11px; font-weight: 800; letter-spacing: 2px; color: #c7eee1; }
  h1 { margin: 13px 0 4px; font-size: 27px; line-height: 1.15; }
  .header-meta { color: #d6f1e7; font-size: 12px; }
  main { padding: 27px 34px 34px; }
  .summary { display: table; width: 100%; border: 1px solid #e4efea; border-radius: 12px; margin-bottom: 25px; }
  .summary-cell { display: table-cell; width: 33.33%; padding: 15px; vertical-align: top; }
  .summary-cell + .summary-cell { border-left: 1px solid #e4efea; }
  .summary-label { color: #718c83; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; }
  .summary-value { display: block; margin-top: 5px; font-size: 17px; font-weight: 800; }
  h2 { font-size: 16px; margin: 24px 0 12px; }
  .category-row { margin: 0 0 12px; break-inside: avoid; }
  .category-top { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 11px; }
  .track { height: 6px; background: #e9f5ee; border-radius: 5px; }
  .fill { height: 6px; background: #16836e; border-radius: 5px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10px; }
  thead { display: table-header-group; }
  th { text-align: left; color: #607d73; background: #edf6f1; padding: 9px 7px; border-bottom: 1px solid #dcebe3; }
  td { padding: 9px 7px; vertical-align: top; border-bottom: 1px solid #e8efeb; overflow-wrap: anywhere; }
  tr { break-inside: avoid; }
  th:nth-child(1), td:nth-child(1) { width: 17%; }
  th:nth-child(2), td:nth-child(2) { width: 29%; }
  th:nth-child(3), td:nth-child(3) { width: 20%; }
  th:nth-child(4), td:nth-child(4) { width: 14%; }
  th:nth-child(5), td:nth-child(5) { width: 20%; text-align: right; }
  .amount { font-weight: 800; white-space: nowrap; }
  .note { color: #718c83; margin-top: 4px; font-weight: 400; }
  .empty { color: #718c83; text-align: center; padding: 16px; }
  footer { color: #718c83; margin-top: 28px; padding-top: 12px; border-top: 1px solid #e8efeb; font-size: 10px; }
</style></head><body>
<header><div class="brand">MY BUDGET</div><h1>Expense report</h1><div class="header-meta">${escapeHtml(period)} · Prepared for ${escapeHtml(profile.name)}</div></header>
<main>
  <div class="summary"><div class="summary-cell"><span class="summary-label">Total spent</span><span class="summary-value">${escapeHtml(money(total, profile.currency))}</span></div><div class="summary-cell"><span class="summary-label">Transactions</span><span class="summary-value">${expenses.length}</span></div><div class="summary-cell"><span class="summary-label">Categories</span><span class="summary-value">${rankedCategories.length}</span></div></div>
  <h2>Spending by category</h2>${categoryRows}
  <h2>Expense details</h2><table><thead><tr><th>Date</th><th>Expense</th><th>Category</th><th>Payment</th><th>Amount</th></tr></thead><tbody>${expenseRows}</tbody></table>
  <footer>Generated on ${escapeHtml(new Date().toLocaleString('en-IN'))} · My Budget</footer>
</main></body></html>`;
}

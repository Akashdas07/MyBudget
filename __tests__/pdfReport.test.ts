import {buildExpenseReportHtml} from '../src/services/pdfReport';
import {Expense, Profile} from '../src/types';

const profile = {name: 'Akash & Co', currency: 'INR', dateFormat: 'DD/MM/YYYY'} as Profile;
const expense = {
  name: 'Lunch <special>', amountInMinorUnits: 12550, categoryName: 'Food & drinks',
  expenseDate: '2026-12-19', paymentMethod: 'UPI', notes: 'Line 1\nLine <2>',
} as Expense;

test('PDF report includes accurate totals and escapes user text', () => {
  const html = buildExpenseReportHtml([expense], profile, '2026-12-01', '2026-12-19');
  expect(html).toContain('₹125.50');
  expect(html).toContain('01/12/2026 – 19/12/2026');
  expect(html).toContain('Lunch &lt;special&gt;');
  expect(html).toContain('Food &amp; drinks');
  expect(html).toContain('Akash &amp; Co');
  expect(html).toContain('Line 1<br/>Line &lt;2&gt;');
  expect(html).not.toContain('Lunch <special>');
});

test('PDF report shows a useful empty state', () => {
  const html = buildExpenseReportHtml([], profile);
  expect(html).toContain('All recorded expenses');
  expect(html).toContain('₹0.00');
  expect(html).toContain('No expenses in this period.');
});

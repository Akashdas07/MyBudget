import {generatePDF} from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import {getExpenses, getProfile} from '../database/database';
import {buildExpenseReportHtml} from './pdfReport';

export async function shareExpensePdf(from?: string, to?: string): Promise<void> {
  if (from && to && from > to) throw new Error('From date must be on or before To date.');
  const [allExpenses, profile] = await Promise.all([getExpenses(), getProfile()]);
  const expenses = from && to
    ? allExpenses.filter(expense => expense.expenseDate >= from && expense.expenseDate <= to)
    : allExpenses;
  const html = buildExpenseReportHtml(expenses, profile, from, to);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13);
  const fileName = from && to ? `my-budget-${from}-to-${to}-${stamp}` : `my-budget-all-expenses-${stamp}`;
  const result = await generatePDF({html, fileName, width: 595, height: 842, padding: 0, bgColor: '#FFFFFF'});
  if (!result.filePath) throw new Error('The PDF file could not be created.');
  const url = result.filePath.startsWith('file://') ? result.filePath : `file://${result.filePath}`;
  await Share.open({url, type: 'application/pdf', title: 'My Budget expense report', filename: `${fileName}.pdf`, failOnCancel: false});
}

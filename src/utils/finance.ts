import {Expense} from '../types';
export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const parseDate = (date: string) => { const [y,m,d] = date.split('-').map(Number); return new Date(y,m - 1,d); };
export const shiftDays = (date: string, days: number) => { const d = parseDate(date); d.setDate(d.getDate() + days); return localDate(d); };
export const startOfWeek = (date: string) => { const d = parseDate(date); return shiftDays(date, -((d.getDay() + 6) % 7)); };
export const endOfWeek = (date: string) => shiftDays(startOfWeek(date), 6);
export const monthBounds = (date: string): [string,string] => { const d = parseDate(date); return [localDate(new Date(d.getFullYear(),d.getMonth(),1)),localDate(new Date(d.getFullYear(),d.getMonth()+1,0))]; };
let preferredCurrency = 'INR';
let preferredDateFormat = 'DD/MM/YYYY';
export function configureLocale(currency: string, dateFormat: string) {preferredCurrency=currency;preferredDateFormat=dateFormat;}
export const displayDate = (date: string) => preferredDateFormat === 'YYYY-MM-DD' ? date : preferredDateFormat === 'MM/DD/YYYY' ? date.split('-').slice(1).concat(date.slice(0,4)).join('/') : date.split('-').reverse().join('/');
export const money = (minor: number, currency = preferredCurrency) => `${currency === 'INR' ? '₹' : currency + ' '}${(minor / 100).toLocaleString('en-IN', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
export const parseMoney = (input: string) => { if (!/^\d+(\.\d{1,2})?$/.test(input.trim())) return null; const [whole, frac = ''] = input.trim().split('.'); const result = Number(whole) * 100 + Number(frac.padEnd(2,'0')); return Number.isSafeInteger(result) && result > 0 ? result : null; };
export const sum = (expenses: Expense[]) => expenses.reduce((n,e) => n + e.amountInMinorUnits, 0);
export const between = (expenses: Expense[], from: string, to: string) => expenses.filter(e => e.expenseDate >= from && e.expenseDate <= to);
export const utilization = (spent: number, budget?: number) => budget && budget > 0 ? Math.round(spent * 100 / budget) : null;
export const progressColor = (percent: number) => percent >= 100 ? '#D45151' : percent >= 70 ? '#E59639' : '#16836E';

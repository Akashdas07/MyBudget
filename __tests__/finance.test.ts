import {between, monthBounds, parseMoney, shiftDays, startOfWeek, sum, utilization} from '../src/utils/finance';
import {calculate} from '../src/features/calculator/calculate';
import {Expense} from '../src/types';

const expense=(date:string,amount:number)=>({expenseDate:date,amountInMinorUnits:amount} as Expense);
test('parses rupees to integer paise without floating point drift',()=>{expect(parseMoney('12.05')).toBe(1205);expect(parseMoney('0')).toBeNull();expect(parseMoney('-5')).toBeNull();expect(parseMoney('1.234')).toBeNull();});
test('includes both dates and sums matching expense totals',()=>{const rows=[expense('2026-12-01',100),expense('2026-12-03',250),expense('2026-12-04',500)];expect(sum(between(rows,'2026-12-01','2026-12-03'))).toBe(350);});
test('handles calendar boundaries and utilization',()=>{expect(shiftDays('2026-12-31',1)).toBe('2027-01-01');expect(startOfWeek('2026-12-18')).toBe('2026-12-14');expect(monthBounds('2026-02-10')).toEqual(['2026-02-01','2026-02-28']);expect(utilization(350,1000)).toBe(35);});
test('calculator applies operator precedence, percent and zero-division validation',()=>{expect(calculate('2+3×4')).toBe(14);expect(calculate('50%')).toBe(.5);expect(()=>calculate('1÷0')).toThrow();});

import React, {useMemo, useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {CalendarDays, CalendarRange, ChartPie, X} from 'lucide-react-native';
import {CategoryDropdown} from '../components/CategoryDropdown';
import {Card, CategoryBreakdown, ExpenseList, Heading, Page} from '../components/UI';
import {CategoryRanking, PeriodPicker, ReportPeriodHeader, ReportSummary, ReportTrend} from '../components/ReportViews';
import {expenseTrend, TrendPoint} from '../features/reports/chartData';
import {useAppNav} from '../navigation/Navigation';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {Category} from '../types';
import {between, displayDate, endOfWeek, localDate, money, monthBounds, parseDate, shiftDays, startOfWeek, sum} from '../utils/finance';

function dayCount(from: string, to: string): number {
  const start = parseDate(from);
  const end = parseDate(to);
  const days = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  return Math.max(1, days);
}

function elapsedDays(from: string, to: string): number {
  const today = localDate();
  return dayCount(from, today >= from && today < to ? today : to);
}

function ReportCategoryFilter({categories, value, onChange}: {
  categories: Category[];
  value: number; onChange: (id: number) => void;
}) {
  return <CategoryDropdown categories={categories} value={value} onChange={onChange}
    includeAll showArchived label="Filter by category"/>;
}

export function WeeklyScreen() {
  const {expenses, budgets, categories} = useBudgetStore();
  const nav = useAppNav();
  const palette = usePalette();
  const [anchor, setAnchor] = useState(localDate);
  const [categoryId, setCategoryId] = useState(0);
  const from = startOfWeek(anchor);
  const to = endOfWeek(anchor);
  const allRows = useMemo(() => between(expenses, from, to), [expenses, from, to]);
  const rows = useMemo(() => categoryId ? allRows.filter(expense => expense.categoryId === categoryId) : allRows, [allRows, categoryId]);
  const budget = budgets.find(item => item.budgetType === 'weekly')?.amountInMinorUnits;
  const selectedCategory = categories.find(item => item.id === categoryId);
  const chart: TrendPoint[] = Array.from({length: 7}, (_, index) => {
    const date = shiftDays(from, index);
    return {label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index], detail: displayDate(date), amount: sum(between(rows, date, date))};
  });

  return <Page>
    <ReportPeriodHeader label={from === startOfWeek(localDate()) ? 'This week' : `Week of ${parseDate(from).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}`}
      detail={`${displayDate(from)} – ${displayDate(to)}`}
      onPrevious={() => setAnchor(shiftDays(anchor, -7))} onNext={() => setAnchor(shiftDays(anchor, 7))}
      onCurrent={() => setAnchor(localDate())} currentLabel="Jump to this week"/>
    <ReportCategoryFilter categories={categories} value={categoryId} onChange={setCategoryId}/>
    <ReportSummary eyebrow="WEEKLY SPENDING" icon={CalendarDays} total={sum(rows)} from={from} to={to}
      categoryLabel={selectedCategory?.name || 'All categories'} transactionCount={rows.length} days={elapsedDays(from, to)}
      budget={budget} budgetSpent={sum(allRows)} budgetLabel={categoryId ? 'Weekly budget · all categories' : 'Weekly budget'}
      onSetBudget={() => nav.open('Budget Settings')}/>
    <ReportTrend data={chart} title="Daily spending"/>
    <Heading>Where it went</Heading>
    <Card><CategoryBreakdown expenses={allRows} categories={categories} onSelect={setCategoryId}/></Card>
    <Heading right={<Text style={{color: palette.muted, fontSize: 12}}>{rows.length} transactions</Text>}>Expenses</Heading>
    <ExpenseList expenses={rows} allowDelete/>
  </Page>;
}

export function MonthlyScreen() {
  const {expenses, budgets, categories} = useBudgetStore();
  const nav = useAppNav();
  const palette = usePalette();
  const [anchor, setAnchor] = useState(localDate);
  const [categoryId, setCategoryId] = useState(0);
  const [from, to] = monthBounds(anchor);
  const allRows = useMemo(() => between(expenses, from, to), [expenses, from, to]);
  const rows = useMemo(() => categoryId ? allRows.filter(expense => expense.categoryId === categoryId) : allRows, [allRows, categoryId]);
  const trend = useMemo(() => expenseTrend(rows, from, to), [rows, from, to]);
  const budget = budgets.find(item => item.budgetType === 'monthly')?.amountInMinorUnits;
  const selectedCategory = categories.find(item => item.id === categoryId);

  function moveMonth(amount: number) {
    const date = parseDate(anchor);
    date.setMonth(date.getMonth() + amount, 1);
    setAnchor(localDate(date));
  }

  return <Page>
    <ReportPeriodHeader label={parseDate(anchor).toLocaleDateString('en-IN', {month: 'long', year: 'numeric'})}
      detail={`${displayDate(from)} – ${displayDate(to)}`}
      onPrevious={() => moveMonth(-1)} onNext={() => moveMonth(1)}
      onCurrent={() => setAnchor(localDate())} currentLabel="Jump to this month"/>
    <ReportCategoryFilter categories={categories} value={categoryId} onChange={setCategoryId}/>
    <ReportSummary eyebrow="MONTHLY SPENDING" icon={CalendarRange} total={sum(rows)} from={from} to={to}
      categoryLabel={selectedCategory?.name || 'All categories'} transactionCount={rows.length} days={elapsedDays(from, to)}
      budget={budget} budgetSpent={sum(allRows)} budgetLabel={categoryId ? 'Monthly budget · all categories' : 'Monthly budget'}
      onSetBudget={() => nav.open('Budget Settings')}/>
    <ReportTrend data={trend}/>
    <Heading>Where it went</Heading>
    <Card><CategoryBreakdown expenses={allRows} categories={categories} onSelect={setCategoryId}/></Card>
    <Heading right={<Text style={{color: palette.muted, fontSize: 12}}>{rows.length} transactions</Text>}>Expenses</Heading>
    <ExpenseList expenses={rows} allowDelete/>
  </Page>;
}

type Period = 'Today' | 'Last 7 days' | 'This week' | 'Last week' | 'This month' | 'Last month' | 'All time';
const periodOptions: {label: string; value: Period}[] = [
  {label: 'Today', value: 'Today'},
  {label: 'Last 7 days', value: 'Last 7 days'},
  {label: 'This week', value: 'This week'},
  {label: 'Last week', value: 'Last week'},
  {label: 'This month', value: 'This month'},
  {label: 'Last month', value: 'Last month'},
  {label: 'All time', value: 'All time'},
];

function periodBounds(period: Period, dates: string[]): [string, string] {
  const today = localDate();
  const [monthStart] = monthBounds(today);
  switch (period) {
    case 'Today': return [today, today];
    case 'Last 7 days': return [shiftDays(today, -6), today];
    case 'This week': return [startOfWeek(today), today];
    case 'Last week': {
      const previous = shiftDays(today, -7);
      return [startOfWeek(previous), endOfWeek(previous)];
    }
    case 'This month': return [monthStart, today];
    case 'Last month': return monthBounds(shiftDays(monthStart, -1));
    case 'All time': return dates.length
      ? [dates.reduce((earliest, date) => date < earliest ? date : earliest), dates.reduce((latest, date) => date > latest ? date : latest)]
      : [today, today];
  }
}

export function CategoryReportScreen() {
  const {expenses, categories} = useBudgetStore();
  const nav = useAppNav();
  const palette = usePalette();
  const [period, setPeriod] = useState<Period>('This month');
  const [categoryId, setCategoryId] = useState(0);
  const [view, setView] = useState<'Breakdown' | 'Ranking'>('Breakdown');
  const [from, to] = periodBounds(period, expenses.map(expense => expense.expenseDate));
  const allRows = useMemo(() => between(expenses, from, to), [expenses, from, to]);
  const rows = useMemo(() => categoryId ? allRows.filter(expense => expense.categoryId === categoryId) : allRows, [allRows, categoryId]);
  const selectedCategory = categories.find(item => item.id === categoryId);

  return <Page>
    <Text style={{color: palette.muted, fontSize: 12, marginBottom: 13}}>See which expense types take the largest share.</Text>
    <Card style={{padding: 16, marginBottom: 15}}>
      <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginBottom: 8}}>Date range</Text>
      <PeriodPicker value={period} options={periodOptions} onChange={value => {setPeriod(value); setCategoryId(0);}}/>
      <View style={{marginTop: 14}}>
        <CategoryDropdown categories={categories} value={categoryId} onChange={setCategoryId}
          includeAll showArchived label="Show expenses for"/>
      </View>
      <Pressable accessibilityRole="button" onPress={() => nav.open('Custom Date Range')} style={{alignSelf: 'flex-start', paddingVertical: 4}}>
        <Text style={{color: palette.primary, fontSize: 11, fontWeight: '800'}}>Need exact dates? Open custom range →</Text>
      </Pressable>
    </Card>
    <ReportSummary eyebrow="PERIOD SPENDING" icon={ChartPie} total={sum(allRows)} from={from} to={to}
      categoryLabel="All categories" transactionCount={allRows.length} days={dayCount(from, to)}/>

    <Heading right={<View style={{flexDirection: 'row', borderRadius: 10, backgroundColor: palette.soft, padding: 3}}>
      {(['Breakdown', 'Ranking'] as const).map(option => <Pressable key={option} accessibilityRole="button" accessibilityState={{selected: view === option}}
        onPress={() => setView(option)} style={{paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, backgroundColor: view === option ? palette.card : 'transparent'}}>
        <Text style={{color: view === option ? palette.primary : palette.muted, fontSize: 10, fontWeight: '800'}}>{option}</Text>
      </Pressable>)}
    </View>}>By category</Heading>
    <Card>
      {view === 'Breakdown'
        ? <CategoryBreakdown expenses={allRows} categories={categories} onSelect={setCategoryId}/>
        : <CategoryRanking expenses={allRows} categories={categories} onSelect={setCategoryId}/>}
    </Card>

    {selectedCategory && <Card style={{padding: 14, backgroundColor: palette.soft, borderColor: palette.soft}}>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <Text style={{fontSize: 22, marginRight: 9}}>{selectedCategory.icon}</Text>
        <View style={{flex: 1}}>
          <Text style={{color: palette.muted, fontSize: 10, fontWeight: '800'}}>SELECTED CATEGORY</Text>
          <Text style={{color: palette.text, fontSize: 14, fontWeight: '900'}}>{selectedCategory.name}</Text>
        </View>
        <Text style={{color: palette.text, fontSize: 14, fontWeight: '900', marginRight: 9}}>{money(sum(rows))}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Clear category filter" onPress={() => setCategoryId(0)}>
          <X color={palette.primary} size={17}/>
        </Pressable>
      </View>
    </Card>}
    <Heading right={<Text style={{color: palette.muted, fontSize: 12}}>{rows.length} transactions</Text>}>
      {selectedCategory ? `${selectedCategory.name} expenses` : 'All expenses'}
    </Heading>
    <ExpenseList expenses={rows} allowDelete/>
  </Page>;
}

export {RangeScreen} from './CustomRange';

import React, {useMemo, useState} from 'react';
import {Alert, Pressable, Text, View} from 'react-native';
import {Category, Expense} from '../types';
import {between, displayDate, localDate, money, monthBounds, shiftDays, startOfWeek, sum} from '../utils/finance';
import {expenseTrend} from '../features/reports/chartData';
import {usePalette} from '../theme/theme';
import {CategoryDropdown} from './CategoryDropdown';
import {LineChart} from './LineChart';
import {BarChart, Button, Card, CategoryBreakdown, Chips, DateField, Heading, Link} from './UI';

type Period = 'Last 7 days' | 'This week' | 'This month' | 'Custom';
type ViewMode = 'By date' | 'By category';
type GraphStyle = 'Bars' | 'Line';

export function HomeSpendingChart({expenses, categories}: {expenses: Expense[]; categories: Category[]}) {
  const palette = usePalette();
  const today = localDate();
  const [period, setPeriod] = useState<Period>('Last 7 days');
  const [mode, setMode] = useState<ViewMode>('By date');
  const [style, setStyle] = useState<GraphStyle>('Bars');
  const [showOptions, setShowOptions] = useState(false);
  const [categoryId, setCategoryId] = useState(0);
  const [draftFrom, setDraftFrom] = useState(shiftDays(today, -6));
  const [draftTo, setDraftTo] = useState(today);
  const [customRange, setCustomRange] = useState({from: draftFrom, to: draftTo});

  const [from, to] = period === 'Custom'
    ? [customRange.from, customRange.to]
    : period === 'This week'
      ? [startOfWeek(today), today]
      : period === 'This month'
        ? [monthBounds(today)[0], today]
        : [shiftDays(today, -6), today];

  const rangeExpenses = useMemo(() => between(expenses, from, to), [expenses, from, to]);
  const filteredExpenses = useMemo(
    () => categoryId ? rangeExpenses.filter(expense => expense.categoryId === categoryId) : rangeExpenses,
    [rangeExpenses, categoryId],
  );
  const trend = useMemo(() => expenseTrend(filteredExpenses, from, to), [filteredExpenses, from, to]);
  const currentTotal = mode === 'By date' ? sum(filteredExpenses) : sum(rangeExpenses);

  function applyRange() {
    if (draftFrom > draftTo) {
      Alert.alert('Invalid date range', 'From date must be on or before To date.');
      return;
    }
    setCustomRange({from: draftFrom, to: draftTo});
  }

  return <>
    <Heading right={<Pressable accessibilityRole="button" onPress={() => setShowOptions(value => !value)}
      style={{backgroundColor: palette.soft, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 8}}>
      <Text style={{color: palette.primary, fontSize: 12, fontWeight: '800'}}>{showOptions ? 'Done  ✓' : '☷  Customize'}</Text>
    </Pressable>}>Spending activity</Heading>
    <Card style={{padding: 18, marginBottom: 24}}>
      <Text style={{color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.3}}>TOTAL SPENDING</Text>
      <Text style={{color: palette.text, fontSize: 27, fontWeight: '900', marginTop: 3}}>{money(currentTotal)}</Text>
      <Text style={{color: palette.muted, fontSize: 12, marginTop: 3}}>{displayDate(from)} – {displayDate(to)}  ·  {mode === 'By category' ? 'By category' : categoryId ? categories.find(category => category.id === categoryId)?.name : 'All categories'}</Text>

      {showOptions && <View style={{backgroundColor: palette.soft, borderRadius: 18, padding: 14, marginTop: 18, marginBottom: 12}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8}}>
          <Text style={{color: palette.muted, fontWeight: '800', fontSize: 12}}>DATE RANGE</Text>
          <Link title="From / To →" onPress={() => setPeriod('Custom')}/>
        </View>
        <Chips options={(['Last 7 days', 'This week', 'This month', 'Custom'] as Period[]).map(value => ({label: value, value}))} value={period} onChange={setPeriod}/>
        {period === 'Custom' && <>
          <DateField label="From date" value={draftFrom} onChange={setDraftFrom}/>
          <DateField label="To date" value={draftTo} onChange={setDraftTo}/>
          <Button title="Apply date range" secondary onPress={applyRange}/>
        </>}
        <Text style={{color: palette.muted, fontWeight: '800', fontSize: 12, marginBottom: 8, marginTop: 6}}>GROUP SPENDING</Text>
        <Chips options={(['By date', 'By category'] as ViewMode[]).map(value => ({label: value, value}))} value={mode} onChange={setMode}/>
        {mode === 'By date' && <>
          <CategoryDropdown categories={categories} value={categoryId} onChange={setCategoryId} includeAll showArchived label="Category filter"/>
          <Text style={{color: palette.muted, fontWeight: '800', fontSize: 12, marginBottom: 8}}>GRAPH STYLE</Text>
          <Chips options={(['Bars', 'Line'] as GraphStyle[]).map(value => ({label: value, value}))} value={style} onChange={setStyle}/>
        </>}
      </View>}

      <View style={{marginTop: 18}}>
        {mode === 'By category'
          ? <CategoryBreakdown expenses={rangeExpenses} categories={categories} onSelect={id => {setCategoryId(id); setMode('By date');}}/>
          : style === 'Line'
            ? <LineChart key={`line-${from}-${to}-${categoryId}`} data={trend}/>
            : <BarChart key={`bars-${from}-${to}-${categoryId}`} data={trend}/>}
      </View>
    </Card>
  </>;
}

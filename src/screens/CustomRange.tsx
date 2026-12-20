import React, {useMemo, useState} from 'react';
import {Alert, Pressable, Text, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {CategoryDropdown} from '../components/CategoryDropdown';
import {LineChart} from '../components/LineChart';
import {BarChart, Card, CategoryBreakdown, ExpenseList, Heading, Page} from '../components/UI';
import {expenseTrend} from '../features/reports/chartData';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {between, displayDate, localDate, money, monthBounds, parseDate, shiftDays, sum} from '../utils/finance';

type Filter = {from: string; to: string; category: number};
type Preset = 'Last 7 days' | 'This month' | null;
type GraphStyle = 'Line' | 'Bars';

function RangeDate({label, value, onChange}: {label: string; value: string; onChange: (value: string) => void}) {
  const palette = usePalette();
  const [showPicker, setShowPicker] = useState(false);

  return <View style={{flex: 1}}>
    <Text style={{color: palette.muted, fontWeight: '700', fontSize: 12, marginBottom: 7}}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${displayDate(value)}`}
      onPress={() => setShowPicker(true)}
      style={{height: 48, borderRadius: 13, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.card, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center'}}>
      <Text numberOfLines={1} style={{flex: 1, color: palette.text, fontSize: 14, fontWeight: '700'}}>{displayDate(value)}</Text>
      <Text style={{color: palette.primary, fontSize: 15, marginLeft: 4}}>⌄</Text>
    </Pressable>
    {showPicker && <DateTimePicker value={parseDate(value)} mode="date" onChange={(_, date) => {
      setShowPicker(false);
      if (date) onChange(localDate(date));
    }}/>}
  </View>;
}

export function RangeScreen() {
  const {expenses, categories} = useBudgetStore();
  const palette = usePalette();
  const [from, setFrom] = useState(() => shiftDays(localDate(), -6));
  const [to, setTo] = useState(localDate);
  const [category, setCategory] = useState(0);
  const [applied, setApplied] = useState<Filter>({from, to, category});
  const [preset, setPreset] = useState<Preset>('Last 7 days');
  const [graphStyle, setGraphStyle] = useState<GraphStyle>('Line');

  const rows = useMemo(() => between(expenses, applied.from, applied.to)
    .filter(expense => !applied.category || expense.categoryId === applied.category), [expenses, applied]);
  const trend = useMemo(() => expenseTrend(rows, applied.from, applied.to), [rows, applied]);
  const total = sum(rows);
  const days = Math.max(1, Math.round((parseDate(applied.to).getTime() - parseDate(applied.from).getTime()) / 86400000) + 1);
  const selectedCategory = categories.find(item => item.id === applied.category);

  function choosePreset(value: Exclude<Preset, null>) {
    const today = localDate();
    const nextFrom = value === 'This month' ? monthBounds(today)[0] : shiftDays(today, -6);
    setFrom(nextFrom);
    setTo(today);
    setApplied({from: nextFrom, to: today, category});
    setPreset(value);
  }

  function reset() {
    const today = localDate();
    const nextFrom = shiftDays(today, -6);
    setFrom(nextFrom);
    setTo(today);
    setCategory(0);
    setApplied({from: nextFrom, to: today, category: 0});
    setPreset('Last 7 days');
  }

  function apply() {
    if (from > to) {
      Alert.alert('Invalid date range', 'From date must be on or before To date.');
      return;
    }
    setApplied({from, to, category});
  }

  return <Page>
    <Text style={{color: palette.muted, fontSize: 13, marginBottom: 16}}>Explore spending for any period and category.</Text>

    <Card style={{padding: 17, marginBottom: 20}}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
        <Text style={{color: palette.text, fontWeight: '800', fontSize: 17}}>Filter expenses</Text>
        <Pressable accessibilityRole="button" onPress={reset} hitSlop={8}>
          <Text style={{color: palette.primary, fontWeight: '800', fontSize: 13}}>Reset</Text>
        </Pressable>
      </View>

      <View style={{flexDirection: 'row', gap: 8, marginBottom: 17}}>
        {(['Last 7 days', 'This month'] as const).map(value => <Pressable key={value}
          accessibilityRole="button" accessibilityState={{selected: preset === value}}
          onPress={() => choosePreset(value)}
          style={{backgroundColor: preset === value ? palette.soft : palette.card, borderColor: preset === value ? palette.primary : palette.border, borderWidth: 1, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7}}>
          <Text style={{color: preset === value ? palette.primary : palette.muted, fontWeight: '800', fontSize: 12}}>{value}</Text>
        </Pressable>)}
      </View>

      <View style={{flexDirection: 'row', gap: 10, marginBottom: 14}}>
        <RangeDate label="From" value={from} onChange={value => {setFrom(value); setPreset(null);}}/>
        <RangeDate label="To" value={to} onChange={value => {setTo(value); setPreset(null);}}/>
      </View>
      <CategoryDropdown categories={categories} value={category} onChange={setCategory}
        includeAll showArchived label="Category"/>
      <Pressable accessibilityRole="button" onPress={apply}
        style={{height: 46, backgroundColor: palette.primary, borderRadius: 13, alignItems: 'center', justifyContent: 'center'}}>
        <Text style={{color: '#fff', fontWeight: '800', fontSize: 14}}>Apply filters</Text>
      </Pressable>
    </Card>

    <Card style={{padding: 19, marginBottom: 12}}>
      <View style={{width: 34, height: 4, borderRadius: 2, backgroundColor: palette.primary, marginBottom: 16}}/>
      <Text style={{color: palette.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.2}}>TOTAL SPENT</Text>
      <Text style={{color: palette.text, fontSize: 30, fontWeight: '900', marginTop: 3}}>{money(total)}</Text>
      <Text style={{color: palette.muted, fontSize: 12, marginTop: 5}}>
        {displayDate(applied.from)} – {displayDate(applied.to)}  ·  {selectedCategory?.name || 'All categories'}
      </Text>
      <View style={{height: 1, backgroundColor: palette.border, marginVertical: 17}}/>
      <View style={{flexDirection: 'row'}}>
        <View style={{flex: 1}}>
          <Text style={{color: palette.muted, fontSize: 11}}>Transactions</Text>
          <Text style={{color: palette.text, fontSize: 17, fontWeight: '800', marginTop: 3}}>{rows.length}</Text>
        </View>
        <View style={{flex: 1}}>
          <Text style={{color: palette.muted, fontSize: 11}}>Daily average</Text>
          <Text style={{color: palette.text, fontSize: 17, fontWeight: '800', marginTop: 3}}>{money(Math.round(total / days))}</Text>
        </View>
      </View>
      <View style={{backgroundColor: palette.soft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginTop: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
        <Text style={{color: palette.muted, fontSize: 12, fontWeight: '700'}}>Largest expense</Text>
        <Text style={{color: palette.text, fontSize: 14, fontWeight: '800'}}>{money(Math.max(0, ...rows.map(expense => expense.amountInMinorUnits)))}</Text>
      </View>
    </Card>

    <Heading>Spending trend</Heading>
    <Card style={{padding: 17}}>
      <View style={{flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 14}}>
        <View style={{flexDirection: 'row', borderRadius: 12, backgroundColor: palette.soft, padding: 3}}>
          {(['Line', 'Bars'] as const).map(style => <Pressable key={style} accessibilityRole="button"
            accessibilityState={{selected: graphStyle === style}} onPress={() => setGraphStyle(style)}
            style={{paddingHorizontal: 13, paddingVertical: 6, borderRadius: 9, backgroundColor: graphStyle === style ? palette.card : 'transparent'}}>
            <Text style={{fontSize: 12, fontWeight: '800', color: graphStyle === style ? palette.primary : palette.muted}}>{style}</Text>
          </Pressable>)}
        </View>
      </View>
      {graphStyle === 'Line' ? <LineChart key={`line-${applied.from}-${applied.to}-${applied.category}`} data={trend}/>
        : <BarChart key={`bars-${applied.from}-${applied.to}-${applied.category}`} data={trend}/>}
    </Card>

    <Heading>By category</Heading>
    <Card><CategoryBreakdown expenses={rows} categories={categories} onSelect={id => {
      setCategory(id);
      setApplied(current => ({...current, category: id}));
    }}/></Card>
    <Heading right={<Text style={{color: palette.muted, fontSize: 12}}>{rows.length} transactions</Text>}>Expenses</Heading>
    <ExpenseList expenses={rows} allowDelete/>
  </Page>;
}

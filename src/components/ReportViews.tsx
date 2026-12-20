import React, {useState} from 'react';
import {Modal, Pressable, ScrollView, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, WalletCards, type LucideIcon} from 'lucide-react-native';
import {Category, Expense} from '../types';
import {displayDate, money, sum} from '../utils/finance';
import {usePalette} from '../theme/theme';
import {LineChart} from './LineChart';
import {BarChart, Card, Heading} from './UI';
import {TrendPoint} from '../features/reports/chartData';

export function ReportPeriodHeader({label, detail, onPrevious, onNext, onCurrent, currentLabel}: {
  label: string; detail: string; onPrevious: () => void; onNext: () => void;
  onCurrent: () => void; currentLabel: string;
}) {
  const palette = usePalette();
  return <View style={{marginBottom: 14}}>
    <View style={{flexDirection: 'row', alignItems: 'center', gap: 9}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Previous period" onPress={onPrevious}
        style={{width: 36, height: 36, borderRadius: 11, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, alignItems: 'center', justifyContent: 'center'}}>
        <ChevronLeft color={palette.primary} size={19} strokeWidth={2.2}/>
      </Pressable>
      <View style={{flex: 1, alignItems: 'center'}}>
        <Text style={{color: palette.text, fontSize: 16, fontWeight: '900'}}>{label}</Text>
        <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>{detail}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Next period" onPress={onNext}
        style={{width: 36, height: 36, borderRadius: 11, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, alignItems: 'center', justifyContent: 'center'}}>
        <ChevronRight color={palette.primary} size={19} strokeWidth={2.2}/>
      </Pressable>
    </View>
    <Pressable accessibilityRole="button" onPress={onCurrent} style={{alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 6, marginTop: 9, borderRadius: 10, backgroundColor: palette.soft}}>
      <Text style={{color: palette.primary, fontSize: 11, fontWeight: '800'}}>{currentLabel}</Text>
    </Pressable>
  </View>;
}

export function ReportSummary({eyebrow, total, from, to, categoryLabel, transactionCount, days, budget, budgetSpent, budgetLabel, onSetBudget, icon: Icon = CalendarDays}: {
  eyebrow: string; total: number; from: string; to: string; categoryLabel?: string;
  transactionCount: number; days: number; budget?: number; budgetSpent?: number;
  budgetLabel?: string; onSetBudget?: () => void; icon?: LucideIcon;
}) {
  const spent = budgetSpent ?? total;
  const difference = budget === undefined ? 0 : budget - spent;
  const percent = budget ? Math.round(spent * 100 / budget) : 0;
  return <View style={{backgroundColor: '#126F60', borderRadius: 24, padding: 19, marginBottom: 18, overflow: 'hidden'}}>
    <View pointerEvents="none" style={{position: 'absolute', width: 165, height: 165, right: -69, top: -75, borderRadius: 83, borderWidth: 26, borderColor: '#FFFFFF12'}}/>
    <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
      <Text style={{color: '#BDEBDD', fontSize: 10, fontWeight: '900', letterSpacing: 1.4}}>{eyebrow}</Text>
      <View style={{width: 34, height: 34, borderRadius: 11, backgroundColor: '#FFFFFF26', alignItems: 'center', justifyContent: 'center'}}>
        <Icon color="#FFFFFF" size={19} strokeWidth={2}/>
      </View>
    </View>
    <Text numberOfLines={1} adjustsFontSizeToFit style={{color: '#FFFFFF', fontSize: 31, fontWeight: '900', marginTop: 7}}>{money(total)}</Text>
    <Text numberOfLines={1} style={{color: '#D6F1E7', fontSize: 11, marginTop: 3}}>
      {displayDate(from)} – {displayDate(to)}{categoryLabel ? ` · ${categoryLabel}` : ''}
    </Text>
    <View style={{height: 1, backgroundColor: '#FFFFFF2E', marginVertical: 15}}/>
    <View style={{flexDirection: 'row'}}>
      <View style={{flex: 1}}><Text style={{color: '#BDEBDD', fontSize: 10}}>Transactions</Text><Text style={{color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 3}}>{transactionCount}</Text></View>
      <View style={{flex: 1}}><Text style={{color: '#BDEBDD', fontSize: 10}}>Daily average</Text><Text numberOfLines={1} adjustsFontSizeToFit style={{color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 3}}>{money(Math.round(total / Math.max(1, days)))}</Text></View>
    </View>
    {budget !== undefined && <View style={{marginTop: 17, borderTopWidth: 1, borderTopColor: '#FFFFFF2E', paddingTop: 13}}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <Text style={{color: '#D6F1E7', fontSize: 11}}>{budgetLabel || 'Period budget'}</Text>
        <Text style={{color: '#FFFFFF', fontSize: 11, fontWeight: '800'}}>{money(budget)}</Text>
      </View>
      <View style={{height: 6, backgroundColor: '#FFFFFF38', borderRadius: 4, marginTop: 9, overflow: 'hidden'}}>
        <View style={{height: 6, width: `${Math.min(100, percent)}%`, borderRadius: 4, backgroundColor: difference < 0 ? '#FFB2B5' : '#BDEBDD'}}/>
      </View>
      <Text style={{color: difference < 0 ? '#FFCFD1' : '#D6F1E7', fontSize: 11, fontWeight: '800', marginTop: 7}}>
        {money(Math.abs(difference))} {difference < 0 ? 'over budget' : 'remaining'} · {percent}% used
      </Text>
    </View>}
    {budget === undefined && onSetBudget && <Pressable accessibilityRole="button" onPress={onSetBudget}
      style={{alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#FFFFFF24', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, marginTop: 15}}>
      <WalletCards color="#E8FFF5" size={14}/>
      <Text style={{color: '#E8FFF5', fontSize: 11, fontWeight: '800'}}>Set a budget</Text>
    </Pressable>}
  </View>;
}

export function ReportTrend({data, title = 'Spending trend'}: {data: TrendPoint[]; title?: string}) {
  const palette = usePalette();
  const [style, setStyle] = useState<'Line' | 'Bars'>('Line');
  const chartKey = data.map(point => `${point.detail}:${point.amount}`).join('|');
  return <>
    <Heading>{title}</Heading>
    <Card style={{padding: 17}}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14}}>
        <Text style={{color: palette.muted, fontSize: 11}}>{data.length} {data.length === 1 ? 'point' : 'points'}</Text>
        <View style={{flexDirection: 'row', borderRadius: 11, backgroundColor: palette.soft, padding: 3}}>
          {(['Line', 'Bars'] as const).map(option => <Pressable key={option} accessibilityRole="button" accessibilityState={{selected: style === option}}
            onPress={() => setStyle(option)} style={{paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: style === option ? palette.card : 'transparent'}}>
            <Text style={{color: style === option ? palette.primary : palette.muted, fontSize: 11, fontWeight: '800'}}>{option}</Text>
          </Pressable>)}
        </View>
      </View>
      {style === 'Line' ? <LineChart key={chartKey} data={data}/> : <BarChart key={chartKey} data={data}/>}
    </Card>
  </>;
}

export function PeriodPicker<T extends string>({value, options, onChange}: {
  value: T; options: {label: string; value: T}[]; onChange: (value: T) => void;
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const selected = options.find(option => option.value === value);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="Choose date range" accessibilityState={{expanded: open}}
      onPress={() => setOpen(true)} style={{height: 48, borderWidth: 1, borderColor: palette.border, borderRadius: 13, paddingHorizontal: 14, backgroundColor: palette.card, flexDirection: 'row', alignItems: 'center'}}>
      <CalendarDays color={palette.primary} size={19} strokeWidth={2}/>
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800', flex: 1, marginLeft: 10}}>{selected?.label}</Text>
      <ChevronDown color={palette.muted} size={18}/>
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={{flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008'}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close date ranges" onPress={() => setOpen(false)} style={{position: 'absolute', top: 0, right: 0, bottom: 0, left: 0}}/>
        <View style={{maxHeight: '65%', backgroundColor: palette.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 20, paddingBottom: Math.max(insets.bottom, 20)}}>
          <Text style={{color: palette.text, fontSize: 18, fontWeight: '900', marginBottom: 12}}>Choose a date range</Text>
          <ScrollView>
            {options.map(option => <Pressable key={option.value} accessibilityRole="button" accessibilityState={{selected: value === option.value}}
              onPress={() => {onChange(option.value); setOpen(false);}}
              style={{minHeight: 49, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: palette.border}}>
              <Text style={{color: value === option.value ? palette.primary : palette.text, fontSize: 14, fontWeight: value === option.value ? '800' : '600', flex: 1}}>{option.label}</Text>
              {value === option.value && <Check color={palette.primary} size={18} strokeWidth={2.3}/>}
            </Pressable>)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </>;
}

export function CategoryRanking({expenses, categories, onSelect}: {expenses: Expense[]; categories: Category[]; onSelect: (id: number) => void}) {
  const palette = usePalette();
  const total = sum(expenses);
  const ranking = categories.map(category => ({category, items: expenses.filter(expense => expense.categoryId === category.id)}))
    .filter(row => row.items.length).sort((a, b) => sum(b.items) - sum(a.items));
  if (!ranking.length) return <Text style={{color: palette.muted, textAlign: 'center', paddingVertical: 20}}>No category spending for this period.</Text>;
  return <View>
    {ranking.map(({category, items}, index) => {
      const amount = sum(items);
      const share = Math.round(amount * 100 / total);
      return <Pressable key={category.id} accessibilityRole="button" onPress={() => onSelect(category.id)}
        style={{paddingVertical: 10, borderBottomWidth: index === ranking.length - 1 ? 0 : 1, borderBottomColor: palette.border}}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <View style={{width: 35, height: 35, borderRadius: 11, backgroundColor: category.color + '25', alignItems: 'center', justifyContent: 'center', marginRight: 10}}>
            <Text style={{fontSize: 18}}>{category.icon}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text numberOfLines={1} style={{color: palette.text, fontSize: 13, fontWeight: '800'}}>{category.name}</Text>
            <Text style={{color: palette.muted, fontSize: 10, marginTop: 2}}>{items.length} {items.length === 1 ? 'expense' : 'expenses'} · {share}%</Text>
          </View>
          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800'}}>{money(amount)}</Text>
        </View>
        <View style={{height: 5, backgroundColor: palette.soft, borderRadius: 3, marginTop: 9}}>
          <View style={{height: 5, width: `${share}%`, backgroundColor: category.color, borderRadius: 3}}/>
        </View>
      </Pressable>;
    })}
  </View>;
}

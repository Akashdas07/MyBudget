import React, {useState} from 'react';
import {Alert, Pressable, Text, TextInput, View} from 'react-native';
import {CalendarClock, CalendarDays, CalendarRange, Check, Tags, Trash2, WalletCards, type LucideIcon} from 'lucide-react-native';
import {CategoryDropdown} from '../components/CategoryDropdown';
import {Card, Heading, Page} from '../components/UI';
import {deleteBudget, saveBudget} from '../database/database';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {Budget, BudgetType, Category, Expense} from '../types';
import {between, localDate, money, monthBounds, parseMoney, startOfWeek, sum} from '../utils/finance';

const periodOptions: {type: BudgetType; label: string; detail: string; icon: LucideIcon}[] = [
  {type: 'daily', label: 'Daily', detail: 'Every day', icon: CalendarDays},
  {type: 'weekly', label: 'Weekly', detail: 'Every week', icon: CalendarClock},
  {type: 'monthly', label: 'Monthly', detail: 'Every month', icon: CalendarRange},
  {type: 'category', label: 'Category', detail: 'Monthly limit', icon: Tags},
];

function BudgetCard({budget, categories, expenses, onRemove}: {
  budget: Budget; categories: Category[]; expenses: Expense[]; onRemove: () => void;
}) {
  const palette = usePalette();
  const today = localDate();
  const from = budget.budgetType === 'daily' ? today
    : budget.budgetType === 'weekly' ? startOfWeek(today) : monthBounds(today)[0];
  const periodExpenses = between(expenses, from, today);
  const relevant = budget.budgetType === 'category'
    ? periodExpenses.filter(expense => expense.categoryId === budget.categoryId)
    : periodExpenses;
  const spent = sum(relevant);
  const difference = budget.amountInMinorUnits - spent;
  const percent = Math.round(spent * 100 / budget.amountInMinorUnits);
  const accent = percent >= 100 ? palette.expense : percent >= 70 ? palette.orange : palette.primary;
  const option = periodOptions.find(item => item.type === budget.budgetType)!;
  const Icon = option.icon;
  const categoryName = categories.find(item => item.id === budget.categoryId)?.name || 'Category';
  const title = budget.budgetType === 'category' ? categoryName : option.label;
  const subtitle = budget.budgetType === 'category' ? 'Monthly category limit'
    : budget.budgetType === 'daily' ? 'Today'
      : budget.budgetType === 'weekly' ? 'This week' : 'This month';

  return <Card style={{padding: 17, marginBottom: 12}}>
    <View style={{flexDirection: 'row', alignItems: 'center'}}>
      <View style={{width: 39, height: 39, borderRadius: 12, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 11}}>
        <Icon color={palette.primary} size={20} strokeWidth={2}/>
      </View>
      <View style={{flex: 1}}>
        <Text numberOfLines={1} style={{color: palette.text, fontSize: 16, fontWeight: '900'}}>{title}</Text>
        <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>{subtitle}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${title} budget`} onPress={onRemove}
        style={{width: 35, height: 35, borderRadius: 11, backgroundColor: palette.background, alignItems: 'center', justifyContent: 'center'}}>
        <Trash2 color={palette.muted} size={17} strokeWidth={2}/>
      </Pressable>
    </View>
    <View style={{flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 17}}>
      <View style={{flex: 1}}>
        <Text style={{color: palette.muted, fontSize: 11}}>Budget limit</Text>
        <Text style={{color: palette.text, fontSize: 20, fontWeight: '900', marginTop: 2}}>{money(budget.amountInMinorUnits)}</Text>
      </View>
      <Text style={{color: accent, fontSize: 12, fontWeight: '900'}}>{percent}% used</Text>
    </View>
    <View style={{height: 7, backgroundColor: palette.soft, borderRadius: 4, marginTop: 14, overflow: 'hidden'}}>
      <View style={{height: 7, width: `${Math.min(100, percent)}%`, backgroundColor: accent, borderRadius: 4}}/>
    </View>
    <View style={{flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 10}}>
      <Text style={{color: palette.muted, fontSize: 12}}>Spent {money(spent)}</Text>
      <Text style={{color: difference < 0 ? palette.expense : palette.primary, fontSize: 12, fontWeight: '800'}}>
        {money(Math.abs(difference))} {difference < 0 ? 'over' : 'left'}
      </Text>
    </View>
  </Card>;
}

export function BudgetsScreen() {
  const palette = usePalette();
  const {budgets, expenses, categories, profile, refresh} = useBudgetStore();
  const [type, setType] = useState<BudgetType>('daily');
  const [category, setCategory] = useState(0);
  const [amount, setAmount] = useState('');
  const currencyLabel = profile?.currency === 'INR' ? '₹' : profile?.currency || '₹';
  const existing = budgets.find(budget => budget.budgetType === type
    && (type !== 'category' || budget.categoryId === category));

  async function save() {
    const minor = parseMoney(amount);
    if (!minor) return Alert.alert('Enter a positive budget amount');
    if (type === 'category' && !category) return Alert.alert('Choose an expense type');
    try {
      await saveBudget(type, minor, type === 'category' ? category : undefined);
      await refresh();
      setAmount('');
      Alert.alert('Budget saved');
    } catch (error) {
      Alert.alert('Could not save budget', String(error));
    }
  }

  function remove(budget: Budget) {
    Alert.alert('Remove budget?', 'This will not delete expenses.', [
      {text: 'Cancel'},
      {text: 'Remove', style: 'destructive', onPress: async () => {
        await deleteBudget(budget.id);
        await refresh();
      }},
    ]);
  }

  return <Page>
    <View style={{backgroundColor: '#126F60', borderRadius: 24, padding: 18, marginBottom: 18, overflow: 'hidden'}}>
      <View pointerEvents="none" style={{position: 'absolute', width: 160, height: 160, right: -50, top: -80, borderRadius: 80, borderWidth: 24, borderColor: '#FFFFFF13'}}/>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <View style={{width: 44, height: 44, borderRadius: 13, backgroundColor: '#FFFFFF25', alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
          <WalletCards color="#FFFFFF" size={23} strokeWidth={2.1}/>
        </View>
        <View style={{flex: 1}}>
          <Text style={{color: '#FFFFFF', fontSize: 20, fontWeight: '900'}}>Plan your spending</Text>
          <Text style={{color: '#D2F0E6', fontSize: 11, marginTop: 3}}>Clear limits, more control.</Text>
        </View>
      </View>
      <View style={{alignSelf: 'flex-start', backgroundColor: '#FFFFFF22', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5, marginTop: 13}}>
        <Text style={{color: '#E8FFF5', fontSize: 11, fontWeight: '800'}}>{budgets.length} active {budgets.length === 1 ? 'budget' : 'budgets'}</Text>
      </View>
    </View>

    <Heading>{existing ? 'Update a budget' : 'Create a budget'}</Heading>
    <Card style={{padding: 18}}>
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800', marginBottom: 12}}>Choose a period</Text>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16}}>
        {periodOptions.map(({type: optionType, label, detail, icon: Icon}) => {
          const selected = type === optionType;
          return <Pressable key={optionType} accessibilityRole="button" accessibilityState={{selected}}
            onPress={() => setType(optionType)}
            style={{width: '48%', flexGrow: 1, minHeight: 60, borderWidth: 1, borderColor: selected ? palette.primary : palette.border, borderRadius: 14, backgroundColor: selected ? palette.soft : palette.background, paddingHorizontal: 11, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 9}}>
            <Icon color={selected ? palette.primary : palette.muted} size={19} strokeWidth={2}/>
            <View style={{flex: 1}}>
              <Text style={{color: selected ? palette.primary : palette.text, fontSize: 13, fontWeight: '800'}}>{label}</Text>
              <Text numberOfLines={1} style={{color: palette.muted, fontSize: 10, marginTop: 3}}>{detail}</Text>
            </View>
          </Pressable>;
        })}
      </View>
      {type === 'category' && <CategoryDropdown categories={categories} value={category} onChange={setCategory} label="Expense type"/>}
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800', marginBottom: 8}}>Budget amount</Text>
      <View style={{height: 52, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.background, borderRadius: 13, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14}}>
        <Text style={{color: palette.primary, fontSize: 19, fontWeight: '900', marginRight: 10}}>{currencyLabel}</Text>
        <TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" placeholderTextColor={palette.muted}
          style={{flex: 1, color: palette.text, fontSize: 18, fontWeight: '700', paddingVertical: 0}}/>
      </View>
      {existing && <Text style={{color: palette.muted, fontSize: 11, marginTop: 8}}>Current limit: {money(existing.amountInMinorUnits)}</Text>}
      <Pressable accessibilityRole="button" onPress={save}
        style={{height: 48, borderRadius: 13, backgroundColor: palette.primary, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 18}}>
        <Check color={palette.card} size={18} strokeWidth={2.5}/>
        <Text style={{color: palette.card, fontSize: 15, fontWeight: '800'}}>{existing ? 'Update budget' : 'Save budget'}</Text>
      </Pressable>
    </Card>

    <Heading right={<Text style={{color: palette.muted, fontSize: 12}}>{budgets.length} total</Text>}>Current budgets</Heading>
    {budgets.length ? budgets.map(budget => <BudgetCard key={budget.id} budget={budget} expenses={expenses} categories={categories} onRemove={() => remove(budget)}/>)
      : <Card style={{alignItems: 'center', paddingVertical: 30}}>
        <View style={{width: 48, height: 48, borderRadius: 15, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginBottom: 10}}>
          <WalletCards color={palette.primary} size={24}/>
        </View>
        <Text style={{color: palette.text, fontWeight: '800', fontSize: 15}}>No budgets yet</Text>
        <Text style={{color: palette.muted, fontSize: 12, marginTop: 4}}>Choose a period above to set your first limit.</Text>
      </Card>}
  </Page>;
}

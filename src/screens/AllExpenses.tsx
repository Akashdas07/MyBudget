import React, {useMemo, useState} from 'react';
import {Alert, Modal, Pressable, ScrollView, SectionList, Text, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Check, ChevronDown, CirclePlus, Ellipsis, ReceiptText, Search, SlidersHorizontal, X} from 'lucide-react-native';
import {deleteExpense} from '../database/database';
import {useAppNav} from '../navigation/Navigation';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {Category, Expense, PaymentMethod} from '../types';
import {displayDate, localDate, money, monthBounds, shiftDays, sum} from '../utils/finance';

type Period = 'All time' | 'This month' | 'Last 7 days';
type Sort = 'Newest' | 'Oldest' | 'Highest' | 'Lowest';
type Filters = {category: number; payment: PaymentMethod | 'All'; period: Period; sort: Sort};
type ExpenseSection = {key: string; title: string; total: number; data: Expense[]};
const initialFilters: Filters = {category: 0, payment: 'All', period: 'All time', sort: 'Newest'};
const periods: Period[] = ['All time', 'This month', 'Last 7 days'];
const payments: Filters['payment'][] = ['All', 'Cash', 'UPI', 'Card', 'Other'];
const sorts: Sort[] = ['Newest', 'Oldest', 'Highest', 'Lowest'];

function Choice({label, selected, onPress, icon}: {label: string; selected: boolean; onPress: () => void; icon?: string}) {
  const palette = usePalette();
  return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress}
    style={{flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 12, borderWidth: 1,
      borderColor: selected ? palette.primary : palette.border, backgroundColor: selected ? palette.soft : palette.card,
      paddingHorizontal: 12, paddingVertical: 9, marginRight: 7, marginBottom: 8}}>
    {icon && <Text style={{fontSize: 15}}>{icon}</Text>}
    <Text style={{color: selected ? palette.primary : palette.text, fontSize: 12, fontWeight: selected ? '800' : '600'}}>{label}</Text>
    {selected && <Check color={palette.primary} size={13} strokeWidth={2.5}/>}
  </Pressable>;
}

function FilterSheet({visible, value, categories, onApply, onChange, onClose}: {
  visible: boolean; value: Filters; categories: Category[];
  onApply: () => void; onChange: (value: Filters) => void; onClose: () => void;
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [categoryOpen, setCategoryOpen] = useState(false);
  const draft = value;
  const update = (change: Partial<Filters>) => onChange({...draft, ...change});
  const selectedCategory = categories.find(category => category.id === draft.category);
  const close = () => {setCategoryOpen(false); onClose();};
  const apply = () => {setCategoryOpen(false); onApply();};

  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
    <View style={{flex: 1, justifyContent: 'flex-end', backgroundColor: '#061C1AB0'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={close}
        style={{position: 'absolute', top: 0, right: 0, bottom: 0, left: 0}}/>
      <View style={{maxHeight: '86%', backgroundColor: palette.card, borderTopLeftRadius: 26, borderTopRightRadius: 26,
        paddingTop: 10, paddingBottom: Math.max(insets.bottom, 15)}}>
        <View style={{height: 4, width: 39, borderRadius: 3, backgroundColor: palette.border, alignSelf: 'center', marginBottom: 16}}/>
        <View style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 8}}>
          <View style={{flex: 1}}>
            <Text style={{color: palette.text, fontSize: 21, fontWeight: '900'}}>Filter & sort</Text>
            <Text style={{color: palette.muted, fontSize: 12, marginTop: 3}}>Find the transactions you need</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close}
            style={{width: 34, height: 34, borderRadius: 11, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center'}}>
            <X color={palette.primary} size={18}/>
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 8}}>
          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginTop: 16, marginBottom: 10}}>Expense type</Text>
          <Pressable accessibilityRole="button" accessibilityState={{expanded: categoryOpen}}
            accessibilityLabel="Choose expense type" onPress={() => setCategoryOpen(open => !open)}
            style={{height: 48, borderRadius: 13, borderWidth: 1, borderColor: palette.border,
              backgroundColor: palette.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12}}>
            <Text style={{fontSize: 18, marginRight: 9}}>{selectedCategory?.icon || '▦'}</Text>
            <Text style={{color: palette.text, fontSize: 13, fontWeight: '700', flex: 1}}>{selectedCategory?.name || 'All expense types'}</Text>
            <ChevronDown color={palette.muted} size={17}/>
          </Pressable>
          {categoryOpen && <View style={{flexDirection: 'row', flexWrap: 'wrap', paddingTop: 12}}>
            <Choice label="All types" selected={draft.category === 0}
              onPress={() => {update({category: 0}); setCategoryOpen(false);}}/>
            {categories.filter(category => !category.isArchived || category.id === draft.category).map(category =>
              <Choice key={category.id} label={category.name} icon={category.icon} selected={draft.category === category.id}
                onPress={() => {update({category: category.id}); setCategoryOpen(false);}}/>)}
          </View>}
          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginTop: 14, marginBottom: 10}}>Payment method</Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
            {payments.map(payment => <Choice key={payment} label={payment} selected={draft.payment === payment}
              onPress={() => update({payment})}/>)}
          </View>
          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginTop: 14, marginBottom: 10}}>Sort by</Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
            {sorts.map(sort => <Choice key={sort} label={sort} selected={draft.sort === sort}
              onPress={() => update({sort})}/>)}
          </View>
        </ScrollView>
        <View style={{flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 11, borderTopWidth: 1, borderTopColor: palette.border}}>
          <Pressable accessibilityRole="button" onPress={() => onChange(initialFilters)}
            style={{height: 47, paddingHorizontal: 17, borderRadius: 13, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center'}}>
            <Text style={{color: palette.primary, fontSize: 13, fontWeight: '800'}}>Reset</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={apply}
            style={{flex: 1, height: 47, borderRadius: 13, backgroundColor: palette.primary, alignItems: 'center', justifyContent: 'center'}}>
            <Text style={{color: '#FFFFFF', fontSize: 13, fontWeight: '800'}}>Show expenses</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>;
}

function ExpenseCard({expense, showDate}: {expense: Expense; showDate: boolean}) {
  const palette = usePalette();
  const nav = useAppNav();
  const refresh = useBudgetStore(state => state.refresh);
  const open = () => nav.open('Expense', {id: expense.id});
  const confirmDelete = () => Alert.alert('Delete expense?', `${expense.name} · ${money(expense.amountInMinorUnits)}`, [
    {text: 'Cancel'},
    {text: 'Delete', style: 'destructive', onPress: async () => {
      try {
        await deleteExpense(expense.id);
        await refresh();
      } catch (error) {
        Alert.alert('Could not delete expense', String(error));
      }
    }},
  ]);
  const more = () => Alert.alert(expense.name, 'Choose an action', [
    {text: 'Edit', onPress: open},
    {text: 'Delete', style: 'destructive', onPress: confirmDelete},
    {text: 'Cancel', style: 'cancel'},
  ]);

  return <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: palette.card,
    borderRadius: 17, borderWidth: 1, borderColor: palette.border, paddingHorizontal: 12, paddingVertical: 11, marginBottom: 8}}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${expense.name}`} onPress={open}
      style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
      <View style={{width: 39, height: 39, borderRadius: 12, backgroundColor: `${expense.categoryColor}24`,
        alignItems: 'center', justifyContent: 'center', marginRight: 10}}>
        <Text style={{fontSize: 19}}>{expense.categoryIcon}</Text>
      </View>
      <View style={{flex: 1, marginRight: 6}}>
        <Text numberOfLines={1} style={{color: palette.text, fontSize: 14, fontWeight: '800'}}>{expense.name}</Text>
        <Text numberOfLines={1} style={{color: palette.muted, fontSize: 11, marginTop: 3}}>
          {expense.categoryName} · {expense.paymentMethod}{showDate ? ` · ${displayDate(expense.expenseDate)}` : ''}
        </Text>
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{color: palette.expense, fontSize: 14, fontWeight: '900', maxWidth: '39%'}}>
        −{money(expense.amountInMinorUnits)}
      </Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`More actions for ${expense.name}`} onPress={more}
      style={{width: 32, height: 38, alignItems: 'flex-end', justifyContent: 'center'}}>
      <Ellipsis color={palette.muted} size={19}/>
    </Pressable>
  </View>;
}

export function AllExpensesScreen() {
  const palette = usePalette();
  const nav = useAppNav();
  const {expenses, categories} = useBudgetStore();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [draft, setDraft] = useState<Filters>(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const today = localDate();
  const activeCount = Number(filters.category !== 0) + Number(filters.payment !== 'All') +
    Number(filters.period !== 'All time') + Number(filters.sort !== 'Newest');
  const selectedCategory = categories.find(category => category.id === filters.category);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const minDate = filters.period === 'This month' ? monthBounds(today)[0]
      : filters.period === 'Last 7 days' ? shiftDays(today, -6) : '';
    return expenses.filter(expense =>
      (!query || `${expense.name} ${expense.categoryName} ${expense.notes || ''}`.toLocaleLowerCase().includes(query)) &&
      (!filters.category || expense.categoryId === filters.category) &&
      (filters.payment === 'All' || expense.paymentMethod === filters.payment) &&
      (!minDate || (expense.expenseDate >= minDate && expense.expenseDate <= today)))
      .sort((a, b) => filters.sort === 'Highest' ? b.amountInMinorUnits - a.amountInMinorUnits || b.id - a.id
        : filters.sort === 'Lowest' ? a.amountInMinorUnits - b.amountInMinorUnits || b.id - a.id
          : filters.sort === 'Oldest' ? a.expenseDate.localeCompare(b.expenseDate) || a.id - b.id
            : b.expenseDate.localeCompare(a.expenseDate) || b.id - a.id);
  }, [expenses, search, filters, today]);
  const total = sum(filtered);
  const byAmount = filters.sort === 'Highest' || filters.sort === 'Lowest';
  const sections = useMemo<ExpenseSection[]>(() => {
    if (!filtered.length) return [];
    if (byAmount) return [{key: 'amount', title: filters.sort === 'Highest' ? 'Highest first' : 'Lowest first', total, data: filtered}];
    const groups: ExpenseSection[] = [];
    for (const expense of filtered) {
      const last = groups[groups.length - 1];
      if (last?.key === expense.expenseDate) {
        last.data.push(expense);
        last.total += expense.amountInMinorUnits;
      } else {
        groups.push({key: expense.expenseDate, title: expense.expenseDate, total: expense.amountInMinorUnits, data: [expense]});
      }
    }
    return groups;
  }, [filtered, byAmount, filters.sort, total]);

  function openFilters() {
    setDraft({...filters});
    setFiltersOpen(true);
  }
  function applyFilters() {
    setFilters(draft);
    setFiltersOpen(false);
  }
  function resetFilters() {
    setSearch('');
    setFilters(initialFilters);
  }

  return <>
    <SectionList
      style={{flex: 1, backgroundColor: palette.background}}
      contentContainerStyle={{paddingHorizontal: 18, paddingTop: 17, paddingBottom: 100}}
      keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" stickySectionHeadersEnabled={false}
      sections={sections} keyExtractor={item => String(item.id)}
      ListHeaderComponent={<>
        <View style={{backgroundColor: '#126F60', borderRadius: 22, padding: 18, marginBottom: 15, overflow: 'hidden'}}>
          <View pointerEvents="none" style={{position: 'absolute', width: 155, height: 155, right: -51, top: -93,
            borderRadius: 80, borderWidth: 29, borderColor: '#FFFFFF17'}}/>
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
            <Text style={{color: '#C8F0E4', fontSize: 10, letterSpacing: 1.5, fontWeight: '900'}}>TOTAL SPENDING</Text>
            <ReceiptText color="#D9F6EB" size={18}/>
          </View>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{color: '#FFFFFF', fontSize: 30, fontWeight: '900', marginTop: 6}}>{money(total)}</Text>
          <Text style={{color: '#D9F6EB', fontSize: 12, marginTop: 3}}>
            {filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'} · {filters.period}
          </Text>
        </View>

        <View style={{flexDirection: 'row', gap: 9, marginBottom: 11}}>
          <View style={{flex: 1, height: 49, borderRadius: 14, borderWidth: 1, borderColor: palette.border,
            backgroundColor: palette.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13}}>
            <Search color={palette.muted} size={18}/>
            <TextInput value={search} onChangeText={setSearch} placeholder="Search expenses" placeholderTextColor={palette.muted}
              returnKeyType="search" accessibilityLabel="Search expenses by name, category or note"
              style={{color: palette.text, fontSize: 14, flex: 1, paddingVertical: 0, marginLeft: 9}}/>
            {!!search && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearch('')}>
              <X color={palette.muted} size={18}/>
            </Pressable>}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Filter and sort expenses${activeCount ? `, ${activeCount} active` : ''}`}
            onPress={openFilters} style={{width: 49, height: 49, borderRadius: 14, backgroundColor: activeCount ? palette.primary : palette.card,
              borderWidth: 1, borderColor: activeCount ? palette.primary : palette.border, alignItems: 'center', justifyContent: 'center'}}>
            <SlidersHorizontal color={activeCount ? '#FFFFFF' : palette.primary} size={20}/>
            {activeCount > 0 && <View style={{position: 'absolute', right: -4, top: -5, minWidth: 17, height: 17,
              borderRadius: 9, backgroundColor: palette.expense, alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{color: '#FFFFFF', fontSize: 10, fontWeight: '900'}}>{activeCount}</Text>
            </View>}
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 11}}
          contentContainerStyle={{alignItems: 'center', paddingRight: 18}}>
          {periods.map(period => <Pressable key={period} accessibilityRole="button" accessibilityState={{selected: filters.period === period}}
            onPress={() => setFilters(current => ({...current, period}))}
            style={{paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, marginRight: 7,
              backgroundColor: filters.period === period ? palette.soft : palette.card,
              borderWidth: 1, borderColor: filters.period === period ? palette.primary : palette.border}}>
            <Text style={{color: filters.period === period ? palette.primary : palette.muted, fontSize: 11, fontWeight: '800'}}>{period}</Text>
          </Pressable>)}
        </ScrollView>

        {(filters.category !== 0 || filters.payment !== 'All' || filters.sort !== 'Newest') &&
          <View style={{flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginBottom: 7}}>
            {selectedCategory && <Choice label={selectedCategory.name} selected icon={selectedCategory.icon}
              onPress={() => setFilters(current => ({...current, category: 0}))}/>}
            {filters.payment !== 'All' && <Choice label={filters.payment} selected
              onPress={() => setFilters(current => ({...current, payment: 'All'}))}/>}
            {filters.sort !== 'Newest' && <Choice label={filters.sort} selected
              onPress={() => setFilters(current => ({...current, sort: 'Newest'}))}/>}
          </View>}

        <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 11}}>
          <View style={{flex: 1}}>
            <Text style={{color: palette.text, fontSize: 17, fontWeight: '900'}}>Transactions</Text>
            <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>{filters.sort.toLowerCase()} first · {filtered.length} shown</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => nav.open('Expense')}
            style={{flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: palette.soft,
              paddingHorizontal: 11, height: 33, borderRadius: 10}}>
            <CirclePlus color={palette.primary} size={16}/>
            <Text style={{color: palette.primary, fontSize: 12, fontWeight: '800'}}>Add expense</Text>
          </Pressable>
        </View>
      </>}
      renderSectionHeader={({section}) => <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 7, marginBottom: 8, paddingHorizontal: 2}}>
        <Text style={{color: palette.muted, fontSize: 11, fontWeight: '800'}}>
          {section.key === today ? `TODAY · ${displayDate(section.title)}` : byAmount ? section.title.toUpperCase() : displayDate(section.title)}
        </Text>
        {!byAmount && <Text style={{color: palette.muted, fontSize: 11, fontWeight: '700'}}>{money(section.total)}</Text>}
      </View>}
      renderItem={({item}) => <ExpenseCard expense={item} showDate={byAmount}/>}
      ListEmptyComponent={<View style={{backgroundColor: palette.card, borderRadius: 19, borderWidth: 1,
        borderColor: palette.border, padding: 24, alignItems: 'center', marginTop: 11}}>
        <View style={{width: 50, height: 50, borderRadius: 16, backgroundColor: palette.soft,
          alignItems: 'center', justifyContent: 'center', marginBottom: 12}}>
          <ReceiptText color={palette.primary} size={23}/>
        </View>
        <Text style={{color: palette.text, fontSize: 16, fontWeight: '900'}}>
          {expenses.length ? 'No matching expenses' : 'No expenses yet'}
        </Text>
        <Text style={{color: palette.muted, fontSize: 12, textAlign: 'center', marginTop: 5}}>
          {expenses.length ? 'Try another search or clear your filters.' : 'Add your first expense to start tracking.'}
        </Text>
        <Pressable accessibilityRole="button" onPress={expenses.length ? resetFilters : () => nav.open('Expense')}
          style={{backgroundColor: palette.soft, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 11, marginTop: 15}}>
          <Text style={{color: palette.primary, fontSize: 12, fontWeight: '800'}}>
            {expenses.length ? 'Clear filters' : 'Add expense'}
          </Text>
        </Pressable>
      </View>}
    />
    <FilterSheet visible={filtersOpen} value={draft} categories={categories} onChange={setDraft}
      onApply={applyFilters} onClose={() => setFiltersOpen(false)}/>
  </>;
}

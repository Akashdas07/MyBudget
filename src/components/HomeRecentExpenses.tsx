import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {Expense} from '../types';
import {usePalette} from '../theme/theme';
import {displayDate, money} from '../utils/finance';

export function HomeRecentExpenses({expenses, onEdit}: {expenses: Expense[]; onEdit: (id: number) => void}) {
  const palette = usePalette();
  return <View style={{backgroundColor: palette.card, borderColor: palette.border, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 3, marginBottom: 16}}>
    {expenses.length === 0 ? <Text style={{color: palette.muted, textAlign: 'center', paddingVertical: 18}}>No expenses yet. Add your first one below.</Text>
      : expenses.map((expense, index) => <Pressable
        key={expense.id}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${expense.name}, ${money(expense.amountInMinorUnits)}`}
        onPress={() => onEdit(expense.id)}
        style={{minHeight: 62, flexDirection: 'row', alignItems: 'center', borderBottomWidth: index === expenses.length - 1 ? 0 : 1, borderBottomColor: palette.border}}>
        <View style={{height: 38, width: 38, borderRadius: 12, backgroundColor: expense.categoryColor + '22', justifyContent: 'center', alignItems: 'center', marginRight: 10}}>
          <Text style={{fontSize: 19}}>{expense.categoryIcon}</Text>
        </View>
        <View style={{flex: 1, minWidth: 0}}>
          <Text numberOfLines={1} style={{color: palette.text, fontSize: 14, fontWeight: '800'}}>{expense.name}</Text>
          <Text numberOfLines={1} style={{color: palette.muted, fontSize: 11, marginTop: 3}}>{expense.categoryName} · {displayDate(expense.expenseDate)}</Text>
        </View>
        <View style={{alignItems: 'flex-end', marginLeft: 8, maxWidth: 115}}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{color: palette.expense, fontSize: 14, fontWeight: '800'}}>−{money(expense.amountInMinorUnits)}</Text>
          <Text style={{color: palette.primary, fontSize: 11, fontWeight: '800', marginTop: 4}}>Edit  ›</Text>
        </View>
      </Pressable>)}
  </View>;
}

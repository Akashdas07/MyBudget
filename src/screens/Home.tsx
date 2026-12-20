import React from 'react';
import {Pressable, Text, View} from 'react-native';
import {CalendarDays, CalendarRange, Menu, Plus} from 'lucide-react-native';
import {useAppNav} from '../navigation/Navigation';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {Heading, Link, Page} from '../components/UI';
import {HomeSpendingChart} from '../components/HomeSpendingChart';
import {HomeRecentExpenses} from '../components/HomeRecentExpenses';
import {ProfilePhoto} from '../components/ProfilePhoto';
import {between, localDate, money, monthBounds, startOfWeek, sum, utilization} from '../utils/finance';

export function HomeScreen() {
  const nav = useAppNav();
  const palette = usePalette();
  const {expenses, categories, budgets, profile} = useBudgetStore();
  const today = localDate();
  const todaySpent = sum(between(expenses, today, today));
  const weekSpent = sum(between(expenses, startOfWeek(today), today));
  const monthSpent = sum(between(expenses, monthBounds(today)[0], today));
  const dailyBudget = budgets.find(budget => budget.budgetType === 'daily')?.amountInMinorUnits;
  const monthlyBudget = budgets.find(budget => budget.budgetType === 'monthly')?.amountInMinorUnits;
  const overBudget = dailyBudget !== undefined && todaySpent >= dailyBudget;
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const name = profile?.name?.split(' ')[0] || 'friend';
  const progress = dailyBudget ? Math.min(100, utilization(todaySpent, dailyBudget) || 0) : 0;

  return <View style={{flex: 1, backgroundColor: palette.background}}><Page>
    <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 22, gap: 12}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open menu" onPress={nav.menu}
        style={{width: 44, height: 44, borderRadius: 14, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, alignItems: 'center', justifyContent: 'center'}}>
        <Menu color={palette.text} size={22} strokeWidth={2.2}/>
      </Pressable>
      <View style={{flex: 1}}>
        <Text style={{color: palette.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.3}}>
          {new Date().toLocaleDateString('en-IN', {weekday: 'long', day: 'numeric', month: 'long'}).toUpperCase()}
        </Text>
        <Text numberOfLines={1} style={{color: palette.text, fontSize: 22, fontWeight: '900', marginTop: 3}}>{greeting}, {name}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => nav.open('Settings')}
        style={{width: 44, height: 44, borderRadius: 22, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center'}}>
        <ProfilePhoto value={profile?.profileImagePath} name={name} size={44} backgroundColor={palette.soft} color={palette.primary}/>
      </Pressable>
    </View>

    <View style={{borderRadius: 26, backgroundColor: overBudget ? '#AD4A52' : '#126F60', padding: 23, marginBottom: 24, overflow: 'hidden'}}>
      <View pointerEvents="none" style={{position: 'absolute', width: 200, height: 200, right: -86, top: -83, borderRadius: 100, borderWidth: 35, borderColor: '#FFFFFF16'}}/>
      <View pointerEvents="none" style={{position: 'absolute', width: 126, height: 126, right: 5, top: 58, borderRadius: 63, borderWidth: 1, borderColor: '#FFFFFF22'}}/>
      <Text style={{color: '#D6F2E9', fontWeight: '800', fontSize: 11, letterSpacing: 1.6}}>TODAY'S BALANCE</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{color: '#FFFFFF', fontSize: dailyBudget ? 38 : 27, fontWeight: '900', marginTop: 10}}>
        {dailyBudget ? money(dailyBudget - todaySpent) : 'Set your daily budget'}
      </Text>
      <Text style={{color: '#E2F4EE', fontSize: 13, marginTop: 5}}>
        {dailyBudget ? overBudget ? 'Your daily limit has been reached' : 'Available to spend today' : 'A simple plan makes spending clearer'}
      </Text>
      {dailyBudget ? <>
        <View style={{height: 6, backgroundColor: '#FFFFFF47', borderRadius: 4, marginTop: 23, overflow: 'hidden'}}>
          <View style={{height: 6, width: `${progress}%`, backgroundColor: '#D0F8DC', borderRadius: 4}}/>
        </View>
        <Text style={{color: '#E2F4EE', fontSize: 11, marginTop: 6}}>{utilization(todaySpent, dailyBudget)}% of your daily budget used</Text>
      </> : <Pressable accessibilityRole="button" onPress={() => nav.open('Budget Settings')} style={{alignSelf: 'flex-start', marginTop: 20, paddingHorizontal: 15, paddingVertical: 9, borderRadius: 10, backgroundColor: '#FFFFFF26'}}>
        <Text style={{color: '#FFFFFF', fontWeight: '800'}}>Set budget  →</Text>
      </Pressable>}
      <View style={{height: 1, backgroundColor: '#FFFFFF2E', marginTop: 20, marginBottom: 15}}/>
      <View style={{flexDirection: 'row'}}>
        <View style={{flex: 1}}><Text style={{color: '#C9EBDF', fontSize: 12}}>Spent today</Text><Text style={{color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 4}}>{money(todaySpent)}</Text></View>
        <View style={{width: 1, backgroundColor: '#FFFFFF2E', marginHorizontal: 18}}/>
        <View style={{flex: 1}}><Text style={{color: '#C9EBDF', fontSize: 12}}>Daily limit</Text><Text style={{color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 4}}>{dailyBudget ? money(dailyBudget) : 'Not set'}</Text></View>
      </View>
    </View>

    <Heading>At a glance</Heading>
    <View style={{flexDirection: 'row', gap: 12, marginBottom: 10}}>
      <Pressable accessibilityRole="button" onPress={() => nav.open('Weekly Expenses')} style={{flex: 1, minWidth: 0, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, borderRadius: 21, padding: 17}}>
        <CalendarDays color={palette.primary} size={22} strokeWidth={2.1}/>
        <Text style={{color: palette.muted, fontSize: 12, marginTop: 10}}>This week</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{color: palette.text, fontSize: 21, fontWeight: '900', marginTop: 4}}>{money(weekSpent)}</Text>
        <Text style={{color: palette.primary, fontSize: 11, fontWeight: '800', marginTop: 12}}>View report  →</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => nav.open('Monthly Expenses')} style={{flex: 1, minWidth: 0, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, borderRadius: 21, padding: 17}}>
        <CalendarRange color={palette.primary} size={22} strokeWidth={2.1}/>
        <Text style={{color: palette.muted, fontSize: 12, marginTop: 10}}>This month</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit style={{color: palette.text, fontSize: 21, fontWeight: '900', marginTop: 4}}>{money(monthSpent)}</Text>
        <Text style={{color: monthlyBudget && monthSpent >= monthlyBudget ? palette.expense : palette.primary, fontSize: 11, fontWeight: '800', marginTop: 12}}>
          {monthlyBudget ? `${money(monthlyBudget - monthSpent)} left` : 'View report  →'}
        </Text>
      </Pressable>
    </View>

    <HomeSpendingChart expenses={expenses} categories={categories}/>
    <Heading right={<Link title="View all  →" onPress={() => nav.open('All Expenses')}/>}>Recent expenses</Heading>
    <HomeRecentExpenses expenses={expenses.slice(0, 5)} onEdit={id => nav.open('Expense', {id})}/>
  </Page>
    <View pointerEvents="box-none" style={{position: 'absolute', bottom: 14, left: 0, right: 0, alignItems: 'center'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Add New Expense" onPress={() => nav.open('Expense')}
        style={{minHeight: 48, paddingHorizontal: 24, borderRadius: 24, backgroundColor: palette.primary, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', shadowColor: '#102D28', shadowOpacity: 0.22, shadowRadius: 12, shadowOffset: {width: 0, height: 6}, elevation: 6}}>
        <Plus color="#FFFFFF" size={19} strokeWidth={2.5}/>
        <Text style={{color: '#FFFFFF', fontSize: 15, fontWeight: '900'}}>Add New Expense</Text>
      </Pressable>
    </View>
  </View>;
}

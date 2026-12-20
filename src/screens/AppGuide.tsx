import React, {useState} from 'react';
import {Alert, Pressable, ScrollView, StatusBar, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Calculator, CalendarDays, CalendarRange, ChartColumn, Pencil, Plus, Tags, UserRound, type LucideIcon} from 'lucide-react-native';

const steps: {title: string; detail: string; hint: string; icon: LucideIcon; tags: string[]}[] = [
  {title: 'Add your first expense', detail: 'Tap Add New Expense on Home. Enter a name and amount, then choose an expense category from the dropdown before saving.', hint: 'A category keeps your reports organized.', icon: Plus, tags: ['Add expense', 'Choose category']},
  {title: 'See your last seven days', detail: 'The Home graph shows what you spent each day. Tap a bar to read that day’s amount and spot your busiest days.', hint: 'The total above the graph is spending for the selected view.', icon: ChartColumn, tags: ['Home graph', 'Tap a bar']},
  {title: 'Check weekly and monthly spending', detail: 'Tap the week or month cards on Home, or open their reports from the menu to see totals and trends.', hint: 'Your monthly budget appears alongside monthly spending.', icon: CalendarDays, tags: ['Weekly', 'Monthly']},
  {title: 'Pick a date range', detail: 'Open Custom Date Range from the menu, set the From and To dates, then apply the filter to explore that period.', hint: 'You can narrow the results by category too.', icon: CalendarRange, tags: ['From date', 'To date']},
  {title: 'Keep records tidy', detail: 'Open All Expenses to edit or delete a purchase. Use Manage Expense Types to add, rename, or organize categories.', hint: 'Your saved expenses remain available offline.', icon: Pencil, tags: ['Edit expense', 'Manage types']},
  {title: 'More tools when you need them', detail: 'Use Calculator for quick totals and send a result to a new expense. Open Profile to edit your name, photo, budget, and app preferences.', hint: 'You can reopen this guide from Profile at any time.', icon: Calculator, tags: ['Calculator', 'Profile']},
];

export function AppGuide({onFinish, onSkip}: {onFinish: () => Promise<void> | void; onSkip: () => Promise<void> | void}) {
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const step = steps[index];
  const Icon = step.icon;

  async function complete(skip: boolean) {
    if (busy) return;
    setBusy(true);
    try { await (skip ? onSkip() : onFinish()); }
    catch (error) { Alert.alert('Could not finish guide', String(error)); }
    finally { setBusy(false); }
  }

  return <View style={{flex: 1, backgroundColor: '#F6F8F5', paddingTop: insets.top, paddingBottom: insets.bottom}}>
    <StatusBar barStyle="dark-content" backgroundColor="#F6F8F5"/>
    <View style={{paddingHorizontal: 22, paddingTop: 18, paddingBottom: 14}}>
      <Text style={{color: '#167D6B', fontSize: 11, fontWeight: '900', letterSpacing: 1.6}}>MYBUDGET GUIDE</Text>
      <Text style={{color: '#18322E', fontSize: 24, fontWeight: '900', marginTop: 3}}>Make every rupee clearer</Text>
      <View style={{flexDirection: 'row', gap: 5, marginTop: 17}}>
        {steps.map((_, position) => <View key={position} style={{flex: 1, height: 5, borderRadius: 4, backgroundColor: position <= index ? '#167D6B' : '#DCEAE4'}}/>)}
      </View>
    </View>

    <ScrollView contentContainerStyle={{paddingHorizontal: 22, paddingTop: 12, paddingBottom: 20, flexGrow: 1, justifyContent: 'center'}} showsVerticalScrollIndicator={false}>
      <View style={{backgroundColor: '#FFFFFF', borderRadius: 28, borderWidth: 1, borderColor: '#E5EEEA', padding: 23, overflow: 'hidden'}}>
        <View pointerEvents="none" style={{position: 'absolute', width: 145, height: 145, right: -56, top: -64, borderRadius: 73, borderWidth: 25, borderColor: '#E8F5EF'}}/>
        <View style={{height: 72, width: 72, borderRadius: 23, backgroundColor: '#E8F5EF', alignItems: 'center', justifyContent: 'center'}}>
          <Icon color="#167D6B" size={34} strokeWidth={2.1}/>
        </View>
        <Text style={{color: '#167D6B', fontSize: 11, fontWeight: '900', letterSpacing: 1.4, marginTop: 24}}>STEP {index + 1} OF {steps.length}</Text>
        <Text style={{color: '#18322E', fontSize: 26, fontWeight: '900', marginTop: 8}}>{step.title}</Text>
        <Text style={{color: '#607B74', fontSize: 15, lineHeight: 23, marginTop: 12}}>{step.detail}</Text>
        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 20}}>
          {step.tags.map(tag => <View key={tag} style={{backgroundColor: '#E8F5EF', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 7}}><Text style={{color: '#167D6B', fontWeight: '800', fontSize: 11}}>{tag}</Text></View>)}
        </View>
        <View style={{height: 1, backgroundColor: '#E9EFEC', marginTop: 23, marginBottom: 17}}/>
        <View style={{flexDirection: 'row', gap: 9, alignItems: 'flex-start'}}>
          <Tags color="#167D6B" size={16} strokeWidth={2} style={{marginTop: 2}}/>
          <Text style={{color: '#607B74', fontSize: 12, lineHeight: 18, flex: 1}}>{step.hint}</Text>
        </View>
      </View>
      {index === 5 && <View style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7, marginTop: 18}}>
        <UserRound color="#7B918B" size={15}/><Text style={{color: '#7B918B', fontSize: 12}}>Ready to make myBudget yours</Text>
      </View>}
    </ScrollView>

    <View style={{paddingHorizontal: 22, paddingTop: 12, paddingBottom: 12, borderTopWidth: 1, borderColor: '#E5EEEA', backgroundColor: '#FFFFFF'}}>
      <View style={{flexDirection: 'row', gap: 9}}>
        <Pressable accessibilityRole="button" disabled={index === 0 || busy} onPress={() => setIndex(value => value - 1)}
          style={{height: 50, minWidth: 78, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#E8F5EF', opacity: index === 0 ? 0.45 : 1}}>
          <Text style={{color: '#167D6B', fontWeight: '800'}}>Back</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => index === steps.length - 1 ? complete(false) : setIndex(value => value + 1)}
          style={{height: 50, flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#167D6B'}}>
          <Text style={{color: '#FFFFFF', fontWeight: '900', fontSize: 15}}>{index === steps.length - 1 ? 'Finish' : 'Next'}</Text>
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => complete(true)} style={{alignItems: 'center', paddingTop: 12, paddingBottom: 3}}>
        <Text style={{color: '#7B918B', fontSize: 12, fontWeight: '800'}}>Skip guide</Text>
      </Pressable>
    </View>
  </View>;
}

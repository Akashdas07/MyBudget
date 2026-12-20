import React, {createContext, useContext, useMemo, useState} from 'react';
import {Pressable, ScrollView, Text, View, useColorScheme} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {NavigationContainer, DarkTheme, DefaultTheme} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {ArrowLeft, CalendarClock, CalendarDays, CalendarRange, Calculator, ChartPie, ChevronRight, CircleUserRound, DatabaseBackup, House, ReceiptText, Settings2, Tags, WalletCards, type LucideIcon} from 'lucide-react-native';
import {useBudgetStore} from '../store/budgetStore';
import {AllExpensesScreen, ExpenseFormScreen} from '../screens/Expenses';
import {HomeScreen} from '../screens/Home';
import {WeeklyScreen, MonthlyScreen, CategoryReportScreen, RangeScreen} from '../screens/Reports';
import {CategoriesScreen, BudgetsScreen, ProfileScreen, BackupScreen} from '../screens/Settings';
import {CalculatorScreen} from '../screens/Calculator';
import {colors, usePalette} from '../theme/theme';

export type RouteName = 'All Expenses' | 'Weekly Expenses' | 'Monthly Expenses' | 'Category-wise Expenses' | 'Custom Date Range' | 'Manage Expense Types' | 'Budget Settings' | 'Backup and Restore' | 'Settings' | 'Expense';
type Route = {name: RouteName; params?: {id?: number; amount?: number}};
type NavigationActions = {open: (name: RouteName, params?: Route['params']) => void; back: () => void; menu: () => void};
const AppNav = createContext<NavigationActions>({open: () => {}, back: () => {}, menu: () => {}});
export const useAppNav = () => useContext(AppNav);
const Tab = createBottomTabNavigator();
type MenuItem = {label: string; name: RouteName | null; icon: LucideIcon};
const menuSections: {title: string; items: MenuItem[]}[] = [
  {title: 'OVERVIEW', items: [
    {label: 'Dashboard', name: null, icon: House},
    {label: 'All Expenses', name: 'All Expenses', icon: ReceiptText},
  ]},
  {title: 'REPORTS', items: [
    {label: 'Weekly Expenses', name: 'Weekly Expenses', icon: CalendarDays},
    {label: 'Monthly Expenses', name: 'Monthly Expenses', icon: CalendarRange},
    {label: 'Category-wise Expenses', name: 'Category-wise Expenses', icon: ChartPie},
    {label: 'Custom Date Range', name: 'Custom Date Range', icon: CalendarClock},
  ]},
  {title: 'MANAGE', items: [
    {label: 'Manage Expense Types', name: 'Manage Expense Types', icon: Tags},
    {label: 'Budget Settings', name: 'Budget Settings', icon: WalletCards},
    {label: 'Backup and Restore', name: 'Backup and Restore', icon: DatabaseBackup},
    {label: 'Settings', name: 'Settings', icon: Settings2},
  ]},
];
function Tabs({bottomInset}: {bottomInset: number}) {
  const palette = usePalette();
  return <Tab.Navigator screenOptions={({route}) => ({headerShown: false, tabBarActiveTintColor: palette.primary, tabBarInactiveTintColor: palette.muted, tabBarStyle: {backgroundColor: palette.card, borderTopColor: palette.border, height: 58 + bottomInset, paddingBottom: Math.max(6, bottomInset)}, tabBarLabelStyle: {fontSize: 11, fontWeight: '700'}, tabBarIcon: ({color, focused}) => route.name === 'Home'
    ? <House color={color} size={22} strokeWidth={focused ? 2.5 : 2}/>
    : route.name === 'Calculator'
      ? <Calculator color={color} size={22} strokeWidth={focused ? 2.5 : 2}/>
      : <CircleUserRound color={color} size={22} strokeWidth={focused ? 2.5 : 2}/>})}>
    <Tab.Screen name="Home" component={HomeScreen}/><Tab.Screen name="Calculator" component={CalculatorScreen}/><Tab.Screen name="Profile" component={ProfileScreen}/>
  </Tab.Navigator>;
}
function RoutedScreen({route}: {route: Route}) {
  switch (route.name) {
    case 'Expense': return <ExpenseFormScreen id={route.params?.id} amount={route.params?.amount}/>;
    case 'All Expenses': return <AllExpensesScreen/>;
    case 'Weekly Expenses': return <WeeklyScreen/>;
    case 'Monthly Expenses': return <MonthlyScreen/>;
    case 'Category-wise Expenses': return <CategoryReportScreen/>;
    case 'Custom Date Range': return <RangeScreen/>;
    case 'Manage Expense Types': return <CategoriesScreen/>;
    case 'Budget Settings': return <BudgetsScreen/>;
    case 'Backup and Restore': return <BackupScreen/>;
    case 'Settings': return <ProfileScreen/>;
  }
}
export function Navigation() {
  const insets = useSafeAreaInsets();
  const [stack,setStack] = useState<Route[]>([]);
  const [drawer,setDrawer] = useState(false);
  const profile = useBudgetStore(s => s.profile);
  const scheme = useColorScheme();
  const dark = profile?.theme === 'dark' || (profile?.theme === 'system' && scheme === 'dark');
  const palette = dark ? colors.dark : colors.light;
  const actions = useMemo<NavigationActions>(() => ({
    open: (name, params) => {setDrawer(false); setStack(s => [...s,{name,params}]);},
    back: () => setStack(s => s.slice(0,-1)),
    menu: () => setDrawer(v => !v),
  }),[]);
  const current = stack[stack.length - 1];
  return <AppNav.Provider value={actions}>
    <NavigationContainer theme={dark ? DarkTheme : DefaultTheme}>
      <View style={{flex:1,backgroundColor:palette.background,paddingTop:insets.top,paddingBottom:current?insets.bottom:0}}>
        {current ? <><View style={{height:58,flexDirection:'row',alignItems:'center',paddingHorizontal:18,borderBottomWidth:1,borderColor:palette.border,backgroundColor:palette.card}}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={actions.back} style={{width:42, height:42, justifyContent:'center'}}><ArrowLeft color={palette.text} size={22} strokeWidth={2.2}/></Pressable>
          <Text style={{fontSize:18,fontWeight:'800',color:palette.text,flex:1}}>{current.name === 'Expense' ? current.params?.id ? 'Edit expense' : 'Add expense' : current.name}</Text>
        </View><RoutedScreen route={current}/></> : <Tabs bottomInset={insets.bottom}/>}
        {drawer && <View style={{position:'absolute',top:0,bottom:0,left:0,right:0,flexDirection:'row',backgroundColor:'#0008'}}>
          <View style={{width:'82%',backgroundColor:palette.card,paddingTop:insets.top+18}}>
            <View style={{paddingHorizontal:20,paddingBottom:20,flexDirection:'row',alignItems:'center',gap:12,borderBottomWidth:1,borderColor:palette.border}}>
              <View style={{width:43,height:43,borderRadius:14,backgroundColor:palette.soft,alignItems:'center',justifyContent:'center'}}><WalletCards color={palette.primary} size={23} strokeWidth={2.2}/></View>
              <View><Text style={{color:palette.text,fontWeight:'900',fontSize:20}}>My Budget</Text><Text style={{color:palette.muted,fontSize:12,marginTop:2}}>Your money, clearly.</Text></View>
            </View>
            <ScrollView contentContainerStyle={{paddingHorizontal:12,paddingTop:8,paddingBottom:insets.bottom+20}}>
              {menuSections.map(section => <View key={section.title} style={{marginTop:14}}>
                <Text style={{color:palette.muted,fontSize:10,fontWeight:'800',letterSpacing:1.5,marginHorizontal:12,marginBottom:8}}>{section.title}</Text>
                {section.items.map(({label,name,icon:Icon}) => {
                  const active = name ? current?.name === name : !current;
                  return <Pressable key={label} accessibilityRole="button" accessibilityState={{selected:active}}
                    onPress={() => {setDrawer(false); if (name) actions.open(name); else setStack([]);}}
                    style={{flexDirection:'row',alignItems:'center',minHeight:56,paddingHorizontal:10,borderRadius:14,backgroundColor:active?palette.soft:'transparent'}}>
                    <View style={{width:36,height:36,borderRadius:11,alignItems:'center',justifyContent:'center',backgroundColor:active?palette.card:palette.soft}}>
                      <Icon color={palette.primary} size={19} strokeWidth={2.1}/>
                    </View>
                    <Text numberOfLines={1} style={{flex:1,color:palette.text,fontSize:14,fontWeight:active?'800':'600',marginLeft:12}}>{label}</Text>
                    <ChevronRight color={palette.muted} size={15} strokeWidth={1.8}/>
                  </Pressable>;
                })}
              </View>)}
            </ScrollView>
          </View><Pressable accessibilityRole="button" accessibilityLabel="Close menu" style={{flex:1}} onPress={() => setDrawer(false)}/>
        </View>}
      </View>
    </NavigationContainer>
  </AppNav.Provider>;
}

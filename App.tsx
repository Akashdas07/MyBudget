import React, { useEffect,  useState } from 'react';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, View, Text, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BarChart2, ReceiptText, Calculator as CalcIcon } from 'lucide-react-native';

import { initDatabase } from './src/db/database';
import { useBudgetStore } from './src/store/useBudgetStore';
import { ExpenseForm } from './src/components/ExpenseForm';
import { ExpenseList } from './src/components/ExpenseList';
import { Analytics } from './src/components/Analytics';
import { Calculator } from './src/components/Calculator';
import { AppFooter } from './src/components/AppFooter';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppGuide } from './src/components/AppGuide';

const Tab = createBottomTabNavigator();

// --- Screen Wrappers for Consistent Spacing & Branding ---

const GraphScreen = () => (
  <SafeAreaView style={styles.screenContainer}>
    <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.headerSection}>
        <Text style={styles.greeting}>Financial Insights</Text>
        <Text style={styles.subGreeting}>Track your spending patterns</Text>
      </View>
      <Analytics />
      <AppFooter />
    </ScrollView>
  </SafeAreaView>
);

const ExpensesScreen = () => (
  <SafeAreaView style={styles.screenContainer}>
    <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
    <ScrollView 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.headerSection}>
        <Text style={styles.greeting}>Daily Expenses</Text>
        <Text style={styles.subGreeting}>Keep your budget on track</Text>
      </View>
      <ExpenseForm />
      <ExpenseList />
      <AppFooter />
    </ScrollView>
  </SafeAreaView>
);

const CalculatorScreen = () => (
  <SafeAreaView style={styles.screenContainer}>
    <StatusBar barStyle="dark-content" backgroundColor="#F2F4F8" />
    <Calculator />
  </SafeAreaView>
);

const App = () => {
  const [showGuide, setShowGuide] = useState(false);
  const loadExpenses = useBudgetStore((state) => state.loadExpenses);

  useEffect(() => {
    const setup = async () => {
      await initDatabase();
      await loadExpenses();

      // Check if user has seen the guide
      const hasSeenGuide = await AsyncStorage.getItem('HAS_SEEN_GUIDE');
      if (!hasSeenGuide) {
        setShowGuide(true);
      }
    };
    setup();
  }, []);

  const finishGuide = async () => {
    await AsyncStorage.setItem('HAS_SEEN_GUIDE', 'true');
    setShowGuide(false);
  };


  return (
    <NavigationContainer>
      <AppGuide visible={showGuide} onFinish={finishGuide} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#0072CE',
          tabBarInactiveTintColor: '#94A3B8',
          tabBarStyle: styles.tabBarStyle,
          tabBarLabelStyle: styles.tabBarLabelStyle,
          tabBarIcon: ({ focused, color }) => {
            const size = 22;
            if (route.name === 'Graph') return <BarChart2 size={size} color={color} strokeWidth={focused ? 2.5 : 1.5} />;
            if (route.name === 'Expenses') return <ReceiptText size={size} color={color} strokeWidth={focused ? 2.5 : 1.5} />;
            if (route.name === 'Calculator') return <CalcIcon size={size} color={color} strokeWidth={focused ? 2.5 : 1.5} />;
          },
        })}
      >
        <Tab.Screen name="Expenses" component={ExpensesScreen} options={{ tabBarLabel: 'Logs' }} />
        <Tab.Screen name="Graph" component={GraphScreen} options={{ tabBarLabel: 'Stats' }} />
        <Tab.Screen name="Calculator" component={CalculatorScreen} options={{ tabBarLabel: 'Tools' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  screenContainer: { 
    flex: 1, 
    backgroundColor: '#F8F9FA'
  },
  scrollContent: { 
    paddingHorizontal: 20, 
    paddingTop: 20,
    paddingBottom: 100 // Space for the floating tab bar
  },
  headerSection: {
    marginBottom: 20,
    paddingLeft: 5,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  subGreeting: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  // --- Modern Tab Bar Styles ---
  tabBarStyle: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    elevation: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    height: 65,
    paddingBottom: Platform.OS === 'ios' ? 0 : 10,
    paddingTop: 10,
    borderTopWidth: 0, // Remove default border
    shadowColor: '#0072CE',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
  },
  tabBarLabelStyle: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 5,
  },
});

export default App;
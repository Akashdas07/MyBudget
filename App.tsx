/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect} from 'react';
import {ActivityIndicator, ImageBackground, StatusBar, Text, View, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {Navigation} from './src/navigation/Navigation';
import {useBudgetStore} from './src/store/budgetStore';
import {Onboarding} from './src/screens/Onboarding';
import {AppGuide} from './src/screens/AppGuide';

export default function App() {
  const initialize = useBudgetStore(s => s.initialize);
  const ready = useBudgetStore(s => s.ready);
  const error = useBudgetStore(s => s.error);
  const onboardingStage = useBudgetStore(s => s.onboardingStage);
  const guideOpen = useBudgetStore(s => s.guideOpen);
  const closeGuide = useBudgetStore(s => s.closeGuide);
  const theme = useBudgetStore(s => s.profile?.theme);
  const system = useColorScheme();
  const dark = theme === 'dark' || (theme === 'system' && system === 'dark');
  useEffect(() => { initialize(); }, [initialize]);
  return <GestureHandlerRootView style={{flex: 1, backgroundColor: dark ? '#0E1A1B' : '#F6F8F5'}}><SafeAreaProvider>
    <StatusBar barStyle={!ready || (ready && onboardingStage === 'welcome') || (onboardingStage === 'complete' && dark && !guideOpen) ? 'light-content' : 'dark-content'}
      backgroundColor={!ready || (ready && onboardingStage === 'welcome') ? '#062D3A' : onboardingStage === 'complete' && dark && !guideOpen ? '#0E1A1B' : '#F6F8F5'} />
    {!ready ? <ImageBackground source={require('./src/assets/mybudget-splash.png')} resizeMode="cover" style={{flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 54}}>
      <ActivityIndicator size="small" color="#FFFFFF" />
      {error ? <Text style={{marginTop: 16, color: '#FFFFFF', paddingHorizontal: 24, textAlign: 'center'}}>{error}</Text> : null}
    </ImageBackground> : onboardingStage !== 'complete' ? <Onboarding/> : <View style={{flex: 1}}>
      <Navigation/>
      {guideOpen && <View style={{position: 'absolute', top: 0, bottom: 0, left: 0, right: 0}}><AppGuide onFinish={closeGuide} onSkip={closeGuide}/></View>}
    </View>}
  </SafeAreaProvider></GestureHandlerRootView>;
}

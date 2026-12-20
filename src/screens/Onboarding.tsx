import React, {useState} from 'react';
import {Alert, ImageBackground, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, Text, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ArrowRight, Camera, Check, WalletCards} from 'lucide-react-native';
import {chooseProfilePhoto, ProfilePhoto} from '../components/ProfilePhoto';
import {saveBudget, saveProfile} from '../database/database';
import {useBudgetStore} from '../store/budgetStore';
import {parseMoney} from '../utils/finance';
import {AppGuide} from './AppGuide';

export function Onboarding() {
  const insets = useSafeAreaInsets();
  const {onboardingStage, setOnboardingStage, refresh} = useBudgetStore();
  const [phase, setPhase] = useState<'welcome' | 'profile'>('welcome');
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [busy, setBusy] = useState(false);

  async function choosePhoto() {
    try { const selected = await chooseProfilePhoto(); if (selected) setPhoto(selected); }
    catch (error) { Alert.alert('Photo unavailable', String(error)); }
  }

  async function saveSetup() {
    const cleanName = name.trim();
    if (!cleanName) return Alert.alert('Enter your name', 'Your name helps make myBudget yours.');
    const amount = monthlyBudget.trim() ? parseMoney(monthlyBudget) : null;
    if (monthlyBudget.trim() && !amount) return Alert.alert('Check monthly budget', 'Enter a positive amount with up to two decimal places.');
    if (busy) return;
    setBusy(true);
    try {
      await saveProfile({name: cleanName, profileImagePath: photo});
      if (amount) await saveBudget('monthly', amount);
      await refresh();
      await setOnboardingStage('guide');
    } catch (error) {
      Alert.alert('Could not save profile', String(error));
    } finally { setBusy(false); }
  }

  if (onboardingStage === 'guide') {
    const complete = () => setOnboardingStage('complete');
    return <AppGuide onFinish={complete} onSkip={complete}/>;
  }

  if (phase === 'welcome') return <><StatusBar barStyle="light-content" backgroundColor="#062D3A"/><ImageBackground source={require('../assets/mybudget-splash.png')} resizeMode="cover"
    style={{flex: 1, justifyContent: 'flex-end', paddingTop: insets.top, paddingBottom: insets.bottom + 24, paddingHorizontal: 24}}>
    <Text style={{color: '#FFFFFF', fontSize: 11, fontWeight: '900', letterSpacing: 2}}>WELCOME TO</Text>
    <Text style={{color: '#FFFFFF', fontSize: 42, fontWeight: '900', marginTop: 3}}>myBudget</Text>
    <Text style={{color: '#E3F7FF', fontSize: 15, lineHeight: 22, marginTop: 5, marginBottom: 25}}>Your money, clearly. Start with a simple plan that stays on your device.</Text>
    <Pressable accessibilityRole="button" onPress={() => setPhase('profile')}
      style={{height: 55, borderRadius: 17, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9}}>
      <Text style={{color: '#07564D', fontSize: 16, fontWeight: '900'}}>Get started</Text><ArrowRight color="#07564D" size={20} strokeWidth={2.4}/>
    </Pressable>
  </ImageBackground></>;

  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{flex: 1, backgroundColor: '#F6F8F5', paddingTop: insets.top, paddingBottom: insets.bottom}}>
    <StatusBar barStyle="dark-content" backgroundColor="#F6F8F5"/>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding: 20, paddingBottom: 30, flexGrow: 1}}>
      <View style={{backgroundColor: '#126F60', borderRadius: 25, padding: 22, overflow: 'hidden', marginBottom: 21}}>
        <View pointerEvents="none" style={{position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 25, borderColor: '#FFFFFF13', right: -58, top: -71}}/>
        <WalletCards color="#BCEADB" size={29} strokeWidth={2}/>
        <Text style={{color: '#BCEADB', fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginTop: 15}}>A SPACE JUST FOR YOU</Text>
        <Text style={{color: '#FFFFFF', fontSize: 27, fontWeight: '900', marginTop: 5}}>Set up your profile</Text>
        <Text style={{color: '#D2F0E6', fontSize: 13, lineHeight: 19, marginTop: 5}}>A name is all you need to begin. The rest is optional.</Text>
      </View>

      <View style={{backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9EFEC', borderRadius: 23, padding: 19}}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 21}}>
          <ProfilePhoto value={photo} name={name} size={65} backgroundColor="#E8F5EF" color="#167D6B"/>
          <View style={{flex: 1}}>
            <Text style={{color: '#18322E', fontSize: 14, fontWeight: '800'}}>Profile photo</Text>
            <Pressable accessibilityRole="button" onPress={choosePhoto} style={{flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7}}>
              <Camera color="#167D6B" size={16}/><Text style={{color: '#167D6B', fontWeight: '800', fontSize: 12}}>{photo ? 'Change photo' : 'Choose photo (optional)'}</Text>
            </Pressable>
            {photo && <Pressable accessibilityRole="button" onPress={() => setPhoto(null)} style={{paddingTop: 5}}><Text style={{color: '#7B918B', fontSize: 11}}>Remove photo</Text></Pressable>}
          </View>
        </View>
        <Text style={{color: '#7B918B', fontSize: 11, fontWeight: '900', letterSpacing: 1}}>YOUR NAME *</Text>
        <TextInput value={name} onChangeText={setName} placeholder="What should we call you?" placeholderTextColor="#8AA39B" autoCapitalize="words" returnKeyType="done"
          style={{height: 51, backgroundColor: '#F6F8F5', borderWidth: 1, borderColor: '#E9EFEC', borderRadius: 14, color: '#18322E', paddingHorizontal: 14, fontSize: 15, marginTop: 8}}/>
        <Text style={{color: '#7B918B', fontSize: 11, fontWeight: '900', letterSpacing: 1, marginTop: 20}}>MONTHLY BUDGET (OPTIONAL)</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: '#F6F8F5', borderWidth: 1, borderColor: '#E9EFEC', borderRadius: 14, marginTop: 8}}>
          <Text style={{color: '#167D6B', fontSize: 18, fontWeight: '800', marginLeft: 14}}>₹</Text>
          <TextInput value={monthlyBudget} onChangeText={setMonthlyBudget} placeholder="e.g. 20000" placeholderTextColor="#8AA39B" keyboardType="decimal-pad"
            style={{flex: 1, height: 51, color: '#18322E', paddingHorizontal: 10, fontSize: 15}}/>
        </View>
        <Text style={{color: '#7B918B', fontSize: 11, lineHeight: 16, marginTop: 9}}>You can change your budget later from Profile.</Text>
      </View>

      <View style={{flex: 1, minHeight: 18}}/>
      <Pressable accessibilityRole="button" disabled={busy} onPress={saveSetup}
        style={{height: 52, borderRadius: 16, backgroundColor: '#167D6B', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 20, opacity: busy ? 0.65 : 1}}>
        <Text style={{color: '#FFFFFF', fontSize: 15, fontWeight: '900'}}>Continue to app guide</Text><Check color="#FFFFFF" size={18} strokeWidth={2.4}/>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setPhase('welcome')} style={{alignItems: 'center', paddingVertical: 14}}>
        <Text style={{color: '#7B918B', fontWeight: '800', fontSize: 12}}>Back to welcome</Text>
      </Pressable>
    </ScrollView>
  </KeyboardAvoidingView>;
}

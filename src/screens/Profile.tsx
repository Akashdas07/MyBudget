import React, {useState} from 'react';
import {Alert, Pressable, Text, TextInput, View} from 'react-native';
import {ArrowRight, BookOpen, CalendarDays, CalendarRange, CalendarClock, Camera, Check, ChevronRight, CloudDownload, Coins, LockKeyhole, Monitor, Moon, Sun, Tags, UserRound, type LucideIcon} from 'lucide-react-native';
import {Card, Heading, Page} from '../components/UI';
import {CreatorCredit} from '../components/CreatorCredit';
import {chooseProfilePhoto, isProfilePhoto, ProfilePhoto} from '../components/ProfilePhoto';
import {saveProfile} from '../database/database';
import {useAppNav} from '../navigation/Navigation';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {BudgetType, ThemeMode} from '../types';
import {money} from '../utils/finance';

const avatarOptions = ['', '🙂', '👩', '🧑', '👨', '👩🏽', '👨🏽'];
const dateFormats = [
  {value: 'DD/MM/YYYY', label: 'Day first', example: '19/12/2026'},
  {value: 'MM/DD/YYYY', label: 'Month first', example: '12/19/2026'},
  {value: 'YYYY-MM-DD', label: 'Year first', example: '2026-12-19'},
];
const themes: {value: ThemeMode; label: string; icon: LucideIcon}[] = [
  {value: 'system', label: 'System', icon: Monitor},
  {value: 'light', label: 'Light', icon: Sun},
  {value: 'dark', label: 'Dark', icon: Moon},
];

function ProfileInput({label, value, onChangeText, icon: Icon, autoCapitalize}: {
  label: string; value: string; onChangeText: (text: string) => void; icon: LucideIcon;
  autoCapitalize?: 'none' | 'words' | 'characters';
}) {
  const palette = usePalette();
  return <View style={{marginBottom: 16}}>
    <Text style={{color: palette.muted, fontSize: 12, fontWeight: '800', marginBottom: 8}}>{label}</Text>
    <View style={{height: 49, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, borderWidth: 1, borderColor: palette.border, borderRadius: 13, backgroundColor: palette.background}}>
      <Icon color={palette.primary} size={18} strokeWidth={2}/>
      <TextInput value={value} onChangeText={onChangeText} autoCapitalize={autoCapitalize}
        style={{flex: 1, color: palette.text, fontSize: 15, paddingVertical: 0, paddingHorizontal: 11}}/>
    </View>
  </View>;
}

function ActionRow({label, detail, icon: Icon, onPress, last = false}: {
  label: string; detail: string; icon: LucideIcon; onPress: () => void; last?: boolean;
}) {
  const palette = usePalette();
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: palette.border}}>
    <View style={{width: 39, height: 39, borderRadius: 12, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
      <Icon color={palette.primary} size={20} strokeWidth={2}/>
    </View>
    <View style={{flex: 1}}>
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800'}}>{label}</Text>
      <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>{detail}</Text>
    </View>
    <ChevronRight color={palette.muted} size={17}/>
  </Pressable>;
}

export function ProfileScreen() {
  const palette = usePalette();
  const nav = useAppNav();
  const {profile, budgets, refresh} = useBudgetStore();
  const openGuide = useBudgetStore(state => state.openGuide);
  const [name, setName] = useState(profile?.name || '');
  const [currency, setCurrency] = useState(profile?.currency || 'INR');
  const [dateFormat, setDateFormat] = useState(profile?.dateFormat || 'DD/MM/YYYY');
  const [theme, setTheme] = useState<ThemeMode>(profile?.theme || 'system');
  const [avatar, setAvatar] = useState(profile?.profileImagePath || '');

  async function save() {
    if (!name.trim()) return Alert.alert('Enter your name');
    await saveProfile({name: name.trim(), currency: currency.trim().toUpperCase() || 'INR', dateFormat, theme, profileImagePath: avatar || null});
    await refresh();
    Alert.alert('Profile saved');
  }

  async function choosePhoto() {
    try { const selected = await chooseProfilePhoto(); if (selected) setAvatar(selected); }
    catch (error) { Alert.alert('Photo unavailable', String(error)); }
  }

  return <Page>
    <View style={{backgroundColor: '#126F60', borderRadius: 25, padding: 20, marginBottom: 22, overflow: 'hidden'}}>
      <View pointerEvents="none" style={{position: 'absolute', width: 170, height: 170, right: -56, top: -74, borderRadius: 85, borderWidth: 26, borderColor: '#FFFFFF13'}}/>
      <Text style={{color: '#BCEADB', fontSize: 10, fontWeight: '800', letterSpacing: 1.5}}>MY PROFILE</Text>
      <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 16}}>
        <View style={{width: 65, height: 65, borderRadius: 21, backgroundColor: '#FFFFFF26', alignItems: 'center', justifyContent: 'center', marginRight: 14}}>
          <ProfilePhoto value={profile?.profileImagePath} name={profile?.name} size={65} backgroundColor="#FFFFFF26" color="#FFFFFF"/>
        </View>
        <View style={{flex: 1}}>
          <Text numberOfLines={1} style={{color: '#FFFFFF', fontSize: 24, fontWeight: '900'}}>{profile?.name || 'Your profile'}</Text>
          <Text style={{color: '#D2F0E6', fontSize: 12, marginTop: 3}}>Your personal money space</Text>
        </View>
      </View>
      <View style={{alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, backgroundColor: '#FFFFFF24', borderRadius: 20, paddingVertical: 7, paddingHorizontal: 10}}>
        <LockKeyhole color="#E8FFF5" size={13} strokeWidth={2}/>
        <Text style={{color: '#E8FFF5', fontSize: 11, fontWeight: '800'}}>Private · stored on this device</Text>
      </View>
    </View>

    <Heading>Personal details</Heading>
    <Card style={{padding: 18}}>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 19}}>
        <ProfilePhoto value={avatar} name={name} size={53} backgroundColor={palette.soft} color={palette.primary}/>
        <View style={{flex: 1}}>
          <Pressable accessibilityRole="button" onPress={choosePhoto} style={{flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 5}}>
            <Camera color={palette.primary} size={16}/><Text style={{color: palette.primary, fontSize: 13, fontWeight: '800'}}>{isProfilePhoto(avatar) ? 'Change profile photo' : 'Choose profile photo'}</Text>
          </Pressable>
          {isProfilePhoto(avatar) && <Pressable accessibilityRole="button" onPress={() => setAvatar('')}><Text style={{color: palette.muted, fontSize: 11}}>Remove photo</Text></Pressable>}
        </View>
      </View>
      <Text style={{color: palette.muted, fontSize: 12, fontWeight: '800', marginBottom: 11}}>CHOOSE AN AVATAR</Text>
      <View style={{flexDirection: 'row', gap: 5, marginBottom: 22}}>
        {avatarOptions.map(option => <Pressable key={option || 'initial'} accessibilityRole="button"
          accessibilityLabel={option ? `Avatar ${option}` : 'Initial avatar'} accessibilityState={{selected: avatar === option}}
          onPress={() => setAvatar(option)}
          style={{flex: 1, maxWidth: 43, aspectRatio: 1, borderRadius: 15, backgroundColor: avatar === option ? palette.primary : palette.soft, alignItems: 'center', justifyContent: 'center'}}>
          <Text style={{fontSize: option ? 19 : 17, color: avatar === option ? palette.card : palette.primary, fontWeight: '900'}}>{option || name.trim().charAt(0).toUpperCase() || 'A'}</Text>
        </Pressable>)}
      </View>
      <ProfileInput label="NAME" value={name} onChangeText={setName} icon={UserRound} autoCapitalize="words"/>
      <ProfileInput label="CURRENCY CODE" value={currency} onChangeText={setCurrency} icon={Coins} autoCapitalize="characters"/>
    </Card>

    <Heading>Preferences</Heading>
    <Card style={{padding: 18}}>
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800', marginBottom: 10}}>Date format</Text>
      <View style={{flexDirection: 'row', gap: 7}}>
        {dateFormats.map(option => <Pressable key={option.value} accessibilityRole="button" accessibilityState={{selected: dateFormat === option.value}}
          onPress={() => setDateFormat(option.value)}
          style={{flex: 1, minWidth: 0, borderWidth: 1, borderColor: dateFormat === option.value ? palette.primary : palette.border, backgroundColor: dateFormat === option.value ? palette.soft : palette.background, borderRadius: 12, paddingVertical: 10, alignItems: 'center'}}>
          <Text numberOfLines={1} style={{color: dateFormat === option.value ? palette.primary : palette.text, fontWeight: '800', fontSize: 11}}>{option.label}</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{color: palette.muted, fontSize: 10, marginTop: 4, paddingHorizontal: 4}}>{option.example}</Text>
        </Pressable>)}
      </View>
      <View style={{height: 1, backgroundColor: palette.border, marginVertical: 19}}/>
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800', marginBottom: 10}}>App appearance</Text>
      <View style={{flexDirection: 'row', gap: 7}}>
        {themes.map(({value, label, icon: Icon}) => <Pressable key={value} accessibilityRole="button" accessibilityState={{selected: theme === value}}
          onPress={() => setTheme(value)}
          style={{flex: 1, borderWidth: 1, borderColor: theme === value ? palette.primary : palette.border, backgroundColor: theme === value ? palette.soft : palette.background, borderRadius: 12, paddingVertical: 11, alignItems: 'center', gap: 5}}>
          <Icon color={theme === value ? palette.primary : palette.muted} size={18} strokeWidth={2}/>
          <Text style={{color: theme === value ? palette.primary : palette.text, fontSize: 12, fontWeight: '800'}}>{label}</Text>
        </Pressable>)}
      </View>
      <Pressable accessibilityRole="button" onPress={save}
        style={{height: 48, borderRadius: 13, backgroundColor: palette.primary, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 20}}>
        <Check color={palette.card} size={18} strokeWidth={2.5}/>
        <Text style={{color: palette.card, fontSize: 15, fontWeight: '800'}}>Save profile</Text>
      </Pressable>
    </Card>

    <Heading right={<Pressable accessibilityRole="button" onPress={() => nav.open('Budget Settings')} style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
      <Text style={{color: palette.primary, fontSize: 12, fontWeight: '800'}}>Manage</Text><ArrowRight color={palette.primary} size={15}/>
    </Pressable>}>Budgets</Heading>
    <Card style={{paddingVertical: 8}}>
      {([
        {type: 'daily', label: 'Daily', icon: CalendarDays},
        {type: 'weekly', label: 'Weekly', icon: CalendarClock},
        {type: 'monthly', label: 'Monthly', icon: CalendarRange},
      ] as {type: BudgetType; label: string; icon: LucideIcon}[]).map(({type, label, icon: Icon}, index) => {
        const amount = budgets.find(budget => budget.budgetType === type)?.amountInMinorUnits;
        return <View key={type} style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: index === 2 ? 0 : 1, borderBottomColor: palette.border}}>
          <View style={{width: 36, height: 36, borderRadius: 11, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
            <Icon color={palette.primary} size={18}/>
          </View>
          <Text style={{color: palette.text, flex: 1, fontSize: 14, fontWeight: '700'}}>{label}</Text>
          <Text style={{color: amount ? palette.text : palette.muted, fontSize: 14, fontWeight: '800'}}>{amount ? money(amount) : 'Not set'}</Text>
        </View>;
      })}
    </Card>

    <Heading>Data & settings</Heading>
    <Card style={{paddingVertical: 5}}>
      <ActionRow label="Export, backup & restore" detail="Keep a copy of your data" icon={CloudDownload} onPress={() => nav.open('Backup and Restore')}/>
      <ActionRow label="Manage expense types" detail="Edit categories and icons" icon={Tags} onPress={() => nav.open('Manage Expense Types')}/>
      <ActionRow label="Show app guide" detail="Review the main features" icon={BookOpen} onPress={openGuide} last/>
    </Card>

    <Card style={{marginTop: 6, marginBottom: 8}}><CreatorCredit/></Card>
  </Page>;
}

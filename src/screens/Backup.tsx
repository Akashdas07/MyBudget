import React, {useState} from 'react';
import {Alert, Pressable, Text, TextInput, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {CalendarDays, ChevronDown, ChevronRight, DatabaseBackup, FileDown, FileText, LockKeyhole, Table2, Trash2, type LucideIcon} from 'lucide-react-native';
import {Card, Heading, Page} from '../components/UI';
import {resetData} from '../database/database';
import {restoreBackup, shareBackup, shareCsv, validateBackup} from '../services/backup';
import {shareExpensePdf} from '../services/pdf';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {between, displayDate, localDate, money, monthBounds, parseDate, shiftDays, sum} from '../utils/finance';

function ExportAction({title, detail, icon: Icon, onPress, busy, last = false}: {
  title: string; detail: string; icon: LucideIcon; onPress: () => void; busy: boolean; last?: boolean;
}) {
  const palette = usePalette();
  return <Pressable accessibilityRole="button" disabled={busy} onPress={onPress}
    style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 13, borderBottomWidth: last ? 0 : 1, borderBottomColor: palette.border, opacity: busy ? 0.6 : 1}}>
    <View style={{width: 40, height: 40, borderRadius: 12, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
      <Icon color={palette.primary} size={21} strokeWidth={2}/>
    </View>
    <View style={{flex: 1}}>
      <Text style={{color: palette.text, fontSize: 14, fontWeight: '800'}}>{title}</Text>
      <Text style={{color: palette.muted, fontSize: 11, marginTop: 3}}>{detail}</Text>
    </View>
    <ChevronRight color={palette.muted} size={17}/>
  </Pressable>;
}

function ExportDate({label, value, onChange}: {label: string; value: string; onChange: (value: string) => void}) {
  const palette = usePalette();
  const [show, setShow] = useState(false);
  return <View style={{flex: 1}}>
    <Text style={{color: palette.muted, fontSize: 11, fontWeight: '800', marginBottom: 7}}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${displayDate(value)}`} onPress={() => setShow(true)}
      style={{height: 47, borderWidth: 1, borderColor: palette.border, borderRadius: 12, backgroundColor: palette.background, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center'}}>
      <CalendarDays color={palette.primary} size={16} strokeWidth={2}/>
      <Text numberOfLines={1} adjustsFontSizeToFit style={{color: palette.text, flex: 1, fontSize: 13, fontWeight: '700', marginLeft: 7}}>{displayDate(value)}</Text>
    </Pressable>
    {show && <DateTimePicker value={parseDate(value)} mode="date" onChange={(_, date) => {
      setShow(false);
      if (date) onChange(localDate(date));
    }}/>}
  </View>;
}

export function BackupScreen() {
  const palette = usePalette();
  const {expenses, refresh} = useBudgetStore();
  const today = localDate();
  const [from, setFrom] = useState(() => monthBounds(today)[0]);
  const [to, setTo] = useState(today);
  const [raw, setRaw] = useState('');
  const [showRestore, setShowRestore] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const rangeRows = between(expenses, from, to);

  async function run(key: string, task: () => Promise<unknown>) {
    if (busy) return;
    setBusy(key);
    try {
      await task();
    } catch (error) {
      Alert.alert('Export failed', String(error));
    } finally {
      setBusy(null);
    }
  }

  function exportRange(format: 'pdf' | 'csv') {
    if (from > to) return Alert.alert('Invalid date range', 'From date must be on or before To date.');
    run(format, () => format === 'pdf' ? shareExpensePdf(from, to) : shareCsv(from, to));
  }

  function restore() {
    let backup;
    try {
      backup = validateBackup(raw);
    } catch (error) {
      return Alert.alert('Invalid backup', String(error));
    }
    Alert.alert('Replace all app data?', 'This replaces expenses, categories, budgets, profile and calculator history. This cannot be undone.', [
      {text: 'Cancel'},
      {text: 'Replace', style: 'destructive', onPress: async () => {
        try {
          await restoreBackup(backup);
          await refresh();
          setRaw('');
          setShowRestore(false);
          Alert.alert('Backup restored');
        } catch (error) {
          Alert.alert('Restore failed', String(error));
        }
      }},
    ]);
  }

  function reset() {
    Alert.alert('Reset all data?', 'This permanently removes your expense history and budgets.', [
      {text: 'Cancel'},
      {text: 'Reset', style: 'destructive', onPress: async () => {
        await resetData();
        await refresh();
        Alert.alert('Data reset');
      }},
    ]);
  }

  return <Page>
    <View style={{backgroundColor: '#126F60', borderRadius: 24, padding: 19, marginBottom: 21, overflow: 'hidden'}}>
      <View pointerEvents="none" style={{position: 'absolute', width: 155, height: 155, right: -55, top: -76, borderRadius: 80, borderWidth: 25, borderColor: '#FFFFFF13'}}/>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 13}}>
        <View style={{width: 45, height: 45, borderRadius: 14, backgroundColor: '#FFFFFF26', alignItems: 'center', justifyContent: 'center'}}>
          <FileDown color="#FFFFFF" size={23} strokeWidth={2}/>
        </View>
        <View style={{flex: 1}}>
          <Text style={{color: '#FFFFFF', fontSize: 20, fontWeight: '900'}}>Your data, your control</Text>
          <Text style={{color: '#D2F0E6', fontSize: 11, marginTop: 3}}>Reports and backups, ready to share.</Text>
        </View>
      </View>
      <View style={{flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16}}>
        <LockKeyhole color="#D2F0E6" size={14}/>
        <Text style={{color: '#D2F0E6', fontSize: 11, fontWeight: '700'}}>Created privately on this device</Text>
      </View>
    </View>

    <Heading>Quick export</Heading>
    <Card style={{paddingVertical: 5}}>
      <ExportAction title="Expense report PDF" detail="Save or share a formatted report" icon={FileText}
        busy={!!busy} onPress={() => run('pdf-all', () => shareExpensePdf())}/>
      <ExportAction title="All expenses CSV" detail="Spreadsheet friendly export" icon={Table2}
        busy={!!busy} onPress={() => run('csv-all', () => shareCsv())}/>
      <ExportAction title="Full JSON backup" detail="Includes your settings and history" icon={DatabaseBackup}
        busy={!!busy} onPress={() => run('json', () => shareBackup())} last/>
    </Card>

    <Heading>Choose a date range</Heading>
    <Card style={{padding: 17}}>
      <View style={{flexDirection: 'row', gap: 8, marginBottom: 13}}>
        <Pressable accessibilityRole="button" onPress={() => {setFrom(monthBounds(localDate())[0]); setTo(localDate());}}
          style={{backgroundColor: palette.soft, borderRadius: 15, paddingHorizontal: 11, paddingVertical: 6}}>
          <Text style={{color: palette.primary, fontSize: 11, fontWeight: '800'}}>This month</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => {setFrom(shiftDays(localDate(), -6)); setTo(localDate());}}
          style={{backgroundColor: palette.soft, borderRadius: 15, paddingHorizontal: 11, paddingVertical: 6}}>
          <Text style={{color: palette.primary, fontSize: 11, fontWeight: '800'}}>Last 7 days</Text>
        </Pressable>
      </View>
      <View style={{flexDirection: 'row', gap: 9}}>
        <ExportDate label="FROM" value={from} onChange={setFrom}/>
        <ExportDate label="TO" value={to} onChange={setTo}/>
      </View>
      <View style={{flexDirection: 'row', justifyContent: 'space-between', marginTop: 13, marginBottom: 14}}>
        <Text style={{color: palette.muted, fontSize: 11}}>{rangeRows.length} transactions</Text>
        <Text style={{color: palette.text, fontSize: 11, fontWeight: '800'}}>{money(sum(rangeRows))}</Text>
      </View>
      <View style={{flexDirection: 'row', gap: 9}}>
        <Pressable accessibilityRole="button" disabled={!!busy} onPress={() => exportRange('pdf')}
          style={{flex: 1, height: 45, borderRadius: 12, backgroundColor: palette.primary, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.5 : 1}}>
          <FileText color={palette.card} size={16}/><Text style={{color: palette.card, fontSize: 13, fontWeight: '800'}}>Export PDF</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={!!busy} onPress={() => exportRange('csv')}
          style={{flex: 1, height: 45, borderRadius: 12, backgroundColor: palette.soft, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.5 : 1}}>
          <Table2 color={palette.primary} size={16}/><Text style={{color: palette.primary, fontSize: 13, fontWeight: '800'}}>Export CSV</Text>
        </Pressable>
      </View>
    </Card>

    <Heading>Restore & reset</Heading>
    <Card style={{paddingVertical: 6}}>
      <Pressable accessibilityRole="button" accessibilityState={{expanded: showRestore}} onPress={() => setShowRestore(value => !value)}
        style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 11}}>
        <View style={{width: 39, height: 39, borderRadius: 12, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
          <DatabaseBackup color={palette.primary} size={20}/>
        </View>
        <View style={{flex: 1}}><Text style={{color: palette.text, fontSize: 14, fontWeight: '800'}}>Restore from JSON</Text>
          <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>Paste a saved backup to replace data</Text></View>
        <ChevronDown color={palette.muted} size={18}/>
      </Pressable>
      {showRestore && <View style={{paddingBottom: 15}}>
        <Text style={{color: palette.muted, fontSize: 12, marginVertical: 10}}>The backup is checked before your data is replaced.</Text>
        <TextInput value={raw} onChangeText={setRaw} multiline placeholder="Paste backup JSON here" placeholderTextColor={palette.muted}
          textAlignVertical="top" style={{minHeight: 120, color: palette.text, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.background, borderRadius: 12, padding: 12, fontSize: 12}}/>
        <Pressable accessibilityRole="button" disabled={!raw.trim()} onPress={restore}
          style={{height: 44, borderRadius: 12, backgroundColor: palette.primary, alignItems: 'center', justifyContent: 'center', marginTop: 12, opacity: raw.trim() ? 1 : 0.5}}>
          <Text style={{color: palette.card, fontSize: 13, fontWeight: '800'}}>Validate and restore</Text>
        </Pressable>
      </View>}
      <View style={{height: 1, backgroundColor: palette.border}}/>
      <Pressable accessibilityRole="button" onPress={reset} style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 13}}>
        <View style={{width: 39, height: 39, borderRadius: 12, backgroundColor: palette.expense + '1A', alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
          <Trash2 color={palette.expense} size={19}/>
        </View>
        <View style={{flex: 1}}><Text style={{color: palette.expense, fontSize: 14, fontWeight: '800'}}>Erase app data</Text>
          <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>Remove expenses and custom settings</Text></View>
        <ChevronRight color={palette.muted} size={17}/>
      </Pressable>
    </Card>
  </Page>;
}

import React, {useState} from 'react';
import {Alert, Clipboard, Pressable, ScrollView, Text, View} from 'react-native';
import {Calculator, Copy, Delete, History, ReceiptText} from 'lucide-react-native';
import {usePalette} from '../theme/theme';
import {useBudgetStore} from '../store/budgetStore';
import {useAppNav} from '../navigation/Navigation';
import {saveCalculation} from '../database/database';
import {calculate} from '../features/calculator/calculate';

const rows = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];
const operators = ['%', '÷', '×', '−', '+'];

export function CalculatorScreen() {
  const palette = usePalette();
  const nav = useAppNav();
  const {history, refresh} = useBudgetStore();
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<number | null>(null);
  const [screenHeight, setScreenHeight] = useState(0);
  const keyHeight = screenHeight ? Math.max(46, Math.min(68, Math.floor((screenHeight - 350) / 5))) : 58;

  async function press(key: string) {
    if (key === 'C') {
      setExpression('');
      setResult(null);
      return;
    }
    if (key === '⌫') {
      setExpression(value => value.slice(0, -1));
      setResult(null);
      return;
    }
    if (key === '=') {
      if (!expression) return;
      try {
        const value = calculate(expression);
        setResult(value);
        await saveCalculation(expression, value);
        await refresh();
      } catch (error) {
        Alert.alert('Calculation error', String(error));
      }
      return;
    }
    if (result !== null) {
      setExpression(operators.includes(key) ? `${result}${key}` : key === '.' ? '0.' : key);
    } else {
      setExpression(value => value + key);
    }
    setResult(null);
  }

  return <View style={{flex: 1, backgroundColor: palette.background}} onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 18, paddingTop: 15, paddingBottom: 24}}>
      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 13}}>
        <View style={{width: 34, height: 34, borderRadius: 11, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 10}}>
          <Calculator color={palette.primary} size={18} strokeWidth={2.2}/>
        </View>
        <View>
          <Text style={{color: palette.text, fontSize: 18, fontWeight: '900'}}>Calculator</Text>
          <Text style={{color: palette.muted, fontSize: 11, marginTop: 1}}>Quick math for everyday spending</Text>
        </View>
      </View>

      <View style={{height: 130, borderRadius: 24, backgroundColor: '#126F60', paddingHorizontal: 21, paddingVertical: 17, justifyContent: 'space-between', overflow: 'hidden', marginBottom: 15}}>
        <View pointerEvents="none" style={{position: 'absolute', width: 130, height: 130, borderRadius: 65, borderWidth: 24, borderColor: '#FFFFFF12', right: -35, top: -57}}/>
        <Text style={{color: '#BCEADB', fontSize: 10, fontWeight: '800', letterSpacing: 1.5}}>{result === null ? 'YOUR CALCULATION' : 'RESULT'}</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}
          style={{color: result === null ? '#FFFFFF' : '#C5F1E1', fontSize: result === null ? 37 : 19, fontWeight: '800', textAlign: 'right'}}>
          {expression || '0'}
        </Text>
        {result !== null && <Text selectable numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55}
          style={{color: '#FFFFFF', fontSize: 37, fontWeight: '900', textAlign: 'right'}}>{result}</Text>}
      </View>

      <View style={{gap: 8}}>
        {rows.map((row, rowIndex) => <View key={rowIndex} style={{flexDirection: 'row', gap: 8}}>
          {row.map(key => {
            const operator = operators.includes(key);
            const equals = key === '=';
            const utility = key === 'C' || key === '⌫';
            return <Pressable key={key} accessibilityRole="button" accessibilityLabel={key === '⌫' ? 'Delete last digit' : key === 'C' ? 'Clear' : key === '=' ? 'Calculate result' : key}
              onPress={() => press(key)}
              style={({pressed}) => ({flex: key === '0' ? 2 : 1, height: keyHeight, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: equals ? 0 : 1,
                borderColor: palette.border, backgroundColor: equals ? palette.primary : operator ? palette.soft : utility ? palette.card : palette.card,
                opacity: pressed ? 0.72 : 1})}>
              {key === '⌫' ? <Delete color={palette.text} size={25} strokeWidth={2.2}/> : <Text style={{color: equals ? '#FFFFFF' : operator ? palette.primary : palette.text, fontSize: equals ? 29 : 25, fontWeight: '800'}}>{key}</Text>}
            </Pressable>;
          })}
        </View>)}
      </View>

      <View style={{flexDirection: 'row', gap: 9, marginTop: 14}}>
        <Pressable accessibilityRole="button" accessibilityLabel="Copy result" disabled={result === null}
          onPress={() => {Clipboard.setString(String(result)); Alert.alert('Copied to clipboard');}}
          style={{height: 49, width: 90, borderRadius: 15, backgroundColor: palette.soft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: result === null ? 0.5 : 1}}>
          <Copy color={palette.primary} size={16} strokeWidth={2.2}/>
          <Text style={{color: palette.primary, fontSize: 12, fontWeight: '800'}}>Copy</Text>
        </Pressable>
        <Pressable accessibilityRole="button" disabled={result === null || result <= 0}
          onPress={() => nav.open('Expense', {amount: result || 0})}
          style={{height: 49, flex: 1, borderRadius: 15, backgroundColor: palette.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, opacity: result === null || result <= 0 ? 0.5 : 1}}>
          <ReceiptText color="#FFFFFF" size={18} strokeWidth={2.2}/>
          <Text style={{color: '#FFFFFF', fontSize: 13, fontWeight: '800'}}>Use for expense</Text>
        </Pressable>
      </View>

      <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 23, marginBottom: 10}}>
        <History color={palette.primary} size={17} strokeWidth={2.2}/>
        <Text style={{color: palette.text, fontSize: 15, fontWeight: '800'}}>Recent calculations</Text>
      </View>
      <View style={{backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, borderRadius: 17, paddingHorizontal: 15}}>
        {history.length ? history.slice(0, 30).map((item, index) => <Pressable key={item.id} accessibilityRole="button"
          onPress={() => {setExpression(item.expression); setResult(item.result);}}
          style={{minHeight: 47, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: index === Math.min(history.length, 30) - 1 ? 0 : 1, borderColor: palette.border}}>
          <Text numberOfLines={1} style={{color: palette.muted, flex: 1, fontSize: 13}}>{item.expression}</Text>
          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginLeft: 12}}>{item.result}</Text>
        </Pressable>) : <Text style={{color: palette.muted, fontSize: 12, paddingVertical: 15}}>Your calculations will appear here.</Text>}
      </View>
    </ScrollView>
  </View>;
}

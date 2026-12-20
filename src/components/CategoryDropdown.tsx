import React, {useState} from 'react';
import {Modal, Pressable, ScrollView, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Category} from '../types';
import {usePalette} from '../theme/theme';

type Props = {
  categories: Category[];
  value: number;
  onChange: (id: number) => void;
  onCreate?: () => void;
  includeAll?: boolean;
  label?: string;
  showArchived?: boolean;
};

export function CategoryDropdown({categories, value, onChange, onCreate, includeAll = false, label = 'Expense type *', showArchived = false}: Props) {
  const [open, setOpen] = useState(false);
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const selected = categories.find(category => category.id === value);
  const options = categories.filter(category => showArchived || !category.isArchived || category.id === value);

  return <View style={{marginBottom: 15}}>
    <Text style={{fontSize: 13, fontWeight: '700', color: palette.muted, marginBottom: 7}}>{label}</Text>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Choose ${label.replace(' *', '').toLowerCase()}`}
      accessibilityState={{expanded: open}}
      onPress={() => setOpen(true)}
      style={{minHeight: 52, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.card, borderRadius: 13, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center'}}>
      <Text style={{fontSize: 20, marginRight: 10}}>{selected?.icon || (includeAll ? '▦' : '◈')}</Text>
      <Text style={{flex: 1, color: selected || includeAll ? palette.text : palette.muted, fontSize: 15, fontWeight: '600'}}>{selected?.name || (includeAll ? 'All categories' : 'Select an expense type')}</Text>
      <Text style={{color: palette.muted, fontSize: 18}}>⌄</Text>
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={{flex: 1, justifyContent: 'flex-end', backgroundColor: '#0008'}}>
        <Pressable accessibilityLabel="Close expense types" onPress={() => setOpen(false)} style={{position: 'absolute', top: 0, right: 0, bottom: 0, left: 0}}/>
        <View style={{maxHeight: '70%', backgroundColor: palette.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20, paddingBottom: Math.max(20, insets.bottom), paddingHorizontal: 20}}>
          <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12}}>
            <Text style={{color: palette.text, fontSize: 19, fontWeight: '800'}}>Choose {label.replace(' *', '').toLowerCase()}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setOpen(false)} style={{padding: 8}}><Text style={{color: palette.muted, fontSize: 21}}>✕</Text></Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {includeAll && <Pressable
              accessibilityRole="button"
              accessibilityState={{selected: value === 0}}
              onPress={() => {onChange(0); setOpen(false);}}
              style={{minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: palette.border}}>
              <Text style={{fontSize: 20, width: 48, textAlign: 'center'}}>▦</Text>
              <Text style={{flex: 1, color: palette.text, fontSize: 15, fontWeight: value === 0 ? '800' : '500'}}>All categories</Text>
              {value === 0 && <Text style={{color: palette.primary, fontSize: 18}}>✓</Text>}
            </Pressable>}
            {options.map(category => <Pressable
              key={category.id}
              accessibilityRole="button"
              accessibilityState={{selected: category.id === value}}
              onPress={() => {onChange(category.id); setOpen(false);}}
              style={{minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: palette.border}}>
              <View style={{width: 36, height: 36, borderRadius: 11, backgroundColor: category.color + '26', alignItems: 'center', justifyContent: 'center', marginRight: 12}}><Text style={{fontSize: 19}}>{category.icon}</Text></View>
              <Text style={{flex: 1, color: palette.text, fontSize: 15, fontWeight: category.id === value ? '800' : '500'}}>{category.name}{category.isArchived ? ' (archived)' : ''}</Text>
              {category.id === value && <Text style={{color: palette.primary, fontSize: 18}}>✓</Text>}
            </Pressable>)}
          </ScrollView>
          {onCreate && <Pressable accessibilityRole="button" onPress={() => {setOpen(false); onCreate();}} style={{paddingVertical: 17}}>
            <Text style={{color: palette.primary, fontWeight: '800', fontSize: 15}}>＋ Create new expense type</Text>
          </Pressable>}
        </View>
      </View>
    </Modal>
  </View>;
}

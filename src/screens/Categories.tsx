import React, {useMemo, useState} from 'react';
import {Alert, Modal, Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Archive, ArrowRight, Check, CirclePlus, Ellipsis, Search, Tags, X} from 'lucide-react-native';
import {CategoryEditorSheet} from '../components/CategoryEditorSheet';
import {deleteCategory, removeCategory, restoreCategory, saveCategory} from '../database/database';
import {useBudgetStore} from '../store/budgetStore';
import {usePalette} from '../theme/theme';
import {Category} from '../types';

function MoveExpensesSheet({source, count, categories, onClose, onMove}: {
  source: Category | null; count: number; categories: Category[];
  onClose: () => void; onMove: (destinationId: number) => Promise<void>;
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [destination, setDestination] = useState(0);
  const [busy, setBusy] = useState(false);
  const options = categories.filter(category => !category.isArchived && category.id !== source?.id);
  const close = () => {setDestination(0); onClose();};
  async function move() {
    if (!destination || busy) return;
    setBusy(true);
    try {
      await onMove(destination);
      close();
    } catch (error) {
      Alert.alert('Could not move expenses', String(error));
    } finally {
      setBusy(false);
    }
  }

  return <Modal visible={!!source} transparent animationType="slide" onRequestClose={close}>
    <View style={{flex: 1, justifyContent: 'flex-end', backgroundColor: '#061C1AB0'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close move expenses" onPress={close}
        style={{position: 'absolute', top: 0, right: 0, bottom: 0, left: 0}}/>
      <View style={{backgroundColor: palette.card, borderTopLeftRadius: 26, borderTopRightRadius: 26,
        maxHeight: '76%', paddingTop: 10, paddingBottom: Math.max(insets.bottom, 15)}}>
        <View style={{height: 4, width: 39, borderRadius: 3, backgroundColor: palette.border, alignSelf: 'center', marginBottom: 16}}/>
        <View style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 13}}>
          <View style={{flex: 1}}>
            <Text style={{color: palette.text, fontSize: 20, fontWeight: '900'}}>Move expenses</Text>
            <Text style={{color: palette.muted, fontSize: 12, marginTop: 3}}>
              Choose a new type for {count} {count === 1 ? 'expense' : 'expenses'} in {source?.name}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close}
            style={{width: 34, height: 34, borderRadius: 11, backgroundColor: palette.soft,
              alignItems: 'center', justifyContent: 'center'}}>
            <X color={palette.primary} size={18}/>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 10}}>
          {options.map(category => <Pressable key={category.id} accessibilityRole="button"
            accessibilityState={{selected: destination === category.id}} onPress={() => setDestination(category.id)}
            style={{flexDirection: 'row', alignItems: 'center', borderRadius: 13, borderWidth: 1,
              borderColor: destination === category.id ? palette.primary : palette.border,
              backgroundColor: destination === category.id ? palette.soft : palette.card,
              padding: 10, marginBottom: 8}}>
            <View style={{width: 36, height: 36, borderRadius: 10, backgroundColor: `${category.color}29`,
              alignItems: 'center', justifyContent: 'center', marginRight: 11}}>
              <Text style={{fontSize: 19}}>{category.icon}</Text>
            </View>
            <Text style={{color: palette.text, fontSize: 14, fontWeight: '700', flex: 1}}>{category.name}</Text>
            {destination === category.id && <Check color={palette.primary} size={18} strokeWidth={2.5}/>}
          </Pressable>)}
          {!options.length && <Text style={{color: palette.muted, textAlign: 'center', padding: 18}}>
            Create another expense type before moving these expenses.
          </Text>}
        </ScrollView>
        <View style={{paddingHorizontal: 20, paddingTop: 11, borderTopWidth: 1, borderTopColor: palette.border}}>
          <Pressable accessibilityRole="button" disabled={!destination || busy} onPress={move}
            style={{height: 48, borderRadius: 13, backgroundColor: palette.primary,
              opacity: !destination || busy ? 0.45 : 1, alignItems: 'center', justifyContent: 'center'}}>
            <Text style={{color: '#FFFFFF', fontSize: 13, fontWeight: '800'}}>
              {busy ? 'Moving…' : `Move ${count} and delete type`}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>;
}

export function CategoriesScreen() {
  const palette = usePalette();
  const {categories, expenses, budgets, refresh} = useBudgetStore();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'Active' | 'Archived'>('Active');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Category>();
  const [moving, setMoving] = useState<Category | null>(null);
  const active = categories.filter(category => !category.isArchived);
  const archived = categories.filter(category => !!category.isArchived);
  const customCount = categories.filter(category => !category.isDefault && !category.isArchived).length;
  const counts = useMemo(() => {
    const result = new Map<number, number>();
    for (const expense of expenses) result.set(expense.categoryId, (result.get(expense.categoryId) || 0) + 1);
    return result;
  }, [expenses]);
  const visible = (tab === 'Active' ? active : archived)
    .filter(category => category.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const movingCount = moving ? counts.get(moving.id) || 0 : 0;

  function openCreate() {setEditing(undefined); setEditorOpen(true);}
  function openEdit(category: Category) {setEditing(category); setEditorOpen(true);}
  async function save(name: string, icon: string, color: string) {
    await saveCategory(name, icon, color, editing?.id);
    await refresh();
  }
  async function action(task: () => Promise<unknown>, errorTitle: string) {
    try {
      await task();
      await refresh();
    } catch (error) {
      Alert.alert(errorTitle, String(error));
    }
  }
  function confirmDelete(category: Category) {
    if (budgets.some(budget => budget.categoryId === category.id)) {
      Alert.alert('Budget still uses this type', 'Remove its category budget before deleting it. You can archive the type instead.');
      return;
    }
    Alert.alert('Delete expense type?', `${category.name} has no expenses. This cannot be undone.`, [
      {text: 'Cancel'},
      {text: 'Delete', style: 'destructive', onPress: () => action(() => deleteCategory(category.id), 'Could not delete expense type')},
    ]);
  }
  function manage(category: Category) {
    const count = counts.get(category.id) || 0;
    const hasBudget = budgets.some(budget => budget.categoryId === category.id);
    const removeLabel = count ? 'Move expenses & delete' : 'Delete type';
    Alert.alert(category.name, `${count} ${count === 1 ? 'expense' : 'expenses'}${hasBudget ? ' · category budget set' : ''}`, [
      {text: 'Cancel', style: 'cancel'},
      {text: category.isArchived ? 'Restore' : 'Archive', onPress: () => action(
        () => category.isArchived ? restoreCategory(category.id) : removeCategory(category.id),
        'Could not update expense type')},
      {text: removeLabel, style: 'destructive', onPress: () => {
        if (hasBudget) {
          Alert.alert('Budget still uses this type', 'Remove its category budget before deleting it. You can archive the type instead.');
        } else if (count) {
          setMoving(category);
        } else {
          confirmDelete(category);
        }
      }},
    ]);
  }

  return <>
    <ScrollView style={{flex: 1, backgroundColor: palette.background}} keyboardShouldPersistTaps="handled"
      contentContainerStyle={{paddingHorizontal: 18, paddingTop: 17, paddingBottom: 95}}>
      <View style={{backgroundColor: '#126F60', borderRadius: 23, padding: 19, marginBottom: 18, overflow: 'hidden'}}>
        <View pointerEvents="none" style={{position: 'absolute', width: 160, height: 160, right: -47, top: -82,
          borderRadius: 82, borderWidth: 28, borderColor: '#FFFFFF15'}}/>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
          <View style={{width: 39, height: 39, borderRadius: 12, backgroundColor: '#FFFFFF2B',
            alignItems: 'center', justifyContent: 'center'}}><Tags color="#FFFFFF" size={21}/></View>
          <View style={{flex: 1}}>
            <Text style={{color: '#D2F2E8', fontSize: 10, letterSpacing: 1.5, fontWeight: '900'}}>MAKE SPENDING CLEARER</Text>
            <Text style={{color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 3}}>Your expense types</Text>
          </View>
        </View>
        <Text style={{color: '#D2F2E8', fontSize: 12, marginTop: 13}}>
          Give every purchase a place of its own.
        </Text>
        <View style={{flexDirection: 'row', gap: 9, marginTop: 15}}>
          <View style={{backgroundColor: '#FFFFFF1F', borderRadius: 11, paddingHorizontal: 11, paddingVertical: 8}}>
            <Text style={{color: '#FFFFFF', fontSize: 12, fontWeight: '800'}}>{active.length} active</Text>
          </View>
          <View style={{backgroundColor: '#FFFFFF1F', borderRadius: 11, paddingHorizontal: 11, paddingVertical: 8}}>
            <Text style={{color: '#FFFFFF', fontSize: 12, fontWeight: '800'}}>{customCount} custom</Text>
          </View>
        </View>
      </View>

      <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 13}}>
        <View style={{flex: 1}}>
          <Text style={{color: palette.text, fontSize: 19, fontWeight: '900'}}>Manage types</Text>
          <Text style={{color: palette.muted, fontSize: 11, marginTop: 2}}>Tap a type to edit it</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={openCreate}
          style={{height: 37, paddingHorizontal: 11, borderRadius: 11, backgroundColor: palette.primary,
            flexDirection: 'row', alignItems: 'center', gap: 5}}>
          <CirclePlus color="#FFFFFF" size={16}/>
          <Text style={{color: '#FFFFFF', fontSize: 12, fontWeight: '800'}}>New type</Text>
        </Pressable>
      </View>

      <View style={{flexDirection: 'row', gap: 9, marginBottom: 12}}>
        <View style={{flex: 1, height: 47, borderRadius: 13, borderWidth: 1, borderColor: palette.border,
          backgroundColor: palette.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12}}>
          <Search color={palette.muted} size={17}/>
          <TextInput value={search} onChangeText={setSearch} placeholder="Search types" placeholderTextColor={palette.muted}
            accessibilityLabel="Search expense types" style={{color: palette.text, flex: 1, fontSize: 13,
              paddingVertical: 0, marginLeft: 8}}/>
          {!!search && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearch('')}>
            <X color={palette.muted} size={17}/>
          </Pressable>}
        </View>
      </View>
      <View style={{flexDirection: 'row', gap: 8, marginBottom: 15}}>
        {(['Active', 'Archived'] as const).map(option => <Pressable key={option} accessibilityRole="button"
          accessibilityState={{selected: tab === option}} onPress={() => setTab(option)}
          style={{paddingHorizontal: 13, paddingVertical: 8, borderRadius: 11, borderWidth: 1,
            borderColor: tab === option ? palette.primary : palette.border,
            backgroundColor: tab === option ? palette.soft : palette.card}}>
          <Text style={{color: tab === option ? palette.primary : palette.muted, fontSize: 12, fontWeight: '800'}}>
            {option} · {option === 'Active' ? active.length : archived.length}
          </Text>
        </Pressable>)}
      </View>

      {visible.length ? <View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between'}}>
        {visible.map(category => {
          const count = counts.get(category.id) || 0;
          return <View key={category.id} style={{width: '48.5%', minHeight: 117, borderRadius: 18,
            borderWidth: 1, borderColor: palette.border, backgroundColor: palette.card,
            marginBottom: 10, padding: 12, overflow: 'hidden'}}>
            <View style={{flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between'}}>
              <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${category.name}`}
                onPress={() => openEdit(category)} style={{width: 42, height: 42, borderRadius: 13,
                  backgroundColor: `${category.color}28`, alignItems: 'center', justifyContent: 'center'}}>
                <Text style={{fontSize: 22}}>{category.icon}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Manage ${category.name}`}
                onPress={() => manage(category)} hitSlop={7}
                style={{height: 30, width: 31, alignItems: 'flex-end', justifyContent: 'flex-start'}}>
                <Ellipsis color={palette.muted} size={19}/>
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${category.name}`} onPress={() => openEdit(category)}
              style={{flex: 1, justifyContent: 'flex-end', marginTop: 10}}>
              <Text numberOfLines={1} style={{color: palette.text, fontSize: 14, fontWeight: '900'}}>{category.name}</Text>
              <Text style={{color: palette.muted, fontSize: 11, marginTop: 3}}>
                {count} {count === 1 ? 'expense' : 'expenses'}{category.isArchived ? ' · archived' : ''}
              </Text>
            </Pressable>
            <View pointerEvents="none" style={{position: 'absolute', height: 3, left: 12, right: 12, bottom: 0,
              backgroundColor: category.color, borderTopLeftRadius: 3, borderTopRightRadius: 3}}/>
          </View>;
        })}
      </View> : <View style={{backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border,
        borderRadius: 18, padding: 24, alignItems: 'center'}}>
        <View style={{height: 50, width: 50, borderRadius: 16, backgroundColor: palette.soft,
          alignItems: 'center', justifyContent: 'center', marginBottom: 11}}>
          <Archive color={palette.primary} size={23}/>
        </View>
        <Text style={{color: palette.text, fontSize: 15, fontWeight: '800'}}>
          {search ? 'No matching types' : 'No archived types'}
        </Text>
        <Text style={{color: palette.muted, fontSize: 12, marginTop: 4, textAlign: 'center'}}>
          {search ? 'Try another search.' : 'Archived types will appear here.'}
        </Text>
      </View>}
      <Pressable accessibilityRole="button" onPress={openCreate}
        style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
          borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: palette.primary,
          backgroundColor: palette.soft, padding: 15, marginTop: 7}}>
        <CirclePlus color={palette.primary} size={18}/>
        <Text style={{color: palette.primary, fontSize: 13, fontWeight: '800'}}>Create a new expense type</Text>
        <ArrowRight color={palette.primary} size={16}/>
      </Pressable>
    </ScrollView>

    <CategoryEditorSheet visible={editorOpen} category={editing}
      onClose={() => setEditorOpen(false)} onSave={save}/>
    <MoveExpensesSheet source={moving} count={movingCount} categories={categories}
      onClose={() => setMoving(null)} onMove={async destinationId => {
        if (!moving) return;
        await removeCategory(moving.id, destinationId);
        await refresh();
      }}/>
  </>;
}

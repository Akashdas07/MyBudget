import React, {useEffect, useState} from 'react';
import {Alert, Modal, Pressable, ScrollView, Text, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Check, Palette, Sparkles, X} from 'lucide-react-native';
import {Category} from '../types';
import {usePalette} from '../theme/theme';

const iconOptions = [
  '◈', '🍽️', '☕', '🥗', '🥬', '🛒', '🛍️', '🚕', '🚗', '⛽', '🏠', '💡',
  '⚡', '🔥', '🌐', '📱', '💊', '🏥', '📚', '🎓', '🎬', '🎮', '✈️', '🧳',
  '👪', '💳', '💰', '🎁', '🐾', '💇', '🏋️', '🎵', '🧾', '🪴', '🍰', '🧹',
];
const colorOptions = [
  '#167D6B', '#64B89B', '#69A87B', '#90AD57', '#E7B94C', '#E59639',
  '#E28B5F', '#D97982', '#B47CC8', '#7B8BC8', '#6199C5', '#69AFC1',
];
const validColor = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value);

export function CategoryEditorSheet({visible, category, onClose, onSave}: {
  visible: boolean;
  category?: Category;
  onClose: () => void;
  onSave: (name: string, icon: string, color: string) => Promise<void>;
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('◈');
  const [color, setColor] = useState('#64B89B');
  const [customColor, setCustomColor] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(category?.name || '');
    setIcon(category?.icon || '◈');
    setColor(category?.color || '#64B89B');
    setCustomColor(!!category?.color && !colorOptions.some(option => option.toLowerCase() === category.color.toLowerCase()));
  }, [visible, category]);

  async function save() {
    const trimmed = name.trim();
    if (!trimmed) return Alert.alert('Enter a name', 'Give this expense type a name.');
    if (!validColor(color)) return Alert.alert('Invalid color', 'Use a six-digit color such as #64B89B.');
    if (saving) return;
    setSaving(true);
    try {
      await onSave(trimmed, icon, color.toUpperCase());
      onClose();
    } catch (error) {
      Alert.alert('Could not save expense type', String(error));
    } finally {
      setSaving(false);
    }
  }

  const previewColor = validColor(color) ? color : '#64B89B';
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={{flex: 1, justifyContent: 'flex-end', backgroundColor: '#061C1AB0'}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close editor" onPress={onClose}
        style={{position: 'absolute', top: 0, right: 0, bottom: 0, left: 0}}/>
      <View style={{backgroundColor: palette.card, borderTopLeftRadius: 26, borderTopRightRadius: 26,
        maxHeight: '90%', paddingTop: 10, paddingBottom: Math.max(insets.bottom, 15)}}>
        <View style={{height: 4, width: 39, borderRadius: 3, backgroundColor: palette.border, alignSelf: 'center', marginBottom: 15}}/>
        <View style={{flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10}}>
          <View style={{flex: 1}}>
            <Text style={{color: palette.text, fontSize: 21, fontWeight: '900'}}>
              {category ? 'Edit expense type' : 'New expense type'}
            </Text>
            <Text style={{color: palette.muted, fontSize: 12, marginTop: 3}}>Make it easy to spot in your spending</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose}
            style={{width: 34, height: 34, borderRadius: 11, backgroundColor: palette.soft,
              alignItems: 'center', justifyContent: 'center'}}>
            <X color={palette.primary} size={18}/>
          </Pressable>
        </View>

        <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
          contentContainerStyle={{paddingHorizontal: 20, paddingBottom: 12}}>
          <View style={{backgroundColor: previewColor, borderRadius: 19, padding: 15, marginTop: 6, marginBottom: 19,
            flexDirection: 'row', alignItems: 'center', overflow: 'hidden'}}>
            <View pointerEvents="none" style={{position: 'absolute', width: 115, height: 115, right: -35, top: -61,
              borderWidth: 20, borderColor: '#FFFFFF24', borderRadius: 60}}/>
            <View style={{height: 48, width: 48, borderRadius: 14, backgroundColor: '#FFFFFF32',
              alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
              <Text style={{fontSize: 26}}>{icon}</Text>
            </View>
            <View style={{flex: 1}}>
              <Text style={{color: '#FFFFFFD8', fontSize: 10, fontWeight: '800', letterSpacing: 1.2}}>LIVE PREVIEW</Text>
              <Text numberOfLines={1} style={{color: '#FFFFFF', fontSize: 18, fontWeight: '900', marginTop: 3}}>
                {name.trim() || 'Your expense type'}
              </Text>
            </View>
            <Sparkles color="#FFFFFFC7" size={20}/>
          </View>

          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginBottom: 8}}>Name</Text>
          <TextInput value={name} onChangeText={setName} maxLength={40} autoCapitalize="words"
            placeholder="e.g. Coffee" placeholderTextColor={palette.muted} accessibilityLabel="Expense type name"
            style={{height: 48, borderWidth: 1, borderColor: palette.border, borderRadius: 13,
              paddingHorizontal: 14, color: palette.text, backgroundColor: palette.card, fontSize: 14}}/>

          <Text style={{color: palette.text, fontSize: 13, fontWeight: '800', marginTop: 19, marginBottom: 3}}>Choose an icon</Text>
          <Text style={{color: palette.muted, fontSize: 11, marginBottom: 11}}>Tap an icon to see it in the preview</Text>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 9}}>
            {iconOptions.map(option => <Pressable key={option} accessibilityRole="button" accessibilityLabel={`Icon ${option}`}
              accessibilityState={{selected: icon === option}} onPress={() => setIcon(option)}
              style={{width: 45, height: 45, borderRadius: 13, borderWidth: icon === option ? 2 : 1,
                borderColor: icon === option ? palette.primary : palette.border,
                backgroundColor: icon === option ? palette.soft : palette.background,
                alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{fontSize: 22}}>{option}</Text>
            </Pressable>)}
          </View>

          <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 11, gap: 6}}>
            <Palette color={palette.primary} size={16}/>
            <Text style={{color: palette.text, fontSize: 13, fontWeight: '800'}}>Choose a color</Text>
          </View>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 11}}>
            {colorOptions.map(option => <Pressable key={option} accessibilityRole="button" accessibilityLabel={`Color ${option}`}
              accessibilityState={{selected: color.toLowerCase() === option.toLowerCase()}}
              onPress={() => {setColor(option); setCustomColor(false);}}
              style={{width: 42, height: 42, borderRadius: 13, backgroundColor: option,
                alignItems: 'center', justifyContent: 'center'}}>
              {color.toLowerCase() === option.toLowerCase() && <Check color="#FFFFFF" size={20} strokeWidth={3}/>}
            </Pressable>)}
          </View>
          <Pressable accessibilityRole="button" onPress={() => setCustomColor(value => !value)}
            style={{alignSelf: 'flex-start', paddingVertical: 12}}>
            <Text style={{color: palette.primary, fontSize: 12, fontWeight: '800'}}>
              {customColor ? 'Hide custom color' : 'Use a custom color'}
            </Text>
          </Pressable>
          {customColor && <TextInput value={color} onChangeText={setColor} autoCapitalize="characters"
            maxLength={7} placeholder="#64B89B" placeholderTextColor={palette.muted}
            accessibilityLabel="Custom hex color"
            style={{height: 46, borderWidth: 1, borderColor: validColor(color) ? palette.border : palette.expense,
              borderRadius: 12, paddingHorizontal: 13, color: palette.text, fontSize: 14}}/>}
        </ScrollView>
        <View style={{paddingHorizontal: 20, paddingTop: 11, borderTopWidth: 1, borderTopColor: palette.border}}>
          <Pressable accessibilityRole="button" disabled={saving || !name.trim() || !validColor(color)} onPress={save}
            style={{height: 48, borderRadius: 13, backgroundColor: palette.primary,
              opacity: saving || !name.trim() || !validColor(color) ? 0.45 : 1,
              alignItems: 'center', justifyContent: 'center'}}>
            <Text style={{color: '#FFFFFF', fontSize: 14, fontWeight: '800'}}>
              {saving ? 'Saving…' : category ? 'Save changes' : 'Create expense type'}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  </Modal>;
}

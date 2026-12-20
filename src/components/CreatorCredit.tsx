import React from 'react';
import {Image, Text, View} from 'react-native';
import {Code2} from 'lucide-react-native';
import {usePalette} from '../theme/theme';

export function CreatorCredit() {
  const palette = usePalette();
  return <View>
    <View style={{flexDirection: 'row', alignItems: 'center'}}>
      <View style={{width: 44, height: 44, borderRadius: 14, backgroundColor: palette.soft, alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
        <Code2 color={palette.primary} size={21} strokeWidth={2.1}/>
      </View>
      <View style={{flex: 1}}>
        <Text style={{color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2}}>CREATED BY</Text>
        <Text style={{color: palette.text, fontSize: 16, fontWeight: '900', marginTop: 1}}>Akash Das</Text>
        <Text selectable style={{color: palette.primary, fontSize: 11, marginTop: 3}}>akashdas6211@gmail.com</Text>
      </View>
    </View>
    <View style={{height: 1, backgroundColor: palette.border, marginTop: 16, marginBottom: 15}}/>
    <Text style={{color: palette.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.2}}>DESIGNED & DEVELOPED BY</Text>
    <View style={{backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F0F0F0', borderRadius: 15, marginTop: 10, alignItems: 'center', paddingHorizontal: 10}}>
      <Image source={require('../assets/shadowsky-tech.png')} resizeMode="contain" accessibilityLabel="ShadowSky Tech logo"
        style={{width: '100%', height: 78}}/>
    </View>
    <Text style={{color: palette.muted, fontSize: 11, textAlign: 'center', marginTop: 13}}>My Budget · version 1.0.1</Text>
  </View>;
}

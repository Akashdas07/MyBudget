import React from 'react';
import {Alert, Image, Text, View} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';

export const isProfilePhoto = (value?: string | null) => !!value?.startsWith('data:image/');

export async function chooseProfilePhoto(): Promise<string | undefined> {
  const response = await launchImageLibrary({mediaType: 'photo', selectionLimit: 1, maxWidth: 480, maxHeight: 480, quality: 0.6, includeBase64: true});
  if (response.didCancel) return;
  if (response.errorCode) {
    Alert.alert('Photo unavailable', response.errorMessage || 'Please try another photo.');
    return;
  }
  const asset = response.assets?.[0];
  if (!asset?.base64) {
    Alert.alert('Photo unavailable', 'Please try another photo.');
    return;
  }
  return `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`;
}

export function ProfilePhoto({value, name, size, backgroundColor, color}: {
  value?: string | null; name?: string | null; size: number; backgroundColor: string; color: string;
}) {
  const symbol = isProfilePhoto(value) ? '' : value || name?.trim().charAt(0).toUpperCase() || 'A';
  return <View style={{width: size, height: size, borderRadius: size * 0.3, backgroundColor, alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
    {isProfilePhoto(value) ? <Image source={{uri: value!}} style={{width: size, height: size}} resizeMode="cover"/> :
      <Text style={{fontSize: size * 0.46, fontWeight: '900', color}}>{symbol}</Text>}
  </View>;
}

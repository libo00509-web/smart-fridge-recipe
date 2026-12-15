import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Locale } from '../i18n/format';
export const languageKey = 'smart-fridge.language.v1';
export async function loadLanguage(): Promise<Locale> {
  const value = await AsyncStorage.getItem(languageKey);
  return value === 'zh-CN' ? 'zh-CN' : 'ko';
}
export async function saveLanguage(locale: Locale): Promise<void> {
  await AsyncStorage.setItem(languageKey, locale);
}

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { loadLanguage, saveLanguage } from '../storage/languageStorage';
import {
  translator,
  ingredientName,
  itemName,
  quantityText,
  unitName,
  dateText,
  type Locale,
} from './format';
const Context = createContext<{
  locale: Locale;
  changeLanguage: (locale: Locale) => void;
  error: string;
}>({ locale: 'ko', changeLanguage: () => {}, error: '' });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('ko');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    let active = true;
    void loadLanguage()
      .then((value) => {
        if (active) setLocale(value);
      })
      .catch(() => {
        if (active) setError('언어 설정을 불러오지 못했어요. 한국어로 시작해요.');
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web' && ready) {
      document.documentElement.lang = locale;
      document.title = translator(locale)('냉장고 레시피');
    }
  }, [locale, ready]);
  function changeLanguage(value: Locale) {
    setLocale(value);
    setError('');
    pending.current = pending.current
      .catch(() => {})
      .then(() => saveLanguage(value))
      .catch(() => setError('언어 설정을 저장하지 못했어요. 다시 선택해 주세요.'));
  }
  return (
    <Context.Provider value={{ locale, changeLanguage, error }}>
      {ready ? children : null}
    </Context.Provider>
  );
}
export function useI18n() {
  const state = useContext(Context);
  return {
    ...state,
    t: translator(state.locale),
    ingredientName: (name: string) => (name.trim() ? ingredientName(name, state.locale) : name),
    itemName: (item: Parameters<typeof itemName>[0]) => itemName(item, state.locale),
    quantityText: (q: Parameters<typeof quantityText>[0]) => quantityText(q, state.locale),
    unitName: (id: Parameters<typeof unitName>[0]) => unitName(id, state.locale),
    dateText: (date: string | null) => dateText(date, state.locale),
  };
}

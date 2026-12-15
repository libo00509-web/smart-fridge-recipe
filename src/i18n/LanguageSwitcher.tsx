import { Pressable, Text, View } from 'react-native';
import { useI18n } from './context';
import { colors, styles as s } from '../ui/theme';
export function LanguageSwitcher() {
  const { locale, changeLanguage, error, t } = useI18n();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {(['ko', 'zh-CN'] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={value === 'ko' ? '한국어' : '简体中文'}
            accessibilityState={{ selected: value === locale }}
            onPress={() => changeLanguage(value)}
            style={[
              s.chip,
              { paddingVertical: 6, minHeight: 34 },
              value === locale && { backgroundColor: colors.mintLight, borderColor: colors.mint },
            ]}
          >
            <Text style={s.label}>{value === 'ko' ? '한국어' : '简体中文'}</Text>
          </Pressable>
        ))}
      </View>
      {error && (
        <Text accessibilityRole="alert" style={s.error}>
          {t(error)}
        </Text>
      )}
    </View>
  );
}

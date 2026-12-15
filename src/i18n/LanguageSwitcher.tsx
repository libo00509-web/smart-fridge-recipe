import { Pressable, View } from 'react-native';
import { Text } from '../ui/Typography';
import { useI18n } from './context';
import { colors, styles as s } from '../ui/theme';
export function LanguageSwitcher() {
  const { locale, changeLanguage, error, t } = useI18n();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', gap: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        {(['ko', 'zh-CN'] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={value === 'ko' ? '한국어' : '简体中文'}
            aria-pressed={value === locale}
            accessibilityState={{ selected: value === locale }}
            onPress={() => changeLanguage(value)}
            style={[
              s.chip,
              { paddingVertical: 0, paddingHorizontal: 6, minWidth: 44, borderWidth: 0 },
              value === locale && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                s.label,
                { fontSize: 13, color: value === locale ? colors.title : colors.muted },
              ]}
            >
              {value === 'ko' ? '한국어' : '简体中文'}
            </Text>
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

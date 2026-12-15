import {
  Platform,
  Text as NativeText,
  TextInput as NativeInput,
  type TextProps,
  type TextInputProps,
} from 'react-native';
import { useI18n } from '../i18n/context';

// Resolve installed fonts only. Native Android uses its own locale-aware font fallback.
const fonts = {
  ko: Platform.select({
    web: '"Apple SD Gothic Neo", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", system-ui, sans-serif',
    ios: 'Apple SD Gothic Neo',
  }),
  'zh-CN': Platform.select({
    web: '"PingFang SC", "Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", system-ui, sans-serif',
    ios: 'PingFang SC',
  }),
};
function useTypography() {
  const { locale } = useI18n();
  return {
    fontFamily: fonts[locale],
    fontWeight: '400' as const,
    letterSpacing: locale === 'ko' ? -0.1 : 0,
  };
}
export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[useTypography(), style]} />;
}
export function TextInput({ style, ...props }: TextInputProps) {
  return <NativeInput {...props} style={[useTypography(), style]} />;
}

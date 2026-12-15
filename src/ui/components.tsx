import { LanguageSwitcher } from '../i18n/LanguageSwitcher';
import { useI18n } from '../i18n/context';
import { useState, type ReactNode, type Ref } from 'react';
import {
  ActivityIndicator,
  useWindowDimensions,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
  type TextInputProps,
} from 'react-native';
import { Text, TextInput } from './Typography';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, styles as s } from './theme';
const Backdrop = Platform.OS === 'web' ? SafeAreaView : View;
const icons = {
  camera: require('../../assets/figma/c2823.svg'),
  gallery: require('../../assets/figma/18ad2.svg'),
  trash: require('../../assets/figma/3ba63.svg'),
  down: require('../../assets/figma/d631b.svg'),
  calendar: require('../../assets/figma/ae253.svg'),
  plus: require('../../assets/figma/f13f8.svg'),
  edit: require('../../assets/figma/90326.svg'),
  right: require('../../assets/figma/aaa54.svg'),
  back: require('../../assets/figma/b65f6.svg'),
  placeholder: require('../../assets/figma/fdd11.svg'),
  heroPlaceholder: require('../../assets/figma/f2a30.svg'),
  close: require('../../assets/figma/43aba.svg'),
};
export type IconName = keyof typeof icons;
const fallback: Record<IconName, string> = {
  camera: '사진 찍기',
  gallery: '사진 선택',
  trash: '지우기',
  down: '펼치기',
  calendar: '달력',
  plus: '추가하기',
  edit: '편집',
  right: '다음',
  back: '이전',
  placeholder: '그림',
  heroPlaceholder: '그림',
  close: '닫기',
};
export function Icon({ name }: { name: IconName }) {
  const [failed, setFailed] = useState<IconName>();
  const { t } = useI18n();
  if (failed === name)
    return (
      <Text
        aria-hidden
        testID={'icon-fallback-' + name}
        style={[s.label, { fontSize: 12, color: colors.title, textAlign: 'center', flexShrink: 1 }]}
      >
        {t(fallback[name])}
      </Text>
    );
  const size =
    name === 'edit'
      ? 18
      : ['back', 'placeholder'].includes(name)
        ? 24
        : name === 'right'
          ? 16
          : name === 'heroPlaceholder'
            ? 40
            : 20;
  return (
    <Image
      source={icons[name]}
      onError={() => setFailed(name)}
      style={{ width: size, height: size }}
      contentFit="contain"
      loading="eager"
      transition={0}
      accessibilityElementsHidden
    />
  );
}
export function IconButton({
  name,
  label,
  onPress,
}: {
  name: IconName;
  label: string;
  onPress: () => void;
}) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t(label)}
      onPress={onPress}
      style={[s.iconButton, name === 'back' && { marginLeft: -10 }]}
    >
      <Icon name={name} />
    </Pressable>
  );
}
export function Button({
  children,
  onPress,
  outline,
  disabled,
  icon,
  busy,
}: {
  children: ReactNode;
  onPress: () => void;
  outline?: boolean;
  disabled?: boolean;
  icon?: IconName;
  busy?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      accessibilityState={{ disabled: !!disabled || !!busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        outline && s.outline,
        (disabled || busy) && s.disabled,
        pressed && { opacity: 0.7 },
      ]}
    >
      {busy ? <ActivityIndicator color={colors.accent} /> : icon && <Icon name={icon} />}
      <Text style={[s.buttonText, (disabled || busy) && s.disabledText]}>{children}</Text>
    </Pressable>
  );
}
export function Link({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={s.link}>{children}</Text>
    </Pressable>
  );
}
export function Field({
  label,
  ...props
}: TextInputProps & {
  label: string;
}) {
  const { t } = useI18n();
  return (
    <View style={s.stack}>
      <Text style={s.label}>{t(label)}</Text>
      <TextInput
        accessibilityLabel={t(label)}
        placeholderTextColor={colors.muted}
        {...props}
        placeholder={props.placeholder ? t(props.placeholder) : undefined}
        style={[s.input, props.style]}
      />
    </View>
  );
}
export function Chips<T extends string | number>({
  values,
  value,
  onChange,
  label,
}: {
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  const { t } = useI18n();
  return (
    <View style={s.stack}>
      <Text style={s.label}>{t(label)}</Text>
      <View style={s.wrap}>
        {values.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={`${t(label)} ${t(option)}`}
            aria-checked={option === value}
            accessibilityState={{ selected: option === value }}
            onPress={() => onChange(option)}
            style={[s.chip, option === value && s.selectedChip]}
          >
            <Text style={option === value ? [s.label, { color: colors.title }] : s.text}>
              {t(option)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
export function Select<T extends string | number>({
  label,
  values,
  value,
  onChange,
  format = String,
}: {
  label: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
  format?: (value: T) => string;
}) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <View style={s.stack}>
      <Text style={s.label}>{t(label)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t(label)}: ${t(format(value))}`}
        accessibilityState={{ expanded: open }}
        style={[s.input, s.between]}
        onPress={() => setOpen(true)}
      >
        <Text style={[s.text, s.flex, { fontSize: 16 }]}>{t(format(value))}</Text>
        <Icon name="down" />
      </Pressable>
      {open && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          {values.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              aria-checked={option === value}
              accessibilityState={{ selected: option === value }}
              accessibilityLabel={t(format(option))}
              style={[s.chip, value === option && s.selectedChip]}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <Text style={s.text}>{t(format(option))}</Text>
            </Pressable>
          ))}
        </Sheet>
      )}
    </View>
  );
}
export function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { t } = useI18n();

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <Backdrop style={s.backdrop}>
        <View style={s.modal} accessibilityViewIsModal>
          <LanguageSwitcher />
          <View style={s.between}>
            <Text accessibilityRole="header" style={[s.section, s.flex]}>
              {t(title)}
            </Text>
            <IconButton name="close" label={t('닫기')} onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16 }}>
            {children}
          </ScrollView>
          {footer}
        </View>
      </Backdrop>
    </Modal>
  );
}
export function Screen({
  title,
  subtitle,
  onBack,
  children,
  footer,
  edge = false,
  scrollRef,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  edge?: boolean;
  scrollRef?: Ref<React.ComponentRef<typeof ScrollView>>;
}) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  return (
    <>
      <View style={s.header}>
        <View style={s.headingRow}>
          {onBack && <IconButton name="back" label={t('뒤로 가기')} onPress={onBack} />}
          <Text
            accessibilityRole="header"
            style={[s.title, width < 365 && { fontSize: 17, lineHeight: 22 }]}
          >
            {t(title)}
          </Text>
          <LanguageSwitcher />
        </View>
      </View>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          s.content,
          width < 365 && { paddingHorizontal: 14, gap: 12 },
          edge && { paddingHorizontal: 0, paddingVertical: 0, gap: 0 },
        ]}
      >
        {subtitle && <Text style={s.subtitle}>{t(subtitle)}</Text>}
        {children}
      </ScrollView>
      {footer && <View style={s.footer}>{footer}</View>}
    </>
  );
}

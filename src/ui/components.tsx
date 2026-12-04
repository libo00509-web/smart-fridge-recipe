import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Image } from 'expo-image';
import { colors, styles as s } from './theme';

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
export function Icon({ name }: { name: IconName }) {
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={s.iconButton}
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
      {busy ? <ActivityIndicator color={colors.green} /> : icon && <Icon name={icon} />}
      <Text style={s.buttonText}>{children}</Text>
    </Pressable>
  );
}
export function Link({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ paddingVertical: 8 }}>
      <Text style={s.link}>{children}</Text>
    </Pressable>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={s.stack}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#9ca3af"
        {...props}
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
  return (
    <View style={s.stack}>
      <Text style={s.label}>{label}</Text>
      <View style={s.wrap}>
        {values.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={`${label} ${option}`}
            accessibilityState={{ selected: option === value }}
            onPress={() => onChange(option)}
            style={[s.chip, option === value && s.selectedChip]}
          >
            <Text style={s.text}>{option}</Text>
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
  return (
    <View style={s.stack}>
      <Text style={s.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${format(value)}`}
        accessibilityState={{ expanded: open }}
        style={[s.input, s.between]}
        onPress={() => setOpen(true)}
      >
        <Text style={[s.text, s.flex, { fontSize: 16 }]}>{format(value)}</Text>
        <Icon name="down" />
      </Pressable>
      {open && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          {values.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected: option === value }}
              accessibilityLabel={format(option)}
              style={[s.chip, value === option && s.selectedChip]}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              <Text style={s.text}>{format(option)}</Text>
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
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.modal} accessibilityViewIsModal>
          <View style={s.between}>
            <Text accessibilityRole="header" style={[s.section, s.flex]}>
              {title}
            </Text>
            <IconButton name="close" label="닫기" onPress={onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16 }}>
            {children}
          </ScrollView>
          {footer}
        </View>
      </View>
    </Modal>
  );
}
export function Screen({
  title,
  subtitle,
  onBack,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <>
      <View style={s.header}>
        <View style={s.headingRow}>
          {onBack && <IconButton name="back" label="뒤로 가기" onPress={onBack} />}
          <Text accessibilityRole="header" style={[s.title, onBack && { fontSize: 22 }]}>
            {title}
          </Text>
        </View>
        {subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        {children}
      </ScrollView>
      {footer && <View style={s.footer}>{footer}</View>}
    </>
  );
}

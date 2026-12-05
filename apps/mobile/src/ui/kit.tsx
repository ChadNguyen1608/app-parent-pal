// Bộ thành phần nhỏ dùng chung. Quy ước: nút và ô nhập cao tối thiểu 48 (IA đặt ngưỡng 44);
// cảnh báo hiện ngay trong màn (Notice), không dùng popup.
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './Text';
import { C, FONT, RADIUS, SPACE, TOUCH } from './theme';

export { Text } from './Text';

/** Tên cũ giữ cho các màn đang dùng; giá trị lấy từ theme.ts. */
export const COLORS = { primary: C.primary, danger: C.danger, text: C.text, muted: C.textSecondary, line: C.border, bgSoft: C.secondary };
export const MIN_TOUCH = TOUCH.button;

/** top: màn không có thanh tiêu đề (màn trong tab) thì chừa vùng tai thỏ ở trên. */
export function Screen({ children, big, top }: { children: ReactNode; big?: boolean; top?: boolean }) {
  return (
    <SafeAreaView style={s.root} edges={top ? ['top', 'left', 'right'] : ['bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[s.scroll, big && { gap: 20 }]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function H1({ children }: { children: ReactNode }) {
  return <Text style={s.h1} accessibilityRole="header">{children}</Text>;
}
export function P({ children, muted, big }: { children: ReactNode; muted?: boolean; big?: boolean }) {
  return <Text style={[s.p, muted && { color: C.textSecondary }, big && { fontSize: 20, lineHeight: 28 }]}>{children}</Text>;
}

export function Btn({
  label,
  onPress,
  kind = 'primary',
  busy,
  disabled,
  big,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  busy?: boolean;
  disabled?: boolean;
  big?: boolean;
}) {
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      style={[
        s.btn,
        big && { minHeight: 60 },
        kind === 'primary' && { backgroundColor: COLORS.primary },
        kind === 'danger' && { backgroundColor: COLORS.danger },
        kind === 'secondary' && { backgroundColor: C.soft },
        off && { opacity: 0.55 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={kind === 'secondary' ? C.primaryStrong : C.onPrimary} />
      ) : (
        <Text style={[s.btnText, kind === 'secondary' && { color: C.primaryStrong }, big && { fontSize: 20 }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, hint, error, style, ...rest }: TextInputProps & { label: string; hint?: string; error?: string | null }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={C.textSecondary}
        {...rest}
        style={[s.input, style, error ? { borderColor: COLORS.danger } : null]}
      />
      {error ? <Text style={s.errorText}>{error}</Text> : null}
    </View>
  );
}

/** Dòng báo ngay trong màn. Lỗi dùng role alert để đọc màn hình đọc ra ngay. */
export function Notice({ kind = 'error', children }: { kind?: 'error' | 'info'; children: ReactNode }) {
  return (
    <View
      accessibilityRole={kind === 'error' ? 'alert' : undefined}
      style={[s.notice, kind === 'error' ? { backgroundColor: C.dangerBg, borderColor: C.danger } : { backgroundColor: C.secondary, borderColor: C.soft }]}
    >
      <Text style={{ color: C.text, fontSize: 16, lineHeight: 22 }}>{children}</Text>
    </View>
  );
}

/** Chọn một trong vài mục (nút bấm dạng hàng). */
export function Choice({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[s.choice, selected && { borderColor: C.primary, backgroundColor: C.secondary }]}
    >
      <Text style={{ fontSize: 16, color: C.text, fontWeight: selected ? '600' : '400' }}>{label}</Text>
    </Pressable>
  );
}

/** Ô ghi chú nhạt (kiểu "note" của wireframe). */
export function Note({ children }: { children: ReactNode }) {
  return (
    <View style={{ backgroundColor: C.secondary, borderRadius: RADIUS.sm, padding: SPACE.md }}>
      <Text style={{ color: COLORS.muted, fontSize: 14, lineHeight: 20 }}>{children}</Text>
    </View>
  );
}

/** Hàng chọn (hộp tích) có tên và mô tả. */
export function CheckRow({ label, desc, checked, disabled, onPress }: { label: string; desc?: string; checked: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[s.checkRow, disabled && { opacity: 0.6 }]}
    >
      <View style={[s.box, checked && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}>{checked ? <Text style={{ color: C.onPrimary, fontWeight: '700' }}>✓</Text> : null}</View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: COLORS.text }}>{label}</Text>
        {desc ? <Text style={s.hint}>{desc}</Text> : null}
      </View>
    </Pressable>
  );
}

/** Hàng công tắc. */
export function SwitchRow({ label, desc, value, disabled, onValueChange }: { label: string; desc?: string; value: boolean; disabled?: boolean; onValueChange: (v: boolean) => void }) {
  return (
    <View style={s.checkRow}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontSize: 16, color: COLORS.text }}>{label}</Text>
        {desc ? <Text style={s.hint}>{desc}</Text> : null}
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        disabled={disabled}
        onValueChange={onValueChange}
        trackColor={{ false: C.disabled, true: C.soft }}
        thumbColor={value ? C.primary : C.surface}
      />
    </View>
  );
}

export function Center({ children }: { children: ReactNode }) {
  return <View style={s.center}>{children}</View>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgApp },
  scroll: { padding: SPACE.page, gap: 14, flexGrow: 1 },
  h1: { fontSize: 26, lineHeight: 32, fontFamily: FONT.bold, color: C.text },
  p: { fontSize: 16, lineHeight: 23, color: C.text },
  btn: { minHeight: MIN_TOUCH, borderRadius: RADIUS.sm, paddingHorizontal: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  btnText: { color: C.onPrimary, fontSize: 16, fontWeight: '600' },
  label: { fontSize: 15, fontWeight: '600', color: C.text },
  hint: { fontSize: 14, lineHeight: 20, color: C.textSecondary },
  input: { minHeight: MIN_TOUCH, borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.sm, paddingHorizontal: 12, fontSize: 17, color: C.text, backgroundColor: C.input, fontFamily: FONT.regular },
  errorText: { color: C.danger, fontSize: 14 },
  notice: { borderWidth: 1, borderRadius: RADIUS.sm, padding: 12 },
  choice: { minHeight: MIN_TOUCH, borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.sm, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: C.surface },
  checkRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: C.border, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: C.bgApp },
});

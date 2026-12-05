// Thành phần Trang chủ HF-01: ô thành viên (FamilySeat), sao gói (LicenseStar), nút gỡ (RemoveMemberButton),
// thẻ thông tin (InformationCard). Figma: 21:507/512/517 (ô), 21:498/501/504 (sao), 21:522 (gỡ), 21:631 (thẻ).
import type { ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { ChevronRight, Lock, Minus, Plus, Star } from './icons';
import { Text } from './Text';
import { C, RADIUS, TOUCH } from './theme';

export const SEAT_WIDTH = 64;
export const SEAT_GAP = 7;
const SEAT_HEIGHT = 92;

export type SeatKind = 'occupied' | 'empty' | 'locked';

/** Chữ cái đại diện: chữ đầu của từ cuối ("chị Lan" -> "L", "Bố" -> "B"). */
export function initialOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] ?? '';
  return last.charAt(0).toLocaleUpperCase('vi-VN') || '?';
}

export function FamilySeat({
  kind,
  name,
  role,
  label,
  a11yLabel,
  onPress,
  disabled,
  onRemove,
  removeLabel,
}: {
  kind: SeatKind;
  /** Tên hiện trong ô (ô có người) hoặc chữ "Thêm" / "Khóa". */
  label: string;
  name?: string;
  role: string;
  a11yLabel: string;
  onPress?: () => void;
  disabled?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
}) {
  const off = disabled || !onPress || kind === 'locked';
  return (
    <View style={s.seatWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityState={{ disabled: off }}
        disabled={off}
        onPress={onPress}
        style={({ pressed }) => [
          s.seat,
          kind === 'locked' ? s.seatLocked : s.seatOpen,
          pressed && !off && { backgroundColor: C.secondary },
          kind === 'empty' && disabled && { opacity: 0.6 },
        ]}
      >
        <View style={[s.avatar, kind === 'occupied' ? { backgroundColor: C.soft } : { backgroundColor: C.secondary }]}>
          {kind === 'occupied' ? <Text style={s.initial}>{initialOf(name ?? label)}</Text> : null}
          {kind === 'empty' ? <Plus color={C.primary} size={22} strokeWidth={2.5} /> : null}
          {kind === 'locked' ? <Lock color={C.textSecondary} size={18} strokeWidth={2} /> : null}
        </View>
        <Text numberOfLines={1} style={[s.label, kind === 'empty' && { color: C.primaryStrong }, kind === 'locked' && { color: C.textSecondary }]}>
          {label}
        </Text>
        <Text numberOfLines={1} style={s.role}>
          {role}
        </Text>
      </Pressable>
      {onRemove ? <RemoveMemberButton label={removeLabel ?? ''} onPress={onRemove} /> : null}
    </View>
  );
}

/** Nút gỡ (−) ở góc ô. Hình 22, vùng bấm nới bằng hitSlop để không đè lên sao phía trên. */
export function RemoveMemberButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8} style={s.remove}>
      <Minus color={C.danger} size={14} strokeWidth={3} />
    </Pressable>
  );
}

export type StarState = 'subscribed' | 'free' | 'locked' | 'none';

/** Sao gói phía trên ô. Vùng bấm 44×44, hình 28×28. 'none': chừa chỗ trống để các ô thẳng hàng. */
export function LicenseStar({ state, a11yLabel, onPress }: { state: StarState; a11yLabel?: string; onPress?: () => void }) {
  if (state === 'none') return <View style={s.starHit} />;
  const box =
    state === 'subscribed'
      ? { backgroundColor: C.goldBg, borderColor: C.goldStroke }
      : state === 'free'
        ? { backgroundColor: C.disabled, borderColor: C.disabled }
        : { backgroundColor: C.disabled, borderColor: C.disabled, opacity: 0.6 };
  const inner = (
    <View style={[s.starBox, box]}>
      {state === 'locked' ? null : (
        <Star
          size={16}
          color={state === 'subscribed' ? C.goldStroke : C.textSecondary}
          fill={state === 'subscribed' ? C.gold : C.textSecondary}
          strokeWidth={1.5}
        />
      )}
    </View>
  );
  if (!onPress || state === 'locked') {
    return (
      <View style={s.starHit} accessible={!!a11yLabel} accessibilityLabel={a11yLabel}>
        {inner}
      </View>
    );
  }
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a11yLabel} onPress={onPress} style={s.starHit}>
      {inner}
    </Pressable>
  );
}

/** Chú giải: ★ Subscribed ★ Free. */
export function LicenseLegend({ subscribed, free }: { subscribed: string; free: string }) {
  return (
    <View style={s.legend}>
      <Star size={13} color={C.goldStroke} fill={C.gold} strokeWidth={1.5} />
      <Text style={s.legendText}>{subscribed}</Text>
      <Star size={13} color={C.textSecondary} fill={C.textSecondary} strokeWidth={1.5} />
      <Text style={s.legendText}>{free}</Text>
    </View>
  );
}

/** Ô ảnh minh họa; chưa có ảnh thì hiện khung nền nhạt đúng kích thước (ảnh chờ chủ sản phẩm gửi). */
export function Art({ source, style }: { source: ImageSourcePropType | null; style: object }) {
  if (!source) return <View style={[style, { backgroundColor: C.soft, opacity: 0.5 }]} />;
  return <Image source={source} style={style} resizeMode="contain" accessibilityIgnoresInvertColors />;
}

export function InformationCard({
  title,
  description,
  thumbnail,
  onPress,
  badge,
}: {
  title: string;
  description: string;
  thumbnail: ImageSourcePropType | null;
  onPress: () => void;
  badge?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      onPress={onPress}
      style={({ pressed }) => [s.info, pressed && { backgroundColor: C.secondary }]}
    >
      <Art source={thumbnail} style={s.thumb} />
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={s.infoTitle}>{title}</Text>
        <Text style={s.infoDesc}>{description}</Text>
        {badge}
      </View>
      <ChevronRight color={C.primary} size={22} strokeWidth={2.5} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  seatWrap: { width: SEAT_WIDTH, height: SEAT_HEIGHT },
  seat: { width: SEAT_WIDTH, height: SEAT_HEIGHT, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 4 },
  seatOpen: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  seatLocked: { backgroundColor: C.disabled },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 20, fontWeight: '600', color: C.primary },
  label: { fontSize: 13, fontWeight: '600', color: C.text, maxWidth: SEAT_WIDTH - 6 },
  role: { fontSize: 11, color: C.textSecondary, maxWidth: SEAT_WIDTH - 6 },
  remove: { position: 'absolute', top: -4, right: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: C.dangerBg, alignItems: 'center', justifyContent: 'center' },
  starHit: { width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
  starBox: { width: 28, height: 28, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendText: { fontSize: 12, color: C.textSecondary, marginRight: 6 },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 94,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  thumb: { width: 68, height: 68, borderRadius: 12 },
  infoTitle: { fontSize: 15, fontWeight: '600', color: C.text },
  infoDesc: { fontSize: 13, color: C.textSecondary },
});

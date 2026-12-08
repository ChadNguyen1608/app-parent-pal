// Thành phần trang của con HF-02: ô tính năng (26:516), hàng hành động (26:520), tab của con (26:523/525),
// dòng lịch (26:527), thẻ tiến độ, thẻ đề xuất với Duyệt (26:531) / Từ chối (26:533).
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ChevronDown, ChevronRight, type LucideIcon } from './icons';
import { Text } from './Text';
import { C, RADIUS, TOUCH } from './theme';

export function ChildFeatureTile({ label, Icon, onPress }: { label: string; Icon: LucideIcon; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.tile, pressed && { backgroundColor: C.secondary }]}>
      <View style={s.tileIcon}>
        <Icon color={C.primary} size={22} strokeWidth={2} />
      </View>
      <Text style={s.tileLabel} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ChildActionRow({ label, onPress, dropdown, a11yLabel }: { label: string; onPress: () => void; dropdown?: boolean; a11yLabel?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a11yLabel ?? label} onPress={onPress} style={({ pressed }) => [s.row, pressed && { backgroundColor: C.secondary }]}>
      <View style={s.rowLeft}>
        <Text style={s.rowLabel} numberOfLines={1}>
          {label}
        </Text>
        {dropdown ? <ChevronDown color={C.text} size={16} strokeWidth={2.5} /> : null}
      </View>
      <ChevronRight color={C.primary} size={20} strokeWidth={2.5} />
    </Pressable>
  );
}

export function ChildTabs<K extends string>({ tabs, value, onChange }: { tabs: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  return (
    <View style={s.tabs} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const on = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tab.label}
            onPress={() => onChange(tab.key)}
            style={[s.tab, on ? { backgroundColor: C.soft } : { backgroundColor: C.surface }]}
          >
            <Text style={[s.tabText, { color: on ? C.primaryStrong : C.textSecondary }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProgressOverview({ title, value, done, total }: { title: string; value: string; done: number; total: number }) {
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <View style={s.card}>
      <View style={s.progressHead}>
        <Text style={s.progressTitle}>{title}</Text>
        <Text style={s.progressValue}>{value}</Text>
      </View>
      <View style={s.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: done }}>
        <View style={[s.fill, { width: `${pct * 100}%` }]} />
      </View>
    </View>
  );
}

/** Dòng lịch: giờ, tên khối, trạng thái (Đã xong / Bố mẹ xác nhận / Con đánh dấu). action: nút Xong/Hoàn tác (Owner, khối markBy PARENT). */
export function ChildScheduleRow({
  time,
  title,
  status,
  done,
  action,
}: {
  time: string;
  title: string;
  status?: string | null;
  done?: boolean;
  action?: { label: string; a11yLabel: string; onPress: () => void; busy?: boolean; disabled?: boolean };
}) {
  return (
    <View style={s.schedRow}>
      <View style={[s.timePill, done && { backgroundColor: C.soft }]}>
        <Text style={s.timeText}>{time}</Text>
      </View>
      <View style={s.schedBody}>
        <Text style={[s.schedTitle, done && { color: C.textSecondary }]}>{title}</Text>
        {status ? <Text style={[s.schedStatus, done && { color: C.primaryStrong }]}>{status}</Text> : null}
      </View>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.a11yLabel}
          accessibilityState={{ disabled: !!(action.disabled || action.busy), busy: !!action.busy }}
          disabled={action.disabled || action.busy}
          onPress={action.onPress}
          style={[s.checkBtn, done ? { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border } : { backgroundColor: C.primary }, action.disabled && !action.busy && { opacity: 0.6 }]}
        >
          {action.busy ? (
            <ActivityIndicator color={done ? C.primaryStrong : C.onPrimary} />
          ) : (
            <Text style={[s.checkText, { color: done ? C.primaryStrong : C.onPrimary }]}>{action.label}</Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

/** Nút Duyệt (chính) / Từ chối (phụ), cao 44 như HF. pending: hiện vòng chờ và khóa cả hai nút (chống bấm hai lần). */
export function DecisionButton({ label, kind, onPress, pending, disabled }: { label: string; kind: 'approve' | 'reject'; onPress: () => void; pending?: boolean; disabled?: boolean }) {
  const off = disabled || pending;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!pending }}
      disabled={off}
      onPress={onPress}
      style={[s.decision, kind === 'approve' ? { backgroundColor: C.primary } : { backgroundColor: C.soft }, off && { opacity: 0.6 }]}
    >
      {pending ? (
        <ActivityIndicator color={kind === 'approve' ? C.onPrimary : C.primaryStrong} />
      ) : (
        <Text style={[s.decisionText, { color: kind === 'approve' ? C.onPrimary : C.primaryStrong }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  tile: {
    flexBasis: '30%',
    flexGrow: 1,
    height: 86,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  tileIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.secondary, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontSize: 13, fontWeight: '600', color: C.text },
  row: {
    minHeight: 48,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  rowLabel: { fontSize: 14, fontWeight: '600', color: C.text, flexShrink: 1 },
  tabs: { flexDirection: 'row', gap: 10 },
  tab: { flex: 1, height: TOUCH.min, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 14, fontWeight: '600' },
  card: { borderRadius: RADIUS.card, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  progressHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  progressTitle: { fontSize: 16, fontWeight: '600', color: C.text, flexShrink: 1 },
  progressValue: { fontSize: 24, fontWeight: '600', color: C.primary },
  track: { height: 8, borderRadius: 4, backgroundColor: C.secondary, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.primary },
  schedRow: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44 },
  timePill: { backgroundColor: C.secondary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, minWidth: 64, alignItems: 'center' },
  timeText: { fontSize: 15, fontWeight: '500', color: C.primaryStrong },
  schedBody: { flex: 1, gap: 2 },
  schedTitle: { fontSize: 16, fontWeight: '600', color: C.text },
  schedStatus: { fontSize: 13, color: C.textSecondary },
  checkBtn: { minHeight: TOUCH.min, minWidth: 76, borderRadius: RADIUS.sm, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  checkText: { fontSize: 14, fontWeight: '600' },
  decision: { flex: 1, minHeight: TOUCH.min, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  decisionText: { fontSize: 15, fontWeight: '600' },
});

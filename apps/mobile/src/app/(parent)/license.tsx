import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PLAN_RULES, childLicenseLine, coolingDown, cooldownLine, planLines, poolLicenses, tierLabel } from '@/data/plan';
import { useApp } from '@/state/app';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';

// Màn license của FamilySpace (D-77, V1.0 mục 3): gói, các con với license, cấp từ Pool, chuyển giữa các con, thu hồi về Pool.
// Cooldown 7 ngày mỗi license (LIC-03): chưa đủ thì nút bị khóa và ghi ngày được chuyển lại; máy chủ vẫn kiểm lại. Câu chữ tạm: xem src/data/plan.ts.
export default function License() {
  const router = useRouter();
  const { api, home, plan, refreshPlan } = useApp();
  const act = useAction();
  useFocusEffect(
    useCallback(() => {
      void refreshPlan().catch(() => undefined);
    }, [refreshPlan]),
  );
  async function run(fn: () => Promise<unknown>) {
    await act.run(async () => {
      await fn();
      await refreshPlan().catch(() => undefined);
    });
  }
  if (!plan) {
    return (
      <Screen>
        <H1>License của gia đình</H1>
        <P muted>Chưa đọc được thông tin gói. Bạn thử lại sau nhé.</P>
      </Screen>
    );
  }
  const names = new Map((home?.children ?? []).map((c) => [c.id, c.callName]));
  const pool = poolLicenses(plan);
  return (
    <Screen>
      <H1>License của gia đình</H1>
      <View style={s.card} accessibilityRole="summary">
        <Text style={s.name}>{`Gói: ${tierLabel(plan)}`}</Text>
        {planLines(plan).map((line) => (
          <P key={line} muted>
            {line}
          </P>
        ))}
        {plan.tier === 'FREE' && plan.trialAvailable ? (
          <Btn label={`Dùng thử ${plan.trialDays} ngày`} kind="secondary" onPress={() => router.push({ pathname: '/(parent)/can-goi', params: { rule: PLAN_RULES.capChild } })} />
        ) : null}
        <P muted>{`License chưa cấp cho con: ${pool.length}`}</P>
      </View>
      {plan.children.map((c) => {
        const name = names.get(c.childId) ?? 'Con';
        const cool = cooldownLine(c.cooldownUntil);
        const blocked = c.licenseId !== null && coolingDown(c.cooldownUntil);
        const others = plan.children.filter((o) => o.childId !== c.childId && !o.licenseActive);
        return (
          <View key={c.childId} style={s.card}>
            <Text style={s.name}>{name}</Text>
            <P muted>{childLicenseLine(c)}</P>
            {c.licenseActive && cool ? <P muted>{cool}</P> : null}
            {c.licenseActive && c.licenseId
              ? [
                  ...others.map((o) => (
                    <Btn key={o.childId} label={`Chuyển license sang ${names.get(o.childId) ?? 'con khác'}`} kind="secondary" disabled={blocked || act.busy} onPress={() => run(() => api.licenseAssign(c.licenseId as string, o.childId))} />
                  )),
                  <Btn key="release" label="Trả license về kho" kind="secondary" disabled={act.busy} onPress={() => run(() => api.licenseRelease(c.licenseId as string))} />,
                ]
              : pool.map((l) => (
                  <Btn key={l.id} label={`Cấp license cho ${name}`} kind="secondary" disabled={act.busy} onPress={() => run(() => api.licenseAssign(l.id, c.childId))} />
                ))}
          </View>
        );
      })}
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn label="Quay lại" kind="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(parent)/(tabs)/gia-dinh'))} />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: '#C9CED6', borderRadius: 12, padding: 14, gap: 8 },
  name: { fontSize: 20, fontWeight: '700' },
});

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';

import { PLAN_RULES, childLicenseLine, coolingDown, cooldownLine, planLines, poolLicenses, tierLabel } from '@/data/plan';
import { useApp } from '@/state/app';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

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
        <H1>{t('license.tieu_de.license_cua_gia_dinh')}</H1>
        <P muted>{t('license.cau.chua_doc_duoc_goi')}</P>
      </Screen>
    );
  }
  const names = new Map((home?.children ?? []).map((c) => [c.id, c.callName]));
  const pool = poolLicenses(plan);
  return (
    <Screen>
      <H1>{t('license.tieu_de.license_cua_gia_dinh')}</H1>
      <View style={s.card} accessibilityRole="summary">
        <Text style={s.name}>{t('pa03.chu.goi', { tierLabel: tierLabel(plan) })}</Text>
        {planLines(plan).map((line) => (
          <P key={line} muted>
            {line}
          </P>
        ))}
        {plan.tier === 'FREE' && plan.trialAvailable ? (
          <Btn label={t('pa03.nut.dung_thu_ngay', { trialDays: plan.trialDays })} kind="secondary" onPress={() => router.push({ pathname: '/(parent)/can-goi', params: { rule: PLAN_RULES.capChild } })} />
        ) : null}
        <P muted>{t('license.cau.chua_cap_cho_con', { count: pool.length })}</P>
      </View>
      {plan.children.map((c) => {
        const name = names.get(c.childId) ?? t('license.cau.con');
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
                    <Btn key={o.childId} label={t('license.nut.chuyen_sang', { name: names.get(o.childId) ?? t('license.cau.con_khac') })} kind="secondary" disabled={blocked || act.busy} onPress={() => run(() => api.licenseAssign(c.licenseId as string, o.childId))} />
                  )),
                  <Btn key="release" label={t('license.nut.tra_ve_kho')} kind="secondary" disabled={act.busy} onPress={() => run(() => api.licenseRelease(c.licenseId as string))} />,
                ]
              : pool.slice(0, 1).map((l) => ( // một nút cho mỗi con, dùng license đầu tiên trong kho
                  <Btn key={l.id} label={t('license.nut.cap_cho', { name })} kind="secondary" disabled={act.busy} onPress={() => run(() => api.licenseAssign(l.id, c.childId))} />
                ))}
          </View>
        );
      })}
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn label={t('license.nut.quay_lai')} kind="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(parent)/(tabs)/gia-dinh'))} />
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.card, backgroundColor: C.surface, padding: 14, gap: 8 },
  name: { fontSize: 20, fontWeight: '700' },
});

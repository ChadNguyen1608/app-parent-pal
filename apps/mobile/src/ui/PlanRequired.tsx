// Màn đơn giản "Cần gói" (D-77, D-78). Dùng khi máy chủ báo PLAN_REQUIRED (vượt sức chứa) hoặc DEVICE_LIMIT, hoặc app đã biết gói chưa đủ.
// Hộ chưa từng có license (plan.trialAvailable) thì có nút "Dùng thử" (10 ngày, một lần). Câu chữ tạm: xem src/data/plan.ts.
import { PLAN_CONTACT_NOTE, PLAN_RULES, planRequiredCopy } from '../data/plan';
import { useApp } from '../state/app';
import { Btn, H1, Notice, P, Screen } from './kit';
import { useAction } from './useAction';
import { t } from '@/content/cau-chu';

export function PlanRequiredView({ rule, onBack }: { rule?: string | null; onBack: () => void }) {
  const { api, plan, refreshPlan } = useApp();
  const act = useAction();
  // Lời mời dùng thử chỉ khi hộ đang FREE và còn dùng thử được; không mời khi lý do là hết số máy (dùng thử không giúp được).
  const offer = plan?.trialAvailable === true && plan.tier === 'FREE' && rule !== PLAN_RULES.deviceLimit;
  const copy = planRequiredCopy(rule, offer ? plan?.trialDays : null);
  async function start() {
    const ok = await act.run(async () => {
      await api.trialStart();
      await refreshPlan().catch(() => undefined);
    });
    if (ok) onBack();
  }
  return (
    <Screen>
      <H1>{copy.title}</H1>
      <P>{copy.body}</P>
      {offer ? <Btn label={t('goi_can.nut.dung_thu_ngay', { trialDays: plan?.trialDays })} onPress={start} busy={act.busy} /> : null}
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Notice kind="info">{PLAN_CONTACT_NOTE}</Notice>
      <Btn label={t('goi_can.nut.quay_lai')} kind="secondary" onPress={onBack} />
    </Screen>
  );
}

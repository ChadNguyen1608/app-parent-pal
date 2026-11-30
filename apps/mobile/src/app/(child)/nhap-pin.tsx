import { useState } from 'react';

import { PIN_LENGTH, checkPin } from '@/data/validate';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// CA-12 Nhập Parent PIN để hủy kết nối. Máy chủ kiểm PIN, đếm lần sai và khóa; lời hiện ngay trong màn (không popup):
// "còn N lần thử" hoặc "tạm khóa, thử lại sau X phút". Máy con gửi kèm binding_epoch; epoch cũ (CONFLICT_REV) thì đọc lại liên kết.
export default function NhapPin() {
  const { api, childId, bindingEpoch, onUnlinked, refreshBinding } = useApp();
  const [pin, setPin] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [reloaded, setReloaded] = useState<string | null>(null);
  const act = useAction();

  async function submit() {
    const bad = checkPin(pin);
    setFieldError(bad);
    setReloaded(null);
    if (bad || !childId) return;
    if (bindingEpoch === null) {
      // Chưa biết epoch (hiếm): đọc lại liên kết trước, không gửi thiếu epoch.
      const ok = await act.run(async () => {
        if (!(await refreshBinding())) return;
        setReloaded(t('ca12.cau.minh_vua_tai_lai_thong'));
      });
      if (!ok) setPin('');
      return;
    }
    const ok = await act.run(() => api.unlinkDevice(childId, pin, bindingEpoch));
    if (ok) {
      await onUnlinked(); // cổng ở _layout đưa về CA-01
      return;
    }
    setPin('');
  }

  // CONFLICT_REV: liên kết đã đổi. Đọc lại; nếu không còn liên kết thì app tự về màn chưa ghép.
  async function reload() {
    await act.run(async () => {
      const still = await refreshBinding();
      if (still) setReloaded(t('ca12.cau.minh_da_tai_lai_thong'));
    });
  }

  const conflict = act.failure?.code === 'CONFLICT_REV';

  return (
    <Screen big>
      <H1>{t('ca12.tieu_de.can_bo_me_nhap_pin')}</H1>
      <P big>{t('ca12.doan.chi_bo_me_huy_duoc')}</P>
      <Field label={t('ca12.nhan.pin_so', { pinLength: PIN_LENGTH })} value={pin} onChangeText={(t) => { setPin(t.replace(/\D/g, '').slice(0, PIN_LENGTH)); setFieldError(null); }} keyboardType="number-pad" secureTextEntry maxLength={PIN_LENGTH} error={fieldError} />
      {act.error ? <Notice>{act.error}</Notice> : null}
      {reloaded ? <Notice kind="info">{reloaded}</Notice> : null}
      {conflict ? <Btn big kind="secondary" label={t('ca12.nut.tai_lai_thong_tin_ket')} onPress={() => void reload()} busy={act.busy} /> : null}
      <Btn big kind="danger" label={t('ca12.nut.huy_ket_noi')} onPress={submit} busy={act.busy} />
    </Screen>
  );
}

import { useRouter } from 'expo-router';
import { useState } from 'react';

import { PIN_LENGTH, checkPin } from '@/data/validate';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-14 Parent PIN: đặt hoặc đổi (pin_set, không cần PIN cũ). PIN không hiện lại. Mục đích: con không tự hủy liên kết.
// Lần ghép máy đầu tiên đặt PIN ngay trong PA-13 (pair_confirm p_pin), màn này dùng khi muốn đặt trước hoặc đổi.
export default function DatPin() {
  const router = useRouter();
  const { api } = useApp();
  const [pin, setPin] = useState('');
  const [again, setAgain] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const act = useAction();

  async function submit() {
    const bad = checkPin(pin, again);
    setFieldError(bad);
    if (bad) return;
    const ok = await act.run(() => api.pinSet(pin));
    if (ok) {
      setPin('');
      setAgain('');
      setDone(true);
    }
  }

  if (done) {
    return (
      <Screen>
        <H1>{t('pa14.tieu_de.da_luu_ma_pin')}</H1>
        <P>{t('pa14.doan.tu_nay_con_muon_huy')}</P>
        <Btn label={t('pa14.nut.xong')} onPress={() => router.replace('/(parent)/(tabs)/gia-dinh')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>{t('pa14.tieu_de.ma_pin_cua_bo_me')}</H1>
      <P>{t('pa14.doan.ma_pin_giup_con_khong', { pinLength: PIN_LENGTH })}</P>
      <Field label={t('pa14.nhan.pin_so', { pinLength: PIN_LENGTH })} value={pin} onChangeText={(t) => { setPin(t.replace(/\D/g, '').slice(0, PIN_LENGTH)); setFieldError(null); }} keyboardType="number-pad" secureTextEntry maxLength={PIN_LENGTH} />
      <Field label={t('pa14.nhan.nhap_lai_pin')} value={again} onChangeText={(t) => { setAgain(t.replace(/\D/g, '').slice(0, PIN_LENGTH)); setFieldError(null); }} keyboardType="number-pad" secureTextEntry maxLength={PIN_LENGTH} error={fieldError} />
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn label={t('pa14.nut.luu_pin')} onPress={submit} busy={act.busy} />
    </Screen>
  );
}

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import type { ApiError } from '@/data/errors';
import type { PairQr } from '@/data/types';
import { PIN_EXISTS_HINT, PIN_LENGTH, PIN_REQUIRED_HINT, PIN_REQUIRED_RULE, checkPin } from '@/data/validate';
import { useApp } from '@/state/app';
import { Btn, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { PlanRequiredView } from '@/ui/PlanRequired';
import { QrCode } from '@/ui/QrCode';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

const isPinRequired = (e: ApiError | null) => e?.code === 'VALIDATION' && e.rule === PIN_REQUIRED_RULE && e.userMessage.startsWith(PIN_REQUIRED_HINT);
const isPinExists = (e: ApiError | null) => e?.code === 'VALIDATION' && e.rule === PIN_REQUIRED_RULE && e.userMessage.startsWith(PIN_EXISTS_HINT);

/** Giờ:phút theo giờ Việt Nam. */
function timeVn(iso: string | null): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms + 7 * 3_600_000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

// PA-13 (D-80, ID-01): Owner tạo QR dùng một lần cho một con; máy con quét. Mã 6 số giữ làm đường dự phòng (nút cuối màn).
// Như ghép bằng mã: lần đầu chưa có Parent PIN thì máy chủ báo "Cần đặt Parent PIN", màn hiện ô đặt PIN rồi tạo lại.
export default function GhepQr() {
  const router = useRouter();
  const { childId } = useLocalSearchParams<{ childId?: string }>();
  const { api, home } = useApp();
  const child = home?.children.find((c) => c.id === childId) ?? null;
  const [qr, setQr] = useState<PairQr | null>(null);
  const [expired, setExpired] = useState(false);
  const [needPin, setNeedPin] = useState(false);
  const [pin, setPin] = useState('');
  const [again, setAgain] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const act = useAction();

  async function create() {
    if (!child) return;
    const badPin = needPin ? checkPin(pin, again) : null;
    setPinError(badPin);
    if (badPin) return;
    let r: PairQr | null = null;
    const ok = await act.run(async () => {
      r = await api.pairQrCreate(child.id, needPin ? pin : undefined);
    });
    if (ok && r) {
      setQr(r);
      setExpired(false);
      setNeedPin(false);
      setPin('');
      setAgain('');
    }
  }

  const failure = act.failure;
  useEffect(() => {
    if (isPinRequired(failure)) setNeedPin(true);
    else if (isPinExists(failure)) setNeedPin(false);
  }, [failure]);

  // Hết hạn: ẩn mã (không để con quét mã đã hết hạn rồi báo lỗi).
  useEffect(() => {
    if (!qr?.expiresAt) return;
    const left = Date.parse(qr.expiresAt) - Date.now();
    if (left <= 0) {
      setExpired(true);
      return;
    }
    const tm = setTimeout(() => setExpired(true), left);
    return () => clearTimeout(tm);
  }, [qr]);

  // Mở màn là tạo mã ngay (lần đầu có thể cần PIN).
  useEffect(() => {
    if (child && !qr) void create();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [child?.id]);

  if (failure?.code === 'DEVICE_LIMIT') {
    return <PlanRequiredView rule={failure.rule} onBack={() => router.back()} />;
  }

  if (!child) {
    return (
      <Screen>
        <H1>{t('pa13qr.tieu_de_man')}</H1>
        <P>{t('pa13qr.cau.chon_con')}</P>
        <Btn label={t('maycon.nut.quay_lai')} kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>{t('pa13qr.tieu_de.ghep_may_cua', { callName: child.callName })}</H1>
      <P>{t('pa13qr.doan.huong_dan')}</P>
      {qr && !expired ? (
        <>
          <QrCode value={qr.payload} label={t('pa13qr.nhan_doc.ma_qr', { callName: child.callName })} />
          <P muted>{t('pa13qr.cau.het_han_luc', { time: timeVn(qr.expiresAt) })}</P>
          <P>{t('pa13qr.doan.sau_khi_quet')}</P>
          {qr.pinSet ? <P>{t('pa13.doan.ma_pin_cua_bo_me')}</P> : null}
        </>
      ) : null}
      {expired ? <Notice>{t('pa13qr.thong_bao.ma_het_han')}</Notice> : null}
      {needPin ? (
        <>
          <Notice kind="info">{t('pa13.thong_bao.day_la_lan_ghep_dau')}</Notice>
          <Field label={t('pa13.nhan.dat_pin_so', { pinLength: PIN_LENGTH })} value={pin} onChangeText={(v) => { setPin(v.replace(/\D/g, '').slice(0, PIN_LENGTH)); setPinError(null); }} keyboardType="number-pad" secureTextEntry maxLength={PIN_LENGTH} />
          <Field label={t('pa13.nhan.nhap_lai_pin')} value={again} onChangeText={(v) => { setAgain(v.replace(/\D/g, '').slice(0, PIN_LENGTH)); setPinError(null); }} keyboardType="number-pad" secureTextEntry maxLength={PIN_LENGTH} error={pinError} />
          <Btn label={t('pa13qr.nut.tao_ma')} onPress={create} busy={act.busy} />
        </>
      ) : null}
      {act.error && !isPinRequired(failure) ? <Notice>{act.error}</Notice> : null}
      {!needPin && (expired || (!qr && !act.busy)) ? <Btn label={t('pa13qr.nut.tao_ma_moi')} onPress={create} busy={act.busy} /> : null}
      <Btn label={t('pa13qr.nut.xong')} kind="secondary" onPress={() => router.replace('/(parent)/(tabs)/gia-dinh')} />
      <Btn label={t('pa13qr.nut.dung_ma_6_so')} kind="secondary" onPress={() => router.push({ pathname: '/(parent)/ghep-may', params: { childId: child.id } })} />
    </Screen>
  );
}

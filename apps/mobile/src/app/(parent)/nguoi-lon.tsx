import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';

import type { Adult, GuardianInvite } from '@/data/types';
import { useApp } from '@/state/app';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { QrCode } from '@/ui/QrCode';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

/** Giờ:phút theo giờ Việt Nam. */
function timeVn(iso: string | null): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms + 7 * 3_600_000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

// D-86: người lớn trong gia đình. Owner mời Guardian bằng QR (mã 6 số dự phòng), hạn ngắn: tạo xong người kia quét ngay.
// Owner gỡ được Guardian (có bước xác nhận). Guardian chỉ xem danh sách.
export default function NguoiLon() {
  const { api, home } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  const [adults, setAdults] = useState<Adult[] | null>(null);
  const [invite, setInvite] = useState<GuardianInvite | null>(null);
  const [expired, setExpired] = useState(false);
  const [confirming, setConfirming] = useState<Adult | null>(null);
  const load = useAction();
  const act = useAction();

  const reload = useCallback(async () => {
    await load.run(async () => setAdults(await api.listAdults()));
  }, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  // Hết hạn: ẩn mã để người kia không quét mã đã hết hạn.
  useEffect(() => {
    if (!invite?.expiresAt) return;
    const left = Date.parse(invite.expiresAt) - Date.now();
    if (left <= 0) {
      setExpired(true);
      return;
    }
    const tm = setTimeout(() => setExpired(true), left);
    return () => clearTimeout(tm);
  }, [invite]);

  async function create(kind: 'QR' | 'CODE') {
    let r: GuardianInvite | null = null;
    const ok = await act.run(async () => {
      r = await api.guardianInviteCreate(kind);
    });
    if (ok && r) {
      setInvite(r);
      setExpired(false);
    }
  }

  async function cancel() {
    const ok = await act.run(() => api.guardianInviteCancel());
    if (ok) setInvite(null);
  }

  async function remove(a: Adult) {
    const ok = await act.run(() => api.guardianRemove(a.memberId));
    if (ok) {
      setConfirming(null);
      await reload();
    }
  }

  const guardians = (adults ?? []).filter((a) => a.role !== 'PRIMARY');

  return (
    <Screen>
      <H1>{t('nguoilon.tieu_de.nguoi_lon')}</H1>
      <P>{t('nguoilon.doan.guardian_lam_gi')}</P>
      {load.error ? <Notice>{load.error}</Notice> : null}
      {(adults ?? []).map((a) => (
        <View key={a.memberId} style={s.card}>
          <Text style={s.name}>{a.isSelf ? t('nguoilon.chu.ban', { callName: a.callName }) : a.callName}</Text>
          <P muted>{a.role === 'PRIMARY' ? t('nguoilon.vai.owner') : t('nguoilon.vai.guardian')}</P>
          {isOwner && a.role !== 'PRIMARY' ? (
            confirming?.memberId === a.memberId ? (
              <>
                <Notice kind="info">{t('nguoilon.cau.go_xac_nhan', { callName: a.callName })}</Notice>
                <Btn label={t('nguoilon.nut.go_that', { callName: a.callName })} onPress={() => void remove(a)} busy={act.busy} />
                <Btn label={t('nguoilon.nut.thoi')} kind="secondary" onPress={() => setConfirming(null)} disabled={act.busy} />
              </>
            ) : (
              <Btn label={t('nguoilon.nut.go', { callName: a.callName })} kind="secondary" onPress={() => setConfirming(a)} />
            )
          ) : null}
        </View>
      ))}
      {adults && guardians.length === 0 ? <P muted>{t('nguoilon.cau.chua_co_guardian')}</P> : null}

      {isOwner ? (
        <>
          {invite && !expired ? (
            <View style={s.card}>
              {invite.kind === 'QR' && invite.payload ? (
                <>
                  <P>{t('nguoilon.doan.quet_qr')}</P>
                  <QrCode value={invite.payload} label={t('nguoilon.nhan_doc.ma_qr')} />
                </>
              ) : null}
              {invite.kind === 'CODE' && invite.code ? (
                <>
                  <P>{t('nguoilon.doan.nhap_ma')}</P>
                  <Text style={s.code} accessibilityLabel={t('nguoilon.nhan_doc.ma_6_so', { code: invite.code.split('').join(' ') })}>
                    {invite.code}
                  </Text>
                </>
              ) : null}
              <P muted>{t('nguoilon.cau.het_han_luc', { time: timeVn(invite.expiresAt) })}</P>
              {invite.kind === 'QR' ? (
                <Btn label={t('nguoilon.nut.dung_ma_6_so')} kind="secondary" onPress={() => void create('CODE')} busy={act.busy} />
              ) : (
                <Btn label={t('nguoilon.nut.dung_qr')} kind="secondary" onPress={() => void create('QR')} busy={act.busy} />
              )}
              <Btn label={t('nguoilon.nut.huy_loi_moi')} kind="secondary" onPress={() => void cancel()} disabled={act.busy} />
              <Btn label={t('nguoilon.nut.da_quet_xong')} kind="secondary" onPress={() => { setInvite(null); void reload(); }} />
            </View>
          ) : null}
          {expired ? <Notice>{t('nguoilon.thong_bao.ma_het_han')}</Notice> : null}
          {!invite || expired ? <Btn label={t('nguoilon.nut.moi_guardian')} onPress={() => void create('QR')} busy={act.busy} /> : null}
        </>
      ) : null}
      {act.error ? <Notice>{act.error}</Notice> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.card, backgroundColor: C.surface, padding: 14, gap: 8 },
  name: { fontSize: 20, fontWeight: '700' },
  code: { fontSize: 40, fontWeight: '700', letterSpacing: 8, textAlign: 'center' },
});

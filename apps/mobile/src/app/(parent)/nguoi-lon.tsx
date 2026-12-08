import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';

import type { Adult, GuardianInvite, OwnerTransfer } from '@/data/types';
import { useApp } from '@/state/app';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { QrCode } from '@/ui/QrCode';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

/** Ngày/tháng giờ:phút theo giờ Việt Nam. */
function dateTimeVn(iso: string | null): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms + 7 * 3_600_000);
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')} ${timeVn(iso)}`;
}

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
// BE-06 (D-88): Owner gửi yêu cầu chuyển quyền Owner cho một Guardian (một yêu cầu chờ mỗi gia đình, hết hạn sau 72 giờ);
// Guardian được mời thấy lời mời ở đây (direction IN) và đồng ý/từ chối. Đổi vai xong thì nạp lại hộ và gói.
export default function NguoiLon() {
  const { api, home, refreshHome, refreshPlan } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  const [transfer, setTransfer] = useState<{ transfer: OwnerTransfer; direction: 'IN' | 'OUT' } | null>(null);
  const [handing, setHanding] = useState<Adult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [adults, setAdults] = useState<Adult[] | null>(null);
  const [invite, setInvite] = useState<GuardianInvite | null>(null);
  const [expired, setExpired] = useState(false);
  const [confirming, setConfirming] = useState<Adult | null>(null);
  const load = useAction();
  const act = useAction();

  const reload = useCallback(async () => {
    await load.run(async () => {
      setAdults(await api.listAdults());
      setTransfer(await api.ownerTransferPending().catch(() => null));
    });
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

  async function sendTransfer(a: Adult) {
    const ok = await act.run(async () => {
      const tr = await api.ownerTransferRequest(a.memberId);
      setTransfer({ transfer: tr, direction: 'OUT' });
    });
    if (ok) setHanding(null);
  }

  async function cancelTransfer() {
    const ok = await act.run(() => api.ownerTransferCancel());
    if (ok) setTransfer(null);
  }

  async function respond(accept: boolean) {
    if (!transfer) return;
    const id = transfer.transfer.id;
    const ok = await act.run(async () => {
      await api.ownerTransferRespond(id, accept);
    });
    if (!ok) return;
    setTransfer(null);
    setNotice(accept ? t('chuyen_owner.cau.da_nhan') : t('chuyen_owner.cau.da_tu_choi'));
    if (accept) await Promise.all([refreshHome().catch(() => undefined), refreshPlan().catch(() => undefined)]);
    await reload();
  }

  const guardians = (adults ?? []).filter((a) => a.role !== 'PRIMARY');
  const pendingOut = transfer?.direction === 'OUT' && transfer.transfer.state === 'CHO' ? transfer.transfer : null;
  const pendingIn = transfer?.direction === 'IN' && transfer.transfer.state === 'CHO' ? transfer.transfer : null;

  return (
    <Screen>
      <H1>{t('nguoilon.tieu_de.nguoi_lon')}</H1>
      <P>{t('nguoilon.doan.guardian_lam_gi')}</P>
      {load.error ? <Notice>{load.error}</Notice> : null}
      {notice ? <Notice kind="info">{notice}</Notice> : null}
      {pendingIn ? (
        <View style={s.card}>
          <Text style={s.name}>{t('chuyen_owner.tieu_de.loi_moi')}</Text>
          <P>{t('chuyen_owner.cau.loi_moi', { from: pendingIn.fromCallName })}</P>
          <P muted>{t('chuyen_owner.cau.het_han', { time: dateTimeVn(pendingIn.expiresAt) })}</P>
          <Btn label={t('chuyen_owner.nut.dong_y')} onPress={() => void respond(true)} busy={act.busy} />
          <Btn label={t('chuyen_owner.nut.tu_choi')} kind="secondary" onPress={() => void respond(false)} disabled={act.busy} />
        </View>
      ) : null}
      {pendingOut ? (
        <View style={s.card}>
          <P>{t('chuyen_owner.cau.dang_cho', { to: pendingOut.toCallName, time: dateTimeVn(pendingOut.expiresAt) })}</P>
          <Btn label={t('chuyen_owner.nut.huy_yeu_cau')} kind="secondary" onPress={() => void cancelTransfer()} busy={act.busy} />
        </View>
      ) : null}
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
          {isOwner && a.role !== 'PRIMARY' && confirming?.memberId !== a.memberId ? (
            handing?.memberId === a.memberId ? (
              <>
                <Notice kind="info">{t('chuyen_owner.cau.xac_nhan', { name: a.callName })}</Notice>
                <Btn label={t('chuyen_owner.nut.gui_yeu_cau', { name: a.callName })} onPress={() => void sendTransfer(a)} busy={act.busy} />
                <Btn label={t('nguoilon.nut.thoi')} kind="secondary" onPress={() => setHanding(null)} disabled={act.busy} />
              </>
            ) : pendingOut?.toMemberId === a.memberId ? null : (
              <Btn label={t('chuyen_owner.nut.chuyen_cho', { name: a.callName })} kind="secondary" onPress={() => setHanding(a)} />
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

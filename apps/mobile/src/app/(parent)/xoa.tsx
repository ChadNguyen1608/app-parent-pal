import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import type { DeletionResult, WithdrawConsequences, WithdrawStep2 } from '@/data/types';
import { useApp } from '@/state/app';
import { Btn, Choice, Field, H1, Note, Notice, P, Screen } from '@/ui/kit';
import { shortName } from '@/ui/purpose-labels';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

type Target = { kind: 'RUT'; childId: string } | { kind: 'GIA_DINH' } | { kind: 'NGUOI_LON_ROI' };
type Stage =
  | { name: 'chon' }
  | { name: 'hoi'; token: string | null; consequences: WithdrawConsequences | null }
  | { name: 'xong'; acceptedAt: string | null; replay: boolean };

const norm = (s: string) => s.trim().normalize('NFC').toLocaleUpperCase('vi-VN');

// PA-35 Xóa tài khoản và dữ liệu + PA-36 Xác nhận lần hai (cùng một route, hai giai đoạn).
// Phần PA-35 lấy nguyên từ wireframe (gõ XÓA, "Xác nhận lần 1"). PA-36 chưa vẽ: câu chữ "tạm".
// Vào từ PA-32 với scope=RUT (một con) hoặc scope=GIA_DINH (cả gia đình). "Rút đồng ý toàn bộ" của một con dùng consent_withdraw_all hai bước (bước 1 lấy hệ quả và mã, bước 2 gửi mã).
// Xóa gia đình, rời gia đình dùng deletion_request với confirm=true ở lần hai. Không bao giờ nói "đã xóa hết".
export default function Xoa() {
  const { scope, childId } = useLocalSearchParams<{ scope?: string; childId?: string }>();
  const { api, home, refreshHome, signOut } = useApp();
  const kids = home?.children ?? [];
  const isPrimary = home?.role === 'PRIMARY';
  const options: { key: string; label: string; target: Target }[] = isPrimary
    ? [
        ...kids.map((c) => ({ key: `r-${c.id}`, label: t('pa35.nhan.rut_dong_y_va_xoa', { callName: c.callName }), target: { kind: 'RUT', childId: c.id } as Target })),
        { key: 'gd', label: t('pa35.nhan.xoa_gia_dinh_va_tai'), target: { kind: 'GIA_DINH' } },
      ]
    : [{ key: 'roi', label: t('pa35.nhan.roi_gia_dinh'), target: { kind: 'NGUOI_LON_ROI' } }];
  const initial = scope === 'RUT' && childId ? `r-${childId}` : scope === 'GIA_DINH' && isPrimary ? 'gd' : options.length === 1 ? options[0].key : null;
  const [picked, setPicked] = useState<string | null>(initial);
  const [typed, setTyped] = useState('');
  const [typedError, setTypedError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>({ name: 'chon' });
  const act = useAction();
  const target = options.find((o) => o.key === picked)?.target ?? null;
  const childName = target?.kind === 'RUT' ? kids.find((c) => c.id === target.childId)?.callName : kids.length === 1 ? kids[0].callName : 'con';

  async function first() {
    if (!target) return setTypedError(t('pa35.cau.ban_chon_mot_viec_nhe'));
    if (norm(typed) !== norm(t('pa35.tu_khoa_xoa'))) return setTypedError(t('pa35.cau.ban_go_xoa_de_xac'));
    setTypedError(null);
    if (target.kind !== 'RUT') return setStage({ name: 'hoi', token: null, consequences: null });
    const tg = target;
    await act.run(async () => {
      const r = await api.withdrawAllStart(tg.childId);
      setStage({ name: 'hoi', token: r.confirmToken, consequences: r.consequences });
    });
  }

  async function second() {
    if (!target || stage.name !== 'hoi') return;
    const tg = target;
    const token = stage.token;
    const ok = await act.run(async () => {
      let r: WithdrawStep2 | DeletionResult;
      if (tg.kind === 'RUT') r = await api.withdrawAllConfirm(tg.childId, token ?? '');
      else r = await api.deletionRequest(tg.kind);
      setStage({ name: 'xong', acceptedAt: r.acceptedAt, replay: r.replay });
    });
    // Mã hết hạn hoặc sai: máy chủ buộc hỏi lại từ đầu. Lời lỗi vẫn hiện trong màn.
    if (!ok) setStage({ name: 'chon' });
  }

  async function finish() {
    if (target?.kind === 'RUT') await refreshHome().catch(() => undefined);
    else await signOut();
  }

  if (stage.name === 'xong') {
    const day = stage.acceptedAt ? new Date(stage.acceptedAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '';
    return (
      <Screen>
        <H1>{t('pa35.tieu_de.da_nhan_yeu_cau')}</H1>
        <P>{t('pa35.doan.minh_da_nhan_yeu_cau', { day: day ? t('pa35.doan.ngay', { day }) : '' })}</P>
        {stage.replay ? <Note>{t('pa35.ghi_chu.yeu_cau_nay_da_duoc')}</Note> : null}
        <Btn label={target?.kind === 'RUT' ? t('pa35.nut.xong') : t('pa35.nut.dang_xuat')} onPress={finish} />
      </Screen>
    );
  }

  if (stage.name === 'hoi') {
    const c = stage.consequences;
    return (
      <Screen>
        <H1>{t('pa35.tieu_de.xac_nhan_lan_hai')}</H1>
        <P>{t('pa35.doan.ban_sap_gui_yeu_cau')}</P>
        {c ? (
          <View style={{ gap: 6 }}>
            {c.purposesWithdrawn.length > 0 ? <P>{t('pa35.doan.rut_dong_y', { purposesWithdrawn: c.purposesWithdrawn.map(shortName).join(', ') })}</P> : null}
            {c.childHidden ? <P>{t('pa35.doan.an_ho_so_cua', { childName: childName ?? 'con' })}</P> : null}
            {c.deviceUnlinked ? <P>{t('pa35.doan.ngat_ket_noi_may_cua', { childName: childName ?? 'con' })}</P> : null}
            {c.deletionRequest ? <P>{t('pa35.doan.tao_yeu_cau_xoa_du')}</P> : null}
            {!c.hardDeletedNow ? <P>{t('pa35.doan.du_lieu_chua_bi_xoa')}</P> : null}
            {!c.canReconsent ? <P>{t('pa35.doan.ho_so_nay_khong_dong')}</P> : null}
          </View>
        ) : (
          <View style={{ gap: 6 }}>
            <P>{t('pa35.doan.ngung_thu_moi_du_lieu')}</P>
            <P>{t('pa35.doan.an_ngay_du_lieu_roi')}</P>
            {target?.kind === 'GIA_DINH' ? <P>{t('pa35.doan.ngat_ket_noi_may_cua_2')}</P> : null}
          </View>
        )}
        {act.error ? <Notice>{act.error}</Notice> : null}
        <Btn label={t('pa35.nut.xac_nhan_lan_2')} kind="danger" onPress={second} busy={act.busy} />
        <Btn label={t('pa35.nut.quay_lai')} kind="secondary" onPress={() => setStage({ name: 'chon' })} disabled={act.busy} />
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>{t('pa35.tieu_de.xoa_tai_khoan')}</H1>
      {options.length > 1 || kids.length > 1 ? (
        <View style={{ gap: 8 }}>
          {options.map((o) => (
            <Choice key={o.key} label={o.label} selected={picked === o.key} onPress={() => setPicked(o.key)} />
          ))}
        </View>
      ) : null}
      <View style={{ gap: 6 }}>
        <P>{t('pa35.doan.xoa_tai_khoan_se')}</P>
        <P>{t('pa35.doan.ngung_thu_moi_du_lieu_2')}</P>
        <P>{t('pa35.doan.ngat_ket_noi_may_cua_3', { childName: childName ?? 'con' })}</P>
        <P>{t('pa35.doan.an_ngay_du_lieu_roi_2')}</P>
      </View>
      <Field label={t('pa35.nhan.go_xoa_de_xac_nhan')} placeholder={t('pa35.tu_khoa_xoa')} value={typed} onChangeText={(t) => { setTyped(t); setTypedError(null); }} autoCapitalize="characters" error={typedError} />
      {act.error ? <Notice>{act.error}</Notice> : null}
      <Btn label={t('pa35.nut.xac_nhan_lan_1')} kind="danger" onPress={first} busy={act.busy} />
      <Note>{t('pa35.ghi_chu.se_hoi_xac_nhan_lan')}</Note>
    </Screen>
  );
}

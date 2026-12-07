// Thẻ đề xuất của con (BE-03, HF-02 26:680). Dùng ở tab Đề xuất trong trang của con và hàng chờ chung ở màn Kế hoạch (UI-Q5).
// Nút Duyệt/Từ chối hiện theo proposal.canDecide do máy chủ tính (vai + gói, D-88), không tự suy từ vai.
// Chỉ đổi trạng thái khi máy chủ trả thành công; khóa nút khi đang gửi (chống bấm hai lần); lỗi hiện ngay trong thẻ.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { errorMessage } from '@/data/errors';
import type { Api, Proposal, ProposalKind, ProposalState } from '@/data/types';
import { DecisionButton } from './child';
import { Field, Notice } from './kit';
import { Text } from './Text';
import { C, RADIUS } from './theme';
import { t } from '@/content/cau-chu';

export const PROPOSAL_KIND: Record<ProposalKind, string> = {
  XIN_NGHI: t('de_xuat.loai.xin_nghi'),
  DOI_MON: t('de_xuat.loai.doi_mon'),
  BOT_LICH: t('de_xuat.loai.bot_lich'),
  KHAC: t('de_xuat.loai.khac'),
};

export const PROPOSAL_STATE: Record<ProposalState, string> = {
  CHO_DUYET: t('de_xuat.trang_thai.cho_duyet'),
  DA_DUYET: t('de_xuat.trang_thai.da_duyet'),
  TU_CHOI: t('de_xuat.trang_thai.tu_choi'),
  DA_AP_DUNG: t('de_xuat.trang_thai.da_ap_dung'),
  DA_HUY: t('de_xuat.trang_thai.da_huy'),
};

/** "YYYY-MM-DD" -> "dd/mm". */
export function shortDate(d: string): string {
  const [, m, day] = d.split('-');
  return m && day ? `${day}/${m}` : d;
}

function whenLine(p: Proposal): string {
  if (p.scope === 'THANG') return t('de_xuat.cau.tu_ngay_lich_thang', { from: shortDate(p.dateFrom) });
  if (p.dateTo && p.dateTo !== p.dateFrom) return t('de_xuat.cau.tu_den', { from: shortDate(p.dateFrom), to: shortDate(p.dateTo) });
  return t('de_xuat.cau.ngay', { date: shortDate(p.dateFrom) });
}

export function ProposalCard({
  api,
  proposal,
  childName,
  isOwner,
  onChanged,
}: {
  api: Api;
  proposal: Proposal;
  /** Hiện tên con (hàng chờ chung có nhiều con). */
  childName?: string;
  isOwner: boolean;
  onChanged: (p: Proposal, next: 'LAP_LICH' | null) => void;
}) {
  const p = proposal;
  const [pending, setPending] = useState<'approve' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [justApproved, setJustApproved] = useState(false);

  async function decide(approve: boolean) {
    if (pending) return;
    setPending(approve ? 'approve' : 'reject');
    setError(null);
    try {
      const r = await api.proposalDecide(p.id, approve, comment.trim() || undefined);
      setJustApproved(r.next === 'LAP_LICH');
      onChanged(r.proposal, r.next);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setPending(null);
    }
  }

  const open = p.state === 'CHO_DUYET';
  return (
    <View style={s.card} accessibilityLabel={childName ? t('de_xuat.nhan_doc.cua_con', { name: childName }) : undefined}>
      <View style={s.head}>
        <Text style={s.title}>{childName ? t('de_xuat.cau.tieu_de_kem_ten', { kind: PROPOSAL_KIND[p.kind], name: childName }) : PROPOSAL_KIND[p.kind]}</Text>
        <Text style={[s.state, p.state === 'TU_CHOI' && { color: C.danger }, (p.state === 'DA_HUY' || p.state === 'DA_AP_DUNG') && { color: C.textSecondary }]}>
          {PROPOSAL_STATE[p.state]}
        </Text>
      </View>
      <Text style={s.line}>{whenLine(p)}</Text>
      {p.activityName ? <Text style={s.line}>{t('de_xuat.cau.hoat_dong', { name: p.activityName })}</Text> : null}
      {p.note ? <Text style={s.note}>{t('de_xuat.cau.con_ghi', { note: p.note })}</Text> : null}
      {p.decidedByCallName && !open ? (
        <Text style={s.meta}>{t('de_xuat.cau.nguoi_tra_loi', { name: p.decidedByCallName })}</Text>
      ) : null}
      {p.comment ? <Text style={s.meta}>{t('de_xuat.cau.loi_nhan', { comment: p.comment })}</Text> : null}

      {open && p.canDecide ? (
        <>
          <Field
            label={t('de_xuat.nhan.loi_nhan_cho_con')}
            value={comment}
            onChangeText={setComment}
            maxLength={300}
            editable={!pending}
          />
          <View style={s.buttons}>
            <DecisionButton kind="approve" label={t('pa003b.nut.duyet')} onPress={() => void decide(true)} pending={pending === 'approve'} disabled={!!pending} />
            <DecisionButton kind="reject" label={t('pa003b.nut.tu_choi')} onPress={() => void decide(false)} pending={pending === 'reject'} disabled={!!pending} />
          </View>
        </>
      ) : null}
      {open && !p.canDecide ? <Text style={s.meta}>{t('de_xuat.cau.cho_nguoi_duyet')}</Text> : null}
      {p.state === 'DA_DUYET' ? (
        <Text style={s.meta}>{isOwner ? t('de_xuat.cau.owner_len_lich') : t('de_xuat.cau.guardian_cho_owner')}</Text>
      ) : null}
      {justApproved && isOwner ? <Notice kind="info">{t('de_xuat.cau.len_lich_chua_co')}</Notice> : null}
      {error ? <Notice>{error}</Notice> : null}
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: RADIUS.card, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 18, fontWeight: '600', color: C.text, flexShrink: 1 },
  state: { fontSize: 13, fontWeight: '600', color: C.primaryStrong },
  line: { fontSize: 15, color: C.textSecondary },
  note: { fontSize: 15, color: C.text },
  meta: { fontSize: 14, color: C.textSecondary },
  buttons: { flexDirection: 'row', gap: 12 },
});

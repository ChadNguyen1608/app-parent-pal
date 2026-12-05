import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { C, RADIUS } from '@/ui/theme';

import { effectiveCodes, PURPOSE_SUCKHOE } from '@/data/consent';
import { errorMessage } from '@/data/errors';
import type { HealthKind, HealthNote, MemberRole } from '@/data/types';
import { useApp } from '@/state/app';
import { Btn, Choice, Field, H1, Note, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-06 (phần sức khỏe) Sức khỏe của con, trong hồ sơ con (D-66). Nấc 1 chỉ LƯU và HIỂN THỊ, chưa dùng để lập lịch hay cho Pal.
// D-73: không còn bước hỏi đồng ý ở đây (MD-SUCKHOE ghi mặc định khi tạo con). Nếu phụ huynh đã tắt ở Cài đặt dữ liệu thì màn chỉ chỉ đường tới đó. Mỗi ghi chú hiện nguồn: ai khai, vai trò, ngày, ghi chú nguồn.
// Tắt (ẩn khỏi mọi nơi dùng) và xóa luôn làm được. Máy con không bao giờ thấy màn này. Wireframe chưa vẽ: câu chữ "tạm".
const KIND_LABEL: Record<HealthKind, string> = { DI_UNG: t('pa06.di_ung'), THUOC: t('pa06.thuoc'), KHAC: t('pa06.khac') };
const KINDS: HealthKind[] = ['DI_UNG', 'THUOC', 'KHAC'];
const ROLE_LABEL: Record<MemberRole, string> = { PRIMARY: t('pa06.primary'), SUPPORTER: t('pa06.supporter'), OBSERVER: t('pa06.observer') };

function sourceLine(n: HealthNote): string {
  const [y, m, d] = n.declaredAt.split('-');
  const day = y && m && d ? `${d}/${m}/${y}` : n.declaredAt;
  return `${n.declaredByName ?? t('pa06.cau.mot_nguoi_lon')} (${ROLE_LABEL[n.declaredByRole]}) khai, ${day}`;
}

type Form = { id: string | null; kind: HealthKind; content: string; sourceNote: string };

export default function SucKhoe() {
  const { childId: paramId } = useLocalSearchParams<{ childId?: string }>();
  const router = useRouter();
  const { api, home } = useApp();
  const child = home?.children.find((c) => c.id === paramId) ?? home?.children[0];
  const isPrimary = home?.role === 'PRIMARY';
  const [allowed, setAllowed] = useState<boolean | null>(null); // MD-SUCKHOE đang hiệu lực
  const [notes, setNotes] = useState<HealthNote[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const act = useAction();
  const cid = child?.id ?? null;

  const load = useCallback(async () => {
    if (!cid) return;
    try {
      const ov = await api.getConsentOverview(cid);
      const ok = effectiveCodes(ov).includes(PURPOSE_SUCKHOE);
      setAllowed(ok);
      setNotes(ok ? await api.listHealthNotes(cid) : []);
      setLoadError(null);
    } catch (e) {
      setLoadError(errorMessage(e));
    }
  }, [api, cid]);
  useEffect(() => {
    void load();
  }, [load]);

  if (!child) return null;

  async function save() {
    if (!form) return;
    if (form.content.trim() === '') return setFormError(t('pa06.cau.ban_nhap_noi_dung_ghi'));
    if (form.content.trim().length > 500) return setFormError(t('pa06.cau.noi_dung_toi_da_500'));
    setFormError(null);
    const f = form;
    const ok = await act.run(async () => {
      if (f.id) await api.healthNoteUpdate(f.id, { kind: f.kind, content: f.content, sourceNote: f.sourceNote });
      else await api.healthNoteAdd({ childId: child!.id, kind: f.kind, content: f.content, sourceNote: f.sourceNote });
      await load();
    });
    if (ok) {
      setForm(null);
    }
  }

  async function toggle(n: HealthNote) {
    await act.run(async () => {
      await api.healthNoteUpdate(n.id, { active: !n.active });
      await load();
    });
  }

  async function remove(n: HealthNote) {
    setConfirmDelete(null);
    await act.run(async () => {
      await api.healthNoteDelete(n.id);
      await load();
    });
  }

  if (allowed === false || (allowed === null && !loadError)) {
    return (
      <Screen>
        <H1>{t('pa06.tieu_de.suc_khoe_cua', { callName: child.callName })}</H1>
        {allowed === null ? (
          <P muted>{t('pa06.doan.dang_mo')}</P>
        ) : (
          <>
            <P>{t('pa06.doan.ban_dang_tat_viec_luu', { callName: child.callName })}</P>
            <Note>{t('pa06.ghi_chu.bat_lai_o_cai_dat')}</Note>
            <Btn label={t('pa06.nut.mo_cai_dat_du_lieu')} onPress={() => router.push('/(parent)/cai-dat-du-lieu')} />
          </>
        )}
      </Screen>
    );
  }

  if (form) {
    return (
      <Screen>
        <H1>{form.id ? t('pa06.tieu_de.sua_ghi_chu') : t('pa06.tieu_de.them_ghi_chu')}</H1>
        <View style={{ gap: 8 }}>
          <P>{t('pa06.doan.loai')}</P>
          {KINDS.map((k) => (
            <Choice key={k} label={KIND_LABEL[k]} selected={form.kind === k} onPress={() => setForm({ ...form, kind: k })} />
          ))}
        </View>
        <Field label={t('pa06.nhan.noi_dung')} value={form.content} onChangeText={(t) => setForm({ ...form, content: t })} multiline maxLength={500} />
        <Field label={t('pa06.nhan.nguon_khong_bat_buoc')} hint={t('pa06.huong_dan.vi_du_theo_giay_kham')} value={form.sourceNote} onChangeText={(t) => setForm({ ...form, sourceNote: t })} maxLength={200} />
        {formError ? <Notice>{formError}</Notice> : null}
        {act.error ? <Notice>{act.error}</Notice> : null}
        <Btn label={t('pa06.nut.luu')} onPress={save} busy={act.busy} />
        <Btn label={t('pa06.nut.huy')} kind="secondary" onPress={() => { setForm(null); setFormError(null); }} disabled={act.busy} />
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>{t('pa06.tieu_de.suc_khoe_cua_2', { callName: child.callName })}</H1>
      <Note>{t('pa06.ghi_chu.chi_bo_me_duoc_phep')}</Note>
      {loadError ? <Notice>{loadError}</Notice> : null}
      {act.error ? <Notice>{act.error}</Notice> : null}
      {notes.length === 0 && !loadError ? <P muted>{t('pa06.doan.chua_co_ghi_chu_nao')}</P> : null}
      {notes.map((n) => (
        <View key={n.id} style={{ borderWidth: 1, borderColor: C.border, borderRadius: RADIUS.card, backgroundColor: C.surface, padding: 14, gap: 6, opacity: n.active ? 1 : 0.7 }}>
          <Text style={{ fontSize: 16, fontWeight: '700' }}>
            {KIND_LABEL[n.kind]}
            {n.active ? '' : t('pa06.chu.dang_tat')}
          </Text>
          <P>{n.content}</P>
          <P muted>{sourceLine(n)}</P>
          {n.sourceNote ? <P muted>{t('pa06.doan.nguon', { sourceNote: n.sourceNote })}</P> : null}
          {isPrimary ? (
            confirmDelete === n.id ? (
              <View style={{ gap: 8 }}>
                <Notice kind="info">{t('pa06.thong_bao.xoa_ghi_chu_nay_khong')}</Notice>
                <Btn label={t('pa06.nut.xoa')} kind="danger" onPress={() => void remove(n)} busy={act.busy} />
                <Btn label={t('pa06.nut.giu_lai')} kind="secondary" onPress={() => setConfirmDelete(null)} />
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                <Btn label={n.active ? t('pa06.nut.tat') : t('pa06.nut.bat_lai')} kind="secondary" onPress={() => void toggle(n)} disabled={act.busy} />
                <Btn label={t('pa06.nut.sua')} kind="secondary" onPress={() => setForm({ id: n.id, kind: n.kind, content: n.content, sourceNote: n.sourceNote ?? '' })} disabled={act.busy} />
                <Btn label={t('pa06.nut.xoa_2')} kind="secondary" onPress={() => setConfirmDelete(n.id)} disabled={act.busy} />
              </View>
            )
          ) : null}
        </View>
      ))}
      {isPrimary ? <Btn label={t('pa06.nut.them_ghi_chu')} onPress={() => setForm({ id: null, kind: 'DI_UNG', content: '', sourceNote: '' })} disabled={act.busy} /> : <Note>{t('pa06.ghi_chu.chi_nguoi_quan_ly_chinh')}</Note>}
    </Screen>
  );
}

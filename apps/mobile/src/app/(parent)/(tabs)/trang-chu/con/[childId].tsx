import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/data/errors';
import { previewDay, previewDecide, previewProposals, type DayPlan, type Proposal, type ProposalStatus } from '@/data/mock-ui';
import type { Child } from '@/data/types';
import { useApp } from '@/state/app';
import { ART } from '@/ui/assets';
import { ChildActionRow, ChildFeatureTile, ChildScheduleRow, ChildTabs, DecisionButton, ProgressOverview } from '@/ui/child';
import { Art } from '@/ui/family';
import { BookOpen, CalendarDays, ChevronLeft, ClipboardList, HeartPulse, Puzzle, Target, type LucideIcon } from '@/ui/icons';
import { Notice, P, Screen } from '@/ui/kit';
import { Text } from '@/ui/Text';
import { C, RADIUS, SPACE } from '@/ui/theme';
import { t } from '@/content/cau-chu';

// PA-003 trang của con (HF-02, Figma 26:538 Tổng quan, 26:617 Lịch, 26:680 Đề xuất). Nằm trong nhánh Trang chủ.
// Tab giữ nguyên khi chuyển con; đổi con thì nạp lại theo childId và bỏ kết quả trả về muộn của con trước.
// Lịch, tiến độ, đề xuất chưa có hàm máy chủ (BE-01..BE-03): bản giả lập dùng dữ liệu mẫu (src/data/mock-ui.ts), bản thật hiện "chưa có dữ liệu".
// Guardian (D-86): không thấy ô Kế hoạch, Báo cáo, Sức khỏe, không duyệt đề xuất (chỉ xem, UI-Q5).

type TabKey = 'tong-quan' | 'lich' | 'de-xuat';

function ageGradeLine(c: Child): string {
  if (c.ageYears !== null && c.grade !== null) return t('pa003.cau.tuoi_lop', { age: c.ageYears, grade: c.grade });
  if (c.ageYears !== null) return t('pa003.cau.tuoi', { age: c.ageYears });
  if (c.grade !== null) return t('pa003.cau.lop', { grade: c.grade });
  return '';
}

const STATUS_LABEL: Record<ProposalStatus, string> = {
  CHO_DUYET: t('pa003b.trang_thai.cho_duyet'),
  DA_DUYET: t('pa003b.trang_thai.da_duyet'),
  TU_CHOI: t('pa003b.trang_thai.da_tu_choi'),
};

export default function TrangCuaCon() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const router = useRouter();
  const { home } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  const children = home?.children ?? [];
  const child = children.find((c) => c.id === childId);
  const [tab, setTab] = useState<TabKey>('tong-quan');
  const [picking, setPicking] = useState(false);
  const [day, setDay] = useState<DayPlan | null | undefined>(undefined);
  const [proposals, setProposals] = useState<Proposal[] | null | undefined>(undefined);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [decideError, setDecideError] = useState<string | null>(null);
  const current = useRef(childId);

  useEffect(() => {
    current.current = childId;
    setDay(undefined);
    setProposals(undefined);
    setDecideError(null);
    setPendingId(null);
    if (!child) return;
    const id = child.id;
    previewDay(id).then((d) => current.current === id && setDay(d), () => current.current === id && setDay(null));
    previewProposals(id, child.callName).then((p) => current.current === id && setProposals(p), () => current.current === id && setProposals(null));
  }, [childId, child]);

  if (!child) {
    return (
      <Screen top>
        <P muted>{t('pa003.cau.khong_thay_con')}</P>
      </Screen>
    );
  }

  const name = child.callName;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/(parent)/(tabs)/trang-chu'));
  const soon = (title: string) => router.push({ pathname: '/(parent)/chua-co', params: { title } });

  async function decide(p: Proposal, approve: boolean) {
    if (pendingId) return;
    setPendingId(p.id);
    setDecideError(null);
    try {
      const st = await previewDecide(p.id, approve);
      if (current.current === p.childId) setProposals((list) => list?.map((x) => (x.id === p.id ? { ...x, status: st } : x)) ?? list);
    } catch (e) {
      if (current.current === p.childId) setDecideError(errorMessage(e));
    } finally {
      setPendingId(null);
    }
  }

  const tiles: { key: string; label: string; Icon: LucideIcon; onPress: () => void; ownerOnly?: boolean }[] = [
    { key: 'muc-tieu', label: t('pa003.o.muc_tieu'), Icon: Target, onPress: () => soon(t('pa003.o.muc_tieu')) },
    { key: 'ke-hoach', label: t('pa003.o.ke_hoach'), Icon: CalendarDays, onPress: () => router.push('/(parent)/ke-hoach'), ownerOnly: true },
    { key: 'bao-cao', label: t('pa003.o.bao_cao'), Icon: ClipboardList, onPress: () => router.push('/(parent)/bao-cao'), ownerOnly: true }, // D-86: Guardian không xem báo cáo tuần
    { key: 'suc-khoe', label: t('pa003.o.suc_khoe'), Icon: HeartPulse, onPress: () => router.push({ pathname: '/(parent)/suc-khoe', params: { childId: child.id } }), ownerOnly: true },
    { key: 'ky-nang', label: t('pa003.o.ky_nang'), Icon: Puzzle, onPress: () => soon(t('pa003.o.ky_nang')) },
    { key: 'hoc-tap', label: t('pa003.o.hoc_tap'), Icon: BookOpen, onPress: () => soon(t('pa003.o.hoc_tap')) },
  ];
  const shownTiles = tiles.filter((x) => isOwner || !x.ownerOnly);
  const others = children.filter((c) => c.id !== child.id);

  return (
    <Screen top>
      <View style={s.identity}>
        <View style={s.identityText}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('pa003.nut.quay_lai')} onPress={back} hitSlop={8} style={s.backRow}>
            <ChevronLeft color={C.text} size={26} strokeWidth={2.5} />
            <Text style={s.name} accessibilityRole="header" numberOfLines={1}>
              {name}
            </Text>
          </Pressable>
          {ageGradeLine(child) ? <Text style={s.ageLine}>{ageGradeLine(child)}</Text> : null}
        </View>
        <Art source={ART.childHeader} style={s.identityArt} />
      </View>

      <ChildActionRow label={t('pa003.chon.chuyen_con', { name })} dropdown onPress={() => setPicking((v) => !v)} />
      {picking ? (
        <View style={s.picker}>
          {others.length === 0 ? <P muted>{t('pa003.chon.chi_mot_con')}</P> : null}
          {others.map((c) => (
            <ChildActionRow
              key={c.id}
              label={c.callName}
              onPress={() => {
                setPicking(false);
                router.setParams({ childId: c.id });
              }}
            />
          ))}
        </View>
      ) : null}

      <ChildTabs<TabKey>
        tabs={[
          { key: 'tong-quan', label: t('pa003.tab.tong_quan') },
          { key: 'lich', label: t('pa003.tab.lich') },
          { key: 'de-xuat', label: t('pa003.tab.de_xuat') },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'tong-quan' ? (
        <>
          {day ? (
            <ProgressOverview title={t('pa003.tien_do.hom_nay_cua', { name })} value={t('pa003.tien_do.so_viec', { done: day.done, total: day.total })} done={day.done} total={day.total} />
          ) : (
            <View style={s.card}>
              <Text style={s.cardTitle}>{t('pa003.tien_do.hom_nay_cua', { name })}</Text>
              <P muted>{day === undefined ? t('pa003.cau.dang_tai') : t('pa003.tien_do.chua_co')}</P>
            </View>
          )}
          <Text style={s.section} accessibilityRole="header">
            {t('pa003.muc.kham_pha', { name })}
          </Text>
          <View style={s.grid}>
            {shownTiles.map((x) => (
              <ChildFeatureTile key={x.key} label={x.label} Icon={x.Icon} onPress={x.onPress} />
            ))}
            {Array.from({ length: (3 - (shownTiles.length % 3)) % 3 }).map((_, i) => (
              <View key={`pad${i}`} style={s.tilePad} />
            ))}
          </View>
          <ChildActionRow label={t('pa003.hang.thong_tin_chia_se')} onPress={() => soon(t('pa003.hang.thong_tin_chia_se'))} />
        </>
      ) : null}

      {tab === 'lich' ? (
        <>
          <View style={s.filter}>
            <Text style={s.filterText}>{t('pa003a.loc.tuan_nay')}</Text>
          </View>
          <View style={s.card}>
            <Text style={s.cardTitle} accessibilityRole="header">
              {t('pa003a.the.hom_nay')}
            </Text>
            {day === undefined ? <P muted>{t('pa003.cau.dang_tai')}</P> : null}
            {day === null || (day && day.items.length === 0) ? <P muted>{t('pa003a.cau.chua_co_lich')}</P> : null}
            {day?.items.map((it) => <ChildScheduleRow key={it.id} time={it.time} title={it.title} />)}
          </View>
          {isOwner ? <ChildActionRow label={t('pa003a.hang.xem_chi_tiet')} onPress={() => router.push('/(parent)/ke-hoach')} /> : null}
        </>
      ) : null}

      {tab === 'de-xuat' ? (
        <>
          {proposals === undefined ? <P muted>{t('pa003.cau.dang_tai')}</P> : null}
          {proposals === null || (proposals && proposals.length === 0) ? <P muted>{t('pa003b.cau.chua_co')}</P> : null}
          {proposals?.map((p) => (
            <View key={p.id} style={s.card}>
              <View style={s.proposalHead}>
                <Text style={s.cardTitle}>{p.title}</Text>
                <Text style={[s.status, p.status === 'TU_CHOI' && { color: C.danger }]}>{STATUS_LABEL[p.status]}</Text>
              </View>
              <Text style={s.proposalDetail}>{p.detail}</Text>
              {p.status === 'CHO_DUYET' && isOwner ? (
                <View style={s.decisions}>
                  <DecisionButton kind="approve" label={t('pa003b.nut.duyet')} onPress={() => void decide(p, true)} pending={pendingId === p.id} disabled={!!pendingId} />
                  <DecisionButton kind="reject" label={t('pa003b.nut.tu_choi')} onPress={() => void decide(p, false)} disabled={!!pendingId} />
                </View>
              ) : null}
            </View>
          ))}
          {decideError ? <Notice>{decideError}</Notice> : null}
          {proposals?.some((p) => p.status === 'CHO_DUYET') ? (
            <P muted>{isOwner ? t('pa003b.cau.cho_phu_huynh') : t('pa003b.cau.guardian_chi_xem')}</P>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  identity: { backgroundColor: C.secondary, borderRadius: RADIUS.card, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  identityText: { flex: 1, gap: 6 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  name: { fontSize: 26, lineHeight: 32, fontWeight: '600', color: C.text, flexShrink: 1 },
  ageLine: { fontSize: 14, color: C.textSecondary, paddingLeft: 4 },
  identityArt: { width: 118, height: 79, borderRadius: 12 },
  picker: { gap: SPACE.sm, paddingLeft: SPACE.md },
  card: { borderRadius: RADIUS.card, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: C.text, flexShrink: 1 },
  section: { fontSize: 18, fontWeight: '600', color: C.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tilePad: { flexBasis: '30%', flexGrow: 1 },
  filter: { minHeight: 48, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface, paddingHorizontal: 14, justifyContent: 'center' },
  filterText: { fontSize: 14, fontWeight: '600', color: C.text },
  proposalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  status: { fontSize: 13, fontWeight: '600', color: C.primaryStrong },
  proposalDetail: { fontSize: 15, color: C.textSecondary },
  decisions: { flexDirection: 'row', gap: 12, marginTop: 4 },
});

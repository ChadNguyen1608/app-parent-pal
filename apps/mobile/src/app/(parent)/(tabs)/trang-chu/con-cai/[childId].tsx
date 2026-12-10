import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/data/errors';
import type { Child, ChildSchedule, Proposal, ScheduleItem, TodayProgress } from '@/data/types';
import { useApp } from '@/state/app';
import { ART } from '@/ui/assets';
import { ChildActionRow, ChildFeatureTile, ChildScheduleRow, ChildTabs, ProgressOverview } from '@/ui/child';
import { Art } from '@/ui/family';
import { BookOpen, CalendarDays, ChevronLeft, ClipboardList, HeartPulse, Puzzle, Target, type LucideIcon } from '@/ui/icons';
import { Notice, P, Screen } from '@/ui/kit';
import { ProposalCard } from '@/ui/proposal';
import { Text } from '@/ui/Text';
import { C, RADIUS, SPACE } from '@/ui/theme';
import { t } from '@/content/cau-chu';

// PA-003 trang của con (HF-02, Figma 26:538 Tổng quan, 26:617 Lịch, 26:680 Đề xuất). Nằm trong nhánh Trang chủ.
// Tab giữ nguyên khi chuyển con; đổi con thì nạp lại theo childId và bỏ kết quả trả về muộn của con trước.
// Lịch, tiến độ: childSchedule, childTodayProgress (BE-01/02). Khối "Bố mẹ xác nhận" (markBy PARENT): chỉ Owner bấm Xong (taskCheck).
// Đề xuất: proposalList, proposalDecide (BE-03); nút Duyệt theo proposal.canDecide (Guardian duyệt được khi gia đình có gói, D-88).
// Guardian (D-86): không thấy ô Kế hoạch, Báo cáo, Sức khỏe.

type TabKey = 'tong-quan' | 'lich' | 'de-xuat';

function ageGradeLine(c: Child): string {
  if (c.ageYears !== null && c.grade !== null) return t('pa003.cau.tuoi_lop', { age: c.ageYears, grade: c.grade });
  if (c.ageYears !== null) return t('pa003.cau.tuoi', { age: c.ageYears });
  if (c.grade !== null) return t('pa003.cau.lop', { grade: c.grade });
  return '';
}

/** Lời trạng thái của một khối lịch (không hiện chữ gốc của bộ xếp lịch). */
function itemStatus(it: ScheduleItem): string | null {
  if (it.done) return t('pa003a.trang_thai.da_xong');
  if (it.markBy === 'PARENT') return t('pa003a.trang_thai.bo_me_xac_nhan');
  if (it.markBy === 'CHILD') return t('pa003a.trang_thai.con_danh_dau');
  return null;
}

export default function TrangCuaCon() {
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const router = useRouter();
  const { api, home } = useApp();
  const isOwner = home?.role === 'PRIMARY';
  const children = home?.children ?? [];
  const child = children.find((c) => c.id === childId);
  const [tab, setTab] = useState<TabKey>('tong-quan');
  const [picking, setPicking] = useState(false);
  // undefined: đang tải; null: lỗi đọc.
  const [progress, setProgress] = useState<TodayProgress | null | undefined>(undefined);
  const [schedule, setSchedule] = useState<ChildSchedule | null | undefined>(undefined);
  const [proposals, setProposals] = useState<{ items: Proposal[]; pending: number } | null | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  const current = useRef<string | undefined>(childId);
  const cid = child?.id ?? null;

  // Nạp theo childId; kết quả về muộn của con trước bị bỏ (current.current đã đổi).
  useFocusEffect(
    useCallback(() => {
      current.current = cid ?? undefined;
      setProgress(undefined);
      setSchedule(undefined);
      setProposals(undefined);
      setLoadError(null);
      setCheckError(null);
      if (!cid) return;
      const mine = (fn: () => void) => () => current.current === cid && fn();
      const fail = (e: unknown) => current.current === cid && setLoadError(errorMessage(e));
      api.childTodayProgress(cid).then((v) => mine(() => setProgress(v))(), (e) => { mine(() => setProgress(null))(); fail(e); });
      api.childSchedule(cid).then((v) => mine(() => setSchedule(v))(), (e) => { mine(() => setSchedule(null))(); fail(e); });
      api.proposalList(cid).then((v) => mine(() => setProposals(v))(), (e) => { mine(() => setProposals(null))(); fail(e); });
    }, [api, cid]),
  );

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
  const today = schedule?.days.find((d) => d.date === schedule.today) ?? schedule?.days[0];

  async function check(it: ScheduleItem) {
    if (checking || !cid) return;
    setChecking(it.key);
    setCheckError(null);
    try {
      const p = await api.taskCheck(cid, it.key, !it.done);
      if (current.current !== cid) return;
      setProgress(p);
      setSchedule(await api.childSchedule(cid));
    } catch (e) {
      if (current.current === cid) setCheckError(errorMessage(e));
    } finally {
      setChecking(null);
    }
  }

  function onProposalChanged(np: Proposal) {
    setProposals((cur) => (cur ? { items: cur.items.map((x) => (x.id === np.id ? np : x)), pending: cur.items.filter((x) => (x.id === np.id ? np : x).state === 'CHO_DUYET').length } : cur));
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
          { key: 'de-xuat', label: proposals && proposals.pending > 0 ? t('pa003.tab.de_xuat_dem', { n: proposals.pending }) : t('pa003.tab.de_xuat') },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'tong-quan' ? (
        <>
          {progress && progress.hasSchedule && progress.total > 0 ? (
            <ProgressOverview title={t('pa003.tien_do.hom_nay_cua', { name })} value={t('pa003.tien_do.so_viec', { done: progress.done, total: progress.total })} done={progress.done} total={progress.total} />
          ) : (
            <View style={s.card}>
              <Text style={s.cardTitle}>{t('pa003.tien_do.hom_nay_cua', { name })}</Text>
              <P muted>
                {progress === undefined
                  ? t('pa003.cau.dang_tai')
                  : progress === null || !progress.hasSchedule
                    ? t('pa003.tien_do.chua_co')
                    : t('pa003.tien_do.khong_co_viec_danh_dau')}
              </P>
            </View>
          )}
          {loadError ? <Notice>{loadError}</Notice> : null}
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
            {today?.exception ? <Text style={s.badge}>{t('pa003a.cau.lich_ngoai_le')}</Text> : null}
            {schedule === undefined ? <P muted>{t('pa003.cau.dang_tai')}</P> : null}
            {schedule === null || schedule?.hasSchedule === false || (today && today.items.length === 0) ? <P muted>{t('pa003a.cau.chua_co_lich')}</P> : null}
            {today?.items.map((it) => (
              <ChildScheduleRow
                key={it.key}
                time={it.start}
                title={it.title}
                status={itemStatus(it)}
                done={it.done}
                action={
                  isOwner && it.markBy === 'PARENT'
                    ? {
                        label: it.done ? t('pa003a.nut.hoan_tac') : t('pa003a.nut.xong'),
                        a11yLabel: it.done ? t('pa003a.nhan_doc.hoan_tac', { title: it.title }) : t('pa003a.nhan_doc.xong', { title: it.title }),
                        onPress: () => void check(it),
                        busy: checking === it.key,
                        disabled: !!checking,
                      }
                    : undefined
                }
              />
            ))}
          </View>
          {checkError ? <Notice>{checkError}</Notice> : null}
          {isOwner ? <ChildActionRow label={t('pa003a.hang.xem_chi_tiet')} onPress={() => router.push('/(parent)/ke-hoach')} /> : null}
        </>
      ) : null}

      {tab === 'de-xuat' ? (
        <>
          {proposals === undefined ? <P muted>{t('pa003.cau.dang_tai')}</P> : null}
          {proposals === null ? <P muted>{t('pa003b.cau.khong_doc_duoc')}</P> : null}
          {proposals && proposals.items.length === 0 ? <P muted>{t('pa003b.cau.chua_co')}</P> : null}
          {proposals?.items.map((p) => (
            <ProposalCard key={p.id} api={api} proposal={p} isOwner={isOwner} onChanged={onProposalChanged} />
          ))}
          {proposals && proposals.pending > 0 ? <P muted>{t('pa003b.cau.cho_phu_huynh')}</P> : null}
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
  badge: { alignSelf: 'flex-start', fontSize: 13, fontWeight: '600', color: C.primaryStrong, backgroundColor: C.secondary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
});

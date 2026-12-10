import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { Adult, Child, RemovedChild } from '@/data/types';
import { useApp } from '@/state/app';
import { ART } from '@/ui/assets';
import { Art, FamilySeat, InformationCard, LicenseLegend, LicenseStar, SEAT_GAP, type SeatKind, type StarState } from '@/ui/family';
import { Btn, Notice, P, Screen } from '@/ui/kit';
import { Text } from '@/ui/Text';
import { C, RADIUS, SPACE } from '@/ui/theme';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-001 Trang chủ (HF-01, Figma 21:527). Chỉ thông tin chung của gia đình: chưa chọn con thì không hiện dữ liệu riêng của con.
// 6 ô (UI-Q3): Owner, Guardian, Con 1, Con 2, Con 3, Guardian 2; hàng ô cuộn ngang khi không đủ chỗ.
// Sao gói (UI-Q4): chỉ ô Owner và ô con; Guardian không quản lý gói nên không thấy sao (D-86). Bấm sao mở màn license
// (cấp, chuyển, trả về Pool, cooldown do máy chủ quyết; không tự mua).
// Gỡ (−): Guardian dùng guardianRemove; con dùng childRemove sau hai bước xác nhận (BE-04). Ô "Thêm" của con: danh sách con đã gỡ để thêm lại (childrenRemoved, childRestore, BE-05).

type Seat = {
  key: string;
  kind: SeatKind;
  label: string;
  name?: string;
  role: string;
  a11y: string;
  star: StarState;
  starA11y?: string;
  onPress?: () => void;
  disabled?: boolean;
  remove?: { label: string; run: () => void };
};

type Confirm = { kind: 'guardian'; adult: Adult } | { kind: 'child'; child: Child; step: 1 | 2 } | { kind: 'addChild'; removed: RemovedChild[] | null | undefined };

export default function TrangChu() {
  const router = useRouter();
  const { api, home, plan, refreshHome, refreshPlan } = useApp();
  const [adults, setAdults] = useState<Adult[] | null>(null);
  const [unseen, setUnseen] = useState(0);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [done, setDone] = useState<string | null>(null);
  // BE-06: Guardian được mời nhận quyền Owner thì Trang chủ nhắc, mở màn Người lớn để trả lời.
  const [inviteFrom, setInviteFrom] = useState<string | null>(null);
  const act = useAction();
  const isOwner = home?.role === 'PRIMARY';

  const reloadAdults = useCallback(async () => {
    setAdults(await api.listAdults().catch(() => null));
  }, [api]);

  useFocusEffect(
    useCallback(() => {
      void refreshHome().catch(() => undefined);
      void refreshPlan().catch(() => undefined);
      void reloadAdults();
      void api
        .listChildAlerts()
        .then((a) => setUnseen(a.filter((x) => x.seenAt === null).length))
        .catch(() => setUnseen(0));
      setConfirm(null);
      void api
        .ownerTransferPending()
        .then((p) => setInviteFrom(p && p.direction === 'IN' && p.transfer.state === 'CHO' ? p.transfer.fromCallName : null))
        .catch(() => setInviteFrom(null));
    }, [api, refreshHome, refreshPlan, reloadAdults]),
  );

  async function removeChild(c: Child) {
    const ok = await act.run(async () => {
      await api.childRemove(c.id, true);
    });
    if (ok) {
      setConfirm(null);
      setDone(t('pa001.cau.da_go_con', { name: c.callName }));
      await Promise.all([refreshHome().catch(() => undefined), refreshPlan().catch(() => undefined)]);
    }
  }

  async function openAdd() {
    setDone(null);
    setConfirm({ kind: 'addChild', removed: undefined });
    try {
      const r = await api.childrenRemoved();
      setConfirm((cur) => (cur?.kind === 'addChild' ? { kind: 'addChild', removed: r.items } : cur));
    } catch {
      setConfirm((cur) => (cur?.kind === 'addChild' ? { kind: 'addChild', removed: null } : cur));
    }
  }

  async function restore(rc: RemovedChild) {
    const ok = await act.run(async () => {
      await api.childRestore(rc.childId);
    });
    if (ok) {
      setConfirm(null);
      setDone(t('pa001.cau.da_them_lai', { name: rc.callName }));
      await Promise.all([refreshHome().catch(() => undefined), refreshPlan().catch(() => undefined)]);
    }
  }

  async function removeGuardian(a: Adult) {
    const ok = await act.run(() => api.guardianRemove(a.memberId));
    if (ok) {
      setConfirm(null);
      await reloadAdults();
    }
  }

  const children = home?.children ?? [];
  const guardians = (adults ?? []).filter((a) => a.role !== 'PRIMARY');
  const owner = (adults ?? []).find((a) => a.role === 'PRIMARY');
  const ownerName = owner?.callName ?? (isOwner ? home?.memberCallName : undefined);
  const paid = plan ? plan.tier !== 'FREE' : false;
  const childMax = plan?.capacity.childMax ?? 3;
  const guardianMax = plan?.capacity.guardianMax ?? 2;

  const childStar = (c: Child): StarState => {
    if (!isOwner) return 'none';
    const sc = plan?.children.find((x) => x.childId === c.id);
    return sc?.tier === 'SUBSCRIBED' ? 'subscribed' : 'free';
  };
  const openLicense = () => router.push('/(parent)/license');

  const seats: Seat[] = [];
  seats.push({
    key: 'owner',
    kind: 'occupied',
    label: ownerName ?? t('pa001.vai.owner'),
    name: ownerName,
    role: t('pa001.vai.owner'),
    a11y: t('pa001.nhan_doc.o_thanh_vien', { name: ownerName ?? '', role: t('pa001.vai.owner') }),
    star: isOwner ? (paid ? 'subscribed' : 'free') : 'none',
    starA11y: isOwner ? t(paid ? 'pa001.nhan_doc.sao_subscribed' : 'pa001.nhan_doc.sao_free', { name: ownerName ?? '' }) : undefined,
  });
  const guardianSeat = (i: number): Seat => {
    const g = guardians[i];
    const role = i === 0 ? t('pa001.vai.guardian') : t('pa001.vai.guardian_n', { n: i + 1 });
    if (g) {
      return {
        key: `g${i}`,
        kind: 'occupied',
        label: g.callName,
        name: g.callName,
        role,
        a11y: t('pa001.nhan_doc.o_thanh_vien', { name: g.callName, role }),
        star: 'none',
        onPress: isOwner ? () => router.push('/(parent)/nguoi-lon') : undefined,
        remove: isOwner && !g.isSelf ? { label: t('pa001.nhan_doc.go', { name: g.callName }), run: () => setConfirm({ kind: 'guardian', adult: g }) } : undefined,
      };
    }
    if (i < guardianMax) {
      return {
        key: `g${i}`,
        kind: 'empty',
        label: t('pa001.o.them'),
        role,
        a11y: t('pa001.nhan_doc.moi_guardian'),
        star: 'none',
        onPress: isOwner ? () => router.push('/(parent)/nguoi-lon') : undefined,
        disabled: !isOwner,
      };
    }
    return { key: `g${i}`, kind: 'locked', label: t('pa001.o.khoa'), role, a11y: t('pa001.nhan_doc.o_khoa', { role }), star: 'none' };
  };
  seats.push(guardianSeat(0));
  for (let i = 0; i < 3; i++) {
    const c = children[i];
    const role = t('pa001.vai.child_n', { n: i + 1 });
    if (c) {
      const star = childStar(c);
      seats.push({
        key: c.id,
        kind: 'occupied',
        label: c.callName,
        name: c.callName,
        role,
        a11y: t('pa001.nhan_doc.mo_con', { name: c.callName }),
        star,
        starA11y: star === 'none' ? undefined : t(star === 'subscribed' ? 'pa001.nhan_doc.sao_subscribed' : 'pa001.nhan_doc.sao_free', { name: c.callName }),
        onPress: () => router.push({ pathname: '/(parent)/(tabs)/trang-chu/con-cai/[childId]', params: { childId: c.id } }),
        remove: isOwner ? { label: t('pa001.nhan_doc.go', { name: c.callName }), run: () => { setDone(null); setConfirm({ kind: 'child', child: c, step: 1 }); } } : undefined,
      });
    } else if (i < childMax) {
      seats.push({
        key: `c${i}`,
        kind: 'empty',
        label: t('pa001.o.them'),
        role,
        a11y: t('pa001.nhan_doc.them_con'),
        star: isOwner ? 'free' : 'none',
        onPress: isOwner ? () => void openAdd() : undefined,
        disabled: !isOwner,
      });
    } else {
      seats.push({ key: `c${i}`, kind: 'locked', label: t('pa001.o.khoa'), role, a11y: t('pa001.nhan_doc.o_khoa', { role }), star: isOwner ? 'locked' : 'none' });
    }
  }
  seats.push(guardianSeat(1));

  return (
    <Screen top>
      <Text style={s.brand}>{t('pa001.chu.thuong_hieu')}</Text>
      <View style={s.hero}>
        <Text style={s.greeting} accessibilityRole="header">
          {t('pa001.tieu_de.chao', { callName: home?.memberCallName ?? '' })}
        </Text>
        <Text style={s.heroSub}>{t('pa001.doan.chon_con')}</Text>
        <Art source={ART.familyHero} style={s.heroArt} />
      </View>

      {inviteFrom ? (
        <View style={s.confirm}>
          <Notice kind="info">{t('chuyen_owner.cau.co_loi_moi', { from: inviteFrom })}</Notice>
          <Btn label={t('chuyen_owner.nut.xem_loi_moi')} onPress={() => router.push('/(parent)/nguoi-lon')} />
        </View>
      ) : null}
      <Text style={s.section} accessibilityRole="header">
        {t('pa001.muc.gia_dinh')}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.seats} style={s.seatScroll}>
        {seats.map((x) => (
          <View key={x.key} style={s.seatCol}>
            <LicenseStar state={x.star} a11yLabel={x.starA11y} onPress={x.starA11y ? openLicense : undefined} />
            <FamilySeat
              kind={x.kind}
              label={x.label}
              name={x.name}
              role={x.role}
              a11yLabel={x.a11y}
              onPress={x.onPress}
              disabled={x.disabled}
              onRemove={x.remove?.run}
              removeLabel={x.remove?.label}
            />
          </View>
        ))}
      </ScrollView>

      {confirm?.kind === 'guardian' ? (
        <View style={s.confirm}>
          <Notice kind="info">{t('nguoilon.cau.go_xac_nhan', { callName: confirm.adult.callName })}</Notice>
          <Btn kind="danger" label={t('nguoilon.nut.go_that', { callName: confirm.adult.callName })} onPress={() => void removeGuardian(confirm.adult)} busy={act.busy} />
          <Btn kind="secondary" label={t('nguoilon.nut.thoi')} onPress={() => setConfirm(null)} disabled={act.busy} />
        </View>
      ) : null}
      {confirm?.kind === 'child' ? (
        <View style={s.confirm}>
          {confirm.step === 1 ? (
            <>
              <Notice kind="info">{t('pa001.cau.go_con_giai_thich', { name: confirm.child.callName })}</Notice>
              <P muted>{t('pa001.cau.go_khac_xoa')}</P>
              <Btn kind="danger" label={t('pa001.nut.go_con', { name: confirm.child.callName })} onPress={() => setConfirm({ ...confirm, step: 2 })} />
            </>
          ) : (
            <>
              <Notice kind="info">{t('pa001.cau.go_con_lan_hai', { name: confirm.child.callName })}</Notice>
              <Btn kind="danger" label={t('pa001.nut.go_con_chac_chan', { name: confirm.child.callName })} onPress={() => void removeChild(confirm.child)} busy={act.busy} />
            </>
          )}
          <Btn kind="secondary" label={t('nguoilon.nut.thoi')} onPress={() => setConfirm(null)} disabled={act.busy} />
        </View>
      ) : null}
      {confirm?.kind === 'addChild' ? (
        <View style={s.confirm}>
          {confirm.removed === undefined ? <P muted>{t('pa003.cau.dang_tai')}</P> : null}
          {confirm.removed && confirm.removed.length > 0 ? (
            <>
              <P>{t('pa001.cau.them_lai_giai_thich')}</P>
              {confirm.removed.map((rc) => (
                <Btn key={rc.childId} label={t('pa001.nut.them_lai', { name: rc.callName })} onPress={() => void restore(rc)} busy={act.busy} />
              ))}
            </>
          ) : null}
          <Notice kind="info">{t('pa001.cau.them_con_dang_lam')}</Notice>
          <Btn kind="secondary" label={t('nguoilon.nut.thoi')} onPress={() => setConfirm(null)} disabled={act.busy} />
        </View>
      ) : null}
      {done ? <Notice kind="info">{done}</Notice> : null}
      {act.error ? <Notice>{act.error}</Notice> : null}

      {isOwner ? <LicenseLegend subscribed={t('pa001.chu_giai.subscribed')} free={t('pa001.chu_giai.free')} /> : null}

      <Text style={[s.section, { marginTop: SPACE.sm }]} accessibilityRole="header">
        {t('pa001.muc.thong_bao_chung')}
      </Text>
      <InformationCard
        title={t('pa001.the.co_cap_nhat')}
        description={unseen > 0 ? t('pa001.the.chua_xem', { n: unseen }) : t('pa001.the.xem_moi_nhat')}
        thumbnail={ART.familyNotification}
        onPress={() => router.push('/(parent)/thong-bao')}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  brand: { fontSize: 20, fontWeight: '600', color: C.primary },
  hero: { backgroundColor: C.secondary, borderRadius: RADIUS.card, paddingTop: 22, paddingHorizontal: 16, paddingBottom: 10, gap: 6 },
  greeting: { fontSize: 28, lineHeight: 34, fontWeight: '600', color: C.text },
  heroSub: { fontSize: 14, color: C.textSecondary },
  heroArt: { width: '100%', height: 126, borderRadius: 12 },
  section: { fontSize: 19, fontWeight: '600', color: C.text },
  seatScroll: { marginHorizontal: -SPACE.page, flexGrow: 0 },
  seats: { paddingHorizontal: SPACE.page, paddingTop: 2, paddingBottom: 8, gap: SEAT_GAP },
  seatCol: { alignItems: 'center', gap: 2 },
  confirm: { gap: SPACE.sm },
});

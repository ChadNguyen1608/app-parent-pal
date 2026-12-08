import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { toApiError } from '@/data/errors';
import type { RemovedChild } from '@/data/types';
import { uuidv4 } from '@/data/uuid';
import { checkCallName, parseGrade } from '@/data/validate';
import { useApp } from '@/state/app';
import { deletionLine } from '@/ui/deletion-status';
import { GuardianJoin } from '@/ui/GuardianJoin';
import { Btn, Choice, Field, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// Lần đầu sau khi đăng nhập (D-85): màn chính hai lựa chọn — tạo FamilySpace mới (gói Free, người tạo là Owner) hoặc tham gia FamilySpace đã có.
// Tham gia (D-86): quét QR của Owner hoặc nhập mã 6 số, vào ngay với vai Guardian (ui/GuardianJoin).
// Tạo mới: tạo hộ (family_create) rồi hồ sơ con tối thiểu (PA-04 rút gọn).
// D-73: không còn màn đồng ý (PA-02). Máy chủ (child_create) tự ghi đồng ý lõi và hai mục riêng (sức khỏe, con báo bố mẹ) mặc định
// trong cùng giao dịch; phụ huynh tắt sau trong Cài đặt dữ liệu. PA-05..07 thuộc task sau. Chỉ nhập tên gọi, không họ tên đầy đủ.
export default function BatDau() {
  const { api, home, refreshHome, refreshTerms } = useApp();
  const [householdId, setHouseholdId] = useState<string | null>(home?.householdId ?? null);
  const [mode, setMode] = useState<'chon' | 'tao' | 'tham_gia'>('chon');
  const [myName, setMyName] = useState('');
  const [childName, setChildName] = useState('');
  const [gradeText, setGradeText] = useState('');
  const [ageText, setAgeText] = useState('');
  const [hasDevice, setHasDevice] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const key = useRef(uuidv4());
  const fam = useAction();
  // BE-05: gia đình đã có nhưng mọi con đều đã gỡ: cho thêm lại con cũ (giữ hồ sơ) ngay tại bước Thêm con.
  const [removed, setRemoved] = useState<RemovedChild[]>([]);
  const restoreAct = useAction();
  useEffect(() => {
    if (!home || home.role !== 'PRIMARY') return;
    let alive = true;
    api.childrenRemoved().then((r) => alive && setRemoved(r.items), () => undefined);
    return () => {
      alive = false;
    };
  }, [api, home]);
  const kid = useAction();

  async function createFamily() {
    const bad = checkCallName(myName, t('pa04.cau.cach_ban_muon_duoc_goi'));
    setErrors({ myName: bad });
    if (bad) return;
    await fam.run(async () => {
      try {
        const r = await api.familyCreate(myName);
        setHouseholdId(r.householdId);
      } catch (e) {
        // D-76: máy chủ báo chưa đồng ý Điều khoản (ví dụ không nạp được trạng thái lúc vào): đọc lại để cổng đưa về màn thỏa thuận.
        if (toApiError(e).code === 'TERMS_REQUIRED') await refreshTerms().catch(() => undefined);
        throw e;
      }
    });
  }

  async function createChild() {
    const g = parseGrade(gradeText);
    const a = ageText.trim() === '' ? null : /^\d{1,2}$/.test(ageText.trim()) ? Number(ageText.trim()) : NaN;
    const e: Record<string, string | null> = {
      childName: checkCallName(childName, t('pa04.cau.ten_goi_cua_con')),
      grade: g.error,
      age: a !== null && (Number.isNaN(a) || a > 18) ? t('pa04.age.tuoi_la_mot_so_tu') : null,
      either: g.grade === null && a === null && !g.error ? t('pa04.either.ban_nhap_lop_hoac_tuoi') : null,
      device: hasDevice === null ? t('pa04.device.ban_chon_mot_dap_an') : null,
    };
    setErrors(e);
    if (Object.values(e).some(Boolean) || !householdId || hasDevice === null) return;
    await kid.run(async () => {
      // Gửi lại sau lỗi dùng cùng khóa nên không tạo con thứ hai.
      await api.childCreate({
        householdId,
        callName: childName,
        grade: g.grade,
        ageYears: a,
        hasDevice,
        idempotencyKey: key.current,
      });
      await refreshHome(); // cổng ở _layout tự chuyển vào khung chính
    });
  }

  if (!householdId && mode === 'chon') {
    return (
      <Screen>
        <H1>{t('pa04.tieu_de.ban_muon_bat_dau')}</H1>
        <P>{t('pa04.doan.tao_hoac_tham_gia')}</P>
        <View style={{ gap: 8 }}>
          <Btn label={t('pa04.nut.tao_familyspace_moi')} onPress={() => setMode('tao')} />
          <P muted>{t('pa04.doan.tao_moi_mien_phi')}</P>
        </View>
        <View style={{ gap: 8 }}>
          <Btn label={t('pa04.nut.tham_gia_familyspace')} kind="secondary" onPress={() => setMode('tham_gia')} />
          <P muted>{t('pa04.doan.tham_gia_bang_ma_moi')}</P>
        </View>
      </Screen>
    );
  }

  if (!householdId && mode === 'tham_gia') {
    return <GuardianJoin onBack={() => setMode('chon')} />;
  }

  if (!householdId) {
    return (
      <Screen>
        <H1>{t('pa04.tieu_de.minh_goi_ban_la_gi')}</H1>
        <P>{t('pa04.doan.mot_cach_goi_ngan_la')}</P>
        <Field label={t('pa04.nhan.cach_goi_ban')} value={myName} onChangeText={setMyName} autoCapitalize="words" error={errors.myName} />
        {fam.error ? <Notice>{fam.error}</Notice> : null}
        <Btn label={t('pa04.nut.tiep_tuc')} onPress={createFamily} busy={fam.busy} />
        <Btn label={t('pa04.nut.quay_lai')} kind="secondary" onPress={() => setMode('chon')} disabled={fam.busy} />
      </Screen>
    );
  }

  return (
    <Screen>
      {(home?.openDeletions ?? []).map((d) => (
        <Notice key={d.id} kind="info">
          {deletionLine(d)}
        </Notice>
      ))}
      <H1>{t('pa04.tieu_de.them_con')}</H1>
      {removed.length > 0 ? (
        <>
          <P>{t('pa001.cau.them_lai_giai_thich')}</P>
          {removed.map((rc) => (
            <Btn
              key={rc.childId}
              kind="secondary"
              label={t('pa001.nut.them_lai', { name: rc.callName })}
              busy={restoreAct.busy}
              onPress={() => void restoreAct.run(async () => {
                await api.childRestore(rc.childId);
                await refreshHome();
              })}
            />
          ))}
          {restoreAct.error ? <Notice>{restoreAct.error}</Notice> : null}
        </>
      ) : null}
      <P>{t('pa04.doan.chi_can_vai_thong_tin')}</P>
      <Field label={t('pa04.nhan.ten_goi_cua_con')} value={childName} onChangeText={setChildName} autoCapitalize="words" error={errors.childName} />
      <Field
        label={t('pa04.nhan.lop')}
        hint={t('pa04.huong_dan.so_tu_1_den_9')}
        value={gradeText}
        onChangeText={setGradeText}
        keyboardType="number-pad"
        maxLength={1}
        error={errors.grade}
      />
      <Field label={t('pa04.nhan.tuoi_khong_bat_buoc_neu')} value={ageText} onChangeText={setAgeText} keyboardType="number-pad" maxLength={2} error={errors.age ?? errors.either} />
      <View style={{ gap: 8 }}>
        <P>{t('pa04.doan.con_co_dien_thoai_rieng')}</P>
        <Choice label={t('pa04.lua_chon.co')} selected={hasDevice === true} onPress={() => setHasDevice(true)} />
        <Choice label={t('pa04.lua_chon.khong')} selected={hasDevice === false} onPress={() => setHasDevice(false)} />
        {errors.device ? <P muted>{errors.device}</P> : null}
        <P muted>{t('pa04.doan.chua_co_may_rieng_thi')}</P>
      </View>
      {kid.error ? <Notice>{kid.error}</Notice> : null}
      <Btn label={t('pa04.nut.luu')} onPress={createChild} busy={kid.busy} />
    </Screen>
  );
}

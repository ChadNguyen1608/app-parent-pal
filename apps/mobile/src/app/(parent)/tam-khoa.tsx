import { useApp } from '@/state/app';
import { Btn, H1, Notice, P, Screen } from '@/ui/kit';
import { useAction } from '@/ui/useAction';
import { t } from '@/content/cau-chu';

// PA-39 Tài khoản tạm khóa (hộ đóng băng). Câu chữ lấy nguyên từ wireframe. Chỉ QL có nút mở lại (máy chủ cũng kiểm).
// Người lớn khác: thấy dòng "nhắc người quản lý chính" (tạm). Không hiện dữ liệu con, không có đường vào PA-35, PA-24
// (wireframe không vẽ; máy chủ mặc định chặn xóa khi đóng băng).
export default function TamKhoa() {
  const { api, home, refreshHome } = useApp();
  const act = useAction();
  const kids = home?.children ?? [];
  const who = kids.length === 1 ? t('pa39.who.may_cua', { callName: kids[0].callName }) : kids.length > 1 ? t('pa39.who.may_cua_cac_con') : t('pa39.who.may_cua_con');
  return (
    <Screen big>
      <H1>{t('pa39.tieu_de.tai_khoan_gia_dinh_dang')}</H1>
      <P muted>{t('pa39.doan.da_30_ngay_khong_co', { who })}</P>
      {act.error ? <Notice>{act.error}</Notice> : null}
      {home?.role === 'PRIMARY' ? (
        <>
          <Btn label={t('pa39.nut.mo_lai_tai_khoan')} busy={act.busy} onPress={() => void act.run(async () => { await api.householdReopen(true); await refreshHome(); })} />
          <P muted>{t('pa39.doan.chi_nguoi_quan_ly_chinh')}</P>
        </>
      ) : (
        <P muted>{t('pa39.doan.chi_nguoi_quan_ly_chinh_2')}</P>
      )}
    </Screen>
  );
}

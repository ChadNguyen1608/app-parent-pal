/** Ba gia đình giả để thử mỗi lần đổi thuật toán: kế hoạch 2 tháng, có mốc và ngân sách. Tên và số liệu đều tự đặt. */
import type { HoSoCon, LopNgoai, NgayTuan, YeuCau } from '../../algo/src/types.ts';
const H = (h: number, m = 0) => h * 60 + m;
const lop = (ngay: NgayTuan, ten: string, tu: number, den: number, di: number): LopNgoai => ({ id: `${ten}${ngay}`, ten, loai: 'hoc_them', ngay, batDau: tu, ketThuc: den, diaDiem: 'trung_tam', diDen: di, diVe: di, cachDi: 'deo', aiDua: 'nguoi_lon' });
const trong = (chieu: 'bo_me' | 'nguoi_trong', ve: number) => [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5
  ? [{ tu: 0, den: H(7, 45), cheDo: 'bo_me' as const }, { tu: H(7, 45), den: ve, cheDo: chieu }, { tu: ve, den: 1440, cheDo: 'bo_me' as const }] : [{ tu: 0, den: 1440, cheDo: 'bo_me' as const }]));
const truong = (vao: number, ra: number) => [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { vao, ra } : null));
type KN = NonNullable<HoSoCon['kyNang']>;
/** Câu trả lời của bố mẹ ở lượt hỏi kỹ năng (QD-63). Lượt đầu mọi ca đều thiếu phần này. */
const AN: KN = { boi: 'chua_ro', qua_duong: 'chut_it', khi_lac: 'chua', noi_khong: 'chut_it', thoat_chay: 'chua', mang: 'chua_ro', tu_phuc_vu: 'chut_it', viec_nha: 'chua', tien: 'chua', man_hinh: 'chut_it' };
const MINH: KN = { boi: 'chua', qua_duong: 'roi', khi_lac: 'roi', noi_khong: 'chut_it', thoat_chay: 'chua', mang: 'chut_it', tu_phuc_vu: 'roi', viec_nha: 'chut_it', tien: 'chua', man_hinh: 'chut_it' };
const VY: KN = { boi: 'roi', tu_choi: 'chua', mang: 'chut_it', so_cuu: 'chua', tu_phuc_vu: 'roi', viec_nha: 'chut_it', tien: 'chut_it', man_hinh: 'chua_ro' };
/** Thu nhập chỉ dùng ở bản giả lập để suy ra ngân sách; app chỉ hỏi số tiền mỗi tháng cho hoạt động (DV-R06). */
export interface CaBa { ten: string; moTa: string; thuNhapTrieu: number; tyLe: number; yc: YeuCau }
const nghin = (trieu: number, tyLe: number) => Math.round(trieu * 1000 * tyLe);
export const baCa = (): CaBa[] => [
  { ten: 'An', moTa: 'lớp 2, 7 tuổi, thích vẽ; bố mẹ không nêu mục tiêu', thuNhapTrieu: 25, tyLe: 0.05, yc: {
    hopDong: 'v2', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-02-22', soTuan: 8, tuyChon: {},
    cacCon: [{ id: 'an', tuoi: 7, lop: 2, sucKhoe: [], dieuKienTranh: [], thich: ['HD03-03:tu_do'], khongThich: [], dangChay: [], mucTieu: { dotDaHoc: [], utDaDat: [] }, kyNang: AN,
      truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [], baiTap: { ngayHoc: 20, cuoiTuan: 30 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
    giaDinh: { trong: trong('bo_me', H(17)), khuAnToan: true, mucChi: 1, nganSachThang: nghin(25, 0.05), doDaCo: [], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [] } } },
  { ten: 'Minh', moTa: 'lớp 4, 9 tuổi, thích Lego và đã có đồ; hay bỏ ngang; chiều ở với bà', thuNhapTrieu: 32, tyLe: 0.075, yc: {
    hopDong: 'v2', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-02-22', soTuan: 8, tuyChon: {},
    cacCon: [{ id: 'minh', tuoi: 9, lop: 4, sucKhoe: [], dieuKienTranh: [], thich: ['HD04-01:tu_do'], khongThich: [], dangChay: [], mucTieu: { boMe: ['UT-B03'], dotDaHoc: [], utDaDat: [] }, kyNang: MINH,
      truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [lop(0, 'Tiếng Anh', H(17, 15), H(18, 45), 15), lop(2, 'Tiếng Anh', H(17, 15), H(18, 45), 15)], baiTap: { ngayHoc: 20, cuoiTuan: 30 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
    giaDinh: { trong: trong('nguoi_trong', H(18)), khuAnToan: true, mucChi: 1, nganSachThang: nghin(32, 0.075), doDaCo: ['HD04-01'], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [] } } },
  { ten: 'Vy', moTa: 'lớp 6, 11 tuổi, thích vẽ truyện tranh và cầu lông; có ý nhưng ngại nói', thuNhapTrieu: 40, tyLe: 0.1, yc: {
    hopDong: 'v2', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-01-11', soTuan: 8, tuyChon: {},
    cacCon: [{ id: 'vy', tuoi: 11, lop: 6, sucKhoe: [], dieuKienTranh: [], thich: ['HD03-07:mac_dinh', 'HD01-05:choi'], khongThich: [], dangChay: [], mucTieu: { boMe: ['UT-B06'], dotDaHoc: [], utDaDat: [] }, kyNang: VY,
      truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [lop(1, 'Toán', H(17, 15), H(18, 45), 15), lop(3, 'Toán', H(17, 15), H(18, 45), 15)], baiTap: { ngayHoc: 70, cuoiTuan: 60 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
    giaDinh: { trong: trong('bo_me', H(17)), khuAnToan: true, mucChi: 2, nganSachThang: nghin(40, 0.1), doDaCo: ['HD01-05'], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [{ tuan: 3, loai: 'nghi_tet' }, { tuan: 4, loai: 'nghi_tet' }] } } },
];

/** Lượt 1: bố mẹ chưa khai kỹ năng con đã có, để xem bộ xếp lịch có hỏi lại không (QD-63). */
export const luotMot = (yc: YeuCau): YeuCau => ({ ...yc, cacCon: yc.cacCon.map(({ kyNang: _, ...c }) => c) });
/** Lượt 3: bố mẹ đã đăng ký lớp bơi theo khung Pal nêu; giờ học gồm cả thay đồ, tắm. */
export const daDangKyBoi = (yc: YeuCau, buoi: [NgayTuan, number, number][]): YeuCau => ({ ...yc, cacCon: yc.cacCon.map((c) => ({ ...c, lopNgoai: [...c.lopNgoai, ...buoi.map(([d, tu, den]) => ({ ...lop(d, 'Học bơi', tu, den, 15), loai: 'tap_luyen' as const, bienThe: 'HD01-06:hoc' }))] })) });
/** Bố mẹ đi làm xa: cuối tuần con ở với ông bà, mỗi tuần app hỏi lại; tuần 3 bố mẹ về được thứ Bảy (QD-68). */
export const boMeDiXa = (yc: YeuCau): YeuCau => ({ ...yc, giaDinh: { ...yc.giaDinh, choiTapThe: 'hoi_moi_tuan', tuanChoiTapThe: [{ tuan: 2, ngay: [5] }], trong: yc.giaDinh.trong.map((n, d) => (d < 5 ? n : [{ tu: 0, den: 1440, cheDo: 'nguoi_trong' as const }])) } });
/** Bố mẹ đẩy phần rèn luyện lên: ngày đi học từ 5% lên 10%, cuối tuần từ 45% lên 55%, hè từ 30% lên 40% (QD-66). */
export const datRenLuyenCao = (yc: YeuCau): YeuCau => ({ ...yc, giaDinh: { ...yc.giaDinh, familyBar: { ...yc.giaDinh.familyBar, ngayHoc: yc.cacCon[0].lop <= 3 ? { hocTap: 75, renLuyen: 10, giaiTri: 15 } : { hocTap: 80, renLuyen: 10, giaiTri: 10 }, cuoiTuan: { hocTap: 20, renLuyen: 55, giaiTri: 25 }, he: { hocTap: 35, renLuyen: 40, giaiTri: 25 } } } });
export const BOI_CUA: Record<string, [NgayTuan, number, number][]> = { Minh: [[5, H(16, 15), H(17, 40)], [6, H(8, 25), H(9, 50)]], Khang: [[5, H(9), H(10, 15)], [6, H(9), H(10, 15)]] };

/** Ca lộ trình dài: lớp 1, bố mẹ muốn con đi du học năm 16 tuổi. Chạy riêng, không nằm trong 3 ca mặc định. */
export const caDaiHan = (): CaBa => ({ ten: 'Khang', moTa: 'lớp 1, sinh 5/2020, thích đọc truyện; bố mẹ muốn con đi du học năm 16 tuổi', thuNhapTrieu: 40, tyLe: 0.1, yc: {
  hopDong: 'v2', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-02-22', soTuan: 8, tuyChon: {},
  cacCon: [{ id: 'khang', tuoi: 6, lop: 1, sucKhoe: [], dieuKienTranh: [], thich: ['HD02-01:mac_dinh'], khongThich: [], dangChay: [], mucTieu: { dotDaHoc: [], utDaDat: [] },
    kyNang: { boi: 'chua', qua_duong: 'chua', khi_lac: 'chua', noi_khong: 'chut_it', thoat_chay: 'chua', mang: 'chua', tu_phuc_vu: 'chut_it', viec_nha: 'chua', tien: 'chua', man_hinh: 'chut_it' },
    truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [lop(2, 'Tiếng Anh', H(17, 15), H(18, 15), 15)], baiTap: { ngayHoc: 15, cuoiTuan: 20 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
  giaDinh: { trong: trong('bo_me', H(17)), khuAnToan: true, mucChi: 2, nganSachThang: nghin(40, 0.1), doDaCo: ['HD02-01'], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [] } } });

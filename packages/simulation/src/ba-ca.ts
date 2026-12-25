/** Ba gia đình giả để thử mỗi lần đổi thuật toán: kế hoạch 2 tháng, có mốc và ngân sách. Tên và số liệu đều tự đặt. */
import type { LopNgoai, NgayTuan, YeuCau } from '../../algo/src/types.ts';
const H = (h: number, m = 0) => h * 60 + m;
const lop = (ngay: NgayTuan, ten: string, tu: number, den: number, di: number): LopNgoai => ({ id: `${ten}${ngay}`, ten, loai: 'hoc_them', ngay, batDau: tu, ketThuc: den, diaDiem: 'trung_tam', diDen: di, diVe: di, cachDi: 'deo', aiDua: 'nguoi_lon' });
const trong = (chieu: 'bo_me' | 'nguoi_trong', ve: number) => [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5
  ? [{ tu: 0, den: H(7, 45), cheDo: 'bo_me' as const }, { tu: H(7, 45), den: ve, cheDo: chieu }, { tu: ve, den: 1440, cheDo: 'bo_me' as const }] : [{ tu: 0, den: 1440, cheDo: 'bo_me' as const }]));
const truong = (vao: number, ra: number) => [0, 1, 2, 3, 4, 5, 6].map((d) => (d < 5 ? { vao, ra } : null));
/** Thu nhập chỉ dùng ở bản giả lập để suy ra ngân sách; app chỉ hỏi số tiền mỗi tháng cho hoạt động (DV-R06). */
export interface CaBa { ten: string; moTa: string; thuNhapTrieu: number; tyLe: number; yc: YeuCau }
const nghin = (trieu: number, tyLe: number) => Math.round(trieu * 1000 * tyLe);
export const baCa = (): CaBa[] => [
  { ten: 'An', moTa: 'lớp 2, 7 tuổi, thích vẽ; bố mẹ không nêu mục tiêu', thuNhapTrieu: 25, tyLe: 0.05, yc: {
    hopDong: 'v1', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-02-22', soTuan: 8, tuyChon: {},
    cacCon: [{ id: 'an', tuoi: 7, lop: 2, sucKhoe: [], dieuKienTranh: [], thich: ['HD03-03:tu_do'], khongThich: [], dangChay: [], mucTieu: { dotDaHoc: [], utDaDat: [] },
      truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [], baiTap: { ngayHoc: 20, cuoiTuan: 30 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
    giaDinh: { trong: trong('bo_me', H(17)), khuAnToan: true, mucChi: 1, nganSachThang: nghin(25, 0.05), doDaCo: [], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [] } } },
  { ten: 'Minh', moTa: 'lớp 4, 9 tuổi, thích Lego và đã có đồ; hay bỏ ngang; chiều ở với bà', thuNhapTrieu: 32, tyLe: 0.075, yc: {
    hopDong: 'v1', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-02-22', soTuan: 8, tuyChon: {},
    cacCon: [{ id: 'minh', tuoi: 9, lop: 4, sucKhoe: [], dieuKienTranh: [], thich: ['HD04-01:tu_do'], khongThich: [], dangChay: [], mucTieu: { boMe: ['UT-B03'], dotDaHoc: [], utDaDat: [] },
      truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [lop(0, 'Tiếng Anh', H(17, 15), H(18, 45), 15), lop(2, 'Tiếng Anh', H(17, 15), H(18, 45), 15)], baiTap: { ngayHoc: 20, cuoiTuan: 30 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
    giaDinh: { trong: trong('nguoi_trong', H(18)), khuAnToan: true, mucChi: 1, nganSachThang: nghin(32, 0.075), doDaCo: ['HD04-01'], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [] } } },
  { ten: 'Vy', moTa: 'lớp 6, 11 tuổi, thích vẽ truyện tranh và cầu lông; có ý nhưng ngại nói', thuNhapTrieu: 40, tyLe: 0.1, yc: {
    hopDong: 'v1', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-01-11', soTuan: 8, tuyChon: {},
    cacCon: [{ id: 'vy', tuoi: 11, lop: 6, sucKhoe: [], dieuKienTranh: [], thich: ['HD03-07:mac_dinh', 'HD01-05:choi'], khongThich: [], dangChay: [], mucTieu: { boMe: ['UT-B06'], dotDaHoc: [], utDaDat: [] },
      truong: truong(H(7, 30), H(16, 30)), diTruong: 15, hocHaiBuoi: true, lopNgoai: [lop(1, 'Toán', H(17, 15), H(18, 45), 15), lop(3, 'Toán', H(17, 15), H(18, 45), 15)], baiTap: { ngayHoc: 70, cuoiTuan: 60 }, thucDay: { ngayHoc: H(6, 15), ngayNghi: H(7) } }],
    giaDinh: { trong: trong('bo_me', H(17)), khuAnToan: true, mucChi: 2, nganSachThang: nghin(40, 0.1), doDaCo: ['HD01-05'], coSanChoi: true, choTrongNha: 12, soNguoiDua: 1, tuanDacBiet: [{ tuan: 3, loai: 'nghi_tet' }, { tuan: 4, loai: 'nghi_tet' }] } } },
];

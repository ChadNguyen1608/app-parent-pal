/** Hồ sơ giả lập cho test (không dùng tên thật). */
import type { CheDoTrong, GiaDinh, HoSoCon, LopNgoai, YeuCau } from '../src/index.ts';

export const h = (gio: number, phut = 0) => gio * 60 + phut;

export function con(lop: number, them: Partial<HoSoCon> & { haiBuoi?: boolean } = {}): HoSoCon {
  const { haiBuoi = true, ...rest } = them;
  const gio = lop <= 0 ? { vao: h(8), ra: h(16) } : haiBuoi ? { vao: h(7, 30), ra: h(16, 30) } : { vao: h(7), ra: h(11, 15) };
  return {
    id: `c${lop}`, tuoi: lop <= 0 ? 4 : lop + 5, lop, sucKhoe: [], dieuKienTranh: [], thich: [], khongThich: [], dangChay: [],
    mucTieu: { dotDaHoc: [], utDaDat: [] }, kyNang: { boi: 'roi' },
    truong: [gio, gio, gio, gio, gio, null, null], diTruong: 15, hocHaiBuoi: haiBuoi, lopNgoai: [],
    baiTap: { ngayHoc: lop <= 0 ? 0 : lop <= 5 ? 30 : lop <= 9 ? 60 : 90, cuoiTuan: lop <= 0 ? 0 : 45 },
    thucDay: { ngayHoc: h(6, 15), ngayNghi: h(7) },
    ...rest,
  };
}

export const lop = (ngay: number, batDau: number, them: Partial<LopNgoai> = {}): LopNgoai => ({
  id: `l${ngay}-${batDau}`, ten: 'Học thêm Toán', loai: 'hoc_them', ngay: ngay as LopNgoai['ngay'], batDau, ketThuc: batDau + 90,
  diaDiem: 'trung_tam', diDen: 15, diVe: 15, aiDua: 'nguoi_lon', ...them,
});

export function nha(them: Partial<GiaDinh> = {}, chieu: CheDoTrong = 'bo_me'): GiaDinh {
  const ngayThuong = [{ tu: 0, den: h(16), cheDo: 'bo_me' as const }, { tu: h(16), den: h(18), cheDo: chieu }, { tu: h(18), den: 1440, cheDo: 'bo_me' as const }];
  const cuoi = [{ tu: 0, den: 1440, cheDo: 'bo_me' as const }];
  return {
    trong: [ngayThuong, ngayThuong, ngayThuong, ngayThuong, ngayThuong, cuoi, cuoi], khuAnToan: true, mucChi: 2, coSanChoi: true, choTrongNha: 6,
    soNguoiDua: 1, tuanDacBiet: [], ...them,
  };
}

export const yeuCau = (cacCon: HoSoCon[], them: Partial<YeuCau> = {}): YeuCau => ({
  hopDong: 'v2', loai: 'lich_tuan', taiKhoan: 'subscribe', ngayBatDau: '2027-01-04', soTuan: 4, cacCon, giaDinh: nha(), ...them,
});

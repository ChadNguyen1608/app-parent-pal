/** QD-68: cuối tuần có 1–2 hoạt động tập thể cùng bố mẹ, mỗi hoạt động 40–60 phút. Bố mẹ không làm được thì xếp thay thế và hỏi lại mỗi tuần. */
import { readFileSync } from 'node:fs';
import { CHO_TAP_THE as CHO, chen, khoangHo, khoi, phutChoi, viPhamC3, TEN_NGAY, type KhoiTrong } from './chung.ts';
import type { Ngay } from './dat-khoi.ts';
import { kho } from './du-lieu.ts';
import { cheDo, lyDoLoai } from './loc-cung.ts';
import type { GiaDinh, HoiMoiTuan, HoSoCon, NgayKetQua, NgayTuan, YeuCau } from './types.ts';

interface Muc { ma: string; ten: string; tuoi: [number, number]; ngoai_troi?: boolean; nguoi_trong?: boolean; can_do?: boolean }
const DS = JSON.parse(readFileSync(new URL('../data/choi-tap-the.v1.json', import.meta.url), 'utf8')) as { gan_nha: Muc[]; chuyen_dai: Muc[] };
export const laTapThe = (k: { ten: string }) => /^(Cả nhà|Cùng người thân): /.test(k.ten);

/** `duoc` = bố mẹ tham gia được; `hoi` = xếp thay thế và hỏi mỗi tuần. Cả hai ngày cuối tuần bố mẹ vắng thì coi như `hoi`. */
export function cheDoTapThe(g: GiaDinh): 'duoc' | 'hoi' {
  if (g.choiTapThe) return g.choiTapThe === 'duoc' ? 'duoc' : 'hoi';
  return [5, 6].some((d) => (g.trong[d] ?? []).some((k) => k.cheDo === 'bo_me' && Math.min(k.den, 1140) - Math.max(k.tu, 480) >= 40)) ? 'duoc' : 'hoi';
}

/** Giữ một khung 60 phút (ít nhất 40) mỗi ngày cuối tuần, chung cho các con; vẫn còn ít nhất 2 giờ tự chơi. Trả về số khung đã giữ. */
export function giuKhungTapThe(yc: YeuCau, ngayCua: (c: HoSoCon) => Ngay[]): number {
  const g = yc.giaDinh, hoi = cheDoTapThe(g) === 'hoi';
  let so = 0;
  for (const d of [5, 6] as NgayTuan[]) {
    const ds = yc.cacCon.map((c) => ngayCua(c)[d]);
    if (ds.some((n) => n.diHoc)) continue;
    const gio = [...Array(9)].map((_, i) => 930 + i * 15).concat([...Array(6)].map((_, i) => 915 - i * 15), [...Array(12)].map((_, i) => 510 + i * 15));
    const dat = (dai: number, tranhGiu: boolean) => gio.some((t) => {
      const den = t + dai, cd = cheDo(g, d, t, den);
      if (den > (t < 720 ? 690 : 1110) || (hoi ? cd === 'tu_o_nha' : cd !== 'bo_me')) return false;
      if (tranhGiu && ds.some((n) => (n.giu ?? []).some(([x, y]) => t < y && den > x))) return false;
      if (!ds.every((n) => khoangHo(n.ds).some((x) => x.o === 'nha' && x.tu + 5 <= t && x.den - 5 >= den))) return false;
      const moi = ds.map((n) => { const x = [...n.ds]; chen(x, khoi(t, den, 'choi_cung', CHO, { coNguoiLon: true, o: 'nha' })); return x; });
      if (moi.some((x, i) => phutChoi(x) < 120 || viPhamC3(x).length > viPhamC3(ds[i].ds).length)) return false;
      ds.forEach((n, i) => { n.ds = moi[i]; });
      return true;
    });
    if ([60, 50, 40].some((dai) => dat(dai, true)) || [60, 50, 40].some((dai) => dat(dai, false))) so++;
  }
  return so;
}

const hop = (yc: YeuCau, m: Muc) => {
  const b = kho().bienThe.get(m.ma)!;
  return yc.cacCon.every((c) => c.tuoi >= m.tuoi[0] && c.tuoi <= m.tuoi[1] && lyDoLoai(c, yc.giaDinh, b) === null)
    && (!m.ngoai_troi || yc.giaDinh.coSanChoi || yc.giaDinh.khuAnToan) && (!m.can_do || !!yc.giaDinh.doDaCo?.includes(b.ma_hd));
};

/** Điền hoạt động thật cho từng tuần, tránh trùng với việc đã có trong tuần; trả về câu hỏi của tuần nếu cần hỏi. */
export function dienTapThe(yc: YeuCau, w: number, con: Record<string, NgayKetQua[]>): HoiMoiTuan | null {
  const khung = [5, 6].flatMap((d) => { const k = con[yc.cacCon[0].id][d].khoi.find((x) => x.ten === CHO); return k ? [{ ngay: d as NgayTuan, tu: k.tu, den: k.den }] : []; });
  if (!khung.length) return null;
  const daCo = new Set(yc.cacCon.flatMap((c) => con[c.id].flatMap((n) => n.khoi.flatMap((k) => (k.bienThe ? [k.bienThe.split(':')[0]] : [])))));
  const loc = (trong: boolean) => {
    const ds = DS.gan_nha.filter((m) => (!trong || m.nguoi_trong) && hop(yc, m)), moi = ds.filter((m) => !daCo.has(m.ma.split(':')[0]));
    return moi.length >= 2 ? moi : ds;
  };
  const chon = (ds: Muc[], i: number) => (ds.length ? ds[(w * 2 + i) % ds.length].ten : 'Con chọn trò');
  const hoi = cheDoTapThe(yc.giaDinh) === 'hoi', nhanLoi = yc.giaDinh.tuanChoiTapThe?.find((x) => x.tuan === w)?.ngay ?? [];
  const boMe = khung.map((_, i) => chon(loc(false), i)), thay = khung.map((_, i) => chon(loc(true), i));
  const dai = DS.chuyen_dai.filter((m) => hop(yc, m)).map((m) => m.ten);
  khung.forEach(({ ngay }, i) => {
    const duocTuanNay = !hoi || nhanLoi.includes(ngay);
    for (const c of yc.cacCon) {
      const k = con[c.id][ngay].khoi.find((x) => x.ten === CHO)!;
      k.ten = duocTuanNay ? `Cả nhà: ${boMe[i]}` : `Cùng người thân: ${thay[i]}`;
      k.lyDo = duocTuanNay ? 'Hoạt động tập thể cùng bố mẹ để cả nhà gắn kết.' : 'Bố mẹ chưa chắc có mặt nên xếp chơi cùng người đang ở nhà với con.';
      k.noiDung = duocTuanNay
        ? (w % 4 === 3 && i === 0 && dai.length ? [`Tháng này có thể đổi một ngày thành chuyến nửa ngày: ${dai.join(' hoặc ')}. Bố mẹ chọn thì Pal xếp lại ngày đó.`] : ['Đổi trò khác nếu con muốn.'])
        : [`Bố mẹ tham gia được thì đổi thành "${boMe[i]}" cả nhà.`, 'Chụp ảnh hoặc gọi video kể cho bố mẹ.'];
    }
  });
  if (!hoi) return null;
  return { tuan: w, ngayHoi: 3, cau: `Cuối tuần này bố mẹ chơi cùng con được không? ${khung.map((x) => `[Được ${TEN_NGAY[x.ngay]}]`).join(' ')} [Đổi giờ khác] [Tuần này không được]`, khung, neuDuoc: boMe, thayThe: thay, daDuoc: khung.map((x) => x.ngay).filter((d) => nhanLoi.includes(d)) };
}

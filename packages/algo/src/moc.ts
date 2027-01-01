/** Mốc xem lại của kế hoạch (D-107): cứ 2 tuần học một lần, chỉ nhìn dấu hiệu, không chấm điểm. */
import { giaoAnTuoi, kho } from './du-lieu.ts';
import type { MucTieuTrong } from './muc-tieu.ts';
import type { HoSoCon, HoatDongKeHoach, Moc, PhuongAn } from './types.ts';

const VE = { so_thich: 'so_thich', nen: 'van_dong', ho_tro: 'ho_tro', muc_tieu_chinh: 'muc_tieu', kham_pha: 'so_thich', viec_nhe: 'ho_tro' } as const;

export function lapMoc(c: HoSoCon, pa: PhuongAn, mt: MucTieuTrong, hoatDong: HoatDongKeHoach[]): Moc[] {
  const hoc = pa.tuan.filter((t) => t.loai !== 'nghi_tet' && t.loai !== 'di_xa').map((t) => t.tuan);
  if (hoc.length < 2) return [];
  const ra: Moc[] = [];
  const daBao = new Set<string>();
  for (let i = 2; i <= hoc.length; i += 2) {
    const tuan = hoc[i - 1], cuoi = i + 2 > hoc.length;
    const dauHieu: Moc['dauHieu'] = [], baiDaHoc: string[] = [];
    mt.dots.forEach((dot, j) => {
      if (!dot) return;
      const daXep = pa.tuan.filter((t) => t.tuan <= tuan).flatMap((t) => t.con[c.id].flatMap((n) => n.khoi)).filter((k) => k.dot?.ma === dot.ma).length;
      const truoc = i === 2 ? 0 : pa.tuan.filter((t) => t.tuan <= hoc[i - 3]).flatMap((t) => t.con[c.id].flatMap((n) => n.khoi)).filter((k) => k.dot?.ma === dot.ma).length;
      baiDaHoc.push(...(dot.bai ?? []).filter(([so]) => so > truoc && so <= daXep).map(([so, ten]) => `Bài ${so}: ${ten.replace(/^"([^"]*)"$/, '$1')}`));
      // Dấu hiệu của đợt chia đều theo số bài đã học.
      const ds = dot.dau_hieu ?? [];
      const den = Math.floor((ds.length * daXep) / dot.so_tuan), tu = Math.floor((ds.length * truoc) / dot.so_tuan);
      for (const x of ds.slice(tu, den)) dauHieu.push({ ve: j ? 'ho_tro' : 'muc_tieu', ten: mt.raNgoai.chinh[j]?.ten ?? dot.ten, noiDung: x });
    });
    // Giai đoạn của hoạt động đã chạy đủ số tuần dự kiến thì nhìn dấu hiệu xong của giai đoạn đó.
    for (const h of hoatDong) {
      if (!h.bienThe || h.laNep || h.vaiTro === 'viec_nhe' || h.vaiTro === 'kham_pha') continue;
      const chay = hoc.filter((w) => w <= tuan && hoatDong.some((x) => x.bienThe === h.bienThe && !x.laNep && x.tuTuan <= w && x.denTuan >= w)).length;
      let can = 0;
      for (const g of kho().giaiDoan.get(h.bienThe) ?? []) {
        can += giaoAnTuoi(h.bienThe, c.tuoi)?.tuan_moi_chang ?? g.thoi_luong_du_kien ?? 4;
        const khoa = g.ma;
        if (chay < Math.min(can, hoc.length) || (chay < can && !cuoi) || daBao.has(khoa) || !g.cach_nhan_biet_xong) { if (chay < can) break; continue; }
        daBao.add(khoa);
        dauHieu.push({ ve: VE[h.vaiTro], ten: `${h.ten}, ${g.ten.toLowerCase()}`, noiDung: g.cach_nhan_biet_xong });
      }
    }
    // Mỗi mốc chỉ nhìn vài điều: mọi dấu hiệu của mục tiêu, thêm tối đa một cho mỗi loại còn lại.
    const dem = new Map<string, number>();
    for (let x = 0; x < dauHieu.length; x++) { const v = dauHieu[x].ve; if (v === 'muc_tieu') continue; dem.set(v, (dem.get(v) ?? 0) + 1); if (dem.get(v)! > 1) dauHieu.splice(x--, 1); }
    const thu = { muc_tieu: 0, so_thich: 1, van_dong: 2, ho_tro: 3 };
    dauHieu.sort((a, b) => thu[a.ve] - thu[b.ve]);
    ra.push({
      tuan, loai: cuoi ? 'ket_thuc' : i % 4 === 0 ? 'cuoi_chang' : 'xem_nhanh', dauHieu, baiDaHoc,
      neuDat: cuoi ? 'Giữ việc con muốn làm tiếp, rồi chọn mục tiêu mới cho hai tháng sau.' : i % 4 === 0 ? 'Sang chặng sau với hoạt động mới.' : 'Đi tiếp như kế hoạch.',
      neuChua: cuoi ? 'Học lại hai bài con thấy khó, chưa đổi mục tiêu.' : 'Ở lại bước này thêm một đến hai tuần và làm dễ hơn, không thêm buổi.',
    });
    if (cuoi) break;
  }
  return ra;
}

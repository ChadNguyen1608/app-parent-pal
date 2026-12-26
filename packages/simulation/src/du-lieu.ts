/** Bộ kiểm tự đọc kho, không dùng mã của packages/algo (chỉ dùng chung types.ts). */
import { readFileSync, existsSync } from 'node:fs';
const D = new URL('../../../app-design-document/Database-design-document/ai-data-gen/', import.meta.url);
const doc = (f: string) => JSON.parse(readFileSync(new URL(`knowledge.${f}.json`, D), 'utf8'));
export const HD = new Map<string, any>(doc('hoat_dong.v5').filter((a: any) => a.trang_thai !== 'chuyen_sang_cong_cu').map((a: any) => [a.code, a]));
const GD: any[] = doc('giai_doan_bien_the.v1');
const YT = new Map<string, any>(doc('yeu_to.v5').map((y: any) => [y.code, y]));
const TG = new Map<string, any>(doc('target.v1').map((t: any) => [t.ma, t]));
const TRU = new Map<string, Set<string>>(); const YTC = new Map<string, Set<string>>(); const YTP = new Map<string, Set<string>>();
for (const m of doc('hoat_dong_target.v1')) {
  const yt = TG.get(m.ma_target)?.yeu_to; if (!yt) continue;
  if (m.vai_tro === 'primary') {
    (TRU.get(m.ma_hd) ?? TRU.set(m.ma_hd, new Set()).get(m.ma_hd)!).add(YT.get(yt).core);
    (YTC.get(m.ma_hd) ?? YTC.set(m.ma_hd, new Set()).get(m.ma_hd)!).add(yt);
  } else if (m.vai_tro === 'supporting') (YTP.get(m.ma_hd) ?? YTP.set(m.ma_hd, new Set()).get(m.ma_hd)!).add(yt);
}
export const truCot = (hd: string) => TRU.get(hd) ?? new Set<string>();
export const yeuToChinh = (hd: string) => YTC.get(hd) ?? new Set<string>();
export const yeuToPhu = (hd: string) => YTP.get(hd) ?? new Set<string>();
export const UT = new Map<string, any>(doc('uu_tien_ky_nang.v1').ut.map((u: any) => [u.ma_UT, u]));
export const DOT = new Map<string, any>(JSON.parse(readFileSync(new URL('../../algo/data/dot-giao-trinh.v1.json', import.meta.url), 'utf8')).map((d: any) => [d.ma, d]));
export const BT = new Map<string, any>();
for (const b of doc('bien_the_hoat_dong.v1')) {
  const a = HD.get(b.ma_hd); if (!a) continue;
  const g: any = { ...a };
  for (const [k, v] of Object.entries(b)) if (v !== null && v !== undefined) g[k] = v;
  g.ma = b.ma; g.tenDayDu = b.mac_dinh && b.ten?.startsWith('Như') ? a.name : b.ten;
  g.tuoi_tu = b.tuoi_tu ?? a.age_min; g.tuoi_den = b.tuoi_den ?? a.age_max ?? 18; g.thu_tu = b.thu_co_dieu_kien_tu ?? null; g.hop_tu = b.tuoi_tu ?? a.tuoi_phu_hop_tu; g.hop_den = b.tuoi_den ?? a.tuoi_phu_hop_den;
  g.gd = GD.filter((x) => x.ma_bien_the === b.ma);
  BT.set(b.ma, g);
}
const f = new URL('../.tam/cap.json', import.meta.url);
export const CAP: Record<string, Record<string, number>> = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
/** Thời lượng nhỏ nhất của một buổi: s_min + chuẩn bị + dọn dẹp + tắm (5.11). */
export function daiNhoNhat(ma: string): number {
  const b = BT.get(ma); if (!b) return 0;
  const g = b.gd.length ? Math.min(...b.gd.map((x: any) => (x.thoi_gian_chuan_bi ?? 0) + (x.thoi_gian_don_dep ?? 0))) : 0;
  return (b.s_min ?? 0) + g + (b.phut_tam_sau ?? 0);
}

export const GIA: Record<string, { mon: string; mua: [number, number] | null; thang: [number, number] | null }> = JSON.parse(readFileSync(new URL('../../algo/data/chi-phi.v1.json', import.meta.url), 'utf8'));

/** Cấp tương đồng 1–7, chuyển từ ai-data-gen/cap-tuong-dong.py. */
import { kho, type BienThe } from './du-lieu.ts';

const NOI_DUNG = new Set(['chien_thuat', 'doi_khang', 'co_thang_thua', 'doc_y_nguoi_khac', 'lap_ke_hoach', 'cam_thu_tham_my', 'cham_soc', 'van_dong', 'san_pham', 'kham_pha', 'ngoai_troi']);
const HINH_THUC = new Set(['co_luat_ro', 'luyen_lap', 'tinh', 'mot_minh', 'nhom']);
const SUY_RA: [keyof BienThe, string, string][] = [
  ['dong_tinh', 'Động', 'van_dong'], ['dong_tinh', 'Tĩnh', 'tinh'],
  ['participants', 'mot_minh', 'mot_minh'], ['participants', 'hai_nguoi', 'nhom'], ['participants', 'nhom', 'nhom'],
  ['tinh_chat', 'Chế tạo sản phẩm', 'san_pham'], ['tinh_chat', 'Khám phá mở', 'kham_pha'],
  ['tinh_chat', 'Luyện kỹ năng lặp lại', 'luyen_lap'], ['tinh_chat', 'Thói quen', 'luyen_lap'],
  ['location', 'ngoai_troi', 'ngoai_troi'],
];
const nhoNet = new Map<string, Set<string>>();
const nhoCap = new Map<string, number>();

function net(v: BienThe): Set<string> {
  let s = nhoNet.get(v.ma);
  if (s) return s;
  s = new Set([...(v.net ?? []), ...(v.net_chinh ?? [])]);
  for (const [f, val, n] of SUY_RA) {
    const x = v[f] as string | null;
    if (f === 'location') { if ((x ?? '').split(',').map((y) => y.trim()).includes(val)) s.add(n); }
    else if (x === val) s.add(n);
  }
  nhoNet.set(v.ma, s);
  return s;
}

function tinhCap(x: BienThe, y: BienThe): number {
  if (x.ma_hd === y.ma_hd) return 1;
  const ncY = new Set(y.net_chinh ?? []);
  if ((x.net_chinh ?? []).some((n) => ncY.has(n) && NOI_DUNG.has(n))) return x.group === y.group ? 2 : 3;
  const ny = net(y);
  const chung = [...net(x)].filter((n) => ny.has(n));
  const nd = chung.filter((n) => NOI_DUNG.has(n));
  const tru = (v: BienThe) => [...(kho().primary.get(v.ma_hd) ?? [])].map((t) => t.split('-')[0]);
  const truY = new Set(tru(y));
  if (nd.length >= 2 && !tru(x).some((t) => truY.has(t))) return 4;
  if (nd.length) return 5;
  if (x.to_chuc === y.to_chuc || chung.filter((n) => HINH_THUC.has(n)).length >= 2) return 6;
  return 7;
}

export function capTuongDong(a: string, b: string): number {
  const khoa = `${a}|${b}`;
  let c = nhoCap.get(khoa);
  if (c === undefined) {
    const k = kho();
    c = tinhCap(k.bienThe.get(a)!, k.bienThe.get(b)!);
    nhoCap.set(khoa, c);
  }
  return c;
}

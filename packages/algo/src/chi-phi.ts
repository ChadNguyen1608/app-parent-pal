/** Ngân sách hoạt động: mỗi chặng 4 tuần tính là một tháng. Giá là nghìn đồng, lấy cận trên để không vượt. */
import { readFileSync } from 'node:fs';
import type { BienThe } from './du-lieu.ts';
import type { GiaDinh, MuaSam } from './types.ts';

interface Gia { mon: string; mua: [number, number] | null; thang: [number, number] | null; uoc_tinh: boolean }
let bang: Record<string, Gia> | null = null;
/** Biến thể đứng trước hoạt động gốc; không có trong bảng thì không tốn thêm tiền. */
export function giaCua(bt: { ma: string; ma_hd: string }): Gia | null {
  bang ??= JSON.parse(readFileSync(new URL('../data/chi-phi.v1.json', import.meta.url), 'utf8'));
  const g = bang![bt.ma] ?? bang![bt.ma_hd];
  return g && (g.mua || g.thang) ? g : null;
}
/** Giá thấp nhất là 0 (sách mượn thư viện): nhà ít tiền vẫn làm được, không loại vì chi phí. */
const muonDuoc = (x: Gia) => (x.mua ?? x.thang)![0] === 0;
/** Tiền phải bỏ ra ở tháng đầu, chưa xét đồ đã mua trong kế hoạch. */
export const giaThangDau = (g: GiaDinh, bt: BienThe): number => {
  const x = giaCua(bt);
  return !x || g.doDaCo?.includes(bt.ma_hd) || muonDuoc(x) ? 0 : (x.mua?.[1] ?? 0) + (x.thang?.[1] ?? 0);
};

/** Sổ chi của một lần xếp: không để tháng nào vượt ngân sách. */
export class SoChi {
  private g: GiaDinh;
  readonly mua: MuaSam[] = [];
  readonly soMonThu = new Map<number, string>();
  constructor(g: GiaDinh) { this.g = g; }
  private them(bt: BienThe, thang: number): { gia: [number, number]; moiThang: boolean; x: Gia } | null {
    const x = giaCua(bt);
    if (!x || this.g.doDaCo?.includes(bt.ma_hd)) return null;
    if (x.mua) return this.mua.some((m) => m.mon === x.mon && m.trongNganSach) ? null : { gia: x.mua, moiThang: false, x };
    if (muonDuoc(x) && this.g.nganSachThang !== undefined && this.daChi(thang)[1] + x.thang![1] > this.g.nganSachThang) return null;
    return this.mua.some((m) => m.mon === x.mon && m.thang === thang) ? null : { gia: x.thang!, moiThang: true, x };
  }
  daChi(thang: number): [number, number] {
    return this.mua.filter((m) => m.thang === thang && m.trongNganSach).reduce<[number, number]>((s, m) => [s[0] + m.gia[0], s[1] + m.gia[1]], [0, 0]);
  }
  duoc(bt: BienThe, thang: number): boolean {
    if (this.g.nganSachThang === undefined) return true;
    const t = this.them(bt, thang);
    return !t || this.daChi(thang)[1] + t.gia[1] <= this.g.nganSachThang;
  }
  /** [suy ra] Mỗi tháng tối đa một món mới chỉ để thử, và không quá 20% ngân sách tháng. */
  duocThu(bt: BienThe, thang: number): boolean {
    const t = this.them(bt, thang);
    return this.g.nganSachThang === undefined || !t || (t.gia[1] <= this.g.nganSachThang * 0.2 && (this.soMonThu.get(thang) ?? bt.ma) === bt.ma);
  }
  ghi(bt: BienThe, thang: number, con: string, ten: string, soThich = false, trongNganSach = true, deThu = false): void {
    const t = this.them(bt, thang);
    if (t && deThu) this.soMonThu.set(thang, bt.ma);
    if (t) this.mua.push({ con, mon: t.x.mon, bienThe: bt.ma, ten, thang, gia: t.gia, moiThang: t.moiThang, soThich, trongNganSach, uocTinh: t.x.uoc_tinh });
  }
}
const SO = new WeakMap<GiaDinh, SoChi>();
export const moSo = (g: GiaDinh): SoChi => { const s = new SoChi(g); SO.set(g, s); return s; };
export const soCua = (g: GiaDinh): SoChi => SO.get(g) ?? moSo(g);

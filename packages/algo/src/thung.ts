/** Thùng tải đầu óc (5.7, TS-17..20). Đơn vị: phút tập trung. */
import { kho } from './du-lieu.ts';
import type { HoSoCon, Khoi, MucThung } from './types.ts';

export const sucChua = (c: HoSoCon): number | null => (c.lop <= 0 ? null : c.lop <= 3 ? 60 : c.lop <= 5 ? 90 : c.lop <= 9 ? 120 : 180);
export const mucCua = (muc: number, sc: number): MucThung => (muc >= sc ? 'day' : muc >= sc * 0.75 ? 'gan_day' : muc >= sc * 0.5 ? 'day_dan' : 'thoang');

const HE_SO = { dau_oc: 1, nhe: 0.5, the_chat: 0 };
/** Nhìn màn hình là chính; đọc thẳng từ kho để khối bị kéo dài hay dời giờ vẫn tính đúng. */
const laManHinh = (k: Khoi) => !!k.bienThe && kho().bienThe.get(k.bienThe)?.dung_man_hinh === 'chinh';

export function sauKhoi(muc: number, k: Khoi): number {
  if (k.loai === 'khoa') return muc;
  const [ren, giai, nghi] = k.honHop;
  const p = k.den - k.tu;
  // Di chuyển (F2) và màn hình: chỉ phần nghỉ làm thùng vơi.
  const tru = (k.loai === 'di_chuyen' || laManHinh(k) ? nghi : giai + nghi) / 100 / 3;
  return Math.max(0, muc + p * (ren / 100) * HE_SO[k.loaiTai] - p * tru);
}

/** Mức trước khi bắt đầu phút `luc` và đỉnh cả ngày. Chỉ tính ngoài giờ trường; khoảng chưa có khối sẽ là chơi hoặc nghỉ. */
export function tinhThung(ds: Khoi[], khoiDiem: number, luc = 1441): { dinh: number; tai: number } {
  let muc = khoiDiem, dinh = khoiDiem, tai = khoiDiem;
  let den = 0;
  for (const k of ds) if (k.loai === 'truong' || (k.loai === 'ngu' && k.tu === 0)) den = Math.max(den, k.den);
  const moc = den;
  for (const k of ds) {
    if (k.loai === 'ngu' || k.loai === 'truong' || k.tu < moc) continue;
    if (k.tu > den) { muc = Math.max(0, muc - (k.tu - den) / 3); if (k.tu <= luc) tai = muc; }
    muc = sauKhoi(muc, k);
    den = k.den;
    if (k.den <= luc) tai = muc;
    dinh = Math.max(dinh, muc);
  }
  return { dinh: Math.round(dinh * 10) / 10, tai };
}

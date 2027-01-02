/** Mục Tiêu Phát Triển (4.7, UT-R01, UT-R03). */
import { capHoc, thangCua } from './chung.ts';
import { kho, type Dot } from './du-lieu.ts';
import type { GoiYMucTieu, HoSoCon, MucTieuCon } from './types.ts';

export interface MucTieuTrong { raNgoai: MucTieuCon; dots: (Dot | undefined)[]; yeuTo: Set<string>; thieuDot?: string }

/** Đợt dành đúng cho lớp của con. */
export function dotCuaLop(c: HoSoCon): Dot[] {
  const cap = capHoc(c);
  return kho().dot.filter((d) => {
    if (d.cap !== cap) return false;
    if (cap === 'THPT') return d.ma.startsWith(`THPT-${c.lop}.`);
    if (cap === 'THCS') return d.ma.includes('-L9-') === (c.lop === 9);
    if (d.ma === 'TH-L5H') return c.lop === 5;
    return true;
  });
}

const trongThang = (d: Dot, t: number) => !!d.thang && (d.thang[0] <= d.thang[1] ? t >= d.thang[0] && t <= d.thang[1] : t >= d.thang[0] || t <= d.thang[1]);

/** Đợt đúng tháng đứng trước, rồi đợt soạn đúng cho lớp của con, rồi kỹ năng ưu tiên cao. */
function xepDot(ds: Dot[], thang: number, lop: number): Dot[] {
  const sai = (d: Dot) => (d.lop.length && !d.lop.includes(lop) ? 1 : 0);
  const cao = (d: Dot) => (d.ut.some((u) => kho().ut.get(u)?.muc_theo_cap[d.cap] === 'B-cao') ? 0 : 1);
  const cho = (d: Dot) => (trongThang(d, thang) ? 0 : d.thang ? (d.thang[0] - thang + 12) % 12 : 0.5);
  return [...ds].sort((a, b) => cho(a) - cho(b) || sai(a) - sai(b) || cao(a) - cao(b) || a.ma.localeCompare(b.ma));
}

type ConChon = Pick<HoSoCon, 'lop' | 'tuoi' | 'thich' | 'lopNgoai'> & { mucTieu: Partial<HoSoCon['mucTieu']> };
/**
 * 2–3 mục tiêu kèm lý do để bố mẹ chọn (QD-86). Thứ tự: kỹ năng con còn yếu, lịch của cấp học, hoàn cảnh của con, điều con thích, kỹ năng ưu tiên còn lại.
 * Bố mẹ nói "Pal cứ chọn" thì lấy mục đầu tiên.
 */
export function goiYMucTieu(c: ConChon, ngayBatDau: string, tuONha = false): GoiYMucTieu[] {
  const k = kho(), cap = capHoc(c as HoSoCon), thang = thangCua(ngayBatDau), dat = new Set(c.mucTieu.utDaDat ?? []), hoc = new Set(c.mucTieu.dotDaHoc ?? []);
  const ra: GoiYMucTieu[] = [], buoi = c.lopNgoai.filter((l) => !l.chiHe).length;
  const them = (ut: string | undefined, vi: GoiYMucTieu['vi'], lyDo: string) => { if (ut && k.ut.get(ut)?.nhom === 'B' && !dat.has(ut) && !ra.some((x) => x.ut === ut)) ra.push({ ut, ten: k.ut.get(ut)!.ten, vi, lyDo }); };
  for (const u of c.mucTieu.utConYeu ?? []) them(u, 'con_yeu', 'Đây là kỹ năng con đang còn yếu.');
  const dots = xepDot(dotCuaLop(c as HoSoCon).filter((d) => d.nhom_b && !hoc.has(d.ma)), thang, c.lop);
  const utMoi = (d?: Dot) => d?.ut.find((u) => u.startsWith('UT-B') && !dat.has(u));
  const lich = dots.find((d) => utMoi(d) && (!d.thang || trongThang(d, thang))) ?? dots.find(utMoi);
  if (lich) them(utMoi(lich), 'lich', `Đúng lịch của cấp học, qua đợt "${lich.ten.split(' — ')[0]}".`);
  if (thang >= 9 && [1, 6, 10].includes(c.lop)) them('UT-B09', 'hoan_canh', 'Con vừa vào cấp học mới.');
  if (thang >= 3 && thang <= 8 && ([5, 9].includes(c.lop) || (c.lop === 0 && c.tuoi >= 5))) them('UT-B09', 'hoan_canh', 'Con sắp sang cấp học mới.');
  if (tuONha && c.lop > 0) them('UT-B04', 'hoan_canh', 'Con tự ở nhà sau giờ học nên cần tự giữ giờ.');
  if (buoi >= 4) them('UT-B05', 'hoan_canh', `Tuần con có ${buoi} buổi học thêm nên cần biết cách xả căng thẳng.`);
  for (const t of c.thich) {
    const ma = t.split(':')[0], tim = (yt?: Set<string>) => yt && [...k.ut.values()].filter((x) => x.nhom === 'B' && !dat.has(x.ma_UT) && !ra.some((y) => y.ut === x.ma_UT) && x.yeu_to.some((y) => yt.has(y))).sort((a, b) => Number(b.muc_theo_cap[cap] === 'B-cao') - Number(a.muc_theo_cap[cap] === 'B-cao'))[0];
    const chinh = tim(k.primary.get(ma)), u = chinh ?? tim(k.supporting.get(ma)), ten = k.theoHd.get(ma)?.[0].tenHd;
    if (u && ten) them(u.ma_UT, 'so_thich', `Con thích ${ten[0].toLowerCase()}${ten.slice(1)}, việc này ${chinh ? 'rèn đúng' : 'có rèn thêm'} kỹ năng đó nên con dễ bắt đầu.`);
  }
  for (const d of dots) { const u = utMoi(d); them(u, 'uu_tien', u && k.ut.get(u)!.muc_theo_cap[cap] === 'B-cao' ? 'Kỹ năng ưu tiên cao của cấp học mà con chưa học.' : 'Kỹ năng của cấp học mà con chưa học.'); }
  return ra.slice(0, 3);
}

export function mucTieu(c: HoSoCon, ngayBatDau: string): MucTieuTrong {
  const k = kho(), cap = capHoc(c), thang = thangCua(ngayBatDau);
  const hangNgay = [...k.ut.values()].filter((u) => u.nhom === 'A' && u.muc_theo_cap[cap] === 'bat_buoc')
    .map((u) => ({ ut: u.ma_UT, ten: u.ten })).filter((x, i, a) => a.findIndex((y) => y.ut === x.ut) === i);
  const dat = new Set(c.mucTieu.utDaDat), hoc = new Set(c.mucTieu.dotDaHoc);
  const ds = dotCuaLop(c).filter((d) => !hoc.has(d.ma));
  const bo = c.mucTieu.dot === 'bo';
  const chiDinh = c.mucTieu.dot && !bo ? k.dot.find((d) => d.ma === c.mucTieu.dot) : undefined;
  const chinh: MucTieuCon['chinh'] = [];
  const dots: (Dot | undefined)[] = [];
  const them = (ut: string, nguon: 'bo_me' | 'tu_lay', d: Dot | undefined, lyDo: string) => {
    chinh.push({ ut, ten: k.ut.get(ut)?.ten ?? d?.ten ?? ut, nguon, ...(d ? { dot: d.ma } : {}), lyDo });
    dots.push(d);
  };
  let cauPal: string | undefined, thieuDot: string | undefined;
  if (c.mucTieu.boMe?.length) {
    for (const ut of c.mucTieu.boMe.slice(0, 2)) {
      const d = bo ? undefined : chiDinh?.ut.includes(ut) ? chiDinh : xepDot(ds.filter((x) => x.ut.includes(ut) && !dots.includes(x)), thang, c.lop)[0];
      them(ut, 'bo_me', d, c.mucTieu.lyDoBoMe ?? 'Bố mẹ chọn mục tiêu này.');
    }
  } else if (!chiDinh && !bo && c.mucTieu.utConYeu?.some((u) => !dat.has(u))) {
    const ut = c.mucTieu.utConYeu.find((u) => !dat.has(u))!, d = xepDot(ds.filter((x) => x.ut.includes(ut)), thang, c.lop)[0];
    them(ut, 'tu_lay', d, 'Đây là kỹ năng con đang còn yếu.');
    cauPal = `Mình thấy con còn yếu "${k.ut.get(ut)?.ten ?? ut}" nên đề xuất rèn kỹ năng này trước. Bố mẹ muốn đổi không?`;
  } else if (chiDinh && !chiDinh.ut.some((u) => u.startsWith('UT-B'))) {
    // Đợt của giáo trình không thuộc nhóm B (thấu cảm, lãnh đạo…): lấy tên đợt làm tên mục tiêu.
    chinh.push({ ut: chiDinh.ut[0] ?? '', ten: chiDinh.ten.split(' — ')[0], nguon: 'tu_lay', dot: chiDinh.ma, lyDo: 'Đợt theo lịch của cấp học.' });
    dots.push(chiDinh);
    cauPal = `Mình đề xuất đợt "${chiDinh.ten.split(' — ')[0]}" theo lịch của cấp học. Bố mẹ muốn đổi không?`;
  } else if (!bo && !(c.lop <= 0 && c.tuoi < 3)) {
    const ungVien = xepDot(ds.filter((x) => x.nhom_b), thang, c.lop).filter((x) => x.ut.some((u) => u.startsWith('UT-B') && !dat.has(u)));
    // Chỉ tự lấy đợt đúng tháng (đợt không ghi tháng thì con chọn lúc nào cũng được).
    const d = chiDinh ?? ungVien.find((x) => !x.thang || trongThang(x, thang));
    const ke = d ?? ungVien[0];
    const ut = ke?.ut.find((u) => u.startsWith('UT-B') && !dat.has(u)) ?? d?.ut[0]
      ?? [...k.ut.values()].find((u) => u.nhom === 'B' && !dat.has(u.ma_UT))?.ma_UT;
    if (ut) {
      const ten = k.ut.get(ut)?.ten ?? ut;
      if (d) {
        them(ut, 'tu_lay', d, `Đợt "${d.ten}" đúng lịch giáo trình của cấp học, con chưa học.`);
        cauPal = `Bố mẹ chưa chọn mục tiêu, nên mình lấy đợt "${d.ten}" theo lịch của cấp học. Bố mẹ muốn đổi không?`;
      } else {
        them(ut, 'tu_lay', undefined, `Kỹ năng con chưa đạt; tháng ${thang} chưa có đợt giáo trình nên rèn qua hoạt động.`);
        cauPal = `Bố mẹ chưa chọn mục tiêu, nên mình lấy "${ten}" và rèn qua hoạt động vì tháng này chưa có đợt. Bố mẹ muốn đổi không?`;
        thieuDot = `${c.id}: giáo trình ${cap} lớp ${c.lop} chưa có đợt cho tháng ${thang}.`;
      }
    }
  }
  const yeuTo = new Set(chinh.flatMap((x) => k.ut.get(x.ut)?.yeu_to ?? []));
  const hoTro = [...new Set(c.dangChay.flatMap((h) => [...(k.supporting.get(h.bienThe.split(':')[0]) ?? [])]))].sort();
  return { raNgoai: { con: c.id, hangNgay, chinh, hoTro, kem: [...(c.mucTieu.kem ?? [])], ...(cauPal ? { cauPal } : {}) }, dots, yeuTo, thieuDot };
}

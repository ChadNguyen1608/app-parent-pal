/** Lộ trình dài nhiều năm (5.15, QD-65): khung theo năm học; chỉ hai tháng đầu có lịch chi tiết. */
import { readFileSync } from 'node:fs';
import { kho, type Dot } from './du-lieu.ts';

export interface YeuCauLoTrinh {
  /** `ngaySinh` YYYY-MM; `lop` là lớp đang học ở `tuNgay`. */
  con: { id: string; ngaySinh: string; lop: number };
  tuNgay: string;
  dich: { loai: 'du_hoc'; /** Trống → 18 tuổi, và hỏi lại bố mẹ. */ tuoi?: number; nuoc?: string; hinhThuc?: string } | { loai: 'chung'; denLop: number };
  tiengAnh?: string;
  /** Đợt bố mẹ thêm vào chỗ để trống. */
  them?: { ma: string; tu: string }[];
}
export interface DotLoTrinh { ma: string; ten: string; tu: string; den: string; lan: number; uuTien: boolean }
export interface MocLoTrinh { loai: string; tu: string; den: string; noiDung: string; nguon: string; canhBao?: string }
export interface NamLoTrinh { namHoc: string; lop: number; tuoi: number; chiTiet: 'lich' | 'dot' | 'khung'; dot: DotLoTrinh[]; deTrong: { tu: string; den: string; lyDo: string }[]; moc: MocLoTrinh[] }
export interface LoTrinh { nam: NamLoTrinh[]; ngayDi?: string; cauHoi: string[]; doPhu: { cap: string; ut: string; ten: string; dot: string[] }[]; sanSang: string[] }

const NGAY = 864e5;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const thuHai = (y: number, m: number, d: number) => { const t = Date.UTC(y, m - 1, d); return t + ((8 - new Date(t).getUTCDay()) % 7) * NGAY; };
const capCua = (lop: number) => (lop <= 5 ? 'TH' : lop <= 9 ? 'THCS' : 'THPT');
const TEN_CAP = { TH: 'tiểu học', THCS: 'THCS', THPT: 'THPT' } as const;
const thangTruoc = (d: string, n: number) => { const x = new Date(`${d}T00:00:00Z`); return iso(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() - n, 1)); };
const tuoiLuc = (sinh: string, ngay: string) => Number(ngay.slice(0, 4)) - Number(sinh.slice(0, 4)) - (Number(ngay.slice(5, 7)) < Number(sinh.slice(5, 7)) ? 1 : 0);

/** Khung giờ của năm học `y`: an toàn, bốn đợt trong năm, đợt hè. Đợt đầu năm sau cộng 2 tuần Tết. */
function khungNam(y: number): [string, number, number][] {
  const dau = thuHai(y, 9, 6), t = (w: number) => dau + w * 7 * NGAY, he = thuHai(y + 1, 6, 12);
  return [['0', t(0), t(2)], ['9', t(2), t(10)], ['11', t(10), t(18)], ['1', t(18), t(28)], ['3', t(29), t(37)], ['6', he, he + 56 * NGAY]];
}
const oCua = (d: Dot) => (d.ma.endsWith('-0') ? '0' : d.thang ? String(d.thang[0]) : '');

export function loTrinh(yc: YeuCauLoTrinh): LoTrinh {
  const du = yc.dich.loai === 'du_hoc' ? JSON.parse(readFileSync(new URL('../data/lo-trinh-du-hoc.v1.json', import.meta.url), 'utf8')) : undefined;
  const thang = Number(yc.tuNgay.slice(5, 7)), y0 = Number(yc.tuNgay.slice(0, 4)) - (thang >= 9 ? 0 : 1);
  const tuoiDi = yc.dich.loai === 'du_hoc' ? yc.dich.tuoi ?? 18 : 0;
  // Ngày nhập học: đầu tháng 9 đầu tiên khi con đã đủ tuổi.
  let ngayDi: string | undefined;
  if (yc.dich.loai === 'du_hoc') { let y = Number(yc.con.ngaySinh.slice(0, 4)) + tuoiDi; if (tuoiLuc(yc.con.ngaySinh, `${y}-09-01`) < tuoiDi) y++; ngayDi = `${y}-09-01`; }
  const lopCuoi = ngayDi ? yc.con.lop + Number(ngayDi.slice(0, 4)) - 1 - y0 : (yc.dich as { denLop: number }).denLop;
  const lan = new Map<string, number>(), nam: NamLoTrinh[] = [];
  for (let lop = yc.con.lop; lop <= lopCuoi; lop++) {
    const y = y0 + lop - yc.con.lop, khung = khungNam(y), cuoiCap = lop === 5 || lop === 9;
    const n: NamLoTrinh = { namHoc: `${y}–${y + 1}`, lop, tuoi: tuoiLuc(yc.con.ngaySinh, `${y}-09-01`), chiTiet: lop === yc.con.lop ? 'lich' : lop === yc.con.lop + 1 ? 'dot' : 'khung', dot: [], deTrong: [], moc: [] };
    const cua = kho().dot.filter((d) => d.cap === capCua(lop) && d.lop.includes(lop) && !/-N\d$/.test(d.ma));
    if (lop === 11) n.deTrong.push({ tu: iso(khung[1][1]), den: iso(khung[4][2] - NGAY), lyDo: 'Lớp 11: con tự chọn đợt và thời điểm trong 13 đợt của giáo trình' });
    for (const [o, tu, den] of khung) {
      if (den <= Date.parse(yc.tuNgay)) continue;
      let ds = cua.filter((d) => oCua(d) === o);
      if (o === '6' && lop === 5) ds = ds.filter((d) => d.ma === 'TH-L5H');
      // Hè ngay trước khi đi: học quản lý tiền và sống xa nhà thay đợt hè thường.
      if (o === '6' && ngayDi?.startsWith(String(y + 1))) ds = kho().dot.filter((d) => d.ma === 'THPT-12.S');
      if (o === '3' && cuoiCap) { n.deTrong.push({ tu: iso(tu), den: iso(den - NGAY), lyDo: lop === 9 ? 'Ôn thi vào lớp 10, chỉ giữ nếp cũ' : 'Kiểm tra cuối cấp, chừa chỗ bù' }); continue; }
      const d = ds[0];
      if (!d) continue;
      const bd = Math.max(tu, Date.parse(yc.tuNgay)), so = (lan.get(d.ma) ?? 0) + 1;
      lan.set(d.ma, so);
      n.dot.push({ ma: d.ma, ten: d.ten, tu: iso(bd), den: iso(Math.max(den, o === '1' && bd > tu ? bd + 56 * NGAY : 0) - NGAY), lan: so, uuTien: d.ut.some((u) => kho().ut.get(u)?.muc_theo_cap[d.cap] === 'B-cao') });
    }
    // Đợt đầu bắt đầu giữa chừng thì đẩy đợt kế lùi theo, không chồng nhau.
    n.dot.forEach((d, i) => { const truoc = n.dot[i - 1]; if (truoc && d.tu <= truoc.den) { const dai = Date.parse(d.den) - Date.parse(d.tu); d.tu = iso(Date.parse(truoc.den) + NGAY); d.den = iso(Date.parse(d.tu) + dai); } });
    for (const t of yc.them ?? []) { const tr = n.deTrong.findIndex((x) => x.tu <= t.tu && t.tu <= x.den), d = kho().dot.find((x) => x.ma === t.ma); if (tr >= 0 && d) { const x = n.deTrong.splice(tr, 1)[0]; n.dot.push({ ma: d.ma, ten: d.ten, tu: x.tu, den: x.den, lan: (lan.get(d.ma) ?? 0) + 1, uuTien: false }); } }
    nam.push(n);
  }
  if (du && ngayDi) {
    const namCua = (ngay: string) => nam.find((n) => ngay >= `${n.namHoc.slice(0, 4)}-09-01` && ngay < `${n.namHoc.slice(5)}-09-01`);
    for (const m of du.moc) {
      if (tuoiDi < (m.tuoi_tu ?? 0) || tuoiDi > (m.tuoi_den ?? 99)) continue;
      const n9 = m.lop ? nam.find((n) => n.lop === m.lop) : undefined;
      let tu: string | undefined = m.lop ? n9 && `${n9.namHoc.slice(5)}-08-01` : thangTruoc(ngayDi, m.thang_truoc), den: string | undefined = m.den ? thangTruoc(ngayDi, m.den) : tu;
      // Việc hồ sơ rơi vào mùa ôn thi cuối cấp thì dời lên ba tháng đầu năm đó và nói rõ.
      const thi = m.loai === 'ho_so' && !m.khong_doi && nam.filter((x) => x.lop === 9 || x.lop === 12).find((x) => tu! <= `${x.namHoc.slice(5)}-06-30` && den! >= `${x.namHoc.slice(5)}-04-01`);
      if (thi) { tu = `${thi.namHoc.slice(5)}-01-01`; den = `${thi.namHoc.slice(5)}-03-31`; }
      const n = tu && namCua(tu);
      if (!tu || !den || !n || tu < yc.tuNgay) continue;
      n.moc.push({ loai: m.loai, tu, den, noiDung: m.noi_dung, nguon: m.nguon, ...(thi ? { canhBao: `Dời sớm để tránh mùa ôn thi cuối lớp ${thi.lop}` } : {}) });
    }
    for (const n of nam) n.moc.sort((a, b) => a.tu.localeCompare(b.tu));
  }
  // Đi sớm nên cấp cuối học dở: kỹ năng ưu tiên cao chưa có đợt thì thay vào một đợt thường của năm cuối.
  const cuoi = nam.at(-1);
  if (ngayDi && cuoi) for (const u of kho().ut.values()) {
    const cap = capCua(cuoi.lop);
    if (u.nhom !== 'B' || u.muc_theo_cap[cap] !== 'B-cao' || nam.some((n) => capCua(n.lop) === cap && n.dot.some((d) => kho().dot.find((x) => x.ma === d.ma)!.ut.includes(u.ma_UT)))) continue;
    const moi = kho().dot.find((d) => d.cap === cap && d.ut.includes(u.ma_UT) && /phục hồi|căng thẳng/i.test(d.ten)) ?? kho().dot.find((d) => d.cap === cap && d.ut.includes(u.ma_UT));
    const i = cuoi.dot.findLastIndex((d) => !d.uuTien && !d.ma.endsWith('-0') && !d.ma.endsWith('.S'));
    if (moi && i >= 0) cuoi.dot[i] = { ...cuoi.dot[i], ma: moi.ma, ten: moi.ten, lan: 1, uuTien: true };
  }
  const doPhu = (['TH', 'THCS', 'THPT'] as const).flatMap((cap) => {
    const ds = nam.filter((n) => capCua(n.lop) === cap).flatMap((n) => n.dot);
    return !ds.length ? [] : [...kho().ut.values()].filter((u) => u.nhom === 'B' && u.muc_theo_cap[cap] === 'B-cao')
      .map((u) => ({ cap: TEN_CAP[cap], ut: u.ma_UT, ten: u.ten, dot: [...new Set(ds.filter((d) => kho().dot.find((x) => x.ma === d.ma)!.ut.includes(u.ma_UT)).map((d) => d.ma))] }));
  });
  const cauHoi = yc.dich.loai !== 'du_hoc' ? [] : [
    ...(yc.dich.tuoi ? [] : ['Nhà mình muốn con đi năm bao nhiêu tuổi? [18, vào đại học] [16, học cấp 3] [Chưa rõ]']),
    ...(yc.dich.nuoc ? [] : ['Nhà mình đang nghĩ tới nước nào? [Chưa rõ]']),
    ...(yc.dich.hinhThuc ? [] : ['Nhà mình tính đi theo cách nào? [Tự túc] [Học bổng] [Trao đổi một năm] [Chưa rõ]']),
    ...(yc.tiengAnh ? [] : ['Tiếng Anh của con đang ở mức nào? [Mới bắt đầu] [Nói được câu ngắn] [Có chứng chỉ] [Chưa rõ]']),
  ].slice(0, 3);
  return { nam, ngayDi, cauHoi, doPhu, sanSang: du?.san_sang.map((x: { noi_dung: string }) => x.noi_dung) ?? [] };
}

/** Dựng một "tuần mẫu" cho cả nhà (chưa lấp khoảng trống); các tuần cùng loại, cùng chặng dùng chung. */
import { chen, khoangHo, khoi, phutChoi, tron5, viPhamC3, NGAY, TEN_NGAY, type KhoiTrong } from './chung.ts';
import { chonMuc, mucHoatDong, thoiLuong, khoUngVien, vanDongNen, type MucTuan } from './chon-hoat-dong.ts';
import { datBaiTap, datMuc, tinhGioiHan, type Ngay } from './dat-khoi.ts';
import { kho, type Dot } from './du-lieu.ts';
import { dungKhung, type LoaiTuan } from './khung.ts';
import { cheDo, thuTuBienThe, tuXepDuoc } from './loc-cung.ts';
import { taoLuaChon } from './lua-chon.ts';
import type { MucTieuTrong } from './muc-tieu.ts';
import { sucChua, tinhThung } from './thung.ts';
import type { DeSau, HoSoCon, NgayTuan, TrangThai, YeuCau } from './types.ts';

/** `tuanGd` chỉ khác 0 khi có hoạt động đang chạy đổi giai đoạn. */
export interface KhoaTuan { loai: LoaiTuan; chang: number; hoiTham: boolean; viecNhe: boolean; tuanGd: number }
export const khoaMuc = (k: { dot?: { ma: string }; bienThe?: string }) => (k.dot ? `dot:${k.dot.ma}` : k.bienThe!);

export interface YeuCauBuoi { khoa: string; ten: string; nhip: number; nhipMin: number; uuTien: number; dot?: Dot }
export interface ConTuan {
  ngay: Ngay[];
  can: YeuCauBuoi[];
  truCotTrong: { truCot: string; lyDo: string }[];
  deSau: DeSau[];
  trangThai: TrangThai[];
}

const nghiDai = (l: LoaiTuan) => l === 'nghi_tet' || l === 'di_xa';

function khungCon(yc: YeuCau, c: HoSoCon, khoa: KhoaTuan): { ngay: Ngay[]; trangThai: TrangThai[] } {
  const sc = sucChua(c);
  const tt: TrangThai[] = [];
  let dayTruoc = false, ngaySau = false;
  const soDay: number[] = [];
  const ngay = NGAY.map((d): Ngay => {
    const khung = dungKhung(yc, c, d, khoa.loai);
    const n: Ngay = { ...khung, d, khoiDiem: 0, daCo: new Set(c.lopNgoai.filter((l) => l.ngay === d && l.bienThe).map((l) => l.bienThe!.split(':')[0])), soCauTruc: 0, loaiTuan: khoa.loai };
    if (sc) {
      let kd = n.diHoc && c.hocHaiBuoi ? 0.25 * sc : 0;
      const thieuNgu = ngaySau;
      if ((khoa.hoiTham && c.hoiTham?.[d] === 'rat_met') || thieuNgu) kd += 0.25 * sc;
      if (dayTruoc) kd = Math.max(kd, 0.5 * sc);
      n.khoiDiem = kd;
    }
    datBaiTap(c, n);
    const dinh = tinhThung(n.ds, n.khoiDiem).dinh;
    dayTruoc = !!sc && dinh >= sc;
    ngaySau = n.nguDem < (c.tuoi < 6 ? 600 : c.tuoi <= 12 ? 540 : 480);
    if (dayTruoc) soDay.push(d);
    tt.push(...n.trangThai);
    return n;
  });
  if (soDay.length > 2 || soDay.some((d) => soDay.includes(d + 1)))
    tt.push({ muc: 'cam', ma: 'qua_nhieu_ngay_day', con: c.id, noiDung: 'Lịch cố định làm con có nhiều ngày đầy tải (hơn 2 ngày hoặc liền nhau); Pal không thêm gì vào các ngày đó.', phuongAn: ['Dời một lớp sang ngày nhẹ hơn', 'Giảm một buổi trong tuần'] });
  return { ngay, trangThai: tt };
}

/** 10–15' riêng từng con với bố mẹ; một người lớn không chơi riêng hai con cùng lúc. */
function datChoiCung(yc: YeuCau, cons: HoSoCon[], tuan: Map<string, ConTuan>): void {
  for (const d of NGAY) {
    const ban: { tu: number; den: number }[] = [];
    const thuTu = cons.map((_, i) => cons[(i + d) % cons.length]);
    for (const c of thuTu) {
      const ct = tuan.get(c.id)!, n = ct.ngay[d];
      const khung = yc.giaDinh.choiCung ? yc.giaDinh.choiCung[d] : undefined;
      if (khung === null) continue;
      const tuToiThieu = khung?.tu ?? n.ds.find((k) => k.ten === 'Ăn tối')?.den ?? 1140;
      const denToiDa = khung?.den ?? n.diNgu;
      let xong = false;
      for (const dai of [15, 10]) {
        for (const g of khoangHo(n.ds)) {
          if (xong || g.o !== 'nha') continue;
          for (let t = tron5(Math.max(g.tu, tuToiThieu)); t + dai <= Math.min(g.den, denToiDa); t += 5) {
            if (cheDo(yc.giaDinh, d, t, t + dai) !== 'bo_me' || ban.some((b) => t < b.den && t + dai > b.tu)) continue;
            const k = khoi(t, t + dai, 'choi_cung', 'Chơi cùng bố mẹ, con chọn trò', { coNguoiLon: true, o: 'nha', lyDo: 'Thời gian riêng của con với bố mẹ mỗi ngày.' });
            const moi = [...n.ds];
            chen(moi, k);
            if (viPhamC3(moi).length > viPhamC3(n.ds).length) continue;
            n.ds = moi;
            ban.push(k);
            xong = true;
            break;
          }
        }
        if (xong) break;
      }
      if (!xong && cons.length > 1 && ban.length) ct.trangThai.push({ muc: 'cam', ma: 'luan_phien_choi_cung', con: c.id, ngay: d, noiDung: `${TEN_NGAY[d]}: không đủ giờ chơi riêng cho từng con, hôm nay luân phiên con khác.` });
    }
  }
}

type DaDat = { con: HoSoCon; d: NgayTuan; k: KhoiTrong }[];

const coViec = (n: Ngay) => n.ds.some((k) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot');
/** Chừa ít nhất `chua` ngày học trong tuần không có hoạt động nào của Pal. */
const duocMoThem = (ngay: Ngay[], n: Ngay, chua: number) => !n.diHoc || coViec(n) || ngay.filter((x) => x.diHoc && !coViec(x)).length > chua;
const laVanDong = (k: KhoiTrong) => k.loaiTai === 'the_chat' && (k.loai === 'lop_ngoai' || k.loai === 'hoat_dong' || k.loai === 'nep');
const soViec = (n: Ngay) => n.ds.filter((k) => k.loai === 'hoat_dong').length;

interface Boi { yc: YeuCau; c: HoSoCon; ngay: Ngay[]; gioiHan: number[]; daDat: DaDat; chua: number }

/** Xếp `nhip` buổi của một mục vào các ngày khác nhau, ưu tiên ngày còn thoáng và giãn đều. */
function xepBuoi(b: Boi, m: MucTuan): number {
  const { yc, c, ngay, gioiHan, daDat } = b;
  const dung = new Set<number>();
  let xong = 0;
  const conCho = (n: Ngay) => !dung.has(n.d) && (m.loai === 'nep' || duocMoThem(ngay, n, b.chua))
    && (m.loai !== 'hoat_dong' || n.soCauTruc < gioiHan[n.d] || !tinhGioiHan({ loai: 'hoat_dong', vaiTro: m.vaiTro, loaiTai: m.loaiTai, tu: 0, den: m.dai }));
  const ghi = (n: Ngay, k: KhoiTrong) => { dung.add(n.d); xong++; daDat.push({ con: c, d: n.d, k }); };
  if (m.bt && m.bt.lam_chung_anh_chi_em !== 'khong') {
    for (const x of daDat.filter((y) => y.con !== c && y.k.bienThe?.split(':')[0] === m.bt!.ma_hd)) {
      const n = ngay[x.d];
      if (xong >= m.nhip || !conCho(n) || Math.abs(x.con.tuoi - c.tuoi) > (m.bt.chenh_tuoi_toi_da ?? 99)) continue;
      const k = datMuc(yc.giaDinh, c, n, m, x.k);
      if (!k) continue;
      k.cungCon = [x.con.id];
      x.k.cungCon = [...new Set([...(x.k.cungCon ?? []), c.id])];
      ghi(n, k);
    }
  }
  while (xong < m.nhip) {
    const ke = ngay.filter(conCho)
      .map((n) => ({ n, diem: [soViec(n), dung.has(n.d - 1) || dung.has(n.d + 1) ? 1 : 0, -Math.floor(phutChoi(n.ds) / 120), tinhThung(n.ds, n.khoiDiem).dinh, n.d] }))
      .sort((a, z) => a.diem.reduce((r, x, i) => r || x - z.diem[i], 0));
    let duoc = false;
    for (const { n } of ke) {
      const k = datMuc(yc.giaDinh, c, n, m);
      if (k) { ghi(n, k); duoc = true; break; }
    }
    if (!duoc) break;
  }
  return xong;
}

/** Phút rèn luyện - phát triển theo Family bar: phần quy đổi và phần đã xếp (vận động nền nằm ngoài tỷ lệ). */
function renNgay(yc: YeuCau, n: Ngay): { muc: number; co: number } | null {
  const fb = yc.taiKhoan === 'subscribe' ? yc.giaDinh.familyBar : undefined;
  if (!fb) return null;
  const ngoai = new Set(['ngu', 'truong', 'an', 've_sinh', 'di_chuyen', 'khoa']);
  const nen = 1440 - n.ds.filter((k) => ngoai.has(k.loai)).reduce((s, k) => s + k.den - k.tu, 0);
  const co = n.ds.filter((k) => (k.loai === 'hoat_dong' && k.vaiTro !== 'nen') || (k.loai === 'lop_ngoai' && !(k.loaiTai === 'dau_oc' && k.honHop[0] >= 60))).reduce((s, k) => s + k.den - k.tu, 0);
  return { muc: Math.round((nen * fb.renLuyen) / 100), co };
}

/** Lấy thêm một hoạt động chưa có trong tuần cho ngày `n`. */
function themMot(b: Boi, n: Ngay, ds: MucTuan[], daDung: Set<string>, them: Partial<MucTuan> = {}): boolean {
  const ren = renNgay(b.yc, n);
  for (const m of ds) {
    if (daDung.has(m.bt!.ma_hd) || m.loai !== 'hoat_dong') continue;
    // Lấp thêm: cùng một hoạt động gốc không quá 2 buổi/tuần và không quá w_max của kho.
    if (b.ngay.filter((x) => x.daCo.has(m.bt!.ma_hd)).length >= Math.min(2, m.bt!.w_max ?? 2)) continue;
    if (n.soCauTruc >= b.gioiHan[n.d] || (ren && ren.co + m.daiToiThieu > ren.muc + 30)) continue;
    const k = datMuc(b.yc.giaDinh, b.c, n, { ...m, ...them });
    if (k) { daDung.add(m.bt!.ma_hd); b.daDat.push({ con: b.c, d: n.d, k }); return true; }
  }
  return false;
}

function gioiHanNgay(yc: YeuCau, c: HoSoCon, n: Ngay): number {
  const fb = yc.taiKhoan === 'subscribe' ? yc.giaDinh.familyBar : undefined;
  let gh = c.lop <= 5 || (fb && fb.renLuyen < 15) ? 1 : 2;
  if (!n.diHoc) gh += 1;
  else {
    const trong = khoangHo(n.ds).filter((g) => g.o === 'nha').reduce((s, g) => s + Math.max(0, Math.min(g.den, 1140) - Math.max(g.tu, 720)), 0);
    const sc = sucChua(c);
    if (trong >= 240 && (!sc || tinhThung(n.ds, n.khoiDiem).dinh < sc * 0.75)) gh += 1;
  }
  return gh;
}

export function dungTuan(yc: YeuCau, mucTieu: Map<string, MucTieuTrong>, khoa: KhoaTuan): Map<string, ConTuan> {
  const tuan = new Map<string, ConTuan>();
  for (const c of yc.cacCon) {
    const { ngay, trangThai } = khungCon(yc, c, khoa);
    tuan.set(c.id, { ngay, can: [], truCotTrong: [], deSau: [], trangThai });
  }
  if (yc.taiKhoan !== 'subscribe') { baoChoi(yc, tuan); return tuan; }
  const cons = [...yc.cacCon].sort((a, b) => a.tuoi - b.tuoi || a.id.localeCompare(b.id));
  datChoiCung(yc, cons, tuan);
  const daDat: DaDat = [];
  const k = kho();

  for (const c of cons) {
    const ct = tuan.get(c.id)!, ngay = ct.ngay, mt = mucTieu.get(c.id)!;
    const fb = yc.giaDinh.familyBar;
    const thuGian = !!fb && fb.thuGian >= 45;
    const boi: Boi = { yc, c, ngay, gioiHan: ngay.map((n) => gioiHanNgay(yc, c, n)), daDat, chua: thuGian ? 2 : 1 };
    const them = (m: MucTuan, nhip = m.nhip) => xepBuoi(boi, { ...m, nhip });
    /** Ghi một mục đã hứa vào kế hoạch; không xếp được thì vẫn tính là cần và nói rõ. */
    const hua = (m: MucTuan) => {
      const xong = them(m);
      if (m.loai !== 'nep') ct.can.push({ khoa: m.bt!.ma, ten: m.ten, nhip: m.nhip, nhipMin: m.nhipMin, uuTien: m.uuTien });
      if (!xong) ct.deSau.push({ con: c.id, bienThe: m.bt!.ma, ten: m.ten, mucUuTien: m.uuTien, lyDo: 'Tuần này không còn khung đủ dài, hợp giờ, chế độ trông và tải trong ngày.' });
      return xong;
    };

    if (!nghiDai(khoa.loai)) {
      // Mức 2: buổi của đợt, mỗi tuần theo giáo trình.
      mt.dots.forEach((dot, i) => {
        if (!dot) return;
        const m: MucTuan = {
          loai: 'buoi_dot', ten: `Buổi "${dot.ten}" (${dot.ma})`, dot: { ma: dot.ma, buoi: 1 },
          dai: tron5(dot.phut[1]), daiToiThieu: tron5(dot.phut[0]), honHop: [70, 20, 10], loaiTai: 'dau_oc', uuTien: 2, vaiTro: i === 0 ? 'muc_tieu_chinh' : 'ho_tro',
          nhip: dot.buoi_moi_tuan, nhipMin: 1, lyDo: `Buổi theo giáo trình của mục tiêu "${mt.raNgoai.chinh[i].ten}".`,
        };
        them(m);
        ct.can.push({ khoa: `dot:${dot.ma}`, ten: m.ten, nhip: m.nhip, nhipMin: 1, uuTien: 2, dot });
      });

      const chon = chonMuc(c, yc.giaDinh, mt, khoa.chang, khoa.tuanGd, ct.deSau);
      for (const m of chon.can.filter((x) => x.uuTien === 3)) hua(m);

      // Nền vận động: ít nhất 3 ngày/tuần, kể cả lớp ngoài có tải thể chất.
      if (!c.sucKhoe.some((x) => x.loai === 'han_che_van_dong' && x.nguon === 'bo_me_noi') && c.tuoi >= 2) {
        const nha = new Set(chon.can.map((m) => m.bt!.ma_hd));
        const ung = vanDongNen(c, yc.giaDinh, khoa.chang, nha);
        const coVanDong = () => ngay.filter((n) => n.ds.some(laVanDong)).length;
        const thieu = Math.max(0, 3 - coVanDong() - chon.can.filter((m) => m.uuTien === 4 && m.loaiTai === 'the_chat').length);
        const lan = new Map<string, number>();
        for (let i = 0; i < thieu; i++) {
          // Ngày chưa có vận động và không sát ngày đã có đi trước.
          const ke = ngay.filter((n) => !n.ds.some(laVanDong))
            .map((n) => ({ n, diem: [ngay[n.d - 1]?.ds.some(laVanDong) || ngay[n.d + 1]?.ds.some(laVanDong) ? 1 : 0, soViec(n), -Math.floor(phutChoi(n.ds) / 120), n.d] }))
            .sort((a, z) => a.diem.reduce((r, x, j) => r || x - z.diem[j], 0));
          const thu = [...ung].sort((a, z) => Math.floor((lan.get(a.bt!.ma_hd) ?? 0) / 2) - Math.floor((lan.get(z.bt!.ma_hd) ?? 0) / 2));
          let duoc: MucTuan | undefined;
          for (const { n } of ke) {
            duoc = thu.find((m) => {
              const cauTruc = tinhGioiHan({ loai: 'hoat_dong', vaiTro: 'nen', loaiTai: 'the_chat', tu: 0, den: m.dai });
              if (cauTruc && n.soCauTruc >= boi.gioiHan[n.d]) return false;
              if (!duocMoThem(ngay, n, boi.chua)) return false;
              const k = datMuc(yc.giaDinh, c, n, m);
              if (k) daDat.push({ con: c, d: n.d, k });
              return !!k;
            });
            if (duoc) break;
          }
          if (!duoc) break;
          lan.set(duoc.bt!.ma_hd, (lan.get(duoc.bt!.ma_hd) ?? 0) + 1);
        }
        for (const [hd, so] of lan) {
          const m = ung.find((x) => x.bt!.ma_hd === hd)!;
          for (const bt of new Set(daDat.filter((x) => x.con === c && x.k.vaiTro === 'nen' && x.k.bienThe?.startsWith(hd)).map((x) => x.k.bienThe!)))
            ct.can.push({ khoa: bt, ten: m.ten, nhip: daDat.filter((x) => x.con === c && x.k.bienThe === bt).length, nhipMin: 1, uuTien: 3 });
          void so;
        }
        const thieuCuoi = 3 - coVanDong();
        if (thieuCuoi > 0) ct.trangThai.push({ muc: 'cam', ma: 'thieu_van_dong', con: c.id, noiDung: `Tuần này mới có ${3 - thieuCuoi} ngày vận động, chưa đủ 3.`, phuongAn: ['Thêm một buổi vận động cuối tuần cùng con', 'Bớt một việc khác để có khung vận động'] });
      }

      // Hoạt động rèn mục tiêu.
      for (const ds of chon.hoTro) {
        let so = 0;
        for (const m of ds) { if (so >= (ds.length > 1 ? 2 : 1)) break; if (them(m)) { so++; if (m.loai !== 'nep') ct.can.push({ khoa: m.bt!.ma, ten: m.ten, nhip: m.nhip, nhipMin: m.nhipMin, uuTien: m.uuTien }); } }
        if (!so && ds[0]) hua(ds[0]);
      }
      for (const m of chon.can.filter((x) => x.uuTien === 4)) {
        const so = daDat.length;
        if (m.canBoMe) {
          const duoc = them(m);
          if (!duoc) { m.canBoMe = false; hua(m); } else ct.can.push({ khoa: m.bt!.ma, ten: m.ten, nhip: m.nhip, nhipMin: m.nhipMin, uuTien: 4 });
        } else hua(m);
        void so;
      }

      // Mức 5: khám phá. Hoạt động anh chị em đã có thì thử trước để làm chung.
      const coChung = (m: MucTuan) => (daDat.some((y) => y.k.bienThe?.split(':')[0] === m.bt!.ma_hd) ? 0 : 1);
      const khamPha = [...chon.khamPha].sort((a, b) => coChung(a) - coChung(b));
      const daDung = new Set(daDat.filter((x) => x.con === c && x.k.bienThe).map((x) => x.k.bienThe!.split(':')[0]));
      let daKhamPha = 0;
      for (const m of khamPha) {
        if (daKhamPha >= (thuGian ? 1 : chon.soKhamPha)) break;
        const ren = ngay.map((n) => renNgay(yc, n));
        if (daDung.has(m.bt!.ma_hd)) continue;
        if (ren[0]) {
          const n = ngay.find((x) => ren[x.d]!.co + m.daiToiThieu <= ren[x.d]!.muc + 30 && x.soCauTruc < boi.gioiHan[x.d] && duocMoThem(ngay, x, boi.chua) && datMuc(yc.giaDinh, c, x, m));
          if (n) { daKhamPha++; daDung.add(m.bt!.ma_hd); daDat.push({ con: c, d: n.d, k: n.ds.find((k) => k.bienThe === m.bt!.ma)! }); }
        } else if (them(m)) { daKhamPha++; daDung.add(m.bt!.ma_hd); }
      }
      if (daKhamPha < Math.min(1, chon.soKhamPha) && khamPha[0]) ct.deSau.push({ con: c.id, bienThe: khamPha[0].bt!.ma, ten: khamPha[0].ten, mucUuTien: 5, lyDo: 'Các ngày trong tuần đã đủ việc nên phần nếm thử thêm để sau.' });

      // Ngày còn rộng mà chưa có gì thì đề xuất một việc, vẫn chừa ngày trống hẳn.
      const duPhong = [...khamPha, ...chon.hoTro.flat().map((m) => ({ ...m, nhip: 1 }))].map((m) => ({ ...m, vaiTro: 'kham_pha' as const, uuTien: 5 as const, lyDo: m.vaiTro === 'kham_pha' ? m.lyDo : `Con còn nhiều giờ trống nên thử thêm. ${m.lyDo}` }));
      for (const n of ngay) {
        const sc = sucChua(c);
        const rong = khoangHo(n.ds).some((g) => g.o === 'nha' && g.den - g.tu >= 75 && g.den > 720);
        if (n.diHoc && !coViec(n) && rong && (!sc || tinhThung(n.ds, n.khoiDiem).dinh < sc * 0.5) && duocMoThem(ngay, n, boi.chua)) themMot(boi, n, duPhong, daDung);
        // Gia đình ưu tiên phát triển: thêm đến sát phần đã đặt và giới hạn.
        const ren = renNgay(yc, n);
        while (ren && fb!.renLuyen >= 30 && duocMoThem(ngay, n, boi.chua) && renNgay(yc, n)!.co < ren.muc - 30 && themMot(boi, n, duPhong, daDung));
      }

      // Hè: mỗi ngày ở nhà có một việc buổi sáng và một việc buổi chiều.
      if (khoa.loai === 'he') {
        const tuan_ = [...duPhong, ...vanDongNen(c, yc.giaDinh, khoa.chang, new Set())];
        for (const n of ngay) {
          for (const [ten, khung] of [['sáng', [480, 660]], ['chiều', [840, 1080]]] as const) {
            if (n.ds.some((k) => k.loai === 'hoat_dong' && k.tu >= khung[0] && k.tu <= khung[1])) continue;
            const m = tuan_.map((x) => ({ ...x, lyDo: `Nhịp ${ten} ngày hè. ${x.lyDo}`, trongKhung: khung as [number, number] }));
            themMot(boi, n, m, new Set(n.daCo));
          }
        }
      }
    }

    // Nếp hằng ngày (mục tiêu nhóm A).
    for (const n of ngay) {
      const thu = n.d % 2 ? ['HD05-15', 'HD05-01'] : ['HD05-01', 'HD05-15'];
      for (const ma of thu) {
        const u = thuTuBienThe(c, yc.giaDinh, ma).find((x) => tuXepDuoc(yc.giaDinh, x.bt));
        if (!u) continue;
        const m = mucHoatDong(c, u.bt, 'nen', 3, 'Nếp tự lo cho bản thân mỗi ngày.');
        const kk = datMuc(yc.giaDinh, c, n, { ...m, dai: m.daiToiThieu });
        if (kk) { daDat.push({ con: c, d: n.d, k: kk }); break; }
      }
    }

    // Mỗi trụ cột một việc nhẹ (kế hoạch từ 12 tuần).
    if (khoa.viecNhe && !nghiDai(khoa.loai)) {
      const phu = new Set<string>();
      const ghiPhu = (ma: string) => { for (const y of k.primary.get(ma) ?? []) phu.add(k.truCotCuaYeuTo.get(y)!); };
      for (const n of ngay) for (const x of n.ds) if (x.bienThe) ghiPhu(x.bienThe.split(':')[0]);
      for (const truCot of k.truCot) {
        if (phu.has(truCot)) continue;
        const ung = k.dsBienThe.filter((b) => [...(k.primary.get(b.ma_hd) ?? [])].some((y) => k.truCotCuaYeuTo.get(y) === truCot)
          && thuTuBienThe(c, yc.giaDinh, b.ma_hd).some((u) => u.bt.ma === b.ma) && tuXepDuoc(yc.giaDinh, b) && thoiLuong(c, b).toiThieu <= 15 && !/bảo tàng|siêu thị|đi chợ/i.test(b.ten))
          .sort((a, b) => Number(!!b.la_nep) - Number(!!a.la_nep) || a.ma.localeCompare(b.ma));
        let duoc = false;
        for (const bt of ung) {
          const m = mucHoatDong(c, bt, 'viec_nhe', 5, 'Một việc nhẹ để trụ cột này không bị bỏ trống.');
          const nhe: MucTuan = { ...m, loai: 'nep', dai: m.daiToiThieu };
          if (them({ ...nhe, trongKhung: [1020, 1440] }, 1) || them(nhe, 1)) { duoc = true; ghiPhu(bt.ma_hd); break; }
        }
        if (!duoc) ct.truCotTrong.push({ truCot, lyDo: ung.length ? 'Có việc nhẹ hợp tuổi nhưng tuần này không còn khung phù hợp.' : 'Kho chưa có việc nhẹ tối đa 15 phút hợp tuổi và điều kiện của nhà.' });
      }
    }

    const lech = ngay.filter((n) => { const r = renNgay(yc, n); return !nghiDai(khoa.loai) && r && Math.abs(r.co - r.muc) > 30; });
    if (lech.length) {
      const hon = lech.filter((n) => renNgay(yc, n)!.co > renNgay(yc, n)!.muc).map((n) => TEN_NGAY[n.d]);
      const kem = lech.filter((n) => renNgay(yc, n)!.co < renNgay(yc, n)!.muc).map((n) => TEN_NGAY[n.d]);
      ct.trangThai.push({ muc: 'cam', ma: 'lech_family_bar', con: c.id, noiDung: `Phần rèn luyện - phát triển lệch quá 30 phút so với tỷ lệ đã đặt${hon.length ? `; nhiều hơn: ${hon.join(', ')}` : ''}${kem.length ? `; ít hơn: ${kem.join(', ')}` : ''}.`, phuongAn: ['Chỉnh lại tỷ lệ cho sát lịch thật', 'Đổi số lớp hoặc hoạt động'] });
    }

    const pool = khoUngVien(c, yc.giaDinh);
    for (const n of ngay) for (const x of n.ds) if (x.loai === 'hoat_dong') x.luaChon = taoLuaChon(yc.giaDinh, c, mt, pool, n, x);
  }
  baoChoi(yc, tuan);
  return tuan;
}

/** Tính sau khi đã xếp xong, để khớp với lịch cuối. */
function baoChoi(yc: YeuCau, tuan: Map<string, ConTuan>): void {
  for (const c of yc.cacCon) {
    for (const n of tuan.get(c.id)!.ngay) {
      const san = n.diHoc ? 30 : 120;
      if (phutChoi(n.ds) < san) tuan.get(c.id)!.trangThai.push({ muc: 'cam', ma: 'thieu_choi_tu_do', con: c.id, ngay: n.d, noiDung: `${TEN_NGAY[n.d]}: lịch cố định không còn đủ ${san} phút chơi tự do.`, phuongAn: ['Bớt một lớp hoặc đổi giờ lớp'] });
    }
  }
}

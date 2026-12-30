/**
 * Đề xuất chờ bố mẹ duyệt, app không tự đổi lịch (QD-25):
 * - ngày đi học quá ít giờ chơi thì cảnh báo và gửi 1–2 phương án xếp lại (QD-75);
 * - giờ học tối sau buổi học thêm dài làm con ngủ muộn thì đề xuất bỏ giờ học tối hôm đó; lịch bố mẹ khai không tự đổi (QD-79);
 * - hè ở nhà mà thiếu rèn luyện thì gợi ý một lớp hè buổi sáng (QD-76).
 */
import { diDenLop, diVeLop, khoangHo, NGAY, TEN_NGAY } from './chung.ts';
import type { Ngay } from './dat-khoi.ts';
import { mucBar, phutBar, renLuyenCao, tyLe } from './family-bar.ts';
import { kho, type BienThe } from './du-lieu.ts';
import { bacHoSo, cheDo, lyDoLoai, ngoaiTroi, phuHop, tranhManHinh, VUOT_CHI } from './loc-cung.ts';
import { tenHienThi } from './ten.ts';
import { capTuongDong } from './tuong-dong.ts';
import type { DeXuatLich, GiaDinh, GoiYLop, HoSoCon, KetQua, NgayKetQua, NgayTuan, YeuCau } from './types.ts';

const MUC_CHOI = 60;
/** Bố mẹ đã tự đặt rèn luyện ngày đi học cao thì app không khuyên ngược lại, chỉ lên tiếng khi chạm sàn 30 phút (QD-66, A2). */
const mucChoi = (yc: YeuCau, c: HoSoCon) => (renLuyenCao(yc, c, 'ngayHoc') ? 30 : MUC_CHOI);
const gio = (p: number) => `${Math.floor(p / 60)}:${String(p % 60).padStart(2, '0')}`;
const phutChoi = (n: NgayKetQua) => n.khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0);
const tuanThuong = (kq: KetQua, id: string) => kq.phuongAn[0]?.tuan.find((t) => t.loai === 'thuong')?.con[id];

/** Chỗ cuối tuần còn trống cho một buổi lớp dời sang, tính cả đường đi và lớp khác. */
function choCuoiTuan(c: HoSoCon, l: HoSoCon['lopNgoai'][number]): { ngay: NgayTuan; tu: number } | null {
  const dai = l.ketThuc - l.batDau, di = diDenLop(l), ve = diVeLop(l);
  for (const tu of [510, 540, 600, 840, 900]) for (const ngay of [5, 6] as NgayTuan[]) {
    if (tu < 720 && tu + dai + ve > 690) continue;
    if (c.lopNgoai.every((x) => x.ngay !== ngay || x.ketThuc + diVeLop(x) + 15 <= tu - di || x.batDau - diDenLop(x) - 15 >= tu + dai + ve)) return { ngay, tu };
  }
  return null;
}

const laHd = (k: NgayKetQua['khoi'][number]) => k.loai === 'hoat_dong';
const ngayVanDong = (tuan: NgayKetQua[]) => tuan.filter((n) => n.khoi.some((k) => k.loaiTai === 'the_chat' && k.den - k.tu >= 20 && (laHd(k) || k.loai === 'lop_ngoai'))).length;

/**
 * Trung bình tự chơi ngày đi học dưới 1 giờ: gửi tối đa hai phương án, (1) dời một buổi lớp sang cuối tuần rồi bớt việc,
 * (2) chỉ bớt việc. Mỗi phương án được xếp lại cả tuần để biết con còn bao nhiêu giờ chơi; vẫn giữ 3 ngày vận động mỗi tuần.
 */
export function deXuatChoi(yc: YeuCau, c: HoSoCon, goc: KetQua, xep: (yc: YeuCau) => KetQua): DeXuatLich | null {
  const tuan = tuanThuong(goc, c.id);
  if (c.lop < 1 || !tuan) return null;
  const hoc = NGAY.filter((d) => c.truong[d]), choi = (t: NgayKetQua[]) => hoc.map((d) => phutChoi(t[d]));
  const tb = (ds: number[]) => Math.round(ds.reduce((s, x) => s + x, 0) / ds.length);
  const truoc = choi(tuan), mucCan = mucChoi(yc, c);
  if (!hoc.length || tb(truoc) >= mucCan) return null;
  const thu = (moi: HoSoCon) => tuanThuong(xep({ ...yc, giaDinh: { ...yc.giaDinh }, cacCon: yc.cacCon.map((x) => (x.id === c.id ? moi : { ...x })) }), c.id) ?? tuan;
  const vdCan = Math.min(3, ngayVanDong(tuan));
  /** Bớt việc ở các ngày còn dưới 1 giờ; ngày nào cần cho đủ vận động thì giữ lại. */
  const bot = (goc2: HoSoCon, t0: NgayKetQua[]) => {
    let ds: NgayTuan[] = [], t = t0;
    for (let vong = 0; vong < 2; vong++) {
      let them = hoc.filter((d) => !ds.includes(d) && phutChoi(t[d]) < mucCan && t[d].khoi.some(laHd)).sort((a, b) => phutChoi(t[a]) - phutChoi(t[b]));
      // Thiếu ngày vận động thì trả lại dần ngày còn nhiều giờ chơi nhất.
      for (; them.length; them = them.slice(0, -1)) {
        const x = thu({ ...goc2, botViec: [...ds, ...them] });
        if (ngayVanDong(x) < vdCan || tb(choi(x)) <= tb(choi(t))) continue;
        ds = [...ds, ...them]; t = x;
        break;
      }
      if (!them.length) break;
    }
    return { ds: ds.sort((a, b) => a - b), t };
  };
  const buocBot = (ds: NgayTuan[]) => (ds.length ? [`Không xếp hoạt động ${ds.map((d) => TEN_NGAY[d]).join(', ')}, để con tự chơi; bài tập và nếp hằng ngày vẫn giữ`] : []);
  const phuongAn: DeXuatLich['phuongAn'] = [];
  const it = [...hoc].sort((a, b) => truoc[hoc.indexOf(a)] - truoc[hoc.indexOf(b)] || a - b);
  const lop = it.flatMap((d) => c.lopNgoai.filter((l) => l.ngay === d && !l.chiHe))[0], cho = lop && choCuoiTuan(c, lop);
  if (lop && cho) {
    const doiLop = { lopId: lop.id, ngay: cho.ngay, batDau: cho.tu, ketThuc: cho.tu + lop.ketThuc - lop.batDau };
    const moi: HoSoCon = { ...c, lopNgoai: c.lopNgoai.map((l) => (l.id === lop.id ? { ...l, ngay: doiLop.ngay, batDau: doiLop.batDau, ketThuc: doiLop.ketThuc } : l)) };
    const x = bot(moi, thu(moi));
    phuongAn.push({ ma: 'doi_lop', ten: `Dời một buổi ${lop.ten} sang cuối tuần`, choi: choi(x.t), doiLop, ...(x.ds.length ? { botViec: x.ds } : {}),
      buoc: [`${lop.ten} ${TEN_NGAY[lop.ngay]} ${gio(lop.batDau)}–${gio(lop.ketThuc)} chuyển sang ${TEN_NGAY[doiLop.ngay]} ${gio(doiLop.batDau)}–${gio(doiLop.ketThuc)}; bố mẹ hỏi trung tâm có ca này không`, ...buocBot(x.ds)] });
  }
  const y = bot({ ...c }, tuan);
  if (y.ds.length) phuongAn.push({ ma: 'bot_viec', ten: 'Bớt hoạt động ngày đi học, giữ giờ lớp', choi: choi(y.t), botViec: y.ds, buoc: buocBot(y.ds) });
  const duoc = phuongAn.filter((p) => tb(p.choi) >= tb(truoc) + 5).sort((a, b) => tb(b.choi) - tb(a.choi));
  return { con: c.id, loai: 'it_choi', canDuyet: true, ngay: hoc, choi: truoc, phuongAn: duoc,
    lyDo: `Ngày đi học con chỉ còn trung bình ${tb(truoc)} phút tự chơi, dưới mức ${mucCan === 60 ? '1 giờ' : `${mucCan} phút`}.${duoc.length ? '' : ' Giờ trường, lớp và bài tập đã kín, nên chỉ bố mẹ bớt được bài tập hoặc lớp.'}` };
}

const gioNgu = (n: NgayKetQua) => n.khoi.findLast((k) => k.loai === 'ngu' && k.tu > 720)?.tu ?? 1440;

/** Ngày đã học thêm từ 2 giờ mà giờ học tối đẩy giờ ngủ muộn từ 10 phút: đề xuất bỏ giờ học tối hôm đó, chờ duyệt. */
export function deXuatNgu(yc: YeuCau, c: HoSoCon, goc: KetQua, xep: (yc: YeuCau) => KetQua): DeXuatLich | null {
  const tuan = tuanThuong(goc, c.id);
  if (c.lop < 1 || !tuan || !c.baiTap.ngayHoc) return null;
  const hoc = NGAY.filter((d) => c.truong[d]);
  const phutLop = (d: NgayTuan) => c.lopNgoai.filter((l) => l.ngay === d && l.loai === 'hoc_them' && !l.chiHe).reduce((s, l) => s + l.ketThuc - l.batDau, 0);
  const nang = hoc.filter((d) => phutLop(d) >= 120 && tuan[d].khoi.some((k) => k.loai === 'bai_tap'));
  if (!nang.length) return null;
  const thu = (ds: NgayTuan[]) => tuanThuong(xep({ ...yc, giaDinh: { ...yc.giaDinh }, cacCon: yc.cacCon.map((x) => (x.id === c.id ? { ...c, boHocToi: ds } : { ...x })) }), c.id);
  const boThu = thu(nang), ds = nang.filter((d) => boThu && gioNgu(tuan[d]) - gioNgu(boThu[d]) >= 10), sau = ds.length === nang.length ? boThu : ds.length ? thu(ds) : undefined;
  if (!ds.length || !sau) return null;
  const ten = ds.map((d) => TEN_NGAY[d]).join(', '), ngu = hoc.map((d) => gioNgu(tuan[d])), nguSau = hoc.map((d) => gioNgu(sau[d]));
  return { con: c.id, loai: 'ngu_muon', canDuyet: true, ngay: hoc, choi: hoc.map((d) => phutChoi(tuan[d])), ngu,
    lyDo: `${ten}: con đã học thêm từ 2 giờ rồi còn giờ học buổi tối, nên ngủ muộn hơn.`,
    phuongAn: [{ ma: 'bo_hoc_toi', ten: 'Không xếp giờ học buổi tối ở ngày đã học thêm', choi: hoc.map((d) => phutChoi(sau[d])), ngu: nguSau, boHocToi: ds,
      buoc: [...ds.map((d) => `${TEN_NGAY[d]}: ngủ ${gio(nguSau[hoc.indexOf(d)])} thay vì ${gio(ngu[hoc.indexOf(d)])}`), 'Bài cô giao phải nộp hôm sau thì làm trước khi đi học thêm; bài khác chuyển sang tối hôm trước hoặc cuối tuần'] }] };
}

/** Lớp có người dạy, hợp tuổi, mỗi nhóm hoạt động một lớp; gần sở thích đứng trước. */
function lopHop(c: HoSoCon, g: GiaDinh): BienThe[] {
  const ganThich = (b: BienThe) => Math.min(9, ...c.thich.filter((t) => kho().bienThe.has(t)).map((t) => capTuongDong(t, b.ma)));
  const ds = kho().dsBienThe.filter((b) => (b.khoi_lich === 'hoc_them' || b.supervision === 'huan_luyen_vien') && !b.ma.startsWith('HD01-06') && phuHop(c, b) < 2 && !tranhManHinh(c, b) && [null, VUOT_CHI].includes(lyDoLoai(c, g, b))
    // Ba buổi mỗi tuần thì chỉ lấy lớp kho ghi được từ 2 buổi; tránh nắng thì lớp trong nhà đứng trước.
    && (b.w_max ?? 1) >= 2).sort((a, b) => Number(ngoaiTroi(a)) - Number(ngoaiTroi(b)) || (c.nguoiCungChoi === 'ban' ? bacHoSo(c, a) - bacHoSo(c, b) : 0) || ganThich(a) - ganThich(b) || a.ma.localeCompare(b.ma));
  return ds.slice(0, 3);
}

/** Hè ở nhà, ngày thường thiếu rèn luyện trung bình trên 30 phút so với tỷ lệ và buổi sáng chưa có lớp nào. */
export function goiYLopHe(yc: YeuCau, c: HoSoCon, ngay: Ngay[]): GoiYLop | null {
  const tl = tyLe(yc, c, 'he'), thuong = ngay.slice(0, 5);
  if (!tl || c.lop < 1 || c.lopNgoai.some((l) => l.ngay < 5 && l.batDau < 690)) return null;
  const thieu = thuong.reduce((s, n) => s + mucBar(n.ds, tl, false).renLuyen - phutBar(n.ds).ren_luyen, 0) / 5;
  const lop = lopHop(c, yc.giaDinh);
  if (thieu <= 30 || !lop.length) return null;
  const co = new Set(['ngu', 've_sinh', 'an', 'di_chuyen', 'lop_ngoai', 'khoa']);
  const khungTrong = thuong.flatMap((n) => {
    const g = khoangHo(n.ds.filter((k) => co.has(k.loai))).find((x) => x.o === 'nha' && Math.min(x.den, 690) - Math.max(x.tu, 480) >= 120);
    const tu = g ? Math.max(g.tu, 480) : 0, den = g ? Math.min(g.den, 690) : 0;
    return g && (c.lop >= 8 || cheDo(yc.giaDinh, n.d, tu, den) !== 'tu_o_nha') ? [{ ngay: n.d, tu, den }] : [];
  });
  return khungTrong.length < 2 ? null : { con: c.id, loai: 'he', ten: 'Lớp hè buổi sáng, 2–3 buổi mỗi tuần', bienThe: lop[0].ma, chon: lop.map((b) => (/^(Tập ở câu lạc bộ|Bơi)/.test(b.ten) ? b.tenHd : tenHienThi(b)).replace(/ \(.*\)$/, '')), khungTrong,
    lyDo: `Ngày hè con còn thiếu khoảng ${Math.round(thieu / 5) * 5} phút rèn luyện so với tỷ lệ; ở nhà với người trông thì ít việc làm được.` };
}

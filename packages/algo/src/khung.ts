/** Khung cố định một ngày (mức 1): ngủ, trường, lớp ngoài, di chuyển, khoảng khóa, phục hồi, bữa ăn, vệ sinh. */
import { capHoc, chen, khoangHo, khoi, nguKhuyenNghi, nguongNgu, tron5, viPhamC3, TEN_NGAY, type KhoiTrong } from './chung.ts';
import { kho } from './du-lieu.ts';
import { cheDo } from './loc-cung.ts';
import type { HoSoCon, LopNgoai, NgayTuan, SuKienTuan, TrangThai, YeuCau } from './types.ts';

export type LoaiTuan = 'thuong' | SuKienTuan;
export interface Khung {
  ds: KhoiTrong[];
  trangThai: TrangThai[];
  biKhoa: { tu: number; den: number; lyDo: string }[];
  thucDay: number;
  diNgu: number;
  diHoc: boolean;
  nguDem: number;
  baiTap: number;
  /** Hôm sau có đi học (để xem trước bài). */
  maiDiHoc: boolean;
}

const truongCua = (c: HoSoCon, d: number, loai: LoaiTuan) => (loai === 'nghi_tet' || loai === 'di_xa' || loai === 'he' ? null : c.truong[d] ?? null);
const lopCua = (c: HoSoCon, d: number, loai: LoaiTuan) => (loai === 'nghi_tet' || loai === 'di_xa' ? [] : c.lopNgoai.filter((l) => l.ngay === d && (!l.chiHe || loai === 'he')));
/** Lịch bố mẹ khai là cố định: có trường hoặc lớp buổi sáng thì dậy đủ sớm để ăn sáng và tới nơi, kể cả ngày nghỉ (QD-84). */
function thucDay(c: HoSoCon, d: number, loai: LoaiTuan): number {
  const t = truongCua(c, d, loai);
  const som = Math.min(...lopCua(c, d, loai).filter((l) => l.ketThuc > l.batDau).map((l) => l.batDau - (l.diaDiem === 'nha' ? 0 : l.diDen ?? 30) - 45));
  return Math.min(t ? Math.min(c.thucDay.ngayHoc, t.vao - (c.diTruong ?? 30) - 30) : c.thucDay.ngayNghi, som);
}
/** Standard bar ngủ: mức tối thiểu + 30' ngày đi học, + 60' ngày nghỉ. */
const nguChuan = (c: HoSoCon, hocMai: boolean) => nguKhuyenNghi(c) + (hocMai ? 30 : 60);

interface SuKien { tu: number; den: number; lop?: LopNgoai }

/** `lui` = lùi giờ đi ngủ tối (phút) cho riêng ngày này (D4). */
export function dungKhung(yc: YeuCau, c: HoSoCon, d: NgayTuan, loai: LoaiTuan, lui = 0): Khung {
  const ds: KhoiTrong[] = [], tt: TrangThai[] = [], biKhoa: Khung['biKhoa'] = [];
  const bao = (muc: 'cam' | 'do', ma: string, noiDung: string, phuongAn?: string[]) =>
    tt.push({ muc, ma, con: c.id, ngay: d, noiDung: `${TEN_NGAY[d]}: ${noiDung}`, ...(phuongAn ? { phuongAn } : {}) });
  const nghiHoc = loai === 'nghi_tet' || loai === 'di_xa';
  const truong = truongCua(c, d, loai);
  const mai = ((d + 1) % 7) as NgayTuan;
  const dayLuc = Math.max(0, thucDay(c, d, loai)), dayMai = Math.max(0, thucDay(c, mai, loai));
  if (truong && c.diTruong !== null && dayLuc < c.thucDay.ngayHoc) bao('cam', 'day_som_hon', 'giờ dậy đã khai không kịp đến trường, cần dậy sớm hơn.');
  else if (!truong && dayLuc < c.thucDay.ngayNghi) bao('cam', 'day_som_hon', 'có lớp buổi sáng nên con dậy sớm hơn ngày nghỉ khác để kịp ăn sáng.');

  // Ngủ đêm
  const hocMai = !!truongCua(c, mai, loai);
  const datNgu = yc.taiKhoan === 'subscribe' ? c.ngu ?? yc.giaDinh.familyBar?.ngu : undefined;
  let ngu = datNgu ? (hocMai ? datNgu.ngayHoc : datNgu.ngayNghi) : nguChuan(c, hocMai);
  const san = nguongNgu(c);
  if (ngu < san) { bao('do', 'ngu_duoi_nguong', `giờ ngủ đặt dưới ngưỡng cứng, lịch giữ ${san / 60} giờ.`); ngu = san; }
  let diNgu = Math.min(1440, dayMai + 1440 - ngu);

  // Sự kiện ngoài nhà và lớp
  const lop = lopCua(c, d, loai).sort((a, b) => a.batDau - b.batDau || a.id.localeCompare(b.id));
  const sk: SuKien[] = truong ? [{ tu: truong.vao, den: truong.ra }] : [];
  for (const l of lop) {
    if (l.ketThuc <= l.batDau || sk.some((s) => l.batDau < s.den && s.tu < l.ketThuc) || l.batDau < dayLuc) {
      bao('do', 'chong_gio', `lớp "${l.ten}" chồng giờ với lịch khác nên chưa đưa vào lịch.`);
      continue;
    }
    sk.push({ tu: l.batDau, den: l.ketThuc, lop: l });
  }
  sk.sort((a, b) => a.tu - b.tu);
  const muon = Math.max(0, ...sk.map((s) => s.den + (s.lop && s.lop.diaDiem !== 'nha' ? s.lop.diVe ?? 30 : 0)));
  if (muon + 20 > diNgu) {
    const moi = Math.min(Math.max(diNgu, muon + 20), dayMai + 1440 - san, 1440);
    if (moi > diNgu) { diNgu = moi; bao('cam', 'ngu_muon', 'lớp kết thúc muộn nên giờ đi ngủ lùi lại.'); }
    const cuoi = Math.max(...sk.map((s) => s.den));
    if (cuoi > diNgu) { diNgu = Math.min(1440, cuoi); bao('do', 'ngu_duoi_nguong', 'lịch cố định kết thúc quá muộn, không giữ được giờ ngủ tối thiểu.'); }
  }
  diNgu = Math.min(1440, diNgu + lui);
  const nguThat = dayMai + 1440 - diNgu;
  const kn = nguKhuyenNghi(c);
  // Đã báo dưới ngưỡng cứng cho ngày này thì không nhắc thêm mức khuyến nghị.
  if (nguThat < kn && !tt.some((t) => t.ma === 'ngu_duoi_nguong')) bao(kn - nguThat > 30 ? 'do' : 'cam', 'ngu_duoi_khuyen_nghi', `con ngủ ${Math.floor(nguThat / 60)} giờ ${nguThat % 60} phút, dưới mức khuyến nghị theo tuổi.`);

  if (dayLuc > 0) chen(ds, khoi(0, dayLuc, 'ngu', 'Ngủ', { o: 'nha' }));
  if (diNgu < 1440) chen(ds, khoi(diNgu, 1440, 'ngu', 'Ngủ', { o: 'nha' }));

  /** Thêm phần còn trống đầu tiên của đoạn [tu, den]. */
  const them = (k: KhoiTrong): KhoiTrong | null => {
    for (const g of khoangHo(ds)) {
      const tu = Math.max(g.tu, k.tu), den = Math.min(g.den, k.den);
      if (den > tu) { const moi = { ...k, tu, den }; chen(ds, moi); return moi; }
    }
    return null;
  };

  // Trường và lớp
  for (const s of sk) {
    if (s.lop) {
      const l = s.lop;
      const bt = l.bienThe ? kho().bienThe.get(l.bienThe) : undefined;
      const honHop: [number, number, number] = bt && bt.hon_hop_ren_luyen !== null ? [bt.hon_hop_ren_luyen, bt.hon_hop_giai_tri ?? 0, bt.hon_hop_nghi ?? 0]
        : l.loai === 'hoc_them' ? [90, 10, 0] : [70, 30, 0];
      const loaiTai = (l.loai === 'hoc_them' ? 'dau_oc' : (bt?.loai_tai as any) ?? (l.loai === 'tap_luyen' ? 'the_chat' : 'nhe'));
      them(khoi(s.tu, s.den, 'lop_ngoai', l.ten, { diaDiem: l.diaDiem, honHop, loaiTai, uuTien: 1, ...(l.bienThe ? { bienThe: l.bienThe } : {}), o: l.diaDiem === 'nha' ? 'nha' : 'ngoai', lyDo: 'Lớp gia đình đã đăng ký.' }));
    } else if (s.tu <= 675 && s.den >= 750) {
      them(khoi(s.tu, 690, 'truong', 'Ở trường', { diaDiem: 'truong', o: 'ngoai', uuTien: 1 }));
      them(khoi(690, 720, 'an', 'Ăn trưa ở trường', { diaDiem: 'truong', o: 'ngoai', uuTien: 1 }));
      them(khoi(720, s.den, 'truong', 'Ở trường', { diaDiem: 'truong', o: 'ngoai', uuTien: 1 }));
    } else them(khoi(s.tu, s.den, 'truong', 'Ở trường', { diaDiem: 'truong', o: 'ngoai', uuTien: 1 }));
  }

  // Di chuyển; chưa biết thì ghi vùng khóa để mở rộng sau khi đặt bữa ăn
  const di = (tu: number, den: number, ten: string, o: 'nha' | 'ngoai') => { if (den > tu) them(khoi(tu, den, 'di_chuyen', ten, { diaDiem: 'tren_duong', o, uuTien: 1 })); };
  const khoaSau: { moc: number; lyDo: string }[] = [], khoaTruoc: { moc: number; lyDo: string }[] = [];
  const ngoai = sk.filter((s) => !s.lop || s.lop.diaDiem !== 'nha');
  const diDen = (s: SuKien) => (s.lop ? s.lop.diDen : c.diTruong);
  const diVe = (s: SuKien) => (s.lop ? s.lop.diVe : c.diTruong);
  const tenS = (s: SuKien) => (s.lop ? `lớp "${s.lop.ten}"` : 'trường');
  let veNha = true;
  let sauTruong: { ra: number; den?: number; cach: 'nha' | 'thang' | 'khoa' } | null = null;
  ngoai.forEach((s, i) => {
    if (veNha) {
      const t = diDen(s);
      if (t === null) khoaTruoc.push({ moc: s.tu, lyDo: `chưa biết thời gian đi đến ${tenS(s)}` });
      else di(s.tu - t, s.tu, `Đi đến ${tenS(s)}`, 'ngoai');
    }
    const sau = ngoai[i + 1];
    veNha = !sau || sau.tu - s.den >= Math.max((diVe(s) ?? 30) + (diDen(sau) ?? 30) + 30, diVe(s) === null || diDen(sau) === null ? 90 : 0);
    if (sau && !veNha) {
      const t = diDen(sau);
      if (t === null) { khoaSau.push({ moc: s.den, lyDo: `chưa biết thời gian đi đến ${tenS(sau)}` }); khoaTruoc.push({ moc: sau.tu, lyDo: `chưa biết thời gian đi đến ${tenS(sau)}` }); }
      else di(Math.max(s.den, sau.tu - t), sau.tu, `Đi đến ${tenS(sau)}`, 'ngoai');
      if (!s.lop) sauTruong = { ra: s.den, den: t === null ? undefined : sau.tu - t, cach: t === null ? 'khoa' : 'thang' };
    } else {
      const t = diVe(s);
      if (t === null) khoaSau.push({ moc: s.den, lyDo: `chưa biết thời gian từ ${tenS(s)} về nhà` });
      else di(s.den, s.den + t, 'Về nhà', 'nha');
      if (!s.lop) sauTruong = { ra: s.den, den: t === null ? undefined : s.den + t, cach: t === null ? 'khoa' : 'nha' };
    }
  });
  /** Từ trường đi thẳng tới lớp: giữa hai nơi con không ở nhà, bữa ăn nếu có là ăn ngoài. */
  const ngoaiNha = ngoai.flatMap((s, i) => { const sau = ngoai[i + 1]; return sau && ds.some((k) => k.loai === 'di_chuyen' && k.ten === 'Về nhà' && k.tu === s.den) ? [] : sau && !(sau.tu - s.den >= Math.max((diVe(s) ?? 30) + (diDen(sau) ?? 30) + 30, diVe(s) === null || diDen(sau) === null ? 90 : 0)) ? [{ tu: s.den, den: sau.tu, ro: diDen(sau) !== null }] : []; });
  const vungCam = (tu: number, den: number) => ngoaiNha.some((k) => !k.ro && tu < k.den && den > k.tu && (tu < k.tu + 25 || den > k.den - 25)) || (!ngoaiNha.some((k) => !k.ro && tu >= k.tu && den <= k.den) && (khoaSau.some((k) => tu < k.moc + 30 && den > k.moc) || khoaTruoc.some((k) => tu < k.moc && den > k.moc - 30)));

  // Phục hồi sau giờ học (C2)
  const phucHoi = (tu: number, den: number, diaDiem: KhoiTrong['diaDiem']) =>
    them(khoi(tu, den, 'phuc_hoi', 'Phục hồi sau giờ học: ăn nhẹ, nghỉ', { diaDiem, o: diaDiem === 'nha' ? 'nha' : 'ngoai', uuTien: 1, lyDo: 'Con cần nghỉ sau giờ học ở trường trước mọi việc học.' }));
  const thieuPhucHoi = () => bao('cam', 'thieu_phuc_hoi', 'sau giờ trường chưa đủ 15 phút phục hồi trước lớp kế tiếp.', ['Cho con ăn nhẹ, nghỉ trên đường', 'Đổi giờ lớp', 'Đổi người hoặc cách đưa đón']);
  const st = sauTruong as { ra: number; den?: number; cach: 'nha' | 'thang' | 'khoa' } | null;
  if (st?.cach === 'thang') {
    const p = phucHoi(st.ra, Math.min(st.ra + 30, st.den!), 'noi_khac');
    if (!p || p.den - p.tu < 15) thieuPhucHoi();
  } else if (st?.cach === 'nha') {
    const p = phucHoi(st.den!, st.den! + 25, 'nha');
    const lopKe = sk.find((s) => s.lop && s.tu >= st.ra);
    if ((!p || p.den - p.tu < 15) && lopKe) thieuPhucHoi();
  }

  // Vệ sinh sáng, bữa ăn
  const hanSang = truong ? Math.min(truong.vao - (c.diTruong ?? 30), dayLuc + 120) : dayLuc + 150;
  const dauVs = them(khoi(dayLuc, dayLuc + (hanSang - dayLuc >= 35 ? 15 : 10), 've_sinh', 'Dậy, vệ sinh cá nhân', { o: 'nha', uuTien: 1 }));
  /** Đặt bữa gần giờ mong muốn nhất trong cửa sổ. */
  const bua = (ten: string, mong: number, tu: number, den: number, dai: number): boolean => {
    let chon: number | null = null;
    for (const g of khoangHo(ds)) {
      for (let t = tron5(Math.max(g.tu, tu)); t + dai <= Math.min(g.den, den); t += 5) {
        if (!vungCam(t, t + dai) && (chon === null || Math.abs(t - mong) < Math.abs(chon - mong))) chon = t;
      }
    }
    if (chon === null) return false;
    const c0 = chon, ra = ngoaiNha.some((k) => c0 < k.den && c0 + dai > k.tu);
    chen(ds, khoi(chon, chon + dai, 'an', ten, ra ? { diaDiem: 'noi_khac', o: 'ngoai', uuTien: 1, lyDo: 'Con đi thẳng từ trường tới lớp nên ăn ngoài hoặc mang đồ theo.' } : { o: 'nha', uuTien: 1 }));
    return true;
  };
  const sauVs = dauVs?.den ?? dayLuc;
  const coBua = (ten: string, ds2: [number, number, number, number][]) => {
    if (!ds2.some(([m, a, b, l]) => bua(ten, m, a, b, l))) bao('cam', 'thieu_bua', `chưa có chỗ cho bữa ${ten.toLowerCase().replace('ăn ', '')}.`, ['Chuẩn bị sẵn đồ ăn mang theo', 'Đổi giờ lớp']);
  };
  coBua('Ăn sáng', [[sauVs, sauVs, hanSang, 25], [sauVs, sauVs, Math.min(truong ? truong.vao : 600, 600), 20]]);
  if (!ds.some((k) => k.loai === 'an' && k.ten.startsWith('Ăn trưa'))) coBua('Ăn trưa', [[690, 660, 810, 30], [690, 630, 900, 20]]);
  coBua('Ăn tối', [[1110, 1050, 1230, 30], [1110, 1020, diNgu - 20, 20], [1110, 960, diNgu, 20]]);

  // Chưa rõ đường về: phục hồi đặt sau bữa ăn ở nhà đầu tiên; lớp bắt đầu trước đó thì không khẳng định được con đã nghỉ.
  if (st?.cach === 'khoa') {
    const sauBua = ds.find((k) => k.loai === 'an' && k.o === 'nha' && k.tu >= st.ra);
    const p = sauBua && phucHoi(sauBua.den, sauBua.den + 20, 'nha');
    if (sk.some((s) => s.lop && s.tu >= st.ra && (!p || s.tu < p.den))) thieuPhucHoi();
  }

  // Vệ sinh tối: muộn nhất có thể trước giờ ngủ
  const g = khoangHo(ds).map((x) => { const k = khoaSau.find((y) => y.moc === x.tu); return k && x.den - x.tu >= 40 ? { ...x, tu: Math.min(x.den - 10, x.tu + 30) } : x; }).filter((x) => x.den <= diNgu && x.den - x.tu >= 10 && x.den > 1020).pop();
  if (g) chen(ds, khoi(Math.max(g.tu, g.den - 20), g.den, 've_sinh', 'Tắm, vệ sinh tối', { o: 'nha', uuTien: 1 }));

  // Mở rộng vùng khóa
  const khoa = (tu: number, den: number, lyDo: string) => {
    if (den <= tu) return;
    them(khoi(tu, den, 'khoa', 'Chưa rõ thời gian di chuyển', { diaDiem: 'tren_duong', lyDo: `Để trống vì ${lyDo}.` }));
    biKhoa.push({ tu, den, lyDo });
  };
  for (const k of khoaSau) {
    const g2 = khoangHo(ds).find((x) => x.tu === k.moc);
    if (g2) khoa(g2.tu, g2.den, k.lyDo);
  }
  for (const k of khoaTruoc) {
    const g2 = khoangHo(ds).find((x) => x.den === k.moc);
    if (g2) khoa(g2.tu, g2.den, k.lyDo);
  }
  if (biKhoa.length) bao('cam', 'khoa_di_chuyen', 'còn khoảng chưa xếp được vì chưa rõ thời gian di chuyển.', ['Bố mẹ cho biết thời gian đi mỗi chiều']);

  if (viPhamC3(ds).length) bao('cam', 'hoc_sat_nhau', 'hai lớp học cách nhau chưa đủ 15 phút nghỉ thật.', ['Đổi giờ một lớp']);
  for (const k of ds) {
    if (k.loai === 'lop_ngoai' && k.loaiTai === 'the_chat' && k.bienThe && kho().bienThe.get(k.bienThe)?.intensity === 'manh' && diNgu - k.den < 60)
      bao('cam', 'tap_muon', `"${k.ten}" kết thúc chưa đủ 1 giờ trước giờ ngủ.`);
  }

  // Không đủ giờ đi đến lớp: giữ lớp, báo đỏ.
  for (const s of sk) {
    if (!s.lop || s.lop.diaDiem === 'nha' || !s.lop.diDen) continue;
    const i = ds.findIndex((k) => k.loai === 'lop_ngoai' && k.tu === s.tu);
    const truocDo = ds[i - 1];
    if (i > 0 && !(truocDo.loai === 'di_chuyen' && truocDo.den - truocDo.tu >= s.lop.diDen))
      bao('do', 'khong_kip_gio', `không kịp giờ đến lớp "${s.lop.ten}" (cần ${s.lop.diDen} phút đi).`, ['Đổi giờ lớp', 'Xin cho con về sớm', 'Đổi người hoặc cách đưa đón']);
  }
  const trua = ds.find((k) => k.loai === 'an' && k.o === 'nha' && k.ten === 'Ăn trưa');
  if (trua && cheDo(yc.giaDinh, d, trua.tu, trua.den) === 'tu_o_nha')
    bao('cam', 'bua_trua_mot_minh', 'con ở nhà một mình buổi trưa, bố mẹ chọn trước phương án bữa trưa.', ['Đồ nấu sẵn chỉ việc ăn', 'Nhờ người thân', 'Con ăn ở trường']);

  const boHocToi = loai !== 'he' && !!truong && !!c.boHocToi?.includes(d as NgayTuan);
  const baiTap = loai === 'he' || nghiHoc || boHocToi || capHoc(c) === 'MN' && !c.baiTap.ngayHoc && !c.baiTap.cuoiTuan ? 0 : truong ? c.baiTap.ngayHoc : d >= 5 ? c.baiTap.cuoiTuan : 0;
  return { ds, trangThai: tt, biKhoa, thucDay: dayLuc, diNgu, diHoc: !!truong, nguDem: nguThat, baiTap, maiDiHoc: !boHocToi && loai !== 'he' && !nghiHoc && !!c.truong[(d + 1) % 7] };
}

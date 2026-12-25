/** Thay đổi đột xuất (7.2): đề xuất lịch mới cho ngày đó, chờ bố mẹ duyệt. Không sửa đầu vào. */
import { tenHienThi } from './ten.ts';
import { chen, khoangHo, khoi, tron5, viPhamC3, type KhoiTrong } from './chung.ts';
import { kho } from './du-lieu.ts';
import { cheDo, choDat, thuTuBienThe, tuXepDuoc, ghiAnhEm } from './loc-cung.ts';
import { MAN_HINH } from './thung.ts';
import { hoanThien } from './xep-lich.ts';
import type { DotXuat, Khoi, KetQuaDotXuat, NgayKetQua, TrangThai, YeuCau } from './types.ts';

const LAP = new Set<Khoi['loai']>(['nghi', 'choi_tu_do', 'goi_y_ngan']);

export function deXuatDotXuat(yc: YeuCau, ngayDaDuyet: NgayKetQua, su: DotXuat): KetQuaDotXuat {
  ghiAnhEm(yc.cacCon, yc.ngayBatDau);
  const c = yc.cacCon.find((x) => x.id === su.con);
  if (!c) throw new Error(`Không có con ${su.con} trong yêu cầu`);
  const thayDoi: string[] = [], tt: TrangThai[] = [];
  const bao = (muc: 'cam' | 'do', ma: string, noiDung: string) => tt.push({ muc, ma, con: c.id, ngay: su.ngay, noiDung });
  const t = su.tuGio;
  // Bỏ khối lấp; vị trí của con suy từ địa điểm khối.
  let ds: KhoiTrong[] = ngayDaDuyet.khoi.filter((k) => !LAP.has(k.loai)).map((k) => ({
    ...k, honHop: [...k.honHop] as Khoi['honHop'],
    o: k.loai === 'di_chuyen' ? (k.ten === 'Về nhà' ? 'nha' as const : 'ngoai' as const) : k.loai === 'khoa' ? undefined : k.diaDiem === 'truong' || k.diaDiem === 'trung_tam' || (k.loai === 'lop_ngoai' && k.diaDiem !== 'nha') || (k.loai === 'phuc_hoi' && k.diaDiem !== 'nha') ? 'ngoai' as const : 'nha' as const,
  }));
  const diNgu = ds.filter((k) => k.loai === 'ngu' && k.tu > 720)[0]?.tu ?? 1440;
  const bo = (k: KhoiTrong, lyDo: string) => { ds = ds.filter((x) => x !== k); thayDoi.push(`Bỏ "${k.ten}": ${lyDo}.`); };
  const themVeNha = (phut: number | null, tu: number) => {
    if (phut === null) {
      chen(ds, khoi(tu, Math.min(tu + 30, 1440), 'khoa', 'Chưa rõ thời gian di chuyển', { diaDiem: 'tren_duong', lyDo: 'Chưa biết thời gian về nhà.' }));
      bao('cam', 'khoa_di_chuyen', 'Chưa biết thời gian về nhà, cần bố mẹ cho biết.');
    } else if (phut > 0) chen(ds, khoi(tu, tu + phut, 'di_chuyen', 'Về nhà', { diaDiem: 'tren_duong', o: 'nha' }));
  };
  /** Cắt khối đang diễn ra tại giờ t, bỏ phần đi lại phía sau. */
  const roiSom = (loai: 'truong' | 'lop_ngoai', ve: number | null) => {
    ds = ds.filter((x) => !((x.loai === loai || (x.loai === 'an' && x.diaDiem === 'truong' && loai === 'truong')) && x.tu >= t)
      && !(x.tu >= t && (x.loai === 'di_chuyen' && x.ten === 'Về nhà' || x.loai === 'phuc_hoi')));
    for (const x of ds) if (x.loai === loai && x.den > t) x.den = t;
    ds = ds.filter((x) => x.den > x.tu);
    themVeNha(ve === null ? null : Math.max(0, ve - t), t);
  };

  if (su.loai === 'lop_nghi') {
    const lop = c.lopNgoai.find((l) => l.id === su.lopId) ?? c.lopNgoai.find((l) => l.ngay === su.ngay && l.ketThuc > t);
    const k = lop && ds.find((x) => x.loai === 'lop_ngoai' && x.tu === lop.batDau);
    if (lop && k) {
      const roiNha = lop.batDau - (lop.diDen ?? 0);
      const truocDo = ds.filter((x) => x.loai === 'di_chuyen' && x.den === k.tu), sauDo = ds.filter((x) => x.loai === 'di_chuyen' && x.tu === k.den);
      bo(k, 'lớp nghỉ');
      ds = ds.filter((x) => !sauDo.includes(x) && !(truocDo.includes(x) && x.tu >= t));
      if (lop.diaDiem !== 'nha' && t > roiNha) themVeNha(lop.diVe, Math.max(t, ...truocDo.map((x) => x.den)));
    }
  } else if (su.loai === 've_som') {
    const ve = su.ve ?? t;
    const dang = ds.find((x) => (x.loai === 'truong' || x.loai === 'lop_ngoai' || (x.loai === 'an' && x.diaDiem === 'truong')) && x.tu < ve && x.den > t);
    if (dang) { thayDoi.push(`"${dang.ten}" kết thúc sớm.`); roiSom(dang.loai === 'lop_ngoai' ? 'lop_ngoai' : 'truong', ve); }
  } else if (su.loai === 've_muon') {
    const ve = su.ve ?? t + 30;
    ds = ds.filter((x) => !(x.loai === 'di_chuyen' && x.ten === 'Về nhà' && x.den > t));
    for (const x of [...ds]) if (x.tu >= t && x.tu < ve && x.loai !== 'ngu' && x.loai !== 'an' && x.loai !== 'bai_tap' && x.loai !== 've_sinh') bo(x, 'con về muộn');
    const doi = ds.filter((x) => x.tu >= t && x.tu < ve && x.loai !== 'ngu');
    ds = ds.filter((x) => !doi.includes(x));
    const tu = Math.max(t, ...ds.filter((x) => x.tu < t).map((x) => x.den));
    if (ve > tu) chen(ds, khoi(tu, Math.min(ve, diNgu), 'di_chuyen', 'Về nhà', { diaDiem: 'tren_duong', o: 'nha' }));
    for (const x of doi) {
      const g = khoangHo(ds).find((y) => y.den - Math.max(y.tu, ve) >= x.den - x.tu);
      if (!g) { thayDoi.push(`Chưa còn chỗ cho "${x.ten}".`); bao('cam', 'thieu_cho', `Chưa còn chỗ cho "${x.ten}".`); continue; }
      const moi = Math.max(g.tu, ve);
      chen(ds, { ...x, tu: moi, den: moi + x.den - x.tu });
      thayDoi.push(`Dời "${x.ten}" sang giờ muộn hơn.`);
    }
  } else if (su.loai === 'om') {
    for (const x of [...ds]) {
      if (x.den <= t) continue;
      if (x.loai === 'hoat_dong' || x.loai === 'buoi_dot' || x.loai === 'nep' || x.loai === 'lop_ngoai') bo(x, 'con ốm, cần nghỉ');
      else if (x.loai === 'di_chuyen' && x.tu >= t && x.ten !== 'Về nhà') ds = ds.filter((y) => y !== x);
    }
    const bt = ds.find((x) => x.loai === 'bai_tap' && x.den > t);
    if (bt) { bt.ten = 'Chỉ làm việc cô giao có hạn'; bt.den = Math.min(bt.den, bt.tu + 30); bt.lyDo = 'Con ốm nên chỉ giữ việc có hạn.'; thayDoi.push('Bài tập chỉ giữ việc cô giao có hạn.'); }
  } else if (su.loai === 'mua') {
    for (const x of [...ds]) {
      if (x.den <= t) continue;
      const bt = x.bienThe ? kho().bienThe.get(x.bienThe) : undefined;
      if (!bt || x.loai === 'lop_ngoai' || (x.diaDiem !== 'noi_khac' && bt.location !== 'ngoai_troi')) continue;
      const u = [bt.phuong_an_mua?.split(':')[0], 'HD01-16'].flatMap((m) => (m ? thuTuBienThe(c, yc.giaDinh, m) : []))
        .find((v) => tuXepDuoc(yc.giaDinh, v.bt) && choDat(yc.giaDinh, cheDo(yc.giaDinh, su.ngay, x.tu, x.den), v.bt) === 'nha'
          && !ds.some((y) => y !== x && y.bienThe?.split(':')[0] === v.bt.ma_hd));
      if (!u) { bo(x, 'trời mưa'); continue; }
      thayDoi.push(`Đổi "${x.ten}" sang "${tenHienThi(u.bt)}" trong nhà vì trời mưa.`);
      Object.assign(x, { bienThe: u.bt.ma, ten: tenHienThi(u.bt), diaDiem: 'nha', luaChon: [], lyDo: 'Trời mưa nên chuyển vào trong nhà.' });
    }
  }

  // Kéo bài tập rồi tắm tối lên trước, phần rảnh xuống tối.
  if (su.loai === 'lop_nghi' || su.loai === 've_som') {
    const sauPhucHoi = () => {
      const truong = ds.filter((x) => x.loai === 'truong').pop();
      if (truong && !ds.some((x) => x.loai === 'phuc_hoi')) {
        const g = khoangHo(ds).find((x) => x.o === 'nha' && x.den > truong.den && x.den - Math.max(x.tu, truong.den) >= 15);
        if (g) { const a = Math.max(g.tu, truong.den, t); if (g.den - a >= 15) chen(ds, khoi(a, Math.min(g.den, a + 25), 'phuc_hoi', 'Phục hồi sau giờ học: ăn nhẹ, nghỉ', { o: 'nha', uuTien: 1 })); }
      }
      return Math.max(t, ...ds.filter((x) => x.loai === 'phuc_hoi' || x.loai === 'truong').map((x) => x.den));
    };
    const keo = (x: KhoiTrong | undefined, san: number, ten: string): number => {
      if (!x || x.tu <= san) return x?.den ?? san;
      const cu = ds;
      ds = ds.filter((y) => y !== x);
      for (const g of khoangHo(ds)) {
        if (g.o !== 'nha') continue;
        for (let a = tron5(Math.max(g.tu, san)); a < x.tu && a + (x.den - x.tu) <= g.den; a += 5) {
          const moi = [...ds];
          const k = { ...x, tu: a, den: a + x.den - x.tu };
          chen(moi, k);
          if (viPhamC3(moi).length > viPhamC3(cu).length) continue;
          ds = moi;
          thayDoi.push(`Kéo ${ten} lên sớm hơn.`);
          return k.den;
        }
      }
      ds = cu;
      return x.den;
    };
    const san = sauPhucHoi();
    const xong = keo(ds.find((x) => x.loai === 'bai_tap' && x.tu >= t), san, 'khối bài tập');
    const tam = ds.find((x) => x.loai === 've_sinh' && x.tu >= t && x.tu > 720);
    const conVanDong = ds.some((x) => x.tu >= xong && x.loaiTai === 'the_chat' && x.loai !== 'di_chuyen');
    if (!conVanDong) keo(tam, xong, 'giờ tắm');
  }

  for (const x of ds) {
    if (x.bienThe && kho().bienThe.get(x.bienThe)?.dung_man_hinh === 'chinh') {
      MAN_HINH.add(x);
      if (diNgu - x.den < 60) bao('cam', 'man_hinh_sat_gio_ngu', 'Màn hình kết thúc chưa đủ 60 phút trước giờ ngủ.');
    }
  }
  const raTruong = ds.filter((x) => x.loai === 'truong').pop();
  if (raTruong && ds.some((x) => x.loai === 'lop_ngoai' && x.tu >= raTruong.den && x.tu - raTruong.den < 15)) bao('cam', 'thieu_phuc_hoi', 'Sau giờ trường chưa đủ 15 phút phục hồi.');
  if (!thayDoi.length) thayDoi.push('Giữ nguyên các khối đã duyệt.');
  const ngayMoi = hoanThien(c, su.ngay, ds, ngayDaDuyet.thung.khoiDiem);
  const LY_DO = { lop_nghi: 'Lớp nghỉ', mua: 'Trời mưa', om: 'Con ốm', ve_muon: 'Con về muộn', ve_som: 'Con về sớm' };
  return { canDuyet: true, ngayMoi, thayDoi, lyDo: `${LY_DO[su.loai]} nên đề xuất lịch mới cho ngày này, chờ bố mẹ duyệt.`, trangThai: tt };
}

/** Ghép các tuần thành kế hoạch và hai phương án. Hàm thuần: cùng đầu vào, cùng đầu ra. */
import { tenHienThi } from './ten.ts';
import { cheDoTapThe, dienTapThe } from './choi-tap-the.ts';
import { giaCua, moSo } from './chi-phi.ts';
import { chamDiem, laThan } from './cham-diem.ts';
import { lapMoc } from './moc.ts';
import { diDenLop, diVeLop, PHUT_DI_TAM, chen, khoangHo, khoi, NGAY, TEN_NGAY, type KhoiTrong } from './chung.ts';
import { kho } from './du-lieu.ts';
import type { Ngay } from './dat-khoi.ts';
import type { LoaiTuan } from './khung.ts';
import { ghiAnhEm, lyDoLoai, phuHop, thuTuBienThe, tranhManHinh, tuXepDuoc, VUOT_CHI } from './loc-cung.ts';
import { giaiDoanO, thoiLuong } from './chon-hoat-dong.ts';
import { khungTod } from './dat-khoi.ts';
import { deXuatChoi, deXuatNgu, goiYLopHe } from './de-xuat.ts';
import { danhSach, goiYBoi, HOP, noiDungHop, thieuBatBuoc, tomTat } from './ky-nang.ts';
import { mucTieu, type MucTieuTrong } from './muc-tieu.ts';
import { mucCua, sucChua, tinhThung } from './thung.ts';
import { dungTuan, khoaMuc, type ConTuan, type KhoaTuan } from './tuan-mau.ts';
import type { HoSoCon, HoatDongKeHoach, KeHoachCon, KetQua, Khoi, NgayKetQua, NgayTuan, PhuongAn, TrangThai, YeuCau } from './types.ts';

const gioPhut = (p: number) => `${Math.floor(p / 60)}:${String(p % 60).padStart(2, '0')}`;

/** Lấp khoảng hở bằng chơi tự do hoặc nghỉ rồi tính thùng. */
export function hoanThien(c: HoSoCon, d: NgayTuan, ds: KhoiTrong[], khoiDiem: number): NgayKetQua {
  const day = [...ds];
  for (const g of khoangHo(ds)) {
    const nha = g.o === 'nha', choi = nha && g.den - g.tu >= 15;
    chen(day, khoi(g.tu, g.den, choi ? 'choi_tu_do' : 'nghi', choi ? 'Chơi tự do' : nha ? 'Chuyển tiếp' : 'Chờ, nghỉ', {
      diaDiem: nha ? 'nha' : 'noi_khac', lyDo: choi ? 'Để trống cho con tự chọn, không lấp.' : 'Đệm nghỉ giữa hai việc.',
    }));
  }
  const sc = sucChua(c);
  const { dinh } = tinhThung(day, khoiDiem);
  return { ngay: d, khoi: day.map(({ o: _o, cuaDot: _c, ...k }) => k as Khoi), thung: { sucChua: sc, khoiDiem, dinh, muc: sc ? mucCua(dinh, sc) : null } };
}

function danhSachTuan(yc: YeuCau): LoaiTuan[] {
  const ra: LoaiTuan[] = [];
  let tong = yc.soTuan;
  for (let w = 0; w < tong; w++) {
    const loai = yc.giaDinh.tuanDacBiet.find((x) => x.tuan === w)?.loai ?? 'thuong';
    ra.push(loai);
    // Kế hoạch từ 1 tháng: tuần nghỉ được bù ở cuối.
    if (yc.soTuan >= 4 && (loai === 'nghi_tet' || loai === 'di_xa')) tong++;
  }
  return ra;
}

/** Thay hoạt động ngoài trời bằng phương án trong nhà cho ngày mưa. */
function ngayMua(yc: YeuCau, c: HoSoCon, ds: KhoiTrong[]): KhoiTrong[] {
  const daCo = new Set(ds.flatMap((k) => (k.bienThe && !(k.diaDiem === 'noi_khac') ? [k.bienThe.split(':')[0]] : [])));
  return ds.map((k) => {
    if (!k.bienThe || (k.loai !== 'hoat_dong' && k.loai !== 'nep') || k.diaDiem !== 'noi_khac') return k;
    const b = kho().bienThe.get(k.bienThe)!;
    const u = [b.phuong_an_mua, 'HD01-16'].flatMap((ma) => (ma ? thuTuBienThe(c, yc.giaDinh, ma.split(':')[0]) : []))
      .find((x) => tuXepDuoc(yc.giaDinh, x.bt) && phuHop(c, x.bt) < 2 && !tranhManHinh(c, x.bt) && x.bt.location !== 'ngoai_troi' && !daCo.has(x.bt.ma_hd)
        && khungTod(x.bt.tod).some(([tu, den]) => k.tu >= tu && k.tu < den) && thoiLuong(c, x.bt).toiThieu <= k.den - k.tu);
    if (!u) return khoi(k.tu, k.den, 'choi_tu_do', 'Chơi tự do trong nhà', { o: 'nha', lyDo: 'Trời mưa nên chuyển thành chơi trong nhà.' });
    daCo.add(u.bt.ma_hd);
    return { ...k, bienThe: u.bt.ma, ten: tenHienThi(u.bt), diaDiem: 'nha' as const, loaiTai: (u.bt.loai_tai ?? k.loaiTai) as KhoiTrong['loaiTai'], honHop: [u.bt.hon_hop_ren_luyen ?? 30, u.bt.hon_hop_giai_tri ?? 60, u.bt.hon_hop_nghi ?? 10] as KhoiTrong['honHop'], luaChon: [], lyDo: `Trời mưa nên đổi sang hoạt động trong nhà.${u.dieuKien ? ` Điều kiện khi thử: ${u.dieuKien}.` : ''}` };
  });
}

function phuongAn(yc: YeuCau, ten: PhuongAn['ten'], tuanLoai: LoaiTuan[], mau: (w: number) => Map<string, ConTuan>, mts: Map<string, MucTieuTrong>, hoi: KetQua['hoiMoiTuan'] = []): PhuongAn {
  const dem = new Map<string, number>();
  const tuan = tuanLoai.map((loai, w) => {
    const m = mau(w);
    const nhe = ten === 'nhe' || loai === 'thi';
    const con: Record<string, NgayKetQua[]> = {};
    for (const c of yc.cacCon) {
      // Bản nhẹ bỏ mức 4–5 nhưng vẫn giữ đủ 3 ngày vận động.
      const giu = new Set<KhoiTrong>();
      if (nhe) {
        const vanDong = (k: KhoiTrong) => k.loaiTai === 'the_chat' && k.den - k.tu >= 20 && (k.loai === 'lop_ngoai' || k.loai === 'hoat_dong');
        const bo = (k: KhoiTrong) => k.loai === 'hoat_dong' && (k.uuTien ?? 5) >= 4;
        const ngay = m.get(c.id)!.ngay;
        let co = ngay.filter((n) => n.ds.some((k) => vanDong(k) && !bo(k))).length;
        for (const n of ngay) {
          if (co >= 3 || n.ds.some((k) => vanDong(k) && !bo(k))) continue;
          const k = n.ds.find((x) => vanDong(x) && bo(x));
          if (k) { giu.add(k); co++; }
        }
      }
      con[c.id] = m.get(c.id)!.ngay.map((n: Ngay) => {
        let ds: KhoiTrong[] = [];
        for (const k of n.ds) {
          if (nhe && k.loai === 'hoat_dong' && (k.uuTien ?? 5) >= 4 && !giu.has(k)) continue;
          const moi: KhoiTrong = { ...k, honHop: [...k.honHop], ...(k.luaChon ? { luaChon: k.luaChon.map((x) => ({ ...x })) } : {}), ...(k.cungCon ? { cungCon: [...k.cungCon] } : {}) };
          // Hết đợt thì thôi việc hằng ngày của đợt.
          if (k.cuaDot) { const dot = mts.get(c.id)!.dots.find((x) => x?.ma === k.cuaDot)!; if ((dem.get(`${c.id}|${dot.ma}`) ?? 0) >= dot.so_tuan * dot.buoi_moi_tuan) continue; }
          if (k.bienThe?.startsWith(HOP)) moi.noiDung = noiDungHop(c, w);
          if (k.dot) {
            const dot = mts.get(c.id)!.dots.find((x) => x?.ma === k.dot!.ma)!;
            const khoaDem = `${c.id}|${dot.ma}`, so = (dem.get(khoaDem) ?? 0) + 1;
            if (so > dot.so_tuan * dot.buoi_moi_tuan) continue;
            dem.set(khoaDem, so);
            moi.dot = { ma: dot.ma, buoi: so };
          }
          ds.push(moi);
        }
        if (w === 0 && yc.tuyChon?.ngayMua?.includes(n.d)) ds = ngayMua(yc, c, ds);
        return hoanThien(c, n.d, ds, n.khoiDiem);
      });
    }
    // Chỉ giữ "làm chung" khi cả hai phía còn khối.
    for (const d of NGAY) {
      for (const c of yc.cacCon) {
        for (const k of con[c.id][d].khoi) {
          if (!k.cungCon) continue;
          k.cungCon = k.cungCon.filter((id) => con[id]?.[d].khoi.some((x) => x.tu === k.tu && x.bienThe?.split(':')[0] === k.bienThe?.split(':')[0]));
          if (!k.cungCon.length) delete k.cungCon;
        }
      }
    }
    const h = loai === 'nghi_tet' || loai === 'di_xa' ? null : dienTapThe(yc, w, con);
    if (h) hoi.push(h);
    return { tuan: w, loai, con };
  });
  return { ten, tuan };
}

function keHoachCon(yc: YeuCau, c: HoSoCon, pa: PhuongAn, mau: (w: number) => Map<string, ConTuan>, mt: MucTieuTrong): KeHoachCon {
  const k = kho();
  const hd = new Map<string, Omit<HoatDongKeHoach, 'tuTuan' | 'denTuan' | 'buoiMoiTuan'>>();
  const theoTuan = new Map<string, Map<number, number>>();
  const tuan: KeHoachCon['tuan'] = [], tuanThieu: KeHoachCon['tuanThieu'] = [], tuanNghi: number[] = [];
  const daHoc = new Map<string, number>(), nhipThieu: { ten: string; nhip: number; nhipMin: number; uuTien: number }[] = [];
  const truCot = new Map<string, Set<string>>(k.truCot.map((t) => [t, new Set()]));
  for (const t of pa.tuan) {
    const dem = new Map<string, number>(), demDong = new Map<string, number>(), khamPha: string[] = [];
    for (const n of t.con[c.id]) {
      for (const x of n.khoi) {
        if (x.bienThe) for (const y of k.primary.get(x.bienThe.split(':')[0]) ?? []) truCot.get(k.truCotCuaYeuTo.get(y)!)?.add(x.ten);
        if (x.loai !== 'buoi_dot' && x.loai !== 'hoat_dong' && x.loai !== 'nep') continue;
        const khoa = khoaMuc(x);
        // Buổi "nếp" tính riêng: không lẫn vào số buổi của cùng hoạt động.
        const dongK = x.loai === 'nep' ? `${khoa}|nep` : khoa;
        demDong.set(dongK, (demDong.get(dongK) ?? 0) + 1);
        if (x.loai !== 'nep') dem.set(khoa, (dem.get(khoa) ?? 0) + 1);
        if (x.vaiTro === 'kham_pha' && x.loai !== 'nep') khamPha.push(khoa);
        const cu = hd.get(dongK);
        if (cu) cu.phut = Math.max(cu.phut, x.den - x.tu);
        else hd.set(dongK, { ...(x.dot ? { dot: x.dot.ma } : x.bienThe ? { bienThe: x.bienThe } : {}), ten: x.ten, vaiTro: x.vaiTro ?? 'nen', uuTien: (x.uuTien && x.uuTien > 1 ? x.uuTien : x.loai === 'nep' ? 5 : 3) as 2 | 3 | 4 | 5, phut: x.den - x.tu, laNep: x.loai === 'nep' });
      }
    }
    for (const [khoa, so] of demDong) {
      if (!theoTuan.has(khoa)) theoTuan.set(khoa, new Map());
      theoTuan.get(khoa)!.set(t.tuan, so);
    }
    if (t.loai === 'nghi_tet' || t.loai === 'di_xa') { tuanNghi.push(t.tuan); tuan.push({ tuan: t.tuan, can: 0, xep: 0 }); continue; }
    // Buổi lấp thêm của một hoạt động đã nằm trong `can` thì không đếm hai lần.
    const daHua = new Set(mau(t.tuan).get(c.id)!.can.map((y) => y.khoa));
    const them = khamPha.filter((x) => !daHua.has(x)).length;
    let can = them, xep = them, thieu = 0;
    const ten: string[] = [];
    // Một hoạt động được hứa từ hai phía (vận động nền, rèn mục tiêu) thì cộng nhịp thành một mục.
    const gop = new Map<string, ConTuan['can'][number]>();
    for (const y of mau(t.tuan).get(c.id)!.can) gop.set(y.khoa, gop.has(y.khoa) ? { ...gop.get(y.khoa)!, nhip: gop.get(y.khoa)!.nhip + y.nhip } : y);
    for (const y of gop.values()) {
      if (t.loai === 'thi' && y.uuTien >= 4) continue;
      let nhip = y.nhip;
      if (y.dot) nhip = Math.max(0, Math.min(nhip, y.dot.so_tuan * y.dot.buoi_moi_tuan - (daHoc.get(y.khoa) ?? 0)));
      const duoc = Math.min(nhip, dem.get(y.khoa) ?? 0);
      if (y.dot) daHoc.set(y.khoa, (daHoc.get(y.khoa) ?? 0) + duoc);
      can += nhip;
      xep += duoc;
      if (duoc < nhip) {
        thieu += nhip - duoc;
        ten.push(y.ten);
        if (!nhipThieu.some((z) => z.ten === y.ten)) nhipThieu.push({ ten: y.ten, nhip, nhipMin: y.nhipMin, uuTien: y.uuTien });
      }
    }
    tuan.push({ tuan: t.tuan, can, xep });
    if (thieu) tuanThieu.push({ tuan: t.tuan, thieu, hoatDong: ten });
  }
  // Mỗi dòng là một đoạn chạy liền với cùng số buổi; tuần nghỉ, tuần thi không cắt đoạn.
  const dong: HoatDongKeHoach[] = [];
  for (const [khoa, m] of theoTuan) {
    let cu: HoatDongKeHoach | undefined;
    for (const t of pa.tuan) {
      const so = m.get(t.tuan) ?? 0;
      if (t.loai === 'nghi_tet' || t.loai === 'di_xa' || (t.loai === 'thi' && cu)) { if (so && cu) cu.denTuan = t.tuan; continue; }
      if (!so) { cu = undefined; continue; }
      if (cu && cu.buoiMoiTuan === so) cu.denTuan = t.tuan;
      else dong.push((cu = { ...hd.get(khoa)!, tuTuan: t.tuan, denTuan: t.tuan, buoiMoiTuan: so }));
    }
    // Hoạt động chỉ có trong tuần nghỉ (nếp) vẫn phải có một dòng.
    if (!dong.some((x) => (x.dot ? `dot:${x.dot}` : x.laNep && khoa.endsWith('|nep') ? `${x.bienThe ?? `ten:${x.ten}`}|nep` : x.bienThe) === khoa)) {
      const [w, so] = [...m][0];
      dong.push({ ...hd.get(khoa)!, tuTuan: w, denTuan: w, buoiMoiTuan: so });
    }
  }
  const deXuat: KeHoachCon['deXuat'] = [];
  if (tuanThieu.length) {
    const ds = tuanThieu.map((x) => `tuần ${x.tuan + 1} thiếu ${x.thieu} buổi`).join(', ');
    for (const z of nhipThieu) if (z.nhip > Math.max(1, z.nhipMin)) deXuat.push({ loai: 'giam_nhip', noiDung: `Giảm "${z.ten}" còn ${z.nhip - 1} buổi mỗi tuần.` });
    deXuat.push({ loai: 'keo_dai', noiDung: `Kéo dài kế hoạch thêm tuần để học đủ (${ds}); không dồn buổi.` });
    deXuat.push({ loai: 'bot_hoat_dong', noiDung: `Bớt hoạt động ưu tiên thấp nhất: ${[...nhipThieu].sort((a, b) => b.uuTien - a.uuTien)[0].ten}.` });
  }
  const dot = mt.dots[0], mong = c.mucTieu.soTuanMongMuon;
  return {
    con: c.id, moc: lapMoc(c, pa, mt, dong), hoatDong: dong, tuanNghi, tuan, tuanThieu, deXuat,
    ...(dot && mong && mong < dot.so_tuan ? { haiGoi: {
      botNoiDung: { soTuan: mong, soBuoi: mong * dot.buoi_moi_tuan, noiDung: `Chọn ${mong} buổi cốt lõi của đợt "${dot.ten}", bỏ bớt phần luyện thêm.` },
      keoDai: { soTuan: dot.so_tuan, soBuoi: dot.so_tuan * dot.buoi_moi_tuan, noiDung: `Học đủ đợt "${dot.ten}" trong ${dot.so_tuan} tuần.` },
    } } : {}),
    doPhuTruCot: Object.fromEntries([...truCot].map(([t, s]) => [t, [...s]])),
    truCotTrong: [...truCot].filter(([, s]) => !s.size).map(([t]) => mau(0).get(c.id)!.truCotTrong.find((x) => x.truCot === t)
      ?? { truCot: t, lyDo: pa.tuan.length < 8 ? 'Kế hoạch ngắn hơn 8 tuần nên chưa thêm việc nhẹ cho trụ cột này.' : 'Chưa có khung phù hợp cho một việc nhẹ của trụ cột này.' }),
  };
}

function trungDuaDon(yc: YeuCau): TrangThai[] {
  const ra: TrangThai[] = [];
  for (const d of NGAY) {
    const ds = yc.cacCon.flatMap((c) => c.lopNgoai.filter((l) => l.ngay === d && l.diaDiem !== 'nha').flatMap((l) => {
      // [suy ra] không ghi người đưa thì tính là người lớn, trừ con từ lớp 6 tự đạp xe, đi bộ.
      const nguoiLon = l.aiDua ? l.aiDua === 'nguoi_lon' : !(c.lop >= 6 && (l.cachDi === 'dap_xe' || l.cachDi === 'di_bo'));
      if (!nguoiLon) return [];
      return [
        ...(diDenLop(l) ? [{ c: c.id, tu: l.batDau - diDenLop(l), den: l.batDau, gom: `di|${l.ten}|${l.batDau}|${diDenLop(l)}`, lop: l.ten }] : []),
        ...(diVeLop(l) ? [{ c: c.id, tu: l.ketThuc, den: l.ketThuc + diVeLop(l), gom: `ve|${l.ten}|${l.ketThuc}`, lop: l.ten }] : []),
      ];
    })).sort((a, b) => a.tu - b.tu);
    for (const x of ds) {
      const cung = ds.filter((y) => y.tu <= x.tu && y.den > x.tu);
      if (new Set(cung.map((y) => y.gom)).size > yc.giaDinh.soNguoiDua && new Set(cung.map((y) => y.c)).size > 1) {
        ra.push({ muc: 'cam', ma: 'trung_dua_don', ngay: d, noiDung: `${TEN_NGAY[d]}: trùng giờ đưa đón (${[...new Set(cung.map((y) => `"${y.lop}"`))].join(', ')}).`,
          phuongAn: ['Nhờ thêm một người lớn đưa một con', 'Đổi giờ hoặc đổi ca một lớp'] });
        break;
      }
    }
  }
  return ra;
}

/** Nhắc bố mẹ những chặng đang tạm tính, mỗi con một dòng (QD-85). */
function nhacDiLai(yc: YeuCau): TrangThai[] {
  return yc.cacCon.flatMap((c) => {
    const lop = [...new Set(c.lopNgoai.filter((l) => l.diaDiem !== 'nha' && (l.diDen === null || l.diVe === null)).map((l) => `"${l.ten}"`))];
    const noi = [...(c.diTruong === null && c.truong.some(Boolean) ? ['trường'] : []), ...(lop.length ? [`lớp ${lop.join(', ')}`] : [])];
    return noi.length ? [{ muc: 'cam' as const, ma: 'di_lai_tam_tinh', con: c.id, noiDung: `Chưa rõ đi đến ${noi.join(' và ')} mất bao lâu nên mình tạm tính ${PHUT_DI_TAM} phút mỗi chiều. Bố mẹ cho mình biết thời gian thật để lịch sát hơn nhé.`, phuongAn: ['Nhập thời gian đi mỗi chiều', 'Giữ 15 phút'] }] : [];
  });
}

function kiemDauVao(yc: YeuCau): { thieu: string[]; hoi: string[]; giaDinh: KetQua['giaDinh'] } {
  const thieu: string[] = [], hoi: string[] = [], giaDinh: KetQua['giaDinh'] = [];
  for (const c of yc.cacCon) {
    // Chưa rõ đi lại không chặn lịch: tạm tính, ghi giả định và vẫn hỏi (QD-85).
    const tam = (truong: string) => giaDinh.push({ truong, giaTri: PHUT_DI_TAM, lyDo: `Chưa rõ thời gian đi lại nên tạm tính ${PHUT_DI_TAM} phút mỗi chiều.` });
    if (c.diTruong === null && c.truong.some(Boolean)) { tam(`${c.id}.diTruong`); hoi.push('Đi từ nhà đến trường mất khoảng bao lâu mỗi chiều?'); }
    for (const l of c.lopNgoai) {
      if (l.diaDiem !== 'nha' && (l.diDen === null || l.diVe === null)) { tam(`${c.id}.lopNgoai.${l.id}.diChuyen`); hoi.push(`Đi và về lớp "${l.ten}" mất khoảng bao lâu?`); }
    }
  }
  const g = yc.giaDinh;
  if (yc.taiKhoan === 'subscribe' && !g.familyBar) giaDinh.push({ truong: 'familyBar', giaTri: 'standard_bar', lyDo: 'Bố mẹ chưa đặt nên dùng mức tiêu chuẩn theo tuổi.' });
  if (yc.taiKhoan === 'subscribe' && !g.choiCung) giaDinh.push({ truong: 'choiCung', giaTri: 'sau_bua_toi', lyDo: 'Chưa có khung chơi cùng nên đặt sau bữa tối khi có bố mẹ.' });
  if (yc.taiKhoan === 'subscribe' && !g.choiTapThe) giaDinh.push({ truong: 'choiTapThe', giaTri: cheDoTapThe(g), lyDo: 'Bố mẹ chưa nói cuối tuần chơi cùng con được không nên suy từ giờ bố mẹ ở nhà.' });
  if (g.trong.some((d) => !d?.length)) giaDinh.push({ truong: 'trong', giaTri: 'tu_o_nha', lyDo: 'Giờ chưa khai người trông được coi là con tự ở nhà để giữ an toàn.' });
  // Kỹ năng con đã có (QD-63): câu bắt buộc hỏi trước, rồi danh sách thử nhanh, rồi mục tiêu.
  const dau: string[] = [], sau: string[] = [];
  if (yc.taiKhoan === 'subscribe') for (const c of yc.cacCon) {
    for (const k of thieuBatBuoc(c)) { thieu.push(`${c.id}.kyNang.${k.ma}`); dau.push(`Con đã ${k.ten.toLowerCase()} chưa? [Được rồi] [Biết chút ít] [Chưa biết] [Chưa rõ]`); }
    if (danhSach(c).some((k) => !k.bat_buoc_hoi && c.kyNang?.[k.ma] === undefined)) sau.push('Con đã tự làm được việc nào trong danh sách thử nhanh? [Chọn nhiều]');
    if (!c.mucTieu.boMe?.length && !c.mucTieu.dot) sau.push('Bố mẹ coi trọng kỹ năng nào nhất lúc này? [Chọn tối đa 2]');
  }
  if (yc.taiKhoan === 'subscribe' && !g.choiTapThe) sau.push('Cuối tuần bố mẹ chơi cùng con 1–2 lần, mỗi lần 40–60 phút được không? [Được] [Tuần được tuần không] [Đi làm xa]');
  return { thieu, hoi: [...new Set([...dau, ...hoi, ...sau])].slice(0, 3), giaDinh };
}

/** Cùng một điều ở nhiều ngày (cùng con, cùng tuần) thì gộp một dòng cho bố mẹ dễ đọc; dòng gộp không ghi `ngay`. */
function gopTrangThai(ds: TrangThai[]): TrangThai[] {
  const nhom = new Map<string, { t: TrangThai; than: string; ngay: number[] }>();
  for (const t of ds) {
    const dau = t.ngay === undefined ? '' : `${TEN_NGAY[t.ngay]}: `;
    const than = dau && t.noiDung.startsWith(dau) ? t.noiDung.slice(dau.length) : t.noiDung;
    const k = `${t.ma}|${t.muc}|${t.con}|${t.tuan}|${than}`;
    if (!nhom.has(k)) nhom.set(k, { t, than, ngay: [] });
    if (t.ngay !== undefined && !nhom.get(k)!.ngay.includes(t.ngay)) nhom.get(k)!.ngay.push(t.ngay);
  }
  return [...nhom.values()].map(({ t, than, ngay }) => {
    if (!ngay.length) return t;
    const { ngay: _, ...con } = t;
    const noiDung = `${ngay.sort((a, b) => a - b).map((d) => TEN_NGAY[d]).join(', ')}: ${than}`;
    return ngay.length === 1 ? { ...t, noiDung } : { ...con, noiDung };
  });
}

/** Xếp lịch, rồi thử các phương án xếp lại cho con nào quá ít giờ chơi ngày đi học (QD-75). */
export function xepLich(ycGoc: YeuCau): KetQua {
  const yc = { ...ycGoc, cacCon: ycGoc.cacCon.map((c) => (c.ketQuaTest ? { ...c, diemThan: Object.fromEntries(Object.entries(chamDiem(c, ycGoc.ngayBatDau)).flatMap(([m, d]) => (laThan(m) ? [[m, d.diem]] : []))) } : c)) };
  const kq = xepMotLan(yc);
  if (yc.taiKhoan !== 'subscribe' || !kq.phuongAn.length) return kq;
  const deXuatLich = yc.cacCon.flatMap((c) => [deXuatChoi, deXuatNgu].flatMap((f) => f(yc, c, kq, (x) => xepMotLan(x, c.id)) ?? []));
  // Lần xếp thử ghi đè thông tin anh chị em; trả lại đúng hồ sơ gốc.
  if (deXuatLich.length) ghiAnhEm(yc.cacCon, yc.ngayBatDau);
  return { ...kq, deXuatLich };
}

/** `thuNhanh` = mã của con đang thử phương án: chỉ xếp tới tuần học đầu tiên. */
function xepMotLan(yc: YeuCau, thuNhanh?: string): KetQua {
  ghiAnhEm(yc.cacCon, yc.ngayBatDau);
  const sub = yc.taiKhoan === 'subscribe';
  const tuanDu = danhSachTuan(yc), tuanLoai = thuNhanh ? tuanDu.slice(0, tuanDu.indexOf('thuong') + 1) : tuanDu;
  const mts = new Map(yc.cacCon.map((c) => [c.id, mucTieu(c, yc.ngayBatDau)]));
  const viecNhe = yc.tuyChon?.viecNheTruCot !== false && tuanDu.length >= 8;
  const { thieu, hoi, giaDinh } = kiemDauVao(yc);
  const phienBan = { spec: 'v0.13', hopDong: 'v2', duLieu: 'hoat_dong.v5, bien_the.v1, giai_doan.v1, dot-giao-trinh.v1, kiem-ky-nang.v1', thamSo: 'tham_so_lich.v1' } as const;
  // HĐ-R03: thiếu câu bắt buộc thì chưa xếp, trả câu hỏi và danh sách thử nhanh.
  if (sub && yc.cacCon.some((c) => thieuBatBuoc(c).length)) return {
    kiem: { ketQua: 'thieu', thieu, cauHoiTiep: hoi, khoangBiKhoa: [] }, giaDinh, mucTieu: yc.cacCon.map((c) => mts.get(c.id)!.raNgoai), kyNang: yc.cacCon.map((c) => tomTat(c, undefined)), goiYLop: [], deXuatLich: [],
    phuongAn: [], hoiMoiTuan: [], keHoach: [], trangThai: [], deSau: [], muaSam: [], nhatKy: { lyDo: ['Chưa xếp lịch: còn thiếu câu trả lời bắt buộc.'], duLieuNhap: [], phienBan },
  };

  const chay = () => {
    const nho = new Map<string, Map<string, ConTuan>>();
    // Ngân sách: giữ chỗ cho đồ của hoạt động con thích trước mọi khoản khác.
    const so = moSo(yc.giaDinh);
    for (const c of yc.cacCon) for (const t of c.thich) {
      const bt = kho().bienThe.get(t);
      if (sub && bt && giaCua(bt)) {
        const hop = lyDoLoai(c, yc.giaDinh, bt);
        if (hop === null || hop === VUOT_CHI) so.ghi(bt, 0, c.id, tenHienThi(bt), true, hop === null && so.duoc(bt, 0));
      }
    }
    const khoaCua = (w: number): KhoaTuan => {
      const l = tuanLoai[w];
      // Tuần đầu tiên có cùng bộ giai đoạn đại diện cho các tuần giống nó trong chặng.
      const gd = (x: number) => yc.cacCon.flatMap((c) => c.dangChay.map((h) => giaiDoanO(h, x, c.tuoi).ma ?? '')).join();
      let tuanGd = Math.floor(w / 4) * 4;
      while (gd(tuanGd) !== gd(w)) tuanGd++;
      return { loai: l === 'thi' ? 'thuong' : l, chang: (yc.tuyChon?.changDau ?? 0) + Math.floor(w / 4), hoiTham: w === 0 && yc.cacCon.some((c) => c.hoiTham), viecNhe, tuanGd, ...(thuNhanh ? { boLuaChon: true, ...(tuanLoai.length === 1 ? { chiCon: thuNhanh } : {}) } : {}) };
    };
    const mau = (w: number) => {
      const key = JSON.stringify(khoaCua(w));
      let m = nho.get(key);
      if (!m) { m = dungTuan(yc, mts, khoaCua(w)); nho.set(key, m); }
      return m;
    };
    tuanLoai.forEach((_, w) => mau(w));
    const hoi: KetQua['hoiMoiTuan'] = [];
    const canBang = sub ? phuongAn(yc, 'can_bang', tuanLoai, mau, mts, hoi) : null;
    const keHoach = canBang ? yc.cacCon.map((c) => keHoachCon(yc, c, canBang, mau, mts.get(c.id)!)) : [];
    return { nho, mau, canBang, keHoach, so, hoi };
  };

  let r = chay();
  const boMucTieu: KetQua['deSau'] = [];
  // Mục tiêu chính thứ hai chỉ giữ khi mọi tuần còn đủ chỗ (5.13).
  for (const kh of r.keHoach) {
    const mt = mts.get(kh.con)!;
    if (mt.raNgoai.chinh.length < 2 || !kh.tuanThieu.length) continue;
    const [bo] = mt.raNgoai.chinh.splice(1, 1);
    mt.dots.splice(1, 1);
    mt.yeuTo = new Set(kho().ut.get(mt.raNgoai.chinh[0].ut)?.yeu_to ?? []);
    boMucTieu.push({ con: kh.con, ten: `Mục tiêu "${bo.ten}"`, mucUuTien: 2, lyDo: 'Có tuần không đủ chỗ cho hai mục tiêu chính nên làm mục tiêu thứ nhất trước.' });
  }
  // Mục tiêu kèm (QD-91): chỉ hứa số buổi mà tuần nào cũng xếp được; không xếp được đều thì để sau.
  for (const c of yc.cacCon) {
    const mt = mts.get(c.id)!, tuan = r.canBang?.tuan.filter((t) => t.loai === 'thuong' || t.loai === 'he' || t.loai === 'thi') ?? [];
    if (!tuan.length) continue;
    mt.raNgoai.kem = mt.raNgoai.kem.flatMap((x) => {
      const so = tuan.map((t) => t.con[c.id].flatMap((n) => n.khoi).filter((k) => k.bienThe?.split(':')[0] === x.maHd).length);
      const nhip = Math.min(x.nhip, Math.round(so.reduce((a, b) => a + b, 0) / so.length));
      if (nhip) return [{ ...x, nhip }];
      boMucTieu.push({ con: c.id, ten: `Mục tiêu "${x.ten}"`, mucUuTien: 3, lyDo: x.cuoiTuan ? 'Cuối tuần không còn khung hợp giờ, người trông và phần chơi của con.' : 'Tuần hè không còn khung hợp giờ, người trông và phần chơi của con.' });
      return [];
    });
  }
  if (boMucTieu.length) r = chay();
  // Hè được thêm buổi (QD-92): báo số buổi mà tuần nào cũng có.
  for (const c of yc.cacCon) {
    const mt = mts.get(c.id)!, he = r.canBang?.tuan.filter((t) => t.loai === 'he') ?? [];
    if (he.length) mt.raNgoai.kem = mt.raNgoai.kem.map((x) => (x.cuoiTuan ? x : { ...x, nhip: Math.max(x.nhip, Math.min(...he.map((t) => t.con[c.id].flatMap((n) => n.khoi).filter((k) => k.bienThe?.split(':')[0] === x.maHd).length))) }));
  }

  // Trạng thái và để sau: gộp từ các tuần mẫu, không lặp.
  const deSau: KetQua['deSau'] = [...boMucTieu];
  const daSau = new Set<string>();
  const gom = new Map<string, { t: TrangThai; tuan: Set<number> }>();
  tuanLoai.forEach((_, w) => {
    for (const c of yc.cacCon) {
      const ct = r.mau(w).get(c.id)!;
      for (const t of ct.trangThai) {
        const k = `${t.ma}|${t.con}|${t.ngay}|${t.noiDung}`;
        if (!gom.has(k)) gom.set(k, { t, tuan: new Set() });
        gom.get(k)!.tuan.add(w);
      }
      for (const d of ct.deSau) {
        const k = `${d.con}|${d.bienThe}`;
        if (!daSau.has(k)) { daSau.add(k); deSau.push(d); }
      }
    }
  });
  // Đúng cho mọi tuần thì không ghi `tuan`; chỉ một số tuần thì ghi tuần đầu và kể đủ trong nội dung.
  const trangThai: TrangThai[] = [...gom.values()].map(({ t, tuan }) => (tuan.size === tuanLoai.length ? t
    : { ...t, tuan: Math.min(...tuan), noiDung: `${t.noiDung} (tuần ${[...tuan].map((w) => w + 1).join(', ')})` }));
  const themTt = (t: TrangThai) => trangThai.push(t);
  trungDuaDon(yc).forEach(themTt);
  for (const kh of r.keHoach) {
    if (kh.tuanThieu.length) themTt({ muc: 'cam', ma: 'tuan_thieu_buoi', con: kh.con, tuan: kh.tuanThieu[0].tuan, noiDung: `Có ${kh.tuanThieu.length} tuần chưa xếp đủ buổi.`, phuongAn: kh.deXuat.map((x) => x.noiDung) });
  }

  // Con thích mà nhà chưa có đồ thì đề xuất mua, nêu giá (D-107).
  const nghin = (g: [number, number]) => (g[0] ? `${g[0]}.000–${g[1]}.000đ` : `0–${g[1]}.000đ`).replace(/\b(\d+)(\d{3})\.000/g, '$1.$2.000');
  for (const m of r.so.mua) if (m.soThich) themTt({ muc: 'cam', ma: 'de_xuat_mua', con: m.con, noiDung: `Con thích "${m.ten}". Nên mua ${m.mon.toLowerCase()}, khoảng ${nghin(m.gia)}${m.moiThang ? ' mỗi tháng' : ', mua một lần'}.${m.trongNganSach ? '' : ' Khoản này vượt mức chi đã đặt, nên lịch tạm dùng hoạt động gần giống.'}`,
    phuongAn: m.trongNganSach ? ['Mua trước buổi đầu', 'Nhà đã có thì bấm "Đã có"'] : ['Mua và đổi lịch sang hoạt động con thích', 'Mượn hoặc mua đồ cũ', 'Để sang tháng sau'] });

  const lyDoNhatKy: string[] = [], duLieuNhap = new Set<string>();
  for (const c of yc.cacCon) {
    for (const s of c.sucKhoe) if (s.nguon !== 'bo_me_noi') lyDoNhatKy.push(`${c.id}: bỏ qua thông tin sức khỏe "${s.loai}" vì không do bố mẹ khai.`);
    for (const m of r.keHoach.find((x) => x.con === c.id)?.hoatDong ?? []) {
      if (m.bienThe && !kho().giaiDoan.has(m.bienThe)) duLieuNhap.add(`${m.bienThe}: chưa có giai đoạn, dùng nhịp và thời lượng của biến thể.`);
    }
    for (const x of r.canBang?.tuan[0]?.con[c.id].flatMap((n) => n.khoi) ?? []) {
      if (x.luaChon && x.luaChon.length < 3) lyDoNhatKy.push(`${c.id}: "${x.ten}" chỉ có ${x.luaChon.length} lựa chọn vì không còn hoạt động khác vừa khung, hợp chế độ trông.`);
    }
  }
  for (const m of mts.values()) if (m.thieuDot) lyDoNhatKy.push(m.thieuDot);
  if (!sub) lyDoNhatKy.push('Tài khoản không subscribe: chỉ kiểm lịch cố định, không tự xếp.');

  const goiYLop = sub ? yc.cacCon.flatMap((c) => goiYBoi(yc.giaDinh, c, r.mau(0).get(c.id)!.ngay) ?? []) : [];
  const tuanHe = tuanLoai.indexOf('he');
  if (sub && tuanHe >= 0) for (const c of yc.cacCon) { const x = goiYLopHe(yc, c, r.mau(tuanHe).get(c.id)!.ngay); if (x) goiYLop.push(x); }
  for (const x of goiYLop.filter((y) => y.loai === 'he')) trangThai.push({ muc: 'cam', ma: 'nen_co_lop_he', con: x.con, noiDung: `${x.lyDo} Nên thêm một lớp hè 2–3 buổi sáng mỗi tuần, ví dụ: ${x.chon!.join('; ')}. Bố mẹ quyết.`, phuongAn: ['Đăng ký rồi báo giờ học, thời gian đi lại', 'Hỏi lớp năng khiếu hè ở Nhà thiếu nhi', 'Giữ lịch ở nhà'] });
  for (const x of goiYLop.filter((y) => y.loai === 'boi')) trangThai.push({ muc: 'cam', ma: 'nen_hoc_boi', con: x.con, noiDung: `${x.lyDo} Nên đăng ký lớp bơi; ${x.khungTrong.length ? `khung còn trống: ${x.khungTrong.map((k) => `${TEN_NGAY[k.ngay]} ${gioPhut(k.tu)}–${gioPhut(k.den)}`).join(', ')}` : 'tuần này chưa còn khung đủ dài'}.`, phuongAn: ['Đăng ký lớp có huấn luyện viên rồi báo giờ học, thời gian đi lại', 'Hỏi trường về chương trình dạy bơi', 'Chưa học được ngay: người lớn luôn ở sát bên khi con gần nước'] });
  const phuong = r.canBang ? thuNhanh ? [r.canBang] : [r.canBang, phuongAn(yc, 'nhe', tuanLoai, r.mau, mts)] : [];
  const met = yc.cacCon.some((c) => Object.values(c.hoiTham ?? {}).includes('rat_met'));
  return {
    kiem: { ketQua: thieu.length ? 'thieu' : giaDinh.length ? 'du_voi_gia_dinh' : 'du', thieu, cauHoiTiep: hoi, khoangBiKhoa: [] },
    giaDinh,
    mucTieu: yc.cacCon.map((c) => mts.get(c.id)!.raNgoai),
    kyNang: yc.cacCon.map((c) => tomTat(c, r.canBang?.tuan.find((t) => t.loai === 'thuong')?.con[c.id])),
    goiYLop,
    deXuatLich: [],
    phuongAn: phuong,
    hoiMoiTuan: r.hoi,
    ...(sub ? { chonSan: tuanLoai[0] === 'thi' || met ? 'nhe' as const : 'can_bang' as const } : {}),
    keHoach: r.keHoach,
    trangThai: gopTrangThai([...trangThai, ...nhacDiLai(yc)]),
    deSau: sub ? deSau : [],
    muaSam: r.so.mua,
    ...(yc.giaDinh.nganSachThang === undefined ? {} : { nganSach: { moiThang: yc.giaDinh.nganSachThang, thang: [...new Set(tuanLoai.map((_, w) => (yc.tuyChon?.changDau ?? 0) + Math.floor(w / 4)))].map((t) => ({ thang: t, chi: r.so.daChi(t) })) } }),
    nhatKy: { lyDo: [...new Set(lyDoNhatKy)], duLieuNhap: [...duLieuNhap].sort(), phienBan },
  };
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xepLich, type Khoi, type KetQua, type YeuCau } from '../src/index.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';
import { sauKhoi } from '../src/thung.ts';

const tuan = (kq: KetQua, id: string, w = 0): Khoi[][] => kq.phuongAn.find((p) => p.ten === 'can_bang')!.tuan[w].con[id].map((n) => n.khoi);
const tatCa = (kq: KetQua, id: string, w = 0) => tuan(kq, id, w).flat();
const dai = (k: Khoi) => k.den - k.tu;

test('A1: di chuyển chỉ phần nghỉ mới làm vơi thùng, khối khóa không làm vơi', () => {
  const khoi = (loai: 'di_chuyen' | 'khoa' | 'nghi') => ({ tu: 0, den: 60, loai, ten: '', honHop: loai === 'nghi' ? [0, 0, 100] : [0, 75, 25], loaiTai: 'nhe', diaDiem: 'nha' }) as Khoi;
  assert.equal(sauKhoi(50, khoi('di_chuyen')), 45);
  assert.equal(sauKhoi(50, khoi('khoa')), 50);
  assert.equal(sauKhoi(50, khoi('nghi')), 30);
});

test('A2: ngủ thiếu chỉ cộng 25% sức chứa vào khởi điểm', () => {
  const c = con(8, { haiBuoi: false, xemTruocBai: false });
  const yc = yeuCau([c]);
  yc.giaDinh.familyBar = { hocTap: 50, renLuyen: 30, thuGian: 20, ngu: { ngayHoc: 480, ngayNghi: 480 } };
  const thu4 = xepLich(yc).phuongAn[0].tuan[0].con.c8[2];
  assert.equal(thu4.thung.sucChua, 120);
  assert.ok(thu4.thung.dinh < 60, `đỉnh ${thu4.thung.dinh}`);
});

test('A3: mỗi dòng kế hoạch có đủ số buổi ở mọi tuần thường trong khoảng chạy', () => {
  const cac = [con(2, { thich: [] }), con(6)];
  const yc = yeuCau(cac, { soTuan: 12, giaDinh: nha({ tuanDacBiet: [{ tuan: 4, loai: 'thi' }] }) });
  const kq = xepLich(yc);
  for (const kh of kq.keHoach) {
    for (const d of kh.hoatDong.filter((x) => x.bienThe && !x.laNep)) {
      for (let w = d.tuTuan; w <= d.denTuan; w++) {
        const pa = kq.phuongAn.find((p) => p.ten === 'can_bang')!.tuan[w];
        if (kh.tuanNghi.includes(w) || pa.loai !== 'thuong') continue;
        const co = pa.con[kh.con].flatMap((n) => n.khoi).filter((k) => k.bienThe === d.bienThe && k.loai === 'hoat_dong').length;
        assert.ok(co >= d.buoiMoiTuan || kh.tuanThieu.some((t) => t.tuan === w), `${kh.con} ${d.bienThe} tuần ${w}: ${co}/${d.buoiMoiTuan}`);
      }
    }
  }
});

test('A4: không kịp giờ đến lớp thì giữ lớp và báo đỏ kèm phương án', () => {
  const c = con(4, { lopNgoai: [lop(0, h(16, 45), { diDen: 20 })] });
  const kq = xepLich(yeuCau([c]));
  assert.ok(tuan(kq, 'c4')[0].some((k) => k.loai === 'lop_ngoai'));
  const t = kq.trangThai.find((x) => x.ma === 'khong_kip_gio');
  assert.equal(t?.muc, 'do');
  assert.ok((t!.phuongAn?.length ?? 0) >= 2);
});

test('A5: trùng giờ đón về và đưa đến của hai con được báo', () => {
  const a = con(2, { lopNgoai: [lop(2, h(17), { ten: 'Vẽ', diVe: 20 })] });
  const b = con(5, { lopNgoai: [lop(2, h(18, 40), { ten: 'Bơi', diDen: 20, aiDua: null, cachDi: null })] });
  assert.ok(xepLich(yeuCau([a, b])).trangThai.some((t) => t.ma === 'trung_dua_don'));
});

test('A6: thử dưới tuổi phù hợp phải ghi điều kiện thử', () => {
  const c = con(0, { tuoi: 5, thich: ['HD02-03:vua'] });
  const co = tatCa(xepLich(yeuCau([c])), 'c0').filter((k) => k.bienThe === 'HD02-03:vua');
  assert.ok(co.length > 0);
  for (const k of co) assert.match(k.lyDo!, /Điều kiện khi thử/);
});

test('A7: con ở nhà một mình buổi trưa thì nhắc phương án bữa trưa', () => {
  const kq = xepLich(yeuCau([con(5, { haiBuoi: false })], { giaDinh: nha({ trong: Array(7).fill([{ tu: 0, den: h(11), cheDo: 'bo_me' }, { tu: h(11), den: h(18), cheDo: 'tu_o_nha' }, { tu: h(18), den: 1440, cheDo: 'bo_me' }]) }) }));
  assert.ok(kq.trangThai.some((t) => t.ma === 'bua_trua_mot_minh'));
});

test('A8: trạng thái chỉ đúng một số tuần thì có `tuan`, không lặp', () => {
  const yc = yeuCau([con(6, { lopNgoai: [lop(1, h(17, 15)), lop(3, h(17, 15))] })], { soTuan: 6, giaDinh: nha({ tuanDacBiet: [{ tuan: 2, loai: 'thi' }] }) });
  const ds = xepLich(yc).trangThai;
  const khoa = ds.map((t) => `${t.ma}|${t.con}|${t.ngay}|${t.noiDung}`);
  assert.equal(new Set(khoa).size, khoa.length);
});

const vanDong = (ds: Khoi[][]) => ds.filter((n) => n.some((k) => k.loaiTai === 'the_chat' && ['hoat_dong', 'nep', 'lop_ngoai'].includes(k.loai))).length;

test('B1: tuần thường có ít nhất 3 ngày vận động', () => {
  for (const l of [2, 6, 10]) {
    const kq = xepLich(yeuCau([con(l)]));
    assert.ok(vanDong(tuan(kq, `c${l}`)) >= 3, `lớp ${l}`);
  }
  const hanChe = con(4, { sucKhoe: [{ loai: 'han_che_van_dong', nguon: 'bo_me_noi' } as never] });
  assert.ok(!tatCa(xepLich(yeuCau([hanChe])), 'c4').some((k) => k.vaiTro === 'nen' && k.loaiTai === 'the_chat' && k.loai === 'hoat_dong' && /Vận động nền/.test(k.lyDo ?? '')));
});

test('B2: mục tiêu chính có hoạt động rèn ngoài buổi của đợt', () => {
  const c = con(6, { mucTieu: { dotDaHoc: [], utDaDat: [], chon: ['UT-B06'] } as never });
  const kq = xepLich(yeuCau([c], { soTuan: 12 }));
  assert.ok(kq.mucTieu[0].chinh.length);
  assert.ok(kq.keHoach[0].hoatDong.some((d) => d.vaiTro === 'ho_tro' && !d.laNep), 'không có hoạt động rèn');
});

test('B5: bài tập chia phiên theo F4, giữa hai phiên có nghỉ', () => {
  for (const [l, toiDa] of [[2, 30], [5, 40], [8, 45], [11, 45]] as const) {
    const c = con(l, { xemTruocBai: false, baiTap: { ngayHoc: 90, cuoiTuan: 90 } });
    for (const n of tuan(xepLich(yeuCau([c])), `c${l}`)) {
      const bt = n.filter((k) => k.loai === 'bai_tap');
      assert.equal(bt.reduce((s, k) => s + dai(k), 0), 90, `lớp ${l}: ${n.map((k) => `${k.tu}-${k.den} ${k.loai}`).join(', ')}`);
      assert.ok(bt.every((k) => dai(k) <= toiDa), `lớp ${l}: ${bt.map(dai)}`);
      bt.slice(1).forEach((k, i) => assert.ok(k.tu - bt[i].den >= 5));
    }
  }
});

test('B9: không tự lấy đợt trái tháng; thiếu giáo trình thì ghi nhật ký', () => {
  for (const [l, ngay] of [[12, '2027-01-04'], [9, '2027-11-01'], [6, '2027-11-01']] as const) {
    const yc: YeuCau = yeuCau([con(l)], { ngayBatDau: ngay });
    const kq = xepLich(yc);
    const mt = kq.mucTieu[0].chinh[0];
    assert.ok(mt, `lớp ${l} không có mục tiêu chính`);
    if (!mt.dot) assert.ok(JSON.stringify(kq.nhatKy).includes('chưa có đợt'), `lớp ${l}`);
    else if (l !== 9) assert.ok(!mt.dot.startsWith('THCS-L9'));
  }
});

test('biến thể cần anh chị em không xếp cho con một', () => {
  const kq = xepLich(yeuCau([con(3)], { soTuan: 12 }));
  for (let w = 0; w < 12; w++) assert.ok(!tatCa(kq, 'c3', w).some((k) => /anh chị em|em nhỏ/i.test(k.ten)));
});

test('nhiều ngày cùng một điều thì gộp một dòng; không xếp "chuẩn bị vào lớp 1" cho con đã đi học', () => {
  const kq = xepLich(yeuCau([con(12, { baiTap: { ngayHoc: 0, cuoiTuan: 0 }, thucDay: { ngayHoc: h(5, 30), ngayNghi: h(7) } })], { giaDinh: nha(), soTuan: 12 }));
  const khoa = kq.trangThai.map((t) => `${t.ma}|${t.con}|${t.tuan}|${t.noiDung.replace(/^[^:]*: /, '')}`);
  assert.equal(new Set(khoa).size, khoa.length);
  const nho = xepLich(yeuCau([con(2)], { soTuan: 12 }));
  for (let w = 0; w < 12; w++) assert.ok(!tatCa(nho, 'c2', w).some((k) => k.bienThe?.startsWith('HD05-14')));
});

test('Family bar đặt được cho tuần có cuối tuần ở nhà: không dừng giữa chừng ở mọi mức rèn luyện', () => {
  for (const [hocTap, renLuyen, thuGian] of [[20, 15, 65], [20, 40, 40], [20, 60, 20]]) {
    const yc = yeuCau([con(1), con(7)], { soTuan: 2, giaDinh: nha({ familyBar: { hocTap, renLuyen, thuGian } }) });
    assert.equal(xepLich(yc).phuongAn[0].tuan.length, 2);
  }
});

test('QD-66: phần rèn luyện từ 40% thì thêm việc và bớt giờ chơi, vẫn giữ sàn chơi', () => {
  const chay = (fb?: { hocTap: number; renLuyen: number; thuGian: number }) => tuan(xepLich(yeuCau([con(2)], { soTuan: 1, giaDinh: nha(fb ? { familyBar: fb } : {}) })), 'c2');
  const phut = (ds: Khoi[][], loai: Khoi['loai']) => ds.flat().filter((k) => k.loai === loai).reduce((s, k) => s + dai(k), 0);
  const thuong = chay(), ren = chay({ hocTap: 20, renLuyen: 40, thuGian: 40 });
  assert.ok(phut(ren, 'hoat_dong') > phut(thuong, 'hoat_dong') && phut(ren, 'choi_tu_do') < phut(thuong, 'choi_tu_do'));
  ren.forEach((ds, d) => assert.ok(phut([ds], 'choi_tu_do') >= (d < 5 ? 30 : 120), `ngày ${d}`));
  assert.equal(phut(ren, 'bai_tap'), phut(thuong, 'bai_tap'));
});

test('QD-68: nhà đặt rèn luyện cao thì mỗi ngày cuối tuần có một buổi cả nhà ra ngoài, vẫn còn ít nhất 2 giờ tự chơi', () => {
  const chay = (fb?: { hocTap: number; renLuyen: number; thuGian: number }) => tuan(xepLich(yeuCau([con(2)], { soTuan: 1, giaDinh: nha(fb ? { familyBar: fb } : {}) })), 'c2').slice(5);
  const ra = (ds: Khoi[]) => ds.filter((k) => k.ten === 'Cả nhà ra ngoài');
  for (const ds of chay({ hocTap: 20, renLuyen: 40, thuGian: 40 })) {
    assert.equal(ra(ds).length, 1);
    assert.ok(ra(ds)[0].coNguoiLon && ra(ds)[0].noiDung?.length === 1);
    assert.ok(ds.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + dai(k), 0) >= 120);
  }
  assert.ok(chay().every((ds) => !ra(ds).length));
});

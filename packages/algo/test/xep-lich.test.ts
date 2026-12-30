import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { capTuongDong, deXuatDotXuat, xepLich, type KetQua, type YeuCau } from '../src/index.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';
import { kiem, kiemNgay } from './kiem.ts';

const sach = (yc: YeuCau): KetQua => {
  const goc = JSON.stringify(yc);
  const kq = xepLich(yc);
  assert.equal(JSON.stringify(yc), goc, 'không sửa đầu vào');
  assert.deepEqual(kiem(yc, kq), []);
  return kq;
};
const khoiPal = (kq: KetQua, id: string, tuan = 0, pa = 0) => kq.phuongAn[pa].tuan[tuan].con[id].flatMap((n) => n.khoi.filter((k) => k.loai === 'hoat_dong' || k.loai === 'nep' || k.loai === 'buoi_dot'));

for (const l of [0, 1, 2, 4, 6, 8, 9, 10, 12]) {
  for (const haiBuoi of [true, false]) {
    for (const coLop of [false, true]) {
      test(`lớp ${l}, ${haiBuoi ? 'hai buổi' : 'một buổi'}, ${coLop ? 'có' : 'không'} lớp ngoài`, () => {
        const lopNgoai = coLop ? [lop(1, h(17, 15)), lop(3, h(19, 30)), lop(5, h(9), { loai: 'tap_luyen', ten: 'Bơi', bienThe: 'HD01-06:hoc' })] : [];
        const kq = sach(yeuCau([con(l, { haiBuoi, lopNgoai })]));
        assert.equal(kq.phuongAn.length, 2);
        if (l > 0) assert.ok(kq.mucTieu[0].chinh.length >= 1 && kq.mucTieu[0].cauPal, 'tự lấy mục tiêu');
        assert.ok(khoiPal(kq, `c${l}`).length > 0);
      });
    }
  }
}

test('chế độ trông: tự ở nhà cả chiều và người trông', () => {
  for (const cheDo of ['tu_o_nha', 'nguoi_trong'] as const) {
    for (const l of [2, 6, 10]) sach(yeuCau([con(l, { haiBuoi: false })], { giaDinh: nha({ khuAnToan: false }, cheDo) }));
  }
  const tuLo = nha({ trong: Array.from({ length: 7 }, () => [{ tu: 0, den: 1440, cheDo: 'tu_o_nha' as const }]) });
  sach(yeuCau([con(4)], { giaDinh: tuLo }));
});

test('2 và 3 con, trùng giờ đưa đón', () => {
  const a = con(2, { lopNgoai: [lop(1, h(17, 30), { ten: 'Vẽ' })] });
  const b = con(6, { lopNgoai: [lop(1, h(17, 30), { ten: 'Anh văn', diaDiem: 'noi_khac' })] });
  const kq = sach(yeuCau([a, b]));
  const t = kq.trangThai.find((x) => x.ma === 'trung_dua_don')!;
  assert.equal(t.phuongAn!.length, 2);
  sach(yeuCau([con(0), con(4), con(9)]));
});

test('chưa biết di chuyển thì tạm tính 15 phút mỗi chiều và nhắc bố mẹ (QD-85)', () => {
  const c = con(2, { diTruong: null, lopNgoai: [lop(2, h(17, 30), { diDen: null, diVe: null })] });
  const kq = sach(yeuCau([c]));
  assert.equal(kq.kiem.ketQua, 'du_voi_gia_dinh');
  assert.ok(kq.kiem.cauHoiTiep.some((x) => /mất khoảng bao lâu/.test(x)));
  const nhac = kq.trangThai.filter((x) => x.ma === 'di_lai_tam_tinh');
  assert.equal(nhac.length, 1, 'mỗi con một dòng nhắc');
  assert.match(nhac[0].noiDung, /trường và lớp/);
  const n = kq.phuongAn[0].tuan[0].con[c.id][2].khoi, tim = (loai: string) => n.findIndex((k) => k.loai === loai);
  for (const i of [tim('truong') - 1, tim('lop_ngoai') - 1, tim('lop_ngoai') + 1]) { assert.equal(n[i].loai, 'di_chuyen'); assert.equal(n[i].den - n[i].tu, 15); assert.match(n[i].lyDo!, /Tạm tính/); }
  assert.ok(!n.some((k) => k.loai === 'khoa'));
});

test('học thêm sát giờ tan trường: giữ lớp, có trạng thái phục hồi', () => {
  const c = con(2, { truong: Array(5).fill({ vao: h(7, 30), ra: h(16) }).concat([null, null]), lopNgoai: [lop(0, h(16, 20))] });
  const kq = sach(yeuCau([c]));
  assert.ok(kq.trangThai.some((x) => x.ma === 'thieu_phuc_hoi'));
  assert.ok(kq.phuongAn[0].tuan[0].con.c2[0].khoi.some((k) => k.loai === 'lop_ngoai'));
});

test('sức khỏe chỉ nhận từ bố mẹ; con không thích', () => {
  const c = con(4, {
    sucKhoe: [{ loai: 'chan_thuong', vung: 'co_chan', nguon: 'bo_me_noi' }, { loai: 'han_che_van_dong', nguon: 'con_noi' }],
    khongThich: ['HD02-03', 'HD05-01'],
  });
  const kq = sach(yeuCau([c]));
  assert.ok(kq.nhatKy.lyDo.some((x) => x.includes('không do bố mẹ khai')));
  sach(yeuCau([con(8, { sucKhoe: [{ loai: 'han_che_van_dong', nguon: 'bo_me_noi' }], dieuKienTranh: ['di_ung_long_dong_vat'] })]));
});

test('ngủ đặt dưới ngưỡng cứng bị nâng lên, có trạng thái', () => {
  const gd = nha({ familyBar: { ngu: { ngayHoc: 300, ngayNghi: 600 } } });
  const kq = sach(yeuCau([con(12, { lopNgoai: [lop(0, h(20, 30))] })], { giaDinh: gd }));
  assert.ok(kq.trangThai.some((x) => x.ma === 'ngu_duoi_nguong' && x.muc === 'do'));
});

test('kế hoạch 12 tuần có Tết: tuần nghỉ chỉ giữ nếp, cộng tuần cuối; đợt đánh số liên tục', () => {
  const kq = sach(yeuCau([con(3)], { soTuan: 12, giaDinh: nha({ tuanDacBiet: [{ tuan: 5, loai: 'nghi_tet' }, { tuan: 8, loai: 'thi' }] }) }));
  assert.equal(kq.phuongAn[0].tuan.length, 13);
  assert.deepEqual(kq.keHoach[0].tuanNghi, [5]);
  assert.ok(khoiPal(kq, 'c3', 5).every((k) => k.loai === 'nep'));
  const buoi = kq.phuongAn[0].tuan.flatMap((_, w) => khoiPal(kq, 'c3', w).flatMap((k) => (k.dot ? [k.dot.buoi] : [])));
  assert.deepEqual(buoi, buoi.map((_, i) => i + 1));
  assert.ok(buoi.length >= 1 && buoi.length <= 8);
  const k = kq.keHoach[0];
  assert.equal(Object.keys(k.doPhuTruCot).length, 7);
  for (const [t, ds] of Object.entries(k.doPhuTruCot)) assert.ok(ds.length || k.truCotTrong.some((x) => x.truCot === t), t);
});

test('phương án nhẹ bớt mức 4–5, giữ đợt và nếp; tuần đầu thi chọn sẵn nhẹ', () => {
  const kq = sach(yeuCau([con(7, { thich: ['HD02-03:vua'] })], { giaDinh: nha({ tuanDacBiet: [{ tuan: 0, loai: 'thi' }] }) }));
  assert.equal(kq.chonSan, 'nhe');
  assert.ok(khoiPal(kq, 'c7', 1, 1).every((k) => k.loai !== 'hoat_dong' || k.uuTien! < 4));
});

test('tài khoản không subscribe', () => {
  const kq = xepLich(yeuCau([con(2, { diTruong: null })], { taiKhoan: 'khong' }));
  assert.equal(kq.phuongAn.length, 0);
  assert.equal(kq.mucTieu.length, 1);
  assert.ok(kq.trangThai.length > 0);
});

test('bố mẹ muốn ngắn hơn đợt thì có hai gói; bỏ đợt thì không có buổi đợt', () => {
  const kq = sach(yeuCau([con(2, { mucTieu: { dotDaHoc: [], utDaDat: [], soTuanMongMuon: 4 } })]));
  assert.ok(kq.keHoach[0].haiGoi);
  const bo = sach(yeuCau([con(2, { mucTieu: { dotDaHoc: [], utDaDat: [], dot: 'bo' } })]));
  assert.ok(khoiPal(bo, 'c2').every((k) => k.loai !== 'buoi_dot'));
});

test('đợt kế hoạch đang chạy thì không thêm việc trùng', () => {
  const kq = sach(yeuCau([con(3, { mucTieu: { dotDaHoc: [], utDaDat: [], boMe: ['UT-B03'] }, thich: ['HD05-08:mac_dinh'] })]));
  assert.ok(khoiPal(kq, 'c3').every((k) => !/^HD05-(08|25)/.test(k.bienThe ?? '')));
  assert.ok(kq.deSau.some((x) => x.bienThe?.startsWith('HD05-08')));
});

test('lựa chọn: tối đa 2 gần giống và 1 khác hơn', () => {
  const kq = sach(yeuCau([con(4, { thich: ['HD02-03:vua'] })]));
  const ds = kq.phuongAn[0].tuan[0].con.c4.flatMap((n) => n.khoi.filter((k) => k.loai === 'hoat_dong'));
  assert.ok(ds.length);
  for (const k of ds) {
    assert.ok(k.luaChon!.filter((x) => x.kieu === 'gan_giong').length <= 2);
    assert.ok(k.luaChon!.filter((x) => x.kieu === 'khac_hon').length <= 1);
  }
  assert.ok(ds.some((k) => k.luaChon!.length === 3));
});

test('cùng đầu vào cùng đầu ra; 2 con 12 tuần dưới 300 ms', () => {
  const yc = yeuCau([con(2, { lopNgoai: [lop(1, h(17, 30))] }), con(6)], { soTuan: 12 });
  const a = xepLich(yc);
  // Lấy lần nhanh nhất trong ba lần: các file test chạy song song nên một lần đo lẻ dính cả thời gian chờ CPU.
  const ms = Math.min(...[1, 2, 3].map(() => { const bd = performance.now(); xepLich(yc); return performance.now() - bd; }));
  console.log(`2 con, 12 tuần: ${ms.toFixed(0)} ms`);
  assert.ok(ms < 300, `${ms} ms`);
  assert.equal(JSON.stringify(a), JSON.stringify(xepLich(yc)));
});

test('cấp tương đồng khớp cap-tuong-dong.py', () => {
  const py = fileURLToPath(new URL('../../../app-design-document/Database-design-document/ai-data-gen/cap-tuong-dong.py', import.meta.url));
  for (const goc of ['HD02-03:vua', 'HD01-01:mac_dinh', 'HD03-03:so', 'HD05-02:mac_dinh', 'HD06-05:chau']) {
    const ra = spawnSync('python3', ['-I', py, goc], { encoding: 'utf8' });
    if (ra.error) return;
    assert.equal(ra.status, 0, ra.stderr);
    let so = 0;
    for (const dong of ra.stdout.split('\n')) {
      const m = dong.match(/^([1-7]) {2}(\S+)/);
      if (m) { assert.equal(capTuongDong(goc, m[2]), Number(m[1]), `${goc} ${m[2]}`); so++; }
    }
    assert.ok(so > 100);
  }
});

test('đột xuất: lớp nghỉ, mưa, ốm, về sớm, về muộn', () => {
  const c = con(4, { lopNgoai: [lop(1, h(17, 15))], thich: ['HD01-19:mac_dinh'] });
  const yc = yeuCau([c]);
  const kq = sach(yc);
  const ngay = kq.phuongAn[0].tuan[0].con.c4[1];
  const goc = JSON.stringify([yc, ngay]);
  const cac = [
    { loai: 'lop_nghi', lopId: c.lopNgoai[0].id, tuGio: h(16) }, { loai: 'mua', tuGio: h(16) }, { loai: 'om', tuGio: h(16) },
    { loai: 've_som', tuGio: h(14), ve: h(14, 20) }, { loai: 've_muon', tuGio: h(16, 30), ve: h(17) },
  ] as const;
  for (const su of cac) {
    const r = deXuatDotXuat(yc, ngay, { con: 'c4', ngay: 1, ...su });
    assert.equal(r.canDuyet, true);
    let den = 0;
    for (const k of r.ngayMoi.khoi) { assert.ok(k.tu === den && k.den > k.tu, `${su.loai} ${k.ten} ${k.tu} ${den}`); den = k.den; }
    assert.equal(den, 1440);
    assert.ok(r.thayDoi.length && r.lyDo);
    if (su.loai === 'lop_nghi') {
      assert.ok(!r.ngayMoi.khoi.some((k) => k.loai === 'lop_ngoai'));
      const bt = (n: typeof ngay) => n.khoi.find((k) => k.loai === 'bai_tap')!.tu;
      assert.ok(bt(r.ngayMoi) <= bt(ngay));
      assert.deepEqual(kiemNgay(yc, { ...c, lopNgoai: [] }, r.ngayMoi, kq, 'thuong'), []);
    }
    if (su.loai === 'om') assert.ok(!r.ngayMoi.khoi.some((k) => ['hoat_dong', 'lop_ngoai', 'buoi_dot'].includes(k.loai) && k.den > h(16)));
  }
  assert.equal(JSON.stringify([yc, ngay]), goc);
});

test('quét nhiều tổ hợp: tuổi, giờ học, lớp ngoài, di chuyển, chế độ trông', () => {
  const lech: string[] = [];
  let i = 0;
  for (const l of [0, 1, 3, 5, 6, 9, 11, 12]) {
    for (const gio of [h(17), h(18, 15), h(19, 45)]) {
      for (const cheDo of ['bo_me', 'nguoi_trong', 'tu_o_nha'] as const) {
        i++;
        const c = con(l, {
          haiBuoi: i % 2 === 0, diTruong: i % 7 === 0 ? null : [0, 10, 40][i % 3],
          lopNgoai: [lop(i % 5, gio, { diDen: i % 11 === 0 ? null : 20 }), lop((i + 1) % 5, gio), lop(5, h(10))],
          thich: i % 4 === 0 ? ['HD03-03:tu_do'] : [], dangChay: i % 3 === 0 ? [{ bienThe: 'HD02-03:vua', soBuoiDaLam: 2 }] : [],
          hoiTham: i % 5 === 0 ? { 2: 'rat_met' } : undefined,
          baiTap: { ngayHoc: [0, 45, 100][i % 3], cuoiTuan: 60 },
        });
        const yc = yeuCau([c], { soTuan: i % 6 === 0 ? 12 : 2, giaDinh: nha({ mucChi: (i % 4) as 0 | 1 | 2 | 3, choTrongNha: i % 5, coSanChoi: i % 2 === 0 }, cheDo), tuyChon: { ngayMua: [1, 5] } });
        lech.push(...kiem(yc, xepLich(yc)).map((x) => `#${i} lớp ${l}: ${x}`));
      }
    }
  }
  for (const tuoi of [0, 1, 2, 3]) {
    const yc = yeuCau([con(0, { tuoi })]);
    lech.push(...kiem(yc, xepLich(yc)));
  }
  assert.deepEqual(lech.slice(0, 15), []);
});

test('hoạt động đang chạy giữ ở mức 3; ngày mưa không còn khối ngoài trời', () => {
  const yc = yeuCau([con(4, { dangChay: [{ bienThe: 'HD02-03:vua', soBuoiDaLam: 4 }] })], { tuyChon: { ngayMua: [5, 6] } });
  const kq = sach(yc);
  assert.ok(khoiPal(kq, 'c4').some((k) => k.bienThe === 'HD02-03:vua' && k.uuTien === 3));
  for (const d of [5, 6]) assert.ok(kq.phuongAn[0].tuan[0].con.c4[d].khoi.every((k) => k.diaDiem !== 'noi_khac' || (k.loai !== 'hoat_dong' && k.loai !== 'nep')));
});

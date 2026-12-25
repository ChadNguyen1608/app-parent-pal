/** D-107: kế hoạch hai tháng, mốc, ngân sách, cuối tuần, buổi học vừa sức. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { xepLich } from '../src/index.ts';
import { con, nha, yeuCau } from './ho-so.ts';
import type { Khoi } from '../src/types.ts';
const mot = (them = {}, gd = {}) => xepLich(yeuCau([con(2, them)], { soTuan: 8, giaDinh: nha({ mucChi: 1, ...gd }) }));
const khoi = (k: any): Khoi[] => k.phuongAn[0].tuan.flatMap((t: any) => Object.values(t.con).flat().flatMap((n: any) => n.khoi));
test('mốc: 8 tuần có 4 mốc, mốc cuối ở tuần 8, mốc nào cũng có dấu hiệu', () => {
  const m = mot().keHoach[0].moc;
  assert.deepEqual(m.map((x) => x.tuan), [1, 3, 5, 7]);
  assert.equal(m[3].loai, 'ket_thuc');
  for (const x of m) assert.ok(x.dauHieu.length >= 1 && x.neuChua);
});
test('ngân sách: con thích cờ vua thì đề xuất mua bộ cờ và vẫn xếp; không vượt ngân sách tháng', () => {
  const k = mot({ thich: ['HD02-03:vua'] }, { nganSachThang: 1000 });
  assert.ok(k.muaSam.some((m) => m.mon === 'Bộ cờ vua' && m.trongNganSach && m.soThich));
  assert.ok(khoi(k).some((x) => x.bienThe === 'HD02-03:vua'));
  assert.ok(k.trangThai.some((t) => t.ma === 'de_xuat_mua' && /cờ vua/.test(t.noiDung)));
  for (const t of k.nganSach!.thang) assert.ok(t.chi[1] <= 1000);
});
test('ngân sách bằng 0: vẫn nói nên mua nhưng không xếp cờ; đã có bộ cờ thì xếp và không nhắc mua', () => {
  const k = mot({ thich: ['HD02-03:vua'] }, { nganSachThang: 0 });
  assert.ok(k.trangThai.some((t) => t.ma === 'de_xuat_mua' && /vượt mức chi/.test(t.noiDung)));
  assert.ok(!khoi(k).some((x) => x.bienThe === 'HD02-03:vua'));
  const co = mot({ thich: ['HD02-03:vua'] }, { nganSachThang: 0, doDaCo: ['HD02-03'] });
  assert.ok(khoi(co).some((x) => x.bienThe === 'HD02-03:vua') && !co.trangThai.some((t) => t.ma === 'de_xuat_mua'));
});
test('lớp 2 không bị xếp tranh biện 45 phút; cuối tuần có hai khoảng tự chơi liền ít nhất 45 phút', () => {
  const k = mot();
  assert.ok(!khoi(k).some((x) => x.bienThe === 'HD02-07:mac_dinh'));
  for (const d of [5, 6]) {
    const ds = Object.values(k.phuongAn[0].tuan[0].con)[0][d].khoi.filter((x) => x.loai === 'choi_tu_do' && x.den - x.tu >= 45);
    assert.ok(ds.some((x) => x.tu < 690) && ds.some((x) => x.tu >= 690 && x.tu < 1080));
  }
});

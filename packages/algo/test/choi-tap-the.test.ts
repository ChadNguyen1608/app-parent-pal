/** QD-68: hoạt động tập thể cùng bố mẹ cuối tuần. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xepLich, type GiaDinh, type KetQua } from '../src/index.ts';
import { con, nha, yeuCau } from './ho-so.ts';

const tapThe = (kq: KetQua, w: number, id = 'c2') => kq.phuongAn[0].tuan[w].con[id].flatMap((n) => n.khoi.filter((k) => /^(Cả nhà|Cùng người thân): /.test(k.ten)).map((k) => ({ ...k, ngay: n.ngay })));
const vang = (them: Partial<GiaDinh> = {}) => { const g = nha(them); g.trong[5] = g.trong[6] = [{ tu: 0, den: 1440, cheDo: 'nguoi_trong' }]; return g; };

test('mỗi cuối tuần có 1–2 việc tập thể 40–60 phút cùng bố mẹ, đổi trò theo tuần, còn đủ 2 giờ tự chơi', () => {
  const kq = xepLich(yeuCau([con(2)]));
  for (const t of kq.phuongAn[0].tuan) {
    const ds = tapThe(kq, t.tuan);
    assert.ok(ds.length >= 1 && ds.length <= 2);
    for (const k of ds) assert.ok(k.den - k.tu >= 40 && k.den - k.tu <= 60 && k.ngay >= 5 && k.ten.startsWith('Cả nhà: ') && k.coNguoiLon);
    for (const n of t.con.c2.slice(5)) assert.ok(n.khoi.filter((k) => k.loai === 'choi_tu_do').reduce((s, k) => s + k.den - k.tu, 0) >= 120);
  }
  assert.notDeepEqual(tapThe(kq, 0).map((k) => k.ten), tapThe(kq, 1).map((k) => k.ten));
  assert.deepEqual(kq.hoiMoiTuan, []);
  assert.ok(kq.giaDinh.some((x) => x.truong === 'choiTapThe'));
});

test('bố mẹ không cố định được: xếp thay thế và hỏi mỗi tuần; tuần nhận lời thì đổi đúng ngày đó', () => {
  const kq = xepLich(yeuCau([con(2)], { giaDinh: vang({ choiTapThe: 'hoi_moi_tuan', tuanChoiTapThe: [{ tuan: 1, ngay: [6] }] }) }));
  assert.equal(kq.hoiMoiTuan.length, 4);
  assert.ok(tapThe(kq, 0).length && tapThe(kq, 0).every((k) => k.ten.startsWith('Cùng người thân: ')));
  for (const k of tapThe(kq, 1)) assert.equal(k.ten.startsWith('Cả nhà: '), k.ngay === 6);
  assert.deepEqual(kq.hoiMoiTuan[1].daDuoc, [6]);
  assert.match(kq.hoiMoiTuan[0].cau, /Cuối tuần này bố mẹ chơi cùng con được không/);
});

test('bố mẹ vắng cả cuối tuần mà chưa nói gì thì vẫn hỏi mỗi tuần, không ghi là cả nhà', () => {
  const kq = xepLich(yeuCau([con(2)], { giaDinh: vang() }));
  assert.equal(kq.hoiMoiTuan.length, 4);
  assert.ok(kq.phuongAn[0].tuan.every((t) => tapThe(kq, t.tuan).every((k) => !k.ten.startsWith('Cả nhà'))));
});

test('nhà nhiều con chơi chung một khung, chọn trò hợp cả hai tuổi', () => {
  const kq = xepLich(yeuCau([con(1), con(8)]));
  const [a, b] = ['c1', 'c8'].map((id) => tapThe(kq, 0, id));
  assert.ok(a.length);
  assert.deepEqual(a.map((k) => [k.ngay, k.tu, k.ten]), b.map((k) => [k.ngay, k.tu, k.ten]));
});

test('bố mẹ vắng cuối tuần nhưng có mặt buổi tối: họp gia đình dời sang tối trong tuần', () => {
  const hop = xepLich(yeuCau([con(2)], { giaDinh: vang({ choiTapThe: 'hoi_moi_tuan' }) })).phuongAn[0].tuan[0].con.c2.filter((n) => n.khoi.some((k) => k.bienThe?.startsWith('HD05-12')));
  assert.equal(hop.length, 1);
  assert.ok(hop[0].ngay < 5);
});

test('trước và sau giờ chơi tập thể nghỉ ít nhất 15 phút', () => {
  for (const lop of [1, 4, 7]) for (const d of [5, 6]) {
    const ks = xepLich(yeuCau([con(lop)])).phuongAn[0].tuan[0].con[`c${lop}`][d].khoi;
    const tt = ks.find((k) => k.ten.startsWith('Cả nhà: '))!;
    assert.ok(!ks.some((k) => k.loai === 'hoat_dong' && k.tu < tt.den + 15 && k.den + 15 > tt.tu), `lớp ${lop} ngày ${d}`);
  }
});

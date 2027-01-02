/** QD-94: môn dài (trên 16 buổi) không mở trong năm học, để dành cho hè với nhịp 2–3 buổi mỗi tuần. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { monDai } from '../src/du-lieu.ts';
import { lichNam } from '../src/index.ts';
import { chonMucTieuKem } from '../src/muc-tieu-kem.ts';
import { con, nha, yeuCau } from './ho-so.ts';

test('nhận ra môn dài theo số buổi của giáo án', () => {
  assert.deepEqual(monDai('HD02-03:vua'), { soBuoi: 32, nhipHe: 3 });
  assert.equal(monDai('HD01-01:mac_dinh'), undefined);
});

test('con thích cờ vua: năm học không lấy làm mục tiêu kèm, hè thì có và 3 buổi mỗi tuần', () => {
  const c = con(4, { thich: ['HD02-03:vua'] });
  for (const ngay of ['2026-10-05', '2027-02-22']) assert.ok(!chonMucTieuKem(c, nha(), ngay).some((m) => m.maHd === 'HD02-03'), ngay);
  const he = chonMucTieuKem(c, nha(), '2027-06-07').find((m) => m.maHd === 'HD02-03');
  assert.equal(he?.nhip, 3);
  assert.equal(he?.cuoiTuan, false);
  assert.match(he!.lyDo, /32 buổi nên học hè/);
});

test('lịch năm: mọi tuần hè có đủ 3 buổi cờ vua', () => {
  const x = lichNam({ ...yeuCau([con(4, { thich: ['HD02-03:vua'] })]), ngayBatDau: '2026-09-14' }), id = Object.keys(x.loTrinh)[0];
  const he = x.tuan.filter((t) => t.loai === 'he' && x.doan[t.doan].kem[id].some((m) => m.maHd === 'HD02-03'));
  assert.ok(he.length >= 10, `${he.length} tuần hè có cờ vua`);
  for (const t of he) assert.ok(t.con[id].flatMap((n) => n.khoi).filter((k) => k.bienThe === 'HD02-03:vua').length >= 3, t.bd);
  const nam = x.doan.filter((d) => x.tuan[d.tu].loai !== 'he').flatMap((d) => d.kem[id]);
  assert.ok(!nam.some((m) => m.maHd === 'HD02-03'));
});

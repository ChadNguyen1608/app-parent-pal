/** BẢN THỬ: dùng điểm bài test Thân-03, Thân-04 khi chọn hoạt động (chờ duyệt, D-90). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { xepLich } from '../src/index.ts';
import { kho } from '../src/du-lieu.ts';
import type { HoSoCon } from '../src/types.ts';
import { con, nha, yeuCau } from './ho-so.ts';

const CMP = ['CMP-0001', 'CMP-0002', 'CMP-0003', 'CMP-0004', 'CMP-0005', 'CMP-0006', 'CMP-0007', 'CMP-0008'];
const deu = (x: number) => Object.fromEntries(CMP.map((m) => [m, x]));
const LOP = [1, 3, 5, 7, 9, 11];
const chay = (lop: number, diemThan?: Record<string, number>, them: Partial<HoSoCon> = {}) => {
  const c = { ...con(lop), ...them, ...(diemThan ? { diemThan } : {}) };
  return { kq: xepLich(yeuCau([c], { soTuan: 4, giaDinh: nha({ coSanChoi: true, khuAnToan: true, choTrongNha: 12 }) })), id: c.id };
};
const viec = ({ kq, id }: ReturnType<typeof chay>, loc: (cs: Set<string>, vai?: string) => boolean) =>
  kq.phuongAn[0].tuan.flatMap((t) => t.con[id].flatMap((n) => n.khoi.filter((k) => k.loai === 'hoat_dong' && k.bienThe && loc(kho().compChinh.get(k.bienThe.split(':')[0]) ?? new Set(), k.vaiTro)))).length;
const than = (cs: Set<string>) => CMP.some((m) => cs.has(m));

test('không có điểm, hoặc mọi điểm ở mức giữa, thì lịch y như trước', () => {
  for (const l of LOP) assert.deepEqual(chay(l, deu(3)).kq.phuongAn, chay(l).kq.phuongAn);
});

test('đạt tốt hết: app không thêm việc rèn lại, vẫn đủ 3 ngày vận động', () => {
  for (const l of LOP) {
    const x = chay(l, deu(5));
    assert.equal(viec(x, (cs, vai) => than(cs) && vai === 'kham_pha'), 0);
    assert.equal(x.kq.trangThai.filter((t) => t.ma === 'thieu_van_dong').length, 0);
    assert.ok(viec(x, than) <= viec(chay(l), than), `lớp ${l}`);
  }
});

test('chưa đạt một phần: phần đó có đủ buổi hơn', () => {
  for (const m of ['CMP-0005', 'CMP-0006', 'CMP-0007']) for (const l of [3, 5, 7, 9])
    assert.ok(viec(chay(l, { ...deu(3), [m]: 1 }), (cs) => cs.has(m)) >= 8, `${m} lớp ${l}`);
});

test('việc con thích vẫn giữ dù phần đó đã đạt tốt', () => {
  const x = chay(8, deu(5), { thich: ['HD01-01:mac_dinh'] });
  assert.ok(x.kq.phuongAn[0].tuan[0].con[x.id].some((n) => n.khoi.some((k) => k.bienThe === 'HD01-01:mac_dinh')));
});

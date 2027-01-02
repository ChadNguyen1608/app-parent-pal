/** D-126, QD-89: các môn tập trong nhà. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { xepLich } from '../src/index.ts';
import { thuTuBienThe } from '../src/loc-cung.ts';
import { kho } from '../src/du-lieu.ts';
import { con, nha, yeuCau } from './ho-so.ts';

const MOI = ['HD01-21', 'HD01-22', 'HD01-23', 'HD01-24'], dau = (c: ReturnType<typeof con>, g: ReturnType<typeof nha>, m: string) => thuTuBienThe(c, g, m).map((u) => u.bt.ma);

test('túi khí chỉ xếp khi nhà đã có túi và con từ 8 tuổi; có rồi thì đứng trước đấm gió', () => {
  const c = { ...con(5), tuoi: 10 }, g = nha({ choTrongNha: 12 });
  assert.deepEqual(dau(c, g, 'HD01-23'), ['HD01-23:dam_gio']);
  for (const m of ['HD01-23', 'HD01-23:tui_khi']) assert.deepEqual(dau(c, nha({ doDaCo: [m] }), 'HD01-23'), ['HD01-23:tui_khi', 'HD01-23:dam_gio']);
  assert.deepEqual(dau({ ...con(1), tuoi: 7 }, nha({ doDaCo: ['HD01-23'] }), 'HD01-23'), ['HD01-23:dam_gio']);
});

test('nhà hẹp, không ra ngoài được: con yếu sức bền và phản xạ vẫn có buổi', () => {
  for (const l of [3, 6, 8, 11]) {
    const c = { ...con(l), diemThan: { 'CMP-0001': 1.5, 'CMP-0004': 1.5 } };
    const kq = xepLich(yeuCau([c], { soTuan: 4, giaDinh: nha({ coSanChoi: false, khuAnToan: false, choTrongNha: 3 }) }));
    const n = (m: string) => kq.phuongAn[0].tuan.flatMap((t) => t.con[c.id].flatMap((d) => d.khoi)).filter((k) => k.bienThe && kho().compChinh.get(k.bienThe.split(':')[0])?.has(m)).length;
    assert.ok(n('CMP-0001') >= 4, `lớp ${l} sức bền ${n('CMP-0001')}`); assert.ok(n('CMP-0004') >= 4, `lớp ${l} nhanh nhẹn ${n('CMP-0004')}`);
  }
});

test('mỗi môn mới có đủ trường để xếp lịch và cảnh báo an toàn', () => {
  for (const m of MOI) for (const b of kho().theoHd.get(m)!) assert.ok(b.s_min >= 10 && b.s_max >= b.s_min && b.space > 0 && b.contra && b.loai_tai === 'the_chat', b.ma);
});

/** Thử chính bộ kiểm: lấy lịch đạt, làm hỏng từng chỗ, bộ kiểm phải bắt được. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { xepLich } from '../../algo/src/index.ts';
import type { KetQua, Khoi } from '../../algo/src/types.ts';
import { kiem } from '../src/kiem.ts';
import { caBatBuoc, phuCap, rng } from '../src/sinh.ts';

const ca = caBatBuoc().find((c) => c.ten.startsWith('Định hướng giao tiếp'))!;
const goc = xepLich(ca.yc);
const cung = (k: KetQua) => new Set(kiem(ca.yc, k).filter((l) => l.muc === 'cung').map((l) => l.ma));
const hong = (f: (k: KetQua) => void) => { const k = structuredClone(goc); f(k); return cung(k); };
const tuan0 = (k: KetQua) => k.phuongAn[0].tuan[0].con.c1;
const timKhoi = (k: KetQua, dk: (x: Khoi) => boolean): [Khoi[], number] => { for (const g of tuan0(k)) { const i = g.khoi.findIndex(dk); if (i >= 0) return [g.khoi, i]; } throw new Error('không thấy khối để thử'); };

test('lịch gốc không có lỗi cứng', () => assert.deepEqual([...cung(goc)], []));
const thu: [string, string, (k: KetQua) => void][] = [
  ['chồng giờ', 'K01', (k) => { tuan0(k)[0].khoi[1].tu -= 5; }],
  ['thiếu phút cuối ngày', 'K01', (k) => { tuan0(k)[0].khoi.pop(); }],
  ['hoạt động sai tuổi', 'K03', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'hoat_dong'); K[i].bienThe = 'HD01-14:gym'; }],
  ['cắt ngắn buổi', 'K12', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'hoat_dong'); K[i + 1].tu = K[i].tu + 5; K[i].den = K[i].tu + 5; }],
  ['ngủ dưới ngưỡng', 'K04', (k) => { const K = tuan0(k)[0].khoi; const n = K[K.length - 1]; n.tu = 1435; K[K.length - 2].den = 1435; const S = tuan0(k)[1].khoi; S[0].den = 180; S[1].tu = 180; }],
  ['bỏ giờ trường', 'K23', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'truong'); K[i].loai = 'choi_tu_do'; }],
  ['bỏ lớp ngoài', 'K23', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'lop_ngoai'); K[i].loai = 'choi_tu_do'; }],
  ['bỏ bữa', 'K10', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'an'); K[i].loai = 'choi_tu_do'; }],
  ['không phục hồi sau trường', 'K07', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'phuc_hoi'); K[i].loai = 'hoat_dong'; K[i].bienThe = 'HD02-14:mac_dinh'; K[i].loaiTai = 'dau_oc'; K[i].honHop = [90, 10, 0]; }],
  ['mất mục tiêu', 'K16', (k) => { k.mucTieu[0].chinh = []; }],
  ['báo thừa buổi', 'K17', (k) => { k.keHoach[0].tuan[0].xep += 5; }],
  ['từ cấm trong lý do', 'K25', (k) => { const [K, i] = timKhoi(k, (x) => x.loai === 'hoat_dong'); K[i].lyDo = 'Con nhút nhát nên…'; }],
];
for (const [ten, ma, f] of thu) test(`bắt được: ${ten}`, () => assert.ok(hong(f).has(ma), `không thấy ${ma}, có ${[...hong(f)]}`));
test('mảng phủ cặp đủ và rng ổn định', () => { assert.ok(phuCap().length < 90); assert.equal(rng(1)(), rng(1)()); });

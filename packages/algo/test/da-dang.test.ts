import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xepLich, type Khoi, type KetQua, type YeuCau } from '../src/index.ts';
import { kho } from '../src/du-lieu.ts';
import { con, h, lop, nha, yeuCau } from './ho-so.ts';

const pa = (kq: KetQua) => kq.phuongAn.find((p) => p.ten === 'can_bang')!;
const tuan = (kq: KetQua, id: string, w = 0): Khoi[][] => pa(kq).tuan[w].con[id].map((n) => n.khoi);
const tatCa = (kq: KetQua, id: string, w = 0) => tuan(kq, id, w).flat();
const goc = (ma: string) => ma.split(':')[0];
const hd = (ds: Khoi[]) => ds.filter((k) => k.loai === 'hoat_dong');
/** 60 gia đình khác nhau ở mã con và ngày bắt đầu. */
const nhieuNha = (l: number) => Array.from({ length: 60 }, (_, i) => {
  const c = { ...con(l), id: `tre${i}` };
  return { c, kq: xepLich(yeuCau([c], { ngayBatDau: `2027-03-${String(1 + (i % 28)).padStart(2, '0')}` })) };
});

// Chỉ đo ngày học. Cuối tuần từ lớp 7 còn lặp nhiều vì kho chưa ghi tuổi hợp nhất (chỉ 16–19 hoạt động được coi là hợp); có cột đó thì đo cả tuần.
test('đa dạng: cùng hồ sơ cho cùng lịch; nhiều nhà thì khám phá không dồn vào một hoạt động', () => {
  for (const l of [2, 8]) {
    const ds = nhieuNha(l);
    const dem = new Map<string, number>();
    const ngayHoc = (kq: KetQua, id: string) => kq.phuongAn[0].tuan[0].con[id].slice(0, 5).flatMap((n) => n.khoi);
    for (const { c, kq } of ds) for (const m of new Set(hd(ngayHoc(kq, c.id)).filter((k) => k.vaiTro === 'kham_pha').map((k) => goc(k.bienThe!)))) dem.set(m, (dem.get(m) ?? 0) + 1);
    const max = Math.max(...dem.values()) / ds.length;
    assert.ok(max <= 0.4, `lớp ${l}: ${[...dem].sort((a, b) => b[1] - a[1]).slice(0, 3)}`);
  }
  const yc = yeuCau([con(5)]);
  assert.deepEqual(xepLich(structuredClone(yc)), xepLich(structuredClone(yc)));
});

test('đa dạng: THPT không được đề xuất hoạt động cho trẻ nhỏ khi còn loại hợp hơn', () => {
  for (const { c, kq } of nhieuNha(11).slice(0, 15)) {
    for (const k of hd(tatCa(kq, c.id)).filter((x) => x.vaiTro === 'kham_pha' && x.loaiTai !== 'the_chat')) assert.ok((kho().bienThe.get(k.bienThe!)!.tuoi_tu ?? 0) >= 5, k.ten);
  }
});

test('đa dạng: chặng sau đổi nhóm khám phá', () => {
  const kq = xepLich(yeuCau([con(8)], { soTuan: 12 }));
  const nhom = [0, 4, 8].map((w) => hd(tatCa(kq, 'c8', w)).filter((k) => k.vaiTro === 'kham_pha').map((k) => kho().bienThe.get(k.bienThe!)!.group).sort().join());
  assert.ok(new Set(nhom).size >= 2, nhom.join(' / '));
});

test('sở thích: đổi biến thể cùng gốc trước; không được thì ghi lý do thật', () => {
  const thich = xepLich(yeuCau([con(3, { thich: ['HD02-03:vua'] })]));
  assert.ok(hd(tatCa(thich, 'c3')).some((k) => goc(k.bienThe!) === 'HD02-03'));
  const ngheo = xepLich(yeuCau([con(3, { thich: ['HD02-03:vua'] })], { giaDinh: nha({ mucChi: 0 }) }));
  assert.ok(ngheo.deSau.some((d) => d.bienThe?.startsWith('HD02-03') && /mức chi/.test(d.lyDo)));
});

test('mục tiêu: hoạt động rèn chính không bị gắn "khám phá"', () => {
  const c = con(6, { mucTieu: { dotDaHoc: [], utDaDat: [], boMe: ['UT-B06'] } });
  const kq = xepLich(yeuCau([c], { soTuan: 12 }));
  const yt = new Set(kho().ut.get('UT-B06')!.yeu_to);
  for (const d of kq.keHoach[0].hoatDong) {
    if (d.vaiTro !== 'kham_pha' || !d.bienThe) continue;
    assert.ok(![...(kho().primary.get(goc(d.bienThe)) ?? [])].some((y) => yt.has(y)), d.ten);
  }
  assert.ok(kq.keHoach[0].hoatDong.some((d) => d.vaiTro === 'ho_tro' && !d.laNep));
});

test('5.13: nhịp đã hứa vừa chỗ ở các tuần thường; lịch dày không báo thiếu khi vẫn đạt nhịp tối thiểu', () => {
  const c = con(6, { lopNgoai: [lop(1, h(17, 15)), lop(3, h(17, 15))], mucTieu: { dotDaHoc: [], utDaDat: [], boMe: ['UT-B06'] } });
  const kq = xepLich(yeuCau([c], { soTuan: 12 }));
  assert.deepEqual(kq.keHoach[0].tuanThieu, []);
});

test('D4: không vừa thì lùi giờ ngủ tối đa 30 phút, vẫn đủ mức khuyến nghị', () => {
  const c = con(6, { baiTap: { ngayHoc: 70, cuoiTuan: 0 }, lopNgoai: [lop(1, h(17, 15))] });
  const kq = xepLich(yeuCau([c]));
  const n = tuan(kq, 'c6')[1];
  assert.equal(n.filter((k) => k.loai === 'bai_tap').reduce((s, k) => s + k.den - k.tu, 0), 70);
  assert.ok(kq.trangThai.some((t) => t.ma === 'lui_gio_ngu'));
  const ngu = n.find((k) => k.loai === 'ngu' && k.den === 1440)!;
  assert.ok(1440 - ngu.tu + h(6, 15) >= 540);
});

test('B7: con thích chơi với bố mẹ thì buổi đó có người lớn', () => {
  const kq = xepLich(yeuCau([con(3, { thich: ['HD02-03:vua'], nguoiCungChoi: 'bo_me' })]));
  const ds = hd(tatCa(kq, 'c3')).filter((k) => goc(k.bienThe!) === 'HD02-03');
  assert.ok(ds.length > 0);
  assert.ok(ds.some((k) => k.coNguoiLon));
});

test('B8: hoạt động đang chạy được giữ, hết giai đoạn thì sang giai đoạn sau', () => {
  const c = con(3, { dangChay: [{ bienThe: 'HD02-03:vua', giaiDoan: '1', soBuoiDaLam: 1 }] });
  const kq = xepLich(yeuCau([c], { soTuan: 12 }));
  for (const w of [0, 11]) assert.ok(tatCa(kq, 'c3', w).some((k) => k.bienThe === 'HD02-03:vua'), `tuần ${w}`);
});

test('B11: ngày hè ở nhà có việc buổi sáng và buổi chiều', () => {
  const yc: YeuCau = yeuCau([con(4)], { ngayBatDau: '2027-06-07', giaDinh: nha({ tuanDacBiet: [0, 1, 2, 3].map((t) => ({ tuan: t, loai: 'he' as const })) }) });
  const n = tuan(xepLich(yc), 'c4').slice(0, 5);
  const du = n.filter((ds) => hd(ds).some((k) => k.tu <= h(11)) && hd(ds).some((k) => k.tu >= h(14) && k.tu < h(18)));
  assert.ok(du.length >= 3, `${du.length}/5 ngày`);
});

test('việc gắn bữa tối nằm sát bữa; buổi vận động nền từ 20 phút', () => {
  for (const { c, kq } of nhieuNha(2).slice(0, 20)) {
    for (let w = 0; w < 4; w++) for (const n of tuan(kq, c.id, w)) n.forEach((k, i) => {
      if (k.bienThe === 'HD05-12:bua_toi' && k.loai === 'nep') assert.ok(n[i - 1]?.loai === 'an' || n[i + 1]?.loai === 'an');
      if (k.vaiTro === 'nen' && k.loai === 'hoat_dong' && k.loaiTai === 'the_chat') assert.ok(k.den - k.tu >= 20, k.ten);
    });
  }
});

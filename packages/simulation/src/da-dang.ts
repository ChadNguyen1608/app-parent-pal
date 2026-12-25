/** Độ đa dạng và chất lượng trên nhiều gia đình: hoạt động nào bị đề xuất lặp cho mọi nhà, buổi vận động có thật không, cuối tuần có trống quá không. */
import { xepLich } from '../../algo/src/index.ts';
import { BT } from './du-lieu.ts';
import { ngauNhien } from './sinh.ts';
const N = Number(process.argv[2] ?? 400);
const nhom = (t: number) => (t < 6 ? 'MN' : t <= 10 ? 'TH' : t <= 14 ? 'THCS' : 'THPT');
const dem: Record<string, Map<string, number>> = {}, tong: Record<string, number> = {};
let vdNgan = 0, vdTuan = 0, tuan = 0, ct = 0, ctTrong = 0, thich = 0, thichCo = 0, boi = 0; const nenPhut: number[] = [];
for (const c of ngauNhien(N, Number(process.argv[3] ?? 2026))) {
  if (c.yc.taiKhoan === 'khong') continue; const k = xepLich(c.yc); const w = k.phuongAn[0].tuan.find((x) => x.loai === 'thuong'); if (!w) continue;
  for (const hs of c.yc.cacCon) {
    const g = nhom(hs.tuoi); dem[g] ??= new Map(); tong[g] = (tong[g] ?? 0) + 1; tuan++;
    const K = w.con[hs.id].flatMap((x) => x.khoi); const hd = K.filter((x) => x.loai === 'hoat_dong');
    for (const m of new Set(hd.map((x) => x.bienThe!))) dem[g].set(m, (dem[g].get(m) ?? 0) + 1);
    const vd = K.filter((x) => (x.bienThe && x.loai === 'hoat_dong' && BT.get(x.bienThe)?.loai_tai === 'the_chat') || (x.loai === 'lop_ngoai' && x.loaiTai === 'the_chat'));
    const that = vd.filter((x) => x.den - x.tu >= 20).length; vdTuan += that; if (that < 3 && !hs.sucKhoe.length) vdNgan++; nenPhut.push(vd.reduce((a, x) => a + x.den - x.tu, 0));
    for (const d of [5, 6]) { ct++; if (w.con[hs.id][d].khoi.some((x) => x.loai === 'choi_tu_do' && x.den - x.tu >= 240)) ctTrong++; }
    if (hs.thich.length) { thichCo++; if (hd.some((x) => hs.thich.some((t) => t.split(':')[0] === x.bienThe!.split(':')[0]))) thich++; }
    if (K.some((x) => x.loai === 'nep' && x.bienThe === 'HD05-12:bua_toi')) boi++;
  }
}
for (const g of Object.keys(dem)) console.log(g, tong[g], 'con:', [...dem[g]].sort((a, b) => b[1] - a[1]).slice(0, 9).map(([m, n]) => `${m} ${(BT.get(m)?.ten ?? '').slice(0, 28)} ${(n / tong[g] * 100).toFixed(0)}%`).join(' | '), '| số loại khác nhau', dem[g].size);
nenPhut.sort((a, b) => a - b);
console.log({ tuan, coDuoi3BuoiVanDong20p: vdNgan, tbBuoiVanDong: +(vdTuan / tuan).toFixed(1), phutVanDongTrungVi: nenPhut[nenPhut.length >> 1], cuoiTuanTrongLien4h: `${ctTrong}/${ct}`, conCoSoThich: thichCo, duocXepSoThich: thich, bua_toi: boi });

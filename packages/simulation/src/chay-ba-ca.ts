/** Bản thử mặc định: 3 ca, 2 tháng. In tuần mẫu mỗi chặng, mốc, tiền và lỗi. node … src/chay-ba-ca.ts [tên] */
import { xepLich } from '../../algo/src/index.ts';
import { baCa } from './ba-ca.ts';
import { gio, kiem } from './kiem.ts';
for (const c of baCa()) {
  if (process.argv[2] && c.ten !== process.argv[2]) continue;
  const k = xepLich(c.yc), id = c.yc.cacCon[0].id, kh = k.keHoach[0], pa = k.phuongAn[0];
  console.log(`\n######## ${c.ten} · ${c.moTa} · ngân sách ${c.yc.giaDinh.nganSachThang} nghìn/tháng`);
  console.log('mục tiêu', k.mucTieu[0].chinh.map((m) => `${m.ten} (${m.dot})`), k.mucTieu[0].cauPal ?? '', 'tuần', pa.tuan.map((t) => t.loai).join());
  let cu = '';
  for (const t of pa.tuan) {
    const dong = t.con[id].map((g) => `  T${g.ngay + 2} ${g.thung.muc} ${Math.round(g.thung.dinh)}: ` + g.khoi.filter((x) => ['hoat_dong', 'buoi_dot', 'nep', 'lop_ngoai', 'bai_tap'].includes(x.loai) || x.ten === 'Nghỉ trưa').map((x) => `${gio(x.tu)} ${x.loai === 'nep' ? '·' : ''}${x.ten} ${x.den - x.tu}`).join(' | ') + ` || chơi ${g.khoi.filter((x) => x.loai === 'choi_tu_do').map((x) => `${gio(x.tu)}/${x.den - x.tu}`).join(' ')}`).join('\n');
    if (dong !== cu) console.log(`-- tuần ${t.tuan + 1} (${t.loai})\n${dong}`); cu = dong;
  }
  for (const h of kh.hoatDong) console.log('  ', h.bienThe ?? h.dot, h.ten, h.vaiTro, `tuần ${h.tuTuan + 1}-${h.denTuan + 1}`, `${h.buoiMoiTuan}/tuần`, `${h.phut}'`, h.laNep ? 'nếp' : '');
  for (const m of kh.moc) console.log(`MỐC tuần ${m.tuan + 1} ${m.loai}`, m.baiDaHoc.join(' + '), '\n     ' + m.dauHieu.map((d) => `[${d.ve}] ${d.ten}: ${d.noiDung}`).join('\n     '));
  console.log('tiền', k.nganSach, k.muaSam.map((m) => `tháng ${m.thang + 1} ${m.mon} ${m.gia.join('-')}${m.moiThang ? '/tháng' : ''} cho ${m.ten}${m.trongNganSach ? '' : ' (VƯỢT)'}`));
  console.log('thiếu', kh.tuanThieu, 'trụ cột trống', kh.truCotTrong.map((x) => x.truCot)); console.log('trạng thái', k.trangThai.map((t) => t.noiDung)); console.log('để sau', k.deSau.map((d) => `${d.ten}: ${d.lyDo}`));
  const loi = kiem(c.yc, k); console.log('LỖI', [...new Set(loi.map((l) => `${l.muc} ${l.ma} ${l.pa} T${(l.ngay ?? 0) + 2}: ${l.moTa}`))].slice(0, 25));
}

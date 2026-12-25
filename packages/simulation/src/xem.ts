/** In lịch của một ca: node … src/xem.ts "<tên ca>" [tuần] [con] */
import { xepLich } from '../../algo/src/index.ts';
import { caBatBuoc, dungYeuCau, namKieu, ngauNhien, phuCap } from './sinh.ts';
import { gio, kiem } from './kiem.ts';
const [ten, tw = '0', con = 'c1', pa = 'can_bang'] = process.argv.slice(2);
const c = [...caBatBuoc(), ...namKieu(), ...phuCap().map((d, i) => ({ ten: `PC-${i + 1}`, yc: dungYeuCau(d, i), d })), ...ngauNhien(1000)].find((x) => x.ten.startsWith(ten) && (x.ten === ten || !/^(PC|NN)/.test(ten)))! as any;
const k = xepLich(c.yc); console.log(c.ten, JSON.stringify(c.d ?? c.dong ?? {})); console.log('mục tiêu', JSON.stringify(k.mucTieu.find((m) => m.con === con)));
for (const g of k.phuongAn.find((p) => p.ten === pa)!.tuan[+tw].con[con]) console.log(`T${g.ngay + 2} [${g.thung.muc} ${Math.round(g.thung.dinh)}/${g.thung.sucChua}] ` + g.khoi.map((x) => `${gio(x.tu)} ${x.loai === 'hoat_dong' || x.loai === 'nep' || x.loai === 'lop_ngoai' || x.loai === 'buoi_dot' ? '*' + x.ten + '*' : x.loai}${x.den - x.tu}`).join(' · '));
const kh = k.keHoach.find((x) => x.con === con)!; console.log('kế hoạch'); for (const h of kh.hoatDong) console.log('  ', h.bienThe ?? h.dot, h.ten, h.vaiTro, 'mức', h.uuTien, `tuần ${h.tuTuan}-${h.denTuan}`, h.buoiMoiTuan + '/tuần', h.phut + "'", h.laNep ? 'nếp' : '');
console.log(JSON.stringify({ tuan: kh.tuan, thieu: kh.tuanThieu, deXuat: kh.deXuat, haiGoi: kh.haiGoi, trong: kh.truCotTrong })); console.log('trạng thái', k.trangThai.map((t) => `${t.muc} ${t.ma} T${(t.ngay ?? 0) + 2}: ${t.noiDung}`).slice(0, 12)); console.log('để sau', k.deSau.slice(0, 6));
for (const x of k.phuongAn[0].tuan[+tw].con[con].flatMap((g) => g.khoi).filter((x) => x.loai === 'hoat_dong').slice(0, 6)) console.log('-', x.bienThe, x.ten, '|', x.lyDo, '|', x.luaChon?.map((l) => `${l.ten} (${l.cap}${l.renMucTieu ? ',MT' : ''})`).join('; '));
console.log([...new Set(kiem(c.yc, k).filter((l) => l.con === con || !l.con).map((l) => `${l.muc} ${l.ma} ${l.moTa}`))].slice(0, 15));

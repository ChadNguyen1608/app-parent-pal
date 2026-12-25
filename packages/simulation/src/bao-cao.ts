/**
 * Xuất hai phần bắt buộc của mỗi ca trong báo cáo thử (D-108): timeline cả kế hoạch và bảng thời gian theo ngày.
 * node … src/bao-cao.ts <An|Minh|Vy|Khang|tong> [svg|bang|hoi]. Thêm "+boi" (Minh+boi) để chạy bản đã đăng ký lớp bơi.
 * Thêm "+xa" (Khang+boi+xa) cho ca bố mẹ đi làm xa cuối tuần (QD-68). `tapthe` = trò chơi tập thể từng tuần và câu hỏi mỗi tuần.
 * hoi = lượt hỏi lại thông tin còn thiếu và cách mỗi kỹ năng bắt buộc nằm trên lịch (QD-63).
 * Dán vào tab báo cáo; không sửa số bằng tay.
 */
import { xepLich } from '../../algo/src/index.ts';
import { laTapThe } from '../../algo/src/choi-tap-the.ts';
import type { Khoi, NgayKetQua } from '../../algo/src/types.ts';
import { baCa, BOI_CUA, caDaiHan, boMeDiXa, daDangKyBoi, luotMot } from './ba-ca.ts';
import { gio, kiem } from './kiem.ts';

/** Tên rút gọn cho báo cáo; kho chưa có cột tên hiển thị. */
const NGAN: [RegExp, string][] = [
  [/^Cả nhà: .*/, 'Cả nhà chơi cùng nhau'], [/^Cùng người thân: .*/, 'Chơi cùng người thân'],
  [/^Buổi "(.+)" .*/, 'Buổi của đợt: $1'], [/^Múa, nhảy.*/, 'Múa, nhảy'], [/^Đọc truyện về cảm xúc.*/, 'Đọc truyện cảm xúc'], [/^Quan sát thiên văn.*/, 'Quan sát trời, cây, con vật'],
  [/^Dự án tìm hiểu.*/, 'Dự án tự chọn'], [/^Leo, đu.*/, 'Leo, đu ở sân chơi'], [/^Lập trình không (máy|dùng).*/, 'Lập trình không máy'], [/^Viết phản tư.*/, 'Viết nhật ký'], [/^Chạy bộ.*/, 'Chạy bộ'],
  [/^Nhiếp ảnh.*/, 'Chụp ảnh'], [/^May vá.*/, 'May vá'], [/^Chợ đồ chơi.*/, 'Chợ đồ chơi'], [/^Ném đáo.*/, 'Ném đáo'], [/^Nặn đất.*/, 'Nặn đất'], [/^Thám tử.*/, 'Thám tử tin tức'], [/^Bếp núc.*/, 'Nấu ăn'],
  [/^Đóng vai với thú.*/, 'Đóng vai thú bông'], [/^Thử một việc mới.*/, 'Thử một việc mới'], [/^Đạp xe.*/, 'Đạp xe'], [/^Họp gia đình.*/, 'Họp gia đình'], [/^Trò chơi dừng.*/, 'Trò chơi đổi luật'],
  [/^Lắp ráp.*/, 'Lắp Lego'], [/^Gấp giấy.*/, 'Gấp giấy'], [/^Mộc mini.*/, 'Mộc nhỏ'], [/^Lên kế hoạch chuyến.*/, 'Kế hoạch đi chơi'], [/^Nhảy dây.*/, 'Nhảy dây'], [/^Sudoku.*/, 'Sudoku'],
  [/^Bài tập sức mạnh.*/, 'Bài sức mạnh tay không'], [/^Đóng kịch.*/, 'Đóng kịch'], [/^Viết thư.*/, 'Viết thư'], [/^Sáng tác truyện.*/, 'Vẽ truyện'], [/^Đọc và vẽ bản đồ.*/, 'Vẽ bản đồ'],
  [/^Trò chơi vận động dân gian.*/, 'Trò dân gian'], [/^Thiết kế đồ họa.*/, 'Dựng video'], [/^Gõ nhịp.*/, 'Gõ nhịp, hát'], [/^Nghe ông bà.*/, 'Nghe ông bà kể'], [/^Câu lạc bộ tranh biện.*/, 'Tranh biện'],
  [/^Đọc sách.*/, 'Đọc sách cùng bố mẹ'], [/^Tiếng Anh qua.*/, 'Tiếng Anh qua truyện, bài hát'], [/^Dự án kinh doanh.*/, 'Bán hàng nhỏ'], [/^Giải mật thư.*/, 'Truy tìm kho báu'], [/^Giờ thư giãn.*/, 'Thư giãn, thở chậm'], [/^Đi kiểu con thú.*/, 'Đi kiểu con thú'], [/^Yoga.*/, 'Yoga, giãn cơ'], [/^Vẽ tự do.*/, 'Vẽ tự do'],
  [/^Trò chơi ý tưởng.*/, 'Trò ý tưởng'], [/^Đi bộ giác quan.*/, 'Đi bộ giác quan'], [/^Street workout.*/, 'Xà, chống đẩy ở công viên'], [/^Luyện tính nhẩm.*/, 'Tính nhẩm'], [/^Nói tiếng Anh cùng con.*/, 'Nói tiếng Anh qua đóng vai'],
  [/^Trò chơi toán.*/, 'Trò chơi toán'], [/^Diễn tập an toàn mạng.*/, 'Tập an toàn mạng'], [/^Nhảy đường phố.*/, 'Nhảy đường phố'], [/^Học tập & sáng tạo cùng AI.*/, 'Học cùng AI, có kiểm chứng'], [/^Thí nghiệm khoa học.*/, 'Thí nghiệm khoa học'],
  [/^Giờ chơi đặc biệt.*/, 'Giờ chơi con dẫn'], [/^Chuỗi vận động thăng bằng.*/, 'Thăng bằng, khéo léo'], [/^Đoán và đo thời gian.*/, 'Đoán và đo thời gian'], [/^Tập tự bảo vệ.*/, 'Tập tự bảo vệ'], [/^Thực hành giữ cam kết.*/, 'Giữ cam kết tuần'],
  [/^Tự tập với tường.*/, 'Tự tập bóng với tường'], [/^Ngày đổi kế hoạch.*/, 'Ngày đổi kế hoạch'], [/^Treo xà.*/, 'Treo xà'], [/^Giữ tấm ván.*/, 'Tấm ván, lưng bụng'], [/^Tự tâng cầu.*/, 'Tâng cầu, đánh tường'], [/^Đọc nhãn đồ uống.*/, 'Đọc nhãn đồ uống'],
  [/^Tự tập theo video.*/, 'Tập theo video'], [/^Hai bên, mỗi bên.*/, 'Hai bên, hai ý'], [/^Viết tay & rèn chữ.*/, 'Viết tay, rèn chữ'], [/^Patin.*/, 'Patin, ván trượt'],
  [/^Lập trình trực quan.*/, 'Dự án Scratch'], [/^Đá cầu.*/, 'Đá cầu'], [/^Thuyết trình.*/, 'Podcast gia đình'], [/^Tự nhảy.*/, 'Tự nhảy theo nhạc'], [/^Con làm chủ.*/, 'Làm chủ việc nhà'],
];
export const ngan = (ten: string) => { for (const [r, t] of NGAN) if (r.test(ten)) return ten.replace(r, t); return ten; };
const TEN_NGAY = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const T = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const phut = (k: Khoi) => k.den - k.tu;
const tong = (n: NgayKetQua, f: (k: Khoi) => boolean) => n.khoi.filter(f).reduce((s, k) => s + phut(k), 0);
export const laHd = (k: Khoi) => k.loai === 'hoat_dong' || k.loai === 'buoi_dot' || laTapThe(k);
/** Số phút của một ngày. `dai` = các khoảng chơi từ 45 phút. */
export const soPhut = (n: NgayKetQua) => ({
  hd: tong(n, (k) => laHd(k) || (k.loai === 'lop_ngoai' && k.loaiTai === 'the_chat')), hoc: tong(n, (k) => k.loai === 'bai_tap' || (k.loai === 'lop_ngoai' && k.loaiTai !== 'the_chat')), choi: tong(n, (k) => k.loai === 'choi_tu_do'), dai: tong(n, (k) => k.loai === 'choi_tu_do' && phut(k) >= 45),
});
const chu = (n: NgayKetQua) => JSON.stringify(n.khoi.filter((k) => laHd(k) || k.loai === 'choi_tu_do').map((k) => [k.tu, k.den, laTapThe(k) ? 'tap_the' : k.ten]));

function chay(tenCa: string) {
  const [ten, ...them] = tenCa.split('+');
  const c0 = [...baCa(), caDaiHan()].find((x) => x.ten === ten)!, c = { ...c0 };
  if (them.includes('boi')) c.yc = daDangKyBoi(c.yc, BOI_CUA[ten]);
  if (them.includes('xa')) c.yc = boMeDiXa(c.yc);
  const kq = xepLich(c.yc), id = c.yc.cacCon[0].id, tuan = kq.phuongAn[0].tuan;
  // Chặng: dãy tuần liền nhau có lịch giống nhau; tuần Tết, đi xa tách riêng.
  const chang: { tu: number; den: number; nghi: boolean }[] = [];
  tuan.forEach((t, i) => {
    const nghi = t.loai !== 'thuong', cu = chang.at(-1);
    if (cu && cu.nghi === nghi && (nghi || tuan[cu.tu].con[id].every((n, d) => chu(n) === chu(t.con[id][d])))) cu.den = i;
    else chang.push({ tu: i, den: i, nghi });
  });
  return { c, kq, id, tuan, chang, loi: kiem(c.yc, kq) };
}
type Ca = ReturnType<typeof chay>;
const ngayThang = (bd: string, tuan: number, them = 0) => { const d = new Date(Date.parse(bd) + (tuan * 7 + them) * 864e5); return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; };

function bang(x: Ca): string {
  return x.chang.filter((g) => !g.nghi).map((g) => {
    const dong = x.tuan[g.tu].con[x.id].map((n) => {
      const p = soPhut(n), boi = n.khoi.filter((k) => k.loai === 'lop_ngoai' && k.loaiTai === 'the_chat');
      const hd = [...boi.map((k) => `${gio(k.tu).replace(/^0/, '')} ${k.ten} ${phut(k)}′`), ... n.khoi.filter(laHd).map((k) => `${gio(k.tu).replace(/^0/, '')} ${k.loai === 'buoi_dot' ? 'Buổi của đợt' : ngan(k.ten)} ${phut(k)}′`)].sort((a, b) => parseInt(a) - parseInt(b)).join('; ') || 'Để trống';
      const lop = n.khoi.filter((k) => k.loai === 'lop_ngoai' && k.loaiTai !== 'the_chat').map((k) => `${k.ten} ${phut(k)}′ + `).join('');
      return `| ${TEN_NGAY[n.ngay]} | ${hd} | ${p.hd}′ | ${lop}${tong(n, (k) => k.loai === 'bai_tap')}′ | ${p.choi}′ |`;
    });
    return `**Tuần ${g.tu + 1}–${g.den + 1}**\n\n| Ngày | Hoạt động đề xuất | Hoạt động | Bài tập | Chơi tự do |\n| --- | --- | --- | --- | --- |\n${dong.join('\n')}`;
  }).join('\n\n');
}

/** Trung bình một ngày trên mọi tuần học. */
export function trungBinh(x: Ca, cuoiTuan: boolean) {
  const ds = x.tuan.filter((t) => t.loai === 'thuong').flatMap((t) => t.con[x.id].filter((n) => (n.ngay >= 5) === cuoiTuan)).map(soPhut);
  const tb = (f: (p: ReturnType<typeof soPhut>) => number) => Math.round(ds.reduce((s, p) => s + f(p), 0) / ds.length);
  return { hd: tb((p) => p.hd), hoc: tb((p) => p.hoc), choi: tb((p) => p.choi), dai: tb((p) => p.dai) };
}

interface Thanh { tu: number; den: number; nhan: string }
const NHOM = ['Rèn mục tiêu', 'Con thích', 'Vận động', 'Việc mới'], MAU = ['a', 'b', 'n', 'c'];
const VAI = { muc_tieu_chinh: 0, ho_tro: 0, so_thich: 1, nen: 2, kham_pha: 3, viec_nhe: 3 } as const;
/** Timeline cả kế hoạch: mỗi thanh một hoạt động, gộp theo nhóm; hàng cuối là mốc. Phút xem ở bảng. */
function svg(x: Ca, tieuDe: string): string {
  const hang = new Map<string, { nhom: number; thanh: Thanh[] }>();
  for (const g of x.chang) {
    if (g.nghi) continue;
    const theo = new Map<string, { nhom: number; d: number[] }>();
    for (const n of x.tuan[g.tu].con[x.id]) for (const k of n.khoi) {
      if (!laHd(k) && !(k.loai === 'lop_ngoai' && k.loaiTai === 'the_chat')) continue;
      const v = theo.get(ngan(k.ten)) ?? { nhom: 9, d: [] };
      v.nhom = Math.min(v.nhom, k.loai === 'lop_ngoai' ? 2 : VAI[k.vaiTro ?? 'nen']);
      if (!v.d.includes(n.ngay)) v.d.push(n.ngay);
      theo.set(ngan(k.ten), v);
    }
    for (const [ten, v] of theo) {
      const h = hang.get(ten) ?? { nhom: v.nhom, thanh: [] }, nhan = `${ten} · ${v.d.map((d) => T[d]).join(', ')}`, cu = h.thanh.at(-1);
      h.nhom = Math.min(h.nhom, v.nhom);
      if (cu && cu.den === g.tu - 1 && cu.nhan === nhan) cu.den = g.den; else h.thanh.push({ tu: g.tu, den: g.den, nhan });
      hang.set(ten, h);
    }
  }
  const X0 = 116, W = 620 / x.tuan.length, X = (t: number) => Math.round(X0 + t * W), giua = (tu: number, den: number) => Math.round((X(tu) + X(den + 1)) / 2);
  const thanh: [string, number, number, number, string][] = [], ten: [number, string][] = [];
  const cot = x.chang.map((g, j) => [giua(g.tu, g.den), g.nghi ? 'Tết, nghỉ' : `Chặng ${x.chang.slice(0, j + 1).filter((v) => !v.nghi).length}`, `${ngayThang(x.c.yc.ngayBatDau, g.tu)}–${ngayThang(x.c.yc.ngayBatDau, g.den, 6)}`]);
  let y = 104;
  NHOM.forEach((tenNhom, nh) => {
    const dong: Thanh[][] = [];
    const ds = [...hang.values()].filter((h) => h.nhom === nh).sort((a, b) => b.thanh.reduce((s, t) => s + t.den - t.tu, 0) - a.thanh.reduce((s, t) => s + t.den - t.tu, 0));
    for (const h of ds) {
      let r = dong.findIndex((d) => h.thanh.every((t) => d.every((u) => u.den < t.tu || u.tu > t.den)));
      if (r < 0) r = dong.push([]) - 1;
      dong[r].push(...h.thanh);
    }
    if (dong.length) ten.push([y + 14, tenNhom]);
    for (const d of dong) { for (const t of d) thanh.push([MAU[nh], X(t.tu) + 2, y, X(t.den + 1) - X(t.tu) - 4, t.nhan]); y += 24; }
    y += 8;
  });
  ten.push([y + 14, 'Nếp hằng ngày']); thanh.push(['n', X0 + 2, y, 616, 'Giờ học tối, việc nhỏ 5–10′, chơi cùng bố mẹ, mỗi ngày']);
  y += 34; ten.push([y + 12, 'Mốc xem lại']);
  const moc = x.kq.keHoach[0].moc.map((k) => [X(k.tuan + 1) - 12, k.tuan + 1]), nghi = x.chang.filter((g) => g.nghi).map((g) => [X(g.tu), X(g.den + 1) - X(g.tu)]);
  const q = (v: unknown) => JSON.stringify(v).replace(/'/g, '’').replace(/"/g, "'");
  return `export default () => { const pick = k => k === 'a' ? 'var(--cds-chart-categorical-1)' : k === 'b' ? 'var(--cds-chart-categorical-2)' : k === 'c' ? 'var(--cds-chart-categorical-3)' : 'var(--cds-chart-axis)'; const bars = ${q(thanh)}; const rows = ${q(ten)}; const cols = ${q(cot)}; const marks = ${q(moc)}; const off = ${q(nghi)}; const weeks = Array.from({ length: ${x.tuan.length} }, (_, i) => i + 1); return <svg viewBox='0 0 760 ${y + 48}' role='img' aria-label='${tieuDe}'>{off.map(([x, w]) => <rect key={x} x={x} y='80' width={w} height='${y - 90}' fill='var(--cds-chart-reference-tint)'/>)}<text data-claude-text-id='title' x='24' y='28' fontSize='15' fontWeight='600' fill='var(--cds-text-primary)'>${tieuDe}</text>{cols.map(([x, a, b]) => <g key={x} textAnchor='middle'><text x={x} y='56' fontSize='12.5' fontWeight='600' fill='var(--cds-text-primary)'>{a}</text><text x={x} y='72' fontSize='11' fill='var(--cds-text-secondary)'>{b}</text></g>)}<g fontSize='11' fill='var(--cds-text-secondary)'><text data-claude-text-id='tuan' x='24' y='94'>Tuần</text>{weeks.map(t => <text key={t} x={116 + (t - 0.5) * ${W.toFixed(1)}} y='94' textAnchor='middle'>{t}</text>)}</g><g data-claude-anchor='thanh' fontSize='11' textAnchor='middle' strokeWidth='1.25'>{bars.map(([k, x, y, w, s], i) => <g key={i}><rect x={x} y={y} width={w} height='20' rx='6' fill={pick(k)} fillOpacity='0.16' stroke={pick(k)}/><text x={x + w / 2} y={y + 14} fill='var(--cds-text-primary)'>{s}</text></g>)}</g><g fontSize='11.5' fontWeight='600' fill='var(--cds-text-primary)'>{rows.map(([y, s]) => <text key={y} x='24' y={y}>{s}</text>)}</g><g data-claude-anchor='moc' fontSize='11' textAnchor='middle' fill='var(--cds-text-secondary)'>{marks.map(([x, t]) => <g key={x}><path d={\`M\${x} ${y}l8 8l-8 8l-8 -8z\`}/><text x={x} y='${y + 32}'>{\`Hết tuần \${t}\`}</text></g>)}</g></svg>; };`;
}

const [, tep, ca, kieu] = process.argv;
const chinh = tep?.endsWith('bao-cao.ts');
if (chinh && ca === 'tong') {
  for (const c of [...baCa(), { ten: 'Minh+boi' }, { ten: 'Khang+boi' }, { ten: 'Khang+boi+xa' }]) { const x = chay(c.ten); console.log(c.ten, 'ngày học', trungBinh(x, false), 'cuối tuần', trungBinh(x, true), 'lỗi', x.loi.length); }
} else if (chinh && ca) {
  const x = chay(ca);
  if (kieu === 'hoi') {
    const mot = xepLich(luotMot(x.c.yc)), k = xepLich(x.c.yc);
    console.log('LƯỢT 1', mot.kiem.ketQua, '| phương án:', mot.phuongAn.length, '\n ', mot.kiem.cauHoiTiep.join('\n  '));
    for (const t of mot.kyNang[0].thuNhanh) console.log('  thử nhanh:', t.ten, '·', t.cachThu);
    console.log('LƯỢT 2 đã có:', k.kyNang[0].daCo.join('; '), '\n  cần rèn:', k.kyNang[0].canRen.map((r) => r.ten).join('; '), '\n  thử lại:', k.kyNang[0].thuNhanh.map((r) => r.ten).join('; '));
    for (const g of k.goiYLop) console.log('  lớp nên học:', g.ten, g.lyDo, g.khungTrong.map((f) => `${TEN_NGAY[f.ngay]} ${gio(f.tu)}–${gio(f.den)}`).join(', '));
    console.log('TRÊN LỊCH', x.kq.kyNang[0].trenLich.map((r) => `\n  ${r.ten}: ${r.o}`).join(''));
    for (const t of x.tuan) console.log(`  họp tuần ${t.tuan + 1}:`, t.con[x.id].flatMap((n) => n.khoi).find((r) => r.bienThe?.startsWith('HD05-12'))?.noiDung?.[1] ?? 'nghỉ');
    for (const m of x.kq.keHoach[0].moc) console.log(`  mốc tuần ${m.tuan + 1}:`, m.baiDaHoc.join(' + '), '·', m.dauHieu.map((r) => r.noiDung).join(' / '));
    console.log('LỖI', x.loi.map((r) => `${r.muc} ${r.ma} ${r.moTa}`), 'mua', x.kq.muaSam.map((m) => `tháng ${m.thang + 1} ${m.mon} ${m.gia.join('–')}`));
  } else if (kieu === 'tapthe') {
    for (const t of x.tuan) {
      const h = x.kq.hoiMoiTuan.find((r) => r.tuan === t.tuan);
      console.log(`tuần ${t.tuan + 1}:`, t.con[x.id].flatMap((n) => n.khoi.filter(laTapThe).map((k) => `${TEN_NGAY[n.ngay]} ${gio(k.tu)} ${k.ten} ${phut(k)}′ | ${k.noiDung?.join(' ')}`)).join(' || '), h ? `\n   hỏi ${TEN_NGAY[h.ngayHoi]}: ${h.cau} → được: ${h.neuDuoc.join(', ')}; nhận lời: ${h.daDuoc.map((d) => TEN_NGAY[d]).join(', ') || 'chưa'}` : '');
    }
  } else {
  if (kieu !== 'bang') console.log(svg(x, process.argv[4] ?? `Kế hoạch của ${ca}`));
  if (kieu !== 'svg') console.log(bang(x));
  }
}

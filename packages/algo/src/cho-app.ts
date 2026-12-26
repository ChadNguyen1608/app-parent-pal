/**
 * Khuôn lịch cho app (spec: algo.khuon-lich-app.md). Đổi kết quả của `xepLich` thành dữ liệu app vẽ được ngay:
 * tên trường tiếng Anh như prototype Flutter, giờ là phút từ 0:00, ngày là YYYY-MM-DD, không có mã nội bộ trong chữ hiển thị.
 */
import { laHocThuan } from './chung.ts';
import { thoiLuong } from './chon-hoat-dong.ts';
import { kho } from './du-lieu.ts';
import { barMacDinh, mucBar, phanBar, tyLe, type LoaiNgay, type PhanBar } from './family-bar.ts';
import { ngan } from './ten-ngan.ts';
import type { HoSoCon, KetQua, Khoi, NgayKetQua, YeuCau } from './types.ts';

export type Group = 'study' | 'training' | 'play' | 'living' | 'sleep';
/** App gặp giá trị lạ thì coi như 'other' và vẫn vẽ khối. */
export type BlockKind = 'school' | 'class' | 'homework' | 'skill' | 'activity' | 'habit' | 'family' | 'free' | 'rest' | 'meal' | 'hygiene' | 'travel' | 'locked' | 'other';
export interface AppOption { code: string; name: string; minutes: number; similar: boolean; reason: string }
export interface AppBlock {
  /** Không đổi trong một phiên bản lịch. */
  id: string;
  name: string; short: string;
  start: number; length: number;
  group: Group; kind: BlockKind;
  minLength: number;
  /** Phút đi lại trước và sau, không nằm trong `length`; tính vào Sinh hoạt. */
  go: number; back: number;
  fixed: boolean; keep: boolean; study: boolean; sport: boolean; withAdult: boolean;
  reason?: string;
  notes: string[];
  options: AppOption[];
}
export interface AppDay {
  date: string; weekday: number; school: boolean;
  wake: number; lightsOut: number;
  /** Phút từng nhóm, cộng đủ 1440. */
  totals: Record<Group, number>;
  load: 'light' | 'filling' | 'near_full' | 'full' | null;
  blocks: AppBlock[];
}
export interface AppWeek { index: number; from: string; kind: 'normal' | 'exam' | 'tet' | 'away' | 'summer'; days: AppDay[] }
export interface AppBar {
  day: 'school' | 'weekend' | 'summer'; source: 'parent' | 'default';
  /** Tỷ lệ bố mẹ đặt, tính trên phần còn lại sau ngủ và sinh hoạt. */
  ratio: { study: number; training: number; play: number };
  /** Phút trung bình một ngày: mức theo tỷ lệ và lịch thật. */
  target: { study: number; training: number; play: number };
  actual: Record<Group, number>;
}
/** Lộ trình dài để vẽ timeline. Xa hơn hai tháng đầu chỉ là dự kiến, không phải lịch đã duyệt. */
export interface AppRoadmap {
  schema: 1; child: string; from: string; to: string; leaveDate?: string;
  years: { year: string; grade: number; age: number; terms: { name: string; from: string; to: string; priority: boolean }[]; gaps: { from: string; to: string; reason: string }[]; milestones: { kind: string; from: string; to: string; text: string; warning?: string }[] }[];
  /** Mỗi tháng một tuần mẫu. */
  months: { month: string; grade: number; age: number; summer: boolean; tet: boolean; term: string; mainSkills: string[]; otherSkills: string[]; week: { weekday: number; items: { start: number; name: string; minutes: number }[]; training: number; studyAtHome: number; play: number }[] }[];
  /** Thanh hoạt động; `lane` là nhóm hàng trên timeline. */
  activities: { lane: 'goal' | 'like' | 'routine' | 'new'; name: string; from: string; to: string; weekdays: string }[];
}
export interface AppPlan {
  schema: 1;
  engine: string;
  from: string;
  /** Bản lịch app chọn sẵn; bản kia ở `variants`. */
  preset: 'balanced' | 'light';
  children: { id: string; grade: number; weeks: AppWeek[]; lightWeeks: AppWeek[]; bars: AppBar[];
    goals: { name: string; reason: string; fromParent: boolean }[]; goalNote?: string;
    checkpoints: { week: number; kind: 'quick' | 'stage' | 'end'; signs: { about: string; text: string }[]; ifSeen: string; ifNot: string }[] }[];
  alerts: { level: 'warn' | 'danger'; code: string; child?: string; week?: number; weekday?: number; text: string; actions: string[] }[];
  /** Chờ bố mẹ duyệt; lịch ở trên chưa áp. */
  proposals: { child: string; reason: string; weekdays: number[]; before: number[]; options: { code: 'move_class' | 'fewer_activities' | 'skip_evening_study'; title: string; steps: string[]; after: number[] }[] }[];
  classIdeas: { child: string; kind: 'swim' | 'summer'; title: string; reason: string; ideas: string[]; slots: { weekday: number; start: number; end: number }[] }[];
  weeklyQuestions: { week: number; askWeekday: number; text: string }[];
  purchases: { child: string; item: string; activity: string; month: number; price: [number, number]; monthly: boolean; inBudget: boolean }[];
  /** Pal đang giả định gì; hiện cho bố mẹ sửa. */
  assumptions: { field: string; child?: string; text: string }[];
}

const NHOM: Record<PhanBar, Group> = { hoc_tap: 'study', ren_luyen: 'training', giai_tri: 'play', sinh_hoat: 'living', ngu: 'sleep' };
const LOAI: Partial<Record<Khoi['loai'], BlockKind>> = { truong: 'school', lop_ngoai: 'class', bai_tap: 'homework', buoi_dot: 'skill', hoat_dong: 'activity', nep: 'habit', choi_cung: 'family', choi_tu_do: 'free', goi_y_ngan: 'free', nghi: 'rest', phuc_hoi: 'rest', an: 'meal', ve_sinh: 'hygiene', di_chuyen: 'travel', khoa: 'locked' };
const TUAN: Record<string, AppWeek['kind']> = { thuong: 'normal', thi: 'exam', nghi_tet: 'tet', di_xa: 'away', he: 'summer' };
const THUNG = { thoang: 'light', day_dan: 'filling', gan_day: 'near_full', day: 'full' } as const;
const ngayThu = (goc: string, n: number) => new Date(Date.parse(`${goc}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Bỏ mã đợt "(TH-B1)" khỏi chữ bố mẹ đọc. */
const sach = (s: string) => s.replace(/ ?\((?:MN|TH|THCS|THPT)-[^)]*\)/g, '');
const dai = (k: Khoi) => k.den - k.tu;
const oTruong = (k: Khoi) => k.loai === 'truong' || (k.loai === 'an' && k.diaDiem === 'truong');

function ngayApp(c: HoSoCon, n: NgayKetQua, date: string, ma: string): AppDay {
  const totals: Record<Group, number> = { study: 0, training: 0, play: 0, living: 0, sleep: 0 };
  for (const k of n.khoi) totals[NHOM[phanBar(k)]] += dai(k);
  const blocks: AppBlock[] = [];
  const wake = n.khoi[0]?.loai === 'ngu' ? n.khoi[0].den : 0, cuoi = n.khoi.at(-1), lightsOut = cuoi?.loai === 'ngu' && cuoi.tu > 0 ? cuoi.tu : 1440;
  const ds = n.khoi.filter((k) => k.loai !== 'ngu');
  let go = 0;
  ds.forEach((k, i) => {
    const truoc = ds[i - 1], sau = ds[i + 1], ngoai = (x?: Khoi) => !!x && (oTruong(x) || x.loai === 'lop_ngoai');
    // Đi lại gắn vào trường hoặc lớp kề bên: trước lớp là đi, sau lớp là về.
    if (k.loai === 'di_chuyen' && sau && sau.tu === k.den && ngoai(sau)) { go = dai(k); return; }
    if (k.loai === 'di_chuyen' && truoc && truoc.den === k.tu && ngoai(truoc)) { blocks.at(-1)!.back = dai(k); return; }
    // Cả buổi ở trường là một khối, bữa trưa ghi chú.
    if (oTruong(k) && truoc && oTruong(truoc) && truoc.den === k.tu) { const b = blocks.at(-1)!; b.length += dai(k); if (k.loai === 'an') b.notes.push(k.ten); return; }
    const bt = k.bienThe ? kho().bienThe.get(k.bienThe) : undefined, ten = sach(k.ten);
    const itNhat = k.loai === 'hoat_dong' && bt ? thoiLuong(c, bt).toiThieu : k.loai === 'an' ? 20 : 15;
    blocks.push({
      id: `${ma}-${blocks.length}`, name: ten, short: ngan(k.ten), start: k.tu, length: dai(k), group: NHOM[phanBar(k)], kind: LOAI[k.loai] ?? 'other',
      minLength: Math.min(itNhat, dai(k)), go, back: 0, fixed: oTruong(k) || k.loai === 'khoa', keep: k.loai === 'an', study: laHocThuan(k) && !oTruong(k), sport: k.loaiTai === 'the_chat', withAdult: !!k.coNguoiLon,
      ...(k.lyDo ? { reason: sach(k.lyDo) } : {}), notes: (k.noiDung ?? []).map(sach),
      options: (k.luaChon ?? []).map((x) => ({ code: x.bienThe, name: x.ten, minutes: x.phut, similar: x.kieu === 'gan_giong', reason: x.lyDo })),
    });
    go = 0;
  });
  return { date, weekday: n.ngay, school: n.khoi.some((k) => k.loai === 'truong'), wake, lightsOut, totals, load: n.thung.muc ? THUNG[n.thung.muc] : null, blocks };
}

export function choApp(yc: YeuCau, kq: KetQua, giaDinhThem: { truong: string; con?: string; lyDo: string }[] = []): AppPlan {
  const tuanCua = (ten: 'can_bang' | 'nhe', c: HoSoCon): AppWeek[] => (kq.phuongAn.find((p) => p.ten === ten)?.tuan ?? []).map((t) => ({
    index: t.tuan, from: ngayThu(yc.ngayBatDau, t.tuan * 7), kind: TUAN[t.loai] ?? 'normal',
    days: t.con[c.id].map((n) => ngayApp(c, n, ngayThu(yc.ngayBatDau, t.tuan * 7 + n.ngay), `${c.id}-${ten === 'nhe' ? 'n' : ''}${t.tuan}-${n.ngay}`)),
  }));
  const bars = (c: HoSoCon, weeks: AppWeek[]): AppBar[] => ([['ngayHoc', 'school'], ['cuoiTuan', 'weekend'], ['he', 'summer']] as [LoaiNgay, AppBar['day']][]).flatMap(([loai, day]) => {
    const tl = tyLe(yc, c, loai), tuan = kq.phuongAn.find((p) => p.ten === 'can_bang')?.tuan ?? [];
    const co = tuan.flatMap((t, i) => (['nghi_tet', 'di_xa'].includes(t.loai) ? [] : t.con[c.id].map((n) => ({ n, app: weeks[i].days[n.ngay], he: t.loai === 'he' }))))
      .filter((x) => (loai === 'ngayHoc' ? x.app.school : !x.app.school && (loai === 'he') === (x.he && x.n.ngay < 5)));
    if (!tl || !co.length) return [];
    const tb = (f: (x: (typeof co)[number]) => number) => Math.round(co.reduce((s, x) => s + f(x), 0) / co.length), muc = co.map((x) => mucBar(x.n.khoi, tl, x.app.school));
    const tbMuc = (k: 'hocTap' | 'renLuyen' | 'giaiTri') => Math.round(muc.reduce((s, x) => s + x[k], 0) / muc.length);
    return [{ day, source: yc.giaDinh.familyBar?.[loai] && barMacDinh(c.lop) ? 'parent' as const : 'default' as const, ratio: { study: tl.hocTap, training: tl.renLuyen, play: tl.giaiTri },
      target: { study: tbMuc('hocTap'), training: tbMuc('renLuyen'), play: tbMuc('giaiTri') },
      actual: Object.fromEntries((['study', 'training', 'play', 'living', 'sleep'] as Group[]).map((g) => [g, tb((x) => x.app.totals[g])])) as Record<Group, number> }];
  });
  return {
    schema: 1, engine: kq.nhatKy.phienBan.spec, from: yc.ngayBatDau, preset: kq.chonSan === 'nhe' ? 'light' : 'balanced',
    children: yc.cacCon.map((c) => {
      const weeks = tuanCua('can_bang', c), mt = kq.mucTieu.find((m) => m.con === c.id);
      return {
        id: c.id, grade: c.lop, weeks, lightWeeks: tuanCua('nhe', c), bars: bars(c, weeks),
        goals: (mt?.chinh ?? []).map((m) => ({ name: m.ten, reason: sach(m.lyDo), fromParent: m.nguon === 'bo_me' })), ...(mt?.cauPal ? { goalNote: sach(mt.cauPal) } : {}),
        checkpoints: (kq.keHoach.find((k) => k.con === c.id)?.moc ?? []).map((m) => ({ week: m.tuan, kind: ({ xem_nhanh: 'quick', cuoi_chang: 'stage', ket_thuc: 'end' } as const)[m.loai], signs: m.dauHieu.map((d) => ({ about: sach(d.ten), text: sach(d.noiDung) })), ifSeen: sach(m.neuDat), ifNot: sach(m.neuChua) })),
      };
    }),
    alerts: kq.trangThai.map((t) => ({ level: t.muc === 'do' ? 'danger' : 'warn', code: t.ma, ...(t.con ? { child: t.con } : {}), ...(t.tuan === undefined ? {} : { week: t.tuan }), ...(t.ngay === undefined ? {} : { weekday: t.ngay }), text: sach(t.noiDung),
      // Chưa có đề xuất nào cho con này thì không hiện nút dẫn tới đề xuất.
      actions: (t.phuongAn ?? []).filter((x) => t.ma !== 'it_choi_ngay_hoc' || !/đề xuất/.test(x) || kq.deXuatLich.some((d) => d.con === t.con && d.loai === 'it_choi')) })),
    proposals: kq.deXuatLich.map((d) => ({ child: d.con, reason: d.lyDo, weekdays: d.ngay, before: d.choi, options: d.phuongAn.map((p) => ({ code: ({ doi_lop: 'move_class', bot_viec: 'fewer_activities', bo_hoc_toi: 'skip_evening_study' } as const)[p.ma], title: p.ten, steps: p.buoc, after: p.choi })) })),
    classIdeas: kq.goiYLop.map((x) => ({ child: x.con, kind: x.loai === 'he' ? 'summer' as const : 'swim' as const, title: x.ten, reason: x.lyDo, ideas: x.chon ?? [], slots: x.khungTrong.map((k) => ({ weekday: k.ngay, start: k.tu, end: k.den })) })),
    weeklyQuestions: kq.hoiMoiTuan.map((h) => ({ week: h.tuan, askWeekday: h.ngayHoi, text: h.cau })),
    purchases: kq.muaSam.map((m) => ({ child: m.con, item: m.mon, activity: m.ten, month: m.thang, price: [m.gia[0] * 1000, m.gia[1] * 1000], monthly: m.moiThang, inBudget: m.trongNganSach })),
    assumptions: [...giaDinhThem, ...kq.giaDinh].map((g) => ({ field: ({ familyBar: 'DV-B09', choiCung: 'DV-B11', choiTapThe: 'DV-B12', trong: 'DV-B02' } as Record<string, string>)[g.truong] ?? g.truong, ...('con' in g && g.con ? { child: g.con as string } : {}), text: g.lyDo })),
  };
}


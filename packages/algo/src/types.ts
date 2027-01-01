/**
 * Hợp đồng dữ liệu giữa bộ xếp lịch v0.7 và nơi gọi (app, Pal, bộ mô phỏng).
 * Theo spec app-design-document/agent-design-document/algo.thuat-toan-goi-y-va-xep-lich.md (v0.7).
 * Quy ước: giờ là số phút tính từ 0:00 của ngày; ngày trong tuần 0 = thứ Hai … 6 = Chủ nhật; ngày lịch là 'YYYY-MM-DD'.
 */
export type Phut = number;
export type NgayTuan = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type CheDoTrong = 'bo_me' | 'nguoi_trong' | 'tu_o_nha';
export type DiaDiem = 'nha' | 'truong' | 'trung_tam' | 'noi_khac';
export type LoaiTai = 'dau_oc' | 'the_chat' | 'nhe';
export type HoiTham = 'on' | 'hoi_met' | 'rat_met';
/** [rèn luyện, giải trí, nghỉ], tổng 100. */
export type HonHop = [number, number, number];

export interface KhungGio { tu: Phut; den: Phut }

export interface SucKhoe {
  /** `can_thi`: app không tự gợi ý việc nhìn màn hình là chính, ưu tiên ngoài trời (QD-81). */
  loai: 'han_che_van_dong' | 'chan_thuong' | 'can_nang_cao' | 'can_thi';
  /** Bắt buộc với chan_thuong; cùng bộ giá trị với `vung_chiu_tai` của kho (co_chan, goi, co_tay, vai, lung…). */
  vung?: string;
  /** Chỉ nhận thông tin sức khỏe do bố mẹ khai (D-89). Nguồn khác: bỏ qua và ghi nhật ký. */
  nguon: 'bo_me_noi' | 'con_noi' | 'pal_suy_ra';
}

export interface LopNgoai {
  id: string;
  ten: string;
  loai: 'hoc_them' | 'tap_luyen' | 'nang_khieu';
  /** Mã biến thể trong kho nếu có (ví dụ HD01-06:hoc); dùng để tránh trùng nội dung và lấy hỗn hợp. */
  bienThe?: string;
  ngay: NgayTuan;
  batDau: Phut;
  ketThuc: Phut;
  diaDiem: DiaDiem;
  /** Phút đi từ khối trước đến lớp, và từ lớp về nhà. null = chưa biết → tạm tính 15 phút và nhắc bố mẹ (QD-85), không coi là 0. */
  diDen: Phut | null;
  diVe: Phut | null;
  cachDi?: 'deo' | 'dap_xe' | 'di_bo';
  /** Lớp hè: chỉ có trong các tuần hè (QD-76). */
  chiHe?: boolean;
  /** DV-B13: chỗ học gần những nơi nào: 'nha', 'truong', hoặc mã lớp khác. [] = không gần nơi nào. Trống = chưa biết. Không lưu địa chỉ. */
  ganVoi?: string[];
  /** Người đưa: 'nguoi_lon' chiếm một người lớn của nhà trong lúc đi; 'tu_di' thì không. */
  aiDua?: 'nguoi_lon' | 'tu_di';
}

/** 'chua_ro' là một câu trả lời: xếp như chưa biết và nhắc bố mẹ thử lại. */
export type MucKyNang = 'roi' | 'chut_it' | 'chua' | 'chua_ro';

/** Kết quả gốc một lần làm bài. Bài đo, thói quen: `giaTri` là số đo được. Danh sách: `chiTiet` là 0, 0,5 hoặc 1 cho từng việc. Quan sát: 1–5 cho từng lần. Sản phẩm: 1–5 cho từng tiêu chí. Mục chưa thấy ghi null. */
export interface KetQuaTest { bai: string; giaTri?: number; chiTiet?: (number | null)[]; ngay: string }

/** Điểm một Component hoặc yếu tố (QD-88). `diemDo` là điểm lúc đo, `diem` là điểm đang dùng sau khi tính tuổi và hao hụt. */
export interface DiemComponent { diem: number; diemDo: number; bai: string; ngay: string; uocTinh: boolean; doLai: boolean }

export interface HoSoCon {
  id: string;
  tuoi: number;
  /** 0 = mầm non; 1–12. */
  lop: number;
  sucKhoe: SucKhoe[];
  /** Khớp với `dieu_kien_tranh` của kho, ví dụ di_ung_long_dong_vat. */
  dieuKienTranh: string[];
  /** Mã biến thể con thích (0–3). Trống → nếm thử. */
  thich: string[];
  nguoiCungChoi?: 'bo_me' | 'anh_chi_em' | 'ban' | 'mot_minh';
  /** Mã hoạt động gốc (HDxx-yy) con không thích. */
  khongThich: string[];
  dangChay: { bienThe: string; giaiDoan?: string; soBuoiDaLam: number }[];
  /** Tháng sinh YYYY-MM; có thì điểm bài test chuyển dần theo tháng, không có thì theo tuổi nguyên. */
  ngaySinh?: string;
  /** Kết quả gốc của bài test (mã bài ở knowledge.bai_test.v1.json). Trống thì lịch như khi không có bài test (QD-88). */
  ketQuaTest?: KetQuaTest[];
  /** Ngày gần nhất con còn rèn đủ mức duy trì, theo mã CMP-. Không biết thì không ghi: điểm không bị trừ hao hụt. */
  tapGanNhat?: Record<string, string>;
  /** Component đang ở trạng thái "đạt tốt, không thêm việc rèn"; xuống dưới 3,7 mới tập lại. */
  dangDuyTri?: string[];
  /** Điểm 1,0–5,0 theo mã CMP-, bộ xếp lịch tự tính từ `ketQuaTest`; nơi gọi không cần điền. */
  diemThan?: Record<string, number>;
  mucTieu: {
    /** Mã UT bố mẹ muốn; trống → thuật toán tự lấy theo UT-R03 (QD-49). */
    boMe?: string[];
    /** Lý do đi kèm `boMe` khi suy từ điều bố mẹ lo (DV-A16, QD-86). */
    lyDoBoMe?: string;
    /** Kỹ năng con còn yếu (DH-01, hoặc mốc xem lại chưa thấy dấu hiệu); đứng sau `boMe`, trước lịch cấp học (QD-86). */
    utConYeu?: string[];
    /** Đợt bố mẹ chọn; 'bo' = bố mẹ bỏ đợt học kỳ này; trống → Pal tự đề xuất. */
    dot?: string;
    dotDaHoc: string[];
    utDaDat: string[];
    /** Bố mẹ muốn làm trong bao nhiêu tuần; ngắn hơn đợt thì ra hai gói (QD-52). */
    soTuanMongMuon?: number;
    /** Mục tiêu kèm chạy song song (QD-91), từ `chonMucTieuKem`. Trống thì chỉ có mục tiêu chính. */
    kem?: MucTieuKem[];
  };
  /** 7 phần tử; null = không đi học ngày đó. `ra` là giờ con thực sự ra khỏi trường. */
  truong: ({ vao: Phut; ra: Phut } | null)[];
  /** Phút đi giữa nhà và trường, mỗi chiều. null = chưa biết → tạm tính 15 phút (QD-85). */
  diTruong: Phut | null;
  hocHaiBuoi: boolean;
  lopNgoai: LopNgoai[];
  /** Khối bài tập buổi tối ngày đi học và cuối tuần, số phút (0 = không có). */
  baiTap: { ngayHoc: Phut; cuoiTuan: Phut };
  /** Giờ thức dậy ngày học / ngày nghỉ. Giờ đi ngủ tính từ familyBar.ngu. */
  thucDay: { ngayHoc: Phut; ngayNghi: Phut };
  /** Phút ngủ mỗi đêm của riêng con này (DV-C05); trống → familyBar.ngu, rồi Standard bar. */
  ngu?: { ngayHoc: Phut; ngayNghi: Phut };
  /** DV-A13: con đã có kỹ năng bắt buộc nào (mã ở data/kiem-ky-nang.v1.json). Thiếu mã `boi` từ 6 tuổi thì chưa xếp lịch, hỏi lại trước (QD-63). */
  kyNang?: Record<string, MucKyNang>;
  /** DV-A15: môn con thấy khó, bố mẹ nói; xếp vào phiên học đầu tiên của ngày nghỉ và nhắc làm trước ở giờ học tối (QD-77). */
  monKho?: string[];
  /** Xem trước bài hôm sau vào buổi tối; false = bố mẹ tắt (QD-62). */
  xemTruocBai?: boolean;
  /** Bố mẹ đã duyệt đề xuất bớt việc: những ngày đi học không xếp hoạt động (QD-75). */
  botViec?: NgayTuan[];
  /** Bố mẹ đã duyệt: những ngày đi học không có giờ học buổi tối (QD-79). */
  boHocToi?: NgayTuan[];
  /** Hỏi thăm theo ngày trong tuần đầu; thiếu = 'on'. */
  hoiTham?: Partial<Record<NgayTuan, HoiTham>>;
}

/** Phần trăm, tổng 100, của thời gian còn lại trong ngày sau khi trừ ngủ và sinh hoạt (ăn, tắm, di chuyển). */
export interface TyLe { hocTap: number; renLuyen: number; giaiTri: number }
/** Ba loại ngày, trống loại nào thì dùng tỷ lệ mặc định theo lớp (QD-71, `family-bar.ts`). */
export interface FamilyBar {
  ngayHoc?: TyLe;
  cuoiTuan?: TyLe;
  he?: TyLe;
  /** Phút ngủ mỗi đêm bố mẹ đặt; trống → Standard bar. */
  ngu?: { ngayHoc: Phut; ngayNghi: Phut };
}

export type SuKienTuan = 'nghi_tet' | 'thi' | 'di_xa' | 'he';

export interface GiaDinh {
  /** 7 phần tử; mỗi ngày là các khung chế độ trông, phủ giờ con ở nhà. */
  trong: { tu: Phut; den: Phut; cheDo: CheDoTrong }[][];
  khuAnToan: boolean;
  /** 0–3, so với `cost_level` của kho. */
  mucChi: 0 | 1 | 2 | 3;
  /** Nghìn đồng mỗi tháng nhà dành cho hoạt động của các con (không tính lớp đã đăng ký). Có số này thì thay `mucChi`. Không hỏi thu nhập (DV-R06). */
  nganSachThang?: number;
  /** Hoạt động gốc nhà đã có đồ, ví dụ HD04-01 (Lego), HD01-05 (vợt). */
  doDaCo?: string[];
  /** Nhà có sân hoặc công viên gần. */
  coSanChoi: boolean;
  /** m² chỗ trống trong nhà, so với `space` của kho. */
  choTrongNha: number;
  oQue?: boolean;
  /** Trống → Standard bar theo tuổi. */
  familyBar?: FamilyBar;
  /** Khung bố mẹ chơi cùng được mỗi ngày (7 phần tử); trống → sau bữa tối khi có bo_me. */
  choiCung?: (KhungGio | null)[];
  /** DV-B12: cuối tuần bố mẹ chơi cùng con được không; trống → suy từ `trong`, hỏi lại sau (QD-68). */
  choiTapThe?: 'duoc' | 'hoi_moi_tuan';
  /** Câu trả lời "được" khi hỏi mỗi tuần: tuần (0 = tuần đầu) và những ngày bố mẹ chơi cùng được. */
  tuanChoiTapThe?: { tuan: number; ngay: NgayTuan[] }[];
  soNguoiDua: number;
  /** Tuần đặc biệt, tính theo số thứ tự tuần của kế hoạch (0 = tuần đầu). */
  tuanDacBiet: { tuan: number; loai: SuKienTuan }[];
}

export interface YeuCau {
  hopDong: 'v2';
  loai: 'lich_tuan';
  taiKhoan: 'subscribe' | 'khong';
  /** Thứ Hai của tuần đầu. */
  ngayBatDau: string;
  soTuan: number;
  cacCon: HoSoCon[];
  giaDinh: GiaDinh;
  tuyChon?: {
    /** CH-19, chưa chốt: kế hoạch ≥ 12 tuần có ít nhất một việc nhẹ cho mỗi trụ cột. Mặc định true. */
    viecNheTruCot?: boolean;
    /** Ngày mưa (tuần đầu) để thử phương án thay thế. */
    ngayMua?: NgayTuan[];
    /** Số chặng 4 tuần đã chạy trước kế hoạch này, để hoạt động xoay tiếp thay vì lặp lại từ đầu (QD-87). */
    changDau?: number;
  };
}

// ---------------------------------------------------------------- Kết quả

export type LoaiKhoi =
  | 'ngu' | 've_sinh' | 'an' | 'truong' | 'di_chuyen' | 'lop_ngoai'
  | 'phuc_hoi'      // C2, sau giờ trường
  | 'nghi'          // nghỉ thật giữa hai khối, đệm
  | 'bai_tap'       // khối bài tập buổi tối và giờ học ban ngày của ngày nghỉ, mức 1
  | 'buoi_dot'      // buổi rèn ở nhà của đợt nhóm B, mức 2
  | 'hoat_dong'     // hoạt động có cấu trúc Pal đề xuất, mức 3–5
  | 'nep'           // la_nep = true, việc nhẹ hằng ngày
  | 'choi_cung'     // 10–15' riêng với bố mẹ
  | 'choi_tu_do'    // không lấp
  | 'goi_y_ngan'    // gợi ý ngắn, tự do, không cam kết
  | 'khoa';         // từ QD-85 không còn sinh ra; giữ để không vỡ hợp đồng cũ

export interface LuaChon { bienThe: string; ten: string; phut: Phut; kieu: 'gan_giong' | 'khac_hon'; cap: number; renMucTieu: boolean; lyDo: string }

export interface Khoi {
  tu: Phut;
  den: Phut;
  loai: LoaiKhoi;
  ten: string;
  diaDiem: DiaDiem | 'tren_duong';
  bienThe?: string;
  /** Mã đợt và số thứ tự buổi của đợt (từ 1). */
  dot?: { ma: string; buoi: number };
  honHop: HonHop;
  loaiTai: LoaiTai;
  /** Mức ưu tiên 5.12; 1–5. */
  uuTien?: 1 | 2 | 3 | 4 | 5;
  vaiTro?: 'nen' | 'muc_tieu_chinh' | 'ho_tro' | 'so_thich' | 'kham_pha' | 'viec_nhe';
  luaChon?: LuaChon[];
  /** Một câu lý do đọc được, tiếng Việt. */
  lyDo?: string;
  /** Các phần nhỏ trong khối: khối học tối, họp gia đình. */
  noiDung?: string[];
  /** Anh chị em làm chung (id). */
  cungCon?: string[];
  /** Có người lớn tham gia. */
  coNguoiLon?: boolean;
}

export type MucThung = 'thoang' | 'day_dan' | 'gan_day' | 'day';

export interface NgayKetQua {
  ngay: NgayTuan;
  /** Phủ kín 0–1440, không chồng nhau, theo thứ tự thời gian. */
  khoi: Khoi[];
  thung: { sucChua: number | null; khoiDiem: number; dinh: number; muc: MucThung | null };
}

export interface TrangThai { muc: 'cam' | 'do'; ma: string; con?: string; tuan?: number; ngay?: NgayTuan; noiDung: string; phuongAn?: string[] }

export interface DeSau { con: string; bienThe?: string; ten: string; mucUuTien: number; lyDo: string }

/** Mục tiêu kèm (QD-91): rèn qua một hoạt động, đo bằng bài test `bai`. `cuoiTuan` = chỉ xếp thứ Bảy, Chủ nhật. */
export interface MucTieuKem { nhom: 'the_chat' | 'doi_song' | 'tri_tue'; maHd: string; ten: string; bai: string; dich: string; nhip: number; cuoiTuan: boolean; lyDo: string }

export interface MucTieuCon {
  con: string;
  hangNgay: { ut: string; ten: string }[];
  /** 1, tối đa 2 khi bố mẹ tự chọn hai; mục tiêu kèm nằm ở `kem` (QD-91). Trống chỉ khi bố mẹ bỏ đợt hoặc tuổi mầm non chưa có mốc. */
  chinh: { ut: string; ten: string; nguon: 'bo_me' | 'tu_lay'; dot?: string; lyDo: string }[];
  hoTro: string[];
  /** Mục tiêu kèm đang chạy (QD-91), nhịp đã kiểm là đủ chỗ. */
  kem: MucTieuKem[];
  /** Câu Pal nói khi tự lấy mục tiêu. */
  cauPal?: string;
}
/** Một mục tiêu app đề xuất để bố mẹ chọn (QD-86). */
export interface GoiYMucTieu { ut: string; ten: string; vi: 'con_yeu' | 'lich' | 'hoan_canh' | 'so_thich' | 'uu_tien'; lyDo: string }

/** Kỹ năng bắt buộc (nhóm A) của một con: đã có, cần thử lại, và chỗ rèn trên lịch. */
export interface KyNangCon {
  con: string;
  daCo: string[];
  /** Danh sách thử nhanh cho bố mẹ: kỹ năng chưa khai hoặc chưa rõ. */
  thuNhanh: { ma: string; ten: string; cachThu: string }[];
  canRen: { ma: string; ten: string; viec: string }[];
  /** Mỗi kỹ năng nhóm A đang được rèn ở đâu. */
  trenLich: { ut: string; ten: string; o: string }[];
}
/** Lớp nên đăng ký; Pal không tự thêm vào lịch (E2), chỉ nêu khung còn trống. */
export interface GoiYLop { con: string; loai?: 'boi' | 'he'; /** Vài lớp hợp tuổi để bố mẹ chọn (lớp hè). */ chon?: string[]; ten: string; bienThe: string; lyDo: string; khungTrong: { ngay: NgayTuan; tu: Phut; den: Phut }[] }

export interface HoatDongKeHoach {
  bienThe?: string; dot?: string; ten: string;
  vaiTro: NonNullable<Khoi['vaiTro']>; uuTien: 2 | 3 | 4 | 5;
  /** Tuần đầu và tuần cuối chạy (0-based, gồm cả hai đầu). */
  tuTuan: number; denTuan: number;
  buoiMoiTuan: number;
  phut: Phut;
  laNep: boolean;
}

/** Mốc xem lại: nhìn dấu hiệu, không chấm điểm. */
export interface Moc {
  /** Cuối tuần này (0-based). */
  tuan: number;
  loai: 'xem_nhanh' | 'cuoi_chang' | 'ket_thuc';
  dauHieu: { ve: 'muc_tieu' | 'van_dong' | 'so_thich' | 'ho_tro'; ten: string; noiDung: string }[];
  /** Bài của đợt đã học tới mốc này. */
  baiDaHoc: string[];
  neuDat: string;
  neuChua: string;
}

/** Đồ nên mua; giá nghìn đồng, [thấp, cao]. */
export interface MuaSam { con: string; mon: string; bienThe: string; ten: string; thang: number; gia: [number, number]; moiThang: boolean; soThich: boolean; trongNganSach: boolean; uocTinh: boolean }

export interface KeHoachCon {
  con: string;
  moc: Moc[];
  hoatDong: HoatDongKeHoach[];
  tuanNghi: number[];
  /** Số buổi cần và số buổi xếp được ở từng tuần (không tính nếp). */
  tuan: { tuan: number; can: number; xep: number }[];
  /** Rỗng khi tuần nào cũng đủ. */
  tuanThieu: { tuan: number; thieu: number; hoatDong: string[] }[];
  deXuat: { loai: 'giam_nhip' | 'keo_dai' | 'bot_hoat_dong'; noiDung: string }[];
  /** Khi thời gian mong muốn ngắn hơn đợt. */
  haiGoi?: { botNoiDung: { soTuan: number; soBuoi: number; noiDung: string }; keoDai: { soTuan: number; soBuoi: number; noiDung: string } };
  doPhuTruCot: Record<string, string[]>;
  truCotTrong: { truCot: string; lyDo: string }[];
}

export interface PhuongAn { ten: 'can_bang' | 'nhe'; tuan: { tuan: number; loai: 'thuong' | SuKienTuan; con: Record<string, NgayKetQua[]> }[] }

/** Câu hỏi mỗi tuần cho nhà mà bố mẹ chưa chắc có mặt cuối tuần (QD-68). */
export interface HoiMoiTuan {
  tuan: number;
  /** Hỏi vào thứ Năm để còn kịp đổi lịch. */
  ngayHoi: NgayTuan;
  cau: string;
  khung: { ngay: NgayTuan; tu: Phut; den: Phut }[];
  neuDuoc: string[];
  thayThe: string[];
  /** Những ngày bố mẹ đã nhận lời tuần này. */
  daDuoc: NgayTuan[];
}

/** Đề xuất xếp lại khi ngày đi học quá ít giờ chơi (QD-75) hoặc giờ học tối làm con ngủ muộn (QD-79). Bố mẹ duyệt thì nơi gọi áp `doiLop`, `botViec` hoặc `boHocToi` vào hồ sơ rồi xếp lại. */
export interface DeXuatLich {
  con: string;
  loai: 'it_choi' | 'ngu_muon';
  canDuyet: true;
  lyDo: string;
  /** Các ngày đi học và phút tự chơi hiện tại của từng ngày. */
  ngay: NgayTuan[];
  choi: number[];
  /** Giờ đi ngủ hiện tại từng ngày (chỉ với `ngu_muon`). */
  ngu?: Phut[];
  /** Phương án tốt hơn đứng trước; rỗng khi không phương án nào có tác dụng. `choi` = phút tự chơi sau khi áp. */
  phuongAn: { ma: 'doi_lop' | 'bot_viec' | 'bo_hoc_toi'; ten: string; buoc: string[]; choi: number[]; /** Giờ đi ngủ từng ngày sau khi áp (chỉ với `ngu_muon`). */ ngu?: Phut[]; boHocToi?: NgayTuan[]; doiLop?: { lopId: string; ngay: NgayTuan; batDau: Phut; ketThuc: Phut }; botViec?: NgayTuan[] }[];
}

export interface KetQua {
  kiem: { ketQua: 'du' | 'du_voi_gia_dinh' | 'thieu'; thieu: string[]; cauHoiTiep: string[]; /** Từ QD-85 luôn rỗng. */ khoangBiKhoa: { con: string; ngay: NgayTuan; tu: Phut; den: Phut; lyDo: string }[] };
  giaDinh: { truong: string; giaTri: unknown; lyDo: string }[];
  mucTieu: MucTieuCon[];
  kyNang: KyNangCon[];
  goiYLop: GoiYLop[];
  /** Rỗng khi ngày đi học đủ giờ chơi. App không tự đổi lịch. */
  deXuatLich: DeXuatLich[];
  /** Tài khoản không subscribe: mảng rỗng (QD-13). */
  phuongAn: PhuongAn[];
  /** Rỗng khi bố mẹ luôn tham gia được. */
  hoiMoiTuan: HoiMoiTuan[];
  chonSan?: 'can_bang' | 'nhe';
  keHoach: KeHoachCon[];
  trangThai: TrangThai[];
  deSau: DeSau[];
  muaSam: MuaSam[];
  /** Tổng chi dự kiến mỗi tháng của kế hoạch (4 tuần một tháng). */
  nganSach?: { moiThang: number; thang: { thang: number; chi: [number, number] }[] };
  nhatKy: { lyDo: string[]; duLieuNhap: string[]; phienBan: { spec: 'v0.13'; hopDong: 'v2'; duLieu: string; thamSo: string } };
}

/** Thay đổi đột xuất (HĐ-5): chỉ trả đề xuất, không đổi lịch gốc. */
export interface DotXuat { con: string; ngay: NgayTuan; loai: 'lop_nghi' | 'mua' | 'om' | 've_muon' | 've_som'; lopId?: string; tuGio: Phut; ve?: Phut }
export interface KetQuaDotXuat { canDuyet: true; ngayMoi: NgayKetQua; thayDoi: string[]; lyDo: string; trangThai: TrangThai[] }

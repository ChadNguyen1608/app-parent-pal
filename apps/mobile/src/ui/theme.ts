// Bộ biến giao diện (theme) dùng chung: Soft Lavender / Warm Neutral (FB-006, HF-01 đã duyệt).
// Nguồn: Figma ParentPal, collection biến 21:474–21:486; hand-off HF-01/HF-02 v1.0 mục 2.
// Mọi màu, cỡ chữ, khoảng cách lấy từ đây; không viết mã màu rải rác trong màn.

/** Màu theo nghĩa. Tên trong ngoặc là tên biến trong Figma. */
export const C = {
  bgApp: '#F0EDF5', // nền app (color/background)
  surface: '#F8F5F9', // thẻ, ô (color/surface)
  secondary: '#E7E0F0', // nền phụ, hero (color/secondary)
  primary: '#7656C9', // hành động chính (color/primary)
  soft: '#D8CAEF', // nền nút phụ, tab đang chọn (color/soft)
  /** Chữ trên nền soft: #7656C9 trên #D8CAEF chỉ 3,45:1 (GAP-06), dùng màu đậm hơn để đạt 4,5:1. */
  primaryStrong: '#5B3FA8',
  text: '#30283F', // chữ chính (color/ink)
  textSecondary: '#625B70', // chữ phụ (color/muted)
  border: '#DCD5E5', // viền (color/border)
  gold: '#E5AF38', // license Subscribed (color/gold)
  goldBg: '#F8EAC6', // nền sao Subscribed (color/goldBg)
  /** Viền sao vàng: #E5AF38 trên #F8EAC6 chỉ 1,67:1 (GAP-06); viền đậm để nhận ra trạng thái. */
  goldStroke: '#9A6B00',
  disabled: '#D9D7E1', // ô khóa, nút tắt (color/gray)
  danger: '#B84B57', // xóa, lỗi (color/danger)
  dangerBg: '#F6E3E5',
  input: '#F5F2F7', // ô nhập (đặc tả, chưa có trong Figma)
  onPrimary: '#FFFFFF',
} as const;

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, page: 20 } as const;
export const RADIUS = { card: 18, sm: 12, pill: 999, modal: 24 } as const;
/** Vùng bấm: nút mặc định 48, tối thiểu 44 (baseline). */
export const TOUCH = { button: 48, min: 44 } as const;

/** Font Inter theo độ đậm. Trên Android, font tự nạp phải chọn đúng tệp theo độ đậm. */
export const FONT = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export function fontFor(weight: string | number | undefined): string {
  const w = typeof weight === 'number' ? weight : weight === 'bold' ? 700 : weight === 'normal' || weight === undefined ? 400 : Number(weight) || 400;
  if (w >= 700) return FONT.bold;
  if (w >= 600) return FONT.semibold;
  if (w >= 500) return FONT.medium;
  return FONT.regular;
}

/** Cỡ chữ: tiêu đề 24–28, mục 18–20, thân 14–16, chú thích 11–12. */
export const TYPE = {
  h1: { fontSize: 26, lineHeight: 32, fontFamily: FONT.bold, color: C.text },
  section: { fontSize: 20, lineHeight: 26, fontFamily: FONT.semibold, color: C.text },
  body: { fontSize: 16, lineHeight: 22, fontFamily: FONT.regular, color: C.text },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontFamily: FONT.semibold, color: C.text },
  small: { fontSize: 14, lineHeight: 20, fontFamily: FONT.regular, color: C.textSecondary },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: FONT.regular, color: C.textSecondary },
} as const;

// Ảnh minh họa đóng gói trong app (phụ lục asset HF-01/HF-02). Bản gốc PNG giữ trên Drive (MD5 khớp phụ lục);
// bản trong app thu nhỏ đủ nét ở 3x và lưu WebP: assets/images/parentpal/<PHẠM-VI>_<AST-ID>_<tên>.webp.
// AST-007 (tấm 2×2) chưa dùng: 6 ô tính năng dùng icon vẽ bằng mã (chủ sản phẩm duyệt 05/12/2026).
import type { ImageSourcePropType } from 'react-native';

export const ART: Record<'familyHero' | 'familyNotification' | 'childHeader', ImageSourcePropType | null> = {
  familyHero: require('../../assets/images/parentpal/HF-01_AST-001_family-hero.webp'),
  familyNotification: require('../../assets/images/parentpal/HF-01_AST-005_family-notification.webp'),
  // Minh họa, không phải ảnh trẻ thật; dùng chung cho mọi con.
  childHeader: require('../../assets/images/parentpal/HF-02_AST-006_child-minh.webp'),
};

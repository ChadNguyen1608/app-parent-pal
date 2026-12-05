// Ảnh minh họa đóng gói trong app (phụ lục asset HF-01/HF-02). Ảnh gốc giữ trên Drive; bản trong app đã thu nhỏ.
// null: chưa có tệp, màn hiện khung nền nhạt đúng kích thước.
import type { ImageSourcePropType } from 'react-native';

export const ART: Record<'familyHero' | 'familyNotification' | 'childHeader', ImageSourcePropType | null> = {
  familyHero: null, // HF-01_AST-001_family-hero.png
  familyNotification: null, // HF-01_AST-005_family-notification.png
  childHeader: null, // HF-02_AST-006_child-minh.png (minh họa, không phải ảnh trẻ thật)
};

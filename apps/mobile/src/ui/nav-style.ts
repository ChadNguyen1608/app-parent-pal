// Kiểu thanh tiêu đề và thanh tab dùng chung cho expo-router (Stack, Tabs).
import { C, FONT } from './theme';

export const STACK_OPTIONS = {
  headerStyle: { backgroundColor: C.bgApp },
  headerTitleStyle: { fontFamily: FONT.semibold, color: C.text, fontSize: 18 },
  headerTintColor: C.primary,
  headerShadowVisible: false,
  contentStyle: { backgroundColor: C.bgApp },
} as const;

export const TABS_OPTIONS = {
  // Màn trong tab tự có tiêu đề (H1) như Figma; màn nào cần thanh tiêu đề thì bật riêng.
  headerShown: false,
  headerStyle: { backgroundColor: C.bgApp },
  headerTitleStyle: { fontFamily: FONT.semibold, color: C.text, fontSize: 18 },
  headerShadowVisible: false,
  sceneStyle: { backgroundColor: C.bgApp },
  tabBarActiveTintColor: C.primaryStrong,
  tabBarInactiveTintColor: C.textSecondary,
  tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.border },
  tabBarLabelStyle: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16 },
} as const;

/** Thanh tab cao đủ cho chữ Inter có dấu (chiều cao mặc định cắt mất dấu dưới), cộng vùng an toàn dưới đáy. */
export function tabsOptions(bottomInset: number) {
  return {
    ...TABS_OPTIONS,
    tabBarStyle: { ...TABS_OPTIONS.tabBarStyle, height: 68 + bottomInset, paddingTop: 4, paddingBottom: 6 + bottomInset },
  };
}

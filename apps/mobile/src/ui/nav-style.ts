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
  headerStyle: { backgroundColor: C.bgApp },
  headerTitleStyle: { fontFamily: FONT.semibold, color: C.text, fontSize: 18 },
  headerShadowVisible: false,
  sceneStyle: { backgroundColor: C.bgApp },
  tabBarActiveTintColor: C.primaryStrong,
  tabBarInactiveTintColor: C.textSecondary,
  tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.border },
  tabBarLabelStyle: { fontFamily: FONT.medium, fontSize: 12 },
} as const;

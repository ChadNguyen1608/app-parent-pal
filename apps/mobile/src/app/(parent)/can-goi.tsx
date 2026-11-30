import { useLocalSearchParams, useRouter } from 'expo-router';

import { PlanRequiredView } from '@/ui/PlanRequired';

// Màn "Cần gói" (D-77). rule: mã quy tắc máy chủ báo (FS-CAP.child, DEV-01).
export default function CanGoi() {
  const router = useRouter();
  const { rule } = useLocalSearchParams<{ rule?: string }>();
  return <PlanRequiredView rule={rule ?? null} onBack={() => (router.canGoBack() ? router.back() : router.replace('/(parent)/(tabs)/gia-dinh'))} />;
}

import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { LAB_ENABLED } from '@/variant';
import { t } from '@/content/cau-chu';

/** Đường vào màn đo nhắc giờ; không hiện khi biến thể không bật lab. */
export function LabLink() {
  if (!LAB_ENABLED) return null;
  return (
    <Link href="/lab" style={styles.link}>
      <Text>{t('lab_link.chu.do_nhac_gio_ban_noi')}</Text>
    </Link>
  );
}

const styles = StyleSheet.create({ link: { color: '#208AEF', marginTop: 16, fontWeight: '600' } });

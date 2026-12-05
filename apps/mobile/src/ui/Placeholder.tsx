import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './Text';
import { C, FONT, RADIUS, SPACE } from './theme';

export function Placeholder({ title, note, children, top }: { title: string; note: string; children?: ReactNode; top?: boolean }) {
  return (
    <SafeAreaView style={styles.root} edges={top ? ['top', 'left', 'right'] : ['bottom', 'left', 'right']}>
      <View style={styles.box}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        <View style={styles.card}>
          <Text style={styles.note}>{note}</Text>
        </View>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgApp },
  box: { padding: SPACE.page, gap: SPACE.md },
  title: { fontSize: 26, lineHeight: 32, fontFamily: FONT.bold, color: C.text },
  card: { backgroundColor: C.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: C.border, padding: SPACE.lg },
  note: { color: C.textSecondary, fontSize: 15, lineHeight: 21 },
});

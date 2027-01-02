import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';
import { palette } from '@/constants/design-system';

export function PageIntro({ icon, eyebrow, title, description, tint = palette.brand, background = palette.brandSoft }) {
  return <View style={styles.card}>
    <View style={[styles.orb, { backgroundColor: background }]} />
    <View style={[styles.icon, { backgroundColor: background }]}><Icon name={icon} size={27} color={tint} /></View>
    <View style={styles.copy}>
      {eyebrow ? <Text style={[styles.eyebrow, { color: tint }]}>{eyebrow}</Text> : null}
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, paddingHorizontal: 2, backgroundColor: 'transparent' },
  orb: { position: 'absolute', width: 150, height: 150, borderRadius: 75, right: -45, top: -85, opacity: 0 },
  icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 3 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 26, fontWeight: '800', color: palette.ink, letterSpacing: -0.7 },
  description: { fontSize: 12, lineHeight: 18, color: palette.muted },
});

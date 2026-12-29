import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';

export function PageIntro({ icon, eyebrow, title, description, tint = '#087CC4', background = '#E3F2FF' }) {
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
  card: { overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20, backgroundColor: '#FFFFFF', borderColor: '#DCE7F1', borderWidth: 1, borderRadius: 22, elevation: 1, shadowColor: '#17324D', shadowOpacity: 0.05, shadowRadius: 10 },
  orb: { position: 'absolute', width: 150, height: 150, borderRadius: 75, right: -45, top: -85, opacity: 0.7 },
  icon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 3 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { fontSize: 26, fontWeight: '800', color: '#17324D' },
  description: { fontSize: 15, lineHeight: 22, color: '#52687D' },
});

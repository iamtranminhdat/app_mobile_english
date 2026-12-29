import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { PageIntro } from '@/components/page-intro';
import { Icon } from '@/components/visual-ui';

export function StatsPanel({ sessions, reviewedCount, savedCount, totalWords, onBadges }) {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 6 + index);
    return { key: date.toDateString(), label: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()],
      count: sessions.filter(session => new Date(session.completedAt).toDateString() === date.toDateString()).length };
  });
  const max = Math.max(1, ...days.map(day => day.count));
  const active = new Set(sessions.map(session => new Date(session.completedAt).toDateString()));
  const cursor = new Date(today);
  if (!active.has(cursor.toDateString())) { cursor.setDate(cursor.getDate() - 1); }
  let streak = 0;
  while (active.has(cursor.toDateString())) { streak++; cursor.setDate(cursor.getDate() - 1); }
  const metrics = [
    { value: streak, label: 'Ngày liên tiếp', color: '#E8F3FF', tint: '#1AA2F0', icon: 'flame' },
    { value: sessions.length, label: 'Phiên luyện', color: '#F3E8FF', tint: '#8B3FE0', icon: 'target' },
    { value: reviewedCount, label: 'Từ đã ôn', color: '#E1F6E9', tint: '#22A650', icon: 'book' },
    { value: savedCount, label: 'Từ đã lưu', color: '#FFF0DC', tint: '#E27400', icon: 'bookmark' },
  ];
  return <View style={styles.stack}>
    <PageIntro icon="chart" eyebrow="BÁO CÁO HỌC TẬP" title="Tiến bộ của bạn" description="Nhìn lại những buổi học gần đây." tint="#6841B8" background="#F0E9FF" />
    <View style={styles.grid}>{metrics.map(item => <View key={item.label} style={[styles.metric, { backgroundColor: item.color }]}>
      <Icon name={item.icon} size={23} color={item.tint} />
      <Text style={[styles.number, { color: item.tint }]}>{item.value}</Text><Text style={styles.muted}>{item.label}</Text>
    </View>)}</View>
    <View style={styles.card}>
      <Text style={styles.heading}>Nhịp học tuần này</Text>
      <Text style={styles.muted}>Số phiên hoàn thành trong 7 ngày</Text>
      <View style={styles.chart}>{days.map((day, index) => <View key={day.key} style={styles.column}>
        <Text style={styles.muted}>{day.count}</Text>
        <View style={styles.track}><View style={[styles.bar, { height: (day.count / max * 100) + '%', backgroundColor: index === 6 ? '#22A650' : '#1AA2F0' }]} /></View>
        <Text style={styles.muted}>{day.label}</Text>
      </View>)}</View>
    </View>
    <View style={styles.card}>
      <Text style={styles.heading}>Từ vựng đã ôn</Text>
      <Text style={styles.muted}>{reviewedCount} / {totalWords} từ</Text>
      <View style={styles.progress}><View style={[styles.bar, { width: (totalWords ? Math.min(100, reviewedCount / totalWords * 100) : 0) + '%', height: '100%', backgroundColor: '#22A650' }]} /></View>
    </View>
    <Pressable accessibilityRole="button" style={styles.card} onPress={onBadges}>
      <Text style={styles.heading}>Xem huy hiệu →</Text>
    </Pressable>
    <View style={styles.card}><Text style={styles.heading}>Hoạt động gần đây</Text>
      {sessions.length ? sessions.slice(0, 10).map((session, index) => <View key={session.completedAt + index} style={styles.entry}>
        <Text style={styles.body}>{session.label}{session.score ? ' · ' + session.score : ''}</Text>
        <Text style={styles.muted}>{new Date(session.completedAt).toLocaleDateString('vi-VN')}</Text>
      </View>) : <Text style={styles.muted}>Hoàn thành một phiên luyện để xem lịch sử.</Text>}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  stack: { gap: 14 },
  title: { fontSize: 26, fontWeight: '900', color: '#1B2434' },
  heading: { fontSize: 19, fontWeight: '800', color: '#1B2434' },
  body: { fontSize: 15, color: '#1B2434', fontWeight: '700' },
  muted: { fontSize: 13, color: '#6B7788' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  metric: { width: '48.5%', borderRadius: 16, padding: 14, gap: 4 },
  number: { fontSize: 24, fontWeight: '900' },
  card: { backgroundColor: '#FFFFFF', borderColor: '#E4EBF3', borderWidth: 1, borderRadius: 20, padding: 16, gap: 9 },
  chart: { flexDirection: 'row', gap: 7, marginTop: 8 },
  column: { flex: 1, alignItems: 'center', gap: 5 },
  track: { height: 84, width: '100%', backgroundColor: '#E8F3FF', borderRadius: 9, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 8 },
  progress: { height: 9, backgroundColor: '#E4EBF3', borderRadius: 5, overflow: 'hidden' },
  entry: { paddingVertical: 8, borderTopColor: '#E4EBF3', borderTopWidth: 1, gap: 3 },
});

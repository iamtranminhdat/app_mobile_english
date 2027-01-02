import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/app-text';
import { PageIntro } from '@/components/page-intro';
import { Icon } from '@/components/visual-ui';
import { palette } from '@/constants/design-system';

export function StatsPanel({ sessions, reviewedCount, savedCount, totalWords, onBadges }) {
  const { width } = useWindowDimensions();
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
    { value: streak, label: 'Ngày liên tiếp', color: palette.tealSoft, tint: palette.green, icon: 'flame' },
    { value: sessions.length, label: 'Phiên luyện', color: palette.violetSoft, tint: palette.violet, icon: 'target' },
    { value: reviewedCount, label: 'Từ đã ôn', color: palette.brandSoft, tint: palette.brand, icon: 'book' },
    { value: savedCount, label: 'Từ đã lưu', color: palette.amberSoft, tint: palette.amber, icon: 'bookmark' },
  ];
  return <View style={styles.stack}>
    <PageIntro icon="chart" eyebrow="BÁO CÁO HỌC TẬP" title="Tiến bộ của bạn" description="Nhìn lại những buổi học gần đây." tint="#6841B8" background="#F0E9FF" />
    <View style={[styles.grid, width >= 700 && styles.gridWide]}>{metrics.map(item => <View key={item.label} style={[styles.metric, width >= 700 && styles.metricWide]}>
      <View style={[styles.metricIcon, { backgroundColor: item.color }]}><Icon name={item.icon} size={18} color={item.tint} /></View>
      <Text style={[styles.number, { color: item.tint }]}>{item.value}</Text><Text style={styles.muted}>{item.label}</Text>
    </View>)}</View>
    <View style={styles.card}>
      <View style={styles.cardHeading}><View><Text style={styles.heading}>Nhịp học tuần này</Text><Text style={styles.muted}>Số phiên hoàn thành trong 7 ngày gần nhất</Text></View><View style={styles.chartLegend}><View style={styles.legendDot} /><Text style={styles.muted}>Phiên học</Text></View></View>
      <View style={styles.chart}>{days.map((day, index) => <View key={day.key} style={styles.column}>
        <Text style={styles.muted}>{day.count}</Text>
        <View style={styles.track}><View style={[styles.bar, { height: (day.count / max * 100) + '%', backgroundColor: index === 6 ? '#22A650' : '#1AA2F0' }]} /></View>
        <Text style={styles.muted}>{day.label}</Text>
      </View>)}</View>
    </View>
    <View style={styles.progressCard}>
      <View style={styles.progressHeader}><View style={styles.progressIcon}><Icon name="book" size={18} color={palette.brand} /></View><View style={styles.progressCopy}><Text style={styles.heading}>Từ vựng đã ôn</Text><Text style={styles.muted}>{reviewedCount} trên {totalWords} từ trong thư viện</Text></View><Text style={styles.progressPercent}>{totalWords ? Math.round(reviewedCount / totalWords * 100) : 0}%</Text></View>
      <View style={styles.progress}><View style={[styles.bar, { width: (totalWords ? Math.min(100, reviewedCount / totalWords * 100) : 0) + '%', height: '100%', backgroundColor: palette.teal }]} /></View>
    </View>
    <Pressable accessibilityRole="button" style={styles.badgeCallout} onPress={onBadges}>
      <View style={styles.badgeCalloutIcon}><Icon name="spark" size={20} color={palette.amber} /></View><View style={styles.progressCopy}><Text style={styles.badgeCalloutTitle}>Mở khóa thành tích</Text><Text style={styles.badgeCalloutBody}>Mỗi phiên luyện là một bước tiến mới.</Text></View><Icon name="arrow" size={18} color={palette.brand} />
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
  title: { fontSize: 26, fontWeight: '900', color: palette.ink },
  heading: { fontSize: 16, fontWeight: '800', color: palette.ink },
  body: { fontSize: 13, color: palette.text, fontWeight: '700' },
  muted: { fontSize: 10, color: palette.muted, marginTop: 3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 9 },
  gridWide: { flexWrap: 'nowrap' },
  metric: { width: '48.5%', minHeight: 112, borderRadius: 15, padding: 13, gap: 5, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line },
  metricWide: { width: '24%' },
  metricIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  number: { marginTop: 2, fontSize: 23, fontWeight: '900' },
  card: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 17, padding: 17, gap: 10 },
  cardHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  chartLegend: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.brand },
  chart: { flexDirection: 'row', gap: 9, marginTop: 8 },
  column: { flex: 1, alignItems: 'center', gap: 5 },
  track: { height: 84, width: '100%', maxWidth: 42, backgroundColor: '#EEF4F7', borderRadius: 8, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 8 },
  progressCard: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 17, padding: 17, gap: 14 },
  progressHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: palette.brandSoft, alignItems: 'center', justifyContent: 'center' },
  progressCopy: { flex: 1 },
  progressPercent: { color: palette.brand, fontSize: 17, fontWeight: '900' },
  progress: { height: 8, backgroundColor: '#EAF0F4', borderRadius: 5, overflow: 'hidden' },
  badgeCallout: { minHeight: 68, paddingHorizontal: 15, paddingVertical: 12, borderRadius: 15, backgroundColor: palette.amberSoft, flexDirection: 'row', alignItems: 'center', gap: 10 },
  badgeCalloutIcon: { width: 35, height: 35, borderRadius: 11, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' },
  badgeCalloutTitle: { color: palette.ink, fontSize: 11, fontWeight: '800' },
  badgeCalloutBody: { marginTop: 3, color: palette.muted, fontSize: 9 },
  entry: { paddingVertical: 9, borderTopColor: palette.line, borderTopWidth: 1, gap: 3 },
});

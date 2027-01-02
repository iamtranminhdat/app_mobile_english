import { Image, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { palette } from '@/constants/design-system';

export const editorialFont = 'FluentlySansBold';

const iconSources = {
  reviewed: require('../../assets/images/fluently-icon-reviewed.png'),
  mic: require('../../assets/images/fluently-icon-mic.png'),
  volume: require('../../assets/images/fluently-icon-volume.png'),
  home: require('../../assets/images/fluently-icon-home.png'),
  book: require('../../assets/images/fluently-icon-book.png'),
  cards: require('../../assets/images/fluently-icon-cards.png'),
  target: require('../../assets/images/fluently-icon-target.png'),
  user: require('../../assets/images/fluently-icon-user.png'),
  search: require('../../assets/images/fluently-icon-search.png'),
  flame: require('../../assets/images/fluently-icon-flame.png'),
  bookmark: require('../../assets/images/fluently-icon-bookmark.png'),
  arrow: require('../../assets/images/fluently-icon-arrow.png'),
  chevron: require('../../assets/images/fluently-icon-chevron.png'),
  spark: require('../../assets/images/fluently-icon-spark.png'),
  pen: require('../../assets/images/fluently-icon-pen.png'),
  chart: require('../../assets/images/fluently-icon-chart.png'),
};

export function Icon({ name, size = 22, color = '#0E86CF', style }) {
  return <Image accessible={false} source={iconSources[name]} resizeMode="contain"
    style={[{ width: size, height: size, tintColor: color }, style]} />;
}

export function BrandMark() {
  return <Image source={require('../../assets/images/fluently-logo.png')} style={styles.logo} resizeMode="contain" accessible={false} />;
}

export function LessonTile({ lesson, onPress, index = 0 }) {
  const covers = ['#DCEEFF', '#FFE7D4', '#EAE3FF', '#DDF3E7'];
  const accents = ['#1AA2F0', '#FF8A00', '#8B3FE0', '#22A650'];
  const color = accents[index % accents.length];
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({ pressed }) => [styles.lesson, pressed && styles.pressed]}>
    <View style={[styles.lessonCover, { backgroundColor: covers[index % covers.length] }]}>
      <View style={styles.coverDecor} />
      <View style={styles.coverIcon}><Icon name="book" size={42} color={color} /></View>
      <View style={styles.coverLevel}><Text style={styles.level}>{lesson.level || 'BÀI HỌC'}</Text></View>
      <View style={[styles.coverArrow, { backgroundColor: color }]}><Icon name="arrow" size={16} color="#FFFFFF" /></View>
    </View>
    <View style={styles.lessonInfo}>
      <Text style={styles.lessonTitle}>{lesson.title}</Text>
      {lesson.description ? <Text numberOfLines={3} style={styles.description}>{lesson.description}</Text> : null}
      <Text style={styles.meta}>{lesson.vocabularies_count ?? 0} từ mới · {lesson.questions_count ?? 0} câu hỏi</Text>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  logo: { width: 42, height: 42 },
  brandMark: { width: 39, height: 39, borderRadius: 10, backgroundColor: '#0E86CF', alignItems: 'center', justifyContent: 'center' },
  lesson: { flexGrow: 1, minWidth: 0, borderRadius: 22, overflow: 'hidden', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, elevation: 2 },
  lessonCover: { height: 122, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  coverDecor: { position: 'absolute', width: 180, height: 180, borderRadius: 100, right: -40, bottom: -100, backgroundColor: '#FFFFFF88' },
  coverIcon: { width: 76, height: 76, borderRadius: 27, backgroundColor: '#FFFFFFB8', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] },
  coverLevel: { position: 'absolute', top: 9, left: 9, padding: 5, borderRadius: 9, backgroundColor: '#FFFFFFCC' },
  coverArrow: { position: 'absolute', bottom: 10, right: 10, padding: 5, borderRadius: 13 },
  lessonInfo: { padding: 14, gap: 7 },
  lessonTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  level: { color: '#0E86CF', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  number: { color: palette.muted, fontSize: 13, fontVariant: ['tabular-nums'] },
  lessonTitle: { fontFamily: editorialFont, fontSize: 24, lineHeight: 30, color: palette.ink, fontWeight: '500' },
  description: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  lessonFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 'auto', paddingTop: 12, borderTopWidth: 1, borderColor: palette.line },
  meta: { color: palette.muted, fontSize: 12, fontWeight: '600', flexShrink: 1 },
  pressed: { opacity: 0.72 },
});

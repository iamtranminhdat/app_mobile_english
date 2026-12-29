import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';
import { SpeechButton } from '@/components/speech-button';

const colors = ['#1AA2F0', '#22A650', '#8B3FE0', '#FF8A00'];
const covers = ['#DCEEFF', '#FFE7D4', '#EAE3FF', '#DDF3E7'];

function FeatureCard({ title, detail, icon, color, cover, onPress }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.feature, pressed && styles.pressed]}>
    <View style={[styles.cover, { backgroundColor: cover }]}>
      <View style={styles.decor} />
      <View style={[styles.featureIcon, { backgroundColor: color }]}><Icon name={icon} size={34} color="#FFFFFF" /></View>
      <View style={styles.coverTag}><Text style={styles.tag}>HỌC NGAY</Text></View>
      <View style={[styles.coverArrow, { backgroundColor: color }]}><Icon name="arrow" size={15} color="#FFFFFF" /></View>
    </View>
    <View style={styles.featureInfo}><Text numberOfLines={1} style={styles.featureTitle}>{title}</Text>
      <Text numberOfLines={2} style={styles.subtitle}>{detail}</Text></View>
  </Pressable>;
}

export function HomeDashboard({ lessons, grammar, words, savedCount, reviewed, goal, sessions, wide, desktop, source, configured,
  onPractice, onCourses, onProfile, onLesson, onGrammar, onWords, onAddWord, onReload }) {
  const today = new Date();
  const activeDays = new Set(sessions.map(session => new Date(session.completedAt).toDateString()));
  const cursor = new Date(today);
  if (!activeDays.has(cursor.toDateString())) { cursor.setDate(cursor.getDate() - 1); }
  let streak = 0;
  while (activeDays.has(cursor.toDateString())) { streak++; cursor.setDate(cursor.getDate() - 1); }
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() - 6 + index);
    return { key: day.toDateString(), label: day.toLocaleDateString('vi-VN', { weekday: 'short' }),
      active: activeDays.has(day.toDateString()), today: day.toDateString() === today.toDateString() };
  });
  const todayCount = sessions.filter(session => new Date(session.completedAt).toDateString() === today.toDateString()).length;
  const percent = words.length ? Math.min(100, Math.round(reviewed / words.length * 100)) : 0;
  const stats = [
    { value: words.length, label: 'Tổng từ', color: '#22A650', bg: '#E6F6E9' },
    { value: reviewed, label: 'Đã ôn', color: '#E27400', bg: '#FFF0DC' },
    { value: percent + '%', label: 'Tiến độ', color: '#1AA2F0', bg: '#DCEEFF' },
    { value: savedCount, label: 'Đã lưu', color: '#8B3FE0', bg: '#EBDDFF' },
  ];
  const quick = [
    { title: 'Thêm từ', detail: 'Sổ từ vựng cá nhân', icon: 'pen', color: '#1AA2F0', bg: '#DCEEFF', action: onAddWord },
    { title: 'Luyện tập', detail: 'Flashcard & games', icon: 'target', color: '#8B3FE0', bg: '#F3E8FF', action: () => onPractice('cards') },
    { title: 'Thành tích', detail: 'Xem huy hiệu', icon: 'spark', color: '#FF8A00', bg: '#FFF0DC', action: () => onPractice('badges') },
    { title: 'Tiến độ', detail: 'Theo dõi kết quả', icon: 'chart', color: '#22A650', bg: '#E1F6E9', action: onProfile },
  ];
  const heroCard = (
    <Pressable accessibilityRole="button" onPress={() => onPractice('cards')} style={[styles.hero, desktop && styles.heroDesktop]}>
      <View pointerEvents="none" style={styles.heroHalo} /><View pointerEvents="none" style={styles.heroHaloSmall} />
      <View style={styles.heroCopy}>
        <Text style={styles.eyebrow}>FLUENTLY · HỌC MỖI NGÀY</Text>
        <Text style={[styles.heroTitle, desktop && styles.heroTitleDesktop]}>Mỗi ngày một bước, tiếng Anh tiến xa</Text>
        <View style={styles.heroLink}><Text style={styles.heroLinkText}>Bắt đầu học</Text><Icon name="arrow" size={14} color="#FFFFFF" /></View>
      </View>
      <View style={styles.art}>
        <View style={styles.bookBack} />
        <View style={styles.book}><Icon name="book" size={37} color="#1AA2F0" /><View style={styles.bookLine} /><View style={[styles.bookLine, { width: 27 }]} /></View>
        <View style={styles.spark}><Icon name="spark" size={18} color="#8B3FE0" /></View>
      </View>
    </Pressable>
  );
  const statCards = (
    <View style={styles.stats}>{stats.map(item => <Pressable key={item.label} accessibilityRole="button" onPress={onProfile}
      style={[styles.stat, { backgroundColor: item.bg }, wide && styles.statWide]}>
      <Text style={[styles.statValue, { color: item.color }]}>{item.value}</Text><Text style={styles.statLabel}>{item.label}</Text>
    </Pressable>)}</View>
  );
  const streakCard = (
    <View style={[styles.streak, desktop && styles.streakDesktop]}>
      <View style={styles.streakHead}><Text style={styles.kicker}>CHUỖI NGÀY HỌC</Text>
        <View style={styles.badge}><Icon name="flame" size={16} color="#FFE5A8" /><Text style={styles.badgeText}>{todayCount}</Text></View>
      </View>
      <Text style={styles.streakCount}>{streak}<Text style={styles.unit}> ngày</Text></Text>
      <View style={styles.week}>{week.map(day => <View key={day.key} style={styles.day}>
        <View style={[styles.dot, day.active && styles.dotActive, day.today && styles.dotToday]} />
        <Text style={styles.dayLabel}>{day.label}</Text>
      </View>)}</View>
      <Text style={styles.goal}>Mục tiêu {goal} phút mỗi ngày</Text>
    </View>
  );

  return <View style={[styles.stack, desktop && styles.stackDesktop]}>
    {desktop ? <View style={styles.overview}>{heroCard}{streakCard}</View> : heroCard}
    {statCards}
    {!desktop ? streakCard : null}
    <Text accessibilityRole="header" style={[styles.quickTitle, desktop && styles.quickTitleDesktop]}>Truy cập nhanh</Text>
    <View style={styles.quickGrid}>{quick.map(item => <Pressable key={item.title} accessibilityRole="button" onPress={item.action} style={[styles.quick, desktop && styles.quickDesktop]}>
      <View style={[styles.quickIcon, { backgroundColor: item.bg }]}><Icon name={item.icon} size={22} color={item.color} /></View>
      <View style={styles.quickCopy}><Text style={styles.quickTitleText}>{item.title}</Text><Text style={styles.quickDetail}>{item.detail}</Text></View>
      <Icon name="arrow" size={15} color="#9AAAC0" />
    </Pressable>)}</View>
    <View style={styles.section}>
      <Heading title="Chủ đề nổi bật" action="Xem tất cả" onPress={onCourses} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {lessons.slice(0, 12).map((lesson, index) => <FeatureCard key={lesson.id} title={lesson.title}
          detail={lesson.description || 'Bài học tương tác'} icon="book" color={colors[index % 4]} cover={covers[index % 4]}
          onPress={() => onLesson(lesson)} />)}
        <FeatureCard title="Thẻ ghi nhớ" detail="Lật thẻ · ghi nhớ lâu" icon="cards" color="#8B3FE0" cover="#F3E8FF" onPress={() => onPractice('cards')} />
      </ScrollView>
    </View>
    <View style={styles.section}>
      <Heading title="Từ vựng mỗi ngày" action="Ôn tập" onPress={() => onPractice('review')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {words.slice(0, 12).map((word, index) => <View key={word.id} style={styles.wordFeature}>
          <View style={[styles.cover, { backgroundColor: covers[index % 4] }]}>
            <View style={styles.decor} /><View style={[styles.featureIcon, { backgroundColor: colors[index % 4] }]}><Icon name="book" size={32} color="#FFFFFF" /></View>
          </View>
          <View style={styles.featureInfo}><Text style={styles.featureTitle}>{word.word}</Text><Text style={styles.subtitle}>{word.meaning_vi}</Text>
            <SpeechButton text={word.word} label="Nghe" /></View>
        </View>)}
      </ScrollView>
    </View>
    <View style={styles.section}>
      <Heading title="Ngữ pháp thực hành" action="Mở bài giảng" onPress={onCourses} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {grammar.slice(0, 8).map((item, index) => <FeatureCard key={item.id} title={item.title} detail={item.structure || 'Bài giảng ngữ pháp'}
          icon="book" color={colors[index % 4]} cover={covers[index % 4]} onPress={() => onGrammar(item)} />)}
        <FeatureCard title="Luyện tập tổng hợp" detail="Điền từ · nối câu · sắp xếp" icon="pen" color="#22A650" cover="#DDF3E7" onPress={() => onPractice('fill')} />
      </ScrollView>
    </View>
    <View style={styles.section}>
      <Heading title="Luyện nghe nói mỗi ngày" action="Luyện nói" onPress={() => onPractice('speaking')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
        {[
          { title: 'Luyện phát âm', detail: 'Đọc câu · nhận xét ngay', icon: 'mic', mode: 'speaking' },
          { title: 'Luyện nghe', detail: 'Nghe và chọn nghĩa', icon: 'volume', mode: 'listening' },
          { title: 'Luyện đề kiểm tra', detail: 'Làm bài · xem kết quả', icon: 'cards', mode: 'exam' },
          { title: 'Kế hoạch cải thiện', detail: 'Theo dõi lịch học', icon: 'chart', mode: 'plan' },
        ].map((item, index) => <FeatureCard key={item.mode} {...item} color={colors[index]} cover={covers[index]} onPress={() => onPractice(item.mode)} />)}
      </ScrollView>
    </View>
    <View style={styles.streakHead}><Text style={styles.subtitle}>{source === 'live' ? 'Nội dung đã cập nhật' : source === 'loading' ? 'Đang tải nội dung' : 'Đang dùng nội dung mẫu'}</Text>
      {configured ? <Text onPress={onReload} style={styles.link}>Tải lại</Text> : null}</View>
  </View>;
}

function Heading({ title, action, onPress }) {
  return <View style={styles.heading}><Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
    <Text accessibilityRole="button" onPress={onPress} style={styles.link}>{action} →</Text></View>;
}

const styles = StyleSheet.create({
  stack: { gap: 15 },
  stackDesktop: { gap: 20 },
  overview: { flexDirection: 'row', alignItems: 'stretch', gap: 16 },
  heroHalo: { position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -50, top: -120, backgroundColor: '#FFFFFF16' },
  heroHaloSmall: { position: 'absolute', width: 150, height: 150, borderRadius: 75, right: 85, bottom: -100, backgroundColor: '#FFFFFF12' },
  heroTitleDesktop: { fontSize: 29, lineHeight: 36 },
  heroDesktop: { flex: 1.7, minHeight: 190, padding: 24 },
  streakDesktop: { flex: 1, justifyContent: 'space-between', padding: 18 },
  quickTitleDesktop: { textAlign: 'left', marginTop: 0 },
  quickDesktop: { width: '24%', minHeight: 72, padding: 12 },
  hero: { minHeight: 154, padding: 17, borderRadius: 22, backgroundColor: '#087CA7', flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroCopy: { flex: 1, paddingRight: 5, gap: 7 },
  eyebrow: { color: '#C9F3F4', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 22, lineHeight: 27, fontWeight: '900' },
  heroLink: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: '#1AA2F0', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16 },
  heroLinkText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  art: { width: 95, height: 112, alignItems: 'center', justifyContent: 'center' },
  bookBack: { position: 'absolute', width: 69, height: 91, borderRadius: 12, backgroundColor: '#8D77E8', transform: [{ rotate: '11deg' }, { translateX: 8 }] },
  book: { width: 68, height: 91, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', elevation: 4, transform: [{ rotate: '-7deg' }] },
  bookLine: { width: 38, height: 4, marginTop: 6, borderRadius: 4, backgroundColor: '#DCEBE3' },
  spark: { position: 'absolute', right: 0, bottom: 8, padding: 7, borderRadius: 12, backgroundColor: '#F3E8FF' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  stat: { width: '48.5%', minHeight: 70, alignItems: 'center', justifyContent: 'center', borderRadius: 15 },
  statWide: { width: '24%' },
  statValue: { fontSize: 23, fontWeight: '900' },
  statLabel: { color: '#6B7788', fontSize: 12, marginTop: 2 },
  streak: { backgroundColor: '#1689C4', borderRadius: 21, padding: 17, gap: 8 },
  streakHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: '#FFF3D9', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFFFFF35', borderRadius: 15, padding: 6 },
  badgeText: { color: '#FFFFFF', fontWeight: '900' },
  streakCount: { color: '#FFFFFF', fontSize: 32, fontWeight: '900' },
  unit: { fontSize: 14, fontWeight: '800' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 4 },
  dot: { width: 23, height: 23, borderRadius: 12, backgroundColor: '#FFFFFF55' },
  dotActive: { backgroundColor: '#BDEAFF' },
  dotToday: { backgroundColor: '#FFE5A8', borderWidth: 2, borderColor: '#FFF4D6' },
  dayLabel: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  goal: { color: '#E3F5FF', fontSize: 12 },
  quickTitle: { textAlign: 'center', color: '#1B2434', fontSize: 18, fontWeight: '900', marginTop: 5 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  quick: { width: '48.5%', minHeight: 68, padding: 8, borderRadius: 17, borderWidth: 1, borderColor: '#E4EBF3', backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', gap: 7, elevation: 1 },
  quickIcon: { width: 37, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  quickCopy: { flex: 1, minWidth: 0 },
  quickTitleText: { color: '#1B2434', fontSize: 13, fontWeight: '900' },
  quickDetail: { color: '#6B7788', fontSize: 10, marginTop: 3 },
  section: { gap: 9 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionTitle: { color: '#1B2434', fontSize: 20, fontWeight: '900', flexShrink: 1 },
  link: { color: '#0E86CF', fontSize: 13, fontWeight: '800' },
  shelf: { gap: 10, paddingBottom: 6, paddingRight: 4 },
  feature: { width: 232, backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: 1, borderColor: '#E4EBF3', overflow: 'hidden', elevation: 2 },
  wordFeature: { width: 205, backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: 1, borderColor: '#E4EBF3', overflow: 'hidden', elevation: 2 },
  cover: { height: 122, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  decor: { position: 'absolute', width: 180, height: 180, borderRadius: 100, right: -40, bottom: -100, backgroundColor: '#FFFFFF88' },
  featureIcon: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] },
  coverTag: { position: 'absolute', top: 9, left: 9, backgroundColor: '#FFFFFFCC', padding: 5, borderRadius: 9 },
  tag: { color: '#405665', fontSize: 9, fontWeight: '900' },
  coverArrow: { position: 'absolute', right: 10, bottom: 10, borderRadius: 13, padding: 5 },
  featureInfo: { padding: 13, gap: 5 },
  featureTitle: { color: '#1B2434', fontSize: 16, fontWeight: '900' },
  subtitle: { color: '#6B7788', fontSize: 13, lineHeight: 19 },
  pressed: { opacity: 0.75 },
});

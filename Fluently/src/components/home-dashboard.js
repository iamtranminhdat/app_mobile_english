import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { editorialFont, Icon } from '@/components/visual-ui';
import { SpeechButton } from '@/components/speech-button';
import { palette } from '@/constants/design-system';

const colors = ['#32B5F1', '#38C985', '#A46BFA', '#FFA43B'];
const covers = ['#1D3B59', '#493445', '#302C50', '#21433D'];

function youtubeId(url) {
  if (!url) { return null; }
  const match = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return match?.[1] || null;
}

function FeatureCard({ title, detail, icon, color, cover, level, image, isVideo, onPress }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.feature, pressed && styles.pressed]}>
    <View style={[styles.cover, { backgroundColor: cover }]}>
      {image ? <Image source={{ uri: image }} resizeMode="cover" style={styles.coverImage} /> : null}
      {!image ? <View style={styles.decor} /> : <View style={styles.imageShade} />}
      {!image ? <View style={[styles.featureIcon, { backgroundColor: color }]}><Icon name={icon} size={34} color="#FFFFFF" /></View> : null}
      <View style={styles.coverTop}><View style={styles.coverTag}><Text style={styles.tag}>{isVideo ? '▶ YOUTUBE' : '✦ BÀI HỌC'}</Text></View><Text style={styles.levelBadge}>{level || 'A1'}</Text></View>
      <View style={[styles.coverArrow, { backgroundColor: color }]}><Icon name="arrow" size={15} color="#FFFFFF" /></View>
    </View>
    <View style={styles.featureInfo}><Text numberOfLines={2} style={styles.featureTitle}>{title}</Text>
      <Text numberOfLines={2} style={styles.subtitle}>{detail}</Text></View>
  </Pressable>;
}

function SkillTile({ item, desktop, wide }) {
  return <Pressable accessibilityRole="button" onPress={item.onPress} style={({ pressed }) => [styles.skillTile, wide && styles.skillTileWide, desktop && styles.skillTileDesktop, { backgroundColor: item.background, borderColor: item.border }, pressed && styles.pressed]}>
    <View style={styles.skillTileTop}><Text style={[styles.skillTag, { color: item.color, backgroundColor: item.color + '18' }]}>{item.tag}</Text><View style={[styles.skillArrow, { backgroundColor: item.color + '20' }]}><Icon name="arrow" size={14} color={item.color} /></View></View>
    <Text numberOfLines={2} style={styles.skillTitle}>{item.title}</Text><Text numberOfLines={3} style={styles.skillDetail}>{item.detail}</Text>
    <View style={[styles.skillDecoration, { backgroundColor: item.color + '20', borderColor: item.color + '30' }]}><Icon name={item.icon} size={29} color={item.color} /></View>
  </Pressable>;
}

export function HomeDashboard({ name, lessons, grammar, words, savedCount, reviewed, goal, sessions, wide, desktop, source, configured,
  onPractice, onCourses, onProfile, onLesson, onGrammar, onWords, onAddWord, onReload, onStories, onGames }) {
  const today = new Date();
  const activityCounts = new Map();
  sessions.forEach(session => {
    const date = new Date(session.completedAt).toDateString();
    activityCounts.set(date, (activityCounts.get(date) || 0) + 1);
  });
  const activeDays = new Set(activityCounts.keys());
  const cursor = new Date(today);
  if (!activeDays.has(cursor.toDateString())) { cursor.setDate(cursor.getDate() - 1); }
  let streak = 0;
  while (activeDays.has(cursor.toDateString())) { streak++; cursor.setDate(cursor.getDate() - 1); }
  const todayCount = sessions.filter(session => new Date(session.completedAt).toDateString() === today.toDateString()).length;
  const todayMinutes = Math.floor(sessions.filter(session => new Date(session.completedAt).toDateString() === today.toDateString()).reduce((total, session) => total + (session.durationSeconds || 0), 0) / 60);
  const week = Array.from({ length: 7 }, (_, index) => { const day = new Date(today); day.setDate(today.getDate() - 6 + index); return { key: day.toDateString(), label: day.toLocaleDateString('vi-VN', { weekday: 'short' }), active: activeDays.has(day.toDateString()), today: day.toDateString() === today.toDateString() }; });
  const firstDay = new Date(today);
  firstDay.setDate(today.getDate() - 90 - ((today.getDay() + 6) % 7));
  const heatmap = Array.from({ length: 13 }, (_, weekIndex) => Array.from({ length: 7 }, (_, dayIndex) => {
    const date = new Date(firstDay);
    date.setDate(firstDay.getDate() + weekIndex * 7 + dayIndex);
    return { key: date.toDateString(), count: date > today ? 0 : activityCounts.get(date.toDateString()) || 0, today: date.toDateString() === today.toDateString() };
  }));
  const totalStudyMinutes = Math.floor(sessions.reduce((total, session) => total + (session.durationSeconds || 0), 0) / 60);
  const tiles = [
    { tag: 'NGHE VÀ GÕ', title: 'Nghe chép', detail: 'Nghe câu mẫu, gõ lại nội dung', icon: 'volume', color: '#38BDF8', background: '#13283E', border: '#087BA5', onPress: () => onPractice('dictation') },
    { tag: 'NGHE RỒI NHẠI', title: 'Shadowing', detail: 'Nghe câu mẫu và luyện nói theo', icon: 'mic', color: '#49D2A5', background: '#112B2B', border: '#087960', onPress: () => onPractice('shadowing') },
    { tag: 'CHỌN CHỦ ĐỀ', title: 'Từ vựng', detail: 'Chọn chủ đề rồi học từ mới', icon: 'cards', color: '#B590FF', background: '#23183F', border: '#6A32AE', onPress: onCourses },
    { tag: 'A1 → C2', title: 'Ngữ pháp', detail: 'Cấu trúc và ví dụ theo trình độ', icon: 'book', color: '#FFAB55', background: '#2A1D20', border: '#9A4B16', onPress: () => onGrammar(null) },
    { tag: 'VIẾT MỖI NGÀY', title: 'Luyện viết', detail: 'Từ vựng trong câu', icon: 'pen', color: '#F68BB7', background: '#2D1830', border: '#963363', onPress: () => onPractice('writing') },
    { tag: 'GIAO TIẾP', title: 'Luyện nói', detail: 'Tự trả lời câu hỏi tiếng Anh', icon: 'mic', color: '#49D2A5', background: '#112B2B', border: '#087960', onPress: () => onPractice('speaking') },
    { tag: 'TOEIC', title: 'Luyện đề TOEIC', detail: 'Làm bài trắc nghiệm và xem điểm', icon: 'target', color: '#F68BB7', background: '#2D1830', border: '#963363', onPress: () => onPractice('exam') },
    { tag: 'VỪA CHƠI VỪA HỌC', title: 'Trò chơi', detail: 'Luyện gõ, đoán từ, nối từ theo chủ đề', icon: 'cards', color: '#F7C853', background: '#2B2118', border: '#A35A0C', onPress: onGames },
    { tag: 'THƯ VIỆN', title: 'Bài học', detail: 'Học từ vựng và ngữ pháp theo chủ đề', icon: 'book', color: '#A8DC62', background: '#1D2A1D', border: '#578829', onPress: lessons[0] ? () => onLesson(lessons[0]) : onCourses },
    { tag: 'ĐỌC HIỂU', title: 'Truyện', detail: 'Đọc truyện cổ tích song ngữ', icon: 'book', color: '#F6C86B', background: '#302718', border: '#A66A19', onPress: onStories },
  ];
  const monthLabel = today.toLocaleDateString('vi-VN', { month: 'long' }).toLocaleUpperCase('vi-VN');
  return <View style={[styles.stack, desktop && styles.stackDesktop]}>
    <View style={styles.dashboardHero}>
      <View style={styles.dashboardGreeting}><Text style={styles.dashboardTitle}>Chào {name?.trim().split(/\s+/)[0] || 'bạn'}, học tiếp nhé!</Text><Text style={styles.dashboardSubtitle}>Chuỗi {streak} ngày rồi đấy, giữ lửa hôm nay nhé.</Text></View>
      <View style={styles.dashboardSummary}>
        <View style={styles.dateTile}><Text style={styles.dateMonth}>{monthLabel}</Text><View style={styles.dateLine}><Text style={styles.dateNumber}>{today.getDate()}</Text><Text style={styles.dateWeekday}>{today.toLocaleDateString('vi-VN', { weekday: 'short' })}</Text></View></View>
        <View style={styles.streakMini}><View style={styles.streakMiniIcon}><Icon name="flame" size={21} color="#61BFF1" /></View><View><Text style={styles.streakMiniValue}>{streak} ngày</Text><Text style={styles.summaryCaption}>Chuỗi hiện tại</Text></View></View>
        <View style={styles.weekSummary}><View style={styles.weekHeader}>{week.map(day => <Text key={day.key} style={styles.weekSummaryLabel}>{day.label.replace('.', '')}</Text>)}</View><View style={styles.weekDots}>{week.map(day => <View key={day.key} style={[styles.weekSummaryDot, day.active && styles.weekSummaryActive, day.today && styles.weekSummaryToday]} />)}</View><Text style={styles.summaryCaption}>Tuần này · {week.filter(day => day.active).length}/7 ngày</Text></View>
        <View style={styles.goalSummary}><Text style={styles.goalSummaryLabel}>MỤC TIÊU HÔM NAY</Text><Text style={styles.goalSummaryValue}>{todayMinutes}<Text style={styles.goalSummaryUnit}> / {goal} phút</Text></Text><View style={styles.goalTrack}><View style={[styles.goalFill, { width: Math.min(100, Math.round(todayMinutes / Math.max(goal, 1) * 100)) + '%' }]} /></View></View>
        <Pressable accessibilityRole="button" onPress={() => onPractice('cards')} style={styles.checkinButton}><Icon name="flame" size={17} color="#FFFFFF" /><Text style={styles.checkinText}>Bắt đầu học</Text></Pressable>
      </View>
    </View>
    <View style={styles.todayHeading}><View><Text style={styles.todayTitle}>Hôm nay học gì?</Text><Text style={styles.todayHint}>Chọn một khối, học 10 phút là đủ.</Text></View></View>
    <View style={styles.skillGrid}>{tiles.map(tile => <SkillTile key={tile.title} item={tile} desktop={desktop} wide={wide} />)}</View>
    <View style={[styles.learningLayout, desktop && styles.learningLayoutDesktop]}>
      <View style={styles.learningMain}>
        <View style={[styles.progressPanel, desktop && styles.progressPanelDesktop, !desktop && styles.progressPanelMobile]}>
          <View style={[styles.progressHeader, !desktop && styles.progressHeaderMobile]}><View><Text style={styles.progressTitle}>Tiến độ 90 ngày</Text><Text style={styles.progressCaption}>Mỗi ô là một ngày học. Càng đậm, bạn càng chăm chỉ.</Text></View><View style={styles.heatLegend}><Text style={styles.heatLegendText}>Ít</Text>{[0, 1, 2, 3].map(level => <View key={level} style={[styles.heatLegendCell, level > 0 && styles['heatLevel' + level]]} />)}<Text style={styles.heatLegendText}>Nhiều</Text></View></View>
          <View style={[styles.heatContent, !desktop && styles.heatContentMobile]}><View style={[styles.heatGraph, !desktop && styles.heatGraphMobile]}><View style={styles.heatLabels}>{['T2', 'T4', 'T6', 'CN'].map(day => <Text key={day} style={styles.heatDayLabel}>{day}</Text>)}</View><ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.heatScroll}><View style={styles.heatGrid}>{heatmap.map((week, index) => <View key={index} style={styles.heatColumn}>{week.map(day => { const level = day.count === 0 ? 0 : day.count === 1 ? 1 : day.count < 4 ? 2 : 3; return <View key={day.key} style={[styles.heatCell, styles['heatLevel' + level], day.today && styles.heatToday]} />; })}</View>)}</View></ScrollView></View>
            <View style={[styles.heatMetrics, !desktop && styles.heatMetricsMobile]}>
              {[{ icon: 'chart', label: 'Ngày có học', value: activeDays.size + ' / 90' }, { icon: 'volume', label: 'Thời gian học', value: Math.floor(totalStudyMinutes / 60) + 'g ' + totalStudyMinutes % 60 + 'p' }, { icon: 'flame', label: 'Chuỗi dài nhất', value: streak + ' ngày' }, { icon: 'spark', label: 'Hoạt động chính', value: sessions.length ? 'Luyện tập' : 'Bắt đầu học' }].map(item => <View key={item.label} style={styles.heatMetric}><View style={styles.heatMetricHeader}><Icon name={item.icon} size={15} color="#55C8E8" /><Text style={styles.heatMetricLabel}>{item.label}</Text></View><Text style={styles.heatMetricValue}>{item.value}</Text></View>)}
            </View>
          </View>
          <View style={styles.progressFooter}><Text style={styles.progressFooterText}>{activeDays.size} ngày có học · {totalStudyMinutes} phút đã luyện</Text><Text style={styles.progressFooterAccent}>Chuỗi tốt nhất: {streak} ngày</Text></View>
        </View>
      </View>
      {desktop ? <View style={styles.rightRail}>
        <View style={styles.railCard}><View style={styles.railCardHeader}><View style={styles.railIcon}><Icon name="spark" size={18} color="#FFB94F" /></View><Text style={styles.railKicker}>MỐC THƯỞNG TIẾP THEO</Text></View><Text style={styles.railTitle}>Mốc 3 ngày</Text><Text style={styles.railDetail}>{streak >= 3 ? 'Bạn đã mở khóa huy hiệu Kiên trì.' : `Còn ${Math.max(1, 3 - streak)} ngày để nhận huy hiệu`}</Text><View style={styles.railTrack}><View style={[styles.railFill, { width: Math.min(100, Math.round(streak / 3 * 100)) + '%' }]} /></View><View style={styles.railFoot}><Text style={styles.railFootLabel}>{Math.min(streak, 3)} / 3 ngày</Text><Text style={styles.railFootAccent}>Huy hiệu · Kiên trì</Text></View></View>
        <View style={styles.railCard}><Text style={styles.railKicker}>GỢI Ý CHO BẠN</Text>
          {lessons[0] ? <Pressable accessibilityRole="button" onPress={() => onLesson(lessons[0])} style={styles.recommendationRow}><View style={[styles.recommendationIcon, { backgroundColor: '#34283C' }]}><Icon name="book" size={17} color="#D6A4FF" /></View><View style={styles.recommendationCopy}><Text style={styles.recommendationTitle}>Tiếp tục bài học</Text><Text numberOfLines={1} style={styles.recommendationDetail}>{lessons[0].title}</Text></View><Icon name="arrow" size={14} color="#8E9FB4" /></Pressable> : null}
          <Pressable accessibilityRole="button" onPress={() => onPractice('listening')} style={styles.recommendationRow}><View style={[styles.recommendationIcon, { backgroundColor: '#17394A' }]}><Icon name="volume" size={17} color="#58C5F2" /></View><View style={styles.recommendationCopy}><Text style={styles.recommendationTitle}>Luyện nghe 5 phút</Text><Text style={styles.recommendationDetail}>Giữ nhịp học mỗi ngày</Text></View><Icon name="arrow" size={14} color="#8E9FB4" /></Pressable>
          <Pressable accessibilityRole="button" onPress={() => onPractice('review')} style={styles.recommendationRow}><View style={[styles.recommendationIcon, { backgroundColor: '#3A3022' }]}><Icon name="cards" size={17} color="#F2B95E" /></View><View style={styles.recommendationCopy}><Text style={styles.recommendationTitle}>Ôn từ vựng</Text><Text style={styles.recommendationDetail}>{words.length} từ trong thư viện</Text></View><Icon name="arrow" size={14} color="#8E9FB4" /></Pressable>
        </View>
      </View> : null}
    </View>
    <View style={styles.section}><Heading title="Bài học nổi bật hôm nay" action="Xem tất cả" onPress={onCourses} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>{lessons.slice(0, 12).map((lesson, index) => {
      const videoUrl = lesson.youtube_url || lesson.video_url || lesson.video;
      const image = lesson.thumbnail_url || lesson.thumbnail || lesson.image_url || (youtubeId(videoUrl) ? `https://img.youtube.com/vi/${youtubeId(videoUrl)}/hqdefault.jpg` : null);
      return <FeatureCard key={lesson.id} title={lesson.title} detail={lesson.description || 'Bài học tương tác'} icon="book" color={colors[index % 4]} cover={covers[index % 4]} level={lesson.level} image={image} isVideo={Boolean(videoUrl)} onPress={() => onLesson(lesson)} />;
    })}</ScrollView></View>
    <View style={styles.section}><Heading title="Từ vựng mỗi ngày" action="Ôn tập" onPress={() => onPractice('review')} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>{words.slice(0, 12).map((word, index) => <View key={word.id} style={styles.wordFeature}><View style={[styles.cover, { backgroundColor: covers[index % 4] }]}><View style={styles.decor} /><View style={[styles.featureIcon, { backgroundColor: colors[index % 4] }]}><Icon name="book" size={32} color="#FFFFFF" /></View></View><View style={styles.featureInfo}><Text style={styles.featureTitle}>{word.word}</Text><Text style={styles.subtitle}>{word.meaning_vi}</Text><SpeechButton text={word.word} label="Nghe" /></View></View>)}</ScrollView></View>
    <View style={styles.section}><Heading title="Ngữ pháp thực hành" action="Mở bài giảng" onPress={() => onGrammar(null)} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>{grammar.slice(0, 8).map((item, index) => <FeatureCard key={item.id} title={item.title} detail={item.structure || 'Bài giảng ngữ pháp'} icon="book" color={colors[index % 4]} cover={covers[index % 4]} onPress={() => onGrammar(item)} />)}</ScrollView></View>
    <View style={styles.streakHead}><Text style={styles.subtitle}>{source === 'live' ? 'Nội dung đã cập nhật' : source === 'loading' ? 'Đang tải nội dung' : 'Đang dùng nội dung mẫu'}</Text>{configured ? <Text onPress={onReload} style={styles.link}>Tải lại</Text> : null}</View>
  </View>;
}
function Heading({ title, action, onPress }) {
  return <View style={styles.heading}><Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
    <Text accessibilityRole="button" onPress={onPress} style={styles.link}>{action} →</Text></View>;
}

const styles = StyleSheet.create({
  stack: { gap: 17 },
  stackDesktop: { gap: 21 },
  dashboardHero: { padding: 20, borderWidth: 1, borderColor: '#2E3C59', borderRadius: 20, backgroundColor: '#191F2F', gap: 16 },
  dashboardGreeting: { gap: 5 },
  dashboardTitle: { color: '#F4F7FB', fontFamily: editorialFont, fontSize: 27, fontWeight: '900', letterSpacing: -0.6 },
  dashboardSubtitle: { color: '#45A9E8', fontSize: 13, fontWeight: '600' },
  dashboardSummary: { minHeight: 88, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9, padding: 10, borderWidth: 1, borderColor: '#30395E', borderRadius: 16, backgroundColor: '#20243D' },
  dateTile: { width: 88, minHeight: 62, overflow: 'hidden', borderWidth: 1, borderColor: '#34415B', borderRadius: 12, backgroundColor: '#182237' },
  dateMonth: { paddingVertical: 4, color: '#FFFFFF', backgroundColor: '#DE386A', fontSize: 7, fontWeight: '900', textAlign: 'center', letterSpacing: 0.6 },
  dateLine: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  dateNumber: { color: '#F4F7FB', fontSize: 23, fontWeight: '900' },
  dateWeekday: { color: '#68B9EB', fontSize: 9, fontWeight: '800' },
  streakMini: { minWidth: 128, minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 9, borderWidth: 1, borderColor: '#34415B', borderRadius: 12, backgroundColor: '#182237' },
  streakMiniIcon: { width: 31, height: 31, borderRadius: 11, backgroundColor: '#233751', alignItems: 'center', justifyContent: 'center' },
  streakMiniValue: { color: '#F2F5FA', fontSize: 13, fontWeight: '900' },
  summaryCaption: { marginTop: 3, color: '#45A9E8', fontSize: 8 },
  weekSummary: { minWidth: 235, flex: 1, minHeight: 62, justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: '#34415B', borderRadius: 12, backgroundColor: '#182237' },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  weekSummaryLabel: { color: '#45A9E8', fontSize: 7, fontWeight: '800' },
  weekDots: { flexDirection: 'row', justifyContent: 'space-between' },
  weekSummaryDot: { width: 17, height: 17, borderRadius: 10, borderWidth: 1, borderColor: '#34415B', backgroundColor: '#20243D' },
  weekSummaryActive: { backgroundColor: '#12946F', borderColor: '#12946F' },
  weekSummaryToday: { borderColor: '#FF9D3D', borderWidth: 2 },
  goalSummary: { minWidth: 122, minHeight: 62, justifyContent: 'center', gap: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: '#34415B', borderRadius: 12, backgroundColor: '#182237' },
  goalSummaryLabel: { color: '#AAB8CB', fontSize: 7, fontWeight: '900', letterSpacing: 0.4 },
  goalSummaryValue: { color: '#F4F7FB', fontSize: 16, fontWeight: '900' },
  goalSummaryUnit: { color: '#56B4E8', fontSize: 9, fontWeight: '700' },
  goalTrack: { height: 4, borderRadius: 4, overflow: 'hidden', backgroundColor: '#303953' },
  goalFill: { height: '100%', borderRadius: 4, backgroundColor: '#3EB9E8' },
  checkinButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 13, borderRadius: 12, backgroundColor: '#288FCC' },
  checkinText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  learningLayout: { gap: 18 },
  learningLayoutDesktop: { flexDirection: 'row', alignItems: 'stretch', gap: 20 },
  learningMain: { flex: 1, minWidth: 0, gap: 20 },
  progressPanelDesktop: { flex: 1, minHeight: 410 },
  todayHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 2 },
  todayTitle: { color: palette.ink, fontFamily: editorialFont, fontSize: 24, fontWeight: '900' },
  todayHint: { marginTop: 4, color: palette.brandStrong, fontSize: 12 },
  todayMinutes: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: '#57412E', borderRadius: 12, backgroundColor: '#29231F' },
  todayMinutesText: { color: '#F0C17A', fontSize: 10, fontWeight: '800' },
  skillGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  skillTile: { width: '48.5%', minHeight: 148, padding: 15, borderWidth: 1, borderRadius: 18, overflow: 'hidden', justifyContent: 'flex-start' },
  skillTileWide: { width: '31.7%', minHeight: 158, padding: 16 },
  skillTileDesktop: { width: '19%', height: 180, padding: 16 },
  skillTileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  skillTag: { maxWidth: '82%', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, fontSize: 8, fontWeight: '900', letterSpacing: 0.55 },
  skillArrow: { width: 27, height: 27, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  skillTitle: { marginTop: 13, color: '#F4F7FB', fontSize: 17, fontWeight: '900', letterSpacing: -0.2 },
  skillDetail: { maxWidth: '83%', marginTop: 5, color: '#B5C2D0', fontSize: 10, lineHeight: 15 },
  skillDecoration: { position: 'absolute', width: 66, height: 66, right: -9, bottom: -7, borderRadius: 35, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  progressPanel: { minHeight: 365, padding: 18, borderWidth: 1, borderColor: '#2C3B54', borderRadius: 17, backgroundColor: '#191F31', gap: 14 },
  progressPanelMobile: { minHeight: 0, padding: 13, gap: 12 },
  progressHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  progressHeaderMobile: { flexDirection: 'column', alignItems: 'stretch' },
  progressTitle: { color: palette.ink, fontSize: 17, fontWeight: '900' },
  progressCaption: { marginTop: 4, color: palette.brandStrong, fontSize: 10 },
  heatLegend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heatLegendText: { color: palette.muted, fontSize: 7 },
  heatContent: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  heatContentMobile: { flexDirection: 'column', alignItems: 'stretch', gap: 14 },
  heatGraph: { width: '53%', flexDirection: 'row', alignItems: 'center', gap: 7 },
  heatGraphMobile: { width: '100%' },
  heatScroll: { flex: 1 },
  heatMetrics: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  heatMetricsMobile: { width: '100%' },
  heatMetric: { width: '48%', minHeight: 96, padding: 10, borderWidth: 1, borderColor: '#303B5B', borderRadius: 12, backgroundColor: '#20243D', justifyContent: 'space-between', gap: 9 },
  heatMetricHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heatMetricLabel: { flex: 1, color: '#4BB1E7', fontSize: 8, fontWeight: '700' },
  heatMetricValue: { color: '#F2F5FA', fontSize: 17, fontWeight: '900' },
  heatLabels: { height: 176, justifyContent: 'space-between' },
  heatDayLabel: { width: 18, color: palette.faint, fontSize: 7 },
  heatGrid: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  heatColumn: { gap: 6 },
  heatCell: { width: 19, height: 19, borderRadius: 4, backgroundColor: '#222A3D' },
  heatLegendCell: { width: 10, height: 10, borderRadius: 3, backgroundColor: '#222A3D' },
  heatLevel0: { backgroundColor: '#222A3D' },
  heatLevel1: { backgroundColor: '#12513F' },
  heatLevel2: { backgroundColor: '#0B8B68' },
  heatLevel3: { backgroundColor: '#43D4A7' },
  heatToday: { borderWidth: 1, borderColor: '#FF9D3D' },
  progressFooter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6, paddingTop: 9, borderTopWidth: 1, borderTopColor: palette.line },
  progressFooterText: { color: palette.text, fontSize: 9, fontWeight: '700' },
  progressFooterAccent: { color: palette.brandStrong, fontSize: 9, fontWeight: '700' },
  rightRail: { width: 330, minHeight: 410, gap: 13, alignSelf: 'stretch' },
  railCard: { flex: 1, minHeight: 0, padding: 15, borderWidth: 1, borderColor: '#2C3B54', borderRadius: 16, backgroundColor: '#191F31', gap: 7 },
  railCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  railIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: '#3A2E38', alignItems: 'center', justifyContent: 'center' },
  railIconBlue: { backgroundColor: '#193B51' },
  railKicker: { color: '#8FA5B8', fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  railTitle: { color: palette.ink, fontSize: 15, fontWeight: '900' },
  railDetail: { color: palette.muted, fontSize: 10, lineHeight: 15 },
  railTrack: { height: 6, borderRadius: 6, overflow: 'hidden', backgroundColor: '#2B3045' },
  railFill: { height: '100%', borderRadius: 6, backgroundColor: '#FF9D3D' },
  railFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  railFootLabel: { color: palette.text, fontSize: 9, fontWeight: '800' },
  railFootAccent: { color: '#D5B5FF', fontSize: 8, fontWeight: '700' },
  railAction: { minHeight: 36, marginTop: 2, paddingHorizontal: 11, borderRadius: 10, backgroundColor: '#168BC0', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  railActionText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  recommendationRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 4, borderTopWidth: 1, borderTopColor: '#2B3546' },
  recommendationIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  recommendationCopy: { flex: 1, minWidth: 0 },
  recommendationTitle: { color: '#F1F5F9', fontSize: 10, fontWeight: '800' },
  recommendationDetail: { marginTop: 3, color: palette.muted, fontSize: 8 },
  nextLessonCard: { padding: 16, borderWidth: 1, borderColor: '#654126', borderRadius: 16, backgroundColor: '#2A2025', gap: 9 },
  nextLessonTitle: { color: '#F2F4F8', fontSize: 15, fontWeight: '900' },
  nextLessonLink: { minHeight: 30, marginTop: 2, flexDirection: 'row', alignItems: 'center', gap: 7 },
  nextLessonLinkText: { color: '#76D8CE', fontSize: 10, fontWeight: '800' },
  greeting: { gap: 3, paddingTop: 3, paddingBottom: 2 },
  greetingKicker: { color: palette.brand, fontSize: 9, fontWeight: '900', letterSpacing: 1.15 },
  greetingTitle: { marginTop: 3, color: palette.ink, fontFamily: editorialFont, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
  greetingDetail: { color: palette.muted, fontSize: 12 },
  overview: { flexDirection: 'row', alignItems: 'stretch', gap: 14 },
  heroHalo: { position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -50, top: -120, backgroundColor: '#FFFFFF12' },
  heroHaloSmall: { position: 'absolute', width: 150, height: 150, borderRadius: 75, right: 85, bottom: -100, backgroundColor: '#FFFFFF0D' },
  heroTitleDesktop: { fontSize: 29, lineHeight: 36 },
  heroDesktop: { flex: 1.7, minHeight: 190, padding: 24 },
  streakDesktop: { flex: 1, justifyContent: 'space-between', padding: 18 },
  quickTitleDesktop: { textAlign: 'left', marginTop: 0 },
  quickDesktop: { width: '24%', minHeight: 72, padding: 12 },
  hero: { minHeight: 154, padding: 20, borderRadius: 20, backgroundColor: '#171B2D', borderWidth: 1, borderColor: '#2B354B', flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroCopy: { flex: 1, paddingRight: 5, gap: 7 },
  eyebrow: { color: '#9FD6E8', fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  heroTitle: { color: '#4CA8E8', fontFamily: editorialFont, fontSize: 22, lineHeight: 28, fontWeight: '900', letterSpacing: -0.4 },
  heroLink: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', backgroundColor: palette.brand, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  heroLinkText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  art: { width: 95, height: 112, alignItems: 'center', justifyContent: 'center' },
  bookBack: { position: 'absolute', width: 69, height: 91, borderRadius: 12, backgroundColor: '#40C6B5', transform: [{ rotate: '11deg' }, { translateX: 8 }] },
  book: { width: 68, height: 91, borderRadius: 12, backgroundColor: '#F1F7FB', alignItems: 'center', justifyContent: 'center', elevation: 4, transform: [{ rotate: '-7deg' }] },
  bookLine: { width: 38, height: 4, marginTop: 6, borderRadius: 4, backgroundColor: '#B9D9E5' },
  spark: { position: 'absolute', right: 0, bottom: 8, padding: 7, borderRadius: 12, backgroundColor: '#F3E8FF' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 9 },
  stat: { width: '48.5%', minHeight: 70, paddingHorizontal: 11, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, flexDirection: 'row', alignItems: 'center', gap: 9 },
  statWide: { width: '24%' },
  statIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  statCopy: { flex: 1, minWidth: 0 },
  statValue: { fontSize: 20, fontWeight: '900' },
  statLabel: { color: palette.muted, fontSize: 9, marginTop: 2 },
  streak: { backgroundColor: '#156A99', borderWidth: 1, borderColor: '#2787B5', borderRadius: 18, padding: 16, gap: 8 },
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
  quickTitle: { textAlign: 'left', color: palette.ink, fontFamily: editorialFont, fontSize: 18, fontWeight: '900', marginTop: 5 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  quick: { width: '48.5%', minHeight: 68, padding: 10, borderRadius: 14, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface, flexDirection: 'row', alignItems: 'center', gap: 8 },
  quickIcon: { width: 37, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  quickCopy: { flex: 1, minWidth: 0 },
  quickTitleText: { color: palette.ink, fontSize: 12, fontWeight: '900' },
  quickDetail: { color: palette.muted, fontSize: 9, marginTop: 3 },
  section: { gap: 9 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionTitle: { color: palette.ink, fontFamily: editorialFont, fontSize: 19, fontWeight: '900', flexShrink: 1 },
  link: { color: palette.brand, fontSize: 11, fontWeight: '800' },
  shelf: { gap: 10, paddingBottom: 6, paddingRight: 4 },
  feature: { width: 286, backgroundColor: palette.surface, borderRadius: 17, borderWidth: 1, borderColor: '#2C4260', overflow: 'hidden' },
  wordFeature: { width: 205, backgroundColor: palette.surface, borderRadius: 17, borderWidth: 1, borderColor: palette.line, overflow: 'hidden' },
  cover: { height: 165, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  coverImage: { ...StyleSheet.absoluteFillObject },
  imageShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#0B142233' },
  decor: { position: 'absolute', width: 180, height: 180, borderRadius: 100, right: -40, bottom: -100, backgroundColor: '#FFFFFF88' },
  featureIcon: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] },
  coverTop: { position: 'absolute', top: 9, left: 9, right: 9, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  coverTag: { backgroundColor: '#FFFFFFE8', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  tag: { color: '#B4232E', fontSize: 9, fontWeight: '900' },
  levelBadge: { overflow: 'hidden', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, backgroundColor: '#DDF7E7', color: '#167045', fontSize: 10, fontWeight: '900' },
  coverArrow: { position: 'absolute', right: 10, bottom: 10, borderRadius: 13, padding: 5 },
  featureInfo: { padding: 13, gap: 5 },
  featureTitle: { color: palette.ink, fontSize: 16, fontWeight: '900' },
  subtitle: { color: palette.muted, fontSize: 13, lineHeight: 19 },
  pressed: { opacity: 0.75 },
});

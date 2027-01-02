import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { PageIntro } from '@/components/page-intro';
import { Text } from '@/components/app-text';

const topics = [
  { id: 'family', name: 'Gia đình', icon: '🏠', terms: ['family', 'people', 'relationship', 'gia đình', 'con người'] },
  { id: 'school', name: 'Trường học', icon: '🏫', terms: ['school', 'education', 'study', 'school', 'học tập'] },
  { id: 'daily', name: 'Sinh hoạt hằng ngày', icon: '☀️', terms: ['daily', 'routine', 'life', 'everyday', 'sinh hoạt'] },
  { id: 'work', name: 'Công việc', icon: '💼', terms: ['work', 'office', 'business', 'job', 'công việc'] },
  { id: 'career', name: 'Nghề nghiệp', icon: '🧑‍💼', terms: ['career', 'occupation', 'profession', 'job title', 'nghề nghiệp'] },
  { id: 'food', name: 'Đồ ăn & thức uống', icon: '🍽️', terms: ['food', 'drink', 'restaurant', 'cafe', 'meal', 'đồ ăn', 'thức uống'] },
  { id: 'travel', name: 'Du lịch', icon: '✈️', terms: ['travel', 'transport', 'hotel', 'airport', 'journey', 'du lịch'] },
  { id: 'health', name: 'Sức khỏe', icon: '🩺', terms: ['health', 'medical', 'clinic', 'hospital', 'sức khỏe'] },
  { id: 'shopping', name: 'Mua sắm & dịch vụ', icon: '🛍️', terms: ['shopping', 'shop', 'customer', 'service', 'purchase', 'mua sắm'] },
  { id: 'technology', name: 'Công nghệ', icon: '💻', terms: ['technology', 'computer', 'digital', 'software', 'công nghệ'] },
  { id: 'nature', name: 'Thiên nhiên & môi trường', icon: '🌿', terms: ['nature', 'environment', 'weather', 'animal', 'thiên nhiên', 'môi trường'] },
  { id: 'finance', name: 'Tài chính & văn phòng', icon: '📊', terms: ['finance', 'money', 'bank', 'office', 'meeting', 'invoice', 'tài chính'] },
];

const paths = [
  { id: 'common-1000', title: '1000 từ tiếng Anh thông dụng', subtitle: 'Nền tảng A1–A2', target: '1.000 từ', icon: '📘', description: 'Xây vốn từ cốt lõi qua các tình huống quen thuộc.', topicIds: ['family', 'school', 'daily', 'food', 'travel', 'health'] },
  { id: 'basic-3000', title: '3000 từ tiếng Anh cơ bản', subtitle: 'A1–B1', target: '3.000 từ', icon: '📚', description: 'Mở rộng từ vựng theo các chủ đề đời sống và học tập.', topicIds: topics.map(topic => topic.id) },
  { id: 'toeic-450', title: 'TOEIC 450+', subtitle: 'Từ vựng nền tảng TOEIC', target: 'Mục tiêu 450+', icon: '🎯', description: 'Làm quen từ vựng công việc, dịch vụ và giao tiếp thường ngày.', topicIds: ['work', 'career', 'food', 'travel', 'shopping', 'finance', 'technology'] },
  { id: 'toeic-650', title: 'TOEIC 650+', subtitle: 'Từ vựng trung cấp TOEIC', target: 'Mục tiêu 650+', icon: '🚀', description: 'Luyện nhóm từ thường gặp trong môi trường công sở và kinh doanh.', topicIds: ['work', 'career', 'travel', 'shopping', 'technology', 'finance', 'health'] },
  { id: 'toeic-850', title: 'TOEIC 850+', subtitle: 'Từ vựng nâng cao TOEIC', target: 'Mục tiêu 850+', icon: '🏆', description: 'Ôn từ vựng chuyên sâu về quản lý, tài chính và dịch vụ.', topicIds: ['work', 'career', 'shopping', 'technology', 'finance', 'travel'] },
  { id: 'conversation', title: 'Tiếng Anh giao tiếp', subtitle: 'Giao tiếp mỗi ngày', target: 'Theo chủ đề', icon: '💬', description: 'Học từ dùng trong hội thoại đời sống và các tình huống thực tế.', topicIds: ['family', 'daily', 'food', 'travel', 'health', 'shopping'] },
  { id: 'business', title: 'Business English', subtitle: 'Tiếng Anh công việc', target: 'Theo chủ đề', icon: '🗂️', description: 'Từ vựng cho email, cuộc họp, khách hàng và văn phòng.', topicIds: ['work', 'career', 'shopping', 'finance', 'technology'] },
  { id: 'travel-path', title: 'Tiếng Anh du lịch', subtitle: 'Sân bay · khách sạn · nhà hàng', target: 'Theo chủ đề', icon: '🧳', description: 'Chuẩn bị từ vựng cần thiết cho chuyến đi.', topicIds: ['travel', 'food', 'family', 'shopping', 'health'] },
];

function normalize(value) {
  return String(value || '').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

function matchesTopic(word, topic) {
  const value = normalize(word.topic || word.lesson?.title);
  return Boolean(value) && topic.terms.some(alias => value.includes(normalize(alias)) || normalize(alias).includes(value));
}

function matchesPath(word, path) {
  return path.topicIds.some(topicId => {
    const topic = topics.find(item => item.id === topicId);
    return topic ? matchesTopic(word, topic) : false;
  });
}

function TopicCard({ topic, words, reviewed, onPress, width }) {
  const studied = words.filter(word => reviewed.includes(word.id)).length;
  return <Pressable accessibilityRole="button" disabled={!words.length} onPress={onPress} style={({ pressed }) => [styles.topicCard, { width }, !words.length && styles.topicDisabled, pressed && styles.pressed]}>
    <View style={styles.topicTop}><Text style={styles.topicIcon}>{topic.icon}</Text><Text style={[styles.topicStatus, studied === words.length && words.length > 0 && styles.topicDone]}>{words.length ? `${studied}/${words.length}` : 'Chưa có từ'}</Text></View>
    <Text style={styles.topicTitle}>{topic.name}</Text>
    <Text style={styles.topicCount}>{words.length} từ trong thư viện</Text>
    <View style={styles.topicTrack}><View style={[styles.topicFill, { width: words.length ? `${Math.round(studied / words.length * 100)}%` : '0%' }]} /></View>
  </Pressable>;
}

export function VocabularyPaths({ words, reviewed, onLearnTopic }) {
  const { width } = useWindowDimensions();
  const cardWidth = width >= 1450 ? '32%' : width >= 900 ? '48.5%' : '100%';
  const [selectedPathId, setSelectedPathId] = useState(null);
  const selectedPath = paths.find(path => path.id === selectedPathId);
  const matchedTopics = useMemo(() => {
    if (!selectedPath) { return []; }
    return topics.filter(topic => selectedPath.topicIds.includes(topic.id)).map(topic => {
      const topicWords = words.filter(word => matchesTopic(word, topic));
      return { topic, words: topicWords };
    });
  }, [selectedPath, words]);

  if (!selectedPath) { return <View style={styles.page}>
    <PageIntro icon="cards" eyebrow="THƯ VIỆN TỪ VỰNG" title="Chọn lộ trình học" description="Chọn mục tiêu phù hợp. Bên trong mỗi lộ trình, bạn sẽ học từ theo từng chủ đề." tint="#087CC4" background="#E5F4FF" />
    <View style={styles.pathHeading}><Text style={styles.sectionTitle}>Lộ trình từ vựng</Text><Text style={styles.sectionCaption}>{words.length} từ hiện có trong thư viện</Text></View>
    <View style={styles.pathGrid}>{paths.map(path => {
      const available = words.filter(word => matchesPath(word, path)).length;
      return <Pressable key={path.id} accessibilityRole="button" onPress={() => setSelectedPathId(path.id)} style={({ pressed }) => [styles.pathCard, { width: cardWidth }, pressed && styles.pressed]}>
        <View style={styles.pathTop}><Text style={styles.pathIcon}>{path.icon}</Text><Text style={styles.pathTarget}>{path.target}</Text></View>
        <Text style={styles.pathTitle}>{path.title}</Text><Text style={styles.pathSubtitle}>{path.subtitle}</Text>
        <Text style={styles.pathDescription}>{path.description}</Text>
        <View style={styles.pathFooter}><Text style={styles.available}>{available} từ có sẵn</Text><Text style={styles.arrow}>→</Text></View>
      </Pressable>;
    })}</View>
  </View>; }

  const pathWords = words.filter(word => matchesPath(word, selectedPath));
  const studiedCount = pathWords.filter(word => reviewed.includes(word.id)).length;
  return <View style={styles.page}>
    <Pressable accessibilityRole="button" onPress={() => setSelectedPathId(null)} style={styles.back}><Text style={styles.backText}>← Tất cả lộ trình</Text></Pressable>
    <View style={styles.pathHero}><View style={styles.pathHeroIcon}><Text style={styles.pathIconLarge}>{selectedPath.icon}</Text></View><View style={styles.pathHeroCopy}><Text style={styles.pathHeroLabel}>{selectedPath.subtitle}</Text><Text style={styles.pathHeroTitle}>{selectedPath.title}</Text><Text style={styles.pathHeroDescription}>{selectedPath.description}</Text></View><View style={styles.heroProgress}><Text style={styles.heroProgressNumber}>{studiedCount}</Text><Text style={styles.heroProgressCaption}>đã ôn</Text><Text style={styles.heroProgressCaption}>/ {pathWords.length} từ</Text></View></View>
    <View style={styles.topicHeading}><View><Text style={styles.sectionTitle}>Danh sách chủ đề</Text><Text style={styles.sectionCaption}>Chọn chủ đề để mở flashcard</Text></View><Text style={styles.topicTotal}>{matchedTopics.length} chủ đề</Text></View>
    <View style={styles.topicGrid}>{matchedTopics.map(({ topic, words: topicWords }) => <TopicCard key={topic.id} topic={topic} words={topicWords} reviewed={reviewed} width={cardWidth} onPress={() => onLearnTopic(topicWords, topic.name)} />)}</View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 15 },
  pathHeading: { gap: 3 },
  sectionTitle: { color: '#F2F5FA', fontSize: 19, fontWeight: '900' },
  sectionCaption: { color: '#9BA9BA', fontSize: 11 },
  pathGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 11 },
  pathCard: { width: '100%', minHeight: 167, padding: 15, borderWidth: 1, borderColor: '#2B4965', borderRadius: 16, backgroundColor: '#191F2F', gap: 5, shadowColor: '#000000', shadowOpacity: 0.12, shadowRadius: 9, shadowOffset: { width: 0, height: 3 } },
  pathTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pathIcon: { fontSize: 25 },
  pathTarget: { paddingHorizontal: 8, paddingVertical: 5, overflow: 'hidden', borderRadius: 12, backgroundColor: '#183A55', color: '#62C3F4', fontSize: 9, fontWeight: '900' },
  pathTitle: { color: '#F2F5FA', fontSize: 15, fontWeight: '900' },
  pathSubtitle: { color: '#62C3F4', fontSize: 10, fontWeight: '800' },
  pathDescription: { flex: 1, color: '#AAB7C7', fontSize: 11, lineHeight: 16 },
  pathFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#2B3546' },
  available: { color: '#9BA9BA', fontSize: 10, fontWeight: '750' },
  arrow: { color: '#62C3F4', fontSize: 17, fontWeight: '900' },
  pressed: { opacity: 0.75 },
  back: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#191F2F', borderWidth: 1, borderColor: '#2B3546' },
  backText: { color: '#62C3F4', fontSize: 11, fontWeight: '800' },
  pathHero: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 17, borderRadius: 17, backgroundColor: '#183651' },
  pathHeroIcon: { width: 52, height: 52, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#214B6C' },
  pathIconLarge: { fontSize: 27 },
  pathHeroCopy: { flex: 1, gap: 3 },
  pathHeroLabel: { color: '#76C8F2', fontSize: 9, fontWeight: '900', letterSpacing: 0.6 },
  pathHeroTitle: { color: '#F1F8FF', fontSize: 18, fontWeight: '900' },
  pathHeroDescription: { color: '#C0D6E8', fontSize: 10, lineHeight: 15 },
  heroProgress: { alignItems: 'center', minWidth: 45 },
  heroProgressNumber: { color: '#72CBFF', fontSize: 20, fontWeight: '900' },
  heroProgressCaption: { color: '#C0D6E8', fontSize: 8 },
  topicHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  topicTotal: { color: '#62C3F4', fontSize: 10, fontWeight: '850' },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  topicCard: { width: '100%', minHeight: 118, padding: 13, borderWidth: 1, borderColor: '#2B4965', borderRadius: 14, backgroundColor: '#191F2F', gap: 5 },
  topicDisabled: { opacity: 0.5 },
  topicTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topicIcon: { fontSize: 22 },
  topicStatus: { paddingHorizontal: 7, paddingVertical: 4, overflow: 'hidden', borderRadius: 10, backgroundColor: '#183A55', color: '#62C3F4', fontSize: 9, fontWeight: '850' },
  topicDone: { backgroundColor: '#1B3C31', color: '#54C797' },
  topicTitle: { color: '#F2F5FA', fontSize: 13, fontWeight: '850' },
  topicCount: { color: '#9BA9BA', fontSize: 10 },
  topicTrack: { height: 4, marginTop: 4, overflow: 'hidden', borderRadius: 4, backgroundColor: '#2B3546' },
  topicFill: { height: '100%', borderRadius: 4, backgroundColor: '#25A6E8' },
});

import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { Text } from '@/components/app-text';

const conversationVideo = {
  id: 'lhFU5H5KPFE',
  title: '1.5 Hour English Conversation Lesson',
  channel: 'Speak English With Vanessa',
  accent: 'Tiếng Anh Mỹ · hai người nói tiếng Anh Mỹ',
  chapters: [
    { topic: 'Gia đình', label: 'Family', time: '0:39', seconds: 39 },
    { topic: 'Tuổi thơ', label: 'Childhood', time: '5:29', seconds: 329 },
    { topic: 'Công việc', label: 'Jobs', time: '10:31', seconds: 631 },
    { topic: 'Du lịch', label: 'Travel', time: '18:01', seconds: 1081 },
    { topic: 'Đồ ăn', label: 'Food', time: '26:27', seconds: 1587 },
    { topic: 'Nhà ở', label: 'Housing', time: '33:36', seconds: 2016 },
    { topic: 'Thiên nhiên', label: 'Nature', time: '40:53', seconds: 2453 },
    { topic: 'Ngày lễ', label: 'Holidays', time: '50:51', seconds: 3051 },
    { topic: 'Thư giãn', label: 'Relaxation', time: '56:30', seconds: 3390 },
    { topic: 'Thể thao', label: 'Sports / Exercise', time: '1:03:55', seconds: 3835 },
    { topic: 'Công nghệ', label: 'Electronics', time: '1:09:07', seconds: 4147 },
    { topic: 'Tiền bạc', label: 'Money', time: '1:14:07', seconds: 4447 },
  ],
};

const extraVideos = [
  { id: 'YVijbzh48kk', title: 'Conversations in British Pubs · Easy English 225', channel: 'Easy English', accent: 'Hội thoại tiếng Anh Anh', topic: 'Đồ ăn' },
  { id: 'b-PzAyZae-g', title: 'Real English Conversation · Advanced Lesson', channel: 'Learn English With TV Series', accent: 'Hội thoại tự nhiên · trình độ nâng cao', topic: 'Công việc' },
];

const topics = conversationVideo.chapters.map(chapter => chapter.topic);

function Step({ number, children }) {
  return <View style={styles.step}><Text style={styles.stepNumber}>{number}</Text><Text style={styles.stepText}>{children}</Text></View>;
}

function VideoButton({ title, onPress }) {
  return <Pressable accessibilityRole="link" onPress={onPress} style={({ pressed }) => [styles.videoButton, pressed && styles.pressed]}>
    <Text style={styles.playIcon}>▶</Text><Text style={styles.videoButtonText}>{title}</Text><Text style={styles.arrow}>↗</Text>
  </Pressable>;
}

export function ShadowingExercise({ onComplete }) {
  const { width } = useWindowDimensions();
  const wide = width >= 1050;
  const [topic, setTopic] = useState('Công việc');
  const [completed, setCompleted] = useState(false);
  const chapter = conversationVideo.chapters.find(item => item.topic === topic) || conversationVideo.chapters[0];
  const mainUrl = `https://www.youtube.com/watch?v=${conversationVideo.id}&t=${chapter.seconds}s`;

  async function openVideo(url) {
    try { await openBrowserAsync(url); } catch {}
  }

  function completePractice() {
    if (completed) { return; }
    setCompleted(true);
    onComplete('Shadowing · ' + topic, 'Đã luyện một clip hội thoại');
  }

  return <View style={styles.page}>
    <View style={styles.hero}>
      <Text style={styles.eyebrow}>SHADOWING · NGHE VÀ NHẠI THEO</Text>
      <Text style={styles.title}>Luyện cùng người nói tiếng Anh</Text>
      <Text style={styles.heroText}>Chọn chủ đề, mở video YouTube tại đúng đoạn hội thoại, nghe cách người nói nối âm và nhại lại từng câu.</Text>
    </View>

    <Text style={styles.sectionTitle}>1 · Chọn chủ đề</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topicRow}>
      {topics.map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: topic === item }} onPress={() => { setTopic(item); setCompleted(false); }} style={[styles.topicChip, topic === item && styles.topicChipSelected]}>
        <Text style={[styles.topicText, topic === item && styles.topicTextSelected]}>{item}</Text>
      </Pressable>)}
    </ScrollView>

    <View style={[styles.columns, wide && styles.columnsWide]}>
      <View style={styles.mainColumn}>
        <View style={styles.videoCard}>
          <View style={styles.videoTop}><Text style={styles.videoKicker}>HỘI THOẠI DÀI · CHỌN ĐOẠN THEO CHỦ ĐỀ</Text><Text style={styles.timeBadge}>BẮT ĐẦU {chapter.time}</Text></View>
          <Text style={styles.videoTitle}>{conversationVideo.title}</Text>
          <Text style={styles.channel}>{conversationVideo.channel}</Text>
          <Text style={styles.accent}>{conversationVideo.accent}</Text>
          <View style={styles.chapter}><Text style={styles.chapterLabel}>ĐOẠN ĐANG CHỌN</Text><Text style={styles.chapterTitle}>{chapter.label} · {chapter.time}</Text></View>
          <VideoButton title="Mở đoạn này trên YouTube" onPress={() => openVideo(mainUrl)} />
        </View>

        <Text style={styles.sectionTitle}>Video hội thoại khác</Text>
        {extraVideos.map(video => <View key={video.id} style={styles.extraCard}>
          <Text style={styles.videoTitleSmall}>{video.title}</Text><Text style={styles.channel}>{video.channel}</Text><Text style={styles.accent}>{video.accent}</Text>
          <VideoButton title="Mở trên YouTube" onPress={() => openVideo(`https://www.youtube.com/watch?v=${video.id}`)} />
        </View>)}
      </View>

      <View style={styles.guide}>
        <Text style={styles.guideTitle}>Cách luyện</Text>
        <Step number="1">Nghe đoạn hội thoại một lượt, chưa cần nói theo.</Step>
        <Step number="2">Nghe lại từng câu; để ý nối âm, trọng âm và ngữ điệu.</Step>
        <Step number="3">Tạm dừng sau mỗi câu rồi nhại lại giống nhịp nói.</Step>
        <Step number="4">Mở lại đoạn hội thoại và nói cùng người trong video.</Step>
        <Text style={styles.caption}>Một số video có phụ đề tiếng Anh do kênh đăng tải. Có thể bật phụ đề sau lượt nghe đầu tiên.</Text>
        <Pressable accessibilityRole="button" onPress={completePractice} style={[styles.doneButton, completed && styles.doneButtonComplete]}>
          <Text style={styles.doneText}>{completed ? '✓ Đã ghi nhận buổi luyện' : 'Mình đã luyện xong'}</Text>
        </Pressable>
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 13, padding: 16, borderRadius: 20, backgroundColor: '#11182A' },
  hero: { gap: 8, padding: 19, borderRadius: 18, borderWidth: 1, borderColor: '#24547A', backgroundColor: '#172941' },
  eyebrow: { color: '#42B5F2', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  title: { color: '#F2F7FF', fontSize: 24, fontWeight: '900' },
  heroText: { color: '#B7C9E0', fontSize: 13, lineHeight: 20 },
  sectionTitle: { color: '#ECF4FF', fontSize: 15, fontWeight: '850' },
  topicRow: { gap: 7, paddingRight: 5 },
  topicChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: '#2A3557', backgroundColor: '#1A2034' },
  topicChipSelected: { borderColor: '#219FE7', backgroundColor: '#173D5C' },
  topicText: { color: '#C3D0E3', fontSize: 11, fontWeight: '700' },
  topicTextSelected: { color: '#78CCFF' },
  columns: { gap: 13 },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  mainColumn: { flex: 1, gap: 11 },
  guide: { flex: 0.8, gap: 12, padding: 16, borderWidth: 1, borderColor: '#2A3557', borderRadius: 15, backgroundColor: '#1A2030' },
  guideTitle: { color: '#F2F7FF', fontSize: 16, fontWeight: '850' },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  stepNumber: { width: 22, height: 22, borderRadius: 11, overflow: 'hidden', backgroundColor: '#203B59', color: '#79CCFF', textAlign: 'center', lineHeight: 22, fontSize: 10, fontWeight: '900' },
  stepText: { flex: 1, color: '#D5E1F1', fontSize: 12, lineHeight: 18 },
  videoCard: { gap: 8, padding: 16, borderRadius: 15, borderWidth: 1, borderColor: '#24547A', backgroundColor: '#172941' },
  videoTop: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  videoKicker: { color: '#087CC4', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  timeBadge: { paddingHorizontal: 8, paddingVertical: 4, overflow: 'hidden', borderRadius: 12, backgroundColor: '#203B59', color: '#79CCFF', fontSize: 9, fontWeight: '850' },
  videoTitle: { color: '#F2F7FF', fontSize: 16, fontWeight: '850' },
  channel: { color: '#58BDF3', fontSize: 11, fontWeight: '750' },
  accent: { color: '#A6B8D0', fontSize: 10 },
  chapter: { gap: 3, marginTop: 4, padding: 10, borderRadius: 10, backgroundColor: '#203B59' },
  chapterLabel: { color: '#A9C6DE', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  chapterTitle: { color: '#79CCFF', fontSize: 12, fontWeight: '850' },
  videoButton: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: '#087CC4' },
  playIcon: { color: '#FFFFFF', fontSize: 12 },
  videoButtonText: { flex: 1, color: '#FFFFFF', fontSize: 11, fontWeight: '850' },
  arrow: { color: '#FFFFFF', fontSize: 15 },
  extraCard: { gap: 7, padding: 13, borderWidth: 1, borderColor: '#2A3557', borderRadius: 13, backgroundColor: '#1A2034' },
  videoTitleSmall: { color: '#ECF4FF', fontSize: 13, fontWeight: '850' },
  caption: { color: '#A6B8D0', fontSize: 10, lineHeight: 15 },
  doneButton: { alignItems: 'center', padding: 12, borderRadius: 11, backgroundColor: '#087CC4' },
  doneButtonComplete: { backgroundColor: '#16804B' },
  doneText: { color: '#FFFFFF', fontSize: 11, fontWeight: '850' },
  pressed: { opacity: 0.72 },
});

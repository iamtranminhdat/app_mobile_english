import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { PageIntro } from '@/components/page-intro';
import { Text } from '@/components/app-text';
import { palette } from '@/constants/design-system';

const gameModes = [
  { id: 'typing', mode: 'typing-game', title: 'Luyện Gõ', detail: 'Gõ từ đang rơi để bắn hạ chúng và ghi điểm.', icon: '🚀', color: '#5961D8', tag: 'TỐC ĐỘ & CHÍNH XÁC' },
  { id: 'guess', mode: 'quiz', title: 'Đoán Từ', detail: 'Đọc gợi ý, chọn từ tiếng Anh đúng.', icon: '💡', color: '#1896B6', tag: 'ĐOÁN THEO GỢI Ý' },
  { id: 'connect', mode: 'matching', title: 'Nối Từ', detail: 'Nối từ tiếng Anh với nghĩa tương ứng.', icon: '🧩', color: '#17A767', tag: 'GHÉP CẶP TỪ' },
  { id: 'dictation', mode: 'dictation', title: 'Ông Chính Tả', detail: 'Nghe từ và gõ lại đúng chính tả.', icon: '🎧', color: '#E7A91E', tag: 'NGHE & VIẾT' },
  { id: 'fill', mode: 'fill', title: 'Điền Từ', detail: 'Hoàn thành câu bằng từ còn thiếu.', icon: '✍️', color: '#8B57E8', tag: 'HOÀN THÀNH CÂU' },
  { id: 'sentence', mode: 'sentence', title: 'Xếp Câu', detail: 'Sắp xếp các từ thành câu hoàn chỉnh.', icon: '🔤', color: '#D35B8D', tag: 'SẮP XẾP TỪ' },
];

const topics = [
  { name: 'Tất cả chủ đề', aliases: [], icon: '🌟' },
  { name: 'Gia đình & con người', aliases: ['family', 'people', 'relationship', 'person', 'gia đình', 'con người'], icon: '🏠' },
  { name: 'Trường học', aliases: ['school', 'education', 'study', 'học tập'], icon: '🏫' },
  { name: 'Sinh hoạt hằng ngày', aliases: ['daily', 'routine', 'life', 'everyday', 'sinh hoạt'], icon: '☀️' },
  { name: 'Công việc & nghề nghiệp', aliases: ['work', 'office', 'business', 'job', 'career', 'occupation', 'công việc'], icon: '💼' },
  { name: 'Đồ ăn & thức uống', aliases: ['food', 'drink', 'restaurant', 'cafe', 'meal', 'đồ ăn', 'thức uống'], icon: '🍽️' },
  { name: 'Du lịch', aliases: ['travel', 'transport', 'hotel', 'airport', 'journey', 'du lịch'], icon: '✈️' },
  { name: 'Sức khỏe', aliases: ['health', 'medical', 'clinic', 'hospital', 'sức khỏe'], icon: '🩺' },
  { name: 'Mua sắm & dịch vụ', aliases: ['shopping', 'shop', 'customer', 'service', 'purchase', 'mua sắm'], icon: '🛍️' },
  { name: 'Công nghệ', aliases: ['technology', 'computer', 'digital', 'software', 'công nghệ'], icon: '💻' },
];

function normalize(value) {
  return String(value || '').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

function GameCard({ game, width, onPress }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.gameCard, { width, borderColor: game.color + '88' }, pressed && styles.pressed]}>
    <View style={[styles.gameArt, { backgroundColor: game.color }]}><Text style={styles.gameIcon}>{game.icon}</Text><Text style={styles.gameTag}>{game.tag}</Text><View style={styles.artOrb} /></View>
    <View style={styles.gameCopy}><Text style={styles.gameTitle}>{game.title}</Text><Text style={styles.gameDescription}>{game.detail}</Text><View style={[styles.playButton, { backgroundColor: game.color }]}><Text style={styles.playText}>CHỌN CHỦ ĐỀ  →</Text></View></View>
  </Pressable>;
}

export function GamesHub({ words, onStart }) {
  const { width: screenWidth } = useWindowDimensions();
  const [selectedGame, setSelectedGame] = useState(null);
  const columns = screenWidth >= 1450 ? 4 : screenWidth >= 1000 ? 3 : screenWidth >= 650 ? 2 : 1;
  const cardWidth = columns === 1 ? '100%' : `${(100 - (columns - 1) * 2) / columns}%`;
  const topicWords = useMemo(() => topics.map(topic => {
    let items = topic.name === 'Tất cả chủ đề' ? words : words.filter(word => {
      const value = normalize(word.topic || word.lesson?.title);
      return value && topic.aliases.some(alias => value.includes(normalize(alias)) || normalize(alias).includes(value));
    });
    if (selectedGame?.mode === 'fill') { items = items.filter(word => word.example_en && word.example_vi); }
    if (selectedGame?.mode === 'sentence') { items = items.filter(word => word.example_en); }
    return { ...topic, words: items };
  }), [words, selectedGame]);

  if (selectedGame) { return <View style={styles.page}>
    <Pressable accessibilityRole="button" onPress={() => setSelectedGame(null)} style={styles.back}><Text style={styles.backText}>←  Tất cả trò chơi</Text></Pressable>
    <PageIntro icon="target" eyebrow="TRÒ CHƠI TỪ VỰNG" title={selectedGame.title} description={`${selectedGame.detail} Chọn chủ đề để bắt đầu.`} tint={selectedGame.color} background={selectedGame.color + '24'} />
    <View style={styles.topicHeading}><Text style={styles.sectionTitle}>Chọn chủ đề</Text><Text style={styles.count}>{topicWords.length} chủ đề</Text></View>
    <View style={styles.topicGrid}>{topicWords.map(topic => {
      const minimum = selectedGame.mode === 'quiz' ? 3 : selectedGame.mode === 'matching' ? 2 : 1;
      const canPlay = topic.words.length >= minimum;
      return <Pressable key={topic.name} accessibilityRole="button" disabled={!canPlay} onPress={() => onStart(selectedGame.mode, topic.words, selectedGame.title)} style={({ pressed }) => [styles.topicCard, { width: cardWidth, borderColor: canPlay ? '#2B4965' : palette.line }, !canPlay && styles.topicDisabled, pressed && styles.pressed]}>
      <View style={styles.topicTop}><Text style={styles.topicIcon}>{topic.icon}</Text><Text style={styles.topicCount}>{topic.words.length ? `${topic.words.length} từ` : 'Chưa có từ'}</Text></View>
      <Text style={styles.topicName}>{topic.name}</Text><Text style={styles.topicHint}>{canPlay ? `Bắt đầu ${selectedGame.title.toLocaleLowerCase()} theo chủ đề` : `Cần ít nhất ${minimum} từ phù hợp để chơi`}</Text>
      {canPlay ? <Text style={[styles.topicAction, { color: selectedGame.color }]}>CHƠI NGAY  →</Text> : null}
    </Pressable>;
    })}</View>
  </View>; }

  return <View style={styles.page}>
    <PageIntro icon="spark" eyebrow="VỪA CHƠI VỪA HỌC" title="Trò chơi từ vựng" description="Chọn trò chơi yêu thích, sau đó chọn chủ đề từ vựng để bắt đầu." tint="#62C3F4" background="#183A55" />
    <View style={styles.topicHeading}><Text style={styles.sectionTitle}>Chọn trò chơi</Text><Text style={styles.count}>{gameModes.length} trò chơi</Text></View>
    <View style={styles.gameGrid}>{gameModes.map(game => <GameCard key={game.id} game={game} width={cardWidth} onPress={() => setSelectedGame(game)} />)}</View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 16 },
  gameGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gameCard: { overflow: 'hidden', borderWidth: 1, borderRadius: 17, backgroundColor: palette.surface },
  gameArt: { height: 145, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  gameIcon: { fontSize: 62, zIndex: 1 },
  gameTag: { position: 'absolute', zIndex: 1, left: 12, top: 12, color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  artOrb: { position: 'absolute', width: 190, height: 190, right: -50, bottom: -135, borderRadius: 100, backgroundColor: '#FFFFFF30' },
  gameCopy: { gap: 8, padding: 13 },
  gameTitle: { color: palette.ink, fontSize: 17, fontWeight: '900' },
  gameDescription: { minHeight: 38, color: palette.brandStrong, fontSize: 12, lineHeight: 18 },
  playButton: { alignSelf: 'stretch', alignItems: 'center', paddingVertical: 11, borderRadius: 11 },
  playText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  pressed: { opacity: 0.78 },
  back: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: palette.line, borderRadius: 12, backgroundColor: palette.surface },
  backText: { color: palette.brandStrong, fontSize: 11, fontWeight: '800' },
  topicHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: '900' },
  count: { color: palette.brandStrong, fontSize: 11, fontWeight: '800' },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  topicCard: { minHeight: 142, padding: 14, borderWidth: 1, borderRadius: 15, backgroundColor: palette.surface, gap: 7 },
  topicDisabled: { opacity: 0.5 },
  topicTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topicIcon: { fontSize: 25 },
  topicCount: { color: palette.brandStrong, fontSize: 10, fontWeight: '800' },
  topicName: { color: palette.ink, fontSize: 14, fontWeight: '850' },
  topicHint: { flex: 1, color: palette.muted, fontSize: 10, lineHeight: 15 },
  topicAction: { fontSize: 9, fontWeight: '900' },
});

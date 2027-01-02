import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { PageIntro } from '@/components/page-intro';
import { SpeechButton } from '@/components/speech-button';
import { Text } from '@/components/app-text';
import { CLASSIC_STORIES } from '@/constants/classic-stories';
import { palette } from '@/constants/design-system';

const covers = [
  { icon: '🧺', color: '#893F55', accent: '#F1C98A' },
  { icon: '🕯️', color: '#504C77', accent: '#F0CE89' },
  { icon: '🍎', color: '#80504A', accent: '#F1D79A' },
  { icon: '🐟', color: '#28647A', accent: '#8ED7DA' },
  { icon: '👠', color: '#70528D', accent: '#F4D698' },
  { icon: '🐷', color: '#4D765D', accent: '#F2D69B' },
  { icon: '🦢', color: '#47708A', accent: '#EAD99E' },
];

function Cover({ story, index, large = false }) {
  const cover = covers[index % covers.length];
  return <View style={[styles.cover, { backgroundColor: cover.color }, large && styles.coverLarge]}>
    <View style={styles.coverFrame} />
    <Text style={[styles.coverLevel, { color: cover.color }]}>{story.level}</Text>
    <Text style={[styles.coverTitle, { color: cover.accent }, large && styles.coverTitleLarge]}>{story.title}</Text>
    <Text style={[styles.coverIcon, large && styles.coverIconLarge]}>{cover.icon}</Text>
    <Text style={styles.coverFooter}>FLUENTLY · BILINGUAL STORY</Text>
  </View>;
}

function StoryCard({ story, index, width, onPress }) {
  const minutes = Math.max(2, Math.round(story.lines.length * 0.55));
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.storyCard, { width }, pressed && styles.pressed]}>
    <Cover story={story} index={index} />
    <View style={styles.storyCardCopy}>
      <Text style={styles.cardTitle}>{story.title}</Text>
      <Text style={styles.cardTranslation}>{story.vietnameseTitle}</Text>
      <Text style={styles.cardMeta}>{story.level}  ·  {minutes} phút  ·  {story.lines.length} câu</Text>
    </View>
  </Pressable>;
}

export function StoryLibrary() {
  const { width: screenWidth } = useWindowDimensions();
  const [storyId, setStoryId] = useState(null);
  const [showTranslations, setShowTranslations] = useState(true);
  const [listenMode, setListenMode] = useState(true);
  const [saved, setSaved] = useState({});
  const story = CLASSIC_STORIES.find(item => item.id === storyId);
  const columns = screenWidth >= 1450 ? 4 : screenWidth >= 900 ? 3 : screenWidth >= 560 ? 2 : 1;
  const cardWidth = columns === 1 ? '100%' : `${(100 - (columns - 1) * 2.5) / columns}%`;

  if (!story) { return <View style={styles.page}>
    <PageIntro icon="book" eyebrow="TRUYỆN CỔ TÍCH · TIẾNG ANH TOEIC" title="Truyện song ngữ" description="Chọn một truyện để đọc tiếng Anh, xem bản dịch từng câu và nghe phát âm." tint="#62C3F4" background="#183A55" />
    <View style={styles.libraryHeading}><Text style={styles.sectionTitle}>Thư viện truyện</Text><Text style={styles.libraryCount}>{CLASSIC_STORIES.length} truyện</Text></View>
    <View style={styles.storyGrid}>{CLASSIC_STORIES.map((item, index) => <StoryCard key={item.id} story={item} index={index} width={cardWidth} onPress={() => { setStoryId(item.id); setShowTranslations(true); setListenMode(true); }} />)}</View>
  </View>; }

  const storyIndex = CLASSIC_STORIES.findIndex(item => item.id === story.id);
  return <View style={styles.page}>
    <View style={styles.detailTop}>
      <Pressable accessibilityRole="button" onPress={() => setStoryId(null)} style={styles.back}><Text style={styles.backText}>←  Danh sách truyện</Text></Pressable>
      <View style={styles.detailActions}>
        <View style={styles.modeSwitch}>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: listenMode }} onPress={() => setListenMode(true)} style={[styles.modeButton, listenMode && styles.modeActive]}><Text style={[styles.modeText, listenMode && styles.modeTextActive]}>◖  NGHE & ĐỌC</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: !listenMode }} onPress={() => setListenMode(false)} style={[styles.modeButton, !listenMode && styles.modeActive]}><Text style={[styles.modeText, !listenMode && styles.modeTextActive]}>▤  CHỈ ĐỌC</Text></Pressable>
        </View>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: showTranslations }} onPress={() => setShowTranslations(value => !value)} style={styles.actionButton}><Text style={styles.actionText}>{showTranslations ? 'ẨN BẢN DỊCH' : 'HIỆN BẢN DỊCH'}</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: Boolean(saved[story.id]) }} onPress={() => setSaved(value => ({ ...value, [story.id]: !value[story.id] }))} style={styles.actionButton}><Text style={styles.actionText}>{saved[story.id] ? '♥ ĐÃ LƯU' : '♡ LƯU'}</Text></Pressable>
      </View>
    </View>
    <View style={[styles.readingLayout, screenWidth < 760 && styles.readingLayoutSmall]}>
      <View style={[styles.readingCoverColumn, screenWidth < 760 && styles.readingCoverColumnSmall]}>
        <Cover story={story} index={storyIndex} large />
        <Text style={styles.coverCaption}>Truyện tiếng Anh có bản dịch từng câu.</Text>
      </View>
      <View style={styles.readingPanel}>
        <View style={styles.storyHeader}>
          <View style={styles.storyHeadingCopy}><Text style={styles.level}>{story.level} · TRUYỆN SONG NGỮ</Text><Text accessibilityRole="header" style={styles.storyTitle}>{story.title}</Text><Text style={styles.translationTitle}>{story.vietnameseTitle}</Text></View>
          <Text style={styles.lineCount}>{story.lines.length} câu</Text>
        </View>
        <View style={styles.wordBox}><Text style={styles.wordLabel}>TỪ VỰNG HỮU ÍCH</Text><Text style={styles.wordText}>{story.words}</Text></View>
        <View style={styles.lines}>{story.lines.map(([english, vietnamese], index) => <View key={`${story.id}-${index}`} style={styles.lineCard}>
          <Text style={styles.lineNumber}>{String(index + 1).padStart(2, '0')}</Text>
          <View style={styles.lineCopy}>
            <View style={styles.englishRow}><Text style={styles.english}>{english}</Text>{listenMode ? <SpeechButton text={english} label={`Nghe câu ${index + 1}`} /> : null}</View>
            {showTranslations ? <Text style={styles.vietnamese}>{vietnamese}</Text> : null}
          </View>
        </View>)}</View>
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 16 },
  libraryHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 2 },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: '900' },
  libraryCount: { color: palette.brandStrong, fontSize: 11, fontWeight: '800' },
  storyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  storyCard: { overflow: 'hidden', borderWidth: 1, borderColor: '#2D3B50', borderRadius: 17, backgroundColor: palette.surface },
  cover: { height: 220, overflow: 'hidden', alignItems: 'center', justifyContent: 'space-between', padding: 15 },
  coverLarge: { height: 430, minHeight: 300, borderRadius: 15 },
  coverFrame: { position: 'absolute', top: 9, right: 9, bottom: 9, left: 9, borderWidth: 1, borderColor: '#FFFFFF66', borderRadius: 8 },
  coverLevel: { alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#F3E9C9', fontSize: 10, fontWeight: '900' },
  coverTitle: { maxWidth: '90%', color: '#F4D89A', textAlign: 'center', fontSize: 21, fontWeight: '900', lineHeight: 27 },
  coverTitleLarge: { fontSize: 30, lineHeight: 37 },
  coverIcon: { fontSize: 72 },
  coverIconLarge: { fontSize: 145 },
  coverFooter: { color: '#FFFFFFB8', fontSize: 8, fontWeight: '800', letterSpacing: 1.1 },
  storyCardCopy: { gap: 4, padding: 13 },
  cardTitle: { color: palette.ink, fontSize: 14, fontWeight: '850' },
  cardTranslation: { color: palette.brandStrong, fontSize: 12 },
  cardMeta: { marginTop: 7, color: palette.muted, fontSize: 10 },
  pressed: { opacity: 0.78 },
  detailTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  back: { paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: palette.line, borderRadius: 12, backgroundColor: palette.surface },
  backText: { color: palette.brandStrong, fontSize: 11, fontWeight: '800' },
  detailActions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  modeSwitch: { flexDirection: 'row', padding: 3, borderWidth: 1, borderColor: palette.line, borderRadius: 13, backgroundColor: palette.surface },
  modeButton: { paddingHorizontal: 9, paddingVertical: 8, borderRadius: 9 },
  modeActive: { backgroundColor: '#258FCC' },
  modeText: { color: palette.muted, fontSize: 9, fontWeight: '850' },
  modeTextActive: { color: '#FFFFFF' },
  actionButton: { paddingHorizontal: 11, paddingVertical: 10, borderWidth: 1, borderColor: palette.line, borderRadius: 12, backgroundColor: palette.surface },
  actionText: { color: palette.ink, fontSize: 9, fontWeight: '850' },
  readingLayout: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  readingLayoutSmall: { flexDirection: 'column' },
  readingCoverColumn: { width: '42%', gap: 8 },
  readingCoverColumnSmall: { width: '100%' },
  coverCaption: { color: palette.faint, fontSize: 10 },
  readingPanel: { flex: 1, minWidth: 0, gap: 13 },
  storyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  storyHeadingCopy: { flex: 1, gap: 4 },
  level: { color: palette.brandStrong, fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  storyTitle: { color: palette.ink, fontSize: 23, fontWeight: '900' },
  translationTitle: { color: palette.brandStrong, fontSize: 14 },
  lineCount: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 18, backgroundColor: palette.brandSoft, color: palette.brandStrong, fontSize: 10, fontWeight: '800' },
  wordBox: { gap: 4, padding: 12, borderRadius: 12, backgroundColor: palette.tealSoft },
  wordLabel: { color: palette.teal, fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  wordText: { color: '#B6E9DC', fontSize: 12, fontWeight: '700' },
  lines: { gap: 7 },
  lineCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderLeftWidth: 2, borderLeftColor: '#2C4260', borderRadius: 9, backgroundColor: '#151C2B' },
  lineNumber: { width: 25, paddingTop: 2, color: palette.brandStrong, fontSize: 10, fontWeight: '900' },
  lineCopy: { flex: 1, gap: 7 },
  englishRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  english: { flex: 1, color: palette.ink, fontSize: 15, lineHeight: 23 },
  vietnamese: { color: palette.brandStrong, fontSize: 13, fontStyle: 'italic', lineHeight: 20 },
});

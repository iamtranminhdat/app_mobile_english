import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/app-text';
import { SpeechButton } from '@/components/speech-button';
import { editorialFont, Icon } from '@/components/visual-ui';
import { palette as theme } from '@/constants/design-system';
const modeGroups = [
  { label: 'Luyện kỹ năng', items: [
    { key: 'quiz', label: 'Trắc nghiệm' }, { key: 'cards', label: 'Flashcard' },
    { key: 'listening', label: 'Nghe và chọn nghĩa' }, { key: 'dictation', label: 'Nghe chép' }, { key: 'writing', label: 'Luyện viết' }, { key: 'speaking', label: 'Giao tiếp' }, { key: 'shadowing', label: 'Shadowing' },
    { key: 'matching', label: 'Ghép cặp' }, { key: 'typing-game', label: 'Luyện Gõ' }, { key: 'fill', label: 'Điền từ' },
    { key: 'sentence', label: 'Xếp câu' }, { key: 'exam', label: 'Luyện đề TOEIC' },
  ] },
  { label: 'Theo dõi học tập', items: [
    { key: 'review', label: 'Ôn theo lịch' }, { key: 'plan', label: 'Kế hoạch' },
    { key: 'badges', label: 'Thành tích' },
  ] },
];

export function getModeLabel(mode) {
  return modeGroups.flatMap(group => group.items).find(item => item.key === mode)?.label || 'Luyện tập';
}

export function ModePicker({ mode, onChange }) {
  const colors = [theme.brand, theme.teal, theme.green, theme.amber, theme.violet, '#D86A91'];
  const icons = { quiz: 'target', cards: 'cards', listening: 'volume', writing: 'pen', speaking: 'mic', matching: 'cards', 'typing-game': 'pen', fill: 'pen', sentence: 'book', exam: 'target', review: 'book', plan: 'chart', badges: 'spark' };
  return <View style={styles.modeGroups}>
    <Text style={styles.modeHeading}>Chọn chế độ luyện</Text>
    {modeGroups.map(group => <View key={group.label} style={styles.modeGroup}>
      <Text style={styles.modeLabel}>{group.label}</Text>
      <View style={styles.modeTiles}>{group.items.map((item, index) =>
        <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected: mode === item.key }}
          onPress={() => onChange(item.key)} style={[styles.modeTile, mode === item.key && styles.selectedTile]}>
          <View style={[styles.modeTileIcon, { backgroundColor: colors[index % colors.length] }]}>
            <Icon name={icons[item.key]} size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.modeTileText}>{item.label}</Text>
        </Pressable>)}</View>
    </View>)}
  </View>;
}

export function SkillExercise({ mode, words, onReview, onComplete }) {
    const [index, setIndex] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [answer, setAnswer] = useState('');
    const [finished, setFinished] = useState(false);
    const word = words[index];
    if (!word) {
        return <Text>Chưa có từ để luyện tập.</Text>;
    }
    function advance() {
        onReview(word.id);
        if (index + 1 >= Math.min(words.length, 10)) {
            setFinished(true);
            onComplete();
        }
        else {
            setIndex(value => value + 1);
        }
        setRevealed(false);
        setAnswer('');
    }
    if (finished) {
        return <View style={styles.card}>
      <Text style={styles.title}>Hoàn thành phiên luyện!</Text>
      <Pressable style={styles.button} onPress={() => { setIndex(0); setFinished(false); }}>
        <Text style={styles.buttonText}>Luyện lại</Text>
      </Pressable>
    </View>;
    }
    return <View style={styles.card}>
    <Text style={styles.tag}>TỪ {index + 1} / {Math.min(words.length, 10)}</Text>
    <Text style={styles.title}>{mode === 'writing' ? word.meaning_vi : word.word}</Text>
    {mode === 'cards' ? <Text style={styles.description}>Đoán nghĩa trước khi lật thẻ.</Text> : null}
    {mode === 'speaking' ? <Text style={styles.description}>Đọc to từ và câu ví dụ. Tự đánh giá mức độ rõ ràng của bạn.</Text> : null}
    {mode === 'writing' ? <TextInput style={styles.input} placeholder="Nhập từ tiếng Anh..." value={answer} onChangeText={setAnswer} autoCapitalize="none" autoCorrect={false} editable={!revealed}/> : null}
    {revealed ? <>
      {mode === 'writing' ? <Text style={styles.description}>
        {answer.trim().toLowerCase() === word.word.trim().toLowerCase() ? 'Chính xác!' : 'Đáp án: ' + word.word}
      </Text> : <Text style={styles.description}>{word.meaning_vi}</Text>}
      {word.phonetic ? <Text style={styles.description}>{word.phonetic}</Text> : null}
      <SpeechButton text={word.word} />
      {word.example_en ? <View style={{ gap: 6 }}><Text style={styles.description}>{word.example_en}</Text><SpeechButton text={word.example_en} label="Nghe ví dụ" /></View> : null}
      <Pressable style={styles.button} onPress={advance}><Text style={styles.buttonText}>Đã luyện · Tiếp tục →</Text></Pressable>
    </> : <Pressable style={styles.button} onPress={() => setRevealed(true)} disabled={mode === 'writing' && !answer.trim()}>
      <Text style={styles.buttonText}>{mode === 'writing' ? 'Kiểm tra' : 'Xem đáp án'}</Text>
    </Pressable>}
  </View>;
}
const styles = StyleSheet.create({
  modeHeading: { color: theme.ink, fontSize: 20, fontWeight: '800' },
  modeTiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  modeTile: { width: '48.5%', minHeight: 62, padding: 10, borderRadius: 15, borderWidth: 1, borderColor: theme.line, backgroundColor: theme.surface, flexDirection: 'row', alignItems: 'center', gap: 8 },
  selectedTile: { borderColor: theme.brand, backgroundColor: theme.brandSoft },
  modeTileIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modeTileText: { flex: 1, color: theme.ink, fontWeight: '700', fontSize: 14 },
  currentMode: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 14, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line },
  currentModeText: { color: theme.ink, fontSize: 17, fontWeight: '700' },
  modeGroups: { gap: 12 },
  modeGroup: { gap: 7 },
  modeLabel: { color: theme.muted, fontSize: 13, fontWeight: '700' },
    modes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    mode: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 16, backgroundColor: theme.surface },
    active: { backgroundColor: theme.brandSoft },
    modeText: { color: theme.muted, fontWeight: '600' },
    activeText: { color: theme.brandStrong },
    card: { width: '100%', maxWidth: 850, alignSelf: 'center', padding: 20, borderWidth: 1, borderColor: theme.line, borderRadius: 19, backgroundColor: theme.surface, gap: 14 },
    tag: { color: theme.brand, fontWeight: '800', fontSize: 12 },
    title: { color: theme.ink, fontFamily: editorialFont, fontSize: 29, fontWeight: '500' },
    description: { color: theme.muted, fontSize: 16, lineHeight: 24 },
    input: { borderWidth: 1, borderColor: theme.line, padding: 14, borderRadius: 12, fontSize: 16, color: theme.ink, backgroundColor: theme.surfaceSoft },
    button: { backgroundColor: theme.brand, padding: 14, borderRadius: 13, alignSelf: 'flex-start' },
    buttonText: { color: '#FFFFFF', fontWeight: '700' },
});

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/app-text';
import { SpeechButton } from '@/components/speech-button';
import { palette } from '@/constants/design-system';

function normalize(value) {
  return value.trim().toLocaleLowerCase().normalize('NFC').replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ');
}

export function DictationExercise({ words, onReview, onComplete, onRestart }) {
  const [items] = useState(() => words.filter(word => word.example_en?.trim()).slice(0, 10));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const item = items[index];
  if (!item) { return <View style={styles.panel}><Text style={styles.body}>Chưa có câu ví dụ tiếng Anh để luyện nghe chép. Hãy thêm câu ví dụ vào từ vựng.</Text></View>; }
  const isCorrect = normalize(answer) === normalize(item.example_en);
  function next() {
    if (index + 1 === items.length) {
      setFinished(true);
      onComplete('Nghe chép', (correct + Number(normalize(answer) === normalize(item.example_en))) + ' / ' + items.length);
      return;
    }
    setIndex(value => value + 1);
    setAnswer('');
    setChecked(false);
  }
  if (finished) { return <View style={styles.panel}><Text style={styles.title}>Hoàn thành nghe chép</Text><Text style={styles.score}>{correct} / {items.length} câu đúng</Text><Pressable style={styles.primary} onPress={onRestart}><Text style={styles.primaryText}>Luyện lại</Text></Pressable></View>; }
  return <View style={styles.panel}>
    <Text style={styles.caption}>CÂU {index + 1} / {items.length}</Text>
    <View style={styles.track}><View style={[styles.fill, { width: ((index + 1) / items.length * 100) + '%' }]} /></View>
    <Text style={styles.title}>Nghe và chép lại</Text>
    <Text style={styles.body}>Bấm nghe câu tiếng Anh, sau đó nhập lại những gì bạn nghe được.</Text>
    <View style={styles.audio}><SpeechButton text={item.example_en} rate={0.8} label="Phát câu tiếng Anh" /><Text style={styles.caption}>Có thể nghe lại nhiều lần</Text></View>
    <TextInput accessibilityLabel="Câu bạn nghe được" value={answer} onChangeText={setAnswer} editable={!checked} autoCapitalize="sentences" autoCorrect={false} multiline placeholder="Nhập câu tiếng Anh..." style={styles.input} />
    {checked ? <View style={[styles.feedback, isCorrect ? styles.right : styles.wrong]}>
      <Text style={isCorrect ? styles.rightText : styles.wrongText}>{isCorrect ? '✓ Chính xác!' : 'Đáp án: ' + item.example_en}</Text>
    </View> : null}
    {!checked ? <Pressable accessibilityRole="button" disabled={!answer.trim()} style={[styles.primary, !answer.trim() && styles.disabled]} onPress={() => { setChecked(true); if (isCorrect) { setCorrect(value => value + 1); onReview(item.id); } }}><Text style={styles.primaryText}>Kiểm tra</Text></Pressable>
      : <Pressable accessibilityRole="button" style={styles.primary} onPress={next}><Text style={styles.primaryText}>{index + 1 === items.length ? 'Hoàn thành' : 'Câu tiếp →'}</Text></Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 16, padding: 18, gap: 13 },
  title: { color: palette.ink, fontSize: 26, fontWeight: '700' },
  body: { color: palette.ink, fontSize: 16, lineHeight: 24 },
  caption: { color: palette.muted, fontSize: 13, fontWeight: '700' },
  track: { height: 6, backgroundColor: '#DCEEFF', borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: '#1AA2F0' },
  audio: { gap: 10, alignItems: 'flex-start', backgroundColor: '#EDF3ED', borderRadius: 12, padding: 15 },
  input: { minHeight: 100, borderWidth: 1, borderColor: palette.line, borderRadius: 10, padding: 13, color: palette.ink, backgroundColor: palette.surface, fontSize: 16, textAlignVertical: 'top' },
  primary: { backgroundColor: '#0E86CF', borderRadius: 10, padding: 13, alignSelf: 'flex-start' },
  primaryText: { color: '#FFFFFF', fontWeight: '700' },
  disabled: { opacity: 0.45 },
  feedback: { borderRadius: 10, padding: 12 },
  right: { backgroundColor: '#E1F6E9' },
  wrong: { backgroundColor: '#FEE9EA' },
  rightText: { color: '#16813A', fontWeight: '700' },
  wrongText: { color: '#B42318', fontWeight: '700' },
  score: { color: '#0E86CF', fontSize: 23, fontWeight: '700' },
});

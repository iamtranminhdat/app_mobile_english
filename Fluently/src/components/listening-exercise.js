import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { SpeechButton } from '@/components/speech-button';
import { palette } from '@/constants/design-system';

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [result[index], result[next]] = [result[next], result[index]];
  }
  return result;
}

function createQuestions(words) {
  const seen = new Set();
  const pool = words.filter(word => {
    const meaning = word.meaning_vi?.trim().toLocaleLowerCase();
    if (!word.word?.trim() || !meaning || seen.has(meaning)) { return false; }
    seen.add(meaning);
    return true;
  });
  return shuffle(pool).slice(0, 10).map(word => ({
    word,
    options: shuffle([word, ...shuffle(pool.filter(item => item.id !== word.id)).slice(0, 3)]),
  }));
}

export function ListeningExercise({ words, onReview, onComplete, onRestart }) {
  const [questions] = useState(() => createQuestions(words));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [heard, setHeard] = useState(false);
  const [slow, setSlow] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const question = questions[index];

  function choose(option) {
    if (selected !== null || !heard) { return; }
    setSelected(option.id);
    if (option.id === question.word.id) {
      setCorrect(value => value + 1);
      onReview(question.word.id);
    }
  }

  function next() {
    if (index + 1 === questions.length) {
      setFinished(true);
      onComplete('Luyện nghe', (correct + Number(selected === question.word.id)) + ' / ' + questions.length);
    } else {
      setIndex(value => value + 1);
      setSelected(null);
      setHeard(false);
    }
  }

  if (questions.length < 2) {
    return <View style={styles.panel}><Text style={styles.body}>Cần ít nhất hai từ có nghĩa khác nhau để luyện nghe.</Text></View>;
  }
  if (finished) {
    return <View style={styles.panel}>
      <Text style={styles.title}>Hoàn thành luyện nghe</Text>
      <Text style={styles.score}>{correct} / {questions.length} câu đúng</Text>
      <Pressable accessibilityRole="button" style={styles.primary} onPress={onRestart}><Text style={styles.primaryText}>Luyện lại</Text></Pressable>
    </View>;
  }

  return <View style={styles.panel}>
    <Text style={styles.caption}>CÂU {index + 1} / {questions.length}</Text>
    <View style={styles.track}><View style={[styles.fill, { width: ((index + 1) / questions.length * 100) + '%' }]} /></View>
    <Text accessibilityRole="header" style={styles.title}>Nghe và chọn nghĩa</Text>
    <Text style={styles.body}>Bấm nghe, sau đó chọn nghĩa tiếng Việt phù hợp.</Text>
    <View key={question.word.id} style={styles.audio}>
      <SpeechButton text={question.word.word} rate={slow ? 0.65 : 0.85} label="Phát từ tiếng Anh" onStart={() => setHeard(true)} />
      <Pressable accessibilityRole="switch" accessibilityState={{ checked: slow }} onPress={() => setSlow(value => !value)}>
        <Text style={styles.caption}>{slow ? '✓ ' : ''}Đọc chậm</Text>
      </Pressable>
    </View>
    {question.options.map(option => {
      const isCorrect = selected !== null && option.id === question.word.id;
      const isWrong = selected === option.id && !isCorrect;
      return <Pressable key={option.id} accessibilityRole="button" disabled={!heard || selected !== null}
        onPress={() => choose(option)} style={[styles.option, isCorrect && styles.right, isWrong && styles.wrong]}>
        <Text style={styles.body}>{option.meaning_vi}</Text>
      </Pressable>;
    })}
    {selected !== null ? <>
      <Text style={styles.body}>{selected === question.word.id ? 'Chính xác!' : 'Từ vừa nghe là ' + question.word.word + '.'}</Text>
      <Pressable accessibilityRole="button" style={styles.primary} onPress={next}><Text style={styles.primaryText}>Tiếp tục</Text></Pressable>
    </> : null}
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
  option: { borderWidth: 1, borderColor: palette.line, borderRadius: 10, padding: 12 },
  right: { backgroundColor: '#E1F6E9', borderColor: '#22A650' },
  wrong: { backgroundColor: '#FEE9EA', borderColor: '#EF4444' },
  primary: { backgroundColor: '#0E86CF', borderRadius: 10, padding: 13, alignSelf: 'flex-start' },
  primaryText: { color: '#FFFFFF', fontWeight: '700' },
  score: { color: '#0E86CF', fontSize: 23, fontWeight: '700' },
});

import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/app-text';
import { palette } from '@/constants/design-system';

const distractorWords = ['do', 'does', 'did', 'is', 'are', 'was', 'were', 'has', 'have', 'had', 'will', 'would', 'can', 'could', 'should', 'must', 'may', 'might', 'a', 'an', 'the', 'to', 'for', 'in', 'on', 'at', 'with', 'by', 'from', 'and', 'but', 'or', 'who', 'which', 'where', 'that', 'more', 'most'];

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [result[index], result[next]] = [result[next], result[index]];
  }
  return result;
}

function wordsIn(sentence) { return sentence.match(/[\w’'-]+/g) || []; }
function normalize(value) { return value.toLocaleLowerCase().replace(/[.,!?;:]/g, '').replace(/\s+/g, ' ').trim(); }
function blankSentence(sentence, missing) {
  const escaped = missing.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return sentence.replace(new RegExp('\\b' + escaped + '\\b', 'i'), '_____');
}

function createTasks(examples) {
  return examples.flatMap((sentence, sentenceIndex) => {
    const tokens = wordsIn(sentence);
    if (tokens.length < 2) { return []; }
    const candidates = tokens.map((word, index) => ({ word, index })).filter(item => item.word.length > 2 && item.index > 0);
    const missing = candidates[Math.floor(candidates.length / 2)]?.word || tokens[Math.floor(tokens.length / 2)];
    const pool = [...new Set([...distractorWords, ...examples.flatMap(wordsIn)].filter(word => normalize(word) !== normalize(missing)))];
    const choices = shuffle([missing, ...shuffle(pool).slice(0, 3)]);
    return [
      { id: sentenceIndex + ':arrange', type: 'arrange', sentence, tokens },
      { id: sentenceIndex + ':write', type: 'write', sentence, missing },
      { id: sentenceIndex + ':choose', type: 'choose', sentence, missing, choices },
    ];
  });
}

export function GrammarPractice({ item, onComplete }) {
  const examples = useMemo(() => (Array.isArray(item.examples) ? item.examples : [])
    .map(value => String(value).trim()).filter(Boolean), [item]);
  const tasks = useMemo(() => createTasks(examples), [examples]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState([]);
  const [typed, setTyped] = useState('');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [done, setDone] = useState(false);
  const [correct, setCorrect] = useState(0);
  const task = tasks[index];
  const arranged = picked.map(tokenIndex => task?.tokens[tokenIndex]).join(' ');
  const shuffledTokens = useMemo(() => task?.type === 'arrange' ? shuffle(task.tokens.map((word, tokenIndex) => ({ word, tokenIndex }))) : [], [task]);

  if (!tasks.length) {
    return <View style={styles.panel}><Text style={styles.heading}>Bài luyện ngữ pháp</Text><Text style={styles.body}>Bài này chưa có câu ví dụ để tạo bài tập. Hãy bổ sung ví dụ cho cấu trúc này.</Text></View>;
  }
  if (done) {
    return <View style={styles.panel}><Text style={styles.heading}>Hoàn thành ôn ngữ pháp</Text><Text style={styles.body}>Bạn làm đúng {correct} / {tasks.length} lượt.</Text><Pressable style={styles.primary} onPress={() => { setIndex(0); setPicked([]); setTyped(''); setChecked(false); setDone(false); setCorrect(0); }}><Text style={styles.primaryText}>Luyện lại</Text></Pressable></View>;
  }

  const taskLabel = task.type === 'arrange' ? 'Sắp xếp câu' : task.type === 'write' ? 'Tự điền từ' : 'Chọn từ đúng';
  const prompt = task.type === 'arrange' ? 'Sắp xếp các từ thành câu đúng.' : 'Hoàn thành câu theo cấu trúc vừa học.';
  const taskCorrect = task.type === 'arrange'
    ? normalize(arranged) === normalize(task.sentence)
    : task.type === 'write'
      ? normalize(typed) === normalize(task.missing)
      : normalize(typed) === normalize(task.missing);

  function check(answerCorrect = taskCorrect) {
    if (checked) { return; }
    setIsCorrect(answerCorrect);
    setChecked(true);
    if (answerCorrect) { setCorrect(value => value + 1); }
  }
  function next() {
    if (index + 1 === tasks.length) {
      setDone(true);
      onComplete?.('Ôn ngữ pháp', correct + Number(isCorrect) + ' / ' + tasks.length);
    } else {
      setIndex(value => value + 1); setPicked([]); setTyped(''); setChecked(false); setIsCorrect(false);
    }
  }

  return <View style={styles.panel}>
    <View style={styles.header}><Text style={styles.heading}>Luyện tập cấu trúc</Text><Text style={styles.caption}>{index + 1} / {tasks.length}</Text></View>
    <Text style={styles.body}>Dạng bài: {taskLabel}</Text>
    {task.type === 'arrange' ? <>
      <Text style={styles.body}>{prompt}</Text>
      <View style={styles.answer}>{picked.length ? picked.map(tokenIndex => <Pressable key={tokenIndex} disabled={checked} onPress={() => setPicked(values => values.filter(value => value !== tokenIndex))} style={styles.selectedToken}><Text style={styles.tokenText}>{task.tokens[tokenIndex]}</Text></Pressable>) : <Text style={styles.placeholder}>Chọn từ bên dưới để tạo câu</Text>}</View>
      <View style={styles.tokens}>{shuffledTokens.map(({ word, tokenIndex }) => picked.includes(tokenIndex) ? null : <Pressable key={tokenIndex} disabled={checked} onPress={() => setPicked(values => [...values, tokenIndex])} style={styles.token}><Text style={styles.tokenText}>{word}</Text></Pressable>)}</View>
    </> : <>
      <Text style={styles.prompt}>{blankSentence(task.sentence, task.missing)}</Text>
      {task.type === 'write' ? <><Text style={styles.body}>{prompt} Gõ từ còn thiếu.</Text><TextInput accessibilityLabel="Từ còn thiếu" value={typed} onChangeText={setTyped} editable={!checked} autoCapitalize="none" autoCorrect={false} placeholder="Nhập từ còn thiếu" placeholderTextColor={palette.muted} style={styles.input} /></> : <>
        <Text style={styles.body}>{prompt} Chọn từ phù hợp.</Text>
        <View style={styles.tokens}>{task.choices.map((choice, choiceIndex) => <Pressable key={choiceIndex} disabled={checked} onPress={() => { setTyped(choice); check(normalize(choice) === normalize(task.missing)); }} style={[styles.token, checked && normalize(choice) === normalize(task.missing) && styles.correctChoice, checked && typed === choice && !isCorrect && styles.wrongChoice]}><Text style={styles.tokenText}>{choice}</Text></Pressable>)}</View>
      </>}
    </>}
    {checked ? <View style={[styles.feedback, isCorrect ? styles.right : styles.wrong]}><Text style={isCorrect ? styles.rightText : styles.wrongText}>{isCorrect ? '✓ Chính xác!' : 'Đáp án đúng: ' + (task.type === 'arrange' ? task.sentence : task.missing)}</Text></View> : null}
    {!checked ? <Pressable disabled={task.type === 'arrange' ? picked.length !== task.tokens.length : task.type === 'write' ? !typed.trim() : true} onPress={() => check()} style={[styles.primary, (task.type === 'arrange' ? picked.length !== task.tokens.length : task.type === 'write' ? !typed.trim() : true) && styles.disabled]}><Text style={styles.primaryText}>Kiểm tra</Text></Pressable> : <Pressable onPress={next} style={styles.primary}><Text style={styles.primaryText}>{index + 1 === tasks.length ? 'Hoàn thành' : 'Câu tiếp →'}</Text></Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  panel: { gap: 13, padding: 18, borderRadius: 16, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surface },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  heading: { color: palette.ink, fontSize: 21, fontWeight: '800' },
  body: { color: palette.text, fontSize: 15, lineHeight: 22 },
  prompt: { color: palette.ink, fontSize: 19, fontWeight: '700', lineHeight: 27 },
  caption: { color: palette.brandStrong, fontSize: 12, fontWeight: '800' },
  answer: { minHeight: 62, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surfaceSoft },
  placeholder: { color: palette.muted },
  tokens: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  token: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.surfaceSoft },
  selectedToken: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, backgroundColor: palette.brandSoft },
  tokenText: { color: palette.ink, fontWeight: '700' },
  input: { color: palette.ink, backgroundColor: palette.surfaceSoft, borderColor: palette.line, borderWidth: 1, borderRadius: 11, padding: 13, fontSize: 16 },
  primary: { alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 11, backgroundColor: palette.brand },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  disabled: { opacity: 0.45 },
  feedback: { padding: 12, borderRadius: 11 },
  right: { backgroundColor: palette.greenSoft },
  wrong: { backgroundColor: palette.redSoft },
  rightText: { color: palette.green, fontWeight: '800' },
  wrongText: { color: palette.red, fontWeight: '800' },
  correctChoice: { borderColor: palette.green, backgroundColor: palette.greenSoft },
  wrongChoice: { borderColor: palette.red, backgroundColor: palette.redSoft },
});

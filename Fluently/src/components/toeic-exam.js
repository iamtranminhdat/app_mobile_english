import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { Text } from '@/components/app-text';
import { SpeechButton } from '@/components/speech-button';
import { TOEIC_PARTS, TOEIC_PRACTICE_QUESTIONS } from '@/constants/toeic-practice-test';
import { palette } from '@/constants/design-system';

const SAMPLE_TEST_URL = 'https://www.eu.ets.org/content/dam/ets-org/eu/pdfs/toeic/toeic-listening-reading-sample-test.pdf';
const PREPARATION_URL = 'https://www.ets.org/toeic/test-takers/prepare.html';

function ActionButton({ children, onPress, secondary = false, disabled = false }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, disabled && styles.disabled, pressed && !disabled && styles.pressed]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{children}</Text>
  </Pressable>;
}

function clockText(value) {
  const minutes = String(Math.floor(value / 60)).padStart(2, '0');
  const seconds = String(value % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function countPartQuestions(part) {
  return TOEIC_PRACTICE_QUESTIONS.filter(question => question.part === part).length;
}

export function ToeicExam({ onComplete, onRestart }) {
  const [started, setStarted] = useState(false);
  const [section, setSection] = useState('listening');
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const rightCount = TOEIC_PRACTICE_QUESTIONS.reduce((total, item) => total + (answers[item.id] === item.answer ? 1 : 0), 0);

  useEffect(() => {
    if (!started || submitted) { return undefined; }
    const timer = setInterval(() => setSecondsLeft(value => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [started, submitted]);

  useEffect(() => {
    if (!started || submitted || secondsLeft > 0) { return; }
    if (section === 'listening') {
      setSection('reading');
      setQuestionIndex(100);
      setSecondsLeft(75 * 60);
      return;
    }
    setSubmitted(true);
    onComplete('Thi thử TOEIC · 200 câu', `${rightCount} / 200 câu đúng`);
  }, [started, submitted, secondsLeft, section, rightCount, onComplete]);

  const question = TOEIC_PRACTICE_QUESTIONS[questionIndex];
  const currentPart = TOEIC_PARTS.find(part => part.part === question?.part);
  const sectionStart = section === 'listening' ? 0 : 100;
  const sectionEnd = section === 'listening' ? 99 : 199;
  const currentAnswer = answers[question?.id];

  function startExam() {
    setAnswers({});
    setQuestionIndex(0);
    setSection('listening');
    setSecondsLeft(45 * 60);
    setSubmitted(false);
    setStarted(true);
  }

  function gradeExam() {
    setSubmitted(true);
    onComplete('Thi thử TOEIC · 200 câu', `${rightCount} / 200 câu đúng`);
  }

  function selectAnswer(index) {
    if (question) { setAnswers(previous => ({ ...previous, [question.id]: index })); }
  }

  function moveQuestion(direction) {
    setQuestionIndex(value => Math.max(sectionStart, Math.min(sectionEnd, value + direction)));
  }

  async function openExternal(url) {
    try { await openBrowserAsync(url); } catch {}
  }

  if (!started) { return <View style={styles.panel}>
    <Text style={styles.eyebrow}>THI THỬ ĐỦ CẤU TRÚC</Text>
    <Text style={styles.title}>TOEIC Listening & Reading</Text>
    <Text style={styles.body}>Bài thi có 200 câu trong 120 phút: Listening 100 câu / 45 phút, sau đó Reading 100 câu / 75 phút. Hết giờ Listening, app tự chuyển phần và khóa câu nghe.</Text>
    <View style={styles.parts}>{TOEIC_PARTS.map(part => <View key={part.part} style={styles.partRow}><Text style={styles.partName}>Part {part.part} · {part.name}</Text><Text style={styles.partCount}>{countPartQuestions(part)} câu</Text></View>)}</View>
    <ActionButton onPress={startExam}>Bắt đầu bài thi 120 phút</ActionButton>
    <ActionButton secondary onPress={() => openExternal(SAMPLE_TEST_URL)}>Mở đề mẫu ETS</ActionButton>
    <ActionButton secondary onPress={() => openExternal(PREPARATION_URL)}>Tài liệu TOEIC chính thức</ActionButton>
    <Text style={styles.note}>Câu hỏi trong bài thi thử này được biên soạn mới theo cấu trúc TOEIC, không phải đề ETS. Bài sẽ chấm số câu đúng và chỉ ra câu sai; điểm hiển thị là điểm thô trên 200, không phải điểm quy đổi TOEIC.</Text>
  </View>; }

  if (submitted) {
    const partScores = TOEIC_PARTS.map(part => {
      const items = TOEIC_PRACTICE_QUESTIONS.filter(item => item.part === part.part);
      const correct = items.filter(item => answers[item.id] === item.answer).length;
      return { ...part, correct, wrong: items.filter(item => answers[item.id] !== item.answer) };
    });
    return <View style={styles.panel}>
      <Text style={styles.eyebrow}>KẾT QUẢ BÀI THI THỬ</Text>
      <Text style={styles.title}>{rightCount} / 200 câu đúng</Text>
      <Text style={styles.body}>Câu chưa trả lời được tính là sai. Đây là điểm thô của bài thi thử, không quy đổi thành thang điểm TOEIC.</Text>
      <View style={styles.parts}>{partScores.map(part => <View key={part.part} style={styles.partRow}><Text style={styles.partName}>Part {part.part} · {part.name}</Text><Text style={styles.partCount}>{part.correct} / {part.count}</Text></View>)}</View>
      {partScores.map(part => <View key={`errors-${part.part}`} style={styles.reviewPart}>
        <Text style={styles.reviewHeading}>Câu cần xem lại · Part {part.part} ({part.wrong.length})</Text>
        {part.wrong.length ? part.wrong.map(item => <View key={item.id} style={styles.errorCard}>
          <Text style={styles.errorNumber}>Câu {TOEIC_PRACTICE_QUESTIONS.indexOf(item) + 1}</Text>
          {item.stimulus ? <Text style={styles.stimulus}>{item.stimulus}</Text> : null}
          <Text style={styles.body}>{item.prompt}</Text>
          <Text style={styles.answerText}>Đáp án đúng: {String.fromCharCode(65 + item.answer)}. {item.options[item.answer]}</Text>
          {answers[item.id] !== undefined ? <Text style={styles.note}>Bạn chọn: {String.fromCharCode(65 + answers[item.id])}. {item.options[answers[item.id]]}</Text> : <Text style={styles.note}>Bạn chưa trả lời câu này.</Text>}
          <Text style={styles.explanation}>{item.explanation}</Text>
        </View>) : <Text style={styles.note}>Bạn làm đúng tất cả câu ở Part này.</Text>}
      </View>)}
      <ActionButton onPress={() => { onRestart?.(); startExam(); }}>Làm đề lại</ActionButton>
    </View>;
  }

  return <View style={styles.panel}>
    <View style={styles.examHeader}>
      <View><Text style={styles.eyebrow}>SECTION {section === 'listening' ? 'I · LISTENING' : 'II · READING'}</Text><Text style={styles.progress}>Câu {questionIndex + 1} / 200 · Part {question.part}</Text></View>
      <Text accessibilityRole="timer" style={styles.timer}>{clockText(secondsLeft)}</Text>
    </View>
    <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${((questionIndex + 1) / 200) * 100}%` }]} /></View>
    <Text style={styles.partTitle}>Part {question.part} · {currentPart?.name}</Text>
    {question.stimulus ? <View style={styles.stimulusCard}>
      {question.part === 1 ? <Text style={styles.picture}>{question.stimulus}</Text> : section === 'listening' ? <SpeechButton text={question.stimulus} label="Phát audio tiếng Anh" /> : <Text style={styles.stimulus}>{question.stimulus}</Text>}
    </View> : null}
    {question.part === 2 && question.stimulus === '' ? <SpeechButton text={question.prompt} label="Nghe câu hỏi" /> : null}
    {question.part !== 2 ? <Text style={styles.question}>{question.prompt}</Text> : <Text style={styles.note}>Nghe câu hỏi và chọn câu trả lời phù hợp.</Text>}
    <View style={styles.choices}>{question.options.map((option, index) => <View key={`${question.id}-${index}`} style={styles.choiceRow}>
      {question.audioOptions ? <SpeechButton text={option} label={`Nghe lựa chọn ${String.fromCharCode(65 + index)}`} /> : null}
      <Pressable accessibilityRole="radio" accessibilityState={{ checked: currentAnswer === index }} onPress={() => selectAnswer(index)} style={[styles.choice, currentAnswer === index && styles.choiceSelected]}>
        <Text style={[styles.choiceLetter, currentAnswer === index && styles.choiceLetterSelected]}>{String.fromCharCode(65 + index)}</Text>
        {!question.audioOptions ? <Text style={styles.choiceText}>{option}</Text> : <Text style={styles.choiceText}>{currentAnswer === index ? 'Đã chọn' : 'Chọn đáp án'}</Text>}
      </Pressable>
    </View>)}</View>
    <View style={styles.navigation}>
      <ActionButton secondary disabled={questionIndex === sectionStart} onPress={() => moveQuestion(-1)}>← Câu trước</ActionButton>
      <Text style={styles.answered}>{Object.keys(answers).length} câu đã làm</Text>
      {questionIndex < sectionEnd ? <ActionButton onPress={() => moveQuestion(1)}>Câu tiếp →</ActionButton> : section === 'reading' ? <ActionButton onPress={gradeExam}>Nộp bài và chấm</ActionButton> : <Text style={styles.note}>Chuyển sang Reading khi hết 45 phút.</Text>}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  panel: { width: '100%', maxWidth: 850, alignSelf: 'center', padding: 20, gap: 14, borderWidth: 1, borderColor: palette.line, borderRadius: 18, backgroundColor: palette.surface },
  eyebrow: { color: palette.brand, fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  title: { color: palette.ink, fontSize: 25, fontWeight: '900' },
  body: { color: palette.text, fontSize: 14, lineHeight: 22 },
  parts: { gap: 7, padding: 14, borderRadius: 13, backgroundColor: palette.surfaceSoft },
  partRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  partName: { flex: 1, color: palette.text, fontSize: 12, fontWeight: '700' },
  partCount: { color: palette.brandStrong, fontSize: 12, fontWeight: '800' },
  button: { alignSelf: 'flex-start', paddingHorizontal: 15, paddingVertical: 11, borderRadius: 10, backgroundColor: palette.brand },
  secondaryButton: { backgroundColor: palette.brandSoft },
  buttonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  secondaryButtonText: { color: palette.brandStrong },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.75 },
  note: { color: palette.muted, fontSize: 11, lineHeight: 17 },
  examHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  progress: { marginTop: 4, color: palette.ink, fontSize: 14, fontWeight: '800' },
  timer: { color: palette.brandStrong, fontSize: 30, fontWeight: '900', fontVariant: ['tabular-nums'] },
  progressTrack: { height: 6, overflow: 'hidden', borderRadius: 4, backgroundColor: '#EAF0F4' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: palette.brand },
  partTitle: { color: palette.brandStrong, fontSize: 13, fontWeight: '800' },
  stimulusCard: { gap: 9, padding: 14, borderRadius: 12, backgroundColor: palette.surfaceSoft },
  picture: { fontSize: 58, textAlign: 'center' },
  stimulus: { color: palette.ink, fontSize: 14, lineHeight: 22 },
  question: { color: palette.ink, fontSize: 18, fontWeight: '750', lineHeight: 27 },
  choices: { gap: 8 },
  choiceRow: { gap: 7, padding: 10, borderWidth: 1, borderColor: palette.line, borderRadius: 12 },
  choice: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10 },
  choiceSelected: { borderRadius: 9, backgroundColor: palette.brandSoft },
  choiceLetter: { width: 28, height: 28, overflow: 'hidden', borderRadius: 14, backgroundColor: '#EEF2F5', color: palette.text, lineHeight: 28, textAlign: 'center', fontWeight: '800' },
  choiceLetterSelected: { backgroundColor: palette.brand, color: '#FFFFFF' },
  choiceText: { flex: 1, color: palette.text, fontSize: 13, lineHeight: 20 },
  navigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 9, marginTop: 6 },
  answered: { color: palette.muted, fontSize: 11 },
  reviewPart: { gap: 9, marginTop: 8 },
  reviewHeading: { color: palette.ink, fontSize: 16, fontWeight: '850' },
  errorCard: { gap: 7, padding: 13, borderWidth: 1, borderColor: '#F0D9D7', borderRadius: 12, backgroundColor: '#FFF9F8' },
  errorNumber: { color: '#A74D45', fontSize: 11, fontWeight: '900' },
  answerText: { color: '#176440', fontSize: 13, fontWeight: '800', lineHeight: 20 },
  explanation: { color: palette.text, fontSize: 12, lineHeight: 19 },
});

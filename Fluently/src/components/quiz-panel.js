import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';
import { palette } from '@/constants/design-system';

export function QuizPanel({ question, index, total, selected, onChoose, onNext }) {
  const { width } = useWindowDimensions();
  const answered = Boolean(selected);
  const correct = selected === question.answer;
  return <View style={styles.panel}>
    <View style={styles.progressHeader}>
      <View style={styles.stepBadge}><Text style={styles.stepText}>CÂU {index + 1} / {total}</Text></View>
      <Text style={styles.percent}>{Math.round((index + 1) / total * 100)}%</Text>
    </View>
    <View style={styles.track}><View style={[styles.fill, { width: ((index + 1) / total * 100) + '%' }]} /></View>
    <View style={styles.question}>
      <Text style={styles.kicker}>CHỌN MỘT ĐÁP ÁN</Text>
      <Text accessibilityRole="header" style={styles.title}>{question.prompt}</Text>
    </View>
    <View style={[styles.options, width >= 760 && styles.optionsWide]}>
      {question.options.map((option, optionIndex) => {
        const right = answered && option === question.answer;
        const wrong = answered && option === selected && !right;
        return <Pressable key={option} accessibilityRole="radio"
          accessibilityState={{ checked: selected === option, disabled: answered }}
          disabled={answered} onPress={() => onChoose(option)}
          style={({ pressed }) => [styles.option, width >= 760 && styles.optionWide,
            right && styles.right, wrong && styles.wrong, pressed && styles.pressed]}>
          <View style={[styles.letter, right && styles.rightLetter, wrong && styles.wrongLetter]}>
            <Text style={[styles.letterText, (right || wrong) && styles.white]}>{right ? '✓' : wrong ? '×' : String.fromCharCode(65 + optionIndex)}</Text>
          </View>
          <Text style={[styles.optionText, right && styles.rightText, wrong && styles.wrongText]}>{option}</Text>
        </Pressable>;
      })}
    </View>
    {answered ? <View style={styles.bottom}>
      <View accessibilityRole="alert" style={[styles.feedback, correct ? styles.feedbackRight : styles.feedbackWrong]}>
        <Text style={[styles.feedbackTitle, { color: correct ? '#187847' : '#B42318' }]}>{correct ? '✓ Chính xác!' : 'Chưa chính xác'}</Text>
        <Text style={styles.explanation}>{question.explanation}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onNext} style={({ pressed }) => [styles.next, pressed && styles.pressed]}>
        <Text style={styles.nextText}>{index + 1 === total ? 'Xem kết quả' : 'Câu tiếp theo'}</Text>
        <Icon name="arrow" size={18} color="#FFFFFF" />
      </Pressable>
    </View> : <Text style={styles.hint}>Chọn đáp án để xem giải thích.</Text>}
  </View>;
}

export function QuizResult({ score, total, onRestart }) {
  return <View style={styles.panel}>
    <View style={styles.resultIcon}><Icon name="spark" size={32} color="#6841B8" /></View>
    <Text accessibilityRole="header" style={styles.title}>Hoàn thành trắc nghiệm</Text>
    <Text style={styles.resultScore}>{score} / {total}</Text>
    <Text style={styles.hint}>Số câu trả lời đúng</Text>
    <Pressable accessibilityRole="button" onPress={onRestart} style={styles.next}>
      <Text style={styles.nextText}>Luyện lại</Text><Icon name="arrow" size={18} color="#FFFFFF" />
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  panel: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 19, padding: 22, gap: 16,
    shadowColor: '#17324D', shadowOpacity: 0.05, shadowRadius: 14, shadowOffset: { width: 0, height: 5 } },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepBadge: { backgroundColor: palette.brandSoft, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 },
  stepText: { color: palette.brandStrong, fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  percent: { color: palette.muted, fontSize: 11, fontWeight: '700' },
  track: { height: 7, backgroundColor: '#EAF0F4', borderRadius: 4, overflow: 'hidden', marginTop: -7 },
  fill: { height: '100%', backgroundColor: palette.teal, borderRadius: 4 },
  question: { gap: 5, paddingVertical: 4 },
  kicker: { color: palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  title: { color: palette.ink, fontSize: 24, lineHeight: 32, fontWeight: '800' },
  options: { gap: 10 },
  optionsWide: { flexDirection: 'row', flexWrap: 'wrap' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 62,
    backgroundColor: '#FAFCFD', borderWidth: 1, borderColor: palette.line, borderRadius: 13 },
  optionWide: { width: '49%' },
  letter: { width: 32, height: 32, borderRadius: 10, backgroundColor: palette.brandSoft, alignItems: 'center', justifyContent: 'center' },
  letterText: { color: palette.brandStrong, fontSize: 13, fontWeight: '800' },
  optionText: { flex: 1, color: palette.text, fontSize: 14, fontWeight: '600' },
  right: { backgroundColor: '#E9F8EF', borderColor: '#78C99A' },
  wrong: { backgroundColor: '#FFF0EF', borderColor: '#F0A19A' },
  rightLetter: { backgroundColor: '#16804B' },
  wrongLetter: { backgroundColor: '#C43C32' },
  white: { color: '#FFFFFF' },
  rightText: { color: '#187847' },
  wrongText: { color: '#B42318' },
  bottom: { gap: 12 },
  feedback: { borderRadius: 15, padding: 14, gap: 4 },
  feedbackRight: { backgroundColor: '#E9F8EF' },
  feedbackWrong: { backgroundColor: '#FFF0EF' },
  feedbackTitle: { fontSize: 16, fontWeight: '800' },
  explanation: { color: '#334A60', fontSize: 15, lineHeight: 22 },
  next: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: palette.brand, borderRadius: 11 },
  nextText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  hint: { color: palette.muted, fontSize: 11 },
  resultIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: '#F0E9FF', alignItems: 'center', justifyContent: 'center' },
  resultScore: { color: '#087CC4', fontSize: 36, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});

import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { Text, TextInput } from '@/components/app-text';
import { SpeechButton } from '@/components/speech-button';
import { palette } from '@/constants/design-system';
import { Icon } from '@/components/visual-ui';

const correctSound = require('../../assets/sounds/correct.wav');
const incorrectSound = require('../../assets/sounds/incorrect.wav');

function normalize(value) {
  return value.trim().toLocaleLowerCase().normalize('NFC').replace(/\s+/g, ' ');
}

export function WritingExercise({ words, onReview, onComplete, onRestart }) {
  const [cards] = useState(() => words.filter(word => word.word && word.meaning_vi).slice(0, 10));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [finished, setFinished] = useState(false);
  const correctPlayer = useAudioPlayer(correctSound);
  const incorrectPlayer = useAudioPlayer(incorrectSound);
  const shake = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const reducedMotion = useRef(false);
  const card = cards[index];
  const correct = Boolean(card && normalize(answer) === normalize(card.word));
  const nativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) { reducedMotion.current = value; } }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', value => { reducedMotion.current = value; });
    return () => { mounted = false; subscription?.remove?.(); shake.stopAnimation(); pop.stopAnimation(); };
  }, [shake, pop]);

  async function playFeedback(isCorrect) {
    if (!soundEnabled) { return; }
    try {
      const player = isCorrect ? correctPlayer : incorrectPlayer;
      player.volume = 0.55;
      await player.seekTo(0);
      player.play();
    } catch {}
  }

  function check() {
    if (checked || !answer.trim() || !card) { return; }
    const isCorrect = normalize(answer) === normalize(card.word);
    setChecked(true);
    if (isCorrect) { setScore(value => value + 1); onReview(card.id); }
    playFeedback(isCorrect);
    if (reducedMotion.current) { return; }
    shake.setValue(0);
    pop.setValue(isCorrect ? 0.88 : 1);
    if (isCorrect) {
      Animated.spring(pop, { toValue: 1, friction: 6, tension: 100, useNativeDriver: nativeDriver }).start();
    } else {
      Animated.sequence([8, -7, 5, -3, 0].map(toValue => Animated.timing(shake, {
        toValue, duration: 55, easing: Easing.linear, useNativeDriver: nativeDriver,
      }))).start();
    }
  }

  function next() {
    shake.stopAnimation();
    pop.stopAnimation();
    shake.setValue(0);
    pop.setValue(1);
    if (index + 1 >= cards.length) {
      setFinished(true);
      onComplete('Luyện viết', score + ' / ' + cards.length);
    } else {
      setIndex(value => value + 1);
      setAnswer('');
      setChecked(false);
    }
  }

  if (!cards.length) { return <View style={styles.panel}><Text style={styles.body}>Chưa có từ để luyện viết.</Text></View>; }
  if (finished) { return <View style={styles.panel}>
    <Text style={styles.title}>Hoàn thành luyện viết</Text>
    <Text style={styles.score}>{score} / {cards.length} từ đúng</Text>
    <Pressable accessibilityRole="button" onPress={onRestart} style={styles.primary}><Text style={styles.primaryText}>Luyện lại</Text></Pressable>
  </View>; }

  return <View style={styles.panel}>
    <View style={styles.top}>
      <Text style={styles.kicker}>TỪ {index + 1} / {cards.length}</Text>
      <Pressable accessibilityRole="switch" accessibilityLabel="Âm báo đúng sai" accessibilityState={{ checked: soundEnabled }}
        onPress={() => setSoundEnabled(value => !value)} style={styles.sound}>
        <Icon name="volume" size={18} color={soundEnabled ? '#087CC4' : '#64748B'} />
        <Text style={styles.soundText}>{soundEnabled ? 'Âm báo bật' : 'Âm báo tắt'}</Text>
      </Pressable>
    </View>
    <View style={styles.track}><View style={[styles.fill, { width: ((index + Number(checked)) / cards.length * 100) + '%' }]} /></View>
    <Text style={styles.caption}>Viết từ tiếng Anh cho nghĩa sau</Text>
    <Text accessibilityRole="header" style={styles.title}>{card.meaning_vi}</Text>
    <Animated.View style={{ transform: [{ translateX: shake }] }}>
      <TextInput accessibilityLabel="Nhập từ tiếng Anh" style={[styles.input, checked && (correct ? styles.inputRight : styles.inputWrong)]}
        placeholder="Nhập từ tiếng Anh..." value={answer} onChangeText={setAnswer}
        autoCapitalize="none" autoCorrect={false} editable={!checked} onSubmitEditing={check} returnKeyType="done" />
    </Animated.View>
    {checked ? <>
      <Animated.View accessibilityRole="alert" style={[styles.feedback, correct ? styles.right : styles.wrong, { transform: [{ scale: pop }] }]}>
        <Text style={[styles.feedbackTitle, { color: correct ? '#187847' : '#B42318' }]}>{correct ? '✓ Chính xác!' : 'Chưa đúng rồi'}</Text>
        <Text style={styles.body}>{correct ? 'Bạn đã viết đúng từ này.' : 'Đáp án đúng là ' + card.word}</Text>
      </Animated.View>
      <View style={styles.example}>
        <View style={styles.top}><Text style={styles.caption}>{card.word}</Text><SpeechButton text={card.word} label="Phát âm đáp án" /></View>
        {card.example_en ? <View style={styles.top}><Text style={[styles.body, styles.flex]}>{card.example_en}</Text>
          <SpeechButton text={card.example_en} label="Phát âm ví dụ" /></View> : null}
      </View>
      <View style={styles.actions}>
        {!correct ? <Pressable accessibilityRole="button" onPress={() => { setChecked(false); setAnswer(''); }} style={styles.secondary}>
          <Text style={styles.secondaryText}>Thử lại</Text></Pressable> : null}
        <Pressable accessibilityRole="button" onPress={next} style={styles.primary}>
          <Text style={styles.primaryText}>{index + 1 === cards.length ? 'Xem kết quả' : 'Từ tiếp theo'}</Text>
          <Icon name="arrow" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
    </> : <Pressable accessibilityRole="button" disabled={!answer.trim()} onPress={check}
      style={[styles.primary, !answer.trim() && styles.disabled]}>
      <Text style={styles.primaryText}>Kiểm tra</Text>
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  panel: { width: '100%', maxWidth: 850, alignSelf: 'center', padding: 22, borderRadius: 22, gap: 14,
    backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, elevation: 2, shadowColor: '#17324D', shadowOpacity: 0.07, shadowRadius: 10 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  kicker: { color: palette.brandStrong, fontWeight: '800', fontSize: 12, letterSpacing: 0.8 },
  sound: { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 7, borderRadius: 12, backgroundColor: '#EAF4FF' },
  soundText: { color: '#42627F', fontSize: 12, fontWeight: '700' },
  track: { height: 7, borderRadius: 4, backgroundColor: '#E4EFF8', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: '#159BE5' },
  caption: { color: palette.muted, fontSize: 15 },
  title: { color: palette.ink, fontSize: 28, fontWeight: '800' },
  score: { color: palette.green, fontSize: 24, fontWeight: '800' },
  input: { borderWidth: 1, borderColor: palette.line, borderRadius: 14, padding: 15, fontSize: 17, color: '#17324D', backgroundColor: '#F8FBFF' },
  inputRight: { borderColor: '#60B887', backgroundColor: '#E9F8EF' },
  inputWrong: { borderColor: '#E88B83', backgroundColor: '#FFF0EF' },
  feedback: { padding: 15, borderRadius: 16, gap: 4 },
  right: { backgroundColor: '#E9F8EF' },
  wrong: { backgroundColor: '#FFF0EF' },
  feedbackTitle: { fontSize: 18, fontWeight: '800' },
  body: { color: '#334A60', fontSize: 16, lineHeight: 23 },
  flex: { flex: 1 },
  example: { padding: 12, borderRadius: 14, backgroundColor: '#F4F8FC', gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  primary: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 17, paddingVertical: 13, backgroundColor: '#087CC4', borderRadius: 14 },
  primaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  secondary: { paddingHorizontal: 15, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: '#C9D9E8' },
  secondaryText: { color: '#087CC4', fontWeight: '700' },
  disabled: { opacity: 0.5 },
});

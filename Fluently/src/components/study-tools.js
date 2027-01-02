import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { Text, TextInput } from '@/components/app-text';
import { WritingExercise } from '@/components/writing-exercise';
import { SpeakingExercise } from '@/components/speaking-exercise';
import { ConversationExercise } from '@/components/conversation-exercise';
import { ListeningExercise } from '@/components/listening-exercise';
import { DictationExercise } from '@/components/dictation-exercise';
import { SpeechButton } from '@/components/speech-button';
import { editorialFont, Icon } from '@/components/visual-ui';
import { palette } from '@/constants/design-system';

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [result[index], result[next]] = [result[next], result[index]];
  }
  return result;
}

function uniqueWords(words) {
  const meanings = new Set();
  return words.filter(item => {
    const key = item.meaning_vi?.trim().toLocaleLowerCase();
    if (!item.word || !key || meanings.has(key)) { return false; }
    meanings.add(key);
    return true;
  });
}

function blankFor(word) {
  if (!word.example_en) { return null; }
  const escaped = word.word.trim().replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const expression = new RegExp('\\b' + escaped + '\\b', 'i');
  if (!expression.test(word.example_en)) { return null; }
  return { ...word, prompt: word.example_en.replace(expression, '_____') };
}

export function createQuizQuestions(words) {
  const pool = uniqueWords(words);
  if (pool.length < 3) { return []; }
  return shuffle(pool).slice(0, 10).map(word => ({
    wordId: word.id,
    prompt: '“' + word.word + '” có nghĩa là gì?',
    options: shuffle([word, ...shuffle(pool.filter(item => item.id !== word.id)).slice(0, 3)]).map(item => item.meaning_vi),
    answer: word.meaning_vi,
    explanation: word.word + ' nghĩa là ' + word.meaning_vi + '.',
  }));
}

export function dueWords(words, schedule, now = Date.now()) {
  return words.filter(word => !schedule[word.id] || schedule[word.id].dueAt <= now);
}

export function nextReview(previous, remembered, now = Date.now()) {
  const level = remembered ? Math.min((previous?.level || 0) + 1, 4) : 0;
  const intervals = [10 * 60 * 1000, 86400000, 3 * 86400000, 7 * 86400000, 14 * 86400000];
  return { level, dueAt: now + intervals[level], reviewedAt: now };
}

function Button({ children, onPress, secondary = false, disabled = false }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, disabled && styles.disabled, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{children}</Text>
  </Pressable>;
}

function Panel({ children }) {
  return <View style={styles.panel}>{children}</View>;
}

function Progress({ current, total }) {
  return <View style={styles.progressBlock}>
    <Text style={styles.caption}>Câu {Math.min(current, total)} / {total}</Text>
    <View style={styles.track}><View style={[styles.fill, { width: (total ? Math.min(current / total, 1) * 100 : 0) + '%' }]} /></View>
  </View>;
}

function Result({ title = 'Hoàn thành phiên luyện', score, onRestart }) {
  return <Panel>
    <Text style={styles.heading}>{title}</Text>
    {score ? <Text style={styles.score}>{score}</Text> : null}
    <Button onPress={onRestart}>Luyện lại</Button>
  </Panel>;
}

export function FlashcardExercise({ words, onRate, onComplete, onRestart }) {
  const [cards] = useState(() => shuffle(uniqueWords(words)).slice(0, 10));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [remembered, setRemembered] = useState(0);
  const flipValue = useRef(new Animated.Value(0)).current;
  const reduceMotion = useRef(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (mounted) { reduceMotion.current = enabled; }
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', enabled => { reduceMotion.current = enabled; });
    return () => { mounted = false; subscription?.remove?.(); flipValue.stopAnimation(); };
  }, [flipValue]);
  function flip(next) {
    setFlipped(next);
    flipValue.stopAnimation();
    if (reduceMotion.current) { flipValue.setValue(next ? 1 : 0); return; }
    Animated.timing(flipValue, {
      toValue: next ? 1 : 0,
      duration: 440,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }
  const frontRotation = flipValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotation = flipValue.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const card = cards[index];
  function rate(known) {
    onRate(card.id, known);
    if (known) { setRemembered(value => value + 1); }
    setFlipped(false);
    flipValue.stopAnimation();
    flipValue.setValue(0);
    if (index + 1 === cards.length) {
      setIndex(cards.length);
      onComplete('Flashcard', (remembered + Number(known)) + ' / ' + cards.length);
    } else { setIndex(value => value + 1); }
  }
  if (!cards.length) { return <Panel><Text style={styles.body}>Chưa có từ để tạo flashcard.</Text></Panel>; }
  if (!card) { return <Result title="Hoàn thành flashcard" score={remembered + ' / ' + cards.length + ' từ đã nhớ'} onRestart={onRestart} />; }
  return <Panel>
    <Progress current={index + 1} total={cards.length} />
    <Pressable accessibilityRole="button"
      accessibilityLabel={flipped ? 'Nghĩa ' + card.meaning_vi + '. Lật về mặt tiếng Anh' : card.word + '. Lật xem nghĩa'}
      onPress={() => flip(!flipped)} style={styles.flashcard}>
      <Animated.View pointerEvents="none" accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.cardFace, styles.cardFront, { transform: [{ perspective: 900 }, { rotateY: frontRotation }] }]}>
        <Text style={styles.cardSide}>TIẾNG ANH</Text>
        <Text style={styles.flashWord}>{card.word}</Text>
        {card.phonetic ? <Text style={styles.caption}>{card.phonetic}</Text> : null}
        <Text style={styles.flipHint}>↻  Chạm để lật thẻ</Text>
      </Animated.View>
      <Animated.View pointerEvents="none" accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.cardFace, styles.cardBack, { transform: [{ perspective: 900 }, { rotateY: backRotation }] }]}>
        <Text style={styles.backSide}>NGHĨA TIẾNG VIỆT</Text>
        <Text style={styles.flashWord}>{card.meaning_vi}</Text>
        <Text style={styles.flipHint}>↻  Chạm để lật lại</Text>
      </Animated.View>
    </Pressable>
    <SpeechButton text={card.word} label={'Phát âm ' + card.word} />
    {flipped ? <View style={styles.tokens}>
      <Button secondary onPress={() => rate(false)}>Chưa nhớ</Button>
      <Button onPress={() => rate(true)}>Đã nhớ</Button>
    </View> : <Button onPress={() => flip(true)}>Xem nghĩa</Button>}
  </Panel>;
}

function MatchTile({ label, selected, matched, wrong, disabled, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const nativeDriver = Platform.OS !== 'web';
  useEffect(() => {
    let animation;
    if (matched) {
      animation = Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.04, duration: 110, useNativeDriver: nativeDriver }),
          Animated.timing(scale, { toValue: 0.85, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: nativeDriver }),
        ]),
        Animated.sequence([
          Animated.delay(140),
          Animated.timing(opacity, { toValue: 0, duration: 240, useNativeDriver: nativeDriver }),
        ]),
      ]);
    } else if (wrong) {
      animation = Animated.sequence([7, -6, 4, -3, 0].map(toValue => Animated.timing(shake, {
        toValue, duration: 55, easing: Easing.linear, useNativeDriver: nativeDriver,
      })));
    } else {
      shake.setValue(0);
      scale.setValue(1);
      opacity.setValue(1);
    }
    animation?.start();
    return () => { animation?.stop(); };
  }, [matched, wrong, scale, shake, opacity, nativeDriver]);
  return <Animated.View style={{ opacity, transform: [{ translateX: shake }, { scale }] }}>
    <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled: disabled || matched }}
      disabled={disabled || matched} onPress={onPress}
      style={({ pressed }) => [styles.matchTile, selected && styles.matchSelected,
        matched && styles.matchRight, wrong && styles.matchWrong, pressed && styles.pressed]}>
      <Text style={[styles.choiceText, styles.matchLabel, matched && styles.matchRightText, wrong && styles.matchWrongText]}>{label}</Text>
      {matched ? <Text style={styles.matchRightText}>✓</Text> : wrong ? <Text style={styles.matchWrongText}>×</Text> : null}
    </Pressable>
  </Animated.View>;
}

export function MatchingExercise({ words, onReview, onComplete, onRestart }) {
  const [pairs] = useState(() => shuffle(uniqueWords(words)).slice(0, 5));
  const [meanings] = useState(() => shuffle(pairs.map(word => ({ id: word.id, label: word.meaning_vi }))));
  const [selected, setSelected] = useState(null);
  const [matched, setMatched] = useState([]);
  const [hidden, setHidden] = useState([]);
  const [wrong, setWrong] = useState(null);
  const [message, setMessage] = useState('');
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const correctPlayer = useAudioPlayer(require('../../assets/sounds/correct.wav'));
  const incorrectPlayer = useAudioPlayer(require('../../assets/sounds/incorrect.wav'));
  const timer = useRef(null);
  const removalTimers = useRef([]);
  useEffect(() => () => {
    clearTimeout(timer.current);
    removalTimers.current.forEach(clearTimeout);
  }, []);

  async function playFeedback(correct) {
    if (!soundEnabled) { return; }
    try {
      const player = correct ? correctPlayer : incorrectPlayer;
      player.volume = 0.5;
      await player.seekTo(0);
      player.play();
    } catch {}
  }

  function chooseMeaning(item) {
    if (selected === null || matched.includes(item.id)) { return; }
    clearTimeout(timer.current);
    if (selected !== item.id) {
      setWrong(item.id);
      setMessage('Chưa khớp. Hãy thử nghĩa khác.');
      playFeedback(false);
      timer.current = setTimeout(() => setWrong(null), 600);
      return;
    }
    setWrong(null);
    const next = [...matched, item.id];
    setMatched(next);
    setSelected(null);
    setMessage('Ghép đúng rồi!');
    playFeedback(true);
    onReview(item.id);
    const isComplete = next.length === pairs.length;
    if (isComplete) { onComplete('Ghép cặp', next.length + ' / ' + pairs.length); }
    removalTimers.current.push(setTimeout(() => {
      setHidden(previous => [...previous, item.id]);
      if (isComplete) { setFinished(true); }
    }, 420));
  }
  if (pairs.length < 2) { return <Panel><Text style={styles.body}>Cần ít nhất hai từ có nghĩa khác nhau để ghép cặp.</Text></Panel>; }
  if (finished) { return <Result title="Hoàn thành ghép cặp!" score={matched.length + ' / ' + pairs.length} onRestart={onRestart} />; }
  return <Panel>
    <View style={styles.matchHeader}>
      <Text style={styles.heading}>Ghép từ với nghĩa</Text>
      <Pressable accessibilityRole="switch" accessibilityLabel="Âm báo ghép cặp" accessibilityState={{ checked: soundEnabled }}
        onPress={() => setSoundEnabled(value => !value)} style={styles.matchSound}>
        <Icon name="volume" size={18} color={soundEnabled ? '#087CC4' : '#64748B'} />
        <Text style={styles.matchSoundText}>{soundEnabled ? 'Bật âm' : 'Tắt âm'}</Text>
      </Pressable>
    </View>
    <Text style={styles.body}>Chọn một từ tiếng Anh, sau đó chọn nghĩa tương ứng.</Text>
    <View style={styles.matchStatus}>
      <Text style={styles.matchStatusText}>Đã ghép {matched.length} / {pairs.length} cặp</Text>
      <Text style={styles.matchStatusText}>{Math.round(matched.length / pairs.length * 100)}%</Text>
    </View>
    <Progress current={matched.length} total={pairs.length} />
    <View style={styles.matchBoard}>
      <View style={styles.matchGrid}>
        <View style={styles.column}>
          <Text style={styles.matchColumnLabel}>TIẾNG ANH</Text>
          {pairs.filter(word => !hidden.includes(word.id)).map(word => <MatchTile key={word.id} label={word.word}
            selected={selected === word.id} matched={matched.includes(word.id)}
            onPress={() => { setSelected(word.id); setWrong(null); setMessage('Chọn nghĩa tương ứng.'); }} />)}
        </View>
        <View style={styles.column}>
          <Text style={styles.matchColumnLabel}>NGHĨA TIẾNG VIỆT</Text>
          {meanings.filter(item => !hidden.includes(item.id)).map(item => <MatchTile key={item.id} label={item.label}
            matched={matched.includes(item.id)} wrong={wrong === item.id} disabled={selected === null}
            onPress={() => chooseMeaning(item)} />)}
        </View>
      </View>
    </View>
    <View accessibilityRole="alert" style={[styles.matchMessage, wrong !== null ? styles.matchWrong : message === 'Ghép đúng rồi!' && styles.matchRight]}>
      <Text style={[styles.caption, wrong !== null && styles.matchWrongText, message === 'Ghép đúng rồi!' && styles.matchRightText]}>
        {message || 'Chạm vào một từ để bắt đầu.'}
      </Text>
    </View>
  </Panel>;
}


export function SentenceExercise({ mode, words, onReview, onComplete, onRestart }) {
  const [items] = useState(() => shuffle(words.map(blankFor).filter(Boolean).filter(item => mode !== 'fill' || item.example_vi?.trim())).slice(0, 10));
  const [tokens] = useState(() => items.map(item => shuffle(item.example_en.trim().split(/\s+/).map((label, id) => ({ id, label })))));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [picked, setPicked] = useState([]);
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const correctPlayer = useAudioPlayer(require('../../assets/sounds/correct.wav'));
  const incorrectPlayer = useAudioPlayer(require('../../assets/sounds/incorrect.wav'));
  const feedbackMotion = useRef(new Animated.Value(0)).current;
  const reduceMotion = useRef(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (mounted) { reduceMotion.current = enabled; }
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', enabled => { reduceMotion.current = enabled; });
    return () => { mounted = false; subscription?.remove?.(); feedbackMotion.stopAnimation(); };
  }, [feedbackMotion]);
  async function playFeedback(isCorrect) {
    if (!soundEnabled) { return; }
    try {
      const player = isCorrect ? correctPlayer : incorrectPlayer;
      player.volume = 0.5;
      await player.seekTo(0);
      player.play();
    } catch {}
  }
  function animateFeedback(isCorrect) {
    feedbackMotion.stopAnimation();
    feedbackMotion.setValue(0);
    if (reduceMotion.current) { return; }
    const values = isCorrect ? [1, 0] : [7, -6, 4, -3, 0];
    Animated.sequence(values.map(toValue => Animated.timing(feedbackMotion, {
      toValue, duration: isCorrect ? 160 : 55, easing: Easing.inOut(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }))).start();
  }
  const item = items[index];
  if (!item) { return <Panel><Text style={styles.body}>Chưa có câu ví dụ kèm nghĩa tiếng Việt để tạo bài luyện. Hãy bổ sung bản dịch câu trong dữ liệu từ vựng.</Text></Panel>; }
  function isRight() {
    if (mode === 'fill') { return answer.trim().toLocaleLowerCase() === item.word.trim().toLocaleLowerCase(); }
    return picked.map(id => tokens[index].find(token => token.id === id)?.label).join(' ') === item.example_en.trim().split(/\s+/).join(' ');
  }
  function check() {
    if (checked) { return; }
    setChecked(true);
    const isCorrect = isRight();
    if (isCorrect) { setCorrect(value => value + 1); }
    animateFeedback(isCorrect);
    playFeedback(isCorrect);
  }
  function next() {
    if (index + 1 === items.length) {
      setFinished(true);
      onComplete(mode === 'fill' ? 'Điền từ' : 'Xếp câu', correct + ' / ' + items.length);
    } else {
      feedbackMotion.stopAnimation(); feedbackMotion.setValue(0);
      setIndex(value => value + 1); setAnswer(''); setPicked([]); setChecked(false);
    }
  }
  if (finished) { return <Result score={correct + ' / ' + items.length} onRestart={onRestart} />; }
  return <Panel>
    <Progress current={index + 1} total={items.length} />
    <Text style={styles.heading}>{mode === 'fill' ? 'Điền từ còn thiếu' : 'Sắp xếp thành câu'}</Text>
    <Text style={styles.prompt}>{mode === 'fill' ? item.prompt : (item.example_vi || 'Chọn các từ để tạo câu tiếng Anh.')}</Text>
    {mode === 'fill' && item.example_vi ? <View style={styles.matchMessage}>
        <Text style={styles.caption}>NGHĨA TIẾNG VIỆT</Text>
        <Text style={styles.body}>{item.example_vi}</Text>
      </View> : null}
      {mode === 'fill' && !item.example_vi ? <Text style={styles.caption}>Gợi ý nghĩa từ: {item.meaning_vi}</Text> : null}
      {mode === 'fill' ? <Animated.View style={{
        transform: checked && isRight()
          ? [{ scale: feedbackMotion.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }]
          : [{ translateX: feedbackMotion }],
      }}>
        <TextInput style={[styles.input, checked && (isRight() ? styles.matchRight : styles.matchWrong)]}
          value={answer} onChangeText={setAnswer} editable={!checked}
          autoCapitalize="none" autoCorrect={false} placeholder="Nhập từ tiếng Anh"
          onSubmitEditing={() => { if (!checked && answer.trim()) { check(); } }} />
      </Animated.View> : <>
      <Animated.View style={[styles.answerArea, checked && (isRight() ? styles.matchRight : styles.matchWrong), {
        transform: checked && isRight()
          ? [{ scale: feedbackMotion.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }]
          : [{ translateX: feedbackMotion }],
      }]}>{picked.length ? picked.map(id => {
        const token = tokens[index].find(item => item.id === id);
        return <Pressable key={id} disabled={checked} onPress={() => setPicked(values => values.filter(value => value !== id))}
          style={[styles.token, styles.selected, checked && (isRight() ? styles.matchRight : styles.matchWrong)]}><Text style={styles.choiceText}>{token?.label} ×</Text></Pressable>;
      }) : <Text style={styles.caption}>Chạm vào từ bên dưới để xếp câu.</Text>}</Animated.View>
      <View style={styles.tokens}>{tokens[index].filter(token => !picked.includes(token.id)).map(token =>
        <Pressable key={token.id} disabled={checked} onPress={() => setPicked(values => [...values, token.id])} style={styles.token}>
          <Text style={styles.choiceText}>{token.label}</Text>
        </Pressable>)}</View>
    </>}
    <Pressable accessibilityRole="switch" accessibilityLabel="Âm báo đúng sai"
      accessibilityState={{ checked: soundEnabled }} onPress={() => setSoundEnabled(value => !value)} style={styles.matchSound}>
      <Icon name="volume" size={18} color={soundEnabled ? '#087CC4' : '#64748B'} />
      <Text style={styles.matchSoundText}>{soundEnabled ? 'Âm báo bật' : 'Âm báo tắt'}</Text>
    </Pressable>
    {checked ? <>
      {mode === 'fill' ? <View accessibilityRole="alert" style={[styles.matchMessage, isRight() ? styles.matchRight : styles.matchWrong]}>
        <Text style={isRight() ? styles.matchRightText : styles.matchWrongText}>{isRight() ? '✓ Chính xác!' : '× Chưa đúng'}</Text>
        <Text style={styles.body}>{'Đáp án: ' + item.word}</Text>
        <Text style={styles.caption}>{item.example_en}</Text>
      </View> : <View accessibilityRole="alert" style={[styles.matchMessage, isRight() ? styles.matchRight : styles.matchWrong]}>
        <Text style={isRight() ? styles.matchRightText : styles.matchWrongText}>{isRight() ? '✓ Chính xác!' : '× Chưa đúng'}</Text>
        {!isRight() ? <Text style={styles.body}>{'Đáp án: ' + item.example_en}</Text> : null}
      </View>}
      <Button onPress={next}>Tiếp tục</Button>
    </> : <Button disabled={mode === 'fill' ? !answer.trim() : picked.length !== tokens[index].length} onPress={check}>Kiểm tra</Button>}
  </Panel>;
}

export function ReviewExercise({ words, schedule, onRate, onComplete, onRestart }) {
  const [cards] = useState(() => dueWords(words, schedule).slice(0, 10));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [rating, setRating] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const correctPlayer = useAudioPlayer(require('../../assets/sounds/correct.wav'));
  const incorrectPlayer = useAudioPlayer(require('../../assets/sounds/incorrect.wav'));
  const motion = useRef(new Animated.Value(0)).current;
  const revealMotion = useRef(new Animated.Value(0)).current;
  const reduceMotion = useRef(false);
  const timer = useRef(null);
  const card = cards[index];
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (mounted) { reduceMotion.current = enabled; }
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', enabled => { reduceMotion.current = enabled; });
    return () => {
      mounted = false;
      subscription?.remove?.();
      clearTimeout(timer.current);
      motion.stopAnimation();
      revealMotion.stopAnimation();
    };
  }, [motion, revealMotion]);
  function reveal() {
    flip(!revealed);
  }
  function flip(next) {
    if (rating !== null) { return; }
    setRevealed(next);
    revealMotion.stopAnimation();
    if (reduceMotion.current) { revealMotion.setValue(next ? 1 : 0); return; }
    Animated.timing(revealMotion, {
      toValue: next ? 1 : 0, duration: 440, easing: Easing.inOut(Easing.cubic), useNativeDriver: Platform.OS !== 'web',
    }).start();
  }
  const frontRotation = revealMotion.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotation = revealMotion.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  async function playRating(remembered) {
    if (!soundEnabled) { return; }
    try {
      const player = remembered ? correctPlayer : incorrectPlayer;
      player.volume = 0.5;
      await player.seekTo(0);
      player.play();
    } catch {}
  }
  function rate(remembered) {
    if (timer.current !== null) { return; }
    setRating(remembered);
    onRate(card.id, remembered);
    playRating(remembered);
    motion.setValue(0);
    if (!reduceMotion.current) {
      Animated.sequence((remembered ? [1, 0] : [7, -6, 4, -3, 0]).map(toValue => Animated.timing(motion, {
        toValue, duration: remembered ? 180 : 55, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web',
      }))).start();
    }
    timer.current = setTimeout(() => {
      timer.current = null;
      motion.stopAnimation();
      motion.setValue(0);
      revealMotion.stopAnimation();
      revealMotion.setValue(0);
      setRating(null);
      setRevealed(false);
      if (index + 1 === cards.length) { setFinished(true); onComplete('Ôn theo lịch', cards.length + ' từ'); }
      else { setIndex(value => value + 1); }
    }, 750);
  }
  if (!card) { return <Panel><Text style={styles.heading}>Chưa có thẻ cần ôn</Text><Text style={styles.body}>Hãy quay lại khi đến lịch ôn tiếp theo.</Text></Panel>; }
  if (finished) { return <Result title="Đã ôn xong" score={cards.length + ' từ'} onRestart={onRestart} />; }
  return <Panel>
    <Progress current={index + 1} total={cards.length} />
    <Pressable accessibilityRole="button" disabled={rating !== null}
      accessibilityLabel={revealed ? 'Nghĩa ' + card.meaning_vi + '. Lật về tiếng Anh' : card.word + '. Lật xem nghĩa'}
      onPress={reveal} style={styles.flashcard}>
      <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.cardFace, styles.cardFront, { transform: [{ perspective: 900 }, { rotateY: frontRotation }] }]}>
        <Text style={styles.cardSide}>TIẾNG ANH</Text>
        <Text style={styles.flashWord}>{card.word}</Text>
        {card.phonetic ? <Text style={styles.caption}>{card.phonetic}</Text> : null}
        <Text style={styles.flipHint}>↻ Chạm để lật thẻ</Text>
      </Animated.View>
      <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[styles.cardFace, styles.cardBack, { transform: [{ perspective: 900 }, { rotateY: backRotation }] }]}>
        <Text style={styles.backSide}>NGHĨA TIẾNG VIỆT</Text>
        <Text style={styles.flashWord}>{card.meaning_vi}</Text>
        <Text style={styles.flipHint}>↻ Chạm để lật lại</Text>
      </Animated.View>
    </Pressable>
    <SpeechButton text={card.word} />
    {revealed ? <View style={{ gap: 13 }}>
      {card.example_en ? <View style={{ gap: 6 }}><Text style={styles.caption}>{card.example_en}</Text><SpeechButton text={card.example_en} label="Nghe ví dụ" /></View> : null}
      {rating !== null ? <Animated.View accessibilityRole="alert" style={[styles.matchMessage, rating ? styles.matchRight : styles.matchWrong, {
        transform: rating ? [{ scale: motion.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }] : [{ translateX: motion }],
      }]}><Text style={rating ? styles.matchRightText : styles.matchWrongText}>{rating ? '✓ Đã nhớ! Đã cập nhật lịch ôn.' : '↻ Chưa nhớ. Sẽ ôn lại sau 10 phút.'}</Text></Animated.View> : null}
      <View style={styles.tokens}>
        <Button secondary disabled={rating !== null} onPress={() => rate(false)}>Chưa nhớ</Button>
        <Button disabled={rating !== null} onPress={() => rate(true)}>Đã nhớ</Button>
      </View>
    </View> : <Button onPress={reveal}>Lật thẻ</Button>}
    <Pressable accessibilityRole="switch" accessibilityLabel="Âm báo ôn tập" accessibilityState={{ checked: soundEnabled }}
      onPress={() => setSoundEnabled(value => !value)} style={styles.matchSound}>
      <Icon name="volume" size={18} color={soundEnabled ? '#087CC4' : '#64748B'} />
      <Text style={styles.matchSoundText}>{soundEnabled ? 'Âm báo bật' : 'Âm báo tắt'}</Text>
    </Pressable>
  </Panel>;
}

export function ExamExercise({ words, onReview, onComplete, onRestart }) {
  const [questions] = useState(() => {
    const pool = shuffle(uniqueWords(words));
    return pool.slice(0, 10).map(word => ({
      word,
      options: shuffle([word.meaning_vi, ...shuffle(pool.filter(item => item.id !== word.id)).slice(0, 3).map(item => item.meaning_vi)]),
    }));
  });
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const question = questions[index];
  const correct = answers.filter(item => item.correct).length;
  function answer(option) {
    if (answers.length > index) { return; }
    const next = [...answers, { word: question.word, selected: option, correct: option === question.word.meaning_vi }];
    setAnswers(next);
    onReview(question.word.id);
    if (index + 1 === questions.length) {
      setFinished(true);
      onComplete('Kiểm tra', next.filter(item => item.correct).length + ' / ' + questions.length);
    }
  }
  if (questions.length < 2) { return <Panel><Text style={styles.body}>Cần ít nhất hai từ vựng để tạo bài kiểm tra.</Text></Panel>; }
  if (finished) { return <>
    <Result title="Kết quả kiểm tra" score={correct + ' / ' + questions.length} onRestart={onRestart} />
    <Panel><Text style={styles.heading}>Xem lại đáp án</Text>
      {answers.map((item, i) => <View key={i} style={styles.entry}>
        <Text style={styles.body}>{i + 1}. {item.word.word} · {item.correct ? 'Đúng' : 'Chưa đúng'}</Text>
        <Text style={styles.caption}>Đáp án: {item.word.meaning_vi}{!item.correct ? ' · Bạn chọn: ' + item.selected : ''}</Text>
      </View>)}
    </Panel>
  </>; }
  return <Panel>
    <Progress current={index + 1} total={questions.length} />
    <Text style={styles.heading}>“{question.word.word}” có nghĩa là gì?</Text>
    {question.options.map(option => <Pressable key={option} disabled={answers.length > index} onPress={() => answer(option)}
      style={[styles.choice, answers.length > index && option === question.word.meaning_vi && styles.matched,
        answers[index]?.selected === option && !answers[index].correct && styles.incorrect]}>
      <Text style={styles.choiceText}>{option}</Text>
    </Pressable>)}
    {answers.length > index ? <Button onPress={() => setIndex(value => value + 1)}>Câu tiếp theo</Button> : null}
  </Panel>;
}

export function StudyOverview({ mode, words, schedule, sessions, goal, reviewed, onOpen, onGoalChange }) {
  const now = new Date();
  const due = dueWords(words, schedule).length;
  const todaySessions = sessions.filter(session => new Date(session.completedAt).toDateString() === now.toDateString());
  const todaySeconds = todaySessions.reduce((total, session) => total + (session.durationSeconds || 0), 0);
  const todayMinutes = Math.floor(todaySeconds / 60);
  const activeDays = new Set(sessions.map(session => new Date(session.completedAt).toDateString()));
  const cursor = new Date(now);
  if (!activeDays.has(cursor.toDateString())) { cursor.setDate(cursor.getDate() - 1); }
  let streak = 0;
  while (activeDays.has(cursor.toDateString())) { streak++; cursor.setDate(cursor.getDate() - 1); }
  let bestStreak = 0;
  for (const day of activeDays) {
    const previous = new Date(day);
    previous.setDate(previous.getDate() - 1);
    if (activeDays.has(previous.toDateString())) { continue; }
    const next = new Date(day);
    let length = 0;
    while (activeDays.has(next.toDateString())) { length++; next.setDate(next.getDate() + 1); }
    bestStreak = Math.max(bestStreak, length);
  }
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now);
    day.setDate(now.getDate() - 6 + index);
    const count = sessions.filter(session => new Date(session.completedAt).toDateString() === day.toDateString()).length;
    return { key: day.toISOString(), label: day.toLocaleDateString('vi-VN', { weekday: 'short' }), count };
  });
  const achievements = [
    { title: 'Bước đầu', description: 'Hoàn thành phiên luyện đầu tiên', value: sessions.length, target: 1, icon: 'spark' },
    { title: 'Người ôn từ', description: 'Ôn ít nhất 20 từ', value: reviewed.length, target: 20, icon: 'book' },
    { title: 'Chăm chỉ', description: 'Hoàn thành 10 phiên luyện', value: sessions.length, target: 10, icon: 'target' },
    { title: 'Kiên trì', description: 'Hoàn thành 30 phiên luyện', value: sessions.length, target: 30, icon: 'flame' },
    { title: 'Ba ngày liền', description: 'Học 3 ngày liên tiếp', value: bestStreak, target: 3, icon: 'flame' },
    { title: 'Một tuần đều đặn', description: 'Học 7 ngày liên tiếp', value: bestStreak, target: 7, icon: 'spark' },
  ];
  const earnedCount = achievements.filter(item => item.value >= item.target).length;
  if (mode === 'badges') { return <Panel><Text style={styles.heading}>Bộ sưu tập huy hiệu</Text>
    <Text style={styles.caption}>Đã mở khóa {earnedCount} / {achievements.length} huy hiệu</Text>
    <View style={styles.track}><View style={[styles.fill, { width: (earnedCount / achievements.length * 100) + '%' }]} /></View>
    <View style={styles.badgeGrid}>{achievements.map((item, index) => <View key={item.title}
      style={[styles.badgeCard, item.value >= item.target && styles.badgeEarned]}>
      <View style={[styles.badgeIcon, { backgroundColor: ['#DCEEFF', '#F0E9FF', '#FFF0DC', '#E1F6E9'][index % 4] }]}>
        <Icon name={item.icon} size={26} color={item.value >= item.target ? '#187847' : '#6841B8'} />
      </View>
      <Text style={styles.badgeTitle}>{item.title}</Text>
      <Text style={styles.caption}>{item.description}</Text>
      <View style={styles.track}><View style={[styles.fill, { width: Math.min(100, item.value / item.target * 100) + '%', backgroundColor: '#22A650' }]} /></View>
      <Text style={[styles.badgeStatus, item.value >= item.target && styles.badgeStatusEarned]}>{item.value >= item.target ? '✓ Đã đạt' : Math.min(item.value, item.target) + ' / ' + item.target}</Text>
    </View>)}</View>
  </Panel>; }
  return <Panel>
    <Text style={styles.heading}>Kế hoạch học tập</Text>
    <Text style={styles.body}>Mục tiêu mỗi ngày: {goal} phút</Text>
    <View style={styles.tokens}>
      <Button secondary disabled={goal <= 5} onPress={() => onGoalChange?.(Math.max(5, goal - 5))}>− 5 phút</Button>
      <Button secondary disabled={goal >= 120} onPress={() => onGoalChange?.(Math.min(120, goal + 5))}>+ 5 phút</Button>
    </View>
    <View style={[styles.matchMessage, styles.matchRight]}>
      <Text style={styles.matchRightText}>Hôm nay · {todayMinutes} / {goal} phút</Text>
      <View style={styles.track}><View style={[styles.fill, { width: Math.min(100, todaySeconds / (goal * 60) * 100) + '%', backgroundColor: '#22A650' }]} /></View>
      <Text style={styles.caption}>{todaySessions.length} phiên hoàn thành · {streak} ngày liên tiếp</Text>
      <Text style={styles.caption}>Thời gian tính từ lúc mở bài đến khi hoàn thành phiên mới.</Text>
    </View>
    <Text style={styles.caption}>7 ngày gần nhất · số phiên đã hoàn thành</Text>
    <View style={styles.week}>{week.map(day => <View key={day.key} style={styles.day}>
      <View style={[styles.dayCount, day.count > 0 && styles.selected]}><Text style={styles.choiceText}>{day.count}</Text></View>
      <Text style={styles.dayLabel}>{day.label}</Text>
    </View>)}</View>
    <View style={styles.entry}><Text style={styles.badgeTitle}>Việc học hôm nay</Text>
      <Text style={styles.body}>{due ? '○' : '✓'} Ôn từ đến hạn · {due} từ</Text>
      {due > 0 ? <Button onPress={() => onOpen('review')}>Ôn theo lịch</Button> : null}
      <Text style={styles.body}>{todaySessions.length ? '✓' : '○'} Hoàn thành một phiên luyện</Text>
      {!todaySessions.length ? <Button secondary onPress={() => onOpen('sentence')}>Luyện xếp câu</Button> : null}
      <Text style={styles.body}>{todaySessions.some(session => session.label === 'Kiểm tra' || session.label === 'Trắc nghiệm') ? '✓' : '○'} Làm bài kiểm tra</Text>
    </View>
    <Button secondary onPress={() => onOpen('exam')}>Làm bài kiểm tra</Button>
    <Button secondary onPress={() => onOpen('badges')}>Xem thành tích</Button>
  </Panel>;
}

export function NotebookForm({ onAdd, onClose }) {
  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [error, setError] = useState('');
  function submit() {
    if (!word.trim() || !meaning.trim()) { setError('Nhập từ tiếng Anh và nghĩa tiếng Việt.'); return; }
    const result = onAdd({ word: word.trim(), meaning_vi: meaning.trim(), example_en: example.trim(), topic: 'Sổ cá nhân' });
    if (result === false) { setError('Từ này đã có trong sổ cá nhân.'); return; }
    onClose();
  }
  return <Panel>
    <Text style={styles.heading}>Thêm vào sổ cá nhân</Text>
    <TextInput style={styles.input} value={word} onChangeText={setWord} placeholder="Từ tiếng Anh" />
    <TextInput style={styles.input} value={meaning} onChangeText={setMeaning} placeholder="Nghĩa tiếng Việt" />
    <TextInput style={styles.input} value={example} onChangeText={setExample} placeholder="Câu ví dụ (không bắt buộc)" />
    {error ? <Text style={styles.caption}>{error}</Text> : null}
    <View style={styles.tokens}><Button onPress={submit}>Lưu từ</Button><Button secondary onPress={onClose}>Hủy</Button></View>
  </Panel>;
}

const styles = StyleSheet.create({
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  badgeCard: { width: '48%', borderWidth: 1, borderColor: palette.line, borderRadius: 15, backgroundColor: palette.surface, padding: 14, gap: 6 },
  badgeEarned: { backgroundColor: palette.greenSoft, borderColor: '#B9E6CA' },
  badgeIcon: { width: 43, height: 43, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  badgeTitle: { color: palette.ink, fontSize: 14, fontWeight: '800' },
  badgeStatus: { color: palette.muted, fontSize: 10, fontWeight: '700' },
  badgeStatusEarned: { color: palette.green },
  flashcard: { height: 230, borderRadius: 19, backgroundColor: palette.brandSoft, shadowColor: '#17324D', shadowOpacity: 0.08, shadowRadius: 15, shadowOffset: { width: 0, height: 6 } },
  cardFace: { ...StyleSheet.absoluteFillObject, borderRadius: 22, padding: 20, alignItems: 'center', justifyContent: 'center', gap: 8, backfaceVisibility: 'hidden', borderWidth: 1 },
  cardFront: { backgroundColor: palette.brandSoft, borderColor: '#D1E6EF' },
  cardBack: { backgroundColor: palette.tealSoft, borderColor: '#C7E8DA' },
  backSide: { color: '#187847', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  flipHint: { color: '#52687D', fontSize: 13, marginTop: 8 },
  cardSide: { color: palette.brandStrong, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  flashWord: { color: palette.ink, fontSize: 28, fontWeight: '800', textAlign: 'center' },
  panel: { width: '100%', maxWidth: 850, alignSelf: 'center', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 18, padding: 20, gap: 13 },
  heading: { fontFamily: editorialFont, color: palette.ink, fontSize: 22, fontWeight: '800' },
  score: { color: palette.brand, fontSize: 28, fontWeight: '800' },
  body: { color: palette.text, fontSize: 14, lineHeight: 21 },
  prompt: { color: palette.ink, fontSize: 19, lineHeight: 27 },
  caption: { color: palette.muted, fontSize: 11, lineHeight: 17 },
  button: { backgroundColor: palette.brand, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 11, alignSelf: 'flex-start' },
  secondary: { backgroundColor: palette.brandSoft },
  buttonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 11 },
  secondaryText: { color: palette.brandStrong },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.75 },
  progressBlock: { gap: 7 },
  track: { height: 6, borderRadius: 4, backgroundColor: '#EAF0F4', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: palette.teal },
  matchHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  matchSound: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EAF4FF', padding: 8, borderRadius: 12 },
  matchSoundText: { color: '#42627F', fontWeight: '700', fontSize: 12 },
  matchTile: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, padding: 12, borderWidth: 1, borderColor: palette.line, borderRadius: 12, backgroundColor: '#FAFCFD' },
  matchLabel: { flex: 1 },
  matchSelected: { backgroundColor: '#E2F1FF', borderColor: '#159BE5' },
  matchRight: { backgroundColor: '#E9F8EF', borderColor: '#78C99A' },
  matchWrong: { backgroundColor: '#FFF0EF', borderColor: '#E88B83' },
  matchRightText: { color: '#187847', fontWeight: '800', fontSize: 15 },
  matchWrongText: { color: '#B42318', fontWeight: '800', fontSize: 15 },
  matchMessage: { padding: 10, borderRadius: 12, backgroundColor: '#F7FAFD' },
  matchStatus: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  matchStatusText: { color: '#42627F', fontSize: 13, fontWeight: '700' },
  matchBoard: { backgroundColor: palette.surfaceSoft, borderRadius: 15, padding: 12, borderWidth: 1, borderColor: palette.line },
  matchColumnLabel: { color: '#526B82', fontSize: 11, fontWeight: '800', letterSpacing: 0.8, paddingVertical: 4 },
  matchGrid: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, gap: 8 },
  choice: { borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, minHeight: 48, justifyContent: 'center', backgroundColor: palette.surface },
  choiceText: { color: palette.text, fontSize: 13, fontWeight: '600' },
  selected: { backgroundColor: palette.brandSoft, borderColor: palette.brand },
  matched: { backgroundColor: '#E1F6E9', borderColor: '#22A650', opacity: 0.8 },
  incorrect: { backgroundColor: '#FEE9EA', borderColor: '#EF4444' },
  input: { borderWidth: 1, borderColor: palette.line, borderRadius: 10, padding: 13, fontSize: 14, color: palette.ink, backgroundColor: '#FAFCFD' },
  tokens: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  token: { borderWidth: 1, borderColor: '#E4EBF3', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 9 },
  answerArea: { minHeight: 58, borderWidth: 1, borderColor: palette.line, borderRadius: 10, padding: 9, flexDirection: 'row', flexWrap: 'wrap', gap: 7, alignItems: 'center', backgroundColor: '#FAFCFD' },
  entry: { borderTopWidth: 1, borderColor: '#E4EBF3', paddingTop: 10, gap: 4 },
  week: { flexDirection: 'row', gap: 5 },
  day: { flex: 1, alignItems: 'center', gap: 4 },
  dayCount: { width: '100%', minHeight: 36, borderRadius: 7, borderWidth: 1, borderColor: '#E4EBF3', alignItems: 'center', justifyContent: 'center' },
  dayLabel: { color: palette.muted, fontSize: 10 },
});

export function StudyMode(props) {
  const { mode } = props;
  if (mode === 'writing') { return <WritingExercise {...props} />; }
  if (mode === 'cards') { return <FlashcardExercise {...props} />; }
  if (mode === 'speaking') { return <ConversationExercise {...props} />; }
  if (mode === 'shadowing') { return <SpeakingExercise {...props} mode="shadowing" />; }
  if (mode === 'listening') { return <ListeningExercise {...props} />; }
  if (mode === 'dictation') { return <DictationExercise {...props} />; }
  if (mode === 'matching') { return <MatchingExercise {...props} />; }
  if (mode === 'fill' || mode === 'sentence') { return <SentenceExercise {...props} />; }
  if (mode === 'review') { return <ReviewExercise {...props} />; }
  if (mode === 'exam') { return <ExamExercise {...props} />; }
  return <StudyOverview {...props} />;
}

export const studyModes = ['writing', 'cards', 'speaking', 'shadowing', 'listening', 'dictation', 'matching', 'fill', 'sentence', 'exam', 'review', 'plan', 'badges'];

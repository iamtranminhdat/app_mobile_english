import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput as NativeTextInput, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/app-text';
import { palette } from '@/constants/design-system';

const stars = [
  { left: '8%', top: '18%' }, { left: '22%', top: '42%' }, { left: '35%', top: '12%' },
  { left: '48%', top: '31%' }, { left: '63%', top: '17%' }, { left: '77%', top: '45%' },
  { left: '91%', top: '22%' }, { left: '15%', top: '68%' }, { left: '58%', top: '71%' },
  { left: '84%', top: '76%' }, { left: '39%', top: '84%' },
];

export function TypingGame({ words, onReview, onComplete }) {
  const { width } = useWindowDimensions();
  const compact = width < 760;
  const sequence = useRef(words.filter(item => item?.word && item.meaning_vi).slice(0, 20)).current;
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [answer, setAnswer] = useState('');
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);
  const [boardHeight, setBoardHeight] = useState(500);
  const progressRef = useRef(0);
  const scoreRef = useRef(0);
  const missesRef = useRef(0);
  const indexRef = useRef(0);
  indexRef.current = index;
  scoreRef.current = score;
  missesRef.current = misses;
  const target = sequence[index];

  function endGame(finalScore = scoreRef.current) {
    setRunning(false);
    setFinished(true);
    onComplete('Luyện Gõ', `${finalScore} điểm`);
  }

  function advance() {
    progressRef.current = 0;
    setProgress(0);
    setAnswer('');
    if (indexRef.current + 1 >= sequence.length) { endGame(scoreRef.current); return; }
    setIndex(value => value + 1);
  }

  useEffect(() => {
    if (!running || finished || !target) { return undefined; }
    const timer = setInterval(() => {
      const next = progressRef.current + 1.6;
      if (next >= 100) {
        progressRef.current = 0;
        setProgress(0);
        missesRef.current += 1;
        setMisses(missesRef.current);
        if (missesRef.current >= 3) { endGame(); }
        else { advance(); }
      } else {
        progressRef.current = next;
        setProgress(next);
      }
    }, 140);
    return () => clearInterval(timer);
  }, [running, finished, target]);

  function checkWord() {
    if (!target || !answer.trim()) { return; }
    if (answer.trim().toLocaleLowerCase() === target.word.trim().toLocaleLowerCase()) {
      const nextScore = scoreRef.current + 10;
      scoreRef.current = nextScore;
      setScore(nextScore);
      onReview(target.id);
      advance();
    } else {
      setAnswer('');
    }
  }

  if (!sequence.length) { return <View style={styles.empty}><Text style={styles.emptyTitle}>Chưa có từ để chơi</Text><Text style={styles.emptyText}>Hãy chọn một chủ đề có từ vựng rồi quay lại Luyện Gõ.</Text></View>; }

  if (finished) { return <View style={styles.result}><Text style={styles.resultIcon}>🏆</Text><Text style={styles.resultTitle}>Kết thúc lượt chơi</Text><Text style={styles.resultScore}>{score} điểm</Text><Text style={styles.resultDetail}>Bạn đã gõ đúng {score / 10} từ.</Text><Pressable accessibilityRole="button" onPress={() => { setIndex(0); indexRef.current = 0; setProgress(0); progressRef.current = 0; setScore(0); scoreRef.current = 0; setMisses(0); missesRef.current = 0; setAnswer(''); setFinished(false); setRunning(true); }} style={styles.primaryButton}><Text style={styles.primaryText}>CHƠI LẠI</Text></Pressable></View>; }

  const wordTop = Math.max(54, Math.min(boardHeight - 118, 52 + (boardHeight - 170) * progress / 100));
  return <View style={styles.gameShell}>
    <View style={styles.board} onLayout={event => setBoardHeight(event.nativeEvent.layout.height)}>
      {stars.map((star, starIndex) => <View key={starIndex} style={[styles.star, star]} />)}
      <View style={styles.scoreBadge}><Text style={styles.scoreIcon}>🏆</Text><Text style={styles.scoreText}>{score}</Text></View>
      <View style={styles.milestone}><Text style={styles.milestoneFlag}>⚑</Text><Text style={styles.milestoneText}>Mốc {Math.min(index + 1, sequence.length)}/{sequence.length}</Text><Text style={styles.milestoneMuted}>· Luyện gõ</Text></View>
      <View style={styles.lives}><Text style={styles.livesText}>{'♥ '.repeat(Math.max(0, 3 - misses)).trim() || '♡'}</Text></View>
      <View style={[styles.fallingWord, { top: wordTop }]}><Text style={styles.fallingWordText}>{target.word}</Text></View>
      <View style={styles.planet}><Text style={styles.planetText}>🪐</Text></View>
      <View style={[styles.ship, compact && styles.shipCompact]}><Text style={styles.shipText}>🚀</Text></View>
      <View style={[styles.inputRow, compact && styles.inputRowCompact]}>
        {!compact ? <View style={styles.inputCopy}><Text style={styles.inputLabel}>GÕ TỪ ĐANG RƠI</Text><Text style={styles.inputHint}>Gõ chính xác để bắn hạ từ và ghi 10 điểm.</Text></View> : null}
        <NativeTextInput accessibilityLabel="Gõ từ đang rơi" value={answer} onChangeText={setAnswer} onSubmitEditing={checkWord} autoCapitalize="none" autoCorrect={false} returnKeyType="send" editable={running} placeholder="Nhập từ tiếng Anh..." placeholderTextColor="#8294AB" style={[styles.input, compact && styles.inputCompact]} />
        <Pressable accessibilityRole="button" disabled={!running || !answer.trim()} onPress={checkWord} style={[styles.primaryButton, (!running || !answer.trim()) && styles.buttonDisabled]}><Text style={styles.primaryText}>BẮN</Text></Pressable>
      </View>
      <View style={styles.groundLine} />
      <View style={styles.topicPill}><Text style={styles.topicPillText}>{target.topic || 'Từ vựng'}</Text></View>
      <View style={styles.gameControls}>
        <Pressable accessibilityRole="button" accessibilityLabel={running ? 'Tạm dừng' : 'Tiếp tục'} onPress={() => setRunning(value => !value)} style={styles.control}><Text style={styles.controlText}>{running ? 'Ⅱ' : '▶'}</Text></Pressable>
        <View style={styles.control}><Text style={styles.controlText}>⌨</Text></View>
        <View style={styles.control}><Text style={styles.controlText}>♫</Text></View>
      </View>
      {!running && !finished ? <Pressable accessibilityRole="button" onPress={() => setRunning(true)} style={styles.pauseOverlay}><Text style={styles.pauseTitle}>Tạm dừng</Text><Text style={styles.pauseHint}>Chạm để tiếp tục</Text></Pressable> : null}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  gameShell: { width: '100%', gap: 12 },
  board: { height: 510, minHeight: 380, overflow: 'hidden', position: 'relative', borderRadius: 20, borderWidth: 1, borderColor: '#3B3E79', backgroundColor: '#17163B' },
  star: { position: 'absolute', width: 3, height: 3, borderRadius: 3, backgroundColor: '#E7E7FF88' },
  scoreBadge: { position: 'absolute', zIndex: 2, top: 14, left: 14, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#403662', borderRadius: 18, backgroundColor: '#11112BCC' },
  scoreIcon: { fontSize: 14 },
  scoreText: { color: '#F6F2FF', fontSize: 15, fontWeight: '900' },
  milestone: { position: 'absolute', zIndex: 2, top: 14, left: '38%', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: '#403662', borderRadius: 18, backgroundColor: '#11112BCC' },
  milestoneFlag: { color: '#5EE0B3', fontSize: 14 },
  milestoneText: { color: '#F6F2FF', fontSize: 12, fontWeight: '900' },
  milestoneMuted: { color: '#A9A7C2', fontSize: 11 },
  lives: { position: 'absolute', zIndex: 2, top: 14, right: 14, paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: '#403662', borderRadius: 18, backgroundColor: '#11112BCC' },
  livesText: { color: '#FF6686', fontSize: 18, fontWeight: '900' },
  fallingWord: { position: 'absolute', zIndex: 1, left: '8%', paddingHorizontal: 16, paddingVertical: 8, borderWidth: 2, borderColor: '#F05CA7', borderRadius: 24, backgroundColor: '#68244F' },
  fallingWordText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  planet: { position: 'absolute', top: '19%', right: '12%' },
  planetText: { fontSize: 64 },
  ship: { position: 'absolute', bottom: 30, left: 26 },
  shipText: { fontSize: 52 },
  groundLine: { position: 'absolute', right: 0, bottom: 29, left: 0, height: 3, backgroundColor: '#FF487D', shadowColor: '#FF487D', shadowOpacity: 0.9, shadowRadius: 10 },
  topicPill: { position: 'absolute', bottom: 11, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 15, backgroundColor: '#11112BCC' },
  topicPillText: { color: '#E8E5F5', fontSize: 10, fontWeight: '700' },
  gameControls: { position: 'absolute', zIndex: 3, right: 12, top: 72, gap: 8 },
  control: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#464566', borderRadius: 22, backgroundColor: '#101126DD' },
  controlText: { color: '#F2F4FF', fontSize: 17, fontWeight: '800' },
  pauseOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 4, alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#11112BCC' },
  pauseTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '900' },
  pauseHint: { color: '#9BD7FF', fontSize: 14 },
  inputRow: { position: 'absolute', zIndex: 5, right: 64, bottom: 43, left: 14, minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 9, borderWidth: 1, borderColor: '#3C4B70', borderRadius: 14, backgroundColor: '#12182BEF' },
  inputRowCompact: { right: 10, bottom: 43, left: 10, minHeight: 56, gap: 7, padding: 7 },
  inputCopy: { flex: 1, minWidth: 150, gap: 4 },
  inputLabel: { color: '#88CFFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.6 },
  inputHint: { color: palette.muted, fontSize: 10 },
  input: { flex: 1, minWidth: 150, height: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: '#3D4A68', borderRadius: 11, color: palette.ink, backgroundColor: '#111827', fontSize: 15 },
  inputCompact: { minWidth: 0, height: 42, fontSize: 13 },
  primaryButton: { minWidth: 72, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 11, backgroundColor: '#258FCC' },
  primaryText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  buttonDisabled: { opacity: 0.45 },
  empty: { padding: 24, borderRadius: 16, backgroundColor: palette.surface, gap: 8 },
  emptyTitle: { color: palette.ink, fontSize: 20, fontWeight: '900' },
  emptyText: { color: palette.muted, fontSize: 13 },
  result: { alignItems: 'center', gap: 10, padding: 28, borderWidth: 1, borderColor: '#343B64', borderRadius: 20, backgroundColor: palette.surface },
  resultIcon: { fontSize: 54 },
  resultTitle: { color: palette.ink, fontSize: 24, fontWeight: '900' },
  resultScore: { color: '#75CFFF', fontSize: 34, fontWeight: '900' },
  resultDetail: { color: palette.muted, fontSize: 13 },
});

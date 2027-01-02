import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Text } from '@/components/app-text';
import { SpeechButton } from '@/components/speech-button';
import { palette } from '@/constants/design-system';

function tokens(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(' ').filter(Boolean);
}

function matchingScore(actual, expected) {
  const spoken = tokens(actual);
  const target = tokens(expected);
  if (!target.length) { return 0; }
  const remaining = [...spoken];
  let matched = 0;
  for (const word of target) {
    const index = remaining.indexOf(word);
    if (index >= 0) { matched++; remaining.splice(index, 1); }
  }
  return Math.round(200 * matched / (target.length + spoken.length));
}

export function SpeakingExercise({ words, onReview, onComplete, onRestart, mode = 'speaking' }) {
  const [prompts] = useState(() => words.filter(word => word.word).slice(0, 10).map(word => ({
    id: word.id, english: word.example_en || word.word, vietnamese: word.example_vi || word.meaning_vi,
  })));
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(null);
  const recognition = useRef(null);
  const listeners = useRef([]);
  const mounted = useRef(true);
  const prompt = prompts[index];

  function removeListeners() {
    listeners.current.forEach(listener => listener.remove());
    listeners.current = [];
  }

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      removeListeners();
      try { recognition.current?.abort(); } catch {}
    };
  }, []);

  async function start() {
    if (active || starting || !prompt) { return; }
    setStarting(true);
    setError('');
    setTranscript('');
    setScore(null);
    try {
      const { ExpoSpeechRecognitionModule: module } = require('expo-speech-recognition');
      const permission = await module.requestPermissionsAsync();
      if (!mounted.current) { return; }
      if (!permission.granted) {
        setError('Bạn chưa cấp quyền micro hoặc nhận dạng giọng nói. Hãy bật quyền trong cài đặt.');
        return;
      }
      if (!module.isRecognitionAvailable()) {
        setError('Thiết bị chưa có dịch vụ nhận dạng giọng nói.');
        return;
      }
      await Speech.stop();
      if (!mounted.current) { return; }
      removeListeners();
      recognition.current = module;
      listeners.current = [
        module.addListener('start', () => { setActive(true); setStarting(false); }),
        module.addListener('end', () => { setActive(false); setStarting(false); }),
        module.addListener('result', event => {
          const said = event.results[0]?.transcript || '';
          setTranscript(said);
          if (said) { setScore(matchingScore(said, prompt.english)); }
        }),
        module.addListener('error', event => {
          setActive(false);
          setStarting(false);
          setError(event.error === 'not-allowed' ? 'Hãy cấp quyền micro để luyện nói.' : 'Chưa nhận được giọng nói. Hãy thử lại.');
        }),
      ];
      module.start({ lang: 'en-US', interimResults: true, continuous: false, maxAlternatives: 1 });
    } catch {
      setError('Không mở được micro. Trên điện thoại, hãy dùng development build có expo-speech-recognition.');
      setActive(false);
      setStarting(false);
    } finally {
      if (mounted.current) { setStarting(false); }
    }
  }

  function stop() {
    try { recognition.current?.stop(); } catch { setActive(false); }
  }

  function next() {
    if (active) { stop(); }
    removeListeners();
    if (transcript) { onReview(prompt.id); }
    if (index + 1 >= prompts.length) {
      setFinished(true);
      onComplete('Shadowing', prompts.length + ' câu');
      return;
    }
    setIndex(value => value + 1);
    setTranscript('');
    setScore(null);
    setError('');
  }

  if (!prompt) { return <Text>Chưa có câu để luyện nói.</Text>; }
  if (finished) { return <View style={styles.panel}><Text style={styles.title}>Hoàn thành luyện nói</Text>
    <Pressable accessibilityRole="button" onPress={onRestart} style={styles.button}><Text style={styles.white}>Luyện lại</Text></Pressable></View>; }

  return <View style={styles.panel}>
    <Text accessibilityRole="header" style={styles.title}>{mode === 'shadowing' ? 'Nghe và nhại lại' : 'Luyện nói tự tin'}</Text>
    <Text style={styles.muted}>{mode === 'shadowing' ? 'Nghe câu mẫu, sau đó nhại lại để luyện nhịp điệu và phát âm.' : 'Đọc câu mẫu để nhận phản hồi từ những từ máy nhận ra.'}</Text>
    <View style={styles.hero}>
      <Text style={styles.kicker}>{mode === 'shadowing' ? 'CÂU MẪU' : 'LUYỆN PHÁT ÂM'}</Text>
      <Text style={styles.prompt}>{prompt.english}</Text>
      {prompt.vietnamese ? <Text style={styles.translation}>{prompt.vietnamese}</Text> : null}
      <SpeechButton text={prompt.english} rate={0.78} label="Nghe giọng mẫu" />
    </View>
    <Text style={styles.muted}>Câu {index + 1} / {prompts.length}</Text>
    <Pressable accessibilityRole="button" onPress={active ? stop : start} disabled={starting} style={[styles.button, active && styles.stop]}>
      <Text style={styles.white}>{active ? 'Dừng micro' : starting ? 'Đang mở micro…' : 'Chạm để bắt đầu nói'}</Text>
    </Pressable>
    <Text style={styles.muted}>Đọc rõ câu tiếng Anh ở nơi yên tĩnh.</Text>
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    {transcript ? <View style={styles.feedback}>
      <Text style={styles.title}>Bạn đã nói</Text><Text style={styles.body}>{transcript}</Text>
      <Text style={styles.score}>{score}% độ khớp từ</Text>
      <Text style={styles.muted}>{score >= 75 ? 'Rất tốt! Hãy giữ nhịp đọc tự nhiên.' : 'Thử đọc chậm hơn và chú ý từng từ.'}</Text>
    </View> : null}
    <Pressable accessibilityRole="button" disabled={active || starting} onPress={next} style={styles.next}>
      <Text style={styles.nextText}>{index + 1 === prompts.length ? 'Hoàn thành' : 'Câu tiếp →'}</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  panel: { gap: 13 },
  title: { fontSize: 23, color: palette.ink, fontWeight: '900' },
  muted: { color: palette.muted, fontSize: 14, lineHeight: 21 },
  hero: { padding: 18, backgroundColor: '#087CC4', borderRadius: 20, gap: 10 },
  kicker: { color: '#DCEEFF', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  prompt: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  translation: { color: '#E3F5FF', fontSize: 16 },
  button: { backgroundColor: '#1AA2F0', borderRadius: 30, padding: 17, alignItems: 'center' },
  stop: { backgroundColor: '#EF4444' },
  white: { color: '#FFFFFF', fontWeight: '800', fontSize: 17 },
  error: { color: '#B42318', backgroundColor: '#FEE9EA', borderRadius: 12, padding: 12 },
  feedback: { backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 16, padding: 15, gap: 8 },
  body: { color: palette.ink, fontSize: 17 },
  score: { color: '#22A650', fontSize: 20, fontWeight: '800' },
  next: { padding: 12, alignSelf: 'flex-end' },
  nextText: { color: '#0E86CF', fontWeight: '800' },
});

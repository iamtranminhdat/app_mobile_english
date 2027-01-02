import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/app-text';
import { palette } from '@/constants/design-system';

const prompts = [
  { question: 'Can you introduce yourself?', hint: 'Hãy giới thiệu tên, công việc hoặc việc học của bạn.' },
  { question: 'What do you usually do on weekends?', hint: 'Kể về những việc bạn thường làm cuối tuần.' },
  { question: 'What kind of food do you like?', hint: 'Nói về món ăn bạn thích và lý do.' },
  { question: 'How do you get to work or school?', hint: 'Mô tả cách bạn đi làm hoặc đi học.' },
  { question: 'Tell me about a place you enjoy visiting.', hint: 'Mô tả một nơi bạn thích ghé thăm.' },
  { question: 'What are your plans for this week?', hint: 'Chia sẻ kế hoạch của bạn trong tuần này.' },
];

export function ConversationExercise({ onComplete, onRestart }) {
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const recognition = useRef(null);
  const listeners = useRef([]);
  const mounted = useRef(true);
  const prompt = prompts[index];

  function removeListeners() {
    listeners.current.forEach(listener => listener.remove());
    listeners.current = [];
  }
  useEffect(() => () => {
    mounted.current = false;
    removeListeners();
    try { recognition.current?.abort(); } catch {}
  }, []);

  async function start() {
    if (active || starting) { return; }
    setStarting(true); setError(''); setTranscript('');
    try {
      const { ExpoSpeechRecognitionModule: module } = require('expo-speech-recognition');
      const permission = await module.requestPermissionsAsync();
      if (!mounted.current) { return; }
      if (!permission.granted) { setError('Hãy cấp quyền micro để luyện nói.'); return; }
      if (!module.isRecognitionAvailable()) { setError('Thiết bị chưa có dịch vụ nhận dạng giọng nói.'); return; }
      removeListeners();
      recognition.current = module;
      listeners.current = [
        module.addListener('start', () => { setActive(true); setStarting(false); }),
        module.addListener('end', () => { setActive(false); setStarting(false); }),
        module.addListener('result', event => setTranscript(event.results[0]?.transcript || '')),
        module.addListener('error', () => { setActive(false); setStarting(false); setError('Chưa nhận được giọng nói. Hãy thử lại.'); }),
      ];
      module.start({ lang: 'en-US', interimResults: true, continuous: false, maxAlternatives: 1 });
    } catch {
      setError('Không mở được micro. Hãy kiểm tra quyền micro và dịch vụ nhận dạng giọng nói.');
      setActive(false); setStarting(false);
    } finally { if (mounted.current) { setStarting(false); } }
  }

  function next() {
    if (active) { try { recognition.current?.stop(); } catch {} }
    removeListeners();
    if (index + 1 >= prompts.length) { setFinished(true); onComplete('Luyện nói', prompts.length + ' câu hỏi'); return; }
    setIndex(value => value + 1); setTranscript(''); setError('');
  }
  if (finished) { return <View style={styles.panel}><Text style={styles.title}>Hoàn thành luyện nói</Text><Text style={styles.body}>Bạn đã thực hành {prompts.length} câu hỏi giao tiếp.</Text><Pressable onPress={onRestart} style={styles.primary}><Text style={styles.primaryText}>Luyện lại</Text></Pressable></View>; }
  return <View style={styles.panel}>
    <Text style={styles.caption}>CÂU {index + 1} / {prompts.length} · GIAO TIẾP</Text>
    <Text style={styles.title}>Trả lời bằng tiếng Anh</Text>
    <View style={styles.promptBox}><Text style={styles.question}>{prompt.question}</Text><Text style={styles.hint}>{prompt.hint}</Text></View>
    <Text style={styles.body}>Hãy tự diễn đạt câu trả lời. Không cần lặp lại câu hỏi.</Text>
    <Pressable accessibilityRole="button" onPress={active ? () => recognition.current?.stop() : start} disabled={starting} style={[styles.primary, active && styles.stop]}>
      <Text style={styles.primaryText}>{active ? 'Dừng ghi nhận' : starting ? 'Đang mở micro…' : 'Bắt đầu trả lời'}</Text>
    </Pressable>
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    {transcript ? <View style={styles.answer}><Text style={styles.caption}>NỘI DUNG NHẬN ĐƯỢC</Text><Text style={styles.body}>{transcript}</Text></View> : null}
    <Pressable accessibilityRole="button" disabled={active || starting} onPress={next} style={styles.next}><Text style={styles.nextText}>{index + 1 === prompts.length ? 'Hoàn thành' : 'Câu tiếp →'}</Text></Pressable>
  </View>;
}

const styles = StyleSheet.create({
  panel: { gap: 13, padding: 18, borderWidth: 1, borderColor: palette.line, borderRadius: 16, backgroundColor: palette.surface },
  title: { color: palette.ink, fontSize: 24, fontWeight: '800' },
  question: { color: palette.ink, fontSize: 23, fontWeight: '800' },
  body: { color: palette.ink, fontSize: 16, lineHeight: 24 },
  caption: { color: palette.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  hint: { color: palette.muted, fontSize: 15, lineHeight: 22 },
  promptBox: { gap: 9, padding: 17, borderRadius: 14, backgroundColor: '#EAF5FC' },
  primary: { backgroundColor: '#0E86CF', borderRadius: 12, padding: 14, alignSelf: 'flex-start' },
  primaryText: { color: '#FFFFFF', fontWeight: '800' },
  stop: { backgroundColor: '#C74242' },
  error: { color: '#B42318', backgroundColor: '#FEE9EA', borderRadius: 10, padding: 12 },
  answer: { gap: 7, borderRadius: 12, borderWidth: 1, borderColor: palette.line, padding: 13 },
  next: { padding: 12, alignSelf: 'flex-end' },
  nextText: { color: '#0E86CF', fontWeight: '800' },
});

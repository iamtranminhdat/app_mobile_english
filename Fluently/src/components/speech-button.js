import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Speech from 'expo-speech';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';

let playbackId = 0;

export function SpeechButton({ text, rate = 0.85, label = 'Nghe phát âm', showLabel = false, onStart }) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const ownedPlayback = useRef(null);

  useEffect(() => () => {
    if (ownedPlayback.current !== null && ownedPlayback.current === playbackId) {
      playbackId += 1;
      Speech.stop().catch(() => {});
    }
  }, []);

  async function play() {
    if (!text?.trim()) { return; }
    const id = ++playbackId;
    ownedPlayback.current = id;
    setError('');
    setPlaying(true);
    function finish() {
      if (ownedPlayback.current === id) {
        ownedPlayback.current = null;
        setPlaying(false);
      }
    }
    try {
      await Speech.stop();
      if (id !== playbackId) { finish(); return; }
      Speech.speak(text.trim(), {
        language: 'en-US',
        rate,
        onStart: () => { if (id === playbackId) { onStart?.(); } },
        onDone: finish,
        onStopped: finish,
        onError: () => {
          if (ownedPlayback.current === id) {
            finish();
            setError('Không phát được âm thanh. Hãy kiểm tra giọng đọc của thiết bị.');
          }
        },
      });
    } catch {
      finish();
      setError('Không phát được âm thanh trên thiết bị này.');
    }
  }

  async function stop() {
    if (ownedPlayback.current === playbackId) {
      playbackId += 1;
      try { await Speech.stop(); } catch {}
    }
    ownedPlayback.current = null;
    setPlaying(false);
  }

  return <View style={styles.container}>
    <Pressable accessibilityRole="button" accessibilityLabel={playing ? 'Dừng phát âm' : label}
      accessibilityHint={playing ? undefined : 'Phát giọng đọc tiếng Anh'}
      onPress={playing ? stop : play} disabled={!text?.trim()}
      style={({ pressed }) => [styles.button, showLabel && styles.labeled, playing && styles.active, pressed && styles.pressed]}>
      {playing ? <View style={styles.stop} /> : <Icon name="volume" size={22} color="#087CC4" />}
      {showLabel ? <Text style={styles.label}>{playing ? 'Dừng' : label}</Text> : null}
    </Pressable>
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
  </View>;
}

const styles = StyleSheet.create({
  container: { alignSelf: 'flex-start', gap: 5 },
  button: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#E3F2FF', borderWidth: 1, borderColor: '#C9E5FA', alignItems: 'center', justifyContent: 'center' },
  labeled: { width: 'auto', flexDirection: 'row', gap: 8, paddingHorizontal: 13 },
  active: { backgroundColor: '#CDEAFF', borderColor: '#78C5F3' },
  stop: { width: 13, height: 13, borderRadius: 3, backgroundColor: '#087CC4' },
  label: { color: '#087CC4', fontSize: 14, fontWeight: '700' },
  error: { color: '#B42318', fontSize: 13 },
  pressed: { opacity: 0.7 },
});

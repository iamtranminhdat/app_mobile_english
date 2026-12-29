import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/app-text';
import { PageIntro } from '@/components/page-intro';
import { editorialFont } from '@/components/visual-ui';
export function ProfilePanel({ name, level, goal, reviewedCount, savedCount, sessions, onSave, onWords, onClearHistory }) {
    const [editing, setEditing] = useState(false);
    const [draftName, setDraftName] = useState(name);
    const [draftLevel, setDraftLevel] = useState(level);
    const [draftGoal, setDraftGoal] = useState(goal);
    const [confirmClear, setConfirmClear] = useState(false);
    const today = new Date().toDateString();
    const todayCount = sessions.filter(session => new Date(session.completedAt).toDateString() === today).length;
    const activeDays = new Set(sessions.map(session => new Date(session.completedAt).toDateString()));
    const cursor = new Date();
    if (!activeDays.has(cursor.toDateString())) {
        cursor.setDate(cursor.getDate() - 1);
    }
    let streak = 0;
    while (activeDays.has(cursor.toDateString())) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return <View style={styles.stack}>
    <PageIntro icon="user" eyebrow="TÀI KHOẢN" title="Hồ sơ học tập" description="Quản lý mục tiêu và theo dõi lịch sử học." tint="#6841B8" background="#F0E9FF" />
    <View style={styles.profileHero}>
      <View style={styles.profileHeader}><View style={styles.profileAvatar}><Text style={styles.profileInitial}>{(name || 'H').charAt(0).toUpperCase()}</Text></View>
        <View style={styles.profileCopy}><Text style={styles.profileName}>{name || 'Học viên Fluently'}</Text>
          <Text style={styles.profileMeta}>Trình độ {level} · Mục tiêu {goal} phút/ngày</Text></View></View>
      <Pressable accessibilityRole="button" style={styles.button} onPress={() => {
            setDraftName(name);
            setDraftLevel(level);
            setDraftGoal(goal);
            setEditing(true);
        }}><Text style={styles.buttonText}>Chỉnh sửa hồ sơ</Text></Pressable>
    </View>
    {editing ? <View style={styles.card}>
      <Text style={styles.heading}>Cài đặt học tập</Text>
      <Text style={styles.muted}>Tên hiển thị</Text>
      <TextInput accessibilityLabel="Tên hiển thị" value={draftName} maxLength={40} onChangeText={setDraftName} placeholder="Tên của bạn" style={styles.input}/>
      <Text style={styles.muted}>Trình độ tiếng Anh</Text>
      <View style={styles.row}>{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(item => <Pressable key={item} onPress={() => setDraftLevel(item)} style={[styles.chip, draftLevel === item && styles.selected]}>
          <Text style={styles.buttonText}>{item}</Text>
        </Pressable>)}</View>
      <Text style={styles.muted}>Mục tiêu mỗi ngày · {draftGoal} phút</Text>
      <View style={styles.row}>
        <Pressable style={styles.chip} onPress={() => setDraftGoal(value => Math.max(5, value - 5))}><Text style={styles.buttonText}>− 5 phút</Text></Pressable>
        <Pressable style={styles.chip} onPress={() => setDraftGoal(value => Math.min(120, value + 5))}><Text style={styles.buttonText}>+ 5 phút</Text></Pressable>
      </View>
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={() => { onSave(draftName.trim(), draftLevel, draftGoal); setEditing(false); }}>
          <Text style={styles.buttonText}>Lưu thay đổi</Text>
        </Pressable>
        <Pressable style={styles.chip} onPress={() => setEditing(false)}><Text style={styles.buttonText}>Hủy</Text></Pressable>
      </View>
    </View> : null}
    <View style={styles.card}>
      <Text style={styles.heading}>Thống kê</Text>
      <Text style={styles.muted}>{reviewedCount} từ đã ôn · {todayCount} phiên hôm nay</Text>
      <Text style={styles.entryTitle}>Chuỗi học tập · {streak} ngày</Text>
      <Pressable accessibilityRole="button" style={styles.button} onPress={onWords}>
        <Text style={styles.buttonText}>Xem {savedCount} từ đã lưu →</Text>
      </Pressable>
    </View>
    <View style={styles.card}>
      <Text style={styles.heading}>Lịch sử luyện tập</Text>
      {sessions.length === 0 ? <Text style={styles.muted}>Hoàn thành một phiên luyện để xem lịch sử tại đây.</Text> : null}
      {sessions.map((session, index) => <View key={session.completedAt + '-' + index} style={styles.entry}>
        <Text style={styles.entryTitle}>{session.label}</Text>
        <Text style={styles.muted}>{new Date(session.completedAt).toLocaleString('vi-VN')}{session.score ? ' · ' + session.score : ''}</Text>
      </View>)}
      {sessions.length > 0 ? confirmClear ? <View style={styles.row}>
        <Pressable style={styles.chip} onPress={() => { onClearHistory(); setConfirmClear(false); }}><Text style={styles.buttonText}>Xác nhận xóa</Text></Pressable>
        <Pressable style={styles.chip} onPress={() => setConfirmClear(false)}><Text style={styles.buttonText}>Hủy</Text></Pressable>
      </View> : <Pressable style={styles.chip} onPress={() => setConfirmClear(true)}>
        <Text style={styles.buttonText}>Xóa lịch sử</Text>
      </Pressable> : null}
    </View>
    <Text style={styles.muted}>Hồ sơ và lịch sử được lưu trên thiết bị này.</Text>
  </View>;
}
const styles = StyleSheet.create({
    stack: { gap: 14 },
    profileHero: { backgroundColor: '#173D61', borderRadius: 22, padding: 20, gap: 16 },
    profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    profileAvatar: { width: 58, height: 58, borderRadius: 20, backgroundColor: '#DCEEFF', alignItems: 'center', justifyContent: 'center' },
    profileInitial: { color: '#087CC4', fontSize: 27, fontWeight: '800' },
    profileCopy: { flex: 1, gap: 3 },
    profileName: { color: '#FFFFFF', fontSize: 23, fontWeight: '800' },
    profileMeta: { color: '#D8EAFA', fontSize: 15 },
    title: { color: '#1B2434', fontFamily: editorialFont, fontSize: 32, fontWeight: '500' },
    card: { backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: 1, borderColor: '#DCE7F1', padding: 20, gap: 12, elevation: 1 },
    heading: { color: '#1B2434', fontFamily: editorialFont, fontSize: 24, fontWeight: '500' },
    muted: { color: '#6B7788', fontSize: 15, lineHeight: 22 },
    input: { borderWidth: 1, borderColor: '#E4EBF3', borderRadius: 12, padding: 12, color: '#1B2434', fontSize: 16 },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    button: { alignSelf: 'flex-start', padding: 12, borderRadius: 12, backgroundColor: '#DCEEFF' },
    chip: { padding: 10, borderRadius: 12, backgroundColor: '#F3F4F6' },
    selected: { backgroundColor: '#DCEEFF' },
    buttonText: { color: '#0E86CF', fontWeight: '700' },
    entry: { paddingVertical: 10, borderBottomWidth: 1, borderColor: '#E4EBF3' },
    entryTitle: { color: '#1B2434', fontSize: 16, fontWeight: '700' },
});

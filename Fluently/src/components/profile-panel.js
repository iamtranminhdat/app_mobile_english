import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text, TextInput } from '@/components/app-text';
import { Icon, editorialFont } from '@/components/visual-ui';
import { palette } from '@/constants/design-system';
export function ProfilePanel({ name, level, goal, reviewedCount, savedCount, sessions, onSave, onWords, onClearHistory, account, onLogout }) {
    const { width } = useWindowDimensions();
    const [editing, setEditing] = useState(false);
    const [draftName, setDraftName] = useState(name);
    const [draftLevel, setDraftLevel] = useState(level);
    const [draftGoal, setDraftGoal] = useState(goal);
    const [confirmClear, setConfirmClear] = useState(false);
    const [confirmLogout, setConfirmLogout] = useState(false);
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
      <View style={styles.pageHeading}>
        <View style={styles.pageHeadingIcon}><Icon name="user" size={22} color="#6841B8" /></View>
        <View style={styles.pageHeadingCopy}><Text style={styles.pageKicker}>KHÔNG GIAN CỦA BẠN</Text><Text accessibilityRole="header" style={styles.pageTitle}>Hồ sơ học tập</Text><Text style={styles.pageDescription}>Theo dõi hành trình và điều chỉnh mục tiêu học tiếng Anh.</Text></View>
      </View>

      <View style={styles.profileHero}>
        <View style={styles.heroGlow} /><View style={styles.profileHeader}>
          <View style={styles.profileAvatar}><Text style={styles.profileInitial}>{(name || account?.name || 'H').charAt(0).toUpperCase()}</Text></View>
          <View style={styles.profileCopy}><Text style={styles.profileEyebrow}>TÀI KHOẢN FLUENTLY</Text><Text numberOfLines={1} style={styles.profileName}>{name || account?.name || 'Học viên'}</Text><Text numberOfLines={1} style={styles.profileEmail}>{account?.email || 'Hồ sơ học tập của bạn'}</Text></View>
          <View style={styles.levelBadge}><Text style={styles.levelBadgeText}>{level}</Text></View>
        </View>
        <View style={styles.heroDivider} />
        <View style={styles.heroBottom}>
          <View style={styles.goalSummary}><View style={styles.goalIcon}><Icon name="target" size={18} color="#B5E4F6" /></View><View><Text style={styles.goalLabel}>MỤC TIÊU MỖI NGÀY</Text><Text style={styles.goalValue}>{goal} phút <Text style={styles.goalUnit}>mỗi ngày</Text></Text></View></View>
          <View style={styles.heroActions}>
            <Pressable accessibilityRole="button" style={styles.editButton} onPress={() => { setDraftName(name); setDraftLevel(level); setDraftGoal(goal); setEditing(value => !value); }}><Icon name="pen" size={15} color="#FFFFFF" /><Text style={styles.editButtonText}>{editing ? 'Đóng chỉnh sửa' : 'Chỉnh sửa hồ sơ'}</Text></Pressable>
            {account ? confirmLogout ? <View style={styles.logoutConfirm}><Pressable accessibilityRole="button" onPress={async () => { await onLogout(); setConfirmLogout(false); }}><Text style={styles.logoutConfirmText}>Xác nhận đăng xuất</Text></Pressable><Pressable accessibilityRole="button" onPress={() => setConfirmLogout(false)}><Text style={styles.logoutCancelText}>Hủy</Text></Pressable></View> : <Pressable accessibilityRole="button" onPress={() => setConfirmLogout(true)} style={styles.logoutButton}><Text style={styles.logoutText}>Đăng xuất</Text></Pressable> : null}
          </View>
        </View>
      </View>

      <View style={[styles.statsGrid, width >= 700 && styles.statsGridWide]}>
        <View style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: palette.tealSoft }]}><Icon name="flame" size={18} color="#279477" /></View><Text style={styles.statValue}>{streak}<Text style={styles.statUnit}> ngày</Text></Text><Text style={styles.statLabel}>Chuỗi học tập</Text></View>
        <View style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: palette.amberSoft }]}><Icon name="cards" size={18} color="#D58228" /></View><Text style={styles.statValue}>{reviewedCount}</Text><Text style={styles.statLabel}>Từ đã ôn</Text></View>
        <View style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: palette.brandSoft }]}><Icon name="chart" size={18} color="#368AC1" /></View><Text style={styles.statValue}>{todayCount}</Text><Text style={styles.statLabel}>Phiên học hôm nay</Text></View>
      </View>

      {editing ? <View style={styles.editCard}>
        <View style={styles.sectionHeading}><View><Text style={styles.sectionKicker}>CÁ NHÂN HÓA</Text><Text style={styles.sectionTitle}>Cài đặt học tập</Text></View><Pressable accessibilityRole="button" onPress={() => setEditing(false)} style={styles.closeEdit}><Text style={styles.closeEditText}>×</Text></Pressable></View>
        <Text style={styles.fieldLabel}>Tên hiển thị</Text><TextInput accessibilityLabel="Tên hiển thị" value={draftName} maxLength={40} onChangeText={setDraftName} placeholder="Tên của bạn" style={styles.input} />
        <Text style={styles.fieldLabel}>Trình độ tiếng Anh</Text><View style={styles.levelRow}>{['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: draftLevel === item }} onPress={() => setDraftLevel(item)} style={[styles.levelChip, draftLevel === item && styles.levelChipSelected]}><Text style={[styles.levelChipText, draftLevel === item && styles.levelChipTextSelected]}>{item}</Text></Pressable>)}</View>
        <View style={styles.goalControl}><Text style={styles.fieldLabel}>Mục tiêu mỗi ngày</Text><Text style={styles.goalControlValue}>{draftGoal} phút</Text></View>
        <View style={styles.goalButtons}><Pressable style={styles.goalAdjust} onPress={() => setDraftGoal(value => Math.max(5, value - 5))}><Text style={styles.goalAdjustText}>− 5 phút</Text></Pressable><Pressable style={styles.goalAdjust} onPress={() => setDraftGoal(value => Math.min(120, value + 5))}><Text style={styles.goalAdjustText}>+ 5 phút</Text></Pressable></View>
        <View style={styles.editFooter}><Pressable style={styles.saveButton} onPress={() => { onSave(draftName.trim(), draftLevel, draftGoal); setEditing(false); }}><Text style={styles.saveButtonText}>Lưu thay đổi</Text></Pressable><Pressable style={styles.cancelButton} onPress={() => setEditing(false)}><Text style={styles.cancelButtonText}>Hủy</Text></Pressable></View>
      </View> : null}

      <View style={[styles.contentGrid, width >= 900 && styles.contentGridWide]}>
        <View style={styles.historyCard}>
          <View style={styles.sectionHeading}><View><Text style={styles.sectionKicker}>TIẾN ĐỘ CỦA BẠN</Text><Text style={styles.sectionTitle}>Lịch sử luyện tập</Text></View><View style={styles.historyCount}><Text style={styles.historyCountText}>{sessions.length} phiên</Text></View></View>
          {sessions.length === 0 ? <View style={styles.emptyHistory}><View style={styles.emptyIcon}><Icon name="target" size={22} color="#6B87C8" /></View><Text style={styles.emptyTitle}>Bắt đầu phiên học đầu tiên</Text><Text style={styles.emptyText}>Các hoạt động gần đây sẽ được lưu lại tại đây.</Text></View> : <View style={styles.historyList}>{sessions.slice(0, 8).map((session, index) => <View key={session.completedAt + '-' + index} style={styles.historyEntry}><View style={styles.historyIcon}><Icon name="reviewed" size={17} color="#348A77" /></View><View style={styles.historyCopy}><Text style={styles.historyName}>{session.label}</Text><Text style={styles.historyDate}>{new Date(session.completedAt).toLocaleString('vi-VN')}</Text></View>{session.score ? <View style={styles.scoreBadge}><Text style={styles.scoreText}>{session.score}</Text></View> : null}</View>)}</View>}
          {sessions.length > 0 ? confirmClear ? <View style={styles.clearActions}><Pressable style={styles.clearConfirm} onPress={() => { onClearHistory(); setConfirmClear(false); }}><Text style={styles.clearConfirmText}>Xác nhận xóa lịch sử</Text></Pressable><Pressable onPress={() => setConfirmClear(false)}><Text style={styles.cancelButtonText}>Hủy</Text></Pressable></View> : <Pressable style={styles.clearButton} onPress={() => setConfirmClear(true)}><Text style={styles.clearButtonText}>Xóa lịch sử</Text></Pressable> : null}
        </View>
        <View style={styles.savedCard}><View style={styles.savedCardIcon}><Icon name="bookmark" size={20} color="#7655C7" /></View><View style={styles.savedCopy}><Text style={styles.savedTitle}>Từ vựng đã lưu</Text><Text style={styles.savedDescription}>Bạn đã lưu {savedCount} từ để ôn tập sau.</Text></View><Pressable accessibilityRole="button" onPress={onWords} style={styles.savedAction}><Text style={styles.savedActionText}>Xem từ</Text><Icon name="arrow" size={15} color="#7655C7" /></Pressable></View>
      </View>
      <Text style={styles.privacyNote}>Tiến độ học tập được lưu trên thiết bị này.</Text>
    </View>;
}

export function AccountForm({ onAuthenticate, onCancel, initialMode = 'login' }) {
    const [screen, setScreen] = useState(initialMode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [notice, setNotice] = useState('');
    const [busy, setBusy] = useState(false);
    function switchScreen(next) {
        setPassword('');
        setNotice('');
        setScreen(next);
    }
    const registering = screen === 'register';
    async function submit() {
      const cleanEmail = email.trim().toLocaleLowerCase();
      if (registering && !displayName.trim()) { setNotice('Vui lòng nhập tên hiển thị.'); return; }
      if (!cleanEmail || !password) { setNotice('Vui lòng nhập email và mật khẩu.'); return; }
      if (registering && password.length < 8) { setNotice('Mật khẩu cần có ít nhất 8 ký tự.'); return; }
      setBusy(true);
      setNotice('');
      try {
        await onAuthenticate({ mode: screen, name: displayName.trim(), email: cleanEmail, password });
      } catch (error) {
        setNotice(error.message || 'Không thể kết nối máy chủ. Hãy thử lại.');
      } finally {
        setBusy(false);
      }
    }
    return <View style={[styles.card, styles.accountCard]}>
      <View style={styles.accountHeadingRow}><View style={styles.accountAccent} /><View style={styles.accountHeadingCopy}><Text style={styles.accountKicker}>FLUENTLY · HỌC MỖI NGÀY</Text><Text style={styles.accountHeading}>{registering ? 'Tạo tài khoản' : 'Chào mừng trở lại'}</Text></View></View>
      <Text style={styles.accountDescription}>{registering ? 'Tạo tài khoản miễn phí để bắt đầu lộ trình tiếng Anh của bạn.' : 'Đăng nhập để tiếp tục hành trình học tiếng Anh.'}</Text>
      <View style={styles.accountDivider} />
      {registering ? <>
        <Text style={styles.accountLabel}>Tên hiển thị</Text>
        <TextInput accessibilityLabel="Tên hiển thị" style={styles.accountInput} value={displayName} onChangeText={setDisplayName} placeholder="Tên của bạn" placeholderTextColor="#93A2AD" autoCapitalize="words" returnKeyType="next" />
      </> : null}
      <Text style={styles.accountLabel}>Email</Text>
      <TextInput accessibilityLabel="Email" style={styles.accountInput} value={email} onChangeText={setEmail} placeholder="ban@example.com" placeholderTextColor="#93A2AD" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" returnKeyType="next" />
      <Text style={styles.accountLabel}>Mật khẩu</Text>
      <TextInput accessibilityLabel="Mật khẩu" style={styles.accountInput} value={password} onChangeText={setPassword} placeholder="Nhập mật khẩu" placeholderTextColor="#93A2AD" secureTextEntry returnKeyType="done" onSubmitEditing={submit} />
      {registering ? <Text style={styles.accountHint}>Tối thiểu 8 ký tự để bảo vệ tài khoản.</Text> : null}
      {notice ? <Text accessibilityRole="alert" style={styles.error}>{notice}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} style={[styles.accountSubmit, busy && styles.disabled]} disabled={busy} onPress={submit}>
        <Text style={styles.accountSubmitText}>{busy ? 'Đang xử lý…' : registering ? 'Tạo tài khoản miễn phí' : 'Đăng nhập'}</Text>
        {!busy ? <Text style={styles.accountSubmitArrow}>→</Text> : null}
      </Pressable>
      <View style={styles.accountSwitchRow}>
        <Text style={styles.accountSwitchText}>{registering ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}</Text>
        <Pressable accessibilityRole="button" onPress={() => switchScreen(registering ? 'login' : 'register')}><Text style={styles.accountSwitchLink}>{registering ? 'Đăng nhập' : 'Đăng ký ngay'}</Text></Pressable>
      </View>
      {onCancel ? <Pressable accessibilityRole="button" style={styles.accountCancel} onPress={onCancel}><Text style={styles.accountCancelText}>← Quay lại trang giới thiệu</Text></Pressable> : null}
    </View>;
}
const styles = StyleSheet.create({
    stack: { gap: 14 },
    pageHeading: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 4 },
    pageHeadingIcon: { width: 45, height: 45, borderRadius: 15, backgroundColor: palette.violetSoft, alignItems: 'center', justifyContent: 'center' },
    pageHeadingCopy: { flex: 1, gap: 2 },
    pageKicker: { color: '#7655C7', fontSize: 9, fontWeight: '900', letterSpacing: 1.15 },
    pageTitle: { color: palette.ink, fontFamily: editorialFont, fontSize: 27, fontWeight: '800', letterSpacing: -0.7 },
    pageDescription: { color: palette.muted, fontSize: 12 },
    profileHero: { backgroundColor: '#173D61', borderRadius: 22, padding: 20, gap: 16 },
    heroGlow: { position: 'absolute', top: -80, right: -25, width: 210, height: 210, borderRadius: 110, backgroundColor: '#FFFFFF0D' },
    profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    profileAvatar: { width: 64, height: 64, borderRadius: 22, backgroundColor: '#D8EDFA', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFFFF33' },
    profileInitial: { color: '#087CC4', fontSize: 28, fontWeight: '900' },
    profileCopy: { flex: 1, gap: 3 },
    profileEyebrow: { color: '#A9D8EC', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
    profileName: { color: '#FFFFFF', fontFamily: editorialFont, fontSize: 24, fontWeight: '800' },
    profileEmail: { color: '#C5D9E6', fontSize: 12 },
    levelBadge: { paddingHorizontal: 11, paddingVertical: 7, borderWidth: 1, borderColor: '#FFFFFF35', borderRadius: 12, backgroundColor: '#FFFFFF18' },
    levelBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
    heroDivider: { height: 1, backgroundColor: '#FFFFFF24' },
    heroBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
    goalSummary: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    goalIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#FFFFFF18', alignItems: 'center', justifyContent: 'center' },
    goalLabel: { color: '#A9C4D4', fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
    goalValue: { marginTop: 2, color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
    goalUnit: { color: '#C5D9E6', fontSize: 10, fontWeight: '500' },
    heroActions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
    editButton: { minHeight: 36, paddingHorizontal: 12, borderWidth: 1, borderColor: '#FFFFFF45', borderRadius: 10, backgroundColor: '#FFFFFF18', flexDirection: 'row', alignItems: 'center', gap: 7 },
    editButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
    logoutButton: { paddingHorizontal: 9, paddingVertical: 8 },
    logoutText: { color: '#C3D9E6', fontSize: 10, fontWeight: '700' },
    logoutConfirm: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    logoutConfirmText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
    logoutCancelText: { color: '#BBD1DE', fontSize: 10 },
    statsGrid: { gap: 10 },
    statsGridWide: { flexDirection: 'row' },
    statCard: { flex: 1, minHeight: 112, padding: 14, borderWidth: 1, borderColor: palette.line, borderRadius: 16, backgroundColor: palette.surface },
    statIcon: { width: 31, height: 31, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    statValue: { marginTop: 8, color: palette.ink, fontFamily: editorialFont, fontSize: 23, fontWeight: '800' },
    statUnit: { color: palette.muted, fontSize: 11, fontWeight: '700' },
    statLabel: { marginTop: 2, color: palette.muted, fontSize: 10 },
    editCard: { padding: 18, borderWidth: 1, borderColor: palette.line, borderRadius: 17, backgroundColor: palette.surface, gap: 10 },
    sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 5 },
    sectionKicker: { color: '#7184C8', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
    sectionTitle: { marginTop: 3, color: palette.ink, fontFamily: editorialFont, fontSize: 18, fontWeight: '800' },
    closeEdit: { width: 29, height: 29, borderRadius: 9, backgroundColor: '#F2F5F8', alignItems: 'center', justifyContent: 'center' },
    closeEditText: { color: '#66798A', fontSize: 20, lineHeight: 23 },
    fieldLabel: { marginTop: 4, color: '#53687A', fontSize: 10, fontWeight: '800' },
    input: { minHeight: 42, paddingHorizontal: 12, borderWidth: 1, borderColor: palette.line, borderRadius: 10, backgroundColor: palette.surfaceSoft, color: palette.ink, fontSize: 13 },
    levelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    levelChip: { minWidth: 43, paddingHorizontal: 11, paddingVertical: 8, borderWidth: 1, borderColor: palette.line, borderRadius: 9, alignItems: 'center', backgroundColor: palette.surface },
    levelChipSelected: { borderColor: '#7961C7', backgroundColor: palette.violetSoft },
    levelChipText: { color: '#64778A', fontSize: 10, fontWeight: '800' },
    levelChipTextSelected: { color: '#6841B8' },
    goalControl: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 3 },
    goalControlValue: { color: '#6841B8', fontSize: 11, fontWeight: '900' },
    goalButtons: { flexDirection: 'row', gap: 8 },
    goalAdjust: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9, backgroundColor: '#F2F5F8' },
    goalAdjustText: { color: '#50677A', fontSize: 10, fontWeight: '800' },
    editFooter: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
    saveButton: { minHeight: 39, paddingHorizontal: 15, borderRadius: 10, backgroundColor: '#6841B8', alignItems: 'center', justifyContent: 'center' },
    saveButtonText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
    cancelButton: { paddingHorizontal: 12, paddingVertical: 9 },
    cancelButtonText: { color: '#728494', fontSize: 10, fontWeight: '700' },
    contentGrid: { gap: 12 },
    contentGridWide: { flexDirection: 'row', alignItems: 'stretch' },
    historyCard: { flex: 1.5, padding: 18, borderWidth: 1, borderColor: palette.line, borderRadius: 17, backgroundColor: palette.surface },
    historyCount: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20, backgroundColor: '#F1F4F8' },
    historyCountText: { color: '#7A8A98', fontSize: 9, fontWeight: '800' },
    emptyHistory: { minHeight: 140, alignItems: 'center', justifyContent: 'center', paddingVertical: 15 },
    emptyIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#EEF1FC', alignItems: 'center', justifyContent: 'center' },
    emptyTitle: { marginTop: 9, color: palette.text, fontSize: 12, fontWeight: '800' },
    emptyText: { marginTop: 4, color: palette.muted, fontSize: 10, textAlign: 'center' },
    historyList: { gap: 0 },
    historyEntry: { minHeight: 55, flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderColor: '#EEF2F5' },
    historyIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#E8F5F0', alignItems: 'center', justifyContent: 'center' },
    historyCopy: { flex: 1, gap: 3 },
    historyName: { color: palette.text, fontSize: 11, fontWeight: '800' },
    historyDate: { color: '#8A99A4', fontSize: 9 },
    scoreBadge: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7, backgroundColor: '#EEF7F3' },
    scoreText: { color: '#348A77', fontSize: 9, fontWeight: '800' },
    clearButton: { alignSelf: 'flex-start', marginTop: 8, paddingVertical: 5 },
    clearButtonText: { color: '#B45A62', fontSize: 10, fontWeight: '700' },
    clearActions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
    clearConfirm: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 9, backgroundColor: '#FFF0F0' },
    clearConfirmText: { color: '#AF4E58', fontSize: 10, fontWeight: '800' },
    savedCard: { flex: 1, minHeight: 95, padding: 15, borderWidth: 1, borderColor: palette.line, borderRadius: 16, backgroundColor: palette.surface, flexDirection: 'row', alignItems: 'center', gap: 10 },
    savedCardIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: palette.violetSoft, alignItems: 'center', justifyContent: 'center' },
    savedCopy: { flex: 1 },
    savedTitle: { color: palette.text, fontSize: 11, fontWeight: '800' },
    savedDescription: { marginTop: 3, color: palette.muted, fontSize: 9, lineHeight: 13 },
    savedAction: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingVertical: 7 },
    savedActionText: { color: '#7655C7', fontSize: 9, fontWeight: '800' },
    privacyNote: { alignSelf: 'center', paddingVertical: 3, color: palette.muted, fontSize: 9 },
    title: { color: palette.ink, fontFamily: editorialFont, fontSize: 32, fontWeight: '500' },
    card: { backgroundColor: palette.surface, borderRadius: 22, borderWidth: 1, borderColor: palette.line, padding: 20, gap: 12, elevation: 1 },
    heading: { color: palette.ink, fontFamily: editorialFont, fontSize: 24, fontWeight: '500' },
    muted: { color: palette.muted, fontSize: 15, lineHeight: 22 },
    input: { borderWidth: 1, borderColor: palette.line, borderRadius: 12, padding: 12, color: palette.ink, fontSize: 16 },
    row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    button: { alignSelf: 'flex-start', padding: 12, borderRadius: 12, backgroundColor: palette.brandSoft },
    chip: { padding: 10, borderRadius: 12, backgroundColor: palette.surfaceSoft },
    selected: { backgroundColor: palette.brandSoft },
    buttonText: { color: '#0E86CF', fontWeight: '700' },
    error: { color: '#B42318', fontSize: 14, lineHeight: 20 },
    hint: { color: palette.muted, fontSize: 13 },
    disabled: { opacity: 0.6 },
    accountCard: { width: '100%', padding: 23, gap: 10, borderColor: palette.line, borderRadius: 19, backgroundColor: palette.surface, shadowColor: '#17324D', shadowOpacity: 0.09, shadowRadius: 20, shadowOffset: { width: 0, height: 9 }, elevation: 4 },
    accountHeadingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    accountAccent: { width: 4, height: 42, borderRadius: 4, backgroundColor: '#168BC0' },
    accountHeadingCopy: { gap: 3 },
    accountKicker: { color: '#1689B9', fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
    accountHeading: { color: palette.ink, fontFamily: editorialFont, fontSize: 25, fontWeight: '800', letterSpacing: -0.6 },
    accountDescription: { color: palette.muted, fontSize: 12, lineHeight: 18 },
    accountDivider: { height: 1, marginVertical: 2, backgroundColor: palette.surfaceSoft },
    accountLabel: { marginTop: 3, color: palette.text, fontSize: 11, fontWeight: '800' },
    accountInput: { minHeight: 45, paddingHorizontal: 13, paddingVertical: 10, borderWidth: 1, borderColor: palette.line, borderRadius: 10, backgroundColor: palette.surfaceSoft, color: palette.ink, fontSize: 13 },
    accountHint: { color: palette.muted, fontSize: 10 },
    accountSubmit: { minHeight: 47, marginTop: 6, paddingHorizontal: 15, borderRadius: 10, backgroundColor: '#168BC0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
    accountSubmitText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
    accountSubmitArrow: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
    accountSwitchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5, marginTop: 3 },
    accountSwitchText: { color: palette.muted, fontSize: 10 },
    accountSwitchLink: { color: '#168BC0', fontSize: 10, fontWeight: '800' },
    accountCancel: { alignSelf: 'center', paddingVertical: 3 },
    accountCancelText: { color: palette.muted, fontSize: 10, fontWeight: '700' },
    entry: { paddingVertical: 10, borderBottomWidth: 1, borderColor: palette.line },
    entryTitle: { color: palette.ink, fontSize: 16, fontWeight: '700' },
});

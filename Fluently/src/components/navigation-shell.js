import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';

const menu = [
  { key: 'home', title: 'Trang chủ', icon: 'home', color: '#1AA2F0' },
  { key: 'courses', title: 'Bộ từ vựng', icon: 'book', color: '#8B3FE0' },
  { key: 'words', title: 'Từ vựng', icon: 'cards', color: '#22A650' },
  { key: 'practice', title: 'Học từ vựng', icon: 'target', color: '#FF8A00' },
  { key: 'badges', title: 'Huy hiệu', icon: 'spark', color: '#D97706' },
  { key: 'stats', title: 'Tiến độ', icon: 'chart', color: '#E05273' },
];

export function NavigationShell({ tab, name, savedCount, onNavigate, onProfile, children }) {
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  function visit(key) {
    setOpen(false);
    onNavigate(key);
  }
  return <View style={styles.shell}>
    <View style={styles.toolbar}>
      <View style={[styles.toolbarInner, width >= 1100 && styles.toolbarInnerDesktop]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mở menu" onPress={() => setOpen(true)} style={styles.menuButton}>
          <View style={styles.bars}><View style={styles.bar} /><View style={styles.bar} /><View style={styles.bar} /></View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Mở hồ sơ" onPress={onProfile} style={styles.profileButton}>
          <Icon name="spark" size={14} color="#FFFFFF" /><Text style={styles.profileText}>HỒ SƠ</Text>
        </Pressable>
      </View>
    </View>
    <View style={styles.content}>{children}</View>
    {open ? <View style={styles.layer}>
      <Pressable accessibilityLabel="Đóng menu" onPress={() => setOpen(false)} style={styles.scrim} />
      <View style={styles.drawer}>
        <View style={styles.menuList}>{menu.map(item => <Pressable key={item.key} accessibilityRole="button"
          accessibilityState={{ selected: tab === item.key }} onPress={() => visit(item.key)}
          style={[styles.item, tab === item.key && styles.active]}>
          <View style={[styles.itemIcon, tab === item.key && styles.activeIcon]}>
            <Icon name={item.icon} size={21} color={tab === item.key ? '#FFFFFF' : item.color} />
          </View>
          <Text style={[styles.itemText, tab === item.key && styles.activeText]}>{item.title}</Text>
        </Pressable>)}</View>
        <Pressable accessibilityRole="button" onPress={() => visit('profile')} style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(name || 'H').charAt(0).toUpperCase()}</Text></View>
          <View style={styles.profileCopy}><Text numberOfLines={1} style={styles.name}>{name || 'Học viên'}</Text>
            <Text style={styles.hint}>{savedCount} từ đã lưu</Text></View><Icon name="chevron" size={17} color="#64748B" />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => visit('profile')} style={styles.settings}>
          <Text style={styles.hint}>Cài đặt</Text>
        </Pressable>
      </View>
    </View> : null}
  </View>;
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: '#F2F6FA' },
  toolbar: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#DFE8F1' },
  toolbarInner: { width: '100%', minHeight: 58, paddingHorizontal: 14, maxWidth: 1440, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toolbarInnerDesktop: { paddingHorizontal: 24 },
  menuButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  bars: { gap: 5, width: 24 },
  bar: { width: 23, height: 2.5, borderRadius: 2, backgroundColor: '#1B2434' },
  profileButton: { height: 35, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#FF8A00', flexDirection: 'row', alignItems: 'center', gap: 6, elevation: 2 },
  profileText: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  content: { flex: 1 },
  layer: { ...StyleSheet.absoluteFillObject, zIndex: 20, flexDirection: 'row' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: '#13263D77' },
  drawer: { width: 258, maxWidth: '86%', height: '100%', backgroundColor: '#FFFFFF', padding: 10, elevation: 12 },
  menuList: { gap: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 8, borderRadius: 13 },
  active: { backgroundColor: '#DCEEFF' },
  itemIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 11 },
  activeIcon: { backgroundColor: '#1AA2F0' },
  itemText: { color: '#1B2434', fontSize: 15, fontWeight: '700' },
  activeText: { color: '#0E86CF' },
  profile: { marginTop: 14, padding: 10, borderRadius: 14, backgroundColor: '#F4F6FA', flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 40, height: 40, borderRadius: 15, backgroundColor: '#F0E9FF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#6841B8', fontSize: 18, fontWeight: '900' },
  profileCopy: { flex: 1 },
  name: { color: '#1B2434', fontWeight: '800' },
  hint: { color: '#64748B', fontSize: 12 },
  settings: { padding: 12, alignSelf: 'flex-start' },
});

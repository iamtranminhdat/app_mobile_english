import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/app-text';
import { Icon } from '@/components/visual-ui';
import { palette } from '@/constants/design-system';

const menu = [
  { key: 'home', title: 'Trang chủ', icon: 'home', color: '#1AA2F0' },
  { key: 'courses', title: 'Từ vựng', icon: 'book', color: '#8B3FE0' },
  { key: 'stories', title: 'Truyện', icon: 'book', color: '#D97706' },
  { key: 'games', title: 'Trò chơi', icon: 'spark', color: '#F2B95E' },
  { key: 'grammar', title: 'Ngữ pháp', icon: 'book', color: '#FF8A00' },
  { key: 'words', title: 'Sổ từ vựng', icon: 'cards', color: '#22A650' },
  { key: 'practice', title: 'Học từ vựng', icon: 'target', color: '#FF8A00' },
  { key: 'badges', title: 'Huy hiệu', icon: 'spark', color: '#D97706' },
  { key: 'stats', title: 'Tiến độ', icon: 'chart', color: '#E05273' },
];

export function NavigationShell({ tab, name, savedCount, onNavigate, children }) {
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  function visit(key) {
    setOpen(false);
    onNavigate(key);
  }
  if (width >= 1100) {
    const pageTitle = menu.find(item => item.key === tab)?.title || (tab === 'profile' ? 'Hồ sơ học tập' : 'Không gian học tập');
    return <View style={styles.desktopShell}>
      <View style={styles.desktopSidebar}>
        <View style={styles.desktopBrand}><View style={styles.desktopBrandMark}><Icon name="book" size={22} color="#FFFFFF" /></View><Text style={styles.desktopBrandText}>Fluently</Text><View style={styles.brandDot} /></View>
        <Text style={styles.desktopSectionLabel}>KHÔNG GIAN HỌC</Text>
        <View style={styles.desktopNav}>{menu.map(item => <Pressable key={item.key} accessibilityRole="button"
          accessibilityState={{ selected: tab === item.key }} onPress={() => visit(item.key)}
          style={({ pressed }) => [styles.desktopItem, tab === item.key && styles.desktopItemActive, pressed && styles.itemPressed]}>
          <Icon name={item.icon} size={20} color={tab === item.key ? palette.brandStrong : item.color} />
          <Text style={[styles.desktopItemText, tab === item.key && styles.desktopItemTextActive]}>{item.title}</Text>
        </Pressable>)}</View>
        <View style={styles.desktopSpacer} />
        <Text style={styles.desktopSectionLabel}>TÀI KHOẢN</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: tab === 'profile' }} onPress={() => visit('profile')}
          style={({ pressed }) => [styles.desktopItem, tab === 'profile' && styles.desktopItemActive, pressed && styles.itemPressed]}>
          <Icon name="user" size={20} color={tab === 'profile' ? palette.brandStrong : palette.violet} />
          <Text style={[styles.desktopItemText, tab === 'profile' && styles.desktopItemTextActive]}>Hồ sơ học tập</Text>
        </Pressable>
        <View style={styles.desktopAccount}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(name || 'H').charAt(0).toUpperCase()}</Text></View>
          <View style={styles.profileCopy}><Text numberOfLines={1} style={styles.name}>{name || 'Học viên'}</Text><Text style={styles.desktopAccountHint}>{savedCount} từ đã lưu</Text></View>
        </View>
      </View>
      <View style={styles.desktopMain}>
        <View style={styles.desktopPromo}>
          <View style={styles.promoMark}><Icon name="spark" size={16} color="#FFE27A" /></View>
          <Text style={styles.promoText}><Text style={styles.promoStrong}>Fluently</Text> — học đều mỗi ngày, tiến bộ từng chút một.</Text>
          <Pressable accessibilityRole="button" onPress={() => visit('practice')} style={styles.promoAction}><Text style={styles.promoActionText}>Bắt đầu học →</Text></Pressable>
        </View>
        <View style={styles.desktopToolbar}>
          <View><Text style={styles.desktopToolbarEyebrow}>FLUENTLY · HỌC MỖI NGÀY</Text><Text style={styles.desktopToolbarTitle}>{pageTitle}</Text></View>
          <Pressable accessibilityRole="button" onPress={() => visit('words')} style={styles.desktopSearchLink}><Icon name="search" size={17} color={palette.brandStrong} /><Text style={styles.desktopSearchText}>Tra từ vựng</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => visit('words')} style={styles.savedPill}><Icon name="bookmark" size={15} color="#F1C15A" /><Text style={styles.savedPillText}>{savedCount} đã lưu</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Mở hồ sơ học tập" onPress={() => visit('profile')} style={styles.desktopProfileButton}>
            <View style={styles.desktopAvatar}><Text style={styles.desktopAvatarText}>{(name || 'H').charAt(0).toUpperCase()}</Text></View>
            <Text style={styles.desktopProfileName}>{name || 'Học viên'}</Text>
            <Icon name="chevron" size={15} color={palette.muted} />
          </Pressable>
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    </View>;
  }
  return <View style={styles.shell}>
    <View style={styles.toolbar}>
      <View style={[styles.toolbarInner, width >= 1100 && styles.toolbarInnerDesktop]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mở menu" onPress={() => setOpen(true)} style={styles.menuButton}>
          <View style={styles.bars}><View style={styles.bar} /><View style={styles.bar} /><View style={styles.bar} /></View>
        </Pressable>
        <View style={styles.toolbarBrand}><Icon name="book" size={18} color="#168BC0" /><Text style={styles.toolbarBrandText}>Fluently</Text></View>
      </View>
    </View>
    <View style={styles.content}>{children}</View>
    {open ? <View style={styles.layer}>
      <Pressable accessibilityLabel="Đóng menu" onPress={() => setOpen(false)} style={styles.scrim} />
      <View style={styles.drawer}>
        <View style={styles.drawerHeader}>
          <View style={styles.brandMark}><Icon name="book" size={23} color="#FFFFFF" /></View>
          <View style={styles.brandCopy}><Text style={styles.brandName}>Fluently</Text><Text style={styles.brandCaption}>Không gian học tập</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng menu" onPress={() => setOpen(false)} style={styles.closeButton}>
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>
        <ScrollView style={styles.drawerScroll} contentContainerStyle={styles.drawerContent}>
        <Text style={styles.sectionLabel}>ĐIỀU HƯỚNG</Text>
        <View style={styles.menuList}>{menu.map(item => <Pressable key={item.key} accessibilityRole="button"
          accessibilityState={{ selected: tab === item.key }} onPress={() => visit(item.key)}
          style={({ pressed }) => [styles.item, tab === item.key && styles.active, pressed && styles.itemPressed]}>
          {tab === item.key ? <View style={styles.activeLine} /> : null}
          <View style={[styles.itemIcon, tab === item.key && styles.activeIcon]}>
            <Icon name={item.icon} size={21} color={tab === item.key ? '#FFFFFF' : item.color} />
          </View>
          <Text style={[styles.itemText, tab === item.key && styles.activeText]}>{item.title}</Text>
        </Pressable>)}</View>
        <View style={styles.divider} />
        <Text style={styles.sectionLabel}>CÁ NHÂN</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: tab === 'profile' }} onPress={() => visit('profile')} style={[styles.settings, tab === 'profile' && styles.active]}>
          <View style={[styles.itemIcon, tab === 'profile' && styles.activeIcon]}><Icon name="user" size={21} color={tab === 'profile' ? '#FFFFFF' : '#6841B8'} /></View>
          <Text style={[styles.itemText, tab === 'profile' && styles.activeText]}>Hồ sơ học tập</Text>
        </Pressable>
        </ScrollView>
        <View style={styles.drawerFooter}>
        <View style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{(name || 'H').charAt(0).toUpperCase()}</Text></View>
          <View style={styles.profileCopy}><Text numberOfLines={1} style={styles.name}>{name || 'Học viên'}</Text>
            <Text style={styles.hint}>{savedCount} từ đã lưu</Text></View>
        </View>
        </View>
      </View>
    </View> : null}
  </View>;
}

const styles = StyleSheet.create({
  desktopShell: { flex: 1, width: '100%', minWidth: 0, flexDirection: 'row', backgroundColor: palette.canvas },
  desktopSidebar: { width: 270, flexShrink: 0, paddingHorizontal: 14, paddingTop: 23, paddingBottom: 16, borderRightWidth: 1, borderRightColor: palette.line, backgroundColor: '#151A29' },
  desktopBrand: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 8, marginBottom: 26 },
  desktopBrandMark: { width: 40, height: 40, borderRadius: 13, backgroundColor: palette.brand, alignItems: 'center', justifyContent: 'center' },
  desktopBrandText: { color: palette.brand, fontSize: 22, fontWeight: '900', letterSpacing: -0.7 },
  brandDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: palette.teal, marginLeft: -7, marginTop: 15 },
  desktopSectionLabel: { paddingHorizontal: 10, marginBottom: 9, color: palette.faint, fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  desktopNav: { gap: 5 },
  desktopItem: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 11, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  desktopItemActive: { backgroundColor: '#1A2B40', borderColor: '#244A67' },
  desktopItemText: { color: palette.text, fontSize: 13, fontWeight: '700' },
  desktopItemTextActive: { color: palette.brandStrong },
  desktopSpacer: { flex: 1 },
  desktopAccount: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, marginTop: 14, borderTopWidth: 1, borderTopColor: palette.line },
  desktopAccountHint: { marginTop: 2, color: palette.muted, fontSize: 10 },
  desktopMain: { flex: 1, minWidth: 0, backgroundColor: palette.canvas },
  desktopPromo: { minHeight: 46, flexShrink: 0, paddingHorizontal: 24, backgroundColor: '#328FD1', flexDirection: 'row', alignItems: 'center', gap: 10 },
  promoMark: { width: 25, height: 25, borderRadius: 9, backgroundColor: '#246FA8', alignItems: 'center', justifyContent: 'center' },
  promoText: { flex: 1, color: '#E6F4FF', fontSize: 11 },
  promoStrong: { color: '#FFFFFF', fontWeight: '900' },
  promoAction: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 9, backgroundColor: '#267AB8' },
  promoActionText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  desktopToolbar: { minHeight: 68, flexShrink: 0, paddingHorizontal: 25, gap: 14, borderBottomWidth: 1, borderBottomColor: palette.line, backgroundColor: '#151A29', flexDirection: 'row', alignItems: 'center' },
  desktopToolbarEyebrow: { color: palette.brandStrong, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  desktopToolbarTitle: { marginTop: 3, color: palette.ink, fontSize: 16, fontWeight: '800' },
  desktopSearchLink: { minHeight: 39, minWidth: 150, marginLeft: 'auto', paddingHorizontal: 13, borderRadius: 20, backgroundColor: '#222A4A', flexDirection: 'row', alignItems: 'center', gap: 8 },
  desktopSearchText: { color: palette.brandStrong, fontSize: 11, fontWeight: '700' },
  savedPill: { minHeight: 36, paddingHorizontal: 11, borderRadius: 18, backgroundColor: '#222A4A', flexDirection: 'row', alignItems: 'center', gap: 6 },
  savedPillText: { color: '#F1C15A', fontSize: 10, fontWeight: '900' },
  desktopProfileButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 10, borderWidth: 1, borderColor: palette.line, borderRadius: 13, backgroundColor: palette.surface },
  desktopAvatar: { width: 27, height: 27, borderRadius: 10, backgroundColor: palette.violetSoft, alignItems: 'center', justifyContent: 'center' },
  desktopAvatarText: { color: palette.violet, fontSize: 12, fontWeight: '900' },
  desktopProfileName: { color: palette.text, fontSize: 11, fontWeight: '700' },
  shell: { flex: 1, backgroundColor: palette.canvas },
  toolbar: { backgroundColor: palette.surface, borderBottomWidth: 1, borderBottomColor: palette.line },
  toolbarInner: { width: '100%', minHeight: 58, paddingHorizontal: 14, maxWidth: 1440, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toolbarInnerDesktop: { paddingHorizontal: 24 },
  menuButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  bars: { gap: 5, width: 22 },
  bar: { width: 21, height: 2.5, borderRadius: 2, backgroundColor: palette.ink },
  toolbarBrand: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingRight: 4 },
  toolbarBrandText: { color: palette.ink, fontSize: 15, fontWeight: '900', letterSpacing: -0.3 },
  content: { flex: 1, minWidth: 0, width: '100%' },
  layer: { ...StyleSheet.absoluteFillObject, zIndex: 20, flexDirection: 'row' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: '#13263D77' },
  drawer: { width: 300, maxWidth: '88%', height: '100%', backgroundColor: palette.surface, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16, elevation: 12 },
  drawerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: palette.line },
  brandMark: { width: 44, height: 44, borderRadius: 15, backgroundColor: palette.brand, alignItems: 'center', justifyContent: 'center' },
  brandCopy: { flex: 1, gap: 2 },
  brandName: { color: palette.ink, fontSize: 22, fontWeight: '900', letterSpacing: -0.6 },
  brandCaption: { color: palette.muted, fontSize: 11 },
  closeButton: { width: 30, height: 30, borderRadius: 10, backgroundColor: palette.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: palette.muted, fontSize: 22, lineHeight: 25 },
  drawerScroll: { flex: 1 },
  drawerContent: { paddingTop: 20, paddingBottom: 12, gap: 8 },
  sectionLabel: { color: palette.faint, fontSize: 9, fontWeight: '800', letterSpacing: 1.25, paddingHorizontal: 10, marginBottom: 3 },
  menuList: { gap: 5 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 14, overflow: 'hidden' },
  itemPressed: { opacity: 0.72 },
  active: { backgroundColor: palette.brandSoft },
  activeLine: { position: 'absolute', left: 0, top: 12, bottom: 12, width: 3, borderRadius: 3, backgroundColor: palette.brand },
  itemIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#F3F6FA' },
  activeIcon: { backgroundColor: palette.brand },
  itemText: { color: palette.text, fontSize: 14, fontWeight: '700' },
  activeText: { color: palette.brandStrong },
  divider: { height: 1, backgroundColor: palette.line, marginVertical: 8 },
  drawerFooter: { paddingTop: 12, borderTopWidth: 1, borderTopColor: palette.line },
  profile: { padding: 12, borderRadius: 15, backgroundColor: palette.violetSoft, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 15, backgroundColor: '#DED2FF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#6841B8', fontSize: 18, fontWeight: '900' },
  profileCopy: { flex: 1 },
  name: { color: palette.ink, fontWeight: '800' },
  hint: { color: '#64748B', fontSize: 12 },
  settings: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 14 },
});

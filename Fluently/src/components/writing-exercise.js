import { useState } from 'react';
import { Pressable, StyleSheet, TextInput as NativeTextInput, useWindowDimensions, View } from 'react-native';
import { Text } from '@/components/app-text';
import { palette } from '@/constants/design-system';

const writingTopics = [
  { id: 'birthday', title: 'Mời bạn đến dự sinh nhật', subtitle: 'Birthday party invitation', category: 'LỜI MỜI', tone: 'THÂN MẬT', situation: 'Bạn tổ chức sinh nhật vào tối thứ Bảy. Viết email mời người bạn thân đến dự.', recipient: 'A close friend', prompt: 'Write an email inviting your friend to your birthday party. Include the date and time, the location, and a request to reply.', required: ['Nêu ngày và giờ tổ chức', 'Cho biết địa điểm', 'Mời bạn phản hồi'], level: 'A2' },
  { id: 'coffee-spill', title: 'Xin lỗi vì làm đổ cà phê', subtitle: 'Coffee on a borrowed book', category: 'XIN LỖI', tone: 'THÂN MẬT', situation: 'Bạn vô tình làm đổ cà phê lên quyển sách mượn của bạn. Viết email xin lỗi và đề nghị xử lý.', recipient: 'A friend who lent you a book', prompt: 'Write an email apologizing for spilling coffee on a book you borrowed. Explain what happened and offer to replace or clean it.', required: ['Giải thích sự việc', 'Thể hiện lời xin lỗi', 'Đề nghị cách khắc phục'], level: 'A2' },
  { id: 'moving', title: 'Cảm ơn bạn đã giúp chuyển nhà', subtitle: 'Thanks for helping me move', category: 'CẢM ƠN', tone: 'THÂN MẬT', situation: 'Một người bạn đã dành cả ngày giúp bạn chuyển đến căn hộ mới. Viết email cảm ơn.', recipient: 'A friend who helped you move', prompt: 'Write an email thanking your friend for helping you move. Mention what you appreciated and invite them to visit.', required: ['Cảm ơn sự giúp đỡ', 'Nhắc đến điều bạn trân trọng', 'Mời bạn đến thăm'], level: 'A2' },
  { id: 'yoga', title: 'Hỏi lớp yoga cho người mới', subtitle: 'Asking about a beginner yoga class', category: 'HỎI THÔNG TIN', tone: 'BÁN TRANG TRỌNG', situation: 'Bạn muốn đăng ký lớp yoga cho người mới tại trung tâm thể thao. Viết email hỏi thông tin.', recipient: 'The fitness center', prompt: 'Write an email asking about a beginner yoga class. Ask about the schedule, the fee, and what equipment you should bring.', required: ['Hỏi lịch học', 'Hỏi học phí', 'Hỏi cần chuẩn bị gì'], level: 'A2' },
  { id: 'meeting', title: 'Dời buổi cà phê với bạn', subtitle: 'Moving our coffee meeting', category: 'ĐẶT LỊCH', tone: 'THÂN MẬT', situation: 'Bạn không thể đến buổi hẹn cà phê đã lên lịch vì có việc đột xuất. Viết email xin đổi lịch.', recipient: 'A friend', prompt: 'Write an email explaining that you cannot attend your coffee meeting. Suggest another day and time.', required: ['Xin lỗi vì phải đổi lịch', 'Nêu lý do ngắn gọn', 'Đề xuất thời gian khác'], level: 'A2' },
  { id: 'hot-water', title: 'Căn hộ bị mất nước nóng', subtitle: 'No hot water in the flat', category: 'PHÀN NÀN', tone: 'BÁN TRANG TRỌNG', situation: 'Căn hộ bạn thuê không có nước nóng từ sáng nay. Viết email cho ban quản lý tòa nhà.', recipient: 'The building manager', prompt: 'Write an email reporting that there is no hot water in your apartment. State when the problem started and request a repair.', required: ['Mô tả vấn đề', 'Cho biết thời điểm bắt đầu', 'Yêu cầu sửa chữa'], level: 'B1' },
  { id: 'bike', title: 'Trả lời người hỏi mua xe đạp cũ', subtitle: 'Replying to a bike buyer', category: 'TRẢ LỜI KHÁCH', tone: 'BÁN TRANG TRỌNG', situation: 'Bạn đăng bán xe đạp cũ giá 100 đô. Tom đề nghị trả 80 đô và hỏi tình trạng xe.', recipient: 'Tom, a potential buyer', prompt: 'Write a reply to Tom. Describe the bicycle’s condition, respond to his offer, and suggest a time to see it.', required: ['Nói về tình trạng xe', 'Trả lời đề nghị giảm giá', 'Hẹn thời gian xem xe'], level: 'A2' },
  { id: 'new-job', title: 'Kể tuần đầu đi làm chỗ mới', subtitle: 'My first week at work', category: 'CẬP NHẬT', tone: 'THÂN MẬT', situation: 'Bạn vừa hoàn thành tuần đầu tại công việc mới. Viết email kể cho một người bạn.', recipient: 'A friend', prompt: 'Write an email about your first week at a new job. Describe your colleagues, one task, and how you feel.', required: ['Giới thiệu đồng nghiệp', 'Kể một nhiệm vụ', 'Nêu cảm nhận'], level: 'A2' },
  { id: 'roommate', title: 'Làm quen với bạn ở ghép mới', subtitle: 'Hello to my new roommate', category: 'LỜI CHÀO', tone: 'THÂN MẬT', situation: 'Bạn sắp chuyển vào căn hộ có bạn ở ghép mới. Viết email giới thiệu bản thân và hỏi về căn hộ.', recipient: 'Your new roommate', prompt: 'Write an email introducing yourself to your new roommate. Share your arrival date and ask about household arrangements.', required: ['Giới thiệu ngắn về bạn', 'Cho biết ngày chuyển đến', 'Hỏi về việc sinh hoạt chung'], level: 'A2' },
  { id: 'cat', title: 'Nhờ bạn cho mèo ăn giúp', subtitle: 'Can you feed my cat?', category: 'NHỜ VẢ', tone: 'THÂN MẬT', situation: 'Bạn sẽ đi công tác ba ngày và muốn nhờ hàng xóm cho mèo ăn.', recipient: 'A neighbor', prompt: 'Write an email asking your neighbor to feed your cat while you are away. Explain the schedule and where the supplies are.', required: ['Nêu thời gian bạn vắng nhà', 'Giải thích lịch cho ăn', 'Chỉ chỗ để thức ăn'], level: 'A2' },
];

function Button({ children, onPress, secondary = false, disabled = false }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, disabled && styles.disabled, pressed && !disabled && styles.pressed]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{children}</Text>
  </Pressable>;
}

function PracticeGuide({ editing = false }) {
  const steps = editing
    ? ['Đọc tình huống và 3 ý email cần có.', 'Tự viết email bằng tiếng Anh, mục tiêu 40–70 từ.', 'Đọc lại nội dung, ngữ pháp và lời chào trước khi hoàn thành.']
    : ['Chọn một chủ đề phù hợp với trình độ.', 'Đọc tình huống và các ý bắt buộc.', 'Viết email 40–70 từ rồi tự rà soát.'];
  return <View style={styles.guide}>
    <Text style={styles.guideTitle}>Cách luyện</Text>
    {steps.map((step, index) => <View key={step} style={styles.guideStep}><Text style={styles.guideNumber}>{index + 1}</Text><Text style={styles.guideText}>{step}</Text></View>)}
    <View style={styles.aiNotice}><Text style={styles.aiTitle}>Gợi ý tự kiểm tra</Text><Text style={styles.aiBody}>Ứng dụng chưa kết nối dịch vụ AI chấm bài. Hãy kiểm tra đủ ý, cách diễn đạt và lỗi chính tả trước khi hoàn thành.</Text></View>
  </View>;
}

export function WritingExercise({ onComplete, onRestart }) {
  const { width } = useWindowDimensions();
  const wide = width >= 1050;
  const [topic, setTopic] = useState(null);
  const [draft, setDraft] = useState('');
  const [finished, setFinished] = useState(false);
  const wordCount = (draft.trim().match(/\S+/g) || []).length;
  const progress = Math.min(100, Math.round(wordCount / 70 * 100));

  function chooseTopic(item) {
    setTopic(item);
    setDraft('');
    setFinished(false);
  }

  function finishWriting() {
    if (wordCount < 40) { return; }
    setFinished(true);
    onComplete(`TOEIC Writing · ${topic.title}`, `${wordCount} từ`);
  }

  function chooseAnother() {
    onRestart?.();
    setTopic(null);
    setDraft('');
    setFinished(false);
  }

  return <View style={styles.screen}>
    <View style={styles.hero}>
      <View style={styles.heroCopy}><Text style={styles.heroTitle}>TOEIC Writing</Text><Text style={styles.heroText}>Luyện viết email theo tình huống thực tế. Đọc yêu cầu, chọn chủ đề rồi viết câu trả lời bằng tiếng Anh.</Text></View>
      <Text style={styles.heroIcon}>✉️</Text>
    </View>

    {!topic ? <View style={[styles.contentLayout, wide && styles.contentLayoutWide]}>
      <View style={styles.mainColumn}>
        <Text style={styles.sectionEyebrow}>CHỌN CHỦ ĐỀ</Text><Text style={styles.sectionTitle}>Bạn muốn viết email nào?</Text>
        <View style={styles.topicGrid}>{writingTopics.map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => chooseTopic(item)} style={({ pressed }) => [styles.topicCard, { width: wide ? '32%' : '100%' }, pressed && styles.pressed]}>
          <View style={styles.topicTop}><Text style={styles.topicCategory}>{item.category}</Text><Text style={[styles.tone, item.tone === 'THÂN MẬT' ? styles.friendly : styles.formal]}>{item.tone}</Text></View>
          <Text style={styles.topicTitle}>{item.title}</Text><Text style={styles.topicSubtitle}>{item.subtitle}</Text>
          <View style={styles.topicFooter}><Text style={styles.topicLevel}>{item.level} · 40–70 từ</Text><Text style={styles.topicArrow}>›</Text></View>
        </Pressable>)}</View>
      </View>
      <PracticeGuide />
    </View> : finished ? <View style={[styles.contentLayout, wide && styles.contentLayoutWide]}>
      <View style={styles.editorColumn}><View style={styles.editorHeader}><Button secondary onPress={chooseAnother}>← Chủ đề</Button><View style={styles.editorHeading}><Text style={styles.sectionEyebrow}>TOEIC WRITING · {topic.level}</Text><Text style={styles.sectionTitle}>{topic.title}</Text></View></View>
        <View style={styles.finishedCard}><Text style={styles.finishedTitle}>Bản nháp đã hoàn thành</Text><Text style={styles.wordCount}>{wordCount} từ</Text><Text style={styles.finishedDraft}>{draft}</Text><Button secondary onPress={() => setFinished(false)}>Chỉnh sửa bài</Button></View>
      </View><PracticeGuide editing />
    </View> : <View style={[styles.contentLayout, wide && styles.contentLayoutWide]}>
      <View style={styles.editorColumn}>
        <View style={styles.editorHeader}><Button secondary onPress={chooseAnother}>← Chủ đề</Button><View style={styles.editorHeading}><Text style={styles.sectionEyebrow}>TOEIC WRITING · {topic.level}</Text><Text style={styles.sectionTitle}>{topic.title}</Text></View></View>
        <View style={styles.editorCard}>
          <NativeTextInput accessibilityLabel="Bài viết tiếng Anh" multiline textAlignVertical="top" value={draft} onChangeText={setDraft} placeholder="Viết email tiếng Anh của bạn ở đây..." placeholderTextColor="#8493AD" style={styles.input} />
          <View style={styles.wordRow}><Text style={styles.wordCount}>{wordCount} từ</Text><Text style={styles.wordTarget}>40–70 từ</Text></View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress}%` }]} /></View>
          <Button onPress={finishWriting} disabled={wordCount < 40}>Hoàn thành bản nháp</Button>
          {wordCount < 40 ? <Text style={styles.validation}>Viết ít nhất 40 từ để hoàn thành bài.</Text> : null}
        </View>
      </View>
      <View style={styles.promptColumn}>
        <View style={styles.promptCard}><View style={styles.topicTop}><Text style={styles.topicCategory}>{topic.category}</Text><Text style={[styles.tone, topic.tone === 'THÂN MẬT' ? styles.friendly : styles.formal]}>{topic.tone}</Text></View>
          <Text style={styles.promptText}>{topic.situation}</Text><Text style={styles.promptLabel}>NGƯỜI NHẬN</Text><Text style={styles.promptRecipient}>{topic.recipient}</Text>
          <Text style={styles.promptLabel}>EMAIL CẦN</Text><Text style={styles.promptText}>{topic.prompt}</Text>
          <Text style={styles.promptLabel}>3 Ý BẮT BUỘC</Text>{topic.required.map((item, index) => <View key={item} style={styles.requiredRow}><Text style={styles.requiredNumber}>{index + 1}</Text><Text style={styles.requiredText}>{item}</Text></View>)}
          <Text style={styles.promptFooter}>✎ 40–70 từ</Text>
        </View>
        <PracticeGuide editing />
      </View>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  screen: { gap: 17, padding: 16, borderRadius: 20, backgroundColor: '#14172B' },
  hero: { minHeight: 132, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 15, padding: 22, borderWidth: 1, borderColor: '#254B70', borderRadius: 19, backgroundColor: '#1A2337' },
  heroCopy: { flex: 1, gap: 8 },
  heroTitle: { color: '#F6FAFF', fontSize: 29, fontWeight: '900' },
  heroText: { maxWidth: 680, color: '#52B5F2', fontSize: 14, lineHeight: 21 },
  heroIcon: { fontSize: 48 },
  contentLayout: { gap: 14 },
  contentLayoutWide: { flexDirection: 'row', alignItems: 'flex-start' },
  mainColumn: { flex: 1, gap: 8 },
  editorColumn: { flex: 1.7, gap: 12 },
  promptColumn: { flex: 1, gap: 12 },
  sectionEyebrow: { color: '#299CE6', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  sectionTitle: { color: '#F4F6FC', fontSize: 20, fontWeight: '850' },
  topicGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 9, marginTop: 5 },
  topicCard: { minHeight: 142, padding: 13, borderWidth: 1, borderColor: '#28335D', borderRadius: 14, backgroundColor: '#1A2034' },
  topicTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  topicCategory: { paddingHorizontal: 8, paddingVertical: 4, overflow: 'hidden', borderRadius: 12, backgroundColor: '#28284D', color: '#DCE5FF', fontSize: 8, fontWeight: '900', letterSpacing: 0.3 },
  tone: { paddingHorizontal: 7, paddingVertical: 4, overflow: 'hidden', borderRadius: 12, fontSize: 8, fontWeight: '900' },
  friendly: { backgroundColor: '#123B38', color: '#39D5A5' },
  formal: { backgroundColor: '#163851', color: '#43BFF3' },
  topicTitle: { marginTop: 10, color: '#F4F6FC', fontSize: 14, fontWeight: '850' },
  topicSubtitle: { marginTop: 3, color: '#39A9F1', fontSize: 11 },
  topicFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 11 },
  topicLevel: { color: '#3DADEB', fontSize: 10, fontWeight: '800' },
  topicArrow: { color: '#39A9F1', fontSize: 20 },
  guide: { flex: 0.8, gap: 12, padding: 15, borderWidth: 1, borderColor: '#28335D', borderRadius: 15, backgroundColor: '#1A2030' },
  guideTitle: { color: '#F4F6FC', fontSize: 16, fontWeight: '850' },
  guideStep: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  guideNumber: { width: 22, height: 22, borderRadius: 11, overflow: 'hidden', backgroundColor: '#203650', color: '#49B6F2', textAlign: 'center', lineHeight: 22, fontSize: 10, fontWeight: '900' },
  guideText: { flex: 1, color: '#D9E2F2', fontSize: 11, lineHeight: 17 },
  aiNotice: { gap: 5, paddingTop: 9, borderTopWidth: 1, borderTopColor: '#2A3456' },
  aiTitle: { color: '#59B9F1', fontSize: 11, fontWeight: '850' },
  aiBody: { color: '#8FA3C0', fontSize: 10, lineHeight: 15 },
  editorHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  editorHeading: { flex: 1, gap: 4 },
  editorCard: { minHeight: 380, gap: 11, padding: 16, borderWidth: 1, borderColor: '#28335D', borderRadius: 15, backgroundColor: '#1A2030' },
  input: { minHeight: 250, padding: 14, borderWidth: 1, borderColor: '#229FE8', borderRadius: 13, color: '#F4F6FC', backgroundColor: '#171A30', fontSize: 15, lineHeight: 23 },
  wordRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  wordCount: { color: '#E8F0FC', fontSize: 12, fontWeight: '800' },
  wordTarget: { color: '#36A8ED', fontSize: 12, fontWeight: '800' },
  progressTrack: { height: 6, overflow: 'hidden', borderRadius: 4, backgroundColor: '#2A3150' },
  progressFill: { height: '100%', borderRadius: 4, backgroundColor: '#1CA8E8' },
  validation: { color: '#8FA3C0', fontSize: 10 },
  promptCard: { gap: 10, padding: 15, borderWidth: 1, borderColor: '#28335D', borderRadius: 15, backgroundColor: '#1A2030' },
  promptText: { color: '#E6ECF8', fontSize: 13, lineHeight: 21 },
  promptLabel: { marginTop: 3, color: '#2FA9EF', fontSize: 9, fontWeight: '900', letterSpacing: 0.6 },
  promptRecipient: { color: '#42B5F2', fontSize: 11, fontWeight: '700' },
  requiredRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  requiredNumber: { width: 20, height: 20, borderRadius: 10, overflow: 'hidden', backgroundColor: '#203650', color: '#49B6F2', textAlign: 'center', lineHeight: 20, fontSize: 9, fontWeight: '900' },
  requiredText: { flex: 1, color: '#E6ECF8', fontSize: 11, lineHeight: 16 },
  promptFooter: { color: '#42B5F2', fontSize: 11, fontWeight: '800' },
  finishedCard: { gap: 12, padding: 16, borderWidth: 1, borderColor: '#28335D', borderRadius: 15, backgroundColor: '#1A2030' },
  finishedTitle: { color: '#F4F6FC', fontSize: 17, fontWeight: '850' },
  finishedDraft: { color: '#DCE5F2', fontSize: 14, lineHeight: 22 },
  button: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 11, borderRadius: 10, backgroundColor: '#118BD4' },
  secondaryButton: { borderWidth: 1, borderColor: '#2D3B68', backgroundColor: '#1B2139' },
  buttonText: { color: '#FFFFFF', fontSize: 11, fontWeight: '850' },
  secondaryButtonText: { color: '#54B9F2' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.72 },
});

import { useEffect, useRef, useState } from 'react';
import { readProgress, writeProgress } from '@/constants/progress-storage';
import { readAuth, writeAuth } from '@/constants/auth-storage';
import { getModeLabel, ModePicker, SkillExercise } from '@/components/skill-exercise';
import { ProfilePanel } from '@/components/profile-panel';
import { WelcomeScreen } from '@/components/welcome-screen';
import { SpeechButton } from '@/components/speech-button';
import { PageIntro } from '@/components/page-intro';
import { QuizPanel, QuizResult } from '@/components/quiz-panel';
import { StatsPanel } from '@/components/stats-panel';
import { NavigationShell } from '@/components/navigation-shell';
import { HomeDashboard } from '@/components/home-dashboard';
import { GrammarPractice } from '@/components/grammar-practice';
import { NotebookForm, StudyMode, createQuizQuestions, dueWords, nextReview, studyModes } from '@/components/study-tools';
import { BrandMark, editorialFont, Icon, LessonTile } from '@/components/visual-ui';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text, TextInput } from '@/components/app-text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiBase, getAllContent, getContent, practiceQuestions as sampleQuestions, sampleGrammar, sampleLessons, sampleWords, } from '@/constants/learning';
import { palette } from '@/constants/design-system';
const colors = {
    background: palette.canvas, ink: palette.ink, muted: palette.muted, accent: palette.brand,
    pale: palette.brandSoft, white: palette.surface, border: palette.line, green: palette.teal,
    mint: palette.tealSoft, orange: palette.amber, peach: palette.amberSoft,
};
const tabs = [
    { key: 'home', label: 'Trang chủ', icon: 'home' },
    { key: 'courses', label: 'Bài học', icon: 'book' },
    { key: 'grammar', label: 'Ngữ pháp', icon: 'book' },
    { key: 'words', label: 'Từ vựng', icon: 'cards' },
    { key: 'practice', label: 'Luyện tập', icon: 'target' },
    { key: 'profile', label: 'Hồ sơ', icon: 'user' },
];
function Action({ label, onPress, secondary = false }) {
    return (<Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, secondary && styles.secondary, pressed && styles.pressed]}>
      <Text style={[styles.actionText, secondary && { color: colors.accent }]}>{label}</Text>
    </Pressable>);
}
function SectionTitle({ children }) {
    return <Text accessibilityRole="header" style={styles.sectionTitle}>{children}</Text>;
}
function WordCard({ word, isReviewed, onToggleReview, isSaved, onSave, onDelete }) {
    const { width } = useWindowDimensions();
    const [revealed, setRevealed] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    return <View style={[styles.wordCard, width >= 1250 ? styles.wordCardThree : width >= 760 && styles.wordCardTwo]}>
      <View style={styles.wordCardHeader}>
        <View style={styles.wordTag}><Text style={styles.wordTagText}>{word.level || 'TỪ VỰNG'} · {word.part_of_speech || 'word'}</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel={isSaved ? 'Bỏ lưu từ' : 'Lưu từ'} accessibilityState={{ selected: isSaved }}
          onPress={onSave} style={[styles.saveIcon, isSaved && styles.savedIcon]}>
          <Icon name="bookmark" color={isSaved ? '#087CC4' : '#64748B'} size={20} />
        </Pressable>
      </View>
      <View style={styles.wordHeading}>
        <View style={styles.flex}><Text accessibilityRole="header" style={styles.wordTitle}>{word.word}</Text>
          {word.phonetic ? <Text style={styles.phonetic}>{word.phonetic}</Text> : null}</View>
        <SpeechButton text={word.word} label={'Phát âm ' + word.word} />
      </View>
      <View style={styles.meaningBlock}><Text style={styles.cardKicker}>NGHĨA TIẾNG VIỆT</Text>
        <Text style={styles.meaningText}>{word.meaning_vi}</Text></View>
      {word.example_en ? <View style={styles.exampleBlock}>
        <View style={styles.wordHeading}><Text style={[styles.cardKicker, styles.flex]}>VÍ DỤ</Text>
          <SpeechButton text={word.example_en} label="Phát âm câu ví dụ" /></View>
        <Text style={styles.exampleText}>{word.example_en}</Text>
        {revealed && word.example_vi ? <Text style={styles.muted}>{word.example_vi}</Text> : null}
        {word.example_vi ? <Text accessibilityRole="button" onPress={() => setRevealed(value => !value)} style={styles.inlineLink}>
          {revealed ? 'Ẩn bản dịch' : 'Xem bản dịch'}
        </Text> : null}
      </View> : null}
      <View style={styles.wordFooter}>
        <Pressable accessibilityRole="checkbox" accessibilityLabel={'Đã ôn ' + word.word}
          accessibilityState={{ checked: isReviewed }} onPress={onToggleReview}
          style={({ pressed }) => [styles.reviewToggle, isReviewed && styles.reviewToggleActive, pressed && styles.pressed]}>
          <Icon name="reviewed" size={27} color={isReviewed ? '#16804B' : '#8294A8'} />
        </Pressable>
        {onDelete ? <Pressable accessibilityRole="button" onPress={() => { if (confirmDelete) { onDelete(); } else { setConfirmDelete(true); } }}>
          <Text style={styles.deleteText}>{confirmDelete ? 'Xác nhận xóa' : 'Xóa'}</Text></Pressable> : null}
        {confirmDelete ? <Text accessibilityRole="button" onPress={() => setConfirmDelete(false)} style={styles.inlineLink}>Hủy</Text> : null}
      </View>
    </View>;
}

function LessonCard({ lesson, onPress, index = 0 }) {
    return <LessonTile lesson={lesson} index={index} onPress={onPress}/>;
}
export default function LearningApp() {
    const { width } = useWindowDimensions();
    const wide = width >= 760;
    const scrollRef = useRef(null);
    const pageHistory = useRef([]);
    const sessionStartedAt = useRef(Date.now());
    const [tab, setTab] = useState('home');
    const [detail, setDetail] = useState(null);
    const [lessons, setLessons] = useState(sampleLessons);
    const [words, setWords] = useState(sampleWords);
    const [grammar, setGrammar] = useState(sampleGrammar);
    const [source, setSource] = useState(apiBase ? 'loading' : 'sample');
    const [reload, setReload] = useState(0);
    const [query, setQuery] = useState('');
    const [level, setLevel] = useState('All');
    const [initialProgress] = useState(readProgress);
    const [reviewed, setReviewed] = useState(initialProgress.reviewed);
    const [saved, setSaved] = useState(initialProgress.saved);
    const [goal, setGoal] = useState(initialProgress.goal);
    const [profileName, setProfileName] = useState(initialProgress.name);
    const [profileLevel, setProfileLevel] = useState(initialProgress.level);
    const [account, setAccount] = useState(null);
    const [authToken, setAuthToken] = useState(null);
    const [authLoading, setAuthLoading] = useState(() => Boolean(readAuth()?.token && apiBase));
    const [sessions, setSessions] = useState(initialProgress.sessions);
    const [completedQuizzes, setCompletedQuizzes] = useState(initialProgress.completedQuizzes);
    const [customWords, setCustomWords] = useState(initialProgress.customWords);
    const [reviewSchedule, setReviewSchedule] = useState(initialProgress.reviewSchedule);
    const [showNotebookForm, setShowNotebookForm] = useState(false);
    const [notebookOnly, setNotebookOnly] = useState(false);
    const [practiceView, setPracticeView] = useState(false);
    const [practiceWords, setPracticeWords] = useState(null);
    const [studyRevision, setStudyRevision] = useState(0);
    const [savedOnly, setSavedOnly] = useState(false);
    const [visibleWordCount, setVisibleWordCount] = useState(20);
    const [exerciseMode, setExerciseMode] = useState('quiz');
    const [questionIndex, setQuestionIndex] = useState(0);
    const [selected, setSelected] = useState('');
    const [correct, setCorrect] = useState(0);
    const [finished, setFinished] = useState(false);
    const [currentQuestions, setCurrentQuestions] = useState(sampleQuestions);
    useEffect(() => {
        const storedAuth = readAuth();
        if (!storedAuth?.token || !apiBase) return;
        let active = true;
        fetch(apiBase + '/me', { headers: { Accept: 'application/json', Authorization: 'Bearer ' + storedAuth.token } })
            .then(async response => {
                if (!response.ok) throw new Error('Phiên đăng nhập đã hết hạn.');
                const user = await response.json();
                if (active) {
                    setAccount(user);
                    setAuthToken(storedAuth.token);
                    setProfileName(user.name);
                }
            })
            .catch(() => { if (active) writeAuth(null); })
            .finally(() => { if (active) setAuthLoading(false); });
        return () => { active = false; };
    }, []);
    async function authenticate({ mode, name, email, password }) {
        if (!apiBase) throw new Error('Chưa cấu hình máy chủ API cho Fluently.');
        let response;
        try {
            response = await fetch(apiBase + (mode === 'register' ? '/register' : '/login'), {
                method: 'POST',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify(mode === 'register'
                    ? { name, email, password, password_confirmation: password, device_name: 'Fluently mobile' }
                    : { email, password, device_name: 'Fluently mobile' }),
            });
        } catch {
            throw new Error('Không kết nối được máy chủ. Kiểm tra mạng và địa chỉ API.');
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            const firstError = data.errors && Object.values(data.errors).flat()[0];
            throw new Error(firstError || data.message || 'Thông tin đăng nhập không hợp lệ.');
        }
        const nextAccount = data.user;
        setAccount(nextAccount);
        setAuthToken(data.token);
        setProfileName(nextAccount.name);
        writeAuth({ token: data.token });
    }
    async function logout() {
        const token = authToken;
        try {
            if (apiBase && token) await fetch(apiBase + '/logout', { method: 'POST', headers: { Accept: 'application/json', Authorization: 'Bearer ' + token } });
        } catch {
            // Clear this device's session even when the server is unreachable.
        } finally {
            setAccount(null);
            setAuthToken(null);
            writeAuth(null);
        }
    }
    useEffect(() => {
        setCurrentQuestions(createQuizQuestions(practiceWords ?? [...words, ...customWords]));
        setQuestionIndex(0);
        setSelected('');
        setCorrect(0);
        setFinished(false);
    }, [words, customWords, practiceWords]);
    const [lessonWords, setLessonWords] = useState(null);
    const [lessonGrammar, setLessonGrammar] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState('');
    useEffect(() => {
        writeProgress({ name: profileName, level: profileLevel, sessions, reviewed, saved, goal, completedQuizzes, customWords, reviewSchedule });
    }, [profileName, profileLevel, sessions, reviewed, saved, goal, completedQuizzes, customWords, reviewSchedule]);
    useEffect(() => {
        if (!apiBase) {
            return;
        }
        let active = true;
        setSource('loading');
        Promise.all([
            getAllContent('/lessons'),
            getAllContent('/vocabularies'),
            getAllContent('/grammar-lessons'),
        ]).then(([lessonData, wordData, grammarData]) => {
            if (!active) {
                return;
            }
            setLessons(lessonData);
            setWords(wordData);
            setGrammar(grammarData);
            setSource('live');
        }).catch(() => { if (active) {
            setSource('sample');
        } });
        return () => { active = false; };
    }, [reload]);
    useEffect(() => {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        setLessonWords(null);
        setLessonGrammar([]);
        setDetailError('');
        setDetailLoading(false);
        if (!detail || detail.kind !== 'lesson' || detail.item.id < 0) {
            return;
        }
        let active = true;
        setDetailLoading(true);
        getContent('/lessons/' + detail.item.id + '/content')
            .then(data => { if (active) {
            setLessonWords(data.vocabularies);
            setLessonGrammar(data.grammar_lessons);
        } })
            .catch(() => { if (active) {
            setDetailError('Không tải được nội dung bài học.');
        } })
            .finally(() => { if (active) {
            setDetailLoading(false);
        } });
        return () => { active = false; };
    }, [detail]);
    function rememberPage() {
        pageHistory.current.push({ tab, detail, practiceView, exerciseMode, practiceWords, query, level, savedOnly, notebookOnly, visibleWordCount });
    }
    function openDetail(item) {
        rememberPage();
        setDetail(item);
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
    function goBack() {
        const previous = pageHistory.current.pop();
        if (!previous) {
            navigate('home', false);
            return;
        }
        setTab(previous.tab);
        setDetail(previous.detail);
        setPracticeView(previous.practiceView);
        setExerciseMode(previous.exerciseMode);
        setPracticeWords(previous.practiceWords);
        setQuery(previous.query);
        setLevel(previous.level);
        setSavedOnly(previous.savedOnly);
        setNotebookOnly(previous.notebookOnly);
        setVisibleWordCount(previous.visibleWordCount);
        setShowNotebookForm(false);
        setStudyRevision(value => value + 1);
        resetPractice();
        scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
    function navigate(next, remember = true) {
        if (remember && (next !== tab || detail || practiceView)) { rememberPage(); }
        setPracticeView(false);
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        setDetail(null);
        setTab(next);
        setQuery('');
        setSavedOnly(false);
        setVisibleWordCount(20);
        setNotebookOnly(false);
        setShowNotebookForm(false);
        setPracticeWords(null);
    }
    function addCustomWord(word) {
        if (customWords.some(item => item.word.toLocaleLowerCase() === word.word.toLocaleLowerCase())) { return false; }
        setCustomWords(previous => [...previous, { ...word, id: -Date.now() }]);
        setNotebookOnly(true);
        setSavedOnly(false);
        setQuery('');
        return true;
    }
    function deleteCustomWord(id) {
        setCustomWords(previous => previous.filter(word => word.id !== id));
        setSaved(previous => previous.filter(value => value !== id));
        setReviewed(previous => previous.filter(value => value !== id));
        setReviewSchedule(previous => { const next = { ...previous }; delete next[id]; return next; });
    }
    function rateReview(id, remembered) {
        markReviewed(id);
        setReviewSchedule(previous => ({ ...previous, [id]: nextReview(previous[id], remembered) }));
    }
    function recordSession(label, score) {
        const completedAt = Date.now();
        const durationSeconds = Math.max(0, Math.round((completedAt - sessionStartedAt.current) / 1000));
        sessionStartedAt.current = completedAt;
        setSessions(previous => [{ completedAt: new Date(completedAt).toISOString(), label, score, durationSeconds }, ...previous]);
    }
    function toggleSaved(id) {
        setSaved(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
    }
    function toggleReviewed(id) {
        setReviewed(previous => previous.includes(id) ? previous.filter(value => value !== id) : [...previous, id]);
    }
    function markReviewed(id) {
        setReviewed(previous => previous.includes(id) ? previous : [...previous, id]);
    }
    function openPractice(mode) {
        sessionStartedAt.current = Date.now();
        setStudyRevision(value => value + 1);
        setExerciseMode(mode);
        resetPractice();
        rememberPage();
        navigate('practice', false);
        setPracticeView(true);
    }
    function resetPractice() {
        sessionStartedAt.current = Date.now();
        setQuestionIndex(0);
        setSelected('');
        setCorrect(0);
        setFinished(false);
    }
    function choose(option) {
        if (selected) {
            return;
        }
        setSelected(option);
        if (option === currentQuestions[questionIndex].answer) {
            setCorrect(value => value + 1);
            if (currentQuestions[questionIndex].wordId !== undefined) { markReviewed(currentQuestions[questionIndex].wordId); }
        }
    }
    const question = currentQuestions[questionIndex];
    const allWords = [...words, ...customWords];
    const filteredWords = allWords.filter(word => (!notebookOnly || customWords.some(item => item.id === word.id)) && (!savedOnly || saved.includes(word.id)) &&
        [word.word, word.meaning_vi, word.topic].join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    const filteredLessons = lessons.filter(lesson => (level === 'All' || lesson.level === level) &&
        (lesson.title + ' ' + (lesson.description ?? '')).toLocaleLowerCase().includes(query.toLocaleLowerCase()));
    if (authLoading) {
        return <SafeAreaView style={styles.authLoading} edges={['top', 'bottom']}><ActivityIndicator size="large" color={colors.accent} /><Text style={styles.authLoadingText}>Đang kiểm tra tài khoản…</Text></SafeAreaView>;
    }
    if (!account) {
        return <WelcomeScreen onAuthenticate={authenticate} />;
    }
    return (<SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <NavigationShell tab={tab} name={profileName} savedCount={saved.length}
        onNavigate={key => {
          if (key === 'badges') { openPractice('badges'); }
          else if (key === 'stats') { navigate('stats'); }
          else { navigate(key); }
        }}>
          <ScrollView ref={scrollRef} style={styles.pageScroll} contentContainerStyle={[styles.scroll, width >= 1100 && { padding: 24, paddingBottom: 32 }, tab !== 'home' && tab !== 'words' && !detail && { maxWidth: 1100 }]} keyboardShouldPersistTaps="handled">
            {(tab !== 'home' || detail) ? <Pressable accessibilityRole="button" accessibilityLabel="Quay lại trang trước" onPress={goBack} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Icon name="arrow" size={18} color="#087CC4" style={styles.backArrow} /><Text style={styles.backText}>Quay lại</Text>
            </Pressable> : null}
            {detail ? <View style={styles.stack}>
              <PageIntro icon="book" eyebrow={detail.kind === 'lesson' ? (detail.item.level || '') + ' · BÀI HỌC' : 'NGỮ PHÁP'} title={detail.item.title} description={detail.kind === 'lesson' ? detail.item.description : undefined} />
              {detail.kind === 'lesson' ? <>
                
                
                <SectionTitle>Từ vựng trong bài</SectionTitle>
                {detailLoading ? <ActivityIndicator color={colors.accent}/> : null}
                {detailError ? <Text style={styles.muted}>{detailError}</Text> : null}
                <View style={[styles.wordGrid, wide && styles.wordGridWide]}>{(detail.item.id < 0 ? sampleWords : lessonWords ?? []).map(word => <WordCard key={word.id} word={word} isSaved={saved.includes(word.id)} onSave={() => toggleSaved(word.id)} isReviewed={reviewed.includes(word.id)} onToggleReview={() => toggleReviewed(word.id)}/>)}</View>
                {(detail.item.id < 0 ? sampleGrammar : lessonGrammar).length > 0 ? <SectionTitle>Ngữ pháp trong bài</SectionTitle> : null}
                {(detail.item.id < 0 ? sampleGrammar : lessonGrammar).map(item => <Pressable key={item.id} style={styles.card} onPress={() => openDetail({ kind: 'grammar', item })}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.muted}>{item.explanation ?? item.content}</Text>
                </Pressable>)}
                <Action label="Luyện bài học này" onPress={() => { openPractice('quiz'); setPracticeWords(detail.item.id < 0 ? sampleWords : (lessonWords ?? [])); }}/>
              </> : <>
                
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{detail.item.structure ?? detail.item.formula}</Text>
                  <Text style={styles.body}>{detail.item.explanation ?? detail.item.rule ?? detail.item.content}</Text>
                  {Array.isArray(detail.item.examples) ? detail.item.examples.map((example, index) => <Text key={index} style={styles.muted}>{String(example)}</Text>) : null}
                  {detail.item.note ? <Text style={styles.muted}>Ghi chú: {detail.item.note}</Text> : null}
                </View>
                <GrammarPractice item={detail.item} onComplete={recordSession} />
              </>}
            </View> : null}
            {!detail && tab === 'home' ? <HomeDashboard name={profileName} level={profileLevel} desktop={width >= 1280} lessons={lessons} grammar={grammar} onGrammar={item => item ? openDetail({ kind: 'grammar', item }) : navigate('grammar')} onAddWord={() => { navigate('words'); setShowNotebookForm(true); }} words={allWords} savedCount={saved.length} reviewed={reviewed.length} goal={goal} sessions={sessions} wide={wide} source={source} configured={Boolean(apiBase)} dueCount={dueWords(allWords, reviewSchedule).length} onPractice={openPractice} onCourses={() => navigate('courses')} onProfile={() => navigate('stats')} onLesson={item => openDetail({ kind: 'lesson', item })} onReload={() => setReload(value => value + 1)}/> : null}
            {!detail && tab === 'courses' ? <View style={styles.stack}>
              <PageIntro icon="book" eyebrow="THƯ VIỆN" title="Bộ chủ đề từ vựng" description="Học từ mới theo chủ đề và trình độ." tint="#6841B8" background="#F0E9FF" />
              <View style={styles.searchBox}><Icon name="search" size={20} color="#6B7788"/>
                <TextInput accessibilityLabel="Tìm bài học" placeholder="Tìm bài học..." value={query} onChangeText={setQuery} style={styles.searchInput}/>
              </View>
              <View style={styles.chips}>
                {['All', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(value => <Pressable key={value} onPress={() => setLevel(value)} style={[styles.chip, level === value && styles.activeItem]}>
                    <Text style={[styles.chipText, level === value && styles.activeText]}>{value === 'All' ? 'Tất cả' : value}</Text>
                  </Pressable>)}
              </View>
              <View style={[styles.libraryGrid, wide && styles.libraryGridWide]}>
                {filteredLessons.map((lesson, index) => <View key={lesson.id} style={wide && styles.libraryItem}>
                  <LessonCard lesson={lesson} index={index} onPress={() => openDetail({ kind: 'lesson', item: lesson })}/>
                </View>)}
              </View>
              {filteredLessons.length === 0 ? <Text style={styles.muted}>Không tìm thấy bài học.</Text> : null}
            </View> : null}
            {!detail && tab === 'grammar' ? <View style={styles.stack}>
              <PageIntro icon="book" eyebrow="A1 → C2 · NGỮ PHÁP TOEIC" title="Ngữ pháp" description="Chọn cấu trúc để xem công thức, giải thích và ví dụ." tint="#9A5700" background="#FFF0DC" />
              {grammar.map(item => <Pressable key={item.id} style={styles.card} onPress={() => openDetail({ kind: 'grammar', item })}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.muted}>{item.structure ?? item.formula}</Text>
                <Text style={styles.muted}>{item.explanation ?? item.rule ?? item.content}</Text>
              </Pressable>)}
              {grammar.length === 0 ? <Text style={styles.muted}>Chưa có bài ngữ pháp.</Text> : null}
            </View> : null}
            {!detail && tab === 'words' ? <View style={styles.stack}>
              <PageIntro icon="cards" eyebrow="TỪ ĐIỂN CÁ NHÂN" title="Từ vựng" description="Nghe phát âm, đọc ví dụ và đánh dấu từ đã ôn." tint="#187847" background="#E4F6EC" />
              <View style={styles.searchBox}><Icon name="search" size={20} color="#6B7788"/>
                <TextInput accessibilityLabel="Tìm từ vựng" placeholder="Tìm từ tiếng Anh hoặc tiếng Việt..." value={query} onChangeText={value => { setQuery(value); setVisibleWordCount(20); }} style={styles.searchInput}/>
              </View>
              <View style={styles.row}>
                <Action label={savedOnly ? 'Hiện tất cả từ' : 'Từ đã lưu'} secondary onPress={() => { setSavedOnly(value => !value); setNotebookOnly(false); }}/>
                <Action label={notebookOnly ? 'Hiện thư viện' : 'Sổ cá nhân'} secondary onPress={() => { setNotebookOnly(value => !value); setSavedOnly(false); }}/>
                <Action label="+ Thêm từ" onPress={() => setShowNotebookForm(value => !value)}/>
              </View>
              {showNotebookForm ? <NotebookForm onAdd={addCustomWord} onClose={() => setShowNotebookForm(false)} /> : null}
              <Text style={styles.small}>{filteredWords.length} từ vựng</Text>
              <View style={[styles.wordGrid, wide && styles.wordGridWide]}>{filteredWords.slice(0, visibleWordCount).map(word => <WordCard key={word.id} word={word} isSaved={saved.includes(word.id)} onSave={() => toggleSaved(word.id)} isReviewed={reviewed.includes(word.id)} onToggleReview={() => toggleReviewed(word.id)} onDelete={customWords.some(item => item.id === word.id) ? () => deleteCustomWord(word.id) : undefined}/>)}</View>
              {filteredWords.length === 0 ? <Text style={styles.muted}>Không tìm thấy từ vựng.</Text> : null}
              {filteredWords.length > visibleWordCount ? <Action label="Xem thêm từ vựng" secondary onPress={() => setVisibleWordCount(value => value + 20)}/> : null}
            </View> : null}
            {!detail && tab === 'practice' ? <View style={styles.stack}>
              {practiceView ? <>
                <PageIntro icon="target" eyebrow="PHÒNG LUYỆN" title={getModeLabel(exerciseMode)} description="Hoàn thành bài luyện và theo dõi tiến độ của bạn." tint="#9A5700" background="#FFF0DC" />
              </> : <PageIntro icon="target" eyebrow="PHÒNG LUYỆN" title="Luyện tập" description="Chọn kỹ năng bạn muốn luyện hôm nay." tint="#9A5700" background="#FFF0DC" />}
              {!practiceView ? <ModePicker mode={null} onChange={openPractice} /> : null}
              {practiceView ? <>
              {studyModes.includes(exerciseMode) ? <StudyMode key={exerciseMode + ':' + studyRevision} mode={exerciseMode}
                words={practiceWords ?? allWords} schedule={reviewSchedule} sessions={sessions} goal={goal} reviewed={reviewed}
                onRate={rateReview} onReview={markReviewed} onComplete={recordSession} onGoalChange={setGoal}
                onOpen={openPractice} onRestart={() => { sessionStartedAt.current = Date.now(); setStudyRevision(value => value + 1); }} /> : exerciseMode !== 'quiz' ? <SkillExercise key={exerciseMode} mode={exerciseMode} words={practiceWords ?? allWords} onReview={markReviewed} onComplete={() => recordSession(exerciseMode === 'cards' ? 'Flashcard' : exerciseMode === 'writing' ? 'Luyện viết' : 'Luyện nói')}/> : !question && exerciseMode === 'quiz' ? <View style={styles.card}><Text style={styles.muted}>Cần ít nhất ba từ có nghĩa khác nhau để tạo câu hỏi.</Text></View> : finished ? <QuizResult score={correct} total={currentQuestions.length} onRestart={() => {
                setCurrentQuestions(createQuizQuestions(practiceWords ?? allWords));
                resetPractice();
              }} /> : <QuizPanel question={question} index={questionIndex} total={currentQuestions.length}
                selected={selected} onChoose={choose} onNext={() => {
                  if (questionIndex + 1 === currentQuestions.length) {
                    setFinished(true);
                    setCompletedQuizzes(value => value + 1);
                    recordSession('Trắc nghiệm', correct + ' / ' + currentQuestions.length);
                  } else {
                    setQuestionIndex(value => value + 1);
                    setSelected('');
                  }
                }} />}</> : null}
            </View> : null}
            {!detail && tab === 'stats' ? <StatsPanel sessions={sessions} reviewedCount={reviewed.length} savedCount={saved.length} totalWords={allWords.length} onBadges={() => openPractice('badges')} /> : null}
            {!detail && tab === 'profile' ? <ProfilePanel name={profileName} level={profileLevel} goal={goal} reviewedCount={reviewed.length} savedCount={saved.length} sessions={sessions} account={account} onLogout={logout} onSave={(name, nextLevel, nextGoal) => { setProfileName(name); setProfileLevel(nextLevel); setGoal(nextGoal); }} onWords={() => { navigate('words'); setSavedOnly(true); }} onClearHistory={() => setSessions([])}/> : null}
                    </ScrollView>
      </NavigationShell>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    authLoading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: palette.canvas },
    authLoadingText: { color: '#64748B', fontSize: 14 },
    backButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 11, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line },
    backArrow: { transform: [{ rotate: '180deg' }] },
    backText: { color: palette.brandStrong, fontSize: 12, fontWeight: '700' },
    wordGrid: { gap: 14 },
    wordGridWide: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch' },
    wordCard: { width: '100%', backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 17, padding: 17, gap: 12, shadowColor: '#17324D', shadowOpacity: 0.045, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    wordCardTwo: { width: '49%' },
    wordCardThree: { width: '32.3%' },
    wordCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    wordTag: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20, backgroundColor: palette.brandSoft },
    wordTagText: { color: palette.brandStrong, fontSize: 10, fontWeight: '800' },
    wordHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    phonetic: { color: palette.muted, fontSize: 12, marginTop: 3 },
    meaningBlock: { backgroundColor: palette.brandSoft, borderRadius: 12, padding: 12, gap: 4 },
    cardKicker: { color: '#5F7E91', fontSize: 9, fontWeight: '800', letterSpacing: 0.9 },
    meaningText: { color: palette.ink, fontSize: 15, fontWeight: '700' },
    exampleBlock: { backgroundColor: palette.surfaceSoft, borderRadius: 12, padding: 12, gap: 6 },
    exampleText: { color: palette.text, fontSize: 13, lineHeight: 20 },
    inlineLink: { color: palette.brand, fontSize: 12, fontWeight: '700' },
    wordFooter: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 'auto' },
    reviewToggle: { width: 39, height: 39, marginLeft: 'auto', borderRadius: 13, borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surfaceSoft },
    reviewToggleActive: { backgroundColor: '#E0F6E9', borderColor: '#A7DCC0' },
    reviewCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#94A3B8', alignItems: 'center', justifyContent: 'center' },
    reviewCircleActive: { backgroundColor: '#22A650', borderColor: '#22A650' },
    reviewCheck: { color: '#94A3B8', fontSize: 14, fontWeight: '800', lineHeight: 17 },
    reviewCheckActive: { color: '#FFFFFF' },
    reviewText: { color: '#187847', fontWeight: '700', fontSize: 13 },
    deleteText: { color: '#B42318', fontSize: 14, fontWeight: '700' },
    savedIcon: { backgroundColor: palette.brandSoft },

    saveIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: palette.brandSoft, alignItems: 'center', justifyContent: 'center' },
    searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13, backgroundColor: palette.surface, borderRadius: 12, borderWidth: 1, borderColor: palette.line },
    searchInput: { flex: 1, minHeight: 46, fontSize: 13, color: palette.ink },
    libraryGrid: { gap: 12 },
    libraryGridWide: { flexDirection: 'row', flexWrap: 'wrap' },
    libraryItem: { flexBasis: '47%', flexGrow: 1 },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerCaption: { fontSize: 15, fontWeight: '700', color: palette.muted },
    navIconWrap: { width: 46, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
    safe: { flex: 1, backgroundColor: colors.background },
    pageScroll: { flex: 1, minWidth: 0, width: '100%' },
    shell: { flex: 1 },
    shellWide: { flexDirection: 'row', maxWidth: 1440, alignSelf: 'center', width: '100%' },
    sidebar: { width: 220, padding: 20, gap: 12, borderRightWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
    sideItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14 },
    main: { flex: 1, minWidth: 0 },
    scroll: { padding: 18, paddingBottom: 42, gap: 17, maxWidth: 1280, width: '100%', alignSelf: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    brand: { fontFamily: editorialFont, fontSize: 27, fontWeight: '700', color: colors.accent, letterSpacing: -1 },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.pale, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: colors.accent, fontWeight: '800', fontSize: 20 },
    stack: { gap: 14 },
    pageTitle: { color: colors.ink, fontFamily: editorialFont, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
    sectionTitle: { fontFamily: editorialFont, fontSize: 21, fontWeight: '800', color: colors.ink },
    body: { fontSize: 14, lineHeight: 21, color: colors.ink },
    muted: { fontSize: 12, lineHeight: 18, color: colors.muted },
    small: { fontSize: 10, lineHeight: 15, color: colors.muted },
    eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.1, color: colors.accent },
    action: { backgroundColor: colors.accent, paddingHorizontal: 15, paddingVertical: 11, borderRadius: 11, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
    secondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
    actionText: { fontSize: 12, fontWeight: '700', color: colors.white },
    pressed: { opacity: 0.75 },
    metrics: { flexDirection: 'row', gap: 12 },
    metric: { flex: 1, padding: 16, borderRadius: 18, gap: 4 },
    metricValue: { fontSize: 23, fontWeight: '800' },
    metricLabel: { color: colors.ink, fontSize: 13 },
    cardsGrid: { gap: 12 },
    cardsGridWide: { flexDirection: 'row', alignItems: 'stretch' },
    gridItem: { flex: 1 },
    card: { backgroundColor: colors.white, borderRadius: 17, padding: 17, borderWidth: 1, borderColor: colors.border, gap: 10, flexGrow: 1, shadowColor: '#17324D', shadowOpacity: 0.045, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
    flex: { flex: 1 },
    lessonIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.pale, alignItems: 'center', justifyContent: 'center' },
    lessonIconText: { fontSize: 24, color: colors.accent },
    cardTitle: { fontFamily: editorialFont, fontSize: 19, fontWeight: '800', color: colors.ink },
    wordTitle: { fontFamily: editorialFont, fontSize: 24, fontWeight: '800', color: colors.ink },
    chevron: { fontSize: 25, color: colors.accent },
    input: { backgroundColor: colors.white, borderColor: colors.border, borderWidth: 1, borderRadius: 11, padding: 12, fontSize: 14, color: colors.ink },
    chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
    chip: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
    chipText: { color: colors.muted, fontWeight: '600' },
    activeItem: { backgroundColor: colors.pale },
    activeText: { color: colors.accent, fontWeight: '700' },
    bottomNav: { flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderColor: colors.border, paddingVertical: 9 },
    navItem: { flex: 1, alignItems: 'center', gap: 3 },
    navIcon: { fontSize: 23, color: colors.muted },
    navLabel: { fontSize: 11, color: colors.muted },
    progressTrack: { height: 8, borderRadius: 8, backgroundColor: colors.pale, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 8 },
    option: { padding: 14, borderRadius: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background },
});

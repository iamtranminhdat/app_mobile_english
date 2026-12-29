<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Lộ trình học · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/learner.css') }}">
</head>
<body>
<main class="learn-shell">
    <header class="learn-header"><a class="learn-brand" href="{{ route('learn.index') }}">Lingua<span>Step</span></a><a href="{{ route('account') }}">Tài khoản</a></header>
    <section class="learn-hero"><p class="eyebrow">LỘ TRÌNH CỦA BẠN</p><h1>Học tiếng Anh từng bước</h1><p>Chọn cấp độ phù hợp, học nội dung bài rồi luyện tập bằng quiz.</p>
        <div class="learn-shortcuts"><a href="{{ route('learn.vocabularies') }}">Thẻ từ vựng</a><a href="{{ route('learn.vocabularies', ['due' => 1]) }}">Từ cần ôn <b id="due-count">…</b></a></div>
    </section>
    <div id="learn-status" class="learn-notice">Đang tải lộ trình…</div>
    <div id="lesson-levels"></div>
    <section class="learn-history"><h2>Lần học gần đây</h2><div id="quiz-history"></div></section>
</main>
<script src="{{ asset('js/admin.js') }}"></script>
<script>
async function loadLearningPath() {
    const status = document.getElementById('learn-status');
    if (!Auth.token) { location.href = '/login'; return; }
    try {
        const [lessons, progress, history] = await Promise.all([
            api('/lessons'), api('/me/vocabulary-progress'), api('/me/quiz-attempts')
        ]);
        document.getElementById('due-count').textContent = Number(progress.due || 0).toLocaleString('vi-VN');
        const levels = [...new Set((lessons.data || []).map((lesson) => lesson.level))];
        document.getElementById('lesson-levels').innerHTML = levels.map((level) => {
            const items = lessons.data.filter((lesson) => lesson.level === level);
            return `<section class="level-section"><div class="level-heading"><span>${esc(level)}</span><h2>${esc(levelName(level))}</h2><small>${items.length} bài học</small></div><div class="lesson-grid">${items.map((lesson, index) => `
                <a class="lesson-card" href="/learn/lessons/${lesson.id}"><span class="lesson-number">BÀI ${String(index + 1).padStart(2, '0')}</span><h3>${esc(lesson.title)}</h3><p>${esc(lesson.description || 'Học từ vựng, ngữ pháp và luyện tập.')}</p><div class="lesson-meta"><span>${lesson.vocabularies_count || 0} từ</span><span>${lesson.grammar_lessons_count || 0} điểm ngữ pháp</span></div><strong>Mở bài học →</strong></a>`).join('')}</div></section>`;
        }).join('') || '<div class="learn-notice">Chưa có bài học được xuất bản.</div>';
        const recent = (history.data || []).slice(0, 5);
        document.getElementById('quiz-history').innerHTML = recent.length ? recent.map((attempt) => `<div class="history-row"><span>${esc(attempt.lesson?.title || 'Bài học')}</span><strong>${attempt.score_percent === null ? 'Đang chờ đánh giá' : `${attempt.score_percent}%`}</strong><time>${new Date(attempt.completed_at).toLocaleDateString('vi-VN')}</time></div>`).join('') : '<p class="muted">Hoàn thành quiz đầu tiên để xem kết quả ở đây.</p>';
        status.hidden = true;
    } catch (error) {
        status.textContent = error.message || 'Không tải được lộ trình học.';
    }
}
function levelName(level) { return ({A1:'Cơ bản', A2:'Sơ cấp', B1:'Trung cấp', B2:'Trên trung cấp', C1:'Nâng cao', C2:'Thành thạo'})[level] || 'Cấp độ ' + level; }
loadLearningPath();
</script>
</body></html>

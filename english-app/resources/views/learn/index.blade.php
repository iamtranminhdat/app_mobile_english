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
    <section class="learn-hero"><p class="eyebrow">LỘ TRÌNH CỦA BẠN</p><h1>Học tiếng Anh qua truyện</h1><p>Đọc truyện ngắn theo cấp độ, luyện nghe nói viết và thử sức với đề TOEIC.</p>
        <div class="learn-shortcuts"><a href="{{ route('learn.stories') }}">Đọc truyện tiếng Anh</a><a href="{{ route('learn.vocabularies') }}">Thẻ từ vựng</a><a href="{{ route('learn.practice') }}">Luyện nghe, viết, nói</a><a href="{{ route('learn.toeic') }}">Luyện đề TOEIC</a></div>
    </section>
    <div id="learn-status" class="learn-notice">Đang tải lộ trình…</div>
    <section class="level-section"><div class="level-heading"><span>📖</span><h2>Truyện tiếng Anh</h2><small>Đọc và làm câu hỏi</small></div><div class="lesson-grid"><a class="lesson-card" href="{{ route('learn.stories') }}?story=lost-wallet"><span class="lesson-number">A1 · TRUYỆN NGẮN</span><h3>The Lost Wallet</h3><p>Minh tìm thấy một chiếc ví trên đường đến trường.</p><strong>Đọc truyện →</strong></a><a class="lesson-card" href="{{ route('learn.stories') }}?story=rainy-day"><span class="lesson-number">A1 · TRUYỆN NGẮN</span><h3>A Rainy Day</h3><p>Anna thay đổi kế hoạch khi trời bất ngờ đổ mưa.</p><strong>Đọc truyện →</strong></a><a class="lesson-card" href="{{ route('learn.stories') }}?story=first-day"><span class="lesson-number">A2 · TRUYỆN NGẮN</span><h3>Leo’s First Day at Work</h3><p>Leo gặp đồng nghiệp mới trong ngày đầu đi làm.</p><strong>Đọc truyện →</strong></a></div></section>
    <section class="learn-history"><h2>Lần học gần đây</h2><div id="quiz-history"></div></section>
</main>
<script src="{{ asset('js/admin.js') }}"></script>
<script>
async function loadLearningPath() {
    const status = document.getElementById('learn-status');
    if (!Auth.token) { location.href = '/login'; return; }
    try {
        const history = await api('/me/quiz-attempts');
        const recent = (history.data || []).slice(0, 5);
        document.getElementById('quiz-history').innerHTML = recent.length ? recent.map((attempt) => `<div class="history-row"><span>${esc(attempt.lesson?.title || 'Bài học')}</span><strong>${attempt.score_percent === null ? 'Đang chờ đánh giá' : `${attempt.score_percent}%`}</strong><time>${new Date(attempt.completed_at).toLocaleDateString('vi-VN')}</time></div>`).join('') : '<p class="muted">Hoàn thành quiz đầu tiên để xem kết quả ở đây.</p>';
        status.hidden = true;
    } catch (error) {
        status.textContent = error.message || 'Không tải được lộ trình học.';
    }
}
loadLearningPath();
</script>
</body></html>

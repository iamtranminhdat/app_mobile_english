<x-layouts.admin title="Dashboard">
<div class="dashboard-welcome">
    <div>
        <div class="page-kicker">LINGUASTEP · TRUNG TÂM QUẢN TRỊ</div>
        <h1>Tổng quan</h1>
        <p>Theo dõi nội dung học tập và hoạt động của học viên.</p>
    </div>
    <a href="{{ route('admin.lessons.index') }}" class="button">Quản lý bài học <span aria-hidden="true">→</span></a>
</div>

<section class="dashboard-stats" id="dashboard-stats" aria-label="Số liệu tổng quan">
    <article class="dashboard-stat stat-blue"><span class="stat-icon">▤</span><span class="stat-label">Bài học</span><strong data-stat="lessons">—</strong><a href="{{ route('admin.lessons.index') }}">Xem bài học →</a></article>
    <article class="dashboard-stat stat-green"><span class="stat-icon">Aa</span><span class="stat-label">Từ vựng</span><strong data-stat="vocabularies">—</strong><a href="{{ route('admin.vocabularies.index') }}">Quản lý từ →</a></article>
    <article class="dashboard-stat stat-purple"><span class="stat-icon">✎</span><span class="stat-label">Bài ngữ pháp</span><strong data-stat="grammar_lessons">—</strong><a href="{{ route('admin.grammar.index') }}">Xem ngữ pháp →</a></article>
    <article class="dashboard-stat stat-orange"><span class="stat-icon">?</span><span class="stat-label">Câu hỏi</span><strong data-stat="questions">—</strong><a href="{{ route('admin.questions.index') }}">Quản lý câu hỏi →</a></article>
    <article class="dashboard-stat stat-teal"><span class="stat-icon">✓</span><span class="stat-label">Lượt làm bài</span><strong data-stat="quiz_attempts">—</strong><span class="stat-footnote">Tổng lượt hoàn thành</span></article>
    <article class="dashboard-stat stat-pink"><span class="stat-icon">♙</span><span class="stat-label">Học viên</span><strong data-stat="students">—</strong><span class="stat-footnote">Tài khoản học viên</span></article>
</section>

<section class="dashboard-columns">
    <article class="dashboard-panel">
        <div class="panel-heading"><div><h2>Bài học theo cấp độ</h2><p>Phân bố nội dung theo CEFR</p></div></div>
        <div id="level-distribution" class="level-distribution"><p class="empty-state">Đang tải...</p></div>
    </article>

    <article class="dashboard-panel recent-panel">
        <div class="panel-heading"><div><h2>Bài học cập nhật gần đây</h2><p>Các nội dung vừa được chỉnh sửa</p></div><a href="{{ route('admin.lessons.index') }}">Tất cả</a></div>
        <div id="recent-lessons" class="recent-lessons"><p class="empty-state">Đang tải...</p></div>
    </article>
</section>

<section class="dashboard-panel quick-panel">
    <div class="panel-heading"><div><h2>Truy cập nhanh</h2><p>Mở phần nội dung cần quản lý</p></div></div>
    <div class="quick-links">
        <a href="{{ route('admin.vocabularies.index') }}"><span> Aa </span><strong>Từ vựng</strong><small>Thêm nghĩa và ví dụ</small></a>
        <a href="{{ route('admin.grammar.index') }}"><span>✎</span><strong>Ngữ pháp</strong><small>Quản lý quy tắc và ví dụ</small></a>
        <a href="{{ route('admin.questions.index') }}"><span>?</span><strong>Câu hỏi</strong><small>Tạo bài luyện tập</small></a>
        <a href="{{ route('admin.lessons.trash') }}"><span>⌑</span><strong>Thùng rác</strong><small>Khôi phục nội dung đã xóa</small></a>
    </div>
</section>

@push('scripts')
<script>
    async function loadDashboard() {
        const dashboard = await api('/admin/dashboard');
        if (!dashboard) return;

        for (const [key, value] of Object.entries(dashboard.stats)) {
            const element = document.querySelector(`[data-stat="${key}"]`);
            if (element) element.textContent = Number(value).toLocaleString('vi-VN');
        }

        const maxLevelCount = Math.max(1, ...dashboard.levels.map((level) => Number(level.total)));
        document.getElementById('level-distribution').innerHTML = dashboard.levels.length
            ? dashboard.levels.map((level) => {
                const total = Number(level.total);
                const percentage = Math.round((total / maxLevelCount) * 100);
                return `<div class="level-row">
                    <div class="level-row-label"><span>${esc(level.name)}</span><strong>${total}</strong></div>
                    <div class="level-track"><span style="width:${percentage}%"></span></div>
                </div>`;
            }).join('')
            : '<p class="empty-state">Chưa có bài học.</p>';

        document.getElementById('recent-lessons').innerHTML = dashboard.recent_lessons.length
            ? dashboard.recent_lessons.map((lesson) => `<a class="recent-lesson" href="{{ route('admin.lessons.index') }}">
                <span class="recent-lesson-mark">${esc(lesson.level)}</span>
                <span class="recent-lesson-copy"><strong>${esc(lesson.title)}</strong><small>${new Date(lesson.updated_at).toLocaleDateString('vi-VN')}</small></span>
                <span class="recent-lesson-status ${lesson.is_published ? 'is-published' : ''}">${lesson.is_published ? 'Đang hiển thị' : 'Đang ẩn'}</span>
            </a>`).join('')
            : '<p class="empty-state">Chưa có bài học.</p>';
    }

    loadDashboard();
</script>
@endpush
</x-layouts.admin>

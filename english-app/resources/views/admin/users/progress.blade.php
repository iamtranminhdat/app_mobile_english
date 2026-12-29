<x-layouts.admin title="Tiến độ học viên">
<div class="page-heading">
    <div>
        <div class="page-kicker">LINGUASTEP · THEO DÕI HỌC TẬP</div>
        <h1 id="student-name">Tiến độ học viên</h1>
        <p id="student-email">Đang tải thông tin tài khoản...</p>
    </div>
    <a class="button" href="{{ route('admin.users.index') }}">← Danh sách học viên</a>
</div>

<section class="dashboard-stats" aria-label="Tổng quan tiến độ">
    <article class="dashboard-stat stat-blue"><span class="stat-icon">✓</span><span class="stat-label">Lượt làm bài</span><strong data-progress-stat="quiz_attempts">—</strong></article>
    <article class="dashboard-stat stat-green"><span class="stat-icon">▤</span><span class="stat-label">Bài học đã luyện</span><strong data-progress-stat="lessons_attempted">—</strong></article>
    <article class="dashboard-stat stat-orange"><span class="stat-icon">!</span><span class="stat-label">Câu cần chấm</span><strong data-progress-stat="pending_reviews">—</strong></article>
</section>

<section class="dashboard-panel student-progress-history">
    <div class="panel-heading">
        <div><h2>Lịch sử làm bài</h2><p>Kết quả các lần học viên hoàn thành bài luyện tập.</p></div>
    </div>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Bài học</th>
                    <th>Cấp độ</th>
                    <th>Kết quả</th>
                    <th>Tự đánh giá</th>
                    <th>Chờ chấm</th>
                    <th>Hoàn thành lúc</th>
                </tr>
            </thead>
            <tbody id="attempt-rows"><tr><td colspan="6">Đang tải...</td></tr></tbody>
        </table>
    </div>
</section>

<ul class="pagination" id="attempt-pagination"></ul>

@push('scripts')
<script>
    const studentId = @json($userId);

    async function loadProgress(page = 1) {
        const response = await api(`/admin/users/${studentId}/progress?page=${page}`);
        if (!response) return;

        document.getElementById('student-name').textContent = response.student.name;
        document.getElementById('student-email').textContent = response.student.email;

        for (const [key, value] of Object.entries(response.stats)) {
            const element = document.querySelector(`[data-progress-stat="${key}"]`);
            if (element) element.textContent = Number(value).toLocaleString('vi-VN');
        }

        document.getElementById('attempt-rows').innerHTML = response.attempts.data.length
            ? response.attempts.data.map((attempt) => {
                const score = Number(attempt.graded_questions) > 0
                    ? `${Math.round((Number(attempt.correct_answers) / Number(attempt.graded_questions)) * 100)}% (${attempt.correct_answers}/${attempt.graded_questions})`
                    : 'Chưa có câu chấm điểm';

                return `<tr>
                    <td>${esc(attempt.lesson?.title ?? 'Bài học đã xóa')}</td>
                    <td>${esc(attempt.lesson?.level ?? '—')}</td>
                    <td>${score}</td>
                    <td>${Number(attempt.self_assessed_questions).toLocaleString('vi-VN')}</td>
                    <td>${Number(attempt.pending_review_questions).toLocaleString('vi-VN')}</td>
                    <td>${new Date(attempt.completed_at).toLocaleString('vi-VN')}</td>
                </tr>`;
            }).join('')
            : '<tr><td colspan="6">Học viên chưa có lượt làm bài.</td></tr>';

        let pages = '';
        for (let pageNumber = 1; pageNumber <= response.attempts.meta.last_page; pageNumber++) {
            pages += `<li class="page-item ${pageNumber === response.attempts.meta.current_page ? 'active' : ''}">
                <button class="page-link" data-page="${pageNumber}">${pageNumber}</button>
            </li>`;
        }
        document.getElementById('attempt-pagination').innerHTML = pages;
    }

    document.getElementById('attempt-pagination').addEventListener('click', (event) => {
        const pageButton = event.target.closest('[data-page]');
        if (pageButton) loadProgress(Number(pageButton.dataset.page));
    });

    loadProgress();
</script>
@endpush
</x-layouts.admin>

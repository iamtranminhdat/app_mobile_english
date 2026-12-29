<x-layouts.admin title="Người dùng">
<div class="page-heading">
    <div>
        <div class="page-kicker">LINGUASTEP · QUẢN LÝ TÀI KHOẢN</div>
        <h1>Người dùng</h1>
        <p>Danh sách tài khoản và hoạt động học tập.</p>
    </div>
</div>

<div class="table-wrap">
    <table>
        <thead>
            <tr>
                <th>Mã</th>
                <th>Họ và tên</th>
                <th>Email</th>
                <th>Lượt làm bài</th>
                <th>Ngày tham gia</th>
                <th>Tiến độ</th>
            </tr>
        </thead>
        <tbody id="user-rows">
            <tr><td colspan="6">Đang tải...</td></tr>
        </tbody>
    </table>
</div>

<ul class="pagination" id="user-pagination"></ul>

@push('scripts')
<script>
    const userProgressUrlPattern = @json(route('admin.users.progress', ['user' => '__USER__']));

    async function loadUsers(page = 1) {
        const response = await api(`/admin/users?page=${page}`);
        if (!response) return;

        document.getElementById('user-rows').innerHTML = response.data.length
            ? response.data.map((user) => `<tr>
                <td>${esc(user.id)}</td>
                <td>${esc(user.name)}</td>
                <td>${esc(user.email)}</td>
                <td>${Number(user.quiz_attempts_count).toLocaleString('vi-VN')}</td>
                <td>${new Date(user.created_at).toLocaleDateString('vi-VN')}</td>
                <td><a class="button button-small" href="${userProgressUrlPattern.replace('__USER__', user.id)}">Xem tiến độ</a></td>
            </tr>`).join('')
            : '<tr><td colspan="6">Chưa có học viên.</td></tr>';

        let pages = '';
        for (let pageNumber = 1; pageNumber <= response.meta.last_page; pageNumber++) {
            pages += `<li class="page-item ${pageNumber === response.meta.current_page ? 'active' : ''}">
                <button class="page-link" data-page="${pageNumber}">${pageNumber}</button>
            </li>`;
        }
        document.getElementById('user-pagination').innerHTML = pages;
    }

    document.getElementById('user-pagination').addEventListener('click', (event) => {
        const pageButton = event.target.closest('[data-page]');
        if (pageButton) loadUsers(Number(pageButton.dataset.page));
    });

    loadUsers();
</script>
@endpush
</x-layouts.admin>

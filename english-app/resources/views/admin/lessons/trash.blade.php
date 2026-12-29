<x-layouts.admin title="Thùng rác">
<div class="page-heading">
    <div>
        <div class="page-kicker">LINGUASTEP · LƯU TRỮ</div>
        <h1>Thùng rác</h1>
        <p>Nội dung đã xóa được giữ tại đây cho đến khi khôi phục hoặc xóa vĩnh viễn.</p>
    </div>
    <a class="button button-secondary" href="{{ route('admin.lessons.index') }}">← Về danh sách bài học</a>
</div>

<div class="trash-tabs" id="trash-tabs">
    <button type="button" class="trash-tab active" data-type="lessons">Bài học</button>
    <button type="button" class="trash-tab" data-type="vocabularies">Từ vựng</button>
    <button type="button" class="trash-tab" data-type="grammar">Ngữ pháp</button>
    <button type="button" class="trash-tab" data-type="questions">Câu hỏi</button>
</div>
<div class="alert error" id="trash-error" hidden></div>
<div class="table-wrap">
<table>
    <thead>
        <tr>
            <th>Nội dung</th>
            <th>Chi tiết</th>
            <th>Bài học</th>
            <th>Ngày xóa</th>
            <th>Thao tác</th>
        </tr>
    </thead>
    <tbody id="trash-rows">
        <tr><td colspan="5">Đang tải...</td></tr>
    </tbody>
</table>
</div>
<ul class="pagination" id="trash-pagination"></ul>

@push('scripts')
<script>
    let trashType = 'lessons';
    let trashPage = 1;

    function trashApiBase() {
        return trashType === 'lessons' ? '/admin/lessons' : `/admin/${trashType}`;
    }

    async function loadTrash(page = 1) {
        trashPage = page;
        const response = await api(`${trashApiBase()}/trash?page=${page}`);
        if (!response) return;

        document.getElementById('trash-rows').innerHTML = response.data.length
            ? response.data.map((item) => {
                const title = trashType === 'lessons' ? item.title : trashType === 'vocabularies' ? item.word : trashType === 'grammar' ? item.title : item.type;
                const detail = trashType === 'lessons' ? `${item.level} · ${item.vocabularies_count ?? 0} từ vựng` : trashType === 'vocabularies' ? item.meaning_vi : trashType === 'grammar' || trashType === 'questions' ? item.content : '';
                return `
                <tr>
                    <td>${esc(title)}</td>
                    <td class="content-detail">${esc(detail)}</td>
                    <td>${trashType === 'lessons' ? '—' : esc(item.lesson?.title ?? '')}</td>
                    <td>${item.deleted_at ? new Date(item.deleted_at).toLocaleDateString('vi-VN') : ''}</td>
                    <td class="actions-cell">
                        <button type="button" class="button button-small" data-restore="${item.id}">Khôi phục</button>
                        <button type="button" class="button button-small button-danger" data-permanent-delete="${item.id}">Xóa vĩnh viễn</button>
                    </td>
                </tr>`;
            }).join('')
            : '<tr><td colspan="5" class="empty-state">Thùng rác đang trống.</td></tr>';

        let pages = '';
        for (let current = 1; current <= response.last_page; current++) {
            pages += `<li class="page-item ${current === response.current_page ? 'active' : ''}">
                <button class="page-link" data-trash-page="${current}">${current}</button>
            </li>`;
        }
        document.getElementById('trash-pagination').innerHTML = pages;
    }

    document.getElementById('trash-rows').addEventListener('click', async (event) => {
        const restoreButton = event.target.closest('[data-restore]');
        const deleteButton = event.target.closest('[data-permanent-delete]');
        const errorBox = document.getElementById('trash-error');
        errorBox.hidden = true;

        try {
            if (restoreButton) {
                await api(`${trashApiBase()}/trash/${restoreButton.dataset.restore}/restore`, { method: 'POST' });
                document.getElementById('flash').textContent = 'Đã khôi phục nội dung.';
                document.getElementById('flash').hidden = false;
                await loadTrash(trashPage);
            }

            const confirmation = trashType === 'lessons'
                ? 'Xóa vĩnh viễn bài học này? Từ vựng, câu hỏi và lịch sử làm bài liên quan cũng sẽ bị xóa. Không thể hoàn tác.'
                : 'Xóa vĩnh viễn nội dung này? Không thể hoàn tác.';
            if (deleteButton && confirm(confirmation)) {
                await api(`${trashApiBase()}/trash/${deleteButton.dataset.permanentDelete}`, { method: 'DELETE' });
                document.getElementById('flash').textContent = 'Đã xóa vĩnh viễn nội dung.';
                document.getElementById('flash').hidden = false;
                await loadTrash(trashPage);
            }
        } catch (error) {
            errorBox.textContent = error.message || 'Không thể cập nhật nội dung trong thùng rác.';
            errorBox.hidden = false;
        }
    });

    document.getElementById('trash-pagination').addEventListener('click', (event) => {
        const button = event.target.closest('[data-trash-page]');
        if (button) loadTrash(Number(button.dataset.trashPage));
    });

    document.getElementById('trash-tabs').addEventListener('click', (event) => {
        const button = event.target.closest('[data-type]');
        if (!button) return;
        trashType = button.dataset.type;
        document.querySelectorAll('.trash-tab').forEach((tab) => tab.classList.toggle('active', tab === button));
        loadTrash(1);
    });

    loadTrash();
</script>
@endpush
</x-layouts.admin>

<x-layouts.admin title="Bài học">
<div class="page-heading">
    <div>
        <div class="page-kicker">LINGUASTEP · QUẢN LÝ HỌC TẬP</div>
        <h1>Bài học</h1>
        <p>Quản lý nội dung và trạng thái hiển thị của các bài học.</p>
    </div>
    <a class="button button-with-icon" href="{{ route('admin.lessons.create') }}">
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        <span>Thêm bài học</span>
    </a>
</div>

<div class="table-wrap">
<table>
    <thead>
        <tr>
            <th>Thứ tự</th>
            <th>Tiêu đề</th>
            <th>Cấp độ</th>
            <th>Số từ vựng</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
        </tr>
    </thead>
    <tbody id="rows">
        <tr>
            <td colspan="6">Đang tải...</td>
        </tr>
    </tbody>
</table>
</div>

<ul class="pagination" id="pagination"></ul>

@push('scripts')
<script>
    let currentPage = 1;
    const lessonEditUrlPattern = @json(route('admin.lessons.edit', ['lesson' => '__LESSON__']));

    async function loadLessons(page = currentPage) {
        currentPage = page;
        const res = await api(`/admin/lessons?page=${page}`);
        if (!res) return;

        document.getElementById('rows').innerHTML = res.data.length ?
            res.data.map((l) => `
                <tr>
                    <td>${esc(l.sort_order)}</td>
                    <td>${esc(l.title)}</td>
                    <td>${esc(l.level)}</td>
                    <td>${esc(l.vocabularies_count)}</td>
                    <td>
                        <button type="button" class="status-toggle ${l.is_published ? 'status-published' : 'status-hidden'}" data-status="${l.id}" aria-pressed="${l.is_published}" aria-label="${l.is_published ? 'Ẩn' : 'Hiển thị'} bài học ${esc(l.title)}" title="Bấm để ${l.is_published ? 'ẩn' : 'hiển thị'} bài học">
                            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                                ${l.is_published
                                    ? '<path d="M2 10s2.8-5 8-5 8 5 8 5-2.8 5-8 5-8-5-8-5Z" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="2.2" stroke="currentColor" stroke-width="1.6"/>'
                                    : '<path d="m3 3 14 14M8.6 5.2A8.7 8.7 0 0 1 10 5c5.2 0 8 5 8 5a12 12 0 0 1-2.1 2.6M6.2 6.2C3.5 7.5 2 10 2 10s2.8 5 8 5c1 0 1.9-.2 2.7-.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'}
                            </svg>
                            <span>${l.is_published ? 'Đang hiển thị' : 'Đang ẩn'}</span>
                        </button>
                    </td>
                    <td class="actions-cell">
                        <a class="button button-small action-button action-edit" href="${lessonEditUrlPattern.replace('__LESSON__', l.id)}" aria-label="Sửa bài học ${esc(l.title)}" title="Sửa">
                            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="m13.8 3.2 3 3M3 17l3.8-.8L16.5 6.5a2.1 2.1 0 0 0-3-3L3.8 13.2 3 17Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            <span>Sửa</span>
                        </a>
                        <button type="button" class="button button-small button-danger action-button" data-delete="${l.id}" aria-label="Xóa bài học ${esc(l.title)}" title="Xóa">
                            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M3.5 5.5h13M8 5.5V3.7h4v1.8m-6.5 0 .7 10.8h7.6l.7-10.8M8.2 8.5v5.2m3.6-5.2v5.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            <span>Xóa</span>
                        </button>
                    </td>
                </tr>`).join('') :
            '<tr><td colspan="6">Chưa có bài học nào.</td></tr>';

        let pages = '';
        for (let p = 1; p <= res.meta.last_page; p++) {
            pages += `<li class="page-item ${p === res.meta.current_page ? 'active' : ''}">
                        <button class="page-link" data-page="${p}">${p}</button>
                      </li>`;
        }
        document.getElementById('pagination').innerHTML = pages;
    }

    document.getElementById('rows').addEventListener('click', async (event) => {
        const statusButton = event.target.closest('[data-status]');
        const deleteButton = event.target.closest('[data-delete]');

        if (statusButton) {
            statusButton.disabled = true;
            try {
                const response = await api(`/admin/lessons/${statusButton.dataset.status}`);
                const lesson = response.data ?? response;
                await api(`/admin/lessons/${lesson.id}`, {
                    method: 'PUT',
                    body: {
                        title: lesson.title,
                        level: lesson.level,
                        description: lesson.description,
                        sort_order: lesson.sort_order,
                        is_published: !lesson.is_published,
                    },
                });
                document.getElementById('flash').textContent = lesson.is_published ? 'Đã ẩn bài học.' : 'Đã hiển thị bài học.';
                document.getElementById('flash').hidden = false;
                await loadLessons(currentPage);
            } catch (error) {
                statusButton.disabled = false;
                alert(error.message || 'Không thể thay đổi trạng thái bài học.');
            }
        }

        if (deleteButton && confirm('Xóa bài học này? Bài học sẽ được chuyển vào thùng rác.')) {
            try {
                await api(`/admin/lessons/${deleteButton.dataset.delete}`, { method: 'DELETE' });
                document.getElementById('flash').textContent = 'Đã xóa bài học.';
                document.getElementById('flash').hidden = false;
                await loadLessons(currentPage);
            } catch (error) {
                alert(error.message || 'Không thể xóa bài học.');
            }
        }
    });

    document.getElementById('pagination').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-page]');
        if (btn) loadLessons(Number(btn.dataset.page));
    });

    loadLessons();
</script>
@endpush
</x-layouts.admin>

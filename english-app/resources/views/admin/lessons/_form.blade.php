<form id="lesson-form" class="editor-card">
    <div id="form-error" class="alert error" hidden></div>
    <div class="form-grid">
        <label>Tiêu đề
            <input id="lesson-title" name="title" maxlength="255" required>
        </label>
        <label>Cấp độ CEFR
            <select id="lesson-level" name="level" required></select>
        </label>
        <label>Thứ tự
            <input id="lesson-sort-order" name="sort_order" type="number" min="0" value="0" required>
        </label>
        <label class="checkbox-field">
            <input id="lesson-published" name="is_published" type="checkbox" checked>
            Hiển thị bài học
        </label>
        <label class="full-width">Mô tả
            <textarea id="lesson-description" name="description" rows="3"></textarea>
        </label>
    </div>
    <div class="form-actions">
        <button type="submit" class="button">Lưu bài học</button>
        <a href="{{ route('admin.lessons.index') }}" class="button button-secondary">Hủy</a>
    </div>
</form>

@push('scripts')
<script>
    const lessonId = @json($lessonId);
    const lessonIndexUrl = @json(route('admin.lessons.index'));
    const lessonLevelSelect = document.getElementById('lesson-level');

    async function loadLessonLevels() {
        const response = await api('/admin/levels');
        if (!response) return;

        lessonLevelSelect.innerHTML = response.levels.map((level) =>
            `<option value="${esc(level.code)}">${esc(level.name)}</option>`
        ).join('');
    }

    function populateLessonForm(lesson) {
        document.getElementById('lesson-title').value = lesson.title ?? '';
        lessonLevelSelect.value = lesson.level ?? 'A1';
        document.getElementById('lesson-sort-order').value = lesson.sort_order ?? 0;
        document.getElementById('lesson-description').value = lesson.description ?? '';
        document.getElementById('lesson-published').checked = lesson.is_published ?? true;
    }

    async function loadLessonForEdit() {
        if (!lessonId) return;
        const response = await api(`/admin/lessons/${lessonId}`);
        if (response) populateLessonForm(response.data ?? response);
    }

    document.getElementById('lesson-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const body = {
            title: document.getElementById('lesson-title').value.trim(),
            level: document.getElementById('lesson-level').value,
            sort_order: Number(document.getElementById('lesson-sort-order').value),
            description: document.getElementById('lesson-description').value.trim() || null,
            is_published: document.getElementById('lesson-published').checked,
        };

        try {
            await api(lessonId ? `/admin/lessons/${lessonId}` : '/admin/lessons', {
                method: lessonId ? 'PUT' : 'POST',
                body,
            });
            window.location.href = lessonIndexUrl;
        } catch (error) {
            const errorBox = document.getElementById('form-error');
            errorBox.textContent = Object.values(error.errors ?? {}).flat().join(' ') || error.message || 'Không thể lưu bài học.';
            errorBox.hidden = false;
        }
    });

    async function initializeLessonForm() {
        await loadLessonLevels();
        await loadLessonForEdit();
    }

    initializeLessonForm();
</script>
@endpush

<x-layouts.admin :title="isset($vocabularyId) ? 'Sửa từ vựng' : 'Thêm từ vựng'">
    <div class="page-heading vocabulary-editor-heading">
        <div>
            <div class="page-kicker">LINGUASTEP · THƯ VIỆN TỪ VỰNG</div>
            <h1>{{ isset($vocabularyId) ? 'Chỉnh sửa từ vựng' : 'Thêm từ vựng mới' }}</h1>
            <p>Gắn từ với bài học, thêm nghĩa, ví dụ và chọn minh họa hoạt hình phù hợp.</p>
        </div>
        <a class="button button-secondary" href="{{ route('admin.vocabularies.index') }}">← Về thư viện từ</a>
    </div>

    <form id="vocabulary-editor" class="editor-card vocabulary-editor-card" novalidate>
        <div class="vocabulary-editor-intro">
            <span class="vocabulary-editor-mark">Aa</span>
            <div><h2>Thông tin từ vựng</h2><p>Trường có dấu * là bắt buộc. Hãy gắn từ với bài học phù hợp để hệ thống lấy đúng cấp độ.</p></div>
        </div>
        <div id="vocabulary-editor-error" class="alert error" role="alert" hidden></div>
        <div class="form-grid vocabulary-editor-grid">
            <input type="hidden" name="lesson_id">
            <label class="full-width">Lưu từ ở đâu?
                <select id="vocabulary-lesson-mode" name="lesson_mode">
                    <option value="existing">Gắn vào bài học có sẵn</option>
                    <option value="new">Tạo bài học mới cho từ này</option>
                </select>
            </label>
            <label id="existing-lesson-field" class="full-width" hidden>Bài học
                <select id="vocabulary-lesson-select"><option value="">Chọn bài học</option></select>
            </label>
            <p id="vocabulary-level-preview" class="full-width" aria-live="polite">Cấp độ sẽ được lấy từ bài học bạn chọn.</p>
            <p class="full-width">Cấp độ áp dụng cho nghĩa và cách dùng đang dạy; cùng một từ có thể xuất hiện ở bài học khác với nghĩa khác.</p>
            <section id="new-lesson-fields" class="vocabulary-new-lesson full-width" hidden>
                <h3>Thông tin bài học mới</h3>
                <div class="form-grid">
                    <label>Tiêu đề bài học *<input id="new-lesson-title" maxlength="255" placeholder="Ví dụ: Feelings and Emotions"></label>
                    <label>Cấp độ bài học *<select id="new-lesson-level"><option value="">Chọn cấp độ</option></select></label>
                    <label class="full-width">Mô tả bài học<textarea id="new-lesson-description" rows="2" placeholder="Giới thiệu ngắn về nội dung bài học"></textarea></label>
                </div>
                <p>Bài học sẽ được tạo cùng lúc với từ vựng. Nếu lưu từ thất bại, bài học cũng không được tạo.</p>
            </section>
            <label>Từ tiếng Anh *<input name="word" maxlength="255" required placeholder="Ví dụ: curious"></label>
            <label>Phiên âm<input name="phonetic" maxlength="255" placeholder="/ˈkjʊəriəs/"></label>
            <label>Từ loại<select name="part_of_speech"><option value="">Chọn từ loại</option><option value="noun">Danh từ (noun)</option><option value="verb">Động từ (verb)</option><option value="adjective">Tính từ (adjective)</option><option value="adverb">Trạng từ (adverb)</option><option value="pronoun">Đại từ (pronoun)</option><option value="preposition">Giới từ (preposition)</option><option value="conjunction">Liên từ (conjunction)</option><option value="interjection">Thán từ (interjection)</option><option value="phrase">Cụm từ (phrase)</option><option value="other">Khác</option></select></label>
            <label>Nghĩa tiếng Việt *<input name="meaning_vi" maxlength="255" required placeholder="Ví dụ: tò mò, ham tìm hiểu"></label>
            <label class="full-width">Minh họa hoạt hình (không bắt buộc)
                <select id="vocabulary-illustration-select" name="illustration">
                    <option value="">Tự gợi ý theo từ và nghĩa</option>
                    <option value="none">Không dùng hình</option>
                </select>
            </label>
            <div class="flashcard-illustration-preview full-width" id="vocabulary-illustration-preview-wrap">
                <img id="vocabulary-illustration-preview" alt="" hidden>
                <p id="vocabulary-illustration-message">Nhập từ và nghĩa để kiểm tra minh họa trong thư viện.</p>
            </div>
            <label>Chủ đề (không bắt buộc)
                <select id="vocabulary-topic-select">
                    <option value="">Không chọn chủ đề</option>
                    <option value="__new__">＋ Thêm chủ đề mới</option>
                </select>
                <input id="vocabulary-topic-new" type="text" maxlength="255" placeholder="Nhập tên chủ đề mới" hidden>
                <input name="topic" type="hidden">
            </label>
            <label class="full-width">Ví dụ tiếng Anh<textarea name="example_en" rows="3" placeholder="She was curious about how the machine worked."></textarea></label>
            <label class="full-width">Dịch ví dụ<textarea name="example_vi" rows="3" placeholder="Cô ấy tò mò về cách chiếc máy hoạt động."></textarea></label>
        </div>
        <div class="form-actions vocabulary-editor-actions">
            <button type="submit" class="button" id="vocabulary-editor-submit">Lưu từ vựng</button>
            <a class="button button-secondary" href="{{ route('admin.vocabularies.index') }}">Hủy</a>
        </div>
    </form>
@push('scripts')
<script>
    const vocabularyId = @json($vocabularyId ?? null);
    const vocabularyForm = document.getElementById('vocabulary-editor');
    const vocabularyError = document.getElementById('vocabulary-editor-error');
    const vocabularySubmit = document.getElementById('vocabulary-editor-submit');
    const lessonMode = document.getElementById('vocabulary-lesson-mode');
    const existingLessonField = document.getElementById('existing-lesson-field');
    const existingLessonSelect = document.getElementById('vocabulary-lesson-select');
    const levelPreview = document.getElementById('vocabulary-level-preview');
    const newLessonFields = document.getElementById('new-lesson-fields');
    const topicSelect = document.getElementById('vocabulary-topic-select');
    const newTopicInput = document.getElementById('vocabulary-topic-new');
    const topicValue = vocabularyForm.elements.namedItem('topic');
    const illustrationSelect = document.getElementById('vocabulary-illustration-select');
    const illustrationPreview = document.getElementById('vocabulary-illustration-preview');
    const illustrationMessage = document.getElementById('vocabulary-illustration-message');
    let vocabularyIllustrations = [];
    let illustrationWasChosen = false;

    function normalizedIllustrationText(value) {
        return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    }

    function renderIllustrationPreview(key, message = null) {
        const illustration = vocabularyIllustrations.find((item) => item.key === key);
        illustrationPreview.hidden = !illustration;
        illustrationPreview.alt = illustration?.alt ?? '';
        if (illustration) {
            illustrationPreview.src = illustration.src;
            illustrationMessage.textContent = message || `Đã tìm thấy hình minh họa: ${illustration.label}.`;
        } else {
            illustrationPreview.removeAttribute('src');
            illustrationMessage.textContent = message || (key === 'none'
                ? 'Từ này sẽ không hiển thị hình minh họa.'
                : 'Chưa có hình khớp chính xác trong thư viện; từ vẫn lưu bình thường.');
        }
    }

    function suggestVocabularyIllustration() {
        if (illustrationWasChosen) return;
        const searchText = normalizedIllustrationText(vocabularyForm.elements.namedItem('meaning_vi').value);
        const match = vocabularyIllustrations.find((illustration) => illustration.match_terms.some((term) => {
            const normalizedTerm = normalizedIllustrationText(term);
            return normalizedTerm && ` ${searchText} `.includes(` ${normalizedTerm} `);
        }));
        illustrationSelect.value = match?.key ?? '';
        renderIllustrationPreview(match?.key ?? null, match
            ? `Gợi ý khớp nghĩa: ${match.label}. Hãy xem hình trước khi lưu.`
            : 'Chưa có hình khớp chính xác trong thư viện; từ vẫn lưu bình thường.');
    }

    illustrationSelect.addEventListener('change', () => {
        illustrationWasChosen = true;
        renderIllustrationPreview(illustrationSelect.value || null);
    });
    for (const fieldName of ['word', 'meaning_vi']) {
        vocabularyForm.elements.namedItem(fieldName).addEventListener('input', () => {
            illustrationWasChosen = false;
            suggestVocabularyIllustration();
        });
    }

    function updateLessonMode() {
        existingLessonField.hidden = lessonMode.value !== 'existing';
        newLessonFields.hidden = lessonMode.value !== 'new';
        if (lessonMode.value === 'existing') {
            const selectedLesson = existingLessonSelect.selectedOptions[0];
            levelPreview.textContent = selectedLesson?.dataset.level
                ? `Cấp độ của từ: ${selectedLesson.dataset.level} · lấy theo bài học đã chọn.`
                : 'Chọn bài học để tự xác định cấp độ cho từ.';
        } else if (lessonMode.value === 'new') {
            const level = document.getElementById('new-lesson-level').value;
            levelPreview.textContent = level
                ? `Cấp độ của từ: ${level} · lấy theo bài học mới.`
                : 'Chọn cấp độ cho bài học mới để xác định cấp độ của từ.';
        } else {
            levelPreview.textContent = 'Từ này chưa được xếp vào bài học nên chưa có cấp độ CEFR.';
        }
    }

    lessonMode.addEventListener('change', updateLessonMode);
    existingLessonSelect.addEventListener('change', updateLessonMode);
    document.getElementById('new-lesson-level').addEventListener('change', updateLessonMode);

    topicSelect.addEventListener('change', () => {
        const isCreatingTopic = topicSelect.value === '__new__';
        newTopicInput.hidden = !isCreatingTopic;
        if (isCreatingTopic) newTopicInput.focus();
        else topicValue.value = topicSelect.value;
    });

    newTopicInput.addEventListener('input', () => {
        topicValue.value = newTopicInput.value.trim();
    });

    async function loadVocabulary() {
        if (!requireAdmin()) return;
        const [lessonsResult, levelsResult, topicsResult, illustrationsResult] = await Promise.allSettled([
            api('/admin/lessons?per_page=100'),
            api('/admin/levels'),
            api('/admin/vocabularies/topics'),
            api('/admin/vocabulary-illustrations'),
        ]);
        const lessonsResponse = lessonsResult.status === 'fulfilled' ? lessonsResult.value : null;
        const levelsResponse = levelsResult.status === 'fulfilled' ? levelsResult.value : null;
        const topicsResponse = topicsResult.status === 'fulfilled' ? topicsResult.value : null;
        const illustrationsResponse = illustrationsResult.status === 'fulfilled' ? illustrationsResult.value : null;
        vocabularyIllustrations = illustrationsResponse?.illustrations ?? [];
        illustrationSelect.innerHTML = '<option value="">Tự gợi ý theo từ và nghĩa</option><option value="none">Không dùng hình</option>'
            + vocabularyIllustrations.map((illustration) => `<option value="${esc(illustration.key)}">${esc(illustration.label)}</option>`).join('');
        const lessons = Array.isArray(lessonsResponse?.data)
            ? lessonsResponse.data
            : Array.isArray(lessonsResponse?.data?.data) ? lessonsResponse.data.data : [];
        existingLessonSelect.innerHTML = '<option value="">Chọn bài học</option>' + lessons.map((lesson) =>
            `<option value="${lesson.id}" data-level="${esc(lesson.level)}">${esc(lesson.title)} · ${esc(lesson.level)}</option>`
        ).join('');
        if (lessons.length === 0) {
            existingLessonSelect.options[0].textContent = lessonsResult.status === 'rejected'
                ? 'Không tải được danh sách bài học'
                : 'Chưa có bài học đang hoạt động';
            existingLessonSelect.options[0].disabled = true;
            if (!vocabularyId) {
                lessonMode.value = 'new';
            }
        }
        document.getElementById('new-lesson-level').innerHTML += (levelsResponse?.levels ?? []).map((level) =>
            `<option value="${esc(level.code)}">${esc(level.name)}</option>`
        ).join('');
        topicSelect.innerHTML = '<option value="">Không chọn chủ đề</option>'
            + (topicsResponse?.topics ?? []).map((topic) => `<option value="${esc(topic)}">${esc(topic)}</option>`).join('')
            + '<option value="__new__">＋ Thêm chủ đề mới</option>';

        if (!vocabularyId) {
            suggestVocabularyIllustration();
            updateLessonMode();
            return;
        }
        try {
            const item = await api(`/admin/vocabularies/${vocabularyId}`);
            for (const field of vocabularyForm.elements) {
                if (field.name in item) {
                    field.value = item[field.name] ?? (field.name === 'level' ? item.lesson?.level : field.name === 'topic' ? item.lesson?.title : '') ?? '';
                }
            }
            illustrationWasChosen = Boolean(item.illustration);
            if (illustrationWasChosen) {
                renderIllustrationPreview(item.illustration);
            } else {
                suggestVocabularyIllustration();
            }
            if (item.topic) {
                const existingTopicOption = [...topicSelect.options].find((option) => option.value.toLocaleLowerCase() === item.topic.toLocaleLowerCase());
                if (existingTopicOption) {
                    topicSelect.value = existingTopicOption.value;
                } else {
                    const option = new Option(item.topic, item.topic, true, true);
                    topicSelect.add(option, topicSelect.options.length - 1);
                }
                topicValue.value = item.topic;
            }
            if (item.lesson_id) {
                if (![...existingLessonSelect.options].some((option) => option.value === String(item.lesson_id)) && item.lesson) {
                    existingLessonSelect.add(new Option(`${item.lesson.title} · ${item.lesson.level}`, item.lesson_id));
                }
                lessonMode.value = 'existing';
                existingLessonSelect.value = item.lesson_id;
            } else {
                lessonMode.add(new Option('Giữ trong thư viện, chưa xếp bài học', 'standalone'));
                lessonMode.value = 'standalone';
            }
            lessonMode.querySelector('option[value="new"]').disabled = true;
            updateLessonMode();
        } catch (error) {
            vocabularyError.textContent = error.message || 'Không tải được từ vựng.';
            vocabularyError.hidden = false;
        }
    }

    vocabularyForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        vocabularyError.hidden = true;
        vocabularySubmit.disabled = true;
        const body = Object.fromEntries(new FormData(vocabularyForm).entries());
        body.topic = topicSelect.value === '__new__' ? newTopicInput.value.trim() || null : topicSelect.value || null;
        body.illustration = illustrationSelect.value || null;
        const selectedMode = lessonMode.value;
        delete body.lesson_mode;
        for (const field of ['phonetic', 'part_of_speech', 'example_en', 'example_vi', 'topic', 'lesson_id']) {
            body[field] = body[field].trim() || null;
        }
        if (selectedMode === 'existing') {
            body.lesson_id = existingLessonSelect.value || null;
            if (!body.lesson_id) {
                vocabularyError.textContent = 'Hãy chọn bài học muốn gắn từ vựng.';
                vocabularyError.hidden = false;
                vocabularySubmit.disabled = false;
                return;
            }
        } else if (selectedMode === 'standalone') {
            body.lesson_id = null;
            body.level = null;
        } else {
            body.lesson = {
                title: document.getElementById('new-lesson-title').value.trim(),
                level: document.getElementById('new-lesson-level').value,
                description: document.getElementById('new-lesson-description').value.trim() || null,
                sort_order: 0,
                is_published: true,
            };
            body.lesson_id = null;
        }
        body.word = body.word.trim();
        body.meaning_vi = body.meaning_vi.trim();

        try {
            const endpoint = selectedMode === 'new' ? '/admin/vocabularies/with-lesson' : vocabularyId ? `/admin/vocabularies/${vocabularyId}` : '/admin/vocabularies';
            const method = selectedMode === 'new' || !vocabularyId ? 'POST' : 'PUT';
            await api(endpoint, { method, body });
            location.href = @json(route('admin.vocabularies.index'));
        } catch (error) {
            vocabularyError.textContent = Object.values(error.errors ?? {}).flat().join(' ') || error.message || 'Không thể lưu từ vựng.';
            vocabularyError.hidden = false;
            vocabularySubmit.disabled = false;
        }
    });

    loadVocabulary();
</script>
@endpush
</x-layouts.admin>

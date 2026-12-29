<x-layouts.admin :title="$pageTitle">
<div class="page-heading">
    <div>
        <div class="page-kicker">{{ $contentType === 'vocabularies' ? 'LINGUASTEP · THƯ VIỆN TỪ VỰNG' : 'LINGUASTEP · QUẢN LÝ HỌC TẬP' }}</div>
        <h1>{{ $pageTitle }}</h1>
        <p>{{ $contentType === 'vocabularies' ? 'Khám phá và sắp xếp từ vựng theo từng chủ đề học tập.' : ($contentType === 'grammar' ? 'Giải thích quy tắc bằng công thức, ví dụ và ghi chú ngắn gọn.' : 'Quản lý '.mb_strtolower($pageTitle).' trong các bài học.') }}</p>
    </div>
    @if ($contentType === 'vocabularies')
        <a class="button" href="{{ route('admin.vocabularies.create') }}">Thêm từ vựng</a>
    @else
        <button type="button" class="button" id="create-content">Thêm {{ mb_strtolower($pageTitle) }}</button>
    @endif
</div>

<form id="content-form" class="editor-card" hidden>
    <h2 id="form-title"></h2>
    <div id="form-error" class="alert error" hidden></div>
    <input type="hidden" id="content-id">
    <div class="form-grid" id="content-fields"></div>
    <div class="form-actions">
        <button type="submit" class="button">Lưu nội dung</button>
        <button type="button" class="button button-secondary" id="cancel-edit">Hủy</button>
    </div>
</form>

@if ($contentType === 'vocabularies')
<div class="vocabulary-toolbar">
    <div class="topic-picker">
        <span class="topic-picker-icon">⌕</span>
        <div class="vocabulary-filter-fields">
            <label for="level-filter">Cấp độ</label>
            <select id="level-filter"><option value="">Tất cả cấp độ</option></select>
            <label for="topic-filter">Chủ đề</label>
            <input id="topic-filter" type="search" placeholder="Tìm chủ đề">
        </div>
        <button type="button" id="clear-topic" class="clear-filter" hidden>Xóa lọc</button>
    </div>
    <div class="vocabulary-total"><strong id="topic-count">—</strong><span>mục từ</span></div>
</div>
<section class="dashboard-panel vocabulary-import-panel" aria-labelledby="vocabulary-import-title">
    <div class="panel-heading">
        <div>
            <h2 id="vocabulary-import-title">Nhập từ vựng hàng loạt</h2>
            <p>File CSV dùng dấu phẩy; chỉ cần từ và nghĩa. Cấp độ, chủ đề là tùy chọn.</p>
        </div>
        <button type="button" class="button button-secondary button-small" id="download-vocabulary-template">Tải file mẫu</button>
    </div>
    <p class="vocabulary-import-help">Cột bắt buộc: <code>word</code>, <code>meaning_vi</code>. Cột tùy chọn: <code>level</code>, <code>topic</code>, <code>phonetic</code>, <code>part_of_speech</code>, <code>example_en</code>, <code>example_vi</code>, <code>illustration</code>. Để trống illustration, hệ thống tự gắn hình khi nghĩa khớp chính xác thư viện. Mã hiện có: <code>crow</code>, <code>cow</code>, <code>parents</code>, <code>family</code>, <code>dog</code>, <code>cat</code>, <code>apple</code>, <code>book</code>, <code>house</code>; dùng <code>none</code> để bỏ hình. Muốn gắn từ vào bài học cũ, thêm cả <code>level</code> và <code>lesson_title</code>.</p>
    <form id="vocabulary-import-form" class="vocabulary-import-form">
        <label for="vocabulary-import-file">Chọn file CSV</label>
        <input id="vocabulary-import-file" name="file" type="file" accept=".csv,text/csv" required>
        <button type="submit" class="button" id="vocabulary-import-submit">Nhập từ vựng</button>
    </form>
    <div id="vocabulary-import-status" class="alert success" role="status" hidden></div>
</section>
<div id="vocabulary-grid" class="vocabulary-grid"><div class="vocabulary-loading">Đang tải từ vựng...</div></div>
@elseif ($contentType === 'grammar')
<div id="grammar-grid" class="grammar-grid"><div class="vocabulary-loading">Đang tải bài ngữ pháp...</div></div>
@else
<div class="question-type-filters" id="question-type-filters" aria-label="Lọc theo dạng câu hỏi">
    <button type="button" class="question-type-filter active" data-type="">Tất cả</button>
    <button type="button" class="question-type-filter" data-type="fill_blank">Điền từ</button>
    <button type="button" class="question-type-filter" data-type="multiple_choice">Trắc nghiệm</button>
    <button type="button" class="question-type-filter" data-type="matching">Nối cặp</button>
    <button type="button" class="question-type-filter" data-type="flashcard">Thẻ ghi nhớ</button>
    <button type="button" class="question-type-filter" data-type="translation">Dịch câu</button>
    <button type="button" class="question-type-filter" data-type="reading">Đọc hiểu</button>
    <button type="button" class="question-type-filter" data-type="listening">Nghe hiểu</button>
    <button type="button" class="question-type-filter" data-type="recording">Ghi âm</button>
</div>
<div class="table-wrap">
    <table>
        <thead id="content-head"></thead>
        <tbody id="content-rows"><tr><td>Đang tải...</td></tr></tbody>
    </table>
</div>
@endif
<ul class="pagination" id="content-pagination"></ul>

@push('scripts')
<script>
    const contentType = @json($contentType);
    const pageTitle = @json($pageTitle);
    const flashcardIllustrations = @json(\App\Models\Question::flashcardIllustrationChoices());
    let currentPage = 1;
    let lessonOptions = [];
    let selectedQuestionType = '';

    const contentFields = {
        vocabularies: [
            ['word', 'Từ tiếng Anh', 'text'], ['phonetic', 'Phiên âm', 'text'],
            ['part_of_speech', 'Từ loại', 'text'], ['meaning_vi', 'Nghĩa tiếng Việt', 'text'],
            ['example_en', 'Ví dụ tiếng Anh', 'textarea'], ['example_vi', 'Dịch ví dụ', 'textarea'],
        ],
        grammar: [
            ['title', 'Tên chủ điểm ngữ pháp', 'text'], ['subtitle', 'Tên tiếng Anh', 'text'],
            ['rule', 'Quy tắc · giải thích ngắn gọn', 'textarea full-width'],
            ['formula', 'Công thức', 'text'], ['examples', 'Ví dụ · mỗi câu một dòng', 'textarea full-width'],
            ['note', 'Ghi chú quan trọng', 'textarea full-width'],
        ],
    };

    const questionTypes = {
        multiple_choice: 'Trắc nghiệm',
        matching: 'Nối cặp',
        fill_blank: 'Điền từ',
        flashcard: 'Thẻ ghi nhớ',
        translation: 'Dịch câu',
        reading: 'Đọc hiểu',
        listening: 'Nghe hiểu',
        recording: 'Ghi âm',
    };

    function renderQuestionFields(type, item = null) {
        const container = document.getElementById('question-specific-fields');
        const options = item?.options ?? {};
        let answer = item?.answer ?? '';
        if (type === 'matching' && typeof answer === 'string') {
            try { answer = JSON.parse(answer); } catch { answer = {}; }
        }

        const rowIndexes = [0, 1, 2, 3];
        const fields = {
            multiple_choice: `<p class="question-help">Thêm ít nhất hai lựa chọn rồi chọn đáp án đúng.</p>
                <div class="choice-fields">${rowIndexes.map((index) => {
                    const key = String.fromCharCode(65 + index);
                    return `<label>Lựa chọn ${key}<input type="text" data-choice="${key}"></label>`;
                }).join('')}</div>
                <label>Đáp án đúng<select data-field="answer">${rowIndexes.map((index) => {
                    const key = String.fromCharCode(65 + index);
                    return `<option value="${key}">${key}</option>`;
                }).join('')}</select></label>`,
            matching: `<p class="question-help">Nhập mỗi cặp từ trên cùng một hàng. Cần ít nhất hai cặp.</p>
                <div class="matching-fields">${rowIndexes.map((index) => `<div class="matching-row">
                    <label>Từ bên trái<input type="text" data-match-left="${index}"></label>
                    <span aria-hidden="true">↔</span>
                    <label>Từ tương ứng<input type="text" data-match-right="${index}"></label>
                </div>`).join('')}</div>`,
            fill_blank: '<label>Đáp án đúng<input type="text" data-field="answer" required><small class="form-help">Đặt chỗ trống trong câu bằng ký hiệu ___.</small></label>',
            flashcard: `<div class="form-grid"><label>Hình minh họa<select data-flashcard-illustration>${flashcardIllustrations.map((shape) => `<option value="${shape.code}">${esc(shape.label)}</option>`).join('')}</select></label><div class="flashcard-illustration-preview"><img data-flashcard-illustration-preview alt=""></div><label>Mặt sau của thẻ<textarea data-flashcard-back rows="3" required></textarea></label><label>Đáp án được chấp nhận<input type="text" data-field="answer" required></label></div>`,
            translation: '<label>Câu trả lời mẫu<input type="text" data-field="answer" required></label>',
            reading: '<label class="full-width">Đoạn văn<textarea data-reading-passage rows="5" required></textarea></label><label>Đáp án đúng<input type="text" data-field="answer" required></label>',
            listening: '<label>Đường dẫn file âm thanh<input type="url" data-listening-url placeholder="https://..." required></label><label>Đáp án đúng<input type="text" data-field="answer" required></label>',
            recording: '<label class="full-width">Câu hỏi gợi ý<textarea data-recording-prompt rows="3" required></textarea></label><p class="question-help">Câu trả lời sẽ được chuyển đến quản trị viên để chấm.</p>',
        };
        container.innerHTML = `${fields[type] ?? ''}<label class="full-width">Giải thích sau khi trả lời<textarea data-field="explanation" rows="2"></textarea></label>`;

        if (type === 'multiple_choice') {
            for (const input of container.querySelectorAll('[data-choice]')) input.value = options[input.dataset.choice] ?? '';
            container.querySelector('[data-field="answer"]').value = answer || 'A';
        } else if (type === 'matching') {
            const pairs = Object.entries(answer || {});
            rowIndexes.forEach((index) => {
                const left = options.left?.[index] ?? pairs[index]?.[0] ?? '';
                const right = pairs.find(([pairLeft]) => pairLeft === left)?.[1] ?? options.right?.[index] ?? '';
                container.querySelector(`[data-match-left="${index}"]`).value = left;
                container.querySelector(`[data-match-right="${index}"]`).value = right;
            });
        } else if (type === 'flashcard') {
            container.querySelector('[data-flashcard-back]').value = options.back ?? '';
            container.querySelector('[data-flashcard-illustration]').value = options.illustration ?? 'none';
            container.querySelector('[data-field="answer"]').value = answer;
            updateFlashcardIllustrationPreview(container);
        } else if (type === 'reading') {
            container.querySelector('[data-reading-passage]').value = options.passage ?? '';
            container.querySelector('[data-field="answer"]').value = answer;
        } else if (type === 'listening') {
            container.querySelector('[data-listening-url]').value = options.audio_url ?? '';
            container.querySelector('[data-field="answer"]').value = answer;
        } else if (type === 'recording') {
            container.querySelector('[data-recording-prompt]').value = options.prompt ?? '';
        } else {
            const answerField = container.querySelector('[data-field="answer"]');
            if (answerField) answerField.value = answer;
        }

        const explanation = container.querySelector('[data-field="explanation"]');
        if (explanation) explanation.value = item?.explanation ?? '';
    }

    function updateFlashcardIllustrationPreview(container) {
        const selectedCode = container.querySelector('[data-flashcard-illustration]').value;
        const illustration = flashcardIllustrations.find((shape) => shape.code === selectedCode)?.image;
        const image = container.querySelector('[data-flashcard-illustration-preview]');
        image.hidden = !illustration;
        if (illustration) {
            image.src = illustration.src;
        } else {
            image.removeAttribute('src');
        }
        image.alt = illustration?.alt ?? '';
    }

    const questionSpecificFields = document.getElementById('question-specific-fields');
    if (questionSpecificFields) {
        questionSpecificFields.addEventListener('change', (event) => {
            if (event.target.matches('[data-flashcard-illustration]')) {
                updateFlashcardIllustrationPreview(event.currentTarget);
            }
        });
    }

    function questionDetails(item) {
        const options = item.options ?? {};
        const rows = [];
        if (item.type === 'multiple_choice') {
            for (const [key, value] of Object.entries(options)) {
                rows.push(`${key}. ${value}${key === item.answer ? ' ✓' : ''}`);
            }
        } else if (item.type === 'matching') {
            let pairs = item.answer;
            if (typeof pairs === 'string') {
                try { pairs = JSON.parse(pairs || '{}'); } catch { pairs = {}; }
            }
            for (const [left, right] of Object.entries(pairs ?? {})) {
                rows.push(`${left} ↔ ${right}`);
            }
        } else if (item.type === 'fill_blank') {
            rows.push(`Đáp án: ${item.answer ?? ''}`);
        } else if (item.type === 'flashcard') {
            rows.push(`Mặt sau: ${options.back ?? ''}`);
            if (options.illustration && options.illustration !== 'none') {
                rows.push(`Hình minh họa: ${flashcardIllustrations.find((shape) => shape.code === options.illustration)?.label ?? ''}`);
            }
        } else if (item.type === 'translation' || item.type === 'reading' || item.type === 'listening') {
            if (options.passage) rows.push(`Đoạn đọc: ${options.passage}`);
            if (options.audio_url) rows.push(`Âm thanh: ${options.audio_url}`);
            rows.push(`Đáp án: ${item.answer ?? ''}`);
        } else if (item.type === 'recording') {
            rows.push(`Gợi ý: ${options.prompt ?? ''}`);
        }

        return rows.length ? `<ul class="question-details">${rows.map((row) => `<li>${esc(row)}</li>`).join('')}</ul>` : '';
    }

    function parseGrammarContent(content = '') {
        const sections = content.split(/\r?\n\s*\r?\n/).map((section) => section.trim()).filter(Boolean);
        const parsed = { subtitle: '', rule: '', formula: '', examples: '', note: '' };
        if (!sections.some((section) => /^(Công thức|Ví dụ|Ghi chú):/m.test(section))) {
            parsed.rule = content;
            return parsed;
        }
        parsed.subtitle = sections[0] ?? '';
        parsed.rule = sections[1] ?? '';
        for (const section of sections.slice(2)) {
            if (section.startsWith('Công thức:')) parsed.formula = section.replace(/^Công thức:\s*/, '');
            if (section.startsWith('Ví dụ:')) parsed.examples = section.split(/\r?\n/).slice(1).map((line) => line.replace(/^\s*-\s*/, '')).join('\n');
            if (section.startsWith('Ghi chú:')) parsed.note = section.replace(/^Ghi chú:\s*/, '');
        }
        return parsed;
    }

    function grammarCard(item) {
        const parsed = parseGrammarContent(item.content);
        const examples = parsed.examples.split(/\r?\n/).filter(Boolean);
        return `<article class="grammar-card">
            <div class="grammar-card-top"><span class="grammar-topic">${esc(item.lesson?.title ?? 'Chưa gắn bài học')}</span><span class="grammar-mark">Aa</span></div>
            <h2>${esc(item.title)}</h2>
            ${parsed.subtitle ? `<p class="grammar-subtitle">${esc(parsed.subtitle)}</p>` : ''}
            <section class="grammar-block"><h3>Quy tắc</h3><p>${esc(parsed.rule || item.content)}</p></section>
            ${parsed.formula ? `<section class="grammar-formula"><span>CÔNG THỨC</span><strong>${esc(parsed.formula)}</strong></section>` : ''}
            ${examples.length ? `<section class="grammar-block grammar-examples"><h3>Ví dụ</h3><ul>${examples.map((example) => `<li>${esc(example)}</li>`).join('')}</ul></section>` : ''}
            ${parsed.note ? `<div class="grammar-note"><strong>Ghi nhớ</strong><span>${esc(parsed.note)}</span></div>` : ''}
            <div class="grammar-actions"><button type="button" class="button button-small" data-edit="${item.id}">Sửa bài</button><button type="button" class="button button-small button-danger" data-delete="${item.id}">Xóa</button></div>
        </article>`;
    }

    function inputMarkup([name, label, kind]) {
        if (kind === 'select') {
            return `<label>${esc(label)}<select data-field="${name}" required>
                ${Object.entries(questionTypes).map(([type, label]) => `<option value="${type}">${esc(label)}</option>`).join('')}
            </select></label>`;
        }
        const className = kind.includes('full-width') ? 'full-width' : '';
        const required = contentType === 'grammar' && ['title', 'rule'].includes(name) ? 'required' : '';
        const control = kind.startsWith('textarea')
            ? `<textarea data-field="${name}" rows="${name === 'examples' ? 4 : 3}" ${required}></textarea>`
            : `<input data-field="${name}" type="text" ${required}>`;
        return `<label class="${className}">${esc(label)}${control}</label>`;
    }

    function initForm(item = null) {
        if (contentType === 'questions') {
            const selectedType = item?.type ?? 'multiple_choice';
            document.getElementById('content-fields').innerHTML = `
                <label>Bài học<select data-field="lesson_id" required>
                    <option value="">Chọn bài học</option>
                    ${lessonOptions.map((lesson) => `<option value="${lesson.id}">${esc(lesson.title)} · ${esc(lesson.level)}</option>`).join('')}
                </select></label>
                <label>Dạng câu hỏi<select data-field="type" id="question-type">
                    ${Object.entries(questionTypes).map(([type, label]) => `<option value="${type}" ${type === selectedType ? 'selected' : ''}>${esc(label)}</option>`).join('')}
                </select></label>
                <label class="full-width">Nội dung / hướng dẫn<textarea data-field="content" rows="3" required></textarea></label>
                <div id="question-specific-fields" class="question-specific-fields full-width"></div>`;

            if (item) {
                document.querySelector('[data-field="lesson_id"]').value = item.lesson_id;
                document.querySelector('[data-field="content"]').value = item.content ?? '';
            }
            renderQuestionFields(selectedType, item);
            document.getElementById('question-type').addEventListener('change', (event) => {
                const explanation = document.querySelector('[data-field="explanation"]')?.value ?? '';
                renderQuestionFields(event.target.value);
                document.querySelector('[data-field="explanation"]').value = explanation;
            });
            return;
        }

        document.getElementById('content-fields').innerHTML = `
            <label>Bài học<select data-field="lesson_id" required>
                <option value="">Chọn bài học</option>
                ${lessonOptions.map((lesson) => `<option value="${lesson.id}">${esc(lesson.title)}</option>`).join('')}
            </select></label>
            ${contentFields[contentType].map(inputMarkup).join('')}`;
    }

    async function loadContent(page = currentPage) {
        currentPage = page;
        const params = new URLSearchParams({ page: String(page) });
        const topicFilter = document.getElementById('topic-filter');
        const levelFilter = document.getElementById('level-filter');
        if (contentType === 'vocabularies' && topicFilter?.value.trim()) {
            params.set('topic', topicFilter.value.trim());
        }
        if (contentType === 'vocabularies' && levelFilter?.value) {
            params.set('level', levelFilter.value);
        }
        if (contentType === 'questions' && selectedQuestionType) {
            params.set('type', selectedQuestionType);
        }
        const response = await api(`/admin/${contentType}?${params}`);
        if (!response) return;

        if (contentType === 'vocabularies') {
            document.getElementById('topic-count').textContent = Number(response.total).toLocaleString('vi-VN');
            document.getElementById('clear-topic').hidden = !topicFilter?.value && !levelFilter?.value;
            document.getElementById('vocabulary-grid').innerHTML = response.data.length
                ? response.data.map((item) => `<article class="vocabulary-card">
                    ${item.illustration_data ? `<div class="vocabulary-illustration-preview"><img class="vocabulary-card-illustration" src="${esc(item.illustration_data.src)}" alt="${esc(item.illustration_data.alt)}"><span class="illustration-kind ${item.illustration_data.kind === 'exact' ? 'is-exact' : 'is-topic'}">${item.illustration_data.kind === 'exact' ? 'Minh họa đúng nghĩa' : 'Hình gợi ý theo chủ đề'}</span></div>` : ''}
                    <div class="vocabulary-card-top">
                        <span class="part-of-speech">${esc(item.part_of_speech || 'Từ vựng')}</span>
                        <span class="vocabulary-topic">${esc(item.topic || item.lesson?.title || 'Chưa phân chủ đề')}${item.level ? ` · ${esc(item.level)}` : item.lesson?.level ? ` · ${esc(item.lesson.level)}` : ''}</span>
                    </div>
                    <h2>${esc(item.word)}</h2>
                    ${item.phonetic ? `<div class="vocabulary-phonetic">${esc(item.phonetic)}</div>` : ''}
                    <p class="vocabulary-meaning">${esc(item.meaning_vi)}</p>
                    ${item.example_en ? `<div class="vocabulary-example"><span>VÍ DỤ</span><p>${esc(item.example_en)}</p>${item.example_vi ? `<small>${esc(item.example_vi)}</small>` : ''}</div>` : ''}
                    <div class="vocabulary-actions">
                        <a class="button button-small" href="/admin/vocabularies/${item.id}/edit">Sửa từ</a>
                        <button type="button" class="button button-small button-danger" data-delete="${item.id}">Xóa</button>
                    </div>
                </article>`).join('')
                : '<div class="vocabulary-empty"><span>✦</span><strong>Chưa có từ vựng ở chủ đề này</strong><p>Thêm từ đầu tiên để bắt đầu xây dựng bộ từ vựng.</p></div>';
        }

        if (contentType !== 'vocabularies') {
            if (contentType === 'grammar') {
                document.getElementById('grammar-grid').innerHTML = response.data.length
                    ? response.data.map(grammarCard).join('')
                    : '<div class="vocabulary-empty"><span>✦</span><strong>Chưa có chủ điểm ngữ pháp</strong><p>Thêm quy tắc đầu tiên để xây dựng bài học.</p></div>';
            } else {
                const columns = ['Nội dung', 'Bài học'];
                document.getElementById('content-head').innerHTML = `<tr>${columns.map((column) => `<th>${column}</th>`).join('')}<th>Thao tác</th></tr>`;
                const questionTypeLabels = {
                    multiple_choice: 'Trắc nghiệm', matching: 'Nối cặp', fill_blank: 'Điền từ',
                    flashcard: 'Thẻ ghi nhớ', translation: 'Dịch câu', reading: 'Đọc hiểu',
                    listening: 'Nghe hiểu', recording: 'Ghi âm',
                };
                const groupedQuestions = response.data.reduce((groups, item) => {
                    (groups[item.type] ??= []).push(item);
                    return groups;
                }, {});
                document.getElementById('content-rows').innerHTML = response.data.length
                    ? Object.entries(groupedQuestions).map(([type, items]) => `
                        <tr class="question-group-heading"><th colspan="3">${esc(questionTypeLabels[type] ?? type)} <span>(${items.length})</span></th></tr>
                        ${items.map((item) => `<tr>
                            <td>${esc(item.content)}${questionDetails(item)}</td><td>${esc(item.lesson?.title ?? '')}</td>
                            <td class="actions-cell">
                                <button type="button" class="button button-small" data-edit="${item.id}">Sửa</button>
                                <button type="button" class="button button-small button-danger" data-delete="${item.id}">Xóa</button>
                            </td>
                        </tr>`).join('')}
                    `).join('')
                    : `<tr><td colspan="3" class="empty-state">Chưa có ${esc(pageTitle.toLowerCase())} nào.</td></tr>`;
            }
        }

        let pages = '';
        for (let current = 1; current <= response.last_page; current++) {
            pages += `<li class="page-item ${current === response.current_page ? 'active' : ''}">
                <button class="page-link" data-page="${current}">${current}</button>
            </li>`;
        }
        document.getElementById('content-pagination').innerHTML = pages;
    }

    function showForm(item = null) {
        const form = document.getElementById('content-form');
        form.hidden = false;
        document.getElementById('form-title').textContent = item ? `Sửa ${pageTitle.toLowerCase()}` : `Thêm ${pageTitle.toLowerCase()}`;
        document.getElementById('content-id').value = item?.id ?? '';
        document.getElementById('form-error').hidden = true;
        initForm(item);
        if (item && contentType !== 'questions') {
            const fields = contentType === 'grammar'
                ? { ...item, ...parseGrammarContent(item.content) }
                : item;
            for (const [key, value] of Object.entries(fields)) {
                const field = form.querySelector(`[data-field="${key}"]`);
                if (field) field.value = key === 'options' && value ? JSON.stringify(value, null, 2) : value ?? '';
            }
        } else if (contentType === 'vocabularies' && document.getElementById('topic-filter')?.value) {
            form.querySelector('[data-field="lesson_id"]').value = document.getElementById('topic-filter').value;
        }
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.getElementById('create-content')?.addEventListener('click', () => showForm());
    document.getElementById('cancel-edit').addEventListener('click', () => {
        document.getElementById('content-form').hidden = true;
    });

    document.getElementById('content-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const id = document.getElementById('content-id').value;
        const body = Object.fromEntries([...event.currentTarget.querySelectorAll('[data-field]')].map((field) => [field.dataset.field, field.value.trim()]));
        if (contentType === 'grammar') {
            const examples = body.examples.split(/\r?\n/).map((example) => example.trim()).filter(Boolean);
            body.content = [
                body.subtitle,
                body.rule,
                body.formula ? `Công thức: ${body.formula}` : '',
                examples.length ? `Ví dụ:\n- ${examples.join('\n- ')}` : '',
                body.note ? `Ghi chú: ${body.note}` : '',
            ].filter(Boolean).join('\n\n');
            for (const field of ['subtitle', 'rule', 'formula', 'examples', 'note']) delete body[field];
        }
        if (contentType === 'questions') {
            const fields = document.getElementById('question-specific-fields');
            const type = body.type;
            body.options = null;

            if (type === 'multiple_choice') {
                body.options = Object.fromEntries(
                    [...fields.querySelectorAll('[data-choice]')]
                        .map((input) => [input.dataset.choice, input.value.trim()])
                        .filter(([, value]) => value),
                );
            } else if (type === 'matching') {
                const pairs = [...fields.querySelectorAll('[data-match-left]')]
                    .map((leftField) => {
                        const index = leftField.dataset.matchLeft;
                        return [leftField.value.trim(), fields.querySelector(`[data-match-right="${index}"]`).value.trim()];
                    })
                    .filter(([left, right]) => left && right);
                body.options = { left: pairs.map(([left]) => left), right: pairs.map(([, right]) => right) };
                body.answer = Object.fromEntries(pairs);
            } else if (type === 'flashcard') {
                body.options = {
                    back: fields.querySelector('[data-flashcard-back]').value.trim(),
                    illustration: fields.querySelector('[data-flashcard-illustration]').value,
                };
            } else if (type === 'reading') {
                body.options = { passage: fields.querySelector('[data-reading-passage]').value.trim() };
            } else if (type === 'listening') {
                body.options = { audio_url: fields.querySelector('[data-listening-url]').value.trim() };
            } else if (type === 'recording') {
                body.options = { prompt: fields.querySelector('[data-recording-prompt]').value.trim() };
                body.answer = 'manual_review';
            }
        }
        for (const key of ['phonetic', 'part_of_speech', 'example_en', 'example_vi', 'explanation']) {
            if (body[key] === '') body[key] = null;
        }

        try {
            await api(id ? `/admin/${contentType}/${id}` : `/admin/${contentType}`, {
                method: id ? 'PUT' : 'POST', body,
            });
            document.getElementById('content-form').hidden = true;
            document.getElementById('flash').textContent = id ? 'Đã cập nhật nội dung.' : 'Đã thêm nội dung.';
            document.getElementById('flash').hidden = false;
            await loadContent(id ? currentPage : 1);
        } catch (error) {
            const errorBox = document.getElementById('form-error');
            errorBox.textContent = Object.values(error.errors ?? {}).flat().join(' ') || error.message || 'Không thể lưu nội dung.';
            errorBox.hidden = false;
        }
    });

    const contentList = contentType === 'vocabularies' ? 'vocabulary-grid' : contentType === 'grammar' ? 'grammar-grid' : 'content-rows';
    document.getElementById(contentList).addEventListener('click', async (event) => {
        const edit = event.target.closest('[data-edit]');
        const remove = event.target.closest('[data-delete]');
        if (edit) {
            const item = await api(`/admin/${contentType}/${edit.dataset.edit}`);
            if (item) showForm(item);
        }
        if (remove && confirm(`Chuyển ${pageTitle.toLowerCase()} này vào thùng rác?`)) {
            await api(`/admin/${contentType}/${remove.dataset.delete}`, { method: 'DELETE' });
            document.getElementById('flash').textContent = 'Đã chuyển nội dung vào thùng rác.';
            document.getElementById('flash').hidden = false;
            await loadContent(currentPage);
        }
    });

    document.getElementById('content-pagination').addEventListener('click', (event) => {
        const button = event.target.closest('[data-page]');
        if (button) loadContent(Number(button.dataset.page));
    });

    document.getElementById('question-type-filters')?.addEventListener('click', (event) => {
        const button = event.target.closest('[data-type]');
        if (!button) return;
        selectedQuestionType = button.dataset.type;
        document.querySelectorAll('.question-type-filter').forEach((filter) => {
            filter.classList.toggle('active', filter === button);
        });
        loadContent(1);
    });

    async function bootContentPage() {
        const lessonsResponse = await api('/admin/lessons?per_page=100');
        lessonOptions = lessonsResponse?.data ?? [];
        if (contentType === 'vocabularies') {
            const filter = document.getElementById('topic-filter');
            const levelFilter = document.getElementById('level-filter');
            const levelsResponse = await api('/admin/levels');
            levelFilter.innerHTML += (levelsResponse?.levels ?? []).map((level) => `<option value="${esc(level.code)}">${esc(level.name)}</option>`).join('');
            levelFilter.addEventListener('change', () => loadContent(1));
            filter.addEventListener('change', () => loadContent(1));
            document.getElementById('clear-topic').addEventListener('click', () => {
                levelFilter.value = '';
                filter.value = '';
                loadContent(1);
            });

            const importForm = document.getElementById('vocabulary-import-form');
            const importStatus = document.getElementById('vocabulary-import-status');
            document.getElementById('download-vocabulary-template').addEventListener('click', () => {
                const headers = ['level', 'topic', 'lesson_title', 'word', 'phonetic', 'part_of_speech', 'meaning_vi', 'example_en', 'example_vi', 'illustration'];
                const template = new Blob(['\uFEFF' + headers.join(',') + '\r\n'], { type: 'text/csv;charset=utf-8' });
                const downloadUrl = URL.createObjectURL(template);
                const downloadLink = document.createElement('a');
                downloadLink.href = downloadUrl;
                downloadLink.download = 'mau-tu-vung.csv';
                downloadLink.click();
                setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
            });

            importForm.addEventListener('submit', async (event) => {
                event.preventDefault();
                const submitButton = document.getElementById('vocabulary-import-submit');
                submitButton.disabled = true;
                importStatus.hidden = true;

                try {
                    const response = await api('/admin/vocabularies/import', {
                        method: 'POST',
                        body: new FormData(importForm),
                    });
                    importStatus.className = 'alert success';
                    importStatus.textContent = `Đã nhập thành công ${Number(response.imported).toLocaleString('vi-VN')} từ vựng.`;
                    importStatus.hidden = false;
                    importForm.reset();
                    await loadContent(1);
                } catch (error) {
                    const messages = Object.values(error.errors ?? {}).flat();
                    importStatus.className = 'alert error';
                    importStatus.textContent = messages.join(' ') || error.message || 'Không thể nhập file CSV.';
                    importStatus.hidden = false;
                } finally {
                    submitButton.disabled = false;
                }
            });
        }
        await loadContent();
    }
    bootContentPage();
</script>
@endpush
</x-layouts.admin>

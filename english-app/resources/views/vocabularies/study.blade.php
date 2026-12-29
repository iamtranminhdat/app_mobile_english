<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Học từ vựng · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/vocabulary-study.css') }}">
</head>
<body>
    <main class="study-page">
        <header class="study-header">
            <a class="study-brand" href="{{ route('learn.index') }}">Lingua<span>Step</span><i>✦</i></a>
            <label class="study-level-filter">Lọc cấp độ
                <select id="study-level"><option value="">Tất cả cấp độ</option></select>
            </label>
        </header>

        <section class="study-content" aria-labelledby="study-title">
            <div class="study-progress"><span id="study-position">Đang tải...</span><span id="study-level-label"></span></div>
            <article class="study-card" id="study-card" aria-live="polite">
                <div class="study-illustration" id="study-illustration-wrap" hidden>
                    <img id="study-illustration" alt="">
                    <small id="study-illustration-kind"></small>
                </div>
                <div class="study-no-illustration" id="study-no-illustration" hidden><span>Aa</span><p>Mục từ này chưa có minh họa chính xác.</p></div>
                <div class="study-word-row"><h1 id="study-title">Từ vựng</h1><span id="study-part-of-speech"></span></div>
                <p class="study-phonetic" id="study-phonetic"></p>
                <div class="study-definition"><span>NGHĨA</span><p id="study-meaning"></p></div>
                <div class="study-example" id="study-example" hidden><span>VÍ DỤ</span><p id="study-example-en"></p><small id="study-example-vi"></small></div>
                <div class="study-actions">
                    <button type="button" class="study-secondary" id="study-reveal">Hiện từ tiếng Anh</button>
                    <button type="button" class="study-secondary" id="study-again" hidden>Chưa nhớ · Ôn lại sớm</button>
                    <button type="button" class="study-primary" id="study-known" hidden>Đã nhớ · Lên lịch ôn</button>
                    <button type="button" class="study-primary" id="study-next">Từ tiếp theo →</button>
                </div>
            </article>
            <div class="study-footer"><button type="button" id="study-previous" class="study-text-button">← Từ trước</button><span id="study-total"></span><button type="button" id="study-next-bottom" class="study-text-button">Từ tiếp →</button></div>
            <div class="study-error" id="study-error" role="alert" hidden></div>
        </section>
    </main>
    <script src="{{ asset('js/admin.js') }}"></script>
    <script>
        const levelFilter = document.getElementById('study-level');
        const studyError = document.getElementById('study-error');
        const revealButton = document.getElementById('study-reveal');
        const reviewAgainButton = document.getElementById('study-again');
        const reviewKnownButton = document.getElementById('study-known');
        const dueOnly = new URLSearchParams(location.search).get('due') === '1';
        let vocabularyItems = [];
        let currentPage = 1;
        let lastPage = 1;
        let currentIndex = 0;

        function showVocabulary() {
            const item = vocabularyItems[currentIndex];
            const studyCard = document.getElementById('study-card');
            if (!item) {
                studyCard.hidden = true;
                document.getElementById('study-position').textContent = 'Chưa có từ vựng';
                document.getElementById('study-total').textContent = 'Hãy chọn cấp độ khác hoặc quay lại sau.';
                return;
            }

            studyCard.hidden = false;
            const illustration = item.illustration_data;
            const illustrationWrap = document.getElementById('study-illustration-wrap');
            const illustrationImage = document.getElementById('study-illustration');
            illustrationWrap.hidden = !illustration;
            document.getElementById('study-no-illustration').hidden = Boolean(illustration);
            if (illustration) {
                illustrationImage.src = illustration.src;
                illustrationImage.alt = illustration.alt;
                document.getElementById('study-illustration-kind').textContent = illustration.kind === 'exact' ? 'Minh họa chính xác' : 'Minh họa theo chủ đề';
            } else {
                illustrationImage.removeAttribute('src');
            }

            document.getElementById('study-title').textContent = item.word;
            document.getElementById('study-part-of-speech').textContent = item.part_of_speech || '';
            document.getElementById('study-phonetic').textContent = item.phonetic || '';
            document.getElementById('study-meaning').textContent = item.meaning_vi;
            document.getElementById('study-level-label').textContent = item.level || '';
            document.getElementById('study-position').textContent = `${(currentPage - 1) * 100 + currentIndex + 1} / ${document.getElementById('study-total').dataset.total || '—'}`;
            const hasExample = Boolean(item.example_en);
            document.getElementById('study-example').hidden = !hasExample;
            document.getElementById('study-example-en').textContent = item.example_en || '';
            document.getElementById('study-example-vi').textContent = item.example_vi || '';
            revealButton.hidden = false;
            reviewAgainButton.hidden = true;
            reviewKnownButton.hidden = true;
            document.getElementById('study-title').classList.add('study-answer-hidden');
            document.getElementById('study-phonetic').classList.add('study-answer-hidden');
            document.getElementById('study-example').hidden = true;
            revealButton.textContent = 'Hiện từ tiếng Anh';
            document.getElementById('study-previous').disabled = currentPage === 1 && currentIndex === 0;
            const isLast = currentIndex === vocabularyItems.length - 1 && currentPage === lastPage;
            document.getElementById('study-next').disabled = isLast;
            document.getElementById('study-next-bottom').disabled = isLast;
        }

        revealButton.addEventListener('click', () => {
            document.getElementById('study-title').classList.remove('study-answer-hidden');
            document.getElementById('study-phonetic').classList.remove('study-answer-hidden');
            document.getElementById('study-example').hidden = !vocabularyItems[currentIndex]?.example_en;
            revealButton.hidden = true;
            reviewAgainButton.hidden = false;
            reviewKnownButton.hidden = false;
        });

        async function rateCurrentVocabulary(rating) {
            const item = vocabularyItems[currentIndex];
            if (!item) return;
            try {
                await api(`/me/vocabulary-progress/${item.id}/review`, {
                    method: 'POST',
                    body: { rating },
                });
                if (dueOnly && currentIndex === vocabularyItems.length - 1) {
                    vocabularyItems = [];
                    document.getElementById('study-card').hidden = true;
                    document.getElementById('study-position').textContent = 'Bạn đã hoàn thành các từ cần ôn hôm nay.';
                    document.getElementById('study-total').textContent = 'Tiến độ đã được lưu. Hãy quay lại vào lịch ôn tiếp theo.';
                } else {
                    await moveNext();
                }
            } catch (error) {
                studyError.textContent = error.message || 'Không lưu được tiến độ ôn từ.';
                studyError.hidden = false;
            }
        }

        reviewAgainButton.addEventListener('click', () => rateCurrentVocabulary('again'));
        reviewKnownButton.addEventListener('click', () => rateCurrentVocabulary('known'));

        async function loadVocabularyPage() {
            studyError.hidden = true;
            document.getElementById('study-position').textContent = 'Đang tải từ vựng...';
            const params = new URLSearchParams({ page: String(currentPage) });
            if (levelFilter.value) params.set('level', levelFilter.value);
            try {
                const response = await api(dueOnly ? `/me/vocabulary-progress/due?page=${currentPage}` : `/vocabularies?${params}`);
                vocabularyItems = response.data ?? [];
                currentPage = response.current_page ?? 1;
                lastPage = response.last_page ?? 1;
                currentIndex = 0;
                document.getElementById('study-total').dataset.total = Number(response.total ?? 0).toLocaleString('vi-VN');
                document.getElementById('study-total').textContent = `${Number(response.total ?? 0).toLocaleString('vi-VN')} từ`;
                showVocabulary();
            } catch (error) {
                document.getElementById('study-position').textContent = 'Không tải được từ vựng';
                studyError.textContent = error.message || 'Không tải được danh sách từ vựng.';
                studyError.hidden = false;
            }
        }

        async function moveNext() {
            if (currentIndex < vocabularyItems.length - 1) {
                currentIndex++;
                showVocabulary();
            } else if (currentPage < lastPage) {
                currentPage++;
                await loadVocabularyPage();
            }
        }

        function movePrevious() {
            if (currentIndex > 0) {
                currentIndex--;
                showVocabulary();
            } else if (currentPage > 1) {
                currentPage--;
                loadVocabularyPage().then(() => {
                    currentIndex = Math.max(vocabularyItems.length - 1, 0);
                    showVocabulary();
                });
            }
        }

        levelFilter.addEventListener('change', () => {
            currentPage = 1;
            loadVocabularyPage();
        });
        document.getElementById('study-next').addEventListener('click', moveNext);
        document.getElementById('study-next-bottom').addEventListener('click', moveNext);
        document.getElementById('study-previous').addEventListener('click', movePrevious);

        async function startVocabularyStudy() {
            if (!Auth.token) {
                location.href = '/login';
                return;
            }
            try {
                const lessons = await api('/lessons');
                const levels = [...new Set((lessons.data ?? []).map((lesson) => lesson.level))];
                levelFilter.innerHTML = '<option value="">Tất cả cấp độ</option>'
                    + levels.map((level) => `<option value="${esc(level)}">${esc(level)}</option>`).join('');
                if (dueOnly) {
                    document.querySelector('.study-level-filter').hidden = true;
                    document.getElementById('study-position').textContent = 'Từ vựng đến hạn ôn';
                }
                await loadVocabularyPage();
            } catch (error) {
                studyError.textContent = error.message || 'Không tải được lộ trình học.';
                studyError.hidden = false;
            }
        }

        startVocabularyStudy();
    </script>
</body>
</html>

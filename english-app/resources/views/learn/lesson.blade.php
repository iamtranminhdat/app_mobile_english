<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bài học · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/learner.css') }}">
</head>
<body>
<main class="learn-shell">
    <header class="learn-header"><a class="learn-brand" href="{{ route('learn.index') }}">Lingua<span>Step</span></a><a href="{{ route('learn.index') }}">← Lộ trình</a></header>
    <div id="lesson-status" class="learn-notice">Đang tải bài học…</div>
    <article id="lesson-content" hidden>
        <section class="lesson-hero"><span class="level-pill" id="lesson-level"></span><h1 id="lesson-title"></h1><p id="lesson-description"></p></section>
        <section class="content-section"><div class="section-title"><span>01</span><div><h2>Từ vựng</h2><p>Các từ trọng tâm trong bài học</p></div></div><div id="vocabulary-list" class="content-grid"></div></section>
        <section class="content-section"><div class="section-title"><span>02</span><div><h2>Ngữ pháp</h2><p>Quy tắc và ví dụ</p></div></div><div id="grammar-list" class="grammar-list"></div></section>
        <section class="quiz-launch"><div><span class="eyebrow">LUYỆN TẬP</span><h2>Kiểm tra kiến thức</h2><p id="quiz-description"></p></div><button id="start-quiz" type="button">Bắt đầu quiz →</button></section>
        <section id="quiz-panel" class="quiz-panel" hidden><div class="quiz-top"><div><span class="eyebrow">QUIZ BÀI HỌC</span><h2 id="quiz-title"></h2></div><span id="quiz-progress"></span></div><div id="quiz-question"></div><div id="quiz-feedback" role="status"></div><div class="quiz-controls"><button id="quiz-prev" type="button">← Trước</button><button id="quiz-next" type="button">Tiếp →</button><button id="quiz-submit" type="button" hidden>Nộp bài</button></div></section>
    </article>
</main>
<script src="{{ asset('js/admin.js') }}"></script>
<script>
const lessonId = {{ $lessonId }};
let lessonQuestions = [], quizAnswers = {}, quizIndex = 0, quizResults = null, recordedAudio = {};
function renderVocabulary(items) {
    document.getElementById('vocabulary-list').innerHTML = items.length ? items.map((item) => `<article class="vocab-item">${item.illustration_data ? `<img src="${esc(item.illustration_data.src)}" alt="${esc(item.illustration_data.alt)}"><small>${item.illustration_data.kind === 'exact' ? 'Minh họa chính xác' : 'Minh họa chủ đề'}</small>` : ''}<span class="part-pill">${esc(item.part_of_speech || 'Từ vựng')}</span><h3>${esc(item.word)}</h3>${item.phonetic ? `<p class="phonetic">${esc(item.phonetic)}</p>` : ''}<p class="meaning">${esc(item.meaning_vi)}</p>${item.example_en ? `<blockquote>${esc(item.example_en)}<small>${esc(item.example_vi || '')}</small></blockquote>` : ''}</article>`).join('') : '<p class="muted">Bài học chưa có từ vựng.</p>';
}
async function loadLesson() {
    if (!Auth.token) { location.href='/login'; return; }
    const status=document.getElementById('lesson-status');
    try {
        const data=await api(`/lessons/${lessonId}/content`);
        document.getElementById('lesson-title').textContent=data.lesson.title;
        document.getElementById('lesson-level').textContent=data.lesson.level;
        document.getElementById('lesson-description').textContent=data.lesson.description || '';
        renderVocabulary(data.vocabularies || []);
        document.getElementById('grammar-list').innerHTML=(data.grammar_lessons || []).map((item)=>`<article class="grammar-card"><h3>${esc(item.title)}</h3><p>${esc(item.subtitle || item.rule || item.content)}</p>${item.formula ? `<div class="formula">${esc(item.formula)}</div>` : ''}${(item.examples || []).map((example)=>`<p class="grammar-example">${esc(example)}</p>`).join('')}</article>`).join('') || '<p class="muted">Bài học chưa có phần ngữ pháp.</p>';
        document.getElementById('quiz-description').textContent=data.lesson.questions_count ? `${data.lesson.questions_count} câu hỏi để củng cố nội dung vừa học.` : 'Bài học này chưa có câu hỏi.';
        document.getElementById('start-quiz').disabled=!data.lesson.questions_count;
        status.hidden=true; document.getElementById('lesson-content').hidden=false;
    } catch(error) { status.textContent=error.message || 'Không tìm thấy bài học.'; }
}
function renderQuestion() {
    const q=lessonQuestions[quizIndex]; if(!q)return;
    document.getElementById('quiz-title').textContent=q.content;
    document.getElementById('quiz-progress').textContent=`Câu ${quizIndex+1} / ${lessonQuestions.length}`;
    const host=document.getElementById('quiz-question');
    if(q.type==='multiple_choice') {
        host.innerHTML=Object.entries(q.options||{}).map(([key,value])=>`<label class="quiz-option"><input type="radio" name="answer" value="${esc(key)}" ${quizAnswers[q.id]===key?'checked':''}><span>${esc(key)}.</span> ${esc(value)}</label>`).join('');
        host.querySelectorAll('input').forEach((input)=>input.addEventListener('change',()=>quizAnswers[q.id]=input.value));
    } else if(q.type==='flashcard') {
        host.innerHTML=`<div class="flashcard"><p id="flashcard-back">Lật thẻ để xem đáp án.</p><button id="reveal-card" type="button">Lật thẻ</button><div class="flashcard-ratings" hidden><button data-rating="again" type="button">Chưa nhớ</button><button data-rating="known" type="button">Đã nhớ</button></div></div>`;
        document.getElementById('reveal-card').onclick=async()=>{const back=await api(`/lessons/${lessonId}/quiz/${q.id}/flashcard`);document.getElementById('flashcard-back').textContent=back.back;host.querySelector('.flashcard-ratings').hidden=false;};
        host.querySelectorAll('[data-rating]').forEach((button)=>button.onclick=()=>quizAnswers[q.id]=button.dataset.rating);
    } else if(q.type==='matching') {
        const left=q.options?.left||[], right=q.options?.right||[];
        const saved=quizAnswers[q.id]||{};
        host.innerHTML=left.map((term,index)=>`<label class="quiz-match"><span>${esc(term)}</span><select data-match="${esc(term)}"><option value="">Chọn nghĩa…</option>${right.map((meaning)=>`<option value="${esc(meaning)}" ${saved[term]===meaning?'selected':''}>${esc(meaning)}</option>`).join('')}</select></label>`).join('');
        const update=()=>quizAnswers[q.id]=Object.fromEntries([...host.querySelectorAll('[data-match]')].map((select)=>[select.dataset.match,select.value]));
        host.querySelectorAll('select').forEach((select)=>select.addEventListener('change',update));
    } else if(q.type==='recording') {
        host.innerHTML=`<p>${esc(q.options?.prompt||'Đọc câu trả lời bằng tiếng Anh.')}</p><button type="button" id="record-answer">${recordedAudio[q.id]?'Ghi âm lại':'Bắt đầu ghi âm'}</button><span id="record-status"></span>`;
        document.getElementById('record-answer').onclick=async(event)=>{
            if(!window.MediaRecorder){document.getElementById('record-status').textContent='Trình duyệt này chưa hỗ trợ ghi âm.';return;}
            try{
                const stream=await navigator.mediaDevices.getUserMedia({audio:true});
                const recorder=new MediaRecorder(stream), chunks=[];
                event.currentTarget.disabled=true;document.getElementById('record-status').textContent='Đang ghi âm… bấm lại để kết thúc.';
                recorder.ondataavailable=(e)=>{if(e.data.size)chunks.push(e.data);};
                recorder.onstop=()=>{recordedAudio[q.id]=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});stream.getTracks().forEach((track)=>track.stop());event.currentTarget.disabled=false;event.currentTarget.textContent='Ghi âm lại';document.getElementById('record-status').textContent='Đã lưu bản ghi.';quizAnswers[q.id]='recorded';};
                event.currentTarget.onclick=()=>recorder.stop();
                recorder.start();
            }catch(error){document.getElementById('record-status').textContent='Cần cho phép sử dụng micro để ghi âm.';}
        };
    } else if(q.type==='reading') {
        host.innerHTML=`<blockquote>${esc(q.options?.passage||'')}</blockquote><input class="quiz-text" id="answer-input" placeholder="Nhập câu trả lời"><p class="muted">Hãy đọc đoạn văn rồi trả lời câu hỏi.</p>`;
        const input=host.querySelector('input'); input.value=quizAnswers[q.id]||''; input.oninput=()=>quizAnswers[q.id]=input.value;
    } else if(q.type==='listening') {
        host.innerHTML=`${q.options?.audio_url?`<audio controls src="${esc(q.options.audio_url)}"></audio>`:''}<input class="quiz-text" id="answer-input" placeholder="Nhập câu trả lời sau khi nghe">`;
        const input=host.querySelector('input'); input.value=quizAnswers[q.id]||''; input.oninput=()=>quizAnswers[q.id]=input.value;
    } else {
        host.innerHTML=`<input class="quiz-text" id="answer-input" placeholder="${q.type==='fill_blank'?'Điền từ còn thiếu':'Nhập câu trả lời'}">`;
        const input=host.querySelector('input'); input.value=quizAnswers[q.id]||''; input.oninput=()=>quizAnswers[q.id]=input.value;
    }
    document.getElementById('quiz-feedback').textContent=quizResults?.[q.id] || '';
    document.getElementById('quiz-prev').disabled=quizIndex===0;
    document.getElementById('quiz-next').hidden=quizIndex===lessonQuestions.length-1;
    document.getElementById('quiz-submit').hidden=quizIndex!==lessonQuestions.length-1;
}
document.getElementById('start-quiz').onclick=async()=>{
    const data=await api(`/lessons/${lessonId}/quiz`);
    lessonQuestions=data.questions||[]; quizAnswers={}; quizResults=null; quizIndex=0;
    document.getElementById('quiz-panel').hidden=false; renderQuestion(); document.getElementById('quiz-panel').scrollIntoView({behavior:'smooth'});
};
document.getElementById('quiz-prev').onclick=()=>{quizIndex--;renderQuestion();};
document.getElementById('quiz-next').onclick=()=>{quizIndex++;renderQuestion();};
document.getElementById('quiz-submit').onclick=async()=>{
    const answers=lessonQuestions.map((q)=>({question_id:q.id,...(q.type==='recording'?{}:{answer:quizAnswers[q.id]})}));
    if(answers.some((answer,index)=>lessonQuestions[index].type!=='recording'&&(answer.answer===undefined||answer.answer===''||answer.answer===null||(typeof answer.answer==='object'&&Object.values(answer.answer).some((value)=>!value))))){document.getElementById('quiz-feedback').textContent='Hãy hoàn thành tất cả câu hỏi trước khi nộp.';return;}
    try {
        const hasRecording=lessonQuestions.some((q)=>q.type==='recording');
        if(lessonQuestions.some((q)=>q.type==='recording'&&!recordedAudio[q.id])){document.getElementById('quiz-feedback').textContent='Hãy ghi âm phần trả lời trước khi nộp.';return;}
        let body={answers};
        if(hasRecording){
            body=new FormData();
            answers.forEach((answer,index)=>{
                body.append(`answers[${index}][question_id]`,answer.question_id);
                if(answer.answer!==undefined)body.append(`answers[${index}][answer]`,typeof answer.answer==='object'?JSON.stringify(answer.answer):answer.answer);
                if(lessonQuestions[index].type==='recording')body.append(`answers[${index}][audio]`,recordedAudio[lessonQuestions[index].id],'answer.webm');
            });
        }
        const result=await api(`/lessons/${lessonId}/quiz/submit`,{method:'POST',body});
        quizResults=Object.fromEntries((result.results||[]).map((item)=>[item.question_id,item.status==='graded'?(item.is_correct?'✓ Chính xác':'Đáp án: '+item.correct_answer):'Đã ghi nhận']));
        document.getElementById('quiz-feedback').textContent=`Kết quả: ${result.correct_answers} / ${result.graded_questions} câu đúng${result.pending_review_questions?' · Có bài ghi âm đang chờ giáo viên đánh giá.':''}`;
        document.getElementById('quiz-submit').disabled=true; renderQuestion();
    } catch(error){document.getElementById('quiz-feedback').textContent=error.message||'Không nộp được bài.';}
};
loadLesson();
</script>
</body></html>

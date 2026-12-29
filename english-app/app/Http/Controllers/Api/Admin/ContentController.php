<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\GrammarLesson;
use App\Models\LearningLevel;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Vocabulary;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ContentController extends Controller
{
    public function vocabularyIllustrations(): JsonResponse
    {
        return response()->json(['illustrations' => Vocabulary::illustrationChoices()]);
    }

    public function vocabularyTopics(): JsonResponse
    {
        $topics = Vocabulary::query()->whereNotNull('topic')->distinct()->orderBy('topic')->pluck('topic')
            ->merge(Lesson::query()->whereHas('vocabularies')->orderBy('title')->pluck('title'))
            ->filter(static fn (string $topic): bool => trim($topic) !== '')
            ->unique(fn (string $topic): string => mb_strtolower(trim($topic)))
            ->values();

        return response()->json(['topics' => $topics]);
    }

    public function importVocabularies(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:10240'],
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'rb');
        if (! is_resource($handle)) {
            return response()->json(['message' => 'Không thể đọc file CSV.'], 422);
        }

        $headers = fgetcsv($handle, 0, ',', '"', '');
        if (! is_array($headers)) {
            fclose($handle);

            return response()->json(['message' => 'File CSV chưa có dòng tiêu đề.'], 422);
        }

        $headers[0] = preg_replace('/^\xEF\xBB\xBF/', '', (string) $headers[0]) ?? (string) $headers[0];
        $headers = array_map(static fn (mixed $header): string => mb_strtolower(trim((string) $header)), $headers);
        $requiredHeaders = ['word', 'meaning_vi'];
        $allowedHeaders = [...$requiredHeaders, 'level', 'topic', 'lesson_title', 'phonetic', 'part_of_speech', 'example_en', 'example_vi', 'illustration'];
        $missingHeaders = array_diff($requiredHeaders, $headers);
        $unknownHeaders = array_diff($headers, $allowedHeaders);

        if ($missingHeaders !== [] || $unknownHeaders !== [] || count($headers) !== count(array_unique($headers))) {
            fclose($handle);

            return response()->json([
                'message' => 'Tên cột CSV không hợp lệ.',
                'errors' => [
                    'file' => [
                        $missingHeaders !== [] ? 'Thiếu cột bắt buộc: '.implode(', ', $missingHeaders).'.' : null,
                        $unknownHeaders !== [] ? 'Cột không được hỗ trợ: '.implode(', ', $unknownHeaders).'.' : null,
                        count($headers) !== count(array_unique($headers)) ? 'Tên cột không được trùng nhau.' : null,
                    ],
                ],
            ], 422);
        }

        $rows = [];
        $errors = [];
        $rowNumber = 1;
        $levelCodes = LearningLevel::query()->pluck('code')->all();
        $rowRules = [
            'level' => ['nullable', 'string', Rule::in($levelCodes)],
            'topic' => ['nullable', 'string', 'max:255'],
            'lesson_title' => ['nullable', 'string', 'max:255'],
            'word' => ['required', 'string', 'max:255'],
            'phonetic' => ['nullable', 'string', 'max:255'],
            'part_of_speech' => ['nullable', 'string', 'max:20'],
            'meaning_vi' => ['required', 'string', 'max:255'],
            'example_en' => ['nullable', 'string'],
            'example_vi' => ['nullable', 'string'],
            'illustration' => ['nullable', 'string', Rule::in([...array_keys(Vocabulary::ILLUSTRATIONS), 'none'])],
        ];

        while (($columns = fgetcsv($handle, 0, ',', '"', '')) !== false) {
            $rowNumber++;
            if ($columns === [null] || count(array_filter($columns, static fn (mixed $value): bool => trim((string) $value) !== '')) === 0) {
                continue;
            }
            if (count($columns) > count($headers)) {
                $errors[] = "Dòng {$rowNumber}: có nhiều ô hơn số cột trong tiêu đề.";
                continue;
            }

            $values = array_pad($columns, count($headers), '');
            $row = array_combine($headers, array_slice($values, 0, count($headers)));
            $row = array_map(static fn (mixed $value): ?string => trim((string) $value) === '' ? null : trim((string) $value), $row);
            $validator = Validator::make($row, $rowRules);

            if ($validator->fails()) {
                $errors[] = "Dòng {$rowNumber}: ".implode(' ', $validator->errors()->all());
                continue;
            }

            $rows[] = ['row_number' => $rowNumber, 'data' => $validator->validated()];
        }
        fclose($handle);

        if ($rows === [] && $errors === []) {
            $errors[] = 'File không có dòng từ vựng nào để nhập.';
        }

        $lessons = Lesson::query()->get(['id', 'level', 'title']);
        $seenSenses = [];
        $records = [];

        foreach ($rows as $row) {
            $data = $row['data'];
            $lessonId = null;
            if (! empty($data['lesson_title'])) {
                if (empty($data['level'])) {
                    $errors[] = "Dòng {$row['row_number']}: cần có level khi dùng lesson_title.";
                    continue;
                }
                $matchingLessons = $lessons->filter(fn (Lesson $lesson): bool => $this->lessonKey($lesson->level, $lesson->title) === $this->lessonKey($data['level'], $data['lesson_title']));
                if ($matchingLessons->count() !== 1) {
                    $errors[] = $matchingLessons->isEmpty()
                        ? "Dòng {$row['row_number']}: không tìm thấy bài học \"{$data['lesson_title']}\" ở cấp độ {$data['level']}."
                        : "Dòng {$row['row_number']}: có nhiều bài học cùng tên \"{$data['lesson_title']}\" ở cấp độ {$data['level']}; hãy đổi tên để phân biệt.";
                    continue;
                }
                $lessonId = $matchingLessons->first()->id;
            }

            $senseKey = $this->vocabularySenseKey($lessonId ?? 'standalone|'.mb_strtolower($data['level'] ?? '').'|'.mb_strtolower($data['topic'] ?? ''), $data['word'], $data['part_of_speech'] ?? null, $data['meaning_vi']);
            $duplicateExists = Vocabulary::query()
                ->whereRaw('LOWER(word) = ?', [mb_strtolower($data['word'])])
                ->whereRaw('LOWER(COALESCE(part_of_speech, \'\')) = ?', [mb_strtolower($data['part_of_speech'] ?? '')])
                ->whereRaw('LOWER(meaning_vi) = ?', [mb_strtolower($data['meaning_vi'])])
                ->when($lessonId !== null, fn (Builder $query) => $query->where('lesson_id', $lessonId), fn (Builder $query) => $query->whereNull('lesson_id')->whereRaw('LOWER(COALESCE(level, \'\')) = ?', [mb_strtolower($data['level'] ?? '')])->whereRaw('LOWER(COALESCE(topic, \'\')) = ?', [mb_strtolower($data['topic'] ?? '')]))
                ->exists();
            if ($duplicateExists || isset($seenSenses[$senseKey])) {
                $errors[] = "Dòng {$row['row_number']}: mục từ \"{$data['word']}\" với loại từ và nghĩa này đã tồn tại trong cùng chủ đề.";
                continue;
            }

            $seenSenses[$senseKey] = true;
            $illustration = $data['illustration'] ?? null;
            if ($illustration === 'none') {
                $illustration = 'none';
            } elseif ($illustration === null) {
                $illustration = Vocabulary::suggestIllustration($data['meaning_vi'])['key'] ?? null;
            }

            $records[] = [
                'lesson_id' => $lessonId,
                'level' => $data['level'] ?? null,
                'topic' => $data['topic'] ?? (! empty($data['lesson_title']) ? $data['lesson_title'] : null),
                'word' => $data['word'],
                'phonetic' => $data['phonetic'] ?? null,
                'part_of_speech' => $data['part_of_speech'] ?? null,
                'meaning_vi' => $data['meaning_vi'],
                'example_en' => $data['example_en'] ?? null,
                'example_vi' => $data['example_vi'] ?? null,
                'illustration' => $illustration,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        if ($errors !== []) {
            return response()->json([
                'message' => 'Chưa nhập dữ liệu. Hãy sửa các lỗi trong file rồi thử lại.',
                'errors' => ['rows' => $errors],
            ], 422);
        }

        DB::transaction(function () use ($records): void {
            foreach (array_chunk($records, 500) as $chunk) {
                Vocabulary::query()->insert($chunk);
            }
        });

        return response()->json(['message' => 'Đã nhập từ vựng thành công.', 'imported' => count($records)]);
    }

    public function trash(string $contentType): JsonResponse
    {
        $query = $this->query($contentType)->onlyTrashed();
        if ($contentType === 'lessons') {
            $query->withCount('vocabularies');
        } else {
            $query->with($contentType === 'vocabularies' ? 'lesson:id,title,level' : 'lesson:id,title');
        }

        return response()->json($query->orderByDesc('deleted_at')->paginate(10));
    }

    public function restore(string $contentType, int $contentId): JsonResponse
    {
        $this->query($contentType)->onlyTrashed()->findOrFail($contentId)->restore();

        return response()->json(['message' => 'Đã khôi phục nội dung.']);
    }

    public function forceDestroy(string $contentType, int $contentId): JsonResponse
    {
        $this->query($contentType)->onlyTrashed()->findOrFail($contentId)->forceDelete();

        return response()->json(['message' => 'Đã xóa vĩnh viễn nội dung.']);
    }

    public function index(Request $request, string $contentType): JsonResponse
    {
        if ($contentType === 'vocabularies') {
            $query = Vocabulary::with('lesson:id,title,level');
            $filters = $request->validate([
                'lesson_id' => ['nullable', 'integer', 'exists:lessons,id'],
                'level' => ['nullable', 'string', Rule::in(LearningLevel::query()->pluck('code')->all())],
                'topic' => ['nullable', 'string', 'max:255'],
            ]);

            if (isset($filters['lesson_id'])) {
                $query->where('lesson_id', $filters['lesson_id']);
            }
            if (isset($filters['level'])) {
                $query->where(function (Builder $levelQuery) use ($filters): void {
                    $levelQuery->where('level', $filters['level'])
                        ->orWhereHas('lesson', fn (Builder $lessonQuery) => $lessonQuery->where('level', $filters['level']));
                });
            }
            if (isset($filters['topic'])) {
                $query->where(function (Builder $topicQuery) use ($filters): void {
                    $topicQuery->where('topic', 'like', '%'.$filters['topic'].'%')
                        ->orWhereHas('lesson', fn (Builder $lessonQuery) => $lessonQuery->where('title', 'like', '%'.$filters['topic'].'%'));
                });
            }

            return response()->json($query->latest()->paginate(10)->through(function (Vocabulary $vocabulary): Vocabulary {
                $vocabulary->setAttribute('illustration_data', $vocabulary->illustrationData());

                return $vocabulary;
            }));
        }

        if ($contentType === 'grammar') {
            return response()->json(GrammarLesson::with('lesson:id,title')->latest()->paginate(10));
        }

        if ($contentType === 'questions') {
            $query = Question::with('lesson:id,title');
            if ($request->filled('type')) {
                $filters = $request->validate([
                    'type' => ['required', 'string', Rule::in(Question::TYPES)],
                ]);
                $query->where('type', $filters['type']);
            }

            return response()->json($query->latest()->paginate(10));
        }

        abort(404);
    }

    public function show(string $contentType, int $contentId): JsonResponse
    {
        $query = $this->query($contentType);
        if ($contentType !== 'lessons') {
            $query->with($contentType === 'vocabularies' ? 'lesson:id,title,level' : 'lesson:id,title');
        }

        return response()->json($query->findOrFail($contentId));
    }

    public function store(Request $request, string $contentType): JsonResponse
    {
        $validated = $this->validatedData($request, $contentType);
        $modelClass = $this->model($contentType);
        $item = $modelClass::create($validated);

        return response()->json($item->load($contentType === 'vocabularies' ? 'lesson:id,title,level' : 'lesson:id,title'), 201);
    }

    public function storeVocabularyWithLesson(Request $request): JsonResponse
    {
        $lessonData = $request->validate([
            'lesson.title' => ['required', 'string', 'max:255'],
            'lesson.level' => ['required', 'string', Rule::in(Lesson::levels())],
            'lesson.description' => ['nullable', 'string'],
            'lesson.sort_order' => ['required', 'integer', 'min:0'],
            'lesson.is_published' => ['required', 'boolean'],
        ])['lesson'];
        $request->merge([
            'level' => $request->input('level') ?: $lessonData['level'],
            'topic' => $request->input('topic') ?: $lessonData['title'],
        ]);
        $vocabularyData = $this->validatedData($request, 'vocabularies');

        $vocabulary = DB::transaction(function () use ($lessonData, $vocabularyData): Vocabulary {
            $lesson = Lesson::create($lessonData);
            $vocabularyData['lesson_id'] = $lesson->id;
            $vocabularyData['level'] = $vocabularyData['level'] ?? $lesson->level;
            $vocabularyData['topic'] = $vocabularyData['topic'] ?? $lesson->title;

            return Vocabulary::create($vocabularyData);
        });

        return response()->json($vocabulary->load('lesson:id,title,level'), 201);
    }

    public function update(Request $request, string $contentType, int $contentId): JsonResponse
    {
        $item = $this->query($contentType)->findOrFail($contentId);
        $item->update($this->validatedData($request, $contentType, $contentId));

        return response()->json($item->refresh()->load($contentType === 'vocabularies' ? 'lesson:id,title,level' : 'lesson:id,title'));
    }

    public function destroy(string $contentType, int $contentId): JsonResponse
    {
        $this->query($contentType)->findOrFail($contentId)->delete();

        return response()->json(['message' => 'Đã chuyển nội dung vào thùng rác.']);
    }

    private function validatedData(Request $request, string $contentType, ?int $ignoreVocabularyId = null): array
    {
        if ($contentType === 'questions') {
            return $this->validatedQuestionData($request);
        }

        if ($contentType === 'vocabularies') {
            $rules = [
                'lesson_id' => ['nullable', 'integer', 'exists:lessons,id'],
                'level' => ['nullable', 'string', Rule::in(LearningLevel::query()->pluck('code')->all())],
                'topic' => ['nullable', 'string', 'max:255'],
                'word' => ['required', 'string', 'max:255'],
                'phonetic' => ['nullable', 'string', 'max:255'],
                'part_of_speech' => ['nullable', 'string', 'max:20'],
                'meaning_vi' => ['required', 'string', 'max:255'],
                'example_en' => ['nullable', 'string'],
                'example_vi' => ['nullable', 'string'],
                'illustration' => ['nullable', 'string', Rule::in([...array_keys(Vocabulary::ILLUSTRATIONS), 'none'])],
            ];
        } elseif ($contentType === 'grammar') {
            $rules = [
                'lesson_id' => ['required', 'integer', 'exists:lessons,id'],
                'title' => ['required', 'string', 'max:255'],
                'content' => ['required', 'string'],
            ];
        } else {
            abort(404);
        }

        $validated = Validator::make($request->all(), $rules)->validate();

        if ($contentType === 'vocabularies') {
            if (($validated['illustration'] ?? null) === 'none') {
                $validated['illustration'] = 'none';
            } else {
                $validated['illustration'] = $validated['illustration']
                    ?? Vocabulary::suggestIllustration($validated['meaning_vi'])['key']
                    ?? null;
            }

            if (! empty($validated['lesson_id'])) {
                $validated['level'] = Lesson::query()->findOrFail($validated['lesson_id'])->level;
            }

            $duplicateQuery = Vocabulary::query()
                ->whereRaw('LOWER(word) = ?', [mb_strtolower(trim($validated['word']))])
                ->whereRaw('LOWER(COALESCE(part_of_speech, \'\')) = ?', [mb_strtolower(trim($validated['part_of_speech'] ?? ''))])
                ->whereRaw('LOWER(meaning_vi) = ?', [mb_strtolower(trim($validated['meaning_vi']))]);

            if (! empty($validated['lesson_id'])) {
                $duplicateQuery->where('lesson_id', $validated['lesson_id']);
            } else {
                $duplicateQuery->whereNull('lesson_id')
                    ->whereRaw('LOWER(COALESCE(level, \'\')) = ?', [mb_strtolower($validated['level'] ?? '')])
                    ->whereRaw('LOWER(COALESCE(topic, \'\')) = ?', [mb_strtolower(trim($validated['topic'] ?? ''))]);
            }

            if ($ignoreVocabularyId !== null) {
                $duplicateQuery->where('id', '<>', $ignoreVocabularyId);
            }

            if ($duplicateQuery->exists()) {
                throw ValidationException::withMessages([
                    'word' => 'Từ này cùng từ loại và nghĩa đã có trong chủ đề/cấp độ đang chọn.',
                ]);
            }
        }

        return $validated;
    }

    /** @return array<string, mixed> */
    private function validatedQuestionData(Request $request): array
    {
        $type = $request->input('type');
        $rules = [
            'lesson_id' => ['required', 'integer', 'exists:lessons,id'],
            'type' => ['required', 'string', Rule::in(Question::TYPES)],
            'content' => ['required', 'string', 'max:2000'],
            'options' => ['nullable', 'array'],
            'answer' => ['nullable'],
            'explanation' => ['nullable', 'string', 'max:2000'],
        ];

        if ($type === 'multiple_choice') {
            $rules['options'] = ['required', 'array', 'min:2'];
            $rules['options.*'] = ['required', 'string', 'max:500'];
            $rules['answer'] = ['required', 'string'];
        } elseif ($type === 'matching') {
            $rules['options'] = ['required', 'array:left,right'];
            $rules['options.left'] = ['required', 'array', 'min:2'];
            $rules['options.left.*'] = ['required', 'string', 'distinct', 'max:255'];
            $rules['options.right'] = ['required', 'array', 'min:2'];
            $rules['options.right.*'] = ['required', 'string', 'distinct', 'max:255'];
            $rules['answer'] = ['required', 'array', 'min:2'];
            $rules['answer.*'] = ['required', 'string', 'max:255'];
        } elseif ($type === 'fill_blank' || $type === 'translation') {
            $rules['answer'] = ['required', 'string', 'max:255'];
        } elseif ($type === 'flashcard') {
            $rules['options'] = ['required', 'array:back,illustration'];
            $rules['options.back'] = ['required', 'string', 'max:1000'];
            $rules['options.illustration'] = ['nullable', 'string', Rule::in(array_keys(Question::FLASHCARD_ILLUSTRATIONS))];
            $rules['answer'] = ['required', 'string', 'max:255'];
        } elseif ($type === 'reading') {
            $rules['options'] = ['required', 'array:passage'];
            $rules['options.passage'] = ['required', 'string', 'max:10000'];
            $rules['answer'] = ['required', 'string', 'max:255'];
        } elseif ($type === 'listening') {
            $rules['options'] = ['required', 'array:audio_url'];
            $rules['options.audio_url'] = ['required', 'url', 'max:2048'];
            $rules['answer'] = ['required', 'string', 'max:255'];
        } elseif ($type === 'recording') {
            $rules['options'] = ['required', 'array:prompt'];
            $rules['options.prompt'] = ['required', 'string', 'max:1000'];
        } else {
            $rules['answer'] = ['required', 'string', 'max:255'];
        }

        $validated = Validator::make($request->all(), $rules, [
            'answer.required' => 'Hãy nhập đáp án cho câu hỏi.',
            'options.required' => 'Hãy điền đủ thông tin theo dạng câu hỏi đã chọn.',
            'options.*.required' => 'Không để trống lựa chọn.',
            'options.left.min' => 'Câu hỏi nối từ cần ít nhất hai cặp.',
            'options.right.min' => 'Câu hỏi nối từ cần ít nhất hai cặp.',
        ], [
            'lesson_id' => 'bài học',
            'type' => 'dạng câu hỏi',
            'content' => 'nội dung câu hỏi',
            'options' => 'thông tin câu hỏi',
            'answer' => 'đáp án',
            'explanation' => 'giải thích',
        ])->validate();

        if ($type === 'multiple_choice' && ! array_key_exists($validated['answer'], $validated['options'])) {
            throw ValidationException::withMessages([
                'answer' => 'Đáp án phải khớp với một trong các lựa chọn.',
            ]);
        }

        if ($type === 'matching') {
            $leftItems = $validated['options']['left'];
            $rightItems = $validated['options']['right'];
            $answerPairs = $validated['answer'];
            if (count($answerPairs) !== count($leftItems)
                || count($leftItems) !== count($rightItems)
                || count(array_unique($answerPairs)) !== count($answerPairs)
                || array_diff(array_keys($answerPairs), $leftItems) !== []
                || array_diff($leftItems, array_keys($answerPairs)) !== []
                || array_diff($answerPairs, $rightItems) !== []) {
                throw ValidationException::withMessages([
                    'answer' => 'Ghép đủ mỗi từ bên trái với một lựa chọn khác nhau bên phải.',
                ]);
            }
        }

        $answer = $type === 'recording' ? 'manual_review' : $validated['answer'];
        if (is_array($answer)) {
            $answer = json_encode($answer, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        }

        if (strlen($answer) > 255) {
            throw ValidationException::withMessages([
                'answer' => 'Đáp án quá dài. Hãy rút gọn các cặp nối để lưu được câu hỏi.',
            ]);
        }

        $validated['answer'] = $answer;

        return $validated;
    }

    private function query(string $contentType): \Illuminate\Database\Eloquent\Builder
    {
        $modelClass = $this->model($contentType);

        return $modelClass::query();
    }

    /**
     * @return class-string<Model>
     */
    private function model(string $contentType): string
    {
        return match ($contentType) {
            'lessons' => Lesson::class,
            'vocabularies' => Vocabulary::class,
            'grammar' => GrammarLesson::class,
            'questions' => Question::class,
            default => abort(404),
        };
    }

    private function lessonKey(string $level, string $title): string
    {
        return $level.'|'.mb_strtolower(trim($title));
    }

    private function vocabularySenseKey(int|string $lessonId, string $word, ?string $partOfSpeech, string $meaning): string
    {
        return implode('|', [
            $lessonId,
            mb_strtolower(trim($word)),
            mb_strtolower(trim($partOfSpeech ?? '')),
            mb_strtolower(trim($meaning)),
        ]);
    }
}

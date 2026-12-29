<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GrammarLesson;
use App\Models\Lesson;
use App\Models\Vocabulary;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LearningContentController extends Controller
{
    public function lessons(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'level' => ['nullable', 'string', Rule::in(Lesson::levels())],
        ]);

        $lessons = Lesson::query()
            ->where('is_published', true)
            ->when($filters['level'] ?? null, fn (Builder $query, string $level) => $query->where('level', $level))
            ->withCount(['vocabularies', 'grammarLessons', 'questions'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate(100);

        return response()->json($lessons);
    }

    public function lesson(Lesson $lesson): JsonResponse
    {
        abort_unless($lesson->is_published, 404);

        return response()->json($this->lessonData($lesson));
    }

    public function lessonContent(Lesson $lesson): JsonResponse
    {
        abort_unless($lesson->is_published, 404);

        return response()->json([
            'lesson' => $this->lessonData($lesson),
            'vocabularies' => $lesson->vocabularies()->with('lesson:id,title,level')->orderBy('word')->get()->map(fn (Vocabulary $vocabulary): array => $this->vocabularyData($vocabulary)),
            'grammar_lessons' => $lesson->grammarLessons()->orderBy('id')->get()->map(fn (GrammarLesson $grammarLesson): array => $this->grammarData($grammarLesson)),
        ]);
    }

    public function vocabularies(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'lesson_id' => ['nullable', 'integer', 'exists:lessons,id'],
            'level' => ['nullable', 'string', Rule::in(Lesson::levels())],
            'topic' => ['nullable', 'string', 'max:255'],
        ]);

        $vocabularies = Vocabulary::query()
            ->where(function (Builder $query): void {
                $query->whereNull('lesson_id')
                    ->orWhereHas('lesson', fn (Builder $lessonQuery) => $lessonQuery->where('is_published', true));
            })
            ->when($filters['lesson_id'] ?? null, fn (Builder $query, int $lessonId) => $query->where('lesson_id', $lessonId))
            ->when($filters['level'] ?? null, function (Builder $query, string $level): void {
                $query->where(function (Builder $levelQuery) use ($level): void {
                    $levelQuery->where('level', $level)
                        ->orWhereHas('lesson', fn (Builder $lessonQuery) => $lessonQuery->where('level', $level));
                });
            })
            ->when($filters['topic'] ?? null, function (Builder $query, string $topic): void {
                $query->where(function (Builder $topicQuery) use ($topic): void {
                    $topicQuery->where('topic', 'like', '%'.$topic.'%')
                        ->orWhereHas('lesson', fn (Builder $lessonQuery) => $lessonQuery->where('title', 'like', '%'.$topic.'%'));
                });
            })
            ->with('lesson:id,title,level')
            ->orderBy('word')
            ->paginate(100);

        return response()->json($vocabularies->through(function (Vocabulary $vocabulary): Vocabulary {
            $vocabulary->setAttribute('illustration_data', $vocabulary->illustrationData());
            $vocabulary->setAttribute('example_vi', $this->exampleTranslation($vocabulary));

            return $vocabulary;
        }));
    }

    public function grammarLessons(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'lesson_id' => ['nullable', 'integer', 'exists:lessons,id'],
            'level' => ['nullable', 'string', Rule::in(Lesson::levels())],
        ]);

        $grammarLessons = GrammarLesson::query()
            ->whereHas('lesson', function (Builder $query) use ($filters): void {
                $query->where('is_published', true);
                if (isset($filters['level'])) {
                    $query->where('level', $filters['level']);
                }
            })
            ->when($filters['lesson_id'] ?? null, fn (Builder $query, int $lessonId) => $query->where('lesson_id', $lessonId))
            ->with('lesson:id,title,level')
            ->orderBy('title')
            ->paginate(100);

        return response()->json($grammarLessons->through(fn (GrammarLesson $grammarLesson): array => $this->grammarData($grammarLesson)));
    }

    /** @return array<string, mixed> */
    private function lessonData(Lesson $lesson): array
    {
        return [
            'id' => $lesson->id,
            'title' => $lesson->title,
            'level' => $lesson->level,
            'description' => $lesson->description,
            'sort_order' => $lesson->sort_order,
            'vocabularies_count' => $lesson->vocabularies()->count(),
            'grammar_lessons_count' => $lesson->grammarLessons()->count(),
            'questions_count' => $lesson->questions()->count(),
        ];
    }

    /** @return array<string, mixed> */
    private function vocabularyData(Vocabulary $vocabulary): array
    {
        return [
            'id' => $vocabulary->id,
            'lesson_id' => $vocabulary->lesson_id,
            'level' => $vocabulary->level ?? $vocabulary->lesson?->level,
            'topic' => $vocabulary->topic ?? $vocabulary->lesson?->title,
            'word' => $vocabulary->word,
            'phonetic' => $vocabulary->phonetic,
            'part_of_speech' => $vocabulary->part_of_speech,
            'meaning_vi' => $vocabulary->meaning_vi,
            'example_en' => $vocabulary->example_en,
            'example_vi' => $this->exampleTranslation($vocabulary),
            'illustration_data' => $vocabulary->illustrationData(),
        ];
    }

    private function exampleTranslation(Vocabulary $vocabulary): ?string
    {
        if (filled($vocabulary->example_vi)) {
            return $vocabulary->example_vi;
        }

        static $translations = null;
        $translations ??= json_decode(
            file_get_contents(database_path('seeders/data/sentence_translations.json')),
            true,
            flags: JSON_THROW_ON_ERROR,
        );

        return $translations[$vocabulary->example_en ?? ''] ?? null;
    }

    /** @return array<string, mixed> */
    private function grammarData(GrammarLesson $grammarLesson): array
    {
        $sections = preg_split('/\R\s*\R/', trim($grammarLesson->content)) ?: [];
        $parsed = [
            'subtitle' => $sections[0] ?? '',
            'rule' => $sections[1] ?? $grammarLesson->content,
            'formula' => null,
            'examples' => [],
            'note' => null,
        ];

        foreach (array_slice($sections, 2) as $section) {
            if (str_starts_with($section, 'Công thức:')) {
                $parsed['formula'] = trim(substr($section, strlen('Công thức:')));
            } elseif (str_starts_with($section, 'Ví dụ:')) {
                $parsed['examples'] = array_values(array_filter(array_map(
                    static fn (string $line): string => trim((string) preg_replace('/^\s*-\s*/', '', $line)),
                    array_slice(preg_split('/\R/', $section) ?: [], 1),
                )));
            } elseif (str_starts_with($section, 'Ghi chú:')) {
                $parsed['note'] = trim(substr($section, strlen('Ghi chú:')));
            }
        }

        return [
            'id' => $grammarLesson->id,
            'lesson_id' => $grammarLesson->lesson_id,
            'title' => $grammarLesson->title,
            'content' => $grammarLesson->content,
            ...$parsed,
            'lesson' => $grammarLesson->lesson ? [
                'id' => $grammarLesson->lesson->id,
                'title' => $grammarLesson->lesson->title,
                'level' => $grammarLesson->lesson->level,
            ] : null,
        ];
    }
}

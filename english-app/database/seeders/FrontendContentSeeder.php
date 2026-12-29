<?php

namespace Database\Seeders;

use App\Models\GrammarLesson;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\QuizAttempt;
use App\Models\Vocabulary;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class FrontendContentSeeder extends Seeder
{
    public function run(): void
    {
        $path = __DIR__.'/data/frontend_content.json';
        $content = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
        $enrichment = json_decode(
            file_get_contents(__DIR__.'/data/content_enrichment.json'),
            true,
            flags: JSON_THROW_ON_ERROR,
        );
        $levelVocabulary = json_decode(
            file_get_contents(__DIR__.'/data/level_vocabulary.json'),
            true,
            flags: JSON_THROW_ON_ERROR,
        );
        $lessonsById = [];

        DB::transaction(function () use ($content, $enrichment, $levelVocabulary, &$lessonsById): void {
            $this->normalizeLegacyLessonTitles();

            foreach ($content['lessons'] as $index => $lessonData) {
                $lesson = Lesson::where('title', $lessonData['title'])->first()
                    ?? Lesson::onlyTrashed()->where('title', $lessonData['title'])->first()
                    ?? new Lesson();
                if ($lesson->trashed()) {
                    $lesson->restore();
                }

                $lesson->fill([
                    'level' => $lessonData['cefrLevel'],
                    'description' => $lessonData['subtitle'],
                    'sort_order' => $index + 1,
                    'is_published' => true,
                ])->save();

                $lessonsById[$lessonData['id']] = $lesson;
            }

            foreach ($content['vocabulary'] as $vocabularyData) {
                $lesson = $lessonsById[$vocabularyData['topic']] ?? null;
                if (! $lesson) {
                    continue;
                }

                $vocabularyKey = [
                    'lesson_id' => $lesson->id,
                    'word' => $vocabularyData['word'],
                ];
                $vocabulary = Vocabulary::where($vocabularyKey)->first()
                    ?? Vocabulary::onlyTrashed()->where($vocabularyKey)->first()
                    ?? new Vocabulary($vocabularyKey);
                if ($vocabulary->trashed()) {
                    $vocabulary->restore();
                }

                $vocabulary->fill([
                    'phonetic' => $vocabularyData['pron'],
                    'part_of_speech' => $vocabularyData['type'],
                    'meaning_vi' => $vocabularyData['meaning'],
                    'example_en' => $vocabularyData['example'],
                    'example_vi' => $vocabularyData['example_vi'] ?? $vocabulary->example_vi,
                ])->save();
            }

            foreach ($enrichment['vocabulary'] as $vocabularyData) {
                $lesson = $lessonsById[$vocabularyData['topic']] ?? null;
                if (! $lesson) {
                    continue;
                }

                $vocabularyKey = [
                    'lesson_id' => $lesson->id,
                    'word' => $vocabularyData['word'],
                ];
                $vocabulary = Vocabulary::where($vocabularyKey)->first()
                    ?? Vocabulary::onlyTrashed()->where($vocabularyKey)->first()
                    ?? new Vocabulary($vocabularyKey);
                if ($vocabulary->trashed()) {
                    $vocabulary->restore();
                }

                $vocabulary->fill([
                    'phonetic' => $vocabularyData['pron'],
                    'part_of_speech' => $vocabularyData['type'],
                    'meaning_vi' => $vocabularyData['meaning'],
                    'example_en' => $vocabularyData['example'],
                    'example_vi' => $vocabularyData['example_vi'] ?? $vocabulary->example_vi,
                ])->save();
            }

            foreach ($levelVocabulary as $vocabularyData) {
                $lesson = $lessonsById[$vocabularyData['topic']] ?? null;
                if (! $lesson || $lesson->level !== $vocabularyData['level']) {
                    continue;
                }

                $vocabularyKey = [
                    'lesson_id' => $lesson->id,
                    'word' => $vocabularyData['word'],
                ];
                $vocabulary = Vocabulary::where($vocabularyKey)->first()
                    ?? Vocabulary::onlyTrashed()->where($vocabularyKey)->first()
                    ?? new Vocabulary($vocabularyKey);
                if ($vocabulary->trashed()) {
                    $vocabulary->restore();
                }

                $vocabulary->fill([
                    'phonetic' => $vocabularyData['pron'],
                    'part_of_speech' => $vocabularyData['type'],
                    'meaning_vi' => $vocabularyData['meaning'],
                    'example_en' => $vocabularyData['example'],
                    'example_vi' => $vocabularyData['example_vi'] ?? $vocabulary->example_vi,
                ])->save();
            }

            $grammarLessons = [
                'present-simple' => 'daily-routine',
                'present-continuous' => 'weekend-plans',
                'present-perfect' => 'travel-stories',
                'countable' => 'at-the-cafe',
                'past-simple' => 'travel-stories',
                'future' => 'weekend-plans',
                'to-be' => 'introducing-yourself',
                'articles' => 'at-the-cafe',
                'prepositions' => 'daily-routine',
                'questions' => 'daily-routine',
            ];

            foreach ($content['grammar'] as $grammarData) {
                $lesson = $lessonsById[$grammarLessons[$grammarData['id']] ?? ''] ?? null;
                if (! $lesson) {
                    continue;
                }

                $grammarKey = [
                    'lesson_id' => $lesson->id,
                    'title' => $grammarData['title'],
                ];
                $grammarLesson = GrammarLesson::where($grammarKey)->first()
                    ?? GrammarLesson::onlyTrashed()->where($grammarKey)->first()
                    ?? new GrammarLesson($grammarKey);
                if ($grammarLesson->trashed()) {
                    $grammarLesson->restore();
                }

                $grammarLesson->fill([
                    'content' => $this->formatGrammarContent($grammarData),
                ])->save();
            }

            foreach ($enrichment['grammar'] as $grammarData) {
                $lesson = $lessonsById[$grammarData['topic']] ?? null;
                if (! $lesson) {
                    continue;
                }

                $grammarKey = [
                    'lesson_id' => $lesson->id,
                    'title' => $grammarData['title'],
                ];
                $grammarLesson = GrammarLesson::where($grammarKey)->first()
                    ?? GrammarLesson::onlyTrashed()->where($grammarKey)->first()
                    ?? new GrammarLesson($grammarKey);
                if ($grammarLesson->trashed()) {
                    $grammarLesson->restore();
                }

                $grammarLesson->fill([
                    'content' => $this->formatGrammarContent($grammarData),
                ])->save();
            }

            $dailyRoutine = $lessonsById['daily-routine'];
            foreach ($content['questions'] as $questionData) {
                $isChoice = $questionData['type'] === 'choice';
                $options = null;
                $answer = $questionData['answer'];

                if ($isChoice) {
                    $options = [];
                    foreach ($questionData['options'] as $index => $option) {
                        $options[chr(65 + $index)] = $option;
                    }
                    $answerIndex = array_search($answer, $questionData['options'], true);
                    if ($answerIndex === false) {
                        throw new RuntimeException('A seeded choice question has an answer missing from its options.');
                    }
                    $answer = chr(65 + $answerIndex);
                }

                $questionKey = [
                    'lesson_id' => $dailyRoutine->id,
                    'content' => $questionData['prompt'],
                ];
                $question = Question::where($questionKey)->first()
                    ?? Question::onlyTrashed()->where($questionKey)->first()
                    ?? new Question($questionKey);
                if ($question->trashed()) {
                    $question->restore();
                }

                $question->fill([
                    'type' => $isChoice ? 'multiple_choice' : 'fill_blank',
                    'options' => $options,
                    'answer' => $answer,
                    'explanation' => $questionData['tip'],
                ])->save();
            }

            foreach ($enrichment['questions'] as $questionData) {
                $lesson = $lessonsById[$questionData['topic']] ?? null;
                if (! $lesson) {
                    continue;
                }

                $questionKey = [
                    'lesson_id' => $lesson->id,
                    'content' => $questionData['content'],
                ];
                $question = Question::where($questionKey)->first()
                    ?? Question::onlyTrashed()->where($questionKey)->first()
                    ?? new Question($questionKey);
                if ($question->trashed()) {
                    $question->restore();
                }

                $question->fill([
                    'type' => $questionData['type'],
                    'options' => $questionData['options'],
                    'answer' => $questionData['answer'],
                    'explanation' => $questionData['explanation'],
                ])->save();
            }

            $this->archiveEmptyLegacyLessons();
        });

        $this->call(SentenceTranslationSeeder::class);

        $this->command?->info(sprintf(
            'Imported frontend content: %d lessons, %d vocabulary items, %d grammar lessons, %d questions.',
            count($content['lessons']),
            count($content['vocabulary']) + count($enrichment['vocabulary']) + count($levelVocabulary),
            count($content['grammar']) + count($enrichment['grammar']),
            count($content['questions']) + count($enrichment['questions']),
        ));
    }

    private function normalizeLegacyLessonTitles(): void
    {
        $legacyLesson = Lesson::withTrashed()->where('title', 'Daily routinee')->first();
        $duplicateLesson = Lesson::withTrashed()->where('title', 'Daily routine')->first();

        if (! $legacyLesson) {
            return;
        }

        if ($duplicateLesson && $duplicateLesson->id !== $legacyLesson->id) {
            Vocabulary::withTrashed()->where('lesson_id', $duplicateLesson->id)->update(['lesson_id' => $legacyLesson->id]);
            GrammarLesson::withTrashed()->where('lesson_id', $duplicateLesson->id)->update(['lesson_id' => $legacyLesson->id]);
            Question::withTrashed()->where('lesson_id', $duplicateLesson->id)->update(['lesson_id' => $legacyLesson->id]);
            QuizAttempt::where('lesson_id', $duplicateLesson->id)->update(['lesson_id' => $legacyLesson->id]);
            $duplicateLesson->forceDelete();
        }

        if ($legacyLesson->trashed()) {
            $legacyLesson->restore();
        }
        $legacyLesson->update(['title' => 'Daily routine']);
    }

    private function archiveEmptyLegacyLessons(): void
    {
        Lesson::whereIn('title', [
            'Family and friends',
            'Food and drink',
            'Shopping',
            'Travel',
            'Health',
            'Work and jobs',
        ])
            ->whereDoesntHave('vocabularies', fn ($query) => $query->withTrashed())
            ->whereDoesntHave('grammarLessons', fn ($query) => $query->withTrashed())
            ->whereDoesntHave('questions', fn ($query) => $query->withTrashed())
            ->whereDoesntHave('quizAttempts')
            ->get()
            ->each(fn (Lesson $lesson) => $lesson->delete());
    }

    /**
     * @param array{subtitle: string, rule: string, formula: string, examples: array<int, string>, note: string} $grammarData
     */
    private function formatGrammarContent(array $grammarData): string
    {
        return implode("\n\n", [
            $grammarData['subtitle'],
            $grammarData['rule'],
            'Công thức: '.$grammarData['formula'],
            "Ví dụ:\n- ".implode("\n- ", $grammarData['examples']),
            'Ghi chú: '.$grammarData['note'],
        ]);
    }
}

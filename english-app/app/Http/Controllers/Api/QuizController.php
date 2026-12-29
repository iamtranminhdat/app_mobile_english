<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\QuizAttempt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\StreamedResponse;

class QuizController extends Controller
{
    public function history(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $request->user()->quizAttempts()
                ->with('lesson:id,title')
                ->latest('completed_at')
                ->get()
                ->map(fn ($attempt): array => [
                    'id' => $attempt->id,
                    'lesson' => $attempt->lesson,
                    'correct_answers' => $attempt->correct_answers,
                    'total_questions' => $attempt->total_questions,
                    'graded_questions' => $attempt->graded_questions,
                    'self_assessed_questions' => $attempt->self_assessed_questions,
                    'pending_review_questions' => $attempt->pending_review_questions,
                    'score_percent' => $attempt->graded_questions > 0
                        ? round(($attempt->correct_answers / $attempt->graded_questions) * 100, 2)
                        : null,
                    'completed_at' => $attempt->completed_at,
                ]),
        ]);
    }

    public function show(Lesson $lesson): JsonResponse
    {
        abort_unless($lesson->is_published, 404);

        return response()->json([
            'lesson' => ['id' => $lesson->id, 'title' => $lesson->title],
            'questions' => $lesson->questions()->get()->map(function (Question $question): array {
                $options = $question->options;
                if ($question->type === 'flashcard' && is_array($options)) {
                    unset($options['back']);
                    $options['illustration_image'] = Question::flashcardIllustration($options['illustration'] ?? null);
                }

                return [
                    'id' => $question->id,
                    'type' => $question->type,
                    'content' => $question->content,
                    'options' => $options,
                ];
            }),
        ]);
    }

    public function revealFlashcard(Lesson $lesson, Question $question): JsonResponse
    {
        abort_unless($lesson->is_published && $question->lesson_id === $lesson->id && $question->type === 'flashcard', 404);

        return response()->json([
            'question_id' => $question->id,
            'back' => $question->options['back'] ?? $question->answer,
            'illustration_image' => Question::flashcardIllustration($question->options['illustration'] ?? null),
        ]);
    }

    public function playRecording(Request $request, QuizAttempt $attempt, Question $question): StreamedResponse
    {
        abort_unless($attempt->user_id === $request->user()->id || $request->user()->role === 'admin', 403);
        abort_unless($attempt->lesson_id === $question->lesson_id && $question->type === 'recording', 404);

        $recording = $attempt->answers[$question->id]['audio_path'] ?? null;
        abort_unless(is_string($recording) && Storage::disk('local')->exists($recording), 404);

        $stream = Storage::disk('local')->readStream($recording);
        abort_unless(is_resource($stream), 404);

        return response()->stream(function () use ($stream): void {
            fpassthru($stream);
            fclose($stream);
        }, 200, [
            'Content-Type' => Storage::disk('local')->mimeType($recording) ?? 'application/octet-stream',
            'Content-Disposition' => 'inline',
        ]);
    }

    public function reviewRecording(Request $request, QuizAttempt $attempt, Question $question): JsonResponse
    {
        abort_unless($attempt->lesson_id === $question->lesson_id && $question->type === 'recording', 404);

        $validated = $request->validate([
            'is_correct' => ['required', 'boolean'],
            'feedback' => ['nullable', 'string', 'max:1000'],
        ]);

        $answers = $attempt->answers;
        $recording = $answers[$question->id] ?? null;
        abort_unless(is_array($recording) && isset($recording['audio_path']), 404);
        if (isset($recording['review'])) {
            return response()->json(['message' => 'Bản ghi này đã được đánh giá.'], 409);
        }

        $isCorrect = filter_var($validated['is_correct'], FILTER_VALIDATE_BOOLEAN);
        $answers[$question->id]['review'] = [
            'is_correct' => $isCorrect,
            'feedback' => $validated['feedback'] ?? null,
            'reviewed_at' => now()->toIso8601String(),
        ];

        $attempt->forceFill([
            'answers' => $answers,
            'correct_answers' => $attempt->correct_answers + (int) $isCorrect,
            'graded_questions' => $attempt->graded_questions + 1,
            'pending_review_questions' => max(0, $attempt->pending_review_questions - 1),
        ])->save();

        return response()->json([
            'attempt_id' => $attempt->id,
            'question_id' => $question->id,
            'status' => 'reviewed',
            'is_correct' => $isCorrect,
            'feedback' => $validated['feedback'] ?? null,
            'correct_answers' => $attempt->correct_answers,
            'graded_questions' => $attempt->graded_questions,
            'pending_review_questions' => $attempt->pending_review_questions,
            'score_percent' => $attempt->graded_questions > 0
                ? round(($attempt->correct_answers / $attempt->graded_questions) * 100, 2)
                : null,
        ]);
    }

    public function submit(Request $request, Lesson $lesson): JsonResponse
    {
        abort_unless($lesson->is_published, 404);

        $validated = Validator::make($request->all(), [
            'answers' => ['required', 'array'],
            'answers.*.question_id' => ['required', 'integer', 'distinct'],
            'answers.*.answer' => ['nullable'],
            'answers.*.audio' => [
                'nullable',
                'file',
                'mimetypes:audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/aac,audio/ogg,audio/webm',
                'max:20480',
            ],
        ])->validate();

        $questions = $lesson->questions()->get()->keyBy('id');
        if ($questions->isEmpty()) {
            return response()->json(['message' => 'Bài học chưa có câu hỏi kiểm tra.'], 422);
        }

        $answers = collect($validated['answers'])->keyBy('question_id');
        $answerIndexes = collect($validated['answers'])->mapWithKeys(
            fn (array $answer, int|string $index): array => [$answer['question_id'] => $index],
        );
        if ($answers->count() !== $questions->count() || $questions->keys()->diff($answers->keys())->isNotEmpty() || $answers->keys()->diff($questions->keys())->isNotEmpty()) {
            return response()->json(['message' => 'Vui lòng hoàn thành tất cả hoạt động trong lộ trình.'], 422);
        }

        foreach ($questions as $question) {
            if (! in_array($question->type, Question::TYPES, true)) {
                return response()->json(['message' => "Dạng câu hỏi {$question->type} chưa được hỗ trợ."], 422);
            }

            $submitted = $answers->get($question->id);
            if ($question->type === 'recording') {
                if (! $request->file('answers.' . $answerIndexes->get($question->id) . '.audio')) {
                    return response()->json(['message' => 'Vui lòng gửi bản ghi âm cho hoạt động ghi âm.'], 422);
                }
            } elseif (! array_key_exists('answer', $submitted) || $submitted['answer'] === null || $submitted['answer'] === '') {
                return response()->json(['message' => 'Vui lòng gửi câu trả lời cho tất cả hoạt động.'], 422);
            }

            if ($question->type === 'flashcard' && ! in_array($submitted['answer'], ['known', 'again'], true)) {
                return response()->json(['message' => 'Thẻ ghi nhớ cần có lựa chọn known hoặc again.'], 422);
            }
        }

        $correctAnswers = 0;
        $gradedQuestions = 0;
        $selfAssessedQuestions = 0;
        $pendingReviewQuestions = 0;
        $storedAnswers = [];
        $results = [];

        foreach ($questions as $question) {
            $submitted = $answers->get($question->id);

            if ($question->type === 'recording') {
                $file = $request->file('answers.' . $answerIndexes->get($question->id) . '.audio');
                $path = Storage::disk('local')->putFile('quiz-recordings', $file);
                $storedAnswers[$question->id] = ['audio_path' => $path];
                $pendingReviewQuestions++;
                $results[] = ['question_id' => $question->id, 'status' => 'pending_review'];

                continue;
            }

            $answer = $submitted['answer'];
            if ($question->type === 'matching' && is_string($answer)) {
                $answer = json_decode($answer, true) ?? $answer;
            }
            $storedAnswers[$question->id] = $answer;

            if ($question->type === 'flashcard') {
                $selfAssessedQuestions++;
                $results[] = [
                    'question_id' => $question->id,
                    'status' => 'self_assessed',
                    'mastered' => $answer === 'known',
                ];

                continue;
            }

            $isCorrect = $this->isCorrect($question, $answer);
            $gradedQuestions++;
            $correctAnswers += (int) $isCorrect;
            $results[] = [
                'question_id' => $question->id,
                'status' => 'graded',
                'is_correct' => $isCorrect,
                'correct_answer' => $this->publicCorrectAnswer($question),
                'explanation' => $question->explanation,
            ];
        }

        $attempt = $request->user()->quizAttempts()->create([
            'lesson_id' => $lesson->id,
            'correct_answers' => $correctAnswers,
            'total_questions' => $questions->count(),
            'graded_questions' => $gradedQuestions,
            'self_assessed_questions' => $selfAssessedQuestions,
            'pending_review_questions' => $pendingReviewQuestions,
            'answers' => $storedAnswers,
            'completed_at' => now(),
        ]);

        foreach ($results as &$result) {
            if ($result['status'] === 'pending_review') {
                $result['recording_url'] = url("/api/quiz-attempts/{$attempt->id}/recordings/{$result['question_id']}");
            }
        }
        unset($result);

        return response()->json([
            'attempt_id' => $attempt->id,
            'lesson_id' => $lesson->id,
            'correct_answers' => $correctAnswers,
            'total_questions' => $questions->count(),
            'graded_questions' => $gradedQuestions,
            'self_assessed_questions' => $selfAssessedQuestions,
            'pending_review_questions' => $pendingReviewQuestions,
            'score_percent' => $gradedQuestions > 0 ? round(($correctAnswers / $gradedQuestions) * 100, 2) : null,
            'results' => $results,
        ]);
    }

    private function isCorrect(Question $question, mixed $submitted): bool
    {
        if ($question->type === 'matching') {
            $expectedPairs = json_decode($question->answer, true);
            if (! is_array($submitted) || ! is_array($expectedPairs)) {
                return false;
            }
            foreach ($submitted as $right) {
                if (! is_string($right)) {
                    return false;
                }
            }

            $submitted = $this->normalizePairs($submitted);
            $expectedPairs = $this->normalizePairs($expectedPairs);
            ksort($submitted);
            ksort($expectedPairs);

            return $submitted === $expectedPairs;
        }

        if (! is_string($submitted) && ! is_numeric($submitted)) {
            return false;
        }

        $normalizedAnswer = $this->normalizeText((string) $submitted);

        foreach ($this->acceptedAnswers($question->answer) as $acceptedAnswer) {
            if ($normalizedAnswer === $this->normalizeText($acceptedAnswer)) {
                return true;
            }
        }

        return false;
    }

    /** @return array<string, string> */
    private function normalizePairs(array $pairs): array
    {
        $normalized = [];
        foreach ($pairs as $left => $right) {
            $normalized[$this->normalizeText((string) $left)] = $this->normalizeText((string) $right);
        }

        return $normalized;
    }

    /** @return list<string> */
    private function acceptedAnswers(string $answer): array
    {
        $decoded = json_decode($answer, true);
        if (is_array($decoded) && array_is_list($decoded)) {
            return array_values(array_filter($decoded, 'is_string'));
        }

        return [$answer];
    }

    private function normalizeText(string $answer): string
    {
        $answer = mb_strtolower(trim($answer));
        $answer = preg_replace('/[^\p{L}\p{N}\s]/u', '', $answer) ?? $answer;

        return preg_replace('/\s+/u', ' ', $answer) ?? $answer;
    }

    private function publicCorrectAnswer(Question $question): mixed
    {
        if ($question->type === 'matching') {
            return json_decode($question->answer, true);
        }

        $acceptedAnswers = $this->acceptedAnswers($question->answer);

        return count($acceptedAnswers) > 1 ? $acceptedAnswers : ($acceptedAnswers[0] ?? $question->answer);
    }
}

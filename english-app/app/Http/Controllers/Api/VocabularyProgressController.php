<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Vocabulary;
use App\Models\VocabularyProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class VocabularyProgressController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $query = $request->user()->vocabularyProgress();

        return response()->json([
            'tracked' => (clone $query)->count(),
            'due' => (clone $query)->where('next_review_at', '<=', now())->count(),
        ]);
    }

    public function due(Request $request): JsonResponse
    {
        $vocabularies = Vocabulary::query()
            ->whereHas('progress', fn ($query) => $query
                ->where('user_id', $request->user()->id)
                ->where('next_review_at', '<=', now()))
            ->with(['progress' => fn ($query) => $query->where('user_id', $request->user()->id)])
            ->orderBy('word')
            ->get();

        $vocabularies = $vocabularies->map(function (Vocabulary $vocabulary): Vocabulary {
            $vocabulary->setAttribute('illustration_data', $vocabulary->illustrationData());
            $vocabulary->setAttribute('progress', $vocabulary->progress->first());

            return $vocabulary;
        });

        return response()->json([
            'data' => $vocabularies,
            'total' => $vocabularies->count(),
            'current_page' => 1,
            'last_page' => 1,
        ]);
    }

    public function review(Request $request, Vocabulary $vocabulary): JsonResponse
    {
        abort_unless($vocabulary->lesson_id === null || $vocabulary->lesson?->is_published, 404);

        $validated = $request->validate([
            'rating' => ['required', 'in:again,known'],
        ]);
        $progress = DB::transaction(function () use ($request, $vocabulary, $validated): VocabularyProgress {
            $progress = VocabularyProgress::query()->firstOrNew([
                'user_id' => $request->user()->id,
                'vocabulary_id' => $vocabulary->id,
            ]);

            if ($validated['rating'] === 'again') {
                $progress->repetitions = 0;
                $progress->interval_days = 0;
                $progress->next_review_at = now()->addMinutes(10);
            } else {
                $progress->repetitions++;
                $progress->interval_days = match ($progress->repetitions) {
                    1 => 1,
                    2 => 3,
                    default => min(30, max(1, $progress->interval_days * 2)),
                };
                $progress->next_review_at = now()->addDays($progress->interval_days);
            }

            $progress->last_reviewed_at = now();
            $progress->save();

            return $progress;
        });

        return response()->json([
            'vocabulary_id' => $vocabulary->id,
            'rating' => $validated['rating'],
            'next_review_at' => $progress->next_review_at,
            'due_count' => $request->user()->vocabularyProgress()->where('next_review_at', '<=', now())->count(),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\GrammarLesson;
use App\Models\Lesson;
use App\Models\LearningLevel;
use App\Models\Question;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Models\Vocabulary;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'lessons' => Lesson::count(),
                'vocabularies' => Vocabulary::count(),
                'grammar_lessons' => GrammarLesson::count(),
                'questions' => Question::count(),
                'quiz_attempts' => QuizAttempt::count(),
                'students' => User::where('role', 'student')->count(),
            ],
            'levels' => LearningLevel::query()
                ->leftJoin('lessons', function ($join): void {
                    $join->on('lessons.level', '=', 'learning_levels.code')
                        ->whereNull('lessons.deleted_at');
                })
                ->selectRaw('learning_levels.code AS level, learning_levels.name, COUNT(lessons.id) AS total')
                ->groupBy('learning_levels.code', 'learning_levels.name', 'learning_levels.sort_order')
                ->orderBy('learning_levels.sort_order')
                ->get(),
            'recent_lessons' => Lesson::query()
                ->latest('updated_at')
                ->limit(6)
                ->get(['id', 'title', 'level', 'is_published', 'updated_at']),
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->where('role', 'student')
            ->select(['id', 'name', 'email', 'created_at'])
            ->withCount('quizAttempts')
            ->orderBy('id')
            ->paginate(15);

        return response()->json($users);
    }

    public function progress(User $user): JsonResponse
    {
        abort_unless($user->role === 'student', 404);

        $quizAttempts = $user->quizAttempts();
        $attempts = (clone $quizAttempts)
            ->with('lesson:id,title,level')
            ->select([
                'id',
                'lesson_id',
                'correct_answers',
                'total_questions',
                'graded_questions',
                'self_assessed_questions',
                'pending_review_questions',
                'completed_at',
            ])
            ->latest('completed_at')
            ->paginate(15);

        return response()->json([
            'student' => $user->only(['id', 'name', 'email']),
            'stats' => [
                'quiz_attempts' => (clone $quizAttempts)->count(),
                'lessons_attempted' => (clone $quizAttempts)->distinct('lesson_id')->count('lesson_id'),
                'pending_reviews' => (clone $quizAttempts)->sum('pending_review_questions'),
            ],
            'attempts' => $attempts,
        ]);
    }
}

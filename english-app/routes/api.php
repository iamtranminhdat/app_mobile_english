<?php

use App\Http\Controllers\Api\Admin\LessonController as AdminLessonController;
use App\Http\Controllers\Api\Admin\LearningLevelController as AdminLearningLevelController;
use App\Http\Controllers\Api\Admin\ContentController as AdminContentController;
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\Admin\QuestionController as AdminQuestionController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Controllers\Api\LearningContentController;
use App\Http\Controllers\Api\VocabularyProgressController;
use Illuminate\Support\Facades\Route;

Route::get('/ping', fn() => response()->json(['message' => 'pong']));

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');

Route::get('/lessons', [LearningContentController::class, 'lessons']);
Route::get('/lessons/{lesson}/content', [LearningContentController::class, 'lessonContent']);
Route::get('/lessons/{lesson}', [LearningContentController::class, 'lesson']);
Route::get('/vocabularies', [LearningContentController::class, 'vocabularies']);
Route::get('/grammar-lessons', [LearningContentController::class, 'grammarLessons']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/me/quiz-attempts', [QuizController::class, 'history']);
    Route::get('/me/vocabulary-progress', [VocabularyProgressController::class, 'summary']);
    Route::get('/me/vocabulary-progress/due', [VocabularyProgressController::class, 'due']);
    Route::post('/me/vocabulary-progress/{vocabulary}/review', [VocabularyProgressController::class, 'review'])->whereNumber('vocabulary');
    Route::get('/quiz-attempts/{attempt}/recordings/{question}', [QuizController::class, 'playRecording']);
    Route::get('/lessons/{lesson}/quiz', [QuizController::class, 'show']);
    Route::get('/lessons/{lesson}/quiz/{question}/flashcard', [QuizController::class, 'revealFlashcard']);
    Route::post('/lessons/{lesson}/quiz/submit', [QuizController::class, 'submit']);

    Route::middleware('admin')->prefix('admin')->name('api.admin.')->group(function () {
        Route::get('/dashboard', AdminDashboardController::class)->name('dashboard');
        Route::get('/levels', [AdminLearningLevelController::class, 'index'])->name('levels.index');
        Route::get('/vocabulary-illustrations', [AdminContentController::class, 'vocabularyIllustrations'])->name('vocabulary-illustrations.index');
        Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
        Route::get('/users/{user}/progress', [AdminUserController::class, 'progress'])->whereNumber('user')->name('users.progress');
        Route::post('/vocabularies/import', [AdminContentController::class, 'importVocabularies'])->name('vocabularies.import');
        Route::post('/vocabularies/with-lesson', [AdminContentController::class, 'storeVocabularyWithLesson'])->name('vocabularies.store-with-lesson');
        Route::get('/vocabularies/topics', [AdminContentController::class, 'vocabularyTopics'])->name('vocabularies.topics');

        Route::prefix('lessons')->name('lessons.')->group(function () {
            Route::get('/trash', [AdminLessonController::class, 'trash'])->name('trash');
            Route::post('/trash/{lessonId}/restore', [AdminLessonController::class, 'restore'])->whereNumber('lessonId')->name('restore');
            Route::delete('/trash/{lessonId}', [AdminLessonController::class, 'forceDestroy'])->whereNumber('lessonId')->name('force-destroy');
            Route::get('/', [AdminLessonController::class, 'index'])->name('index');
            Route::post('/', [AdminLessonController::class, 'store'])->name('store');
            Route::get('/{lesson}', [AdminLessonController::class, 'show'])->whereNumber('lesson')->name('show');
            Route::put('/{lesson}', [AdminLessonController::class, 'update'])->whereNumber('lesson')->name('update');
            Route::delete('/{lesson}', [AdminLessonController::class, 'destroy'])->whereNumber('lesson')->name('destroy');
            Route::post('/{lesson}/questions', [AdminQuestionController::class, 'store'])->whereNumber('lesson')->name('questions.store');
        });

        foreach (['vocabularies', 'grammar', 'questions'] as $contentType) {
            Route::prefix($contentType)->name($contentType . '.')->group(function () use ($contentType): void {
                Route::get('/trash', [AdminContentController::class, 'trash'])->defaults('contentType', $contentType)->name('trash');
                Route::post('/trash/{contentId}/restore', [AdminContentController::class, 'restore'])->defaults('contentType', $contentType)->whereNumber('contentId')->name('restore');
                Route::delete('/trash/{contentId}', [AdminContentController::class, 'forceDestroy'])->defaults('contentType', $contentType)->whereNumber('contentId')->name('force-destroy');
                Route::get('/', [AdminContentController::class, 'index'])->defaults('contentType', $contentType)->name('index');
                Route::post('/', [AdminContentController::class, 'store'])->defaults('contentType', $contentType)->name('store');
                Route::get('/{contentId}', [AdminContentController::class, 'show'])->defaults('contentType', $contentType)->whereNumber('contentId')->name('show');
                Route::put('/{contentId}', [AdminContentController::class, 'update'])->defaults('contentType', $contentType)->whereNumber('contentId')->name('update');
                Route::delete('/{contentId}', [AdminContentController::class, 'destroy'])->defaults('contentType', $contentType)->whereNumber('contentId')->name('destroy');
            });
        }

        Route::post('/quiz-attempts/{attempt}/questions/{question}/review', [QuizController::class, 'reviewRecording'])
            ->name('quiz-attempts.questions.review');
    });
});

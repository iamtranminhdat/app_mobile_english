<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login');

Route::view('/login', 'auth.login')->name('login');
Route::view('/register', 'auth.register')->name('register');
Route::view('/account', 'auth.account')->name('account');
Route::view('/learn', 'learn.index')->name('learn.index');
Route::view('/learn/practice', 'learn.practice')->name('learn.practice');
Route::view('/learn/toeic', 'learn.toeic')->name('learn.toeic');
Route::view('/learn/stories', 'learn.stories')->name('learn.stories');
Route::get('/learn/lessons/{lesson}', fn (int $lesson): \Illuminate\Contracts\View\View => view('learn.lesson', ['lessonId' => $lesson]))
    ->whereNumber('lesson')
    ->name('learn.lessons.show');
Route::view('/learn/vocabularies', 'vocabularies.study')->name('learn.vocabularies');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::redirect('/', '/admin/login')->name('home');
    Route::view('/login', 'admin.auth.login')->name('login');
    Route::view('/dashboard', 'admin.dashboard')->name('dashboard');
    Route::view('/lessons', 'admin.lessons.index')->name('lessons.index');
    Route::view('/lessons/create', 'admin.lessons.create')->name('lessons.create');
    Route::get('/lessons/{lesson}/edit', fn (int $lesson): \Illuminate\Contracts\View\View => view('admin.lessons.edit', ['lessonId' => $lesson]))
        ->whereNumber('lesson')
        ->name('lessons.edit');
    Route::view('/trash', 'admin.lessons.trash')->name('lessons.trash');
    Route::view('/vocabularies', 'admin.contents.index', ['contentType' => 'vocabularies', 'pageTitle' => 'Từ vựng'])->name('vocabularies.index');
    Route::view('/vocabularies/create', 'admin.vocabularies.form')->name('vocabularies.create');
    Route::get('/vocabularies/{vocabulary}/edit', fn (int $vocabulary): \Illuminate\Contracts\View\View => view('admin.vocabularies.form', ['vocabularyId' => $vocabulary]))
        ->whereNumber('vocabulary')
        ->name('vocabularies.edit');
    Route::view('/grammar', 'admin.contents.index', ['contentType' => 'grammar', 'pageTitle' => 'Ngữ pháp'])->name('grammar.index');
    Route::view('/questions', 'admin.contents.index', ['contentType' => 'questions', 'pageTitle' => 'Câu hỏi'])->name('questions.index');
    Route::view('/users', 'admin.users.index')->name('users.index');
    Route::get('/users/{user}/progress', fn (int $user): \Illuminate\Contracts\View\View => view('admin.users.progress', ['userId' => $user]))
        ->whereNumber('user')
        ->name('users.progress');
});

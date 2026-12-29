<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Lesson extends Model
{
    use SoftDeletes;

    protected $fillable = ['title', 'level', 'description', 'sort_order', 'is_published'];

    /** @return list<string> */
    public static function levels(): array
    {
        return LearningLevel::query()->orderBy('sort_order')->pluck('code')->all();
    }

    protected function casts(): array
    {
        return ['is_published' => 'boolean'];
    }

    public function vocabularies(): HasMany
    {
        return $this->hasMany(Vocabulary::class);
    }

    public function grammarLessons(): HasMany
    {
        return $this->hasMany(GrammarLesson::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(Question::class);
    }

    public function quizAttempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }
}

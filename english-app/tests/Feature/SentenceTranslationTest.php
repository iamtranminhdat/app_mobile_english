<?php

namespace Tests\Feature;

use App\Models\Lesson;
use App\Models\Vocabulary;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SentenceTranslationTest extends TestCase
{
    use RefreshDatabase;

    public function test_example_translation_is_available_in_both_content_endpoints(): void
    {
        $lesson = Lesson::create([
            'title' => 'At the café',
            'level' => 'A1',
            'is_published' => true,
        ]);
        Vocabulary::create([
            'lesson_id' => $lesson->id,
            'word' => 'table',
            'meaning_vi' => 'bàn',
            'example_en' => 'Is this table free?',
        ]);

        $this->getJson('/api/vocabularies')
            ->assertOk()
            ->assertJsonPath('data.0.example_vi', 'Bàn này còn trống không?');

        $this->getJson('/api/lessons/'.$lesson->id.'/content')
            ->assertOk()
            ->assertJsonPath('vocabularies.0.example_vi', 'Bàn này còn trống không?');
    }

    public function test_existing_translation_takes_priority(): void
    {
        $lesson = Lesson::create([
            'title' => 'At the café',
            'level' => 'A1',
            'is_published' => true,
        ]);
        Vocabulary::create([
            'lesson_id' => $lesson->id,
            'word' => 'table',
            'meaning_vi' => 'bàn',
            'example_en' => 'Is this table free?',
            'example_vi' => 'Bàn này có ai ngồi chưa?',
        ]);

        $this->getJson('/api/vocabularies')
            ->assertOk()
            ->assertJsonPath('data.0.example_vi', 'Bàn này có ai ngồi chưa?');
    }
}

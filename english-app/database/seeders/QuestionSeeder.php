<?php

namespace Database\Seeders;

use App\Models\Lesson;
use Illuminate\Database\Seeder;

class QuestionSeeder extends Seeder
{
    public function run(): void
    {
        $lesson = Lesson::where('title', 'Daily routine')->first();

        if (! $lesson) {
            return;
        }

        $questions = [
            [
                'type' => 'multiple_choice',
                'content' => 'Which phrase means "thức dậy"?',
                'options' => ['A' => 'wake up', 'B' => 'have dinner', 'C' => 'go to bed'],
                'answer' => 'A',
                'explanation' => '"Wake up" có nghĩa là thức dậy.',
            ],
            [
                'type' => 'fill_blank',
                'content' => 'I ___ breakfast at 7 a.m.',
                'options' => null,
                'answer' => 'have',
                'explanation' => 'Ta dùng "have breakfast" để nói ăn sáng.',
            ],
            [
                'type' => 'matching',
                'content' => 'Nối từ tiếng Anh với nghĩa tiếng Việt tương ứng.',
                'options' => [
                    'left' => ['apple', 'bread', 'water'],
                    'right' => ['nước', 'táo', 'bánh mì'],
                ],
                'answer' => json_encode(['apple' => 'táo', 'bread' => 'bánh mì', 'water' => 'nước'], JSON_UNESCAPED_UNICODE),
                'explanation' => 'apple = táo, bread = bánh mì, water = nước.',
            ],
            [
                'type' => 'flashcard',
                'content' => 'wake up',
                'options' => ['back' => 'thức dậy'],
                'answer' => 'thức dậy',
                'explanation' => null,
            ],
            [
                'type' => 'translation',
                'content' => 'Dịch sang tiếng Anh: Tôi thức dậy lúc 6 giờ.',
                'options' => null,
                'answer' => 'I wake up at 6 o’clock',
                'explanation' => 'Có thể dùng "I wake up at six o’clock".',
            ],
            [
                'type' => 'reading',
                'content' => 'What time does Anna wake up?',
                'options' => ['passage' => 'Anna gets up at six every morning.'],
                'answer' => 'six',
                'explanation' => 'The passage says Anna gets up at six.',
            ],
            [
                'type' => 'recording',
                'content' => 'Hãy ghi âm câu trả lời của bạn bằng tiếng Anh.',
                'options' => ['prompt' => 'What do you do every morning?'],
                'answer' => 'manual_review',
                'explanation' => null,
            ],
        ];

        foreach ($questions as $question) {
            $lesson->questions()->firstOrCreate(
                ['type' => $question['type'], 'content' => $question['content']],
                $question,
            );
        }
    }
}

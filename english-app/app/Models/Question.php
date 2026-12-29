<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Question extends Model
{
    use SoftDeletes;

    public const TYPES = [
        'multiple_choice',
        'matching',
        'fill_blank',
        'flashcard',
        'translation',
        'reading',
        'listening',
        'recording',
    ];

    /** @var array<string, string> */
    public const FLASHCARD_ILLUSTRATIONS = [
        'none' => 'Không có hình',
        'circle' => 'Hình tròn',
        'square' => 'Hình vuông',
        'triangle' => 'Hình tam giác',
        'rectangle' => 'Hình chữ nhật',
        'pentagon' => 'Hình ngũ giác',
        'hexagon' => 'Hình lục giác',
    ];

    /** @var array<string, string> */
    private const FLASHCARD_ILLUSTRATION_SVGS = [
        'circle' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#36c4d8"/><stop offset="1" stop-color="#087fa8"/></linearGradient></defs><circle cx="120" cy="80" r="54" fill="url(#g)"/><circle cx="100" cy="60" r="14" fill="#fff" opacity=".22"/></svg>',
        'square' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#52cf92"/><stop offset="1" stop-color="#16834b"/></linearGradient></defs><rect x="66" y="26" width="108" height="108" rx="12" fill="url(#g)"/><path d="M80 40h40" stroke="#fff" stroke-linecap="round" stroke-width="8" opacity=".25"/></svg>',
        'triangle' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#b47af1"/><stop offset="1" stop-color="#7139ca"/></linearGradient></defs><path d="M120 22 184 132H56L120 22Z" fill="url(#g)" stroke="#fff" stroke-linejoin="round" stroke-width="5"/><circle cx="120" cy="59" r="8" fill="#fff" opacity=".35"/></svg>',
        'rectangle' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ffc45e"/><stop offset="1" stop-color="#e67e22"/></linearGradient></defs><rect x="42" y="42" width="156" height="76" rx="14" fill="url(#g)"/><path d="M58 58h56" stroke="#fff" stroke-linecap="round" stroke-width="8" opacity=".28"/></svg>',
        'pentagon' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#ff8c9a"/><stop offset="1" stop-color="#d83c67"/></linearGradient></defs><path d="m120 20 68 50-26 78H78L52 70l68-50Z" fill="url(#g)" stroke="#fff" stroke-linejoin="round" stroke-width="5"/><circle cx="120" cy="48" r="8" fill="#fff" opacity=".35"/></svg>',
        'hexagon' => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#48d4ba"/><stop offset="1" stop-color="#078c83"/></linearGradient></defs><path d="m82 26 76 0 42 54-42 54H82L40 80l42-54Z" fill="url(#g)" stroke="#fff" stroke-linejoin="round" stroke-width="5"/><path d="M96 42h40" stroke="#fff" stroke-linecap="round" stroke-width="7" opacity=".28"/></svg>',
    ];

    protected $fillable = ['lesson_id', 'type', 'content', 'options', 'answer', 'explanation'];

    protected function casts(): array
    {
        return ['options' => 'array'];
    }

    /**
     * @return array{type: string, alt: string, src: string}|null
     */
    public static function flashcardIllustration(?string $shape): ?array
    {
        if ($shape === null || $shape === 'none' || ! isset(self::FLASHCARD_ILLUSTRATION_SVGS[$shape])) {
            return null;
        }

        return [
            'type' => $shape,
            'alt' => self::FLASHCARD_ILLUSTRATIONS[$shape],
            'src' => 'data:image/svg+xml;base64,'.base64_encode(self::FLASHCARD_ILLUSTRATION_SVGS[$shape]),
        ];
    }

    /** @return list<array{code: string, label: string, image: array{type: string, alt: string, src: string}|null}> */
    public static function flashcardIllustrationChoices(): array
    {
        $choices = [];
        foreach (self::FLASHCARD_ILLUSTRATIONS as $code => $label) {
            $choices[] = [
                'code' => $code,
                'label' => $label,
                'image' => self::flashcardIllustration($code),
            ];
        }

        return $choices;
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}

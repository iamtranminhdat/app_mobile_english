<?php

namespace Database\Seeders;

use App\Models\Vocabulary;
use Illuminate\Database\Seeder;

class SentenceTranslationSeeder extends Seeder
{
    public function run(): void
    {
        $translations = json_decode(
            file_get_contents(__DIR__.'/data/sentence_translations.json'),
            true,
            flags: JSON_THROW_ON_ERROR,
        );

        foreach ($translations as $sentence => $translation) {
            Vocabulary::where('example_en', $sentence)
                ->where(function ($query): void {
                    $query->whereNull('example_vi')->orWhere('example_vi', '');
                })
                ->update(['example_vi' => $translation]);
        }
    }
}

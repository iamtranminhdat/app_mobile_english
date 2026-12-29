<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use App\Models\Question;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class QuestionController extends Controller
{
    public function store(Request $request, Lesson $lesson): JsonResponse
    {
        $type = $request->input('type');
        $rules = [
            'type' => ['required', 'string', Rule::in(Question::TYPES)],
            'content' => ['required', 'string', 'max:2000'],
            'options' => ['nullable', 'array'],
            'answer' => ['nullable'],
            'explanation' => ['nullable', 'string'],
        ];

        if ($type === 'multiple_choice') {
            $rules['options'] = ['required', 'array', 'min:2'];
            $rules['options.*'] = ['required', 'string'];
            $rules['answer'] = ['required', 'string'];
        } elseif ($type === 'matching') {
            $rules['options'] = ['required', 'array'];
            $rules['options.left'] = ['required', 'array', 'min:2'];
            $rules['options.right'] = ['required', 'array', 'min:2'];
            $rules['answer'] = ['required', 'array', 'min:2'];
            $rules['answer.*'] = ['required', 'string'];
        } elseif ($type === 'recording') {
            $rules['options.prompt'] = ['required', 'string'];
        } elseif ($type === 'flashcard') {
            $rules['options'] = ['required', 'array:back,illustration'];
            $rules['options.back'] = ['required', 'string'];
            $rules['options.illustration'] = ['nullable', 'string', Rule::in(array_keys(Question::FLASHCARD_ILLUSTRATIONS))];
            $rules['answer'] = ['required', 'string'];
        } else {
            $rules['answer'] = ['required'];

            if (in_array($type, ['fill_blank', 'flashcard'], true)) {
                $rules['answer'] = ['required', 'string'];
            } elseif (in_array($type, ['translation', 'reading', 'listening'], true)) {
                $rules['answer.*'] = ['required', 'string'];
            }

            if ($type === 'reading') {
                $rules['options.passage'] = ['required', 'string'];
            }
            if ($type === 'listening') {
                $rules['options.audio_url'] = ['required', 'url'];
            }
        }

        $validated = $request->validate($rules);

        if ($type === 'multiple_choice' && ! array_key_exists($validated['answer'], $validated['options'])) {
            return response()->json(['message' => 'Đáp án trắc nghiệm phải khớp với một khóa trong options.'], 422);
        }

        if ($type === 'matching') {
            $leftItems = $validated['options']['left'];
            $rightItems = $validated['options']['right'];
            $answerPairs = $validated['answer'];
            if (count($answerPairs) !== count($leftItems)
                || count($leftItems) !== count($rightItems)
                || count(array_unique($answerPairs)) !== count($answerPairs)
                || array_diff(array_keys($answerPairs), $leftItems) !== []
                || array_diff($leftItems, array_keys($answerPairs)) !== []
                || array_diff($answerPairs, $rightItems) !== []) {
                return response()->json(['message' => 'Đáp án nối từ phải ghép đủ các từ bên trái với lựa chọn bên phải.'], 422);
            }
        }

        $answer = $validated['answer'] ?? 'manual_review';
        if (is_array($answer)) {
            $answer = json_encode($answer, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
        }

        $question = $lesson->questions()->create([
            'type' => $type,
            'content' => $validated['content'],
            'options' => $validated['options'] ?? null,
            'answer' => $answer,
            'explanation' => $validated['explanation'] ?? null,
        ]);

        return response()->json([
            'id' => $question->id,
            'lesson_id' => $lesson->id,
            'type' => $question->type,
            'content' => $question->content,
            'options' => $question->options,
        ], 201);
    }
}

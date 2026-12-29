<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\LessonResource;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class LessonController extends Controller
{
    public function index(Request $request)
    {
        return LessonResource::collection(
            Lesson::withCount('vocabularies')->orderBy('sort_order')->paginate(max(1, min($request->integer('per_page', 5), 100)))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $lesson = Lesson::create($this->validatedData($request));

        return response()->json(new LessonResource($lesson), 201);
    }

    public function show(Lesson $lesson): LessonResource
    {
        return new LessonResource($lesson);
    }

    public function update(Request $request, Lesson $lesson): JsonResponse
    {
        $lesson->update($this->validatedData($request));

        return response()->json(new LessonResource($lesson->refresh()));
    }

    public function destroy(Lesson $lesson): JsonResponse
    {
        $lesson->delete();

        return response()->json(['message' => 'Đã chuyển bài học vào thùng rác.']);
    }

    public function trash(): AnonymousResourceCollection
    {
        return LessonResource::collection(
            Lesson::onlyTrashed()->withCount('vocabularies')->orderByDesc('deleted_at')->paginate(10)
        );
    }

    public function restore(int $lessonId): JsonResponse
    {
        $lesson = Lesson::onlyTrashed()->findOrFail($lessonId);
        $lesson->restore();

        return response()->json(['message' => 'Đã khôi phục bài học.']);
    }

    public function forceDestroy(int $lessonId): JsonResponse
    {
        $lesson = Lesson::onlyTrashed()->findOrFail($lessonId);
        $lesson->forceDelete();

        return response()->json(['message' => 'Đã xóa vĩnh viễn bài học.']);
    }

    /**
     * @return array{title: string, level: string, description: ?string, sort_order: int, is_published: bool}
     */
    private function validatedData(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'level' => ['required', 'string', Rule::in(Lesson::levels())],
            'description' => ['nullable', 'string'],
            'sort_order' => ['required', 'integer', 'min:0'],
            'is_published' => ['required', 'boolean'],
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\LearningLevel;
use Illuminate\Http\JsonResponse;

class LearningLevelController extends Controller
{
    public function index(): JsonResponse
    {
        $levels = LearningLevel::query()->orderBy('sort_order')->get(['code', 'name', 'sort_order']);

        return response()->json(['levels' => $levels]);
    }
}

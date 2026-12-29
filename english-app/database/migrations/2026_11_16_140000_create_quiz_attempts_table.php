<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quiz_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('correct_answers');
            $table->unsignedInteger('total_questions');
            $table->unsignedInteger('graded_questions')->default(0);
            $table->unsignedInteger('self_assessed_questions')->default(0);
            $table->unsignedInteger('pending_review_questions')->default(0);
            $table->json('answers');
            $table->timestamp('completed_at');
            $table->timestamps();
            $table->index(['user_id', 'lesson_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quiz_attempts');
    }
};

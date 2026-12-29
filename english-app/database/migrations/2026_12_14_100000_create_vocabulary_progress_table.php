<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vocabulary_progress', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('vocabulary_id')->constrained()->cascadeOnDelete();
            $table->unsignedSmallInteger('repetitions')->default(0);
            $table->unsignedSmallInteger('interval_days')->default(0);
            $table->timestamp('last_reviewed_at')->nullable();
            $table->timestamp('next_review_at')->index();
            $table->timestamps();
            $table->unique(['user_id', 'vocabulary_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vocabulary_progress');
    }
};

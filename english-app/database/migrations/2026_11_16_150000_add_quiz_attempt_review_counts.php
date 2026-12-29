<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quiz_attempts', function (Blueprint $table) {
            if (! Schema::hasColumn('quiz_attempts', 'graded_questions')) {
                $table->unsignedInteger('graded_questions')->default(0);
            }
            if (! Schema::hasColumn('quiz_attempts', 'self_assessed_questions')) {
                $table->unsignedInteger('self_assessed_questions')->default(0);
            }
            if (! Schema::hasColumn('quiz_attempts', 'pending_review_questions')) {
                $table->unsignedInteger('pending_review_questions')->default(0);
            }
        });

        DB::table('quiz_attempts')
            ->where('graded_questions', 0)
            ->where('self_assessed_questions', 0)
            ->where('pending_review_questions', 0)
            ->update(['graded_questions' => DB::raw('total_questions')]);
    }

    public function down(): void
    {
        Schema::table('quiz_attempts', function (Blueprint $table) {
            foreach (['graded_questions', 'self_assessed_questions', 'pending_review_questions'] as $column) {
                if (Schema::hasColumn('quiz_attempts', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};

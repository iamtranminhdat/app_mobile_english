<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('learning_levels', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 10)->unique();
            $table->string('name', 100);
            $table->unsignedSmallInteger('sort_order')->unique();
            $table->timestamps();
        });

        $now = now();
        DB::table('learning_levels')->insert([
            ['code' => 'A1', 'name' => 'A1 · Cơ bản', 'sort_order' => 10, 'created_at' => $now, 'updated_at' => $now],
            ['code' => 'A2', 'name' => 'A2 · Sơ cấp', 'sort_order' => 20, 'created_at' => $now, 'updated_at' => $now],
            ['code' => 'B1', 'name' => 'B1 · Trung cấp', 'sort_order' => 40, 'created_at' => $now, 'updated_at' => $now],
            ['code' => 'B2', 'name' => 'B2 · Trung cấp cao', 'sort_order' => 60, 'created_at' => $now, 'updated_at' => $now],
            ['code' => 'C1', 'name' => 'C1 · Cao cấp', 'sort_order' => 80, 'created_at' => $now, 'updated_at' => $now],
            ['code' => 'C2', 'name' => 'C2 · Thành thạo', 'sort_order' => 90, 'created_at' => $now, 'updated_at' => $now],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('learning_levels');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('evaluations', function (Blueprint $table) {
            // Qui a donné l'évaluation
            $table->foreignId('evaluateur_id')
                  ->after('course_id')
                  ->constrained('users')
                  ->onDelete('cascade');

            // Qui a reçu l'évaluation
            $table->foreignId('evalue_id')
                  ->after('evaluateur_id')
                  ->constrained('users')
                  ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('evaluations', function (Blueprint $table) {
            $table->dropForeign(['evaluateur_id']);
            $table->dropForeign(['evalue_id']);
            $table->dropColumn(['evaluateur_id', 'evalue_id']);
        });
    }
};

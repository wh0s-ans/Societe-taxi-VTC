<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ajoute la position GPS en direct (lat, lon) sur la table users (pour les chauffeurs)
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->decimal('lat', 10, 7)->nullable()->after('disponible');
            $table->decimal('lon', 10, 7)->nullable()->after('lat');
        });
    }

    /**
     * Supprime les colonnes de position GPS
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['lat', 'lon']);
        });
    }
};

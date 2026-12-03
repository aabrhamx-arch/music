<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->json('cultures')->nullable()->after('genre');
            $table->json('regions')->nullable()->after('cultures');
            $table->json('traditions')->nullable()->after('regions');
            $table->string('collection_method')->default('automatic')->after('status')->index();
            $table->string('contributor_name')->nullable()->after('collection_method');
            $table->timestamp('reviewed_at')->nullable()->after('contributor_name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->dropIndex(['collection_method']);
            $table->dropColumn([
                'cultures',
                'regions',
                'traditions',
                'collection_method',
                'contributor_name',
                'reviewed_at',
            ]);
        });
    }
};

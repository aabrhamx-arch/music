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
        Schema::table('songs', function (Blueprint $table): void {
            $table->unsignedBigInteger('channel_subscriber_count')->nullable();
            $table->string('channel_tier', 16)->default('community')->index();
            $table->string('catalog_era', 16)->default('unknown')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('songs', function (Blueprint $table): void {
            $table->dropIndex(['channel_tier']);
            $table->dropIndex(['catalog_era']);
            $table->dropColumn([
                'channel_subscriber_count',
                'channel_tier',
                'catalog_era',
            ]);
        });
    }
};

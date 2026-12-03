<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('songs', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->string('artist')->default('');
            $table->string('album')->nullable();
            $table->string('language')->default('Other');
            $table->string('genre')->default('Modern');
            $table->string('source');
            $table->string('source_url', 512)->unique();
            $table->text('embed_url')->nullable();
            $table->text('thumbnail_url')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->string('channel_id')->default('');
            $table->string('channel_title')->default('');
            $table->string('status')->default('pending')->index();
            $table->timestamp('collected_at')->useCurrent();
        });

        Schema::create('collector_runs', function (Blueprint $table): void {
            $table->id();
            $table->string('source');
            $table->string('status');
            $table->text('summary')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('collector_runs');
        Schema::dropIfExists('songs');
    }
};

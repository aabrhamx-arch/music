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
            $table->dropColumn([
                'audio_source_url',
                'audio_rights_attested',
                'audio_authorized',
                'audio_download_status',
                'audio_disk',
                'audio_path',
                'audio_mime_type',
                'audio_size_bytes',
                'audio_sha256',
                'audio_downloaded_at',
                'audio_download_error',
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->text('audio_source_url')->nullable();
            $table->boolean('audio_rights_attested')->default(false);
            $table->boolean('audio_authorized')->default(false);
            $table->string('audio_download_status', 32)->default('not_requested');
            $table->string('audio_disk', 64)->nullable();
            $table->string('audio_path', 512)->nullable();
            $table->string('audio_mime_type', 100)->nullable();
            $table->unsignedBigInteger('audio_size_bytes')->nullable();
            $table->char('audio_sha256', 64)->nullable();
            $table->timestamp('audio_downloaded_at')->nullable();
            $table->text('audio_download_error')->nullable();
        });
    }
};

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
            $table->text('audio_source_url')->nullable()->after('source_url');
            $table->boolean('audio_rights_attested')->default(false)->after('audio_source_url');
            $table->boolean('audio_authorized')->default(false)->after('audio_rights_attested');
            $table->string('audio_download_status', 32)->default('not_requested')->after('audio_authorized');
            $table->string('audio_disk', 64)->nullable()->after('audio_download_status');
            $table->string('audio_path', 512)->nullable()->after('audio_disk');
            $table->string('audio_mime_type', 100)->nullable()->after('audio_path');
            $table->unsignedBigInteger('audio_size_bytes')->nullable()->after('audio_mime_type');
            $table->char('audio_sha256', 64)->nullable()->after('audio_size_bytes');
            $table->timestamp('audio_downloaded_at')->nullable()->after('audio_sha256');
            $table->text('audio_download_error')->nullable()->after('audio_downloaded_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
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
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::table('songs')
            ->where('youtube_video_id', 'iWQX1z6Lc9s')
            ->update([
                'status' => 'removed',
                'reviewed_at' => now(),
            ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('songs')
            ->where('youtube_video_id', 'iWQX1z6Lc9s')
            ->update([
                'status' => 'approved',
                'reviewed_at' => null,
            ]);
    }
};

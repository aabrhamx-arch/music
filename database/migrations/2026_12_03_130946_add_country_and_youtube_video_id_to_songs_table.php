<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->string('country', 100)->default('Ethiopia')->after('language');
            $table->string('youtube_video_id', 11)->nullable()->unique()->after('source_url');
        });

        $seenVideoIds = [];

        DB::table('songs')
            ->where('source', 'YouTube')
            ->orderBy('id')
            ->get(['id', 'source_url'])
            ->each(function (object $song) use (&$seenVideoIds): void {
                $videoId = $this->youtubeVideoId((string) $song->source_url);

                if ($videoId === null) {
                    return;
                }

                if (isset($seenVideoIds[$videoId])) {
                    DB::table('songs')->where('id', $song->id)->update(['status' => 'removed']);

                    return;
                }

                $seenVideoIds[$videoId] = true;
                DB::table('songs')->where('id', $song->id)->update([
                    'youtube_video_id' => $videoId,
                ]);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('songs', function (Blueprint $table) {
            $table->dropUnique(['youtube_video_id']);
            $table->dropColumn(['country', 'youtube_video_id']);
        });
    }

    private function youtubeVideoId(string $url): ?string
    {
        $parts = parse_url($url);
        if (! is_array($parts)) {
            return null;
        }

        $host = strtolower($parts['host'] ?? '');
        $path = trim($parts['path'] ?? '', '/');
        $videoId = null;

        if ($host === 'youtu.be' || $host === 'www.youtu.be') {
            $videoId = explode('/', $path)[0] ?? null;
        } elseif (in_array($host, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'], true)) {
            parse_str($parts['query'] ?? '', $query);
            $videoId = $query['v'] ?? null;

            if (! is_string($videoId) && preg_match('#^(?:shorts|embed|live)/([A-Za-z0-9_-]{11})$#', $path, $matches) === 1) {
                $videoId = $matches[1];
            }
        }

        return is_string($videoId) && preg_match('/^[A-Za-z0-9_-]{11}$/', $videoId) === 1
            ? $videoId
            : null;
    }
};

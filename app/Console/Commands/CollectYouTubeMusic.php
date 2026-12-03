<?php

namespace App\Console\Commands;

use App\Models\CollectorRun;
use App\Services\YouTubeCollector;
use Illuminate\Console\Command;
use Throwable;

class CollectYouTubeMusic extends Command
{
    protected $signature = 'music:collect {--max-queries=3 : Number of YouTube searches to run}';

    protected $description = 'Collect Ethiopian YouTube music metadata for moderation';

    public function handle(YouTubeCollector $collector): int
    {
        if (! filled(config('services.youtube.key'))) {
            $this->warn('Add YOUTUBE_API_KEY to .env before running YouTube collection.');

            return self::SUCCESS;
        }

        try {
            $result = $collector->collect(max(0, (int) $this->option('max-queries')));
            $status = count($result['failedQueries']) === count($result['queries']) && $result['queries'] !== []
                ? 'error'
                : (count($result['failedQueries']) > 0 ? 'partial' : 'success');
            $this->recordRun('YouTube', $status, $result);
            $this->info(json_encode($result, JSON_THROW_ON_ERROR));

            return $status === 'error' ? self::FAILURE : self::SUCCESS;
        } catch (Throwable $exception) {
            $this->recordRun('YouTube', 'error', ['error' => $exception->getMessage()]);
            $this->error('YouTube: '.$exception->getMessage());

            return self::FAILURE;
        }
    }

    /**
     * @param  array<string, mixed>  $summary
     */
    private function recordRun(string $source, string $status, array $summary): void
    {
        CollectorRun::query()->create([
            'source' => $source,
            'status' => $status,
            'summary' => json_encode($summary, JSON_THROW_ON_ERROR),
            'created_at' => now(),
        ]);
    }
}

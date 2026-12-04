<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CollectorRun;
use App\Models\Song;
use App\Services\YouTubeCollector;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Throwable;

class CollectorController extends Controller
{
    public function status(): JsonResponse
    {
        return response()->json([
            'configured' => filled(config('services.youtube.key')),
            'youtubeConfigured' => filled(config('services.youtube.key')),
            'interval' => config('services.youtube.collector_interval'),
            'trustedChannelCount' => count((array) config('services.youtube.trusted_channel_ids', [])),
            'minimumChannelSubscribers' => config('services.youtube.minimum_channel_subscribers'),
            'latest' => CollectorRun::query()
                ->where('source', 'YouTube')
                ->latest('id')
                ->first([
                    'id',
                    'source',
                    'status',
                    'created_at',
                ]),
            'counts' => Song::query()
                ->where('source', 'YouTube')
                ->select('status', DB::raw('COUNT(*) AS total'))
                ->groupBy('status')
                ->get(),
        ]);
    }

    public function run(
        Request $request,
        YouTubeCollector $collector,
    ): JsonResponse {
        $token = (string) config('services.youtube.admin_token');
        if ($token === '') {
            return response()->json([
                'error' => 'Set ADMIN_COLLECTOR_TOKEN in .env to enable manual collection.',
            ], 503);
        }

        if (! hash_equals($token, (string) $request->header('x-admin-token'))) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        if (! filled(config('services.youtube.key'))) {
            return response()->json([
                'error' => 'Add YOUTUBE_API_KEY to .env to enable collection.',
            ], 503);
        }

        try {
            $result = $collector->collect(10);
            $status = count($result['failedQueries']) === count($result['queries'])
                && $result['queries'] !== []
                ? 'error'
                : (count($result['failedQueries']) > 0 ? 'partial' : 'success');
            $this->recordRun('YouTube', $status, $result);
            $results = ['youtube' => $result];
        } catch (Throwable $exception) {
            $result = ['error' => $exception->getMessage()];
            $this->recordRun('YouTube', 'error', $result);
            $results = ['youtube' => $result];
        }

        return response()->json([
            'sources' => $results,
            'inserted' => array_sum(array_map(fn (array $result): int => (int) ($result['inserted'] ?? 0), $results)),
            'duplicates' => array_sum(array_map(fn (array $result): int => (int) ($result['duplicates'] ?? 0), $results)),
        ]);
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

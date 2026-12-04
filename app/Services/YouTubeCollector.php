<?php

namespace App\Services;

use App\Models\CollectorRun;
use App\Models\Song;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class YouTubeCollector
{
    private const POPULAR_SEARCH_TERMS = [
        'Ethiopian music official',
        'Ethiopian official music video',
        'New Ethiopian music',
        'Amharic music',
        'አዲስ አማርኛ ሙዚቃ',
        'Oromo music',
        'Afaan Oromoo music',
        'Tigrinya music',
        'Ethiopian gospel music',
        'Ethiopian traditional music',
        'Ethio jazz',
        'Amhara traditional music',
        'Tigray music',
        'Sidama music',
        'Afar music',
        'Gurage music',
        'Ethiopian krar masenqo eskista',
    ];

    private const CLASSIC_SEARCH_TERMS = [
        'Old Ethiopian music classic songs',
        'Ethiopian oldies classic music',
        'Amharic classic old music',
        'Old Oromo music classic songs',
        'Old Tigrinya music classic songs',
        'የቆዩ የአማርኛ ዘፈኖች የድሮ ሙዚቃ',
        'የድሮ የኢትዮጵያ ሙዚቃ',
    ];

    public function __construct(private EthiopianMusicClassifier $classifier) {}

    /**
     * @return array{
     *     source: string,
     *     queries: array<int, string>,
     *     found: int,
     *     inserted: int,
     *     duplicates: int,
     *     skippedUntrusted: int,
     *     skippedNonEthiopian: int,
     *     failedQueries: array<int, array{term: string, error: string}>
     * }
     */
    public function collect(int $maxQueries = 3): array
    {
        $apiKey = (string) config('services.youtube.key');
        if (! filled($apiKey)) {
            throw new RuntimeException('YOUTUBE_API_KEY is missing. Add it to your .env file.');
        }

        $searches = $this->searchQueries($maxQueries);
        $candidates = [];
        $found = 0;
        $duplicates = 0;
        $inserted = 0;
        $skippedUntrusted = 0;
        $skippedNonEthiopian = 0;
        $failedQueries = [];

        foreach ($searches as $search) {
            try {
                $response = Http::connectTimeout(5)->timeout(30)->get('https://www.googleapis.com/youtube/v3/search', [
                    'part' => 'snippet',
                    'q' => $search['term'],
                    'type' => 'video',
                    'maxResults' => 25,
                    'order' => 'viewCount',
                    'regionCode' => 'ET',
                    'videoCategoryId' => 10,
                    'videoEmbeddable' => 'true',
                    'key' => $apiKey,
                ]);

                if (! $response->successful()) {
                    throw new RuntimeException($response->json('error.message')
                        ?: 'YouTube API error '.$response->status());
                }

                foreach ($response->json('items', []) as $item) {
                    $videoId = data_get($item, 'id.videoId');
                    $snippet = data_get($item, 'snippet', []);
                    if (! $videoId || ! filled(data_get($snippet, 'title'))) {
                        continue;
                    }

                    $found++;
                    if (isset($candidates[$videoId])) {
                        $duplicates++;
                        if ($search['era'] === 'classic') {
                            $candidates[$videoId]['era'] = 'classic';
                        }

                        continue;
                    }

                    $candidates[$videoId] = [
                        'snippet' => $snippet,
                        'era' => $search['era'],
                        'term' => $search['term'],
                    ];
                }
            } catch (Throwable $exception) {
                $failedQueries[] = ['term' => $search['term'], 'error' => $exception->getMessage()];
            }
        }

        $channelIds = array_values(array_unique(array_filter(array_map(
            fn (array $candidate): string => (string) data_get($candidate, 'snippet.channelId', ''),
            $candidates,
        ))));
        $channelResult = $this->channelDetails($channelIds, $apiKey);
        $channels = $channelResult['channels'];
        array_push($failedQueries, ...$channelResult['failedQueries']);

        $trustedChannelIds = (array) config('services.youtube.trusted_channel_ids', []);
        $minimumSubscribers = max(1, (int) config('services.youtube.minimum_channel_subscribers', 10000));

        foreach ($candidates as $videoId => $candidate) {
            $snippet = $candidate['snippet'];
            $channelId = (string) data_get($snippet, 'channelId', '');
            $channel = $channels[$channelId] ?? [];
            $channelTitle = data_get($channel, 'snippet.title')
                ?: data_get($snippet, 'channelTitle', 'Unknown artist / channel');
            $channelCountry = (string) data_get($channel, 'snippet.country', '');
            $isTrustedChannel = in_array($channelId, $trustedChannelIds, true);

            $sourceText = implode(' ', [
                data_get($snippet, 'title', ''),
                data_get($snippet, 'description', ''),
                $channelTitle,
                data_get($channel, 'snippet.description', ''),
            ]);

            if (! $isTrustedChannel && ! $this->classifier->isEthiopianMusic($sourceText, $channelCountry)) {
                $skippedNonEthiopian++;

                continue;
            }

            $subscriberCount = $this->subscriberCount($channel);
            $channelTier = $this->channelTier($channelId, $subscriberCount, $trustedChannelIds, $minimumSubscribers);

            if ($channelTier === 'community') {
                $skippedUntrusted++;

                continue;
            }

            $classificationText = implode(' ', [
                data_get($snippet, 'title', ''),
                $channelTitle,
                $candidate['term'],
                $candidate['era'] === 'classic' ? 'classic old music' : '',
            ]);
            $classification = $this->classifier->classify($classificationText);
            $song = Song::query()->firstOrCreate(
                ['youtube_video_id' => $videoId],
                [
                    'title' => data_get($snippet, 'title'),
                    'artist' => $channelTitle,
                    'album' => '',
                    'country' => 'Ethiopia',
                    'youtube_video_id' => $videoId,
                    'source_url' => 'https://www.youtube.com/watch?v='.$videoId,
                    'language' => $classification['language'],
                    'genre' => $classification['genre'],
                    'cultures' => $classification['cultures'],
                    'regions' => $classification['regions'],
                    'traditions' => $classification['traditions'],
                    'source' => 'YouTube',
                    'embed_url' => 'https://www.youtube-nocookie.com/embed/'.$videoId,
                    'thumbnail_url' => data_get($snippet, 'thumbnails.high.url')
                        ?: data_get($snippet, 'thumbnails.medium.url')
                        ?: data_get($snippet, 'thumbnails.default.url', ''),
                    'published_at' => data_get($snippet, 'publishedAt'),
                    'channel_id' => $channelId,
                    'channel_title' => $channelTitle,
                    'channel_subscriber_count' => $subscriberCount,
                    'channel_tier' => $channelTier,
                    'catalog_era' => $candidate['era'],
                    'status' => 'pending',
                    'collection_method' => 'automatic',
                    'collected_at' => now(),
                ],
            );

            if ($song->wasRecentlyCreated) {
                $inserted++;

                continue;
            }

            $updates = [];
            if ($this->channelTierPriority($channelTier) > $this->channelTierPriority((string) $song->channel_tier)) {
                $updates['channel_tier'] = $channelTier;
            }
            if ($subscriberCount !== null && (int) $song->channel_subscriber_count !== $subscriberCount) {
                $updates['channel_subscriber_count'] = $subscriberCount;
            }
            if ($candidate['era'] === 'classic' && $song->catalog_era !== 'classic') {
                $updates['catalog_era'] = 'classic';
            }
            if ($updates !== []) {
                $song->update($updates);
            }

            $duplicates++;
        }

        return [
            'source' => 'YouTube',
            'queries' => array_column($searches, 'term'),
            'found' => $found,
            'inserted' => $inserted,
            'duplicates' => $duplicates,
            'skippedUntrusted' => $skippedUntrusted,
            'skippedNonEthiopian' => $skippedNonEthiopian,
            'failedQueries' => $failedQueries,
        ];
    }

    /**
     * @return array<int, array{term: string, era: string}>
     */
    private function searchQueries(int $maxQueries): array
    {
        $queryCount = min(max(0, $maxQueries), count(self::POPULAR_SEARCH_TERMS) + 1);
        if ($queryCount === 0) {
            return [];
        }

        $runNumber = CollectorRun::query()->count();
        if ($queryCount === 1 && $runNumber % 2 === 1) {
            return [[
                'term' => self::POPULAR_SEARCH_TERMS[$runNumber % count(self::POPULAR_SEARCH_TERMS)],
                'era' => 'current',
            ]];
        }

        $searches = [[
            'term' => self::CLASSIC_SEARCH_TERMS[$runNumber % count(self::CLASSIC_SEARCH_TERMS)],
            'era' => 'classic',
        ]];
        $popularQueryCount = $queryCount - 1;
        $popularOffset = ($runNumber * max(1, $popularQueryCount)) % count(self::POPULAR_SEARCH_TERMS);

        for ($index = 0; $index < $popularQueryCount; $index++) {
            $searches[] = [
                'term' => self::POPULAR_SEARCH_TERMS[($popularOffset + $index) % count(self::POPULAR_SEARCH_TERMS)],
                'era' => 'current',
            ];
        }

        return $searches;
    }

    /**
     * @param  array<int, string>  $channelIds
     * @return array{
     *     channels: array<string, array<string, mixed>>,
     *     failedQueries: array<int, array{term: string, error: string}>
     * }
     */
    private function channelDetails(array $channelIds, string $apiKey): array
    {
        $channels = [];
        $failedQueries = [];

        foreach (array_chunk($channelIds, 50) as $batch) {
            try {
                $response = Http::connectTimeout(5)->timeout(30)->get('https://www.googleapis.com/youtube/v3/channels', [
                    'part' => 'snippet,statistics',
                    'id' => implode(',', $batch),
                    'key' => $apiKey,
                ]);

                if (! $response->successful()) {
                    throw new RuntimeException($response->json('error.message')
                        ?: 'YouTube channel API error '.$response->status());
                }

                foreach ($response->json('items', []) as $channel) {
                    $channelId = (string) data_get($channel, 'id', '');
                    if ($channelId !== '') {
                        $channels[$channelId] = $channel;
                    }
                }
            } catch (Throwable $exception) {
                $failedQueries[] = ['term' => 'channel details', 'error' => $exception->getMessage()];
            }
        }

        return [
            'channels' => $channels,
            'failedQueries' => $failedQueries,
        ];
    }

    /**
     * @param  array<string, mixed>  $channel
     */
    private function subscriberCount(array $channel): ?int
    {
        if ((bool) data_get($channel, 'statistics.hiddenSubscriberCount', false)) {
            return null;
        }

        $count = data_get($channel, 'statistics.subscriberCount');

        return is_numeric($count) ? (int) $count : null;
    }

    /**
     * @param  array<int, string>  $trustedChannelIds
     */
    private function channelTier(string $channelId, ?int $subscriberCount, array $trustedChannelIds, int $minimumSubscribers): string
    {
        if (in_array($channelId, $trustedChannelIds, true)) {
            return 'trusted';
        }

        return $subscriberCount !== null && $subscriberCount >= $minimumSubscribers
            ? 'popular'
            : 'community';
    }

    private function channelTierPriority(string $tier): int
    {
        return match ($tier) {
            'trusted' => 2,
            'popular' => 1,
            default => 0,
        };
    }
}

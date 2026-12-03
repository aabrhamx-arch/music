<?php

namespace App\Services;

use App\Models\CollectorRun;
use App\Models\Song;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class YouTubeCollector
{
    private const SEARCH_TERMS = [
        'Ethiopian music',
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

    public function __construct(private EthiopianMusicClassifier $classifier) {}

    public function collect(int $maxQueries = 3): array
    {
        $apiKey = config('services.youtube.key');
        if (! filled($apiKey)) {
            throw new RuntimeException('YOUTUBE_API_KEY is missing. Add it to your .env file.');
        }

        $queryCount = min(max(0, $maxQueries), count(self::SEARCH_TERMS));
        $offset = (CollectorRun::query()->count() * max(1, $queryCount)) % count(self::SEARCH_TERMS);
        $rotatedTerms = array_merge(
            array_slice(self::SEARCH_TERMS, $offset),
            array_slice(self::SEARCH_TERMS, 0, $offset),
        );
        $terms = array_slice($rotatedTerms, 0, $queryCount);
        $found = 0;
        $inserted = 0;
        $duplicates = 0;
        $failedQueries = [];

        foreach ($terms as $term) {
            try {
                $response = Http::connectTimeout(5)->timeout(30)->get('https://www.googleapis.com/youtube/v3/search', [
                    'part' => 'snippet',
                    'q' => $term,
                    'type' => 'video',
                    'maxResults' => 25,
                    'order' => 'date',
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
                    $sourceUrl = 'https://www.youtube.com/watch?v='.$videoId;
                    $classificationText = implode(' ', [
                        data_get($snippet, 'title', ''),
                        data_get($snippet, 'channelTitle', ''),
                        $term,
                    ]);
                    $classification = $this->classifier->classify($classificationText);
                    $created = Song::query()->firstOrCreate(
                        ['youtube_video_id' => $videoId],
                        [
                            'title' => data_get($snippet, 'title'),
                            'artist' => data_get($snippet, 'channelTitle') ?: 'Unknown artist / channel',
                            'album' => '',
                            'country' => 'Ethiopia',
                            'youtube_video_id' => $videoId,
                            'source_url' => $sourceUrl,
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
                            'channel_id' => data_get($snippet, 'channelId', ''),
                            'channel_title' => data_get($snippet, 'channelTitle', ''),
                            'status' => 'pending',
                            'collection_method' => 'automatic',
                            'collected_at' => now(),
                        ],
                    );

                    $created->wasRecentlyCreated ? $inserted++ : $duplicates++;
                }
            } catch (\Throwable $exception) {
                $failedQueries[] = ['term' => $term, 'error' => $exception->getMessage()];
            }
        }

        return [
            'source' => 'YouTube',
            'queries' => $terms,
            'found' => $found,
            'inserted' => $inserted,
            'duplicates' => $duplicates,
            'failedQueries' => $failedQueries,
        ];
    }
}

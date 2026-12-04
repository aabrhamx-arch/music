<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Song;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SongController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'status' => ['sometimes', 'string', Rule::in([
                'approved',
                'pending',
                'rejected',
                'removed',
                'all',
            ])],
            'language' => ['sometimes', 'string', 'max:100'],
            'country' => ['sometimes', Rule::in(['Ethiopia'])],
            'artist' => ['sometimes', 'string', 'max:255'],
            'search' => ['sometimes', 'string', 'max:150'],
        ]);

        $status = $request->query('status', 'approved');
        if ($status !== 'approved' && ! $this->isAuthorizedAdmin($request)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $songs = Song::query()
            ->where('source', 'YouTube')
            ->where('country', 'Ethiopia')
            ->whereNotNull('youtube_video_id')
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->when($request->filled('language'), fn ($query) => $query->where('language', $request->query('language')))
            ->when($request->filled('country'), fn ($query) => $query->where('country', $request->query('country')))
            ->when($request->filled('artist'), fn ($query) => $query->where('artist', $request->query('artist')))
            ->when($request->filled('search'), function ($query) use ($request): void {
                $search = '%'.$request->query('search').'%';
                $query->where(function ($query) use ($search): void {
                    $query->where('title', 'like', $search)
                        ->orWhere('artist', 'like', $search)
                        ->orWhere('album', 'like', $search)
                        ->orWhere('channel_title', 'like', $search);
                });
            })
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(500)
            ->get();

        return response()->json($songs->map(fn (Song $song): array => [
            'id' => $song->id,
            'title' => $song->title,
            'artist' => $song->artist,
            'album' => $song->album,
            'language' => $song->language,
            'country' => $song->country,
            'youtube_video_id' => $song->youtube_video_id,
            'channel_id' => $song->channel_id,
            'channel_title' => $song->channel_title,
            'channel_subscriber_count' => $song->channel_subscriber_count,
            'channel_tier' => $song->channel_tier,
            'catalog_era' => $song->catalog_era,
            'genre' => $song->genre,
            'source' => 'YouTube',
            'url' => $song->source_url,
            'thumbnail_url' => $song->thumbnail_url,
            'published_at' => $song->published_at,
            'status' => $song->status,
            'collection_method' => $song->collection_method,
            'contributor_name' => $song->contributor_name,
            'collected_at' => $song->collected_at,
        ])->values());
    }

    public function review(Request $request, Song $song): JsonResponse
    {
        if (! $this->isAuthorizedAdmin($request)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected', 'removed'])],
            'title' => ['sometimes', 'string', 'max:255'],
            'artist' => ['sometimes', 'string', 'max:255'],
            'album' => ['sometimes', 'nullable', 'string', 'max:255'],
            'language' => ['sometimes', 'string', 'max:100'],
            'genre' => ['sometimes', 'string', 'max:100'],
        ]);

        $song->update([
            ...$validated,
            'country' => 'Ethiopia',
            'reviewed_at' => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    public function approveAllPending(Request $request): JsonResponse
    {
        if (! $this->isAuthorizedAdmin($request)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $approvedCount = Song::query()
            ->where('source', 'YouTube')
            ->where('country', 'Ethiopia')
            ->whereNotNull('youtube_video_id')
            ->where('status', 'pending')
            ->update([
                'status' => 'approved',
                'reviewed_at' => now(),
            ]);

        return response()->json([
            'ok' => true,
            'approved' => $approvedCount,
        ]);
    }

    private function isAuthorizedAdmin(Request $request): bool
    {
        $token = (string) config('services.youtube.admin_token');

        return $token !== '' && hash_equals($token, (string) $request->header('x-admin-token'));
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSongSubmissionRequest;
use App\Models\Song;
use Illuminate\Http\JsonResponse;

class SongSubmissionController extends Controller
{
    public function store(StoreSongSubmissionRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $song = Song::query()->firstOrCreate(
            ['youtube_video_id' => $validated['youtube_video_id']],
            [
                ...$validated,
                'country' => 'Ethiopia',
                'source' => 'YouTube',
                'language' => $validated['language'] ?? 'Other',
                'genre' => $validated['genre'] ?? 'Other',
                'status' => 'pending',
                'collection_method' => 'community',
                'collected_at' => now(),
            ],
        );

        if (! $song->wasRecentlyCreated) {
            return response()->json([
                'error' => 'This YouTube video is already in the catalog.',
            ], 409);
        }

        return response()->json([
            'message' => 'Thank you. Your music submission is waiting for review.',
            'song' => [
                'id' => $song->id,
                'title' => $song->title,
                'status' => $song->status,
            ],
        ], 201);
    }
}

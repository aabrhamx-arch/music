<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Song extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'title',
        'artist',
        'album',
        'language',
        'genre',
        'country',
        'youtube_video_id',
        'cultures',
        'regions',
        'traditions',
        'source',
        'source_url',
        'embed_url',
        'thumbnail_url',
        'published_at',
        'channel_id',
        'channel_title',
        'status',
        'collection_method',
        'contributor_name',
        'reviewed_at',
        'collected_at',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'collected_at' => 'datetime',
            'cultures' => 'array',
            'regions' => 'array',
            'traditions' => 'array',
            'reviewed_at' => 'datetime',
        ];
    }
}

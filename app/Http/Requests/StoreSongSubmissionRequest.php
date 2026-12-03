<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSongSubmissionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $videoId = $this->extractYoutubeVideoId((string) $this->input('source_url', ''));

        if ($videoId !== null) {
            $this->merge([
                'source_url' => 'https://www.youtube.com/watch?v='.$videoId,
                'youtube_video_id' => $videoId,
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'artist' => ['required', 'string', 'max:255'],
            'album' => ['nullable', 'string', 'max:255'],
            'language' => ['nullable', 'string', 'max:100'],
            'genre' => ['nullable', 'string', 'max:100'],
            'source_url' => [
                'required',
                'url:https',
                'max:512',
                'regex:/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/',
                Rule::unique('songs', 'source_url'),
            ],
            'youtube_video_id' => [
                'required',
                'regex:/^[A-Za-z0-9_-]{11}$/',
                Rule::unique('songs', 'youtube_video_id'),
            ],
            'contributor_name' => ['nullable', 'string', 'max:120'],
        ];
    }

    private function extractYoutubeVideoId(string $url): ?string
    {
        $parts = parse_url($url);
        if (! is_array($parts)) {
            return null;
        }

        $host = strtolower($parts['host'] ?? '');
        $path = trim($parts['path'] ?? '', '/');
        $videoId = null;

        if (in_array($host, ['youtu.be', 'www.youtu.be'], true)) {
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
}

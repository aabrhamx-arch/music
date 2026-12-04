<?php

namespace App\Services;

class EthiopianMusicClassifier
{
    public function isEthiopianMusic(string $text, ?string $channelCountry = null): bool
    {
        $matchesEthiopianMusic = preg_match('/\bethiop(?:ia|ian)\b|\bethio[\s-]?jazz\b|\bamharic\b|አማርኛ|\bafaan\s+orom(?:oo)?\b|\borom(?:o|oo)\b|\boromia\b|\bamhara\b|\btigray\b|\bsidama\b|\bwolayta\b|\bwolaita\b|\bgurage\b|\bgedeo\b|\bhadiya\b|\bharari\b|\bkonso\b|\bbenishangul\b|\bgambella\b/u', mb_strtolower($text)) === 1;

        if ($matchesEthiopianMusic) {
            return true;
        }

        return strtoupper((string) $channelCountry) === 'ET'
            && preg_match('/\p{Ethiopic}/u', $text) === 1;
    }

    /**
     * @return array{
     *     language: string,
     *     genre: string,
     *     cultures: array<int, string>,
     *     regions: array<int, string>,
     *     traditions: array<int, string>
     * }
     */
    public function classify(string $text): array
    {
        $value = mb_strtolower($text);

        return [
            'language' => $this->classifyLanguage($value),
            'genre' => $this->classifyGenre($value),
            'cultures' => $this->matchLabels($value, [
                'Oromo' => '/\boromo(?:o)?\b/u',
                'Amhara' => '/\bamhara\b/u',
                'Tigrayan' => '/\btigray(?:an)?\b/u',
                'Somali' => '/\bsomali\b/u',
                'Afar' => '/\bafar\b/u',
                'Sidama' => '/\bsidama\b/u',
                'Gurage' => '/\bgurage\b/u',
                'Wolayta' => '/\bwolayta\b/u',
                'Gedeo' => '/\bgedeo\b/u',
                'Hadiya' => '/\bhadiya\b/u',
                'Harari' => '/\bharari\b/u',
                'Konso' => '/\bkonso\b/u',
            ]),
            'regions' => $this->matchLabels($value, [
                'Addis Ababa' => '/\baddis ababa\b|finfinne/u',
                'Oromia' => '/\boromia\b/u',
                'Amhara' => '/\bamhara region\b/u',
                'Tigray' => '/\btigray\b/u',
                'Somali Region' => '/\bsomali region\b/u',
                'Afar' => '/\bafar region\b/u',
                'Sidama' => '/\bsidama region\b/u',
                'Harari' => '/\bharari region\b/u',
                'Gambella' => '/\bgambella\b/u',
                'Benishangul-Gumuz' => '/\bbenishangul(?:-gumuz)?\b/u',
                'South Ethiopia' => '/\bsouth ethiopia\b/u',
            ]),
            'traditions' => $this->matchLabels($value, [
                'Krar' => '/\bkrar\b|ክራር/u',
                'Masenqo' => '/\bmasenqo\b|ማሲንቆ/u',
                'Eskista' => '/\beskista\b|እስክስታ/u',
                'Tizita' => '/\b(?:tizita|tezeta)\b/u',
                'Bati' => '/\bbati\b/u',
                'Ambassel' => '/\bambassel\b/u',
            ]),
        ];
    }

    private function classifyLanguage(string $text): string
    {
        if (preg_match('/oromo|afaan|oromoo/u', $text)) {
            return 'Afaan Oromo';
        }
        if (preg_match('/tigrinya|ትግርኛ/u', $text)) {
            return 'Tigrinya';
        }
        if (preg_match('/somali|ሶማሊ/u', $text)) {
            return 'Somali';
        }
        if (preg_match('/amharic|አማርኛ/u', $text)) {
            return 'Amharic';
        }

        return 'Other';
    }

    private function classifyGenre(string $text): string
    {
        if (preg_match('/gospel|mezmur|መዝሙር/u', $text)) {
            return 'Gospel';
        }
        if (preg_match('/traditional|krar|masenqo|ክራር/u', $text)) {
            return 'Traditional';
        }
        if (str_contains($text, 'jazz')) {
            return 'Ethio-jazz';
        }
        if (preg_match('/hip.?hop|rap/u', $text)) {
            return 'Hip-hop';
        }

        return 'Modern';
    }

    /**
     * @param  array<string, string>  $matches
     * @return array<int, string>
     */
    private function matchLabels(string $text, array $matches): array
    {
        $labels = [];

        foreach ($matches as $label => $pattern) {
            if (preg_match($pattern, $text) === 1) {
                $labels[] = $label;
            }
        }

        return $labels;
    }
}

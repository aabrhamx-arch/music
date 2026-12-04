<?php

return [

    'youtube' => [
        'key' => env('YOUTUBE_API_KEY'),
        'collector_interval' => env('COLLECTOR_INTERVAL', '0 */6 * * *'),
        'admin_token' => env('ADMIN_COLLECTOR_TOKEN'),
        'trusted_channel_ids' => array_values(array_filter(array_map(
            'trim',
            explode(',', (string) env('YOUTUBE_TRUSTED_CHANNEL_IDS', 'UC64oVzupiFNBQ5wYYAqxXDg')),
        ))),
        'minimum_channel_subscribers' => (int) env('YOUTUBE_MIN_CHANNEL_SUBSCRIBERS', 10000),
    ],

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];

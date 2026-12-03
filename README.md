# Ethio Music Hub

Ethio Music Hub is an Ethiopian music discovery website built with Laravel. Its Blade page uses the original HTML, CSS, and JavaScript so the existing design and browser interactions stay the same.

## Requirements

- PHP 8.3 or newer with `pdo_sqlite` and `sqlite3` enabled, or another Laravel-supported database configured in `.env`
- Composer
- Node.js and npm only if you plan to change the optional Vite tooling

## Run locally

1. Install PHP dependencies with `composer install`.
2. Copy `.env.example` to `.env` and generate the application key:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   In PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

3. Create the database tables with `php artisan migrate`.
4. Start Laravel with `php artisan serve` and open the displayed local URL.

SQLite is the default database. If you use MySQL or PostgreSQL, set the matching `DB_*` values in `.env` before migrating.

## YouTube metadata collector

The collector stores public metadata and source links. It does not download audio. Add a YouTube Data API v3 key and a long random admin token to `.env`:

```dotenv
YOUTUBE_API_KEY=your_youtube_data_api_key
ADMIN_COLLECTOR_TOKEN=your_long_random_secret
COLLECTOR_INTERVAL="0 */6 * * *"
```

Run a collection manually with `php artisan music:collect --max-queries=3`. To run the configured schedule, keep `php artisan schedule:work` running, or call `php artisan schedule:run` every minute from the host scheduler.

API endpoints:

- `GET /api/health`
- `GET /api/songs` (approved songs); pass `?status=pending` or `?status=all` as needed
- `GET /api/collector/status`
- `POST /api/collector/run` with the `x-admin-token` header
- `POST /api/songs/{id}/review` with `x-admin-token` and JSON `{"status":"approved"}`, `rejected`, or `removed`

Newly collected songs are `pending` until reviewed. The starter Admin studio, favorites, playlists, and language/theme preferences continue to use this browser's local storage. Add proper staff authentication before exposing moderation tools publicly.

## Content notes

Starter music entries link to YouTube search pages and are demo collections. Replace them with verified source links before publishing. Only list and embed content available through an authorized source; the site does not host or copy audio.

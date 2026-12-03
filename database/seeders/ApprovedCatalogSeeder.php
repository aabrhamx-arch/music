<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ApprovedCatalogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        /** @var list<array<string, mixed>> $songs */
        $songs = json_decode(
            (string) file_get_contents(database_path('seeders/approved-catalog.json')),
            true,
            flags: JSON_THROW_ON_ERROR,
        );

        if ($songs !== []) {
            DB::table('songs')->insertOrIgnore($songs);
        }
    }
}

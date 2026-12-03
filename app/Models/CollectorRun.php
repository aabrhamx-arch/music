<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CollectorRun extends Model
{
    public $timestamps = false;

    protected $fillable = ['source', 'status', 'summary', 'created_at'];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}

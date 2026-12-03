<?php

use App\Http\Controllers\Api\CollectorController;
use App\Http\Controllers\Api\SongController;
use App\Http\Controllers\Api\SongSubmissionController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'ok' => true,
    'service' => 'Ethio Music Hub API',
]));

Route::get('/songs', [SongController::class, 'index']);
Route::post('/submissions', [SongSubmissionController::class, 'store'])->middleware('throttle:8,1');
Route::post('/songs/{song}/review', [SongController::class, 'review'])->middleware('throttle:20,1');
Route::post('/songs/approve-all', [SongController::class, 'approveAllPending'])->middleware('throttle:5,1');
Route::get('/collector/status', [CollectorController::class, 'status']);
Route::post('/collector/run', [CollectorController::class, 'run'])->middleware('throttle:2,1');

<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('home');
})->name('home');

Route::get('/about', function () {
    return response()->file(base_path('README.md'), [
        'Content-Type' => 'text/plain; charset=UTF-8',
    ]);
})->name('about');

<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'nombre' => config('app.name'),
    'productos' => url('/api/productos'),
]));

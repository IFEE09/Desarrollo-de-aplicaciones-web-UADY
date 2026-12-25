<?php

use App\Http\Controllers\ProductoController;
use App\Http\Controllers\SesionController;
use Illuminate\Support\Facades\Route;

Route::apiResource('productos', ProductoController::class)->only(['index', 'show']);

Route::middleware('throttle:sesion')->group(function () {
    Route::post('registro', [SesionController::class, 'registrar']);
    Route::post('ingresar', [SesionController::class, 'ingresar']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('yo', [SesionController::class, 'yo']);
    Route::post('salir', [SesionController::class, 'salir']);

    Route::apiResource('productos', ProductoController::class)
        ->only(['store', 'update', 'destroy'])
        ->middleware('can:administrar');
});

<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // La API entrega los objetos y arreglos directos, sin envolverlos en `data`.
        JsonResource::withoutWrapping();

        Gate::define('administrar', fn (User $usuario) => $usuario->es_admin);

        RateLimiter::for('sesion', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));
    }
}

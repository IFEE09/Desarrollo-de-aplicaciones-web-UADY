<?php

namespace Database\Seeders;

use App\Models\Producto;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class DatabaseSeeder extends Seeder
{
    /** Carga el mismo catálogo que usa la demostración del sitio, para no tenerlo dos veces. */
    public function run(): void
    {
        foreach (File::json(base_path('../data/productos.json')) as $producto) {
            Producto::updateOrCreate(['nombre' => $producto['nombre']], $producto);
        }

        $this->cuenta('Cliente de prueba', 'cliente@mercadosmexico.test', admin: false);
        $this->cuenta('Administración', 'admin@mercadosmexico.test', admin: true);
    }

    private function cuenta(string $nombre, string $correo, bool $admin): void
    {
        $usuario = User::firstOrNew(['email' => $correo]);

        $usuario->forceFill([
            'name' => $nombre,
            'password' => env('DEMO_PASSWORD', 'mercado2026'),
            'es_admin' => $admin,
        ])->save();
    }
}

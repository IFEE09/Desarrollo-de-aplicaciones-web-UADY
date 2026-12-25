<?php

namespace Database\Factories;

use App\Models\Producto;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Producto> */
class ProductoFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nombre' => fake()->words(3, true),
            'descripcion' => fake()->sentence(8),
            'imagen' => null,
            'precio' => fake()->randomFloat(2, 20, 2000),
            'descuento' => 0,
            'categoria' => fake()->randomElement(Producto::CATEGORIAS),
        ];
    }
}

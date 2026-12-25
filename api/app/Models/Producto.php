<?php

namespace App\Models;

use Database\Factories\ProductoFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['nombre', 'descripcion', 'imagen', 'precio', 'descuento', 'categoria'])]
class Producto extends Model
{
    /** @use HasFactory<ProductoFactory> */
    use HasFactory;

    public const CATEGORIAS = ['perecederos', 'ropa', 'otros'];

    protected function casts(): array
    {
        return [
            'precio' => 'float',
            'descuento' => 'integer',
        ];
    }
}

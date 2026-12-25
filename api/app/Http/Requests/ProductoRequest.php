<?php

namespace App\Http\Requests;

use App\Models\Producto;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductoRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'nombre' => ['required', 'string', 'max:60'],
            'descripcion' => ['required', 'string', 'max:200'],
            'precio' => ['required', 'numeric', 'min:1', 'max:999999'],
            'descuento' => ['sometimes', 'integer', 'between:0,90'],
            'categoria' => ['required', Rule::in(Producto::CATEGORIAS)],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}

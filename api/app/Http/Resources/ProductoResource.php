<?php

namespace App\Http\Resources;

use App\Models\Producto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

/** @mixin Producto */
class ProductoResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'descripcion' => $this->descripcion,
            'imagen' => $this->urlDeImagen(),
            'precio' => $this->precio,
            'descuento' => $this->descuento,
            'categoria' => $this->categoria,
        ];
    }

    /** Las fotos del catálogo inicial viven en el sitio (`img/…`); las que se suben, en el disco público. */
    private function urlDeImagen(): ?string
    {
        if ($this->imagen === null || str_starts_with($this->imagen, 'img/')) {
            return $this->imagen;
        }

        return Storage::disk('public')->url($this->imagen);
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductoRequest;
use App\Http\Resources\ProductoResource;
use App\Models\Producto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProductoController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filtros = $request->validate([
            'categoria' => ['sometimes', Rule::in(Producto::CATEGORIAS)],
        ]);

        return ProductoResource::collection(
            Producto::query()
                ->when($filtros['categoria'] ?? null, fn ($consulta, $categoria) => $consulta->where('categoria', $categoria))
                ->orderBy('id')
                ->get()
        );
    }

    public function show(Producto $producto): ProductoResource
    {
        return new ProductoResource($producto);
    }

    public function store(ProductoRequest $request): JsonResponse
    {
        $producto = new Producto($request->safe()->except('image'));

        if ($request->hasFile('image')) {
            $producto->imagen = $request->file('image')->store('productos', 'public');
        }

        $producto->save();

        return (new ProductoResource($producto->refresh()))->response()->setStatusCode(201);
    }

    public function update(ProductoRequest $request, Producto $producto): ProductoResource
    {
        $producto->fill($request->safe()->except('image'));

        if ($request->hasFile('image')) {
            $this->borrarImagen($producto);
            $producto->imagen = $request->file('image')->store('productos', 'public');
        }

        $producto->save();

        return new ProductoResource($producto);
    }

    public function destroy(Producto $producto): Response
    {
        $producto->delete();
        $this->borrarImagen($producto);

        return response()->noContent();
    }

    private function borrarImagen(Producto $producto): void
    {
        if ($producto->imagen !== null && ! str_starts_with($producto->imagen, 'img/')) {
            Storage::disk('public')->delete($producto->imagen);
        }
    }
}

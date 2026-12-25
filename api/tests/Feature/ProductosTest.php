<?php

namespace Tests\Feature;

use App\Models\Producto;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProductosTest extends TestCase
{
    use RefreshDatabase;

    private const DATOS = [
        'nombre' => 'Hipil',
        'descripcion' => 'Bordado a mano.',
        'precio' => 1200.5,
        'descuento' => 20,
        'categoria' => 'ropa',
    ];

    public function test_lista_los_productos_como_arreglo_directo(): void
    {
        Producto::factory()->create(self::DATOS);

        $this->getJson('/api/productos')
            ->assertOk()
            ->assertExactJson([['id' => 1, 'imagen' => null] + self::DATOS]);
    }

    public function test_filtra_por_categoria_y_rechaza_las_desconocidas(): void
    {
        Producto::factory()->create(['categoria' => 'ropa']);
        Producto::factory()->create(['categoria' => 'otros']);

        $this->getJson('/api/productos?categoria=ropa')->assertOk()->assertJsonCount(1)->assertJsonPath('0.categoria', 'ropa');
        $this->getJson('/api/productos?categoria=inventada')->assertUnprocessable();
    }

    public function test_muestra_un_producto_y_da_404_si_no_existe(): void
    {
        $producto = Producto::factory()->create();

        $this->getJson("/api/productos/{$producto->id}")->assertOk()->assertJsonPath('nombre', $producto->nombre);
        $this->getJson('/api/productos/999')->assertNotFound();
    }

    public function test_solo_administracion_puede_cambiar_el_catalogo(): void
    {
        $producto = Producto::factory()->create();
        $intentos = fn () => [
            $this->postJson('/api/productos', self::DATOS),
            $this->putJson("/api/productos/{$producto->id}", self::DATOS),
            $this->deleteJson("/api/productos/{$producto->id}"),
        ];

        foreach ($intentos() as $respuesta) {
            $respuesta->assertUnauthorized();
        }

        Sanctum::actingAs(User::factory()->create());

        foreach ($intentos() as $respuesta) {
            $respuesta->assertForbidden();
        }

        $this->assertDatabaseCount('productos', 1);
        $this->assertModelExists($producto);
    }

    public function test_crea_un_producto_con_imagen(): void
    {
        Storage::fake('public');
        Sanctum::actingAs(User::factory()->admin()->create());

        $respuesta = $this->post('/api/productos', self::DATOS + [
            'image' => UploadedFile::fake()->image('../hipil.png', 150, 180),
        ], ['Accept' => 'application/json'])->assertCreated();

        $ruta = Producto::sole()->imagen;
        $this->assertMatchesRegularExpression('#^productos/\w{40}\.png$#', $ruta);
        Storage::disk('public')->assertExists($ruta);
        $this->assertStringEndsWith($ruta, $respuesta->json('imagen'));
    }

    #[DataProvider('datosInvalidos')]
    public function test_rechaza_datos_invalidos(string $campo, mixed $valor): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/productos', [$campo => $valor] + self::DATOS)
            ->assertUnprocessable()
            ->assertJsonValidationErrors($campo);
        $this->assertDatabaseEmpty('productos');
    }

    public static function datosInvalidos(): array
    {
        return [
            'sin nombre' => ['nombre', ''],
            'nombre largo' => ['nombre', str_repeat('a', 61)],
            'precio negativo' => ['precio', -5],
            'precio con texto' => ['precio', 'gratis'],
            'descuento de más' => ['descuento', 100],
            'categoría desconocida' => ['categoria', 'electronica'],
            'imagen que no es imagen' => ['image', 'texto'],
        ];
    }

    public function test_al_cambiar_o_borrar_se_elimina_la_foto_subida(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('productos/vieja.png', 'x');
        Sanctum::actingAs(User::factory()->admin()->create());
        $producto = Producto::factory()->create(['imagen' => 'productos/vieja.png']);

        $this->put("/api/productos/{$producto->id}", self::DATOS + [
            'image' => UploadedFile::fake()->image('nueva.png'),
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('nombre', 'Hipil');

        Storage::disk('public')->assertMissing('productos/vieja.png');
        $nueva = $producto->refresh()->imagen;

        $this->deleteJson("/api/productos/{$producto->id}")->assertNoContent();
        Storage::disk('public')->assertMissing($nueva);
        $this->assertModelMissing($producto);
    }

    public function test_el_seeder_carga_el_catalogo_del_sitio_y_puede_repetirse(): void
    {
        $this->seed();
        $this->seed();

        $this->getJson('/api/productos')->assertOk()->assertJsonCount(12)->assertJsonPath('0.imagen', 'img/productos/hipil.webp');
        $this->assertDatabaseCount('users', 2);
    }
}

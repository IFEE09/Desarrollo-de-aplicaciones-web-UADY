<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SesionTest extends TestCase
{
    use RefreshDatabase;

    public function test_registra_y_deja_la_sesion_abierta(): void
    {
        $token = $this->postJson('/api/registro', [
            'nombre' => 'Ana Pech', 'correo' => 'ana@example.com', 'password' => 'secreta123', 'es_admin' => true,
        ])->assertCreated()->assertJsonPath('usuario.admin', false)->json('token');

        $this->withToken($token)->getJson('/api/yo')
            ->assertOk()
            ->assertExactJson(['nombre' => 'Ana Pech', 'correo' => 'ana@example.com', 'admin' => false]);
        $this->assertNotSame('secreta123', User::sole()->password);
    }

    public function test_el_registro_valida_correo_repetido_y_contrasena_debil(): void
    {
        User::factory()->create(['email' => 'ana@example.com']);

        $this->postJson('/api/registro', ['nombre' => 'Ana', 'correo' => 'ana@example.com', 'password' => 'corta'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['correo', 'password']);
    }

    public function test_ingresa_y_sale_revocando_el_token(): void
    {
        $usuario = User::factory()->admin()->create();
        $token = $this->postJson('/api/ingresar', ['correo' => $usuario->email, 'password' => UserFactory::PASSWORD])
            ->assertOk()->assertJsonPath('usuario.admin', true)->json('token');

        $this->withToken($token)->postJson('/api/salir')->assertNoContent();
        $this->assertDatabaseEmpty('personal_access_tokens');
    }

    public function test_responde_igual_si_el_correo_no_existe_o_la_contrasena_esta_mal(): void
    {
        $usuario = User::factory()->create();
        $mala = $this->postJson('/api/ingresar', ['correo' => $usuario->email, 'password' => 'otra']);
        $sinCuenta = $this->postJson('/api/ingresar', ['correo' => 'nadie@example.com', 'password' => 'otra']);

        $mala->assertUnprocessable();
        $this->assertSame($mala->json(), $sinCuenta->json());
    }

    public function test_limita_los_intentos_de_ingreso(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/ingresar', ['correo' => 'nadie@example.com', 'password' => 'otra'])->assertUnprocessable();
        }

        $this->postJson('/api/ingresar', ['correo' => 'nadie@example.com', 'password' => 'otra'])->assertTooManyRequests();
    }

    public function test_sin_sesion_responde_401(): void
    {
        $this->getJson('/api/yo')->assertUnauthorized();
        $this->get('/api/yo')->assertUnauthorized();
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class SesionController extends Controller
{
    public function registrar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:80'],
            'correo' => ['required', 'email', 'max:120', 'unique:users,email'],
            'password' => ['required', 'string', 'max:72', Password::min(8)->letters()->numbers()],
        ]);

        $usuario = User::create([
            'name' => $datos['nombre'],
            'email' => $datos['correo'],
            'password' => $datos['password'],
        ]);

        return response()->json($this->sesion($usuario), 201);
    }

    public function ingresar(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'correo' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $usuario = User::where('email', $datos['correo'])->first();

        // Mismo mensaje exista o no el correo, para no revelar quién tiene cuenta.
        if ($usuario === null || ! Hash::check($datos['password'], $usuario->password)) {
            throw ValidationException::withMessages(['correo' => 'Correo o contraseña incorrectos.']);
        }

        return response()->json($this->sesion($usuario));
    }

    public function yo(Request $request): JsonResponse
    {
        return response()->json($this->perfil($request->user()));
    }

    public function salir(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    private function sesion(User $usuario): array
    {
        return [
            'token' => $usuario->createToken('tienda')->plainTextToken,
            'usuario' => $this->perfil($usuario),
        ];
    }

    private function perfil(User $usuario): array
    {
        return [
            'nombre' => $usuario->name,
            'correo' => $usuario->email,
            'admin' => (bool) $usuario->es_admin,
        ];
    }
}

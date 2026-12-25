<?php

return [
    'between' => ['numeric' => 'Debe estar entre :min y :max.'],
    'email' => 'Escribe un correo válido.',
    'image' => 'El archivo debe ser una imagen.',
    'in' => 'La opción no es válida.',
    'integer' => 'Debe ser un número entero.',
    'max' => [
        'file' => 'El archivo no puede pesar más de :max KB.',
        'numeric' => 'No puede ser mayor que :max.',
        'string' => 'No puede tener más de :max caracteres.',
    ],
    'mimes' => 'La imagen debe ser :values.',
    'min' => [
        'numeric' => 'Debe ser al menos :min.',
        'string' => 'Debe tener al menos :min caracteres.',
    ],
    'numeric' => 'Debe ser un número.',
    'password' => [
        'letters' => 'La contraseña debe incluir al menos una letra.',
        'numbers' => 'La contraseña debe incluir al menos un número.',
    ],
    'required' => 'Este campo es obligatorio.',
    'string' => 'Debe ser un texto.',
    'unique' => 'Ya hay una cuenta con ese correo.',
];

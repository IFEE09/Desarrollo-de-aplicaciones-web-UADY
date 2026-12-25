<?php

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    // Orígenes que pueden usar la API desde el navegador, separados por comas.
    'allowed_origins' => explode(',', env('FRONTEND_URL', 'http://localhost:8080')),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 3600,

    // La sesión viaja en el encabezado Authorization, no en cookies.
    'supports_credentials' => false,

];

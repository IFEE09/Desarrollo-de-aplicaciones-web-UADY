import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/** `npm test` prueba la demostración; `npm run test:api` la prueba conectada a Laravel (requiere PHP). */
const conApi = Boolean(process.env.CON_API);

const sitio = {
  command: 'python3 pruebas/servidor.py 8080',
  url: 'http://localhost:8080',
  reuseExistingServer: true,
};

const api = {
  command: 'touch database/pruebas.sqlite && php artisan migrate:fresh --seed --force && php artisan storage:link --force && php artisan serve --port=8000 --no-reload',
  cwd: 'api',
  env: { DB_DATABASE: resolve('api/database/pruebas.sqlite'), CACHE_STORE: 'array' },
  url: 'http://localhost:8000/up',
};

export default defineConfig({
  testDir: 'pruebas',
  fullyParallel: true,
  use: { baseURL: 'http://localhost:8080', locale: 'es-MX' },
  webServer: conApi ? [sitio, api] : [sitio],
  projects: conApi
    ? [{ name: 'api', testMatch: 'api.spec.js', use: devices['Desktop Chrome'] }]
    : [
      { name: 'escritorio', testIgnore: 'api.spec.js', use: devices['Desktop Chrome'] },
      { name: 'celular', testIgnore: 'api.spec.js', use: devices['Pixel 7'] },
    ],
});

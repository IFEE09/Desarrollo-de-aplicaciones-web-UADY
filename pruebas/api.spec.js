import { expect, test } from '@playwright/test';
import { FOTO, tarjetas } from './util.js';

const API = 'http://localhost:8000';

test.describe.configure({ mode: 'serial' });
test.beforeEach(({ page }) => page.route('**/js/config.js', (ruta) => ruta.fulfill({
  contentType: 'text/javascript',
  body: `export const API_URL = '${API}';`,
})));

const ingresar = async (page, correo, password = 'mercado2026') => {
  await page.goto('ingresar.html');
  await expect(page.locator('#cuentas')).toBeHidden();
  await page.getByLabel('Correo').fill(correo);
  await page.getByLabel('Contraseña').fill(password);
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
};

test('la tienda lee el catálogo de Laravel', async ({ page }) => {
  const respuesta = page.waitForResponse(`${API}/api/productos`);
  await page.goto('');
  expect((await respuesta).ok()).toBe(true);
  await expect(tarjetas(page)).toHaveCount(12);
});

test('registra una cuenta y muestra los errores del servidor', async ({ page }) => {
  for (const visible of ['Salir', 'Ya hay una cuenta con ese correo.']) {
    await page.goto('registro.html');
    await page.getByLabel('Nombre completo').fill('Ana Pech');
    await page.getByLabel('Correo').fill('ana@example.com');
    await page.getByLabel('Contraseña', { exact: true }).fill('secreta123');
    await page.getByLabel('Repite la contraseña').fill('secreta123');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
    await expect(page.getByText(visible)).toBeVisible();
  }
});

test('la administración agrega, edita y elimina en el servidor', async ({ page, request }) => {
  await ingresar(page, 'admin@mercadosmexico.test', 'mala');
  await expect(page.getByText('Correo o contraseña incorrectos.')).toBeVisible();
  await ingresar(page, 'admin@mercadosmexico.test');
  await expect(page.getByText('12 en el catálogo')).toBeVisible();

  await page.getByLabel('Nombre').fill('Alebrije');
  await page.getByLabel('Descripción').fill('Hecho a mano.');
  await page.getByLabel('Precio (MXN)').fill('150');
  await page.getByLabel('Foto').setInputFiles(FOTO);
  await page.getByRole('button', { name: 'Agregar producto' }).click();
  await expect(page.getByText('13 en el catálogo')).toBeVisible();

  const foto = page.locator('.renglon').filter({ hasText: 'Alebrije' }).locator('img');
  await expect(foto).toHaveAttribute('src', /^http:\/\/localhost:8000\/storage\/productos\//);
  await expect.poll(() => foto.evaluate((imagen) => imagen.naturalWidth)).toBe(1);

  await page.getByRole('button', { name: 'Editar Alebrije' }).click();
  await page.getByLabel('Precio (MXN)').fill('175.5');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.locator('.renglon').filter({ hasText: 'Alebrije' })).toContainText('$175.50');

  await page.getByRole('button', { name: 'Eliminar Alebrije' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByText('12 en el catálogo')).toBeVisible();
  expect(await (await request.get(`${API}/api/productos`)).json()).toHaveLength(12);

  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();
});

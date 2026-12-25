import { expect, test } from '@playwright/test';
import { entrarComo } from './util.js';

const registrar = async (page, { nombre = 'Ana Pech', correo = 'ana@example.com', password = 'secreta123', repetir = password } = {}) => {
  await page.goto('registro.html');
  await page.getByLabel('Nombre completo').fill(nombre);
  await page.getByLabel('Correo').fill(correo);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByLabel('Repite la contraseña').fill(repetir);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
};

test('el registro explica cada error y enfoca el primero', async ({ page }) => {
  await page.goto('registro.html');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByText('Escribe tu nombre.')).toBeVisible();
  await expect(page.getByText('Escribe un correo válido')).toBeVisible();
  await expect(page.getByText('Usa al menos 8 caracteres')).toBeVisible();
  await expect(page.getByText('Debes aceptar')).toBeVisible();
  await expect(page.getByLabel('Nombre completo')).toBeFocused();

  await registrar(page, { repetir: 'otra12345' });
  await expect(page.getByText('Las contraseñas no coinciden.')).toBeVisible();
});

test('crea una cuenta, sale y vuelve a entrar', async ({ page }) => {
  await registrar(page);
  await expect(page.getByRole('button', { name: 'Salir' })).toBeVisible();
  const guardado = await page.evaluate(() => JSON.stringify(localStorage));
  expect(guardado).not.toContain('secreta123');

  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page.getByRole('link', { name: 'Ingresar' })).toBeVisible();

  await page.goto('ingresar.html');
  await page.getByLabel('Correo').fill('ANA@example.com');
  await page.getByLabel('Contraseña').fill('incorrecta1');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByText('Correo o contraseña incorrectos.')).toBeVisible();
  await page.getByLabel('Contraseña').fill('secreta123');
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Salir' })).toBeVisible();
});

test('no deja repetir un correo', async ({ page }) => {
  await registrar(page, { correo: 'cliente@mercadosmexico.test' });
  await expect(page.getByText('Ya hay una cuenta con ese correo.')).toBeVisible();
});

test('la administración es solo para su cuenta', async ({ page }) => {
  await page.goto('admin.html');
  await expect(page).toHaveURL(/ingresar\.html\?volver=admin\.html/);
  await entrarComo(page, 'cliente');
  await expect(page.getByRole('link', { name: 'Administrar' })).toHaveCount(0);
  await page.goto('admin.html');
  await expect(page).toHaveURL(/ingresar\.html/);
});

test('el parámetro volver no puede mandar a otro sitio', async ({ page }) => {
  await page.goto('ingresar.html?volver=https://example.com');
  await page.getByRole('button', { name: 'Entrar como cliente' }).click();
  await expect(page).toHaveURL('http://localhost:8080/index.html');
});

import { expect, test } from '@playwright/test';
import { entrarComo, FOTO, tarjetas } from './util.js';

test.beforeEach(async ({ page }) => entrarComo(page, 'administración'));

const llenar = async (page, { nombre, precio = '150', descuento = '10' }) => {
  await page.getByLabel('Nombre').fill(nombre);
  await page.getByLabel('Descripción').fill('Hecho a mano.');
  await page.getByLabel('Precio (MXN)').fill(precio);
  await page.getByLabel('Descuento (%)').fill(descuento);
  await page.getByLabel('Categoría').selectOption('otros');
};

test('agrega un producto con foto y aparece en la tienda', async ({ page }) => {
  await llenar(page, { nombre: 'Alebrije' });
  await page.getByLabel('Foto').setInputFiles(FOTO);
  await page.getByRole('button', { name: 'Agregar producto' }).click();
  await expect(page.getByText('13 en el catálogo')).toBeVisible();

  await page.goto('');
  const tarjeta = tarjetas(page).filter({ hasText: 'Alebrije' });
  await expect(tarjeta).toContainText('$135.00');
  await expect(tarjeta.getByRole('presentation')).toHaveAttribute('src', /^data:image\//);
});

test('el nombre de un producto nunca se interpreta como HTML', async ({ page }) => {
  const nombre = '<img src=x onerror=alert(1)>';
  await llenar(page, { nombre });
  await page.getByRole('button', { name: 'Agregar producto' }).click();
  await expect(page.locator('#lista h3').last()).toHaveText(nombre);
  await page.goto('');
  await expect(tarjetas(page).last().locator('h3')).toHaveText(nombre);
});

test('valida los datos antes de guardar', async ({ page }) => {
  await llenar(page, { nombre: '', precio: '0', descuento: '95' });
  await page.getByLabel('Foto').setInputFiles({ name: 'notas.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await page.getByRole('button', { name: 'Agregar producto' }).click();
  for (const mensaje of ['Escribe el nombre.', 'Escribe un precio entre', 'Usa un número entero', 'Usa una imagen JPG']) {
    await expect(page.getByText(mensaje)).toBeVisible();
  }
  await expect(page.getByText('12 en el catálogo')).toBeVisible();
});

test('edita un producto y conserva su foto', async ({ page }) => {
  await page.getByRole('button', { name: 'Editar Jícara labrada' }).click();
  await expect(page.getByLabel('Nombre')).toHaveValue('Jícara labrada');
  await page.getByLabel('Precio (MXN)').fill('210.50');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  const renglon = page.locator('.renglon').filter({ hasText: 'Jícara labrada' });
  await expect(renglon).toContainText('$210.50');
  await expect(renglon.locator('img')).toHaveAttribute('src', 'img/productos/jicara.svg');
  await expect(page.getByRole('button', { name: 'Agregar producto' })).toBeVisible();
});

test('eliminar pide confirmación', async ({ page }) => {
  await page.getByRole('button', { name: 'Eliminar Hipil bordado' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByText('12 en el catálogo')).toBeVisible();
  await page.getByRole('button', { name: 'Eliminar Hipil bordado' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByText('11 en el catálogo')).toBeVisible();
  await expect(page.locator('#lista')).not.toContainText('Hipil bordado');
});

import { expect, test } from '@playwright/test';
import { agregar, carritoConTotal, entrarComo, tarjetas } from './util.js';

test('suma, cambia cantidades, quita y recuerda el carrito', async ({ page }) => {
  await page.goto('');
  await agregar(page, 'Hipil bordado');
  await agregar(page, 'Miel de melipona');
  await agregar(page, 'Miel de melipona');
  await expect(page.getByRole('link', { name: 'Carrito, 3 productos' })).toBeVisible();

  await page.goto('carrito.html');
  await carritoConTotal(page, '$1,240.00');
  await expect(page.locator('.resumen__ahorro dd')).toHaveText('−$600.00');

  await page.getByRole('group', { name: 'Cantidad de Hipil bordado' }).getByRole('button', { name: 'Uno más' }).click();
  await carritoConTotal(page, '$1,840.00');
  await page.reload();
  await carritoConTotal(page, '$1,840.00');

  await page.getByRole('button', { name: 'Quitar Hipil bordado' }).click();
  await carritoConTotal(page, '$640.00');
  await page.getByRole('button', { name: 'Quitar Miel de melipona' }).click();
  await expect(page.getByText('Tu carrito está vacío.')).toBeVisible();
});

test('no pasa del máximo por producto', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('mercados.carrito', '{"4":20}'));
  await page.goto('carrito.html');
  await expect(page.getByRole('button', { name: 'Uno más' })).toBeDisabled();
  await page.goto('');
  await agregar(page, 'Miel de melipona');
  await expect(page.getByRole('status').filter({ hasText: 'Máximo 20 piezas' })).toBeVisible();
});

test('pide ingresar antes del pedido, regresa al carrito y lo termina', async ({ page }) => {
  await page.goto('');
  await agregar(page, 'Pitahaya');
  await page.goto('carrito.html');
  await page.getByRole('link', { name: 'Ingresar para pedir' }).click();
  await page.getByRole('button', { name: 'Entrar como cliente' }).click();
  await expect(page).toHaveURL(/carrito\.html/);

  await page.getByRole('button', { name: 'Hacer pedido' }).click();
  await expect(page.getByText('Tu pedido de prueba por $63.00')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Tu carrito está vacío.')).toBeVisible();
});

test('ignora un carrito dañado o con productos que ya no existen', async ({ page }) => {
  await page.goto('');
  await page.evaluate(() => localStorage.setItem('mercados.carrito', '{esto no es json'));
  await page.goto('carrito.html');
  await expect(page.getByText('Tu carrito está vacío.')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('mercados.carrito', '{"999":2}'));
  await page.reload();
  await expect(page.getByText('Tu carrito está vacío.')).toBeVisible();
});

test('un producto eliminado del catálogo desaparece del carrito y del contador', async ({ page }) => {
  await page.goto('');
  await agregar(page, 'Collar con borla');
  await entrarComo(page, 'administración');
  await page.getByRole('button', { name: 'Eliminar Collar con borla' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click();
  await expect(page.getByText('11 en el catálogo')).toBeVisible();
  await page.goto('');
  await expect(tarjetas(page)).toHaveCount(11);
  await expect(page.getByRole('link', { name: 'Carrito, 0 productos' })).toBeVisible();
});

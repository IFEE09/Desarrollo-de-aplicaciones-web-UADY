import { expect } from '@playwright/test';

/** Imagen PNG de 1×1 para probar la carga de fotos. */
export const FOTO = {
  name: 'foto.png',
  mimeType: 'image/png',
  buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64'),
};

export const entrarComo = async (page, tipo) => {
  await page.goto('ingresar.html');
  await page.getByRole('button', { name: `Entrar como ${tipo}` }).click();
  await expect(page.getByRole('button', { name: 'Salir' })).toBeVisible();
};

export const tarjetas = (page) => page.locator('.tarjeta');
export const agregar = (page, nombre) => page.getByRole('button', { name: `Agregar ${nombre} al carrito` }).click();
export const carritoConTotal = (page, texto) => expect(page.locator('[data-total]')).toHaveText(texto);

import { expect, test } from '@playwright/test';
import { tarjetas } from './util.js';

test('muestra el catálogo con descuentos y sin errores en consola', async ({ page }) => {
  const errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
  page.on('response', (respuesta) => respuesta.status() >= 400 && errores.push(respuesta.url()));
  await page.goto('');

  await expect(tarjetas(page)).toHaveCount(12);
  const hipil = tarjetas(page).filter({ hasText: 'Hipil bordado' });
  await expect(hipil).toContainText('$600.00');
  await expect(hipil.locator('s')).toHaveText('$1,200.00');
  expect(errores).toEqual([]);
});

test('filtra por categoría y conserva el filtro al recargar', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Ropa y calzado' }).click();
  await expect(tarjetas(page)).toHaveCount(4);
  await page.reload();
  await expect(tarjetas(page)).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Ropa y calzado' })).toHaveAttribute('aria-pressed', 'true');
});

test('los anuncios de la portada llevan a su categoría', async ({ page }) => {
  await page.goto('');
  await expect(tarjetas(page)).toHaveCount(12);
  await page.getByRole('link', { name: /Semana de frutas/ }).click();
  await expect(tarjetas(page)).toHaveCount(4);
  await expect(page.locator('#productos')).toContainText('Pitahaya');
});

test('busca sin importar acentos ni mayúsculas', async ({ page }) => {
  await page.goto('');
  await expect(tarjetas(page)).toHaveCount(12);
  await page.getByRole('searchbox').fill('CAFE');
  await expect(tarjetas(page)).toHaveCount(1);
  await expect(tarjetas(page)).toContainText('Café en grano');
});

test('la búsqueda desde otra página llega a la tienda', async ({ page }) => {
  await page.goto('nosotros.html');
  await page.getByRole('searchbox').fill('hamaca');
  await page.getByRole('searchbox').press('Enter');
  await expect(page).toHaveURL(/index\.html\?buscar=hamaca/);
  await expect(tarjetas(page)).toHaveCount(1);
});

test('sin resultados ofrece ver todo', async ({ page }) => {
  await page.goto('?buscar=refrigerador');
  await expect(page.getByText('No encontramos productos')).toBeVisible();
  await page.getByRole('button', { name: 'Ver todo' }).click();
  await expect(tarjetas(page)).toHaveCount(12);
});

test('ordena por el precio ya con descuento', async ({ page }) => {
  await page.goto('');
  await page.getByLabel('Ordenar').selectOption('menor');
  await expect(tarjetas(page).first()).toContainText('Chile habanero');
  await page.getByLabel('Ordenar').selectOption('mayor');
  await expect(tarjetas(page).first()).toContainText('Hamaca matrimonial');
});

for (const pagina of ['', 'carrito.html', 'ingresar.html', 'registro.html', 'nosotros.html', 'privacidad.html']) {
  test(`${pagina || 'index.html'} cabe a lo ancho`, async ({ page }) => {
    await page.goto(pagina);
    await expect(page.locator('.pie__contenido')).toBeVisible();
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(sobra).toBeLessThanOrEqual(0);
  });
}

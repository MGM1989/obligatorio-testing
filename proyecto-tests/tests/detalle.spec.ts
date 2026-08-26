// Detalle de prestación — TC15, TC16…
// Read-only: sin sesión. Precondición con semilla.

import { expect, test } from '@playwright/test';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';
import { esperarFlash } from '../helpers/flash.js';

test('TC15: detalle de un Estudio', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);

  await catalogo.ir();
  await catalogo.abrirDetalle('Audiometría');

  await expect(page).toHaveURL(/prestacion\.php\?id=\d+/); // no lo pide pero como extra esta bueno
  await expect(page.getByRole('link', { name: '← Volver al catálogo' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Audiometría' })).toBeVisible();
  await expect(page.locator('article.detalle .etiqueta')).toHaveText('Estudio');

  // Cada valor se aserta en el <dd> que sigue a su <dt> (pareja etiqueta → dato).
await expect(
    page.locator('dt', { hasText: 'Precio' }).locator('+ dd'),
  ).toHaveText('$ 700,00');
  
  await expect(
    page.locator('dt', { hasText: 'Franja horaria' }).locator('+ dd'),
  ).toHaveText('Mañana');
  
  await expect(
    page.locator('dt', { hasText: 'Duración' }).locator('+ dd'),
  ).toHaveText('20 minutos');

  // Campos de tipo Terapia que no deben aparecer en un Estudio.
  await expect(page.getByRole('term', { name: 'Requiere derivación' })).toHaveCount(0);
  await expect(page.getByRole('term', { name: 'Cantidad de sesiones' })).toHaveCount(0);
});
test('TC16: Detalle de una Terapia', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);

  await catalogo.ir();
  await catalogo.abrirDetalle('Terapia respiratoria');

  await expect(page).toHaveURL(/prestacion\.php\?id=\d+/); // no lo pide pero como extra esta bueno
  await expect(page.getByRole('link', { name: '← Volver al catálogo' })).toBeVisible();
  await expect(page.locator('article.detalle .etiqueta')).toHaveText('Terapia');

  // Cada valor se aserta en el <dd> que sigue a su <dt> (pareja etiqueta → dato).
await expect(
  page.locator('dt', { hasText: 'Precio' }).locator('+ dd'),
).toHaveText('$ 1.500,00');

await expect(
  page.locator('dt', { hasText: 'Franja horaria' }).locator('+ dd'),
).toHaveText('Noche');

await expect(
  page.locator('dt', { hasText: 'Requiere derivación' }).locator('+ dd'),
).toHaveText('Sí');

await expect(
  page.locator('dt', { hasText: 'Cantidad de sesiones' }).locator('+ dd'),
).toHaveText('5');

// Campos de tipo Estudio que no deben aparecer en un Terapia.
await expect(page.getByRole('term', { name: 'Duración' })).toHaveCount(0);
});

test('TC17: Detalle con id inexistente', async({ page }) => {
  await page.goto('/prestacion.php?id=99999');
  await expect(page).toHaveURL(/catalogo\.php/);
  await esperarFlash(page, 'error', 'No existe esa prestación.');
});
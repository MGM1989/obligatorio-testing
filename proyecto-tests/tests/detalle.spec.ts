// Detalle de prestación — TC15, TC16…
// Read-only: sin sesión. Precondición con semilla.

import { expect, test } from '@playwright/test';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';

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
import { expect, test } from '@playwright/test';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';

test('TC11: catálogo ordenado por nombre por defecto', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);

  await catalogo.ir();

  const nombres = await page
    .getByRole('row')
    .evaluateAll(rows =>
      rows
        .slice(1)
        .map(row => row.querySelector('td')?.textContent?.trim())
    );

  expect(nombres).toEqual([
    'Audiometría',
    'Ecografía abdominal',
    'Electrocardiograma',
    'Fisioterapia de rodilla',
    'Fonoaudiología',
    'Masoterapia',
    'Radiografía de tórax',
    'Terapia respiratoria',
  ]);

  await expect(
    page.getByRole('cell', { name: '$ 700,00' })
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: 'Ver' }).first()
  ).toBeVisible();
});

test('TC12: búsqueda case-insensitive combinada con orden', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);

  await catalogo.ir();

  await catalogo.buscar('TERAPIA');
  await catalogo.ordenarPor('Por precio');

  await expect(page).toHaveURL(/buscar=TERAPIA&orden=precio/);

  await expect(page.getByRole('searchbox')).toHaveValue('TERAPIA');
  await expect(page.getByRole('combobox')).toHaveValue('precio');

  const filas = page.getByRole('row');

  await expect(filas).toHaveCount(4);

  await expect(filas.nth(1)).toContainText('Masoterapia');
  await expect(filas.nth(2)).toContainText('Fisioterapia de rodilla');
  await expect(filas.nth(3)).toContainText('Terapia respiratoria');

  await page.reload();

  await expect(page.getByRole('searchbox')).toHaveValue('TERAPIA');
  await expect(page.getByRole('combobox')).toHaveValue('precio');
  await expect(page.getByRole('row')).toHaveCount(4);
});
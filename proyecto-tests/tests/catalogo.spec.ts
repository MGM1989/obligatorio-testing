// TC13 — Búsqueda case-insensitive combinada con orden.
// Read-only: sin login, sin helpers, sin mutar la base (guía §8).

import { expect, test } from '@playwright/test';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';

const RESULTADO_ESPERADO = [
  'Masoterapia',
  'Fisioterapia de rodilla',
  'Terapia respiratoria',
] as const;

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

test('TC12: catálogo ordenado por precio', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);

  await catalogo.ir();
  await catalogo.ordenarPor('Por precio');

  await expect(page).toHaveURL(/orden=precio/);
  await expect(page.getByRole('combobox')).toHaveValue('precio');

  const nombres = page.locator('table.listado tbody td:first-child').getByRole('link');
  await expect(nombres).toHaveText([
    'Masoterapia',
    'Fonoaudiología',
    'Audiometría',
    'Fisioterapia de rodilla',
    'Radiografía de tórax',
    'Electrocardiograma',
    'Terapia respiratoria',
    'Ecografía abdominal',
  ]);
});

test('TC13: búsqueda TERAPIA con orden por precio', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);

  await catalogo.ir();

  // Paso 1 del caso: escribir TERAPIA y Aplicar (buscar ya hace fill + Aplicar).
  await catalogo.buscar('TERAPIA');

  // Paso 2: elegir "Por precio" y Aplicar otra vez.
  // El input conserva TERAPIA → URL final con buscar=TERAPIA&orden=precio.
  await catalogo.ordenarPor('Por precio');

  await expect(page).toHaveURL(/buscar=TERAPIA/);
  await expect(page).toHaveURL(/orden=precio/);
  await expect(page.getByRole('searchbox')).toHaveValue('TERAPIA');
  await expect(page.getByRole('combobox')).toHaveValue('precio');
  
  // uso un tohavecount pero porque la precondicion es semilla
  const nombres = page.locator('table.listado tbody td:first-child').getByRole('link');
  await expect(page.locator('table.listado tbody').getByRole('row')).toHaveCount(3);
  await expect(nombres).toHaveText([...RESULTADO_ESPERADO]);

  await page.reload();
  await expect(nombres).toHaveText([...RESULTADO_ESPERADO]);
});

test('TC14: búsqueda sin resultados y Limpiar', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);
  const BUSQUEDA_SIN_RESULTADOS = 'zzz-no-existe';
  const filas = page.locator('table.listado tbody').getByRole('row');

  await catalogo.ir();

  // Estado inicial del catálogo (lo que haya en la base, sin asumir semilla).
  const cantidadInicial = await filas.count();

  await catalogo.buscar(BUSQUEDA_SIN_RESULTADOS);

  // (1) Sin tabla, mensaje vacío, enlace Limpiar.
  await expect(page.locator('table.listado')).toHaveCount(0);
  await expect(page.getByText('No hay prestaciones que coincidan con la búsqueda.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Limpiar' })).toBeVisible();

  await catalogo.limpiar();

  // (2) Vuelve el catálogo previo y el campo de búsqueda queda vacío.
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(page.getByText('No hay prestaciones que coincidan con la búsqueda.')).not.toBeVisible();
  await expect(page.getByRole('link', { name: 'Limpiar' })).not.toBeVisible();
  await expect(filas).toHaveCount(cantidadInicial);
});

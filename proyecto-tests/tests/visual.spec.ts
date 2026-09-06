// EJEMPLO 3 — resuelve TV04 del catálogo (el catálogo en móvil, 375px).
// Muestra: tests visuales con toHaveScreenshot.
//
// La PRIMERA corrida crea la baseline (el test "falla" avisándolo: es normal).
// Para regenerarlas: npm run baselines
// Las baselines dependen del sistema operativo donde se generaron (guía §13):
// el grupo elige UNA máquina de referencia y lo documenta en su README.

import { expect, test } from '@playwright/test';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';
import { PaginaLogin } from '../pages/PaginaLogin';
import { PaginaRegistro } from '../pages/PaginaRegistro';

test('TV04: en móvil el catálogo se muestra como bloques', async ({ page }) => {
  const catalogo = new PaginaCatalogo(page);
  
  test.skip(test.info().project.name !== 'movil', 'corre solo en el proyecto móvil (viewport 375)');

  await catalogo.ir();

  // Estabilizar ANTES de capturar: la página tiene que estar completa.
  await expect(page.getByRole('heading', { name: 'Catálogo de prestaciones' })).toBeVisible();

  await expect(page).toHaveScreenshot('catalogo-movil.png', { fullPage: true });
});

test('TV01: login en escritorio', async ({ page }) => {
  const login = new PaginaLogin(page);

  test.skip(test.info().project.name !== 'escritorio', 'corre solo en el proyecto escritorio (viewport 1280x720)');

  await login.ir();

  // Estabilizar ANTES de capturar: la página tiene que estar completa.
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();

  await expect(page).toHaveScreenshot('login-escritorio.png', { fullPage: true });
});

test('TV02: registro en escritorio', async ({ page }) => {
  const registro = new PaginaRegistro(page);
  test.skip(test.info().project.name !== 'escritorio', 'corre solo en el proyecto escritorio (viewport 1280x720)');

  await registro.ir();

  // Estabilizar ANTES de capturar: la página tiene que estar completa.
  await expect(page.getByRole('button', { name: 'Crear cuenta' })).toBeVisible();

  await expect(page).toHaveScreenshot('registro-escritorio.png', { fullPage: true });
});

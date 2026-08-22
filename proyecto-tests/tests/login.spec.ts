// resuelve TC04 , TC05 y  TC06 del catálogo.
// Muestra: page object + helper de flash + aserciones de URL y de visibilidad.

import { expect, test } from '@playwright/test';
import { PaginaLogin } from '../pages/PaginaLogin';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';
import { ANA, MEDICO, LUIS } from '../helpers/usuarios';
import { esperarFlash } from '../helpers/flash';

test('TC04: login exitoso de paciente', async ({ page }) => {
  await new PaginaLogin(page).entrar(ANA.email, ANA.password);

  // Primero la URL (el redirect del patrón POST-Redirect-GET), después el contenido.
  await expect(page).toHaveURL(/catalogo\.php/);
  await esperarFlash(page, 'ok', `Hola, ${ANA.nombre}.`);

  // El nav del paciente: sus secciones visibles, y las del médico ausentes.
  await expect(page.getByRole('link', { name: 'Historial' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Nueva prestación' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Seguir' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Solicitar' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Editar' }).first()).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Editar' })).toHaveCount(0);
});
test('TC05: login exitoso de medico', async ({ page }) => {
  await new PaginaLogin(page).entrar(MEDICO.email, MEDICO.password);

  // Primero la URL (el redirect del patrón POST-Redirect-GET), después el contenido.
  await expect(page).toHaveURL(/catalogo\.php/);
  await esperarFlash(page, 'ok', `Hola, ${MEDICO.nombre}.`);

  // El nav del medico: sus secciones visibles, y las del paciente ausentes.
  await expect(page.getByRole('link', { name: 'Nueva prestación' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Historial' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Solicitud' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Seguidas' })).toHaveCount(0);
  const fila = new PaginaCatalogo(page).filaDe('Audiometría');
  await expect(fila.getByRole('link', { name: 'Editar' })).toBeVisible();
  await expect(fila.getByRole('button', { name: 'Eliminar' })).toBeVisible();
  await expect(fila.getByRole('button', { name: 'Seguir' })).toHaveCount(0);
  await expect(fila.getByRole('button', { name: 'Solicitar' })).toHaveCount(0);
});
test('TC06: credenciales inválidas — mismo mensaje, exista o no el email', async ({ page }) => {
  const login = new PaginaLogin(page);

  // Contraseña incorrecta de un usuario que existe:
  await login.entrar(ANA.email, 'incorrecta');
  await expect(page).toHaveURL(/login\.php/);
  await esperarFlash(page, 'error', 'Email o contraseña incorrectos.');

  // Usuario que NO existe: el mensaje tiene que ser EXACTAMENTE el mismo
  // (la app no revela cuál de las dos cosas falló).
  await login.entrar('noexiste@mail.com', 'loquesea');
  await esperarFlash(page, 'error', 'Email o contraseña incorrectos.');
});
test('TC07: Salir cierra la sesión y descarta la solicitud a medio armar', async ({ page }) => {
  await new PaginaLogin(page).entrar(LUIS.email, LUIS.password);

  // Primero la URL (el redirect del patrón POST-Redirect-GET), después el contenido.
  await expect(page).toHaveURL(/catalogo\.php/);

  // Solicitar sobre Audiometría (el contador de la barra pasa a 1).
  await new PaginaCatalogo(page).solicitar('Audiometría');
  await expect(page.getByRole('link', { name: /Solicitud\s*1/ })).toBeVisible();

  //Click en "Salir"
  await page.getByRole('link', { name: 'Salir' }).click();
  await expect(page).toHaveURL(/login\.php/);
  await expect(page.getByRole('link', { name: 'Entrar' })).toBeVisible();

  //Intentar ir directo a `historial.php`
  await page.goto('/historial.php');
  await expect(page).toHaveURL(/login\.php/);
  await esperarFlash(page, 'error', 'Tenés que iniciar sesión para entrar ahí.');

  //Volver a iniciar sesión como Luis e ir a "Solicitud".
  await new PaginaLogin(page).entrar(LUIS.email, LUIS.password);
  await expect(page).toHaveURL(/catalogo\.php/);

  //Verificar que no hay solicitud pendiente.
  await expect(page.getByRole('link', { name: /Solicitud\s*1/ })).toHaveCount(0);

  //Ir a pagina solicitudes texto "La solicitud está vacía."
  await page.getByRole('link', { name: 'Solicitud' }).click();
  await expect(page.getByText('La solicitud está vacía.')).toBeVisible();
});

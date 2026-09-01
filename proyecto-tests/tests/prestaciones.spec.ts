// TC18 — Crear un estudio (auto-contenido).
// Fixture de médico + nombre único + limpieza (guía §8).

import { expect, test } from '../fixtures';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';
import { PaginaFormularioPrestacion } from '../pages/PaginaFormularioPrestacion';
import { nombreUnico } from '../helpers/datos';
import { esperarFlash } from '../helpers/flash';
import { PaginaSeguidas } from '../pages/PaginaSeguidas';

test('TC18: crear un estudio (auto-contenido)', async ({ comoMedico: page }) => {
  const catalogo = new PaginaCatalogo(page);
  const formulario = new PaginaFormularioPrestacion(page);
  const nombre = nombreUnico('Estudio Prueba');

  await formulario.irAlta();

  await formulario.completarEstudio({
    nombre,
    precio: 990,
    franja: 'Tarde',
    duracion: 25,
  });
  await formulario.enviar();

  // (3) redirect + flash (asertar el flash YA, antes de navegar otra vez).
  await expect(page).toHaveURL(/catalogo\.php/);
  await esperarFlash(page, 'ok', 'Prestación creada.');

  // (4) fila propia: tipo, franja y precio. No se cuenta el catálogo entero.
  const fila = catalogo.filaDe(nombre);
  await expect(fila).toBeVisible();
  await expect(fila.locator('.etiqueta')).toHaveText('Estudio');
  await expect(fila).toContainText('Tarde');
  await expect(fila).toContainText('$ 990,00');

  await catalogo.abrirDetalle(nombre);
  await expect(
    page.locator('dt', { hasText: 'Duración' }).locator('+ dd'),
  ).toHaveText('25 minutos');

  // (5) limpieza desde el catálogo: el caso no deja rastro.
  await catalogo.ir();
  await catalogo.eliminar(nombre);
  await expect(catalogo.filaDe(nombre)).toHaveCount(0);
});

test('TC19: crear una terapia con derivación (auto-contenido)', async ({ comoMedico: page }) => {
    const catalogo = new PaginaCatalogo(page);
    const formulario = new PaginaFormularioPrestacion(page);
    const nombre = nombreUnico('Terapia Prueba');
  
    await formulario.irAlta();
  
    await formulario.completarTerapia({
      nombre,
      precio: 1250,
      franja: 'Noche',
      requiereDerivacion: true,
      sesiones: 12,
    });
    await formulario.enviar();
  
    await expect(page).toHaveURL(/catalogo\.php/);
    await esperarFlash(page, 'ok', 'Prestación creada.');
  
    await catalogo.abrirDetalle(nombre);
  
    await expect(
      page.locator('dt', { hasText: 'Requiere derivación' }).locator('+ dd'),
    ).toHaveText('Sí');
  
    await expect(
      page.locator('dt', { hasText: 'Cantidad de sesiones' }).locator('+ dd'),
    ).toHaveText('12');
  
    await catalogo.ir();
    await catalogo.eliminar(nombre);
    await expect(catalogo.filaDe(nombre)).toHaveCount(0);
  });

  test('TC20: crear con nombre repetido (auto-contenido)', async ({ comoMedico: page }) => {
    const catalogo = new PaginaCatalogo(page);
    const formulario = new PaginaFormularioPrestacion(page);
    const nombre = nombreUnico('P');
  
    await formulario.irAlta();
    await formulario.completarEstudio({
      nombre,
      precio: 100,
      franja: 'Mañana',
      duracion: 10,
    });
    await formulario.enviar();
    await esperarFlash(page, 'ok', 'Prestación creada.');
  
    // Segunda con el MISMO nombre.
    await formulario.irAlta();
    await formulario.completarEstudio({
      nombre,
      precio: 200,
      franja: 'Tarde',
      duracion: 15,
    });
    await formulario.enviar();
  
    await expect(page).toHaveURL(/prestacion_alta\.php/);
    await esperarFlash(page, 'error', 'Ya existe una prestación con ese nombre.');
  
    await catalogo.ir();
    await expect(catalogo.filaDe(nombre)).toHaveCount(1);
  
    await catalogo.eliminar(nombre);
    await expect(catalogo.filaDe(nombre)).toHaveCount(0);
  });
  
  test('TC21: editar una prestación (auto-contenido)', async ({ comoMedico: page }) => {
    const catalogo = new PaginaCatalogo(page);
    const formulario = new PaginaFormularioPrestacion(page);
    const nombreOriginal = nombreUnico('Editar');
    const nombreNuevo = nombreUnico('Editada');
  
    await formulario.irAlta();
    await formulario.completarEstudio({
      nombre: nombreOriginal,
      precio: 500,
      duracion: 10,
    });
    await formulario.enviar();
    await esperarFlash(page, 'ok', 'Prestación creada.');
  
    await catalogo.editar(nombreOriginal);
  
    await expect(page.getByText('Tipo:')).toBeVisible();
    await expect(page.locator('.dato-fijo .etiqueta')).toHaveText('Estudio');
    await expect(page.getByRole('radio')).toHaveCount(0);
  
    await formulario.cambiarNombreYPrecio(nombreNuevo, 900);
    await formulario.enviar();
  
    await expect(page).toHaveURL(/catalogo\.php/);
    await esperarFlash(page, 'ok', 'Prestación actualizada.');
    await expect(catalogo.filaDe(nombreNuevo)).toContainText('$ 900,00');
    await expect(catalogo.filaDe(nombreOriginal)).toHaveCount(0);
  
    await catalogo.eliminar(nombreNuevo);
    await expect(catalogo.filaDe(nombreNuevo)).toHaveCount(0);
  });

  // TC23 Como medico: bloquea la eliminación si la prestación está en una orden
  test('TC23: La eliminación se bloquea si la prestación está en una orden', async ({ comoMedico: page }) => {
    const catalogo = new PaginaCatalogo(page);

    await catalogo.ir();
    await catalogo.eliminar('Electrocardiograma');

    await expect(page).toHaveURL(/catalogo\.php/);
    await esperarFlash(page, 'error', 'No se puede eliminar: la prestación aparece en una orden médica.');

    await expect(catalogo.filaDe('Electrocardiograma')).toBeVisible();
  });

  test('TC22: eliminar una prestación sin uso', async ({ comoMedico: page }) => {
    const timestamp = Date.now();
    const nombre = `Borrar-${timestamp}`;
  
    const formulario = new PaginaFormularioPrestacion(page);
  
    // Crear prestación
    await formulario.irAlta();
  
    await formulario.completarEstudio({
      nombre,
      precio: 50,
      duracion: 50,
    });
  
    await formulario.enviar();
  
    await expect(page).toHaveURL(/catalogo\.php/);
    await esperarFlash(page, 'ok', 'Prestación creada.');
  
    const catalogo = new PaginaCatalogo(page);
  
    // Abrir el detalle para obtener la ID dinámica.
    await catalogo.abrirDetalle(nombre);
  
    const url = new URL(page.url());
    const id = url.searchParams.get('id');
  
    expect(id).not.toBeNull();
  
    // Volver al catálogo.
    await page.getByRole('link', { name: /Volver al catálogo/ }).click();
  
    // Eliminar nuestra prestación.
    await catalogo.eliminar(nombre);
  
    await esperarFlash(page, 'ok', 'Prestación eliminada.');
  
    // La fila ya no existe.
    await expect(catalogo.filaDe(nombre)).toHaveCount(0);
  
    // Intentar acceder nuevamente usando la ID que capturamos.
    await page.goto(`/prestacion.php?id=${id}`);
  
    await expect(page).toHaveURL(/catalogo\.php/);
    await esperarFlash(page, 'error', 'No existe esa prestación.');
  });

  // TC24 Como medico: crear un estudio (como paciente seguir dicho estudio) y luego eliminarlo
  test('TC24: eliminar con cascada de seguidas (auto-contenido)', async ({ comoMedico: pageMedico, comoAna: pageAna }) => {
    const catalogoMedico = new PaginaCatalogo(pageMedico);
    const catalogoAna = new PaginaCatalogo(pageAna);
    const seguidas = new PaginaSeguidas(pageAna);
    const formulario = new PaginaFormularioPrestacion(pageMedico);
    const nombre = nombreUnico('Estudio');
  
    // Crear el estudio nuevo con nombre unico:
    await formulario.irAlta();
    await formulario.completarEstudio({
      nombre,
      precio: 600,
      franja: 'Mañana',
      duracion: 15,
    });
    await formulario.enviar();

    await expect(pageMedico).toHaveURL(/catalogo\.php/);
    await esperarFlash(pageMedico, 'ok', 'Prestación creada.');
    await expect(catalogoMedico.filaDe(nombre)).toBeVisible();

    // Contar cuantas seguidas tengo actualemnte, seguir la nueva prestacion y verificar
    await seguidas.ir();
    const seguidasOriginalmente = await seguidas.cantidadDeSeguidas();
    await catalogoAna.ir();
    await catalogoAna.seguir(nombre);
    await esperarFlash(pageAna, 'ok', 'Agregada a tus seguidas.');
    await expect(seguidas.filaDe(nombre)).toHaveCount(1);
    
    // Eliminarlo como medico
    await catalogoMedico.ir();
    await catalogoMedico.eliminar(nombre);
    await esperarFlash(pageMedico, 'ok', 'Prestación eliminada.');
    
    // Verificar que ya no este en seguidas de Ana y que la cantidad se seguidas sea igual que antes
    await seguidas.ir();
    await expect(seguidas.filaDe(nombre)).toHaveCount(0);
    const seguidasActualmente = await seguidas.cantidadDeSeguidas();
    await expect(seguidasActualmente).toBe(seguidasOriginalmente);
  });

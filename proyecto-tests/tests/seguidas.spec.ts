import { expect, test } from '../fixtures';
import { PaginaCatalogo } from '../pages/PaginaCatalogo';
import { esperarFlash } from '../helpers/flash';
import { PaginaSeguidas } from '../pages/PaginaSeguidas';
import { PaginaDetalle } from '../pages/PaginaDetalle';
import { fechaHoy } from '../helpers/datos';

// TC25 Como Luis: Seguir desde el detalle y quitar (auto-contenido)
test('TC25: Seguir desde el detalle y quitar (auto-contenido)', async ({ comoPaciente: page }) => {
    const catalogo = new PaginaCatalogo(page);
    const seguidas = new PaginaSeguidas(page);
    const detalle = new PaginaDetalle(page);

    await seguidas.ir();
    // Limpieza defensiva (como lo solicita la letra)
    if (await seguidas.filaDe('Audiometría').isVisible()) {
        await seguidas.quitar('Audiometría');
    }
    const seguidasOriginalmente = await seguidas.cantidadDeSeguidas();

    await catalogo.ir();
    await catalogo.abrirDetalle('Audiometría');
    // Capturar la id de la prestacion
    const url = new URL(page.url());
    const id = url.searchParams.get('id');
    await expect(id).not.toBeNull();
    // Seguir y verificar que no me derivo a otra pagina
    await detalle.seguir();
    await expect(page).toHaveURL(`/prestacion.php?id=${id}`);
    await esperarFlash(page, 'ok', 'Agregada a tus seguidas.');

    await seguidas.ir();
    await expect(seguidas.filaDe('Audiometría')).toBeVisible();
    await expect(seguidas.filaDe('Audiometría').locator('[data-rotulo="Tipo"]')).toHaveText('Estudio');
    await expect(seguidas.filaDe('Audiometría').locator('[data-rotulo="Precio"]')).toHaveText('$ 700,00');
    const hoy = fechaHoy();
    await expect(seguidas.filaDe('Audiometría').locator('[data-rotulo="Desde"]')).toHaveText(hoy);
    await seguidas.quitar('Audiometría');

    // Verificar que no me derivo a otra pagina
    await expect(page).toHaveURL(/seguidas\.php/);
    await esperarFlash(page, 'ok', 'Quitada de tus seguidas.');

    // Verificar que las seguidas actualmente sean iguales a las iniciales
    const seguidasActualmente = await seguidas.cantidadDeSeguidas();
    await expect(seguidasActualmente).toBe(seguidasOriginalmente);
});

// Como Ana, seguir una prestacion que ya seguimos
test('TC26: No se puede seguir dos veces la misma prestación (read-only)', async ({ comoAna: page }) => {
    const catalogo = new PaginaCatalogo(page);
    const seguidas = new PaginaSeguidas(page);

    await catalogo.ir();
    await catalogo.seguir('Fonoaudiología');

    await expect(page).toHaveURL(/catalogo\.php/);
    await esperarFlash(page, 'error', 'Ya estás siguiendo esa prestación.');

    await seguidas.ir();
    await expect(seguidas.filaDe('Fonoaudiología')).toHaveCount(1);
});
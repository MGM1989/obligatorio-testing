import { expect, test } from '@playwright/test';
import { PaginaRegistro } from '../pages/PaginaRegistro';
import { PaginaLogin } from '../pages/PaginaLogin';
import { esperarFlash } from '../helpers/flash';

test('TC02: registro exitoso de médico', async ({ page }) => {
  const timestamp = Date.now();
  const nombre = `Gabriel ${timestamp}`;
  const email = `medico.${timestamp}@test.com`;
  const password = 'contrasenia';

  await new PaginaRegistro(page).registrar({
    tipo: 'Médico/a',
    nombre,
    email,
    password,
    extra: 'Cardiología',
  });

  await expect(page).toHaveURL(/login\.php/);
  await esperarFlash(
    page,
    'ok',
    'Cuenta creada. Ya podés iniciar sesión.'
  );

  await new PaginaLogin(page).entrar(email, password);

  await expect(
    page.getByRole('link', { name: 'Nueva prestación' })
  ).toBeVisible();
});
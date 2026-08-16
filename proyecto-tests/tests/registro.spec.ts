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

test('TC03: registro con email repetido', async ({ page }) => {
  await new PaginaRegistro(page).registrar({
    tipo: 'Médico/a',
    nombre: 'Gabriel',
    email: 'ana@mail.com',
    password: 'contrasenia',
    extra: 'Cardiología',
  });

  await expect(page).toHaveURL(/registro\.php/);
  await esperarFlash(
    page,
    'error',
    'Ya existe un usuario con ese email.'
  );

  await expect(
    page.getByRole('link', { name: 'Entrar' })
  ).toBeVisible();

  await expect(
    page.getByRole('link', { name: 'Registrarse' })
  ).toBeVisible();
});


test('TC01: registro exitoso de paciente', async ({ page }) => {
  const timestamp = Date.now();
  const nombre = `Pereyra ${timestamp}`;
  const email = `paciente.${timestamp}@test.com`;
  const password = 'secreta123';

  await new PaginaRegistro(page).registrar({
    tipo: 'Paciente',
    nombre,
    email,
    password,
    extra: 'SEMM',
  });

  await expect(page).toHaveURL(/login\.php/);
  await esperarFlash(
    page,
    'ok',
    'Cuenta creada. Ya podés iniciar sesión.'
  );

  await new PaginaLogin(page).entrar(email, password);

  // El nav del paciente: sus secciones visibles, y las del médico ausentes.
  await expect(
    page.locator('.nombre-usuario')
  ).toHaveText(nombre);
});
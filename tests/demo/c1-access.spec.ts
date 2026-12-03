import { expect, test, type Page } from '@playwright/test';
import { login, logout, requireAccount } from '../helpers/auth';
import { hold, narrate } from '../helpers/presentation';
import { exactText, typeInto } from '../helpers/vuetify';

// DEMO_DRY_RUN recorre las pantallas y cancela los formularios: sirve para ensayar sin guardar datos.
const DRY_RUN = process.env.DEMO_DRY_RUN === 'true';
// DEMO_SUFFIX distingue los registros de un ensayo, que no se pueden crear dos veces.
const SUFFIX = process.env.DEMO_SUFFIX ?? '';
const MANUAL_STEP_TIMEOUT_MS = 5 * 60_000;
const ADMIN = 'Superadmin';

const PROJECT = {
  name: `Edificio Mirador del Valle ${SUFFIX}`.trim(),
  code: process.env.DEMO_PROJECT_CODE ?? '01024',
};
const ROLE_NAME = `Encargado de obra ${SUFFIX}`.trim();
const MANAGER_NAME = 'Pedro Cifuentes';

const ROLE_PERMISSIONS: Record<string, string[]> = {
  Colaboradores: ['Ver colaboradores', 'Crear colaboradores', 'Editar colaboradores'],
  Contratos: ['Ver contratos', 'Crear contratos', 'Editar contratos'],
  Anexos: ['Ver anexos', 'Crear anexos', 'Editar anexos'],
  Finiquitos: ['Ver finiquitos', 'Crear finiquitos', 'Editar finiquitos'],
  Proyectos: ['Ver proyectos'],
};

test('Capítulo 1: control de acceso', async ({ page }) => {
  const admin = requireAccount('DEMO_ADMIN');
  const camila = DRY_RUN ? null : requireAccount('DEMO_CAMILA');

  await login(page, '/projects', admin);
  await narrate(page, ADMIN, 'Promaty centraliza la gestión de RRHH de obra con control de acceso.');

  await createProject(page);
  await createRole(page);
  await createUser(page, camila?.user ?? 'camila.ensayo@promaty.cl');
  await assignProjectToManager(page);

  if (!camila) return;
  await firstLogin(page, camila);
});

async function openList(page: Page, path: string, heading: string): Promise<void> {
  await page.goto(path);
  await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible();
}

/** Guarda y espera volver a la lista; en un ensayo cancela. */
async function finishForm(page: Page, listPath: string): Promise<void> {
  await hold(page);
  await page.getByRole('button', { name: DRY_RUN ? 'Cancelar' : 'Guardar', exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === listPath, { timeout: 20_000 });
  await hold(page);
}

/** Campo de un formulario identificado por su etiqueta visible. */
function field(page: Page, label: string) {
  return page.locator('.v-input').filter({ has: page.locator('label', { hasText: exactText(label) }) });
}

async function fill(page: Page, label: string, value: string): Promise<void> {
  await field(page, label).locator('input, textarea').first().pressSequentially(value, { delay: 20 });
}

async function chooseFirst(page: Page, label: string): Promise<void> {
  await field(page, label).locator('.v-field').click();
  await page.locator('.v-overlay--active').getByRole('option').first().click();
}

async function createProject(page: Page): Promise<void> {
  await openList(page, '/projects/new', 'Nuevo proyecto');
  await narrate(page, ADMIN, 'Se crea el proyecto, que funciona como centro de costo.');
  await fill(page, 'Nombre', PROJECT.name);
  await fill(page, 'Centro de costo', PROJECT.code);
  await field(page, 'Fecha de inicio').locator('input').click();
  await page.locator('.v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button').first().click();
  await chooseFirst(page, 'Mandante');
  await chooseFirst(page, 'Tipo de proyecto');
  await chooseFirst(page, 'Especialidad');
  await finishForm(page, '/projects');
}

async function createRole(page: Page): Promise<void> {
  await openList(page, '/roles/new', 'Nuevo rol');
  await narrate(page, ADMIN, 'Los permisos se asignan por rol, no por persona.');
  await fill(page, 'Nombre', ROLE_NAME);
  for (const [subModule, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    const panel = page.locator('.v-expansion-panel').filter({
      has: page.locator('.v-expansion-panel-title', { hasText: subModule }),
    });
    await panel.locator('.v-expansion-panel-title').click();
    for (const permission of permissions) {
      const row = panel.locator('.role-permission-row').filter({ has: page.getByText(permission, { exact: true }) });
      await row.locator('input[type="checkbox"]').check();
    }
    await hold(page, 800);
  }
  await narrate(page, ADMIN, 'Puede registrar y solicitar, pero no aprobar, validar ni anular.');
  await finishForm(page, '/roles');
}

async function createUser(page: Page, email: string): Promise<void> {
  await openList(page, '/users/new', 'Nuevo usuario');
  await narrate(page, ADMIN, 'Se crea a Camila Soto con ese rol y ese centro de costo.');
  await fill(page, 'Nombre', 'Camila');
  await fill(page, 'Apellido', 'Soto');
  await fill(page, 'Correo', email);
  if (!DRY_RUN) {
    await field(page, 'Rol').locator('.v-field').click();
    await page.locator('.v-overlay--active').getByRole('option', { name: ROLE_NAME, exact: true }).click();
    await addCostCenter(page, PROJECT.name);
  }
  await finishForm(page, '/users');
}

async function addCostCenter(page: Page, projectName: string): Promise<void> {
  const input = field(page, 'Centros de costo (opcional)').locator('input').first();
  await input.click();
  await input.pressSequentially(projectName, { delay: 20 });
  await page.locator('.v-overlay--active').getByRole('option').filter({ hasText: projectName }).first().click();
  await page.keyboard.press('Escape');
}

async function assignProjectToManager(page: Page): Promise<void> {
  await openList(page, '/users', 'Usuarios');
  await narrate(page, ADMIN, 'El jefe de obra que aprobará recibe el mismo centro de costo.');
  await typeInto(page, 'list-search', MANAGER_NAME);
  const row = page.locator('tbody tr').filter({ hasText: MANAGER_NAME });
  await expect(row).toHaveCount(1);
  await row.getByTestId('row-actions').click();
  await page.locator('.v-overlay--active').getByText('Editar', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Editar usuario' })).toBeVisible();
  // El formulario se completa al llegar los datos del usuario: antes de eso no se puede editar.
  await expect(field(page, 'Correo').locator('input')).not.toHaveValue('');
  if (!DRY_RUN) await addCostCenter(page, PROJECT.name);
  await finishForm(page, '/users');
}

async function firstLogin(page: Page, account: { user: string; password: string }): Promise<void> {
  await logout(page);
  await typeInto(page, 'login-email', account.user);
  await narrate(page, 'Camila', 'Ingresa con la clave temporal que recibió por correo.');
  console.log('\n>>> Escribe la clave temporal en la ventana del navegador y presiona Ingresar.\n');
  await expect(page).toHaveURL(/\/first-login$/, { timeout: MANUAL_STEP_TIMEOUT_MS });

  await narrate(page, 'Camila', 'En el primer ingreso debe reemplazar la clave temporal.');
  await fill(page, 'Nueva contraseña', account.password);
  await fill(page, 'Confirmar contraseña', account.password);
  await hold(page);
  await page.getByRole('button', { name: 'Crear', exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === '/', { timeout: 30_000 });
  await narrate(page, 'Camila', 'Solo ve los menús que su rol permite.');
  await hold(page, 4_000);
}

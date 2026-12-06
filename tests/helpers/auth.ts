import { expect, type Page } from '@playwright/test';
import { applyPresentationZoom, collapseSidebar } from './presentation';
import { typeInto } from './vuetify';

export interface Account {
  user: string;
  password: string;
}

/** Lee `<prefix>_USER` y `<prefix>_PASSWORD` del entorno. */
export function requireAccount(prefix: string): Account {
  const user = process.env[`${prefix}_USER`];
  const password = process.env[`${prefix}_PASSWORD`];

  if (!user || !password) {
    throw new Error(`Faltan ${prefix}_USER o ${prefix}_PASSWORD en el entorno.`);
  }
  return { user, password };
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Cuenta' }).click();
  await page.locator('.v-overlay--active').getByText('Cerrar sesión').click();
  await expect(page).toHaveURL(/\/login$/);
}

/** Inicia sesión y entra directo a `destination`, sin pasar por el Home. */
export async function login(
  page: Page,
  destination = '/',
  account: Account = requireAccount('PLAYWRIGHT'),
  { remember = false }: { remember?: boolean } = {},
): Promise<void> {
  // La demo se presenta en modo oscuro: la preferencia debe existir antes de que cargue la app.
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await applyPresentationZoom(page);
  await page.goto(`/login?redirect=${encodeURIComponent(destination)}`);
  await typeInto(page, 'login-email', account.user);
  await typeInto(page, 'login-password', account.password);
  if (remember) await page.getByTestId('login-remember').locator('input').check();
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL((url) => url.pathname !== '/login', { timeout: 30_000 });
  await collapseSidebar(page);
}

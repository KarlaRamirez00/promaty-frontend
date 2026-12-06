import type { Locator, Page } from '@playwright/test';
import { exactText } from './vuetify';

/** Campo de un formulario identificado por su etiqueta visible. */
export function field(page: Page, label: string): Locator {
  return page.locator('.v-input').filter({ has: page.locator('label', { hasText: exactText(label) }) });
}

export async function fill(page: Page, label: string, value: string): Promise<void> {
  await field(page, label).locator('input, textarea').first().pressSequentially(value, { delay: 20 });
}

/** Elige la primera opción de un selector. */
export async function chooseFirst(page: Page, label: string): Promise<void> {
  await field(page, label).locator('.v-field').click();
  await page.locator('.v-overlay--active').getByRole('option').first().click();
}

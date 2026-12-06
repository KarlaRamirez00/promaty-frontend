import { expect, type Locator, type Page } from '@playwright/test';

const TYPING_DELAY_MS = 40;
const MAX_MONTHS_AHEAD = 12;
const MAX_SCROLL_STEPS = 40;

/** Escribe tecla a tecla, para que las máscaras de los campos actúen como con un usuario real. */
export async function typeInto(page: Page, testId: string, value: string): Promise<void> {
  const input = page.getByTestId(testId).locator('input, textarea').first();
  await input.click();
  await input.pressSequentially(value, { delay: TYPING_DELAY_MS });
}

/**
 * Elige una opción de un v-select o v-autocomplete. Sin `option` toma la primera;
 * `search` filtra un autocomplete antes de elegir.
 */
export async function selectOption(
  page: Page,
  testId: string,
  option?: string | RegExp,
  search?: string,
): Promise<void> {
  const field = page.getByTestId(testId);
  await expect(field.locator('input')).toBeEnabled();
  await field.locator('.v-field').click();
  if (search) await field.locator('input').pressSequentially(search, { delay: TYPING_DELAY_MS });

  // El menú lateral también expone ítems con rol "option": se acota al desplegable abierto.
  const options = page.locator('.v-overlay--active').getByRole('option');
  if (!option) {
    await options.first().click();
    return;
  }

  // Las listas largas solo dibujan los ítems visibles: se desplaza hasta que aparezca el buscado.
  const match = options.filter({ hasText: option });
  await options.first().waitFor();
  for (let step = 0; step < MAX_SCROLL_STEPS && (await match.count()) === 0; step++) {
    await options.last().scrollIntoViewIfNeeded();
  }
  await match.first().click();
}

/** Coincide solo con la opción completa: "Chillán" no debe elegir "Chillán Viejo". */
export function exactText(text: string): RegExp {
  const literal = text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
  return new RegExp(String.raw`^\s*${literal}\s*$`);
}

/**
 * Abre el calendario y elige un día habilitado, avanzando de mes si hace falta. Por defecto el
 * primero; con `position: 'last'` el último del mes mostrado (útil cuando la fecha debe ser
 * posterior a otra ya elegida, como la vigencia de un anexo respecto del inicio del contrato).
 */
export async function pickDate(page: Page, testId: string, position: 'first' | 'last' = 'first'): Promise<void> {
  await page.getByTestId(testId).locator('input').click();
  await page.locator('.v-date-picker-month').waitFor();

  const days = page.locator(
    '.v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button:not([disabled])',
  );
  for (let month = 0; month < MAX_MONTHS_AHEAD && (await days.count()) === 0; month++) {
    await page.locator('.v-date-picker-controls__month button').last().click();
  }
  await (position === 'last' ? days.last() : days.first()).click();
}

/** Elige una fecha al azar entre dos años: primero el año, luego el mes y el día habilitados. */
export async function pickRandomDate(page: Page, testId: string, fromYear: number, toYear: number): Promise<void> {
  await page.getByTestId(testId).locator('input').click();
  await page.locator('.v-date-picker-month').waitFor();

  const year = fromYear + Math.floor(Math.random() * (toYear - fromYear + 1));
  await page.getByTestId('year-btn').click();
  await page.locator('.v-date-picker-years').getByRole('button', { name: String(year), exact: true }).click();

  await page.getByTestId('month-btn').click();
  await clickRandom(page.locator('.v-date-picker-months button:not([disabled])'));

  await clickRandom(
    page.locator('.v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button:not([disabled])'),
  );
}

async function clickRandom(options: Locator): Promise<void> {
  await options.first().waitFor();
  await options.nth(Math.floor(Math.random() * (await options.count()))).click();
}

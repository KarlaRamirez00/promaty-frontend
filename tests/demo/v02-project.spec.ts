import { expect, test } from '@playwright/test';
import { requireAccount } from '../helpers/auth';
import { DRY_RUN, openChapter, saveForm, SUFFIX } from '../helpers/chapter';
import { chooseFirst, field, fill } from '../helpers/forms';
import { hold } from '../helpers/presentation';
import { typeInto } from '../helpers/vuetify';

test.use({ video: 'off' });

const PROJECT = {
  name: `Edificio Alto Hualpén ${SUFFIX}`.trim(),
  code: process.env.DEMO_PROJECT_CODE ?? '01026',
};

test('Video 02: crear un proyecto', async ({ browser }) => {
  const { page, finish } = await openChapter(browser, requireAccount('DEMO_ADMIN'), '/projects', '02-proyecto-nuevo');
  await expect(page.getByRole('heading', { name: 'Lista de proyectos' })).toBeVisible();
  await hold(page);

  await page.getByTestId('list-new').click();
  await expect(page.getByRole('heading', { name: 'Nuevo proyecto' })).toBeVisible();
  await hold(page);

  await fill(page, 'Nombre', PROJECT.name);
  await fill(page, 'Centro de costo', PROJECT.code);
  await field(page, 'Fecha de inicio').locator('input').click();
  await page.locator('.v-date-picker-month__day:not(.v-date-picker-month__day--adjacent) button').first().click();
  await chooseFirst(page, 'Mandante');
  await chooseFirst(page, 'Tipo de proyecto');
  await chooseFirst(page, 'Especialidad');

  await saveForm(page, '/projects');
  if (!DRY_RUN) {
    await typeInto(page, 'list-search', PROJECT.name);
    await expect(page.locator('tbody tr').filter({ hasText: PROJECT.name })).toHaveCount(1);
    await hold(page, 3_000);
  }
  await finish();
});

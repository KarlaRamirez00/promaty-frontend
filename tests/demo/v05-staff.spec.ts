import { expect, test } from '@playwright/test';
import { requireAccount } from '../helpers/auth';
import { DRY_RUN, openChapter, saveForm } from '../helpers/chapter';
import { hold } from '../helpers/presentation';
import { exactText, pickRandomDate, selectOption, typeInto } from '../helpers/vuetify';

test.use({ video: 'off' });

const CV_PATH = String.raw`C:\Proyectos\Proyecto-de-Titulo\Documentacion\imagenes\CV_prueba.pdf`;

// RUT con dígito verificador válido y sin uso en la base de datos de la demo.
const STAFF = {
  rut: '187654327',
  firstName: 'Diego',
  paternalLastName: 'Pérez',
  maternalLastName: 'Fuentes',
  email: 'diego.perez@promaty.cl',
  phone: '981234567',
  address: 'Avenida Providencia 1234',
  emergencyName: 'Marcela Fuentes',
  emergencyPhone: '976543210',
  accountNumber: '123456789',
};

test('Video 05: crear un colaborador como encargada de obra', async ({ browser }) => {
  const { page, finish } = await openChapter(browser, requireAccount('DEMO_CAMILA'), '/staff', '05-colaborador-nuevo');
  try {
    await expect(page.getByRole('heading', { name: /Lista de colaboradores/ })).toBeVisible();
    await hold(page);

    await page.getByTestId('list-new').click();
    await expect(page.getByRole('heading', { name: 'Nuevo colaborador' })).toBeVisible();
    await hold(page);

    await typeInto(page, 'staff-rut', STAFF.rut);
    await hold(page, 1_000);
    await typeInto(page, 'staff-first-name', STAFF.firstName);
    await typeInto(page, 'staff-paternal-last-name', STAFF.paternalLastName);
    await typeInto(page, 'staff-maternal-last-name', STAFF.maternalLastName);
    await pickRandomDate(page, 'staff-birth-date', 1985, 1998);
    await typeInto(page, 'staff-email', STAFF.email);
    await typeInto(page, 'staff-phone', STAFF.phone);
    await selectOption(page, 'staff-registered-sex', exactText('Masculino'));
    await selectOption(page, 'staff-marital-status', exactText('Soltero/a'));
    await selectOption(page, 'staff-nationality', exactText('Chilena'));
    await selectOption(page, 'staff-education-level', exactText('Educación media'));

    await typeInto(page, 'staff-address', STAFF.address);
    await selectOption(page, 'staff-region', exactText('Región Metropolitana de Santiago'));
    await selectOption(page, 'staff-provincia', exactText('Santiago'));
    await selectOption(page, 'staff-comuna', exactText('Providencia'));

    await typeInto(page, 'staff-emergency-name', STAFF.emergencyName);
    await typeInto(page, 'staff-emergency-phone', STAFF.emergencyPhone);

    await selectOption(page, 'staff-shoe-size', exactText('42'));
    await selectOption(page, 'staff-clothing-size', exactText('M'));
    await selectOption(page, 'staff-afp', exactText('AFP Habitat'));
    await selectOption(page, 'staff-health-system', exactText('Fonasa'));

    await selectOption(page, 'staff-bank', exactText('Banco de Chile'));
    await selectOption(page, 'staff-account-type', exactText('Cuenta corriente'));
    await typeInto(page, 'staff-account-number', STAFF.accountNumber);

    await page.locator('input[type="file"]').setInputFiles(CV_PATH);
    await hold(page, 3_000);

    await saveForm(page, '/staff');
    if (!DRY_RUN) {
      await typeInto(page, 'list-search', `${STAFF.firstName} ${STAFF.paternalLastName}`);
      const row = page.locator('tbody tr').filter({ hasText: STAFF.paternalLastName });
      await expect(row).toHaveCount(1);
      await hold(page);
      await row.locator('.link-cell').first().click();
      await expect(page.getByText(STAFF.email).first()).toBeVisible();
      await hold(page, 5_000);
    }

  } finally {
    await finish();
  }
});

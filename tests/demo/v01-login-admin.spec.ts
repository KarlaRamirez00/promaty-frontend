import { expect, test } from '@playwright/test';
import { login, requireAccount } from '../helpers/auth';
import { videoName } from '../helpers/chapter';
import { hold, saveChapterVideo } from '../helpers/presentation';

test.afterEach(async ({ page }) => saveChapterVideo(page, videoName('01-login-admin')));

test('Video 01: inicio de sesión del superadmin', async ({ page }) => {
  await login(page, '/', requireAccount('DEMO_ADMIN'));
  await expect(page.getByRole('heading', { name: /Buen/ })).toBeVisible();
  await hold(page, 4_000);
});

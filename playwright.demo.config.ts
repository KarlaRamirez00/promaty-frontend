import { defineConfig } from '@playwright/test';
import 'dotenv/config';
import { VIDEO_SIZE } from './tests/helpers/presentation';

const SLOW_MO_MS = Number(process.env.DEMO_SLOW_MO ?? 400);

export default defineConfig({
  testDir: './tests/demo',
  timeout: 10 * 60_000,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL,
    headless: false,
    // Usa el Chrome instalado: con el Chromium de Playwright la subida del formulario puede fallar
    // con ERR_BLOB_OUT_OF_MEMORY.
    channel: 'chrome',
    // Sin viewport fijo, la página ocupa la ventana maximizada.
    viewport: null,
    locale: 'es-CL',
    video: { mode: 'on', size: VIDEO_SIZE },
    // Sin límite, un elemento que cambia mientras se hace clic deja la demo colgada sin avisar.
    actionTimeout: 30_000,
    screenshot: 'only-on-failure',
    // El traductor de Chrome ofrece traducir la página y tapa la vista mientras se presenta.
    launchOptions: { slowMo: SLOW_MO_MS, args: ['--start-maximized', '--disable-features=Translate,TranslateUI'] },
  },
});

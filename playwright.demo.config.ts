import { defineConfig } from '@playwright/test';
import 'dotenv/config';

const SLOW_MO_MS = Number(process.env.DEMO_SLOW_MO ?? 400);
// Tamaño de la página con Chrome maximizado en una pantalla de 1920×1080 al 150 %. El video debe
// coincidir con él o la grabación queda con franjas grises; en otra pantalla se ajusta aquí.
const VIDEO_SIZE = { width: 1280, height: 586 };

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
    screenshot: 'only-on-failure',
    launchOptions: { slowMo: SLOW_MO_MS, args: ['--start-maximized'] },
  },
});

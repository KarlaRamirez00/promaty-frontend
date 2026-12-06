import type { Browser, Page } from '@playwright/test';
import { login, type Account } from './auth';
import { applyPresentationZoom, collapseSidebar, hold, maximizeOnDisplay, VIDEO_SIZE } from './presentation';

const VIDEOS_DIR = 'videos-demo';
const RECORDING_DIR = 'test-results/recording';
const SAVED_NOTICE_MS = 4_000;

// DEMO_DRY_RUN recorre las pantallas y cancela los formularios: sirve para ensayar sin guardar datos.
export const DRY_RUN = process.env.DEMO_DRY_RUN === 'true';
// DEMO_SUFFIX distingue los registros de un ensayo, que no se pueden crear dos veces.
export const SUFFIX = process.env.DEMO_SUFFIX ?? '';

/** Un ensayo no pisa el video definitivo. */
export function videoName(name: string): string {
  return DRY_RUN || SUFFIX ? `${name}-ensayo` : name;
}

export interface Chapter {
  page: Page;
  /** Cierra la página y guarda la grabación en `videos-demo`. */
  finish: () => Promise<void>;
}

/**
 * Abre un video que parte con la sesión ya iniciada, directo en `path`. La sesión se inicia antes, en
 * otro contexto sin grabar, y se traspasa con "Recordarme" porque el token de sesión no se copia.
 */
export async function openChapter(browser: Browser, account: Account, path: string, name: string): Promise<Chapter> {
  const setup = await browser.newContext({ viewport: null, locale: 'es-CL' });
  await login(await setup.newPage(), '/', account, { remember: true });
  const storageState = await setup.storageState();
  await setup.close();

  const context = await browser.newContext({
    viewport: null,
    locale: 'es-CL',
    storageState,
    recordVideo: { dir: RECORDING_DIR, size: VIDEO_SIZE },
  });
  const page = await context.newPage();
  await maximizeOnDisplay(page);
  await applyPresentationZoom(page);
  await page.goto(path);
  await collapseSidebar(page);

  const video = page.video();
  return {
    page,
    finish: async () => {
      await page.close();
      await video?.saveAs(`${VIDEOS_DIR}/${videoName(name)}.webm`);
      await context.close();
    },
  };
}

/** Guarda el formulario (o lo cancela en un ensayo) y deja ver el aviso y la lista a la que vuelve. */
export async function saveForm(page: Page, listPath: string): Promise<void> {
  await hold(page);
  // El aviso de error de la app es genérico: se registra qué respondió el servidor para explicar un fallo.
  const exchanges: string[] = [];
  page.on('response', async (response) => {
    const request = response.request();
    if (request.method() === 'POST') exchanges.push(`${response.status()} ${request.url()} ${(await response.text()).slice(0, 300)}`);
  });
  page.on('requestfailed', (request) => exchanges.push(`falló ${request.method()} ${request.url()}: ${request.failure()?.errorText}`));

  await page.getByRole('button', { name: DRY_RUN ? 'Cancelar' : 'Guardar', exact: true }).click();
  await page
    .waitForURL((url) => url.pathname === listPath, { timeout: 20_000 })
    .catch((error: unknown) => {
      throw new Error(`No volvió a ${listPath}. ${exchanges.join(' | ') || 'Sin peticiones POST.'}`, { cause: error });
    });
  await hold(page, DRY_RUN ? undefined : SAVED_NOTICE_MS);
}

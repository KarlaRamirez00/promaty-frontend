import type { Page } from '@playwright/test';

/**
 * Pantalla donde se muestra la demo. `external` es el monitor secundario a 1920×1080 al 100 %, con el
 * navegador maximizado y el menú desplegado; `laptop` es la pantalla del notebook (1920×1080 al 150 %),
 * donde se usa zoom del 90 % y el menú contraído para que no quede apretado.
 * La grabación se hace con un grabador de pantalla: el video de Playwright solo captura la página, sin
 * pestañas ni barra de direcciones, y su tamaño debe coincidir con el de la página o queda con franjas.
 */
const DISPLAYS = {
  external: { video: { width: 1920, height: 944 }, zoom: '1', left: -1920, collapseMenu: false },
  laptop: { video: { width: 1280, height: 586 }, zoom: '0.9', left: 0, collapseMenu: true },
};
const DISPLAY = DISPLAYS[process.env.DEMO_DISPLAY === 'laptop' ? 'laptop' : 'external'];

export const VIDEO_SIZE = DISPLAY.video;

const READING_MS = 2_500;


/** Pausa para que quien presenta alcance a comentar lo que está en pantalla. */
export async function hold(page: Page, ms: number = READING_MS): Promise<void> {
  await page.waitForTimeout(ms);
}

const VIDEOS_DIR = 'videos-demo';

/**
 * Cierra la página y guarda su grabación como `videos-demo/<nombre>.webm`. A diferencia de
 * `test-results`, esa carpeta no se borra al ejecutar otro capítulo.
 */
export async function saveChapterVideo(page: Page, name: string): Promise<void> {
  const video = page.video();
  await page.close();
  await video?.saveAs(`${VIDEOS_DIR}/${name}.webm`);
}

/** Deja cada página que se abra con zoom del 90 %. Debe llamarse antes de navegar. */
export async function applyPresentationZoom(page: Page): Promise<void> {
  await page.addInitScript((zoom) => {
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.zoom = zoom;
    });
  }, DISPLAY.zoom);
}

/** Contrae el menú lateral si la pantalla lo pide; se repite tras cada recarga completa. */
export async function collapseSidebar(page: Page): Promise<void> {
  if (!DISPLAY.collapseMenu) return;
  const toggle = page.getByRole('button', { name: 'Colapsar menú lateral' });
  if (await toggle.isVisible()) await toggle.click();
}

/** Maximiza el navegador en la pantalla elegida. */
export async function maximizeOnDisplay(page: Page): Promise<void> {
  const session = await page.context().newCDPSession(page);
  const { windowId } = await session.send('Browser.getWindowForTarget');
  const place = (bounds: object) => session.send('Browser.setWindowBounds', { windowId, bounds });
  await place({ left: DISPLAY.left, top: 0, windowState: 'normal' });
  await place({ windowState: 'maximized' });
}

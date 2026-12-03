import type { Page } from '@playwright/test';

const CAPTION_ID = 'demo-caption';
const READING_MS = 2_500;

/** Pausa para que quien mira el video alcance a leer lo que está en pantalla. */
export async function hold(page: Page, ms: number = READING_MS): Promise<void> {
  await page.waitForTimeout(ms);
}

/** Muestra un subtítulo con el rol que está actuando, sin interceptar clics. */
export async function narrate(page: Page, role: string, text: string): Promise<void> {
  await page.evaluate(
    ({ id, role, text }) => {
      const caption = document.getElementById(id) ?? document.body.appendChild(document.createElement('div'));
      caption.id = id;
      caption.style.cssText =
        'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;max-width:90%;' +
        'display:flex;gap:12px;align-items:center;padding:10px 18px;border-radius:8px;pointer-events:none;' +
        'background:#111;color:#fff;border:1px solid #DC2626;font:500 15px sans-serif';
      const tag = document.createElement('strong');
      tag.textContent = role;
      tag.style.cssText = 'background:#DC2626;border-radius:4px;padding:2px 8px;white-space:nowrap';
      caption.replaceChildren(tag, document.createTextNode(text));
    },
    { id: CAPTION_ID, role, text },
  );
  await hold(page);
}

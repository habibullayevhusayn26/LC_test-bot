// Umumiy sozlamalar. Render avtomatik ravishda RENDER_EXTERNAL_URL beradi.
const strip = (s) => String(s || '').trim().replace(/\/$/, '');

export const PUBLIC_URL = strip(process.env.WEBAPP_URL || process.env.RENDER_EXTERNAL_URL);
export const WEBAPP_URL = PUBLIC_URL;

// Renderda (yoki WEBHOOK=true bo'lsa) webhook, lokal kompyuterda long polling
export const USE_WEBHOOK = process.env.WEBHOOK
  ? process.env.WEBHOOK === 'true'
  : !!process.env.RENDER_EXTERNAL_URL;

export const PORT = Number(process.env.PORT || 3000);

// Admin paneldan o'zgartiriladigan sozlamalar (MongoDB'da saqlanadi, xotirada keshlanadi)
import { loadSettings, saveSettings } from './db.js';

export const DEFAULTS = {
  centerName: 'Full Course',
  aiProvider: 'gemini', // gemini | anthropic | off
  geminiModel: 'gemini-flash-lite-latest',
  claudeModel: 'claude-opus-5-5',
  aiDailyLimit: 20,
  admins: [], // qo'shimcha adminlar (egasi .env dagi ADMIN_IDS)
};

let current = { ...DEFAULTS };

export async function initSettings() {
  current = { ...DEFAULTS, ...(await loadSettings()) };
}

export const settings = () => current;

const OWNERS = () => new Set(String(process.env.ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean));
export const isOwner = (id) => OWNERS().has(String(id));
export const isAdmin = (id) => isOwner(id) || current.admins.includes(String(id));

const clean = (s, max) => String(s ?? '').trim().slice(0, max);

export async function updateSettings(patch = {}) {
  const next = { ...current };
  if ('centerName' in patch) next.centerName = clean(patch.centerName, 60) || DEFAULTS.centerName;
  if ('aiProvider' in patch && ['gemini', 'anthropic', 'off'].includes(patch.aiProvider)) next.aiProvider = patch.aiProvider;
  if ('geminiModel' in patch) next.geminiModel = clean(patch.geminiModel, 80) || DEFAULTS.geminiModel;
  if ('claudeModel' in patch) next.claudeModel = clean(patch.claudeModel, 80) || DEFAULTS.claudeModel;
  if ('aiDailyLimit' in patch) {
    const n = Math.round(Number(patch.aiDailyLimit));
    if (Number.isFinite(n)) next.aiDailyLimit = Math.max(0, Math.min(1000, n));
  }
  if ('admins' in patch) {
    const list = Array.isArray(patch.admins) ? patch.admins : String(patch.admins).split(/[\s,]+/);
    next.admins = [...new Set(list.map((x) => String(x).trim()).filter((x) => /^\d{3,15}$/.test(x)))].slice(0, 50);
  }
  await saveSettings(next);
  current = next;
  return current;
}

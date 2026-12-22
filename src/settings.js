// Bot ichidagi admin paneldan o'zgartiriladigan sozlamalar (MongoDB'da saqlanadi, xotirada keshlanadi)
import crypto from 'node:crypto';
import { loadSettings, saveSettings } from './db.js';

export const DEFAULTS = {
  centerName: 'Full Course',
  aiProvider: 'gemini', // gemini | anthropic | off
  geminiModel: 'gemini-2.5-flash-lite',
  claudeModel: 'claude-opus-5-5',
  aiDailyLimit: 20,
  admins: [], // qo'shimcha adminlar (asosiy ega — .env dagi ADMIN_IDS)
  geminiKeys: [], // [{ key, addedAt, addedBy }]
};

let current = { ...DEFAULTS };

export async function initSettings() {
  current = { ...DEFAULTS, ...(await loadSettings()) };
  if (['gemini-flash-lite-latest', 'gemini-flash-latest'].includes(current.geminiModel)) {
    current = { ...current, geminiModel: DEFAULTS.geminiModel };
    await saveSettings(current);
  }
}

export const settings = () => current;

const OWNERS = () => new Set(String(process.env.ADMIN_IDS || '').split(',').map((s) => s.trim()).filter(Boolean));
export const isOwner = (id) => OWNERS().has(String(id));
export const isAdmin = (id) => isOwner(id) || current.admins.includes(String(id));
export const ownerIds = () => [...OWNERS()];

const clean = (s, max) => String(s ?? '').trim().slice(0, max);

async function persist(next) {
  await saveSettings(next);
  current = next;
  return current;
}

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
  return persist(next);
}

// ---- Gemini kalitlari ----
export const keyId = (key) => crypto.createHash('sha256').update(key).digest('hex').slice(0, 10);
export const maskKey = (key) => (key.length > 12 ? `${key.slice(0, 6)}…${key.slice(-4)}` : '••••');

export async function addGeminiKeys(keys, addedBy) {
  const existing = new Set(current.geminiKeys.map((k) => k.key));
  const fresh = [...new Set(keys)].filter((k) => !existing.has(k)).map((key) => ({ key, addedAt: Date.now(), addedBy: String(addedBy) }));
  if (!fresh.length) return 0;
  await persist({ ...current, geminiKeys: [...current.geminiKeys, ...fresh].slice(0, 100) });
  return fresh.length;
}

export async function removeGeminiKey(id) {
  const next = current.geminiKeys.filter((k) => keyId(k.key) !== id);
  if (next.length === current.geminiKeys.length) return false;
  await persist({ ...current, geminiKeys: next });
  return true;
}

export async function addAdmin(id) {
  const s = String(id).trim();
  if (!/^\d{3,15}$/.test(s) || current.admins.includes(s)) return false;
  await persist({ ...current, admins: [...current.admins, s] });
  return true;
}

export async function removeAdmin(id) {
  await persist({ ...current, admins: current.admins.filter((a) => a !== String(id)) });
}

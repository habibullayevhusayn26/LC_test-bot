// AI Examiner: baholash, savol yaratish va erkin suhbat.
// Provayder: Google Gemini (bir nechta kalit, navbat bilan) yoki Anthropic Claude.
// Kalit bo'lmasa, hamma kalitlar limiti tugasa yoki xato bo'lsa — oddiy (heuristik) baholashga o'tadi.
import { GoogleGenAI } from '@google/genai';
import Anthropic from '@anthropic-ai/sdk';
import { bandToCefr } from './content.js';
import { pick } from './questions.js';
import { settings, maskKey, keyId } from './settings.js';

// Render'ga ko'chirishda tushib qoladigan bo'sh joy / qo'shtirnoqlarni tozalash
const cleanKey = (v) => String(v || '').trim().replace(/^[A-Z_]+\s*=\s*/, '').replace(/^["']|["']$/g, '').trim();
const ENV_GEMINI_KEY = cleanKey(process.env.GEMINI_API_KEY);
const CLAUDE_KEY = cleanKey(process.env.ANTHROPIC_API_KEY);
const claudeClient = CLAUDE_KEY ? new Anthropic({ apiKey: CLAUDE_KEY }) : null;

// Diagnostika (bot admin panelida ko'rsatiladi)
export const aiStatus = { lastError: null, lastErrorAt: null, lastOkAt: null };

/* ================= Gemini kalitlar navbati ================= */
// Har bir kalit holati: { until, reason: 'limit'|'invalid', error, okAt, uses }
const keyState = new Map();
const clients = new Map();
let makeClient = (key) => new GoogleGenAI({ apiKey: key });
export const _setGeminiFactory = (fn) => { makeClient = fn; clients.clear(); }; // faqat testlar uchun
const clientFor = (key) => {
  if (!clients.has(key)) clients.set(key, makeClient(key));
  return clients.get(key);
};
let cursor = 0; // hozir ishlatilayotgan kalit (limit tugaguncha shu kalit)

// .env dagi kalit (bo'lsa) + bot orqali qo'shilgan kalitlar
export function geminiKeys() {
  return [...new Set([...(ENV_GEMINI_KEY ? [ENV_GEMINI_KEY] : []), ...settings().geminiKeys.map((k) => k.key)])];
}
const isUsable = (key) => !(keyState.get(key)?.until > Date.now());
const usableKeys = () => geminiKeys().filter(isUsable);

// Gemini kunlik limitlari Tinch okean vaqti bilan yarim tunda yangilanadi
function msToPacificMidnight() {
  const now = new Date();
  const la = new Date(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
  const next = new Date(la);
  next.setHours(24, 0, 0, 0);
  return Math.max(60_000, next - la);
}

function classify(e) {
  const msg = String(e?.message || '');
  const st = e?.status;
  if (st === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg)) return 'limit';
  if (st === 401 || st === 403 || /API_KEY_INVALID|API key not valid|PERMISSION_DENIED|API_KEY_.*EXPIRED/i.test(msg)) return 'invalid';
  return 'other';
}

function markBad(key, kind, e) {
  const msg = String(e?.message || e).slice(0, 300);
  const daily = /PerDay|per.?day|daily/i.test(msg);
  const until = kind === 'invalid' ? Date.now() + 6 * 3600_000 : Date.now() + (daily ? msToPacificMidnight() : 60_000);
  keyState.set(key, { ...keyState.get(key), until, reason: kind, daily, error: msg });
  console.warn(`🔑 Gemini kalit ${maskKey(key)}: ${kind === 'invalid' ? 'yaroqsiz' : daily ? 'kunlik limit tugadi' : 'daqiqalik limit'} — keyingi kalitga o'tildi`);
}

function markOk(key) {
  const st = keyState.get(key) || {};
  keyState.set(key, { ...st, until: 0, reason: null, error: null, okAt: Date.now(), uses: (st.uses || 0) + 1 });
}

// So'rovni kalitlar bo'ylab bajarish: limit/yaroqsiz bo'lsa keyingisiga o'tadi
async function withGemini(fn) {
  const keys = geminiKeys();
  let lastErr = null;
  for (let i = 0; i < keys.length; i++) {
    const idx = (cursor + i) % keys.length;
    const key = keys[idx];
    if (!isUsable(key)) continue;
    try {
      const out = await fn(clientFor(key));
      cursor = idx;
      markOk(key);
      return out;
    } catch (e) {
      const kind = classify(e);
      if (kind === 'other') throw e; // model nomi xato va h.k. — kalitga bog'liq emas
      markBad(key, kind, e);
      lastErr = e;
    }
  }
  const err = new Error(`Barcha Gemini kalitlari band (limit tugagan yoki yaroqsiz)${lastErr ? ': ' + String(lastErr.message).slice(0, 200) : ''}`);
  err.status = 429;
  throw err;
}

// Bot admin paneli uchun hisobot
export function geminiKeyReport() {
  const fromBot = new Map(settings().geminiKeys.map((k) => [k.key, k]));
  return geminiKeys().map((key, i) => {
    const st = keyState.get(key) || {};
    const active = st.until > Date.now();
    return {
      n: i + 1,
      id: keyId(key),
      masked: maskKey(key),
      source: fromBot.has(key) ? 'bot' : 'env',
      status: active ? st.reason : st.okAt ? 'ok' : 'unknown',
      until: active ? st.until : null,
      daily: !!st.daily,
      error: active ? st.error : null,
      uses: st.uses || 0,
      current: i === cursor % Math.max(1, geminiKeys().length),
    };
  });
}

// Bitta kalitni sinash (qo'shishdan oldin ham ishlatiladi)
export async function testGeminiKey(key) {
  try {
    const res = await generateGemini(clientFor(key), { model: settings().geminiModel, contents: 'Reply with: OK', config: { maxOutputTokens: 20 } });
    markOk(key);
    return { ok: true, reply: (res.text || '').trim().slice(0, 20) };
  } catch (e) {
    const kind = classify(e);
    if (kind !== 'other') markBad(key, kind, e);
    return { ok: false, kind, error: String(e?.message || e).slice(0, 300) };
  }
}

export async function testAllGeminiKeys() {
  const keys = geminiKeys();
  const out = [];
  for (const key of keys) out.push({ masked: maskKey(key), ...(await testGeminiKey(key)) });
  return out;
}

/* ================= Umumiy ================= */
function provider() {
  const s = settings();
  if (s.aiProvider === 'gemini' && geminiKeys().length) return { kind: 'gemini', model: s.geminiModel };
  if (s.aiProvider === 'anthropic' && claudeClient) return { kind: 'anthropic', model: s.claudeModel };
  return { kind: null, model: null };
}
export const aiEnabled = () => !!provider().kind;
export const hasClaudeKey = () => !!claudeClient;

const GEMINI_MODEL_FALLBACKS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-latest'];

const isModelNotFound = (e) => (
  e?.status === 404 ||
  e?.code === 404 ||
  /NOT_FOUND|is not found|not supported for generateContent/i.test(String(e?.message || e))
);

const isUnavailable = (e) => (
  e?.status === 503 ||
  e?.code === 503 ||
  /UNAVAILABLE|high demand|overloaded|currently experiencing/i.test(String(e?.message || e))
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateGemini(client, request) {
  const candidates = [request.model, ...GEMINI_MODEL_FALLBACKS].filter((model, i, all) => model && all.indexOf(model) === i);
  let lastError;
  for (const model of candidates) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await client.models.generateContent({ ...request, model });
      } catch (e) {
        lastError = e;
        if (isUnavailable(e)) {
          if (attempt === 0) await sleep(800);
          continue;
        }
        if (isModelNotFound(e)) break;
        throw e;
      }
    }
  }
  throw lastError;
}

let claudePausedUntil = 0;
const available = () => {
  const p = provider().kind;
  if (p === 'gemini') return usableKeys().length > 0;
  if (p === 'anthropic') return Date.now() > claudePausedUntil;
  return false;
};

// Sababni aniqlash: off (kalit/provayder yo'q) | limit | null
export function aiReason() {
  if (!aiEnabled()) return 'off';
  if (!available()) return 'limit';
  return null;
}

export function logAiStatus() {
  const s = settings();
  if (s.aiProvider === 'off') console.log("🤖 AI: admin panelda o'chirilgan");
  else if (!aiEnabled()) console.warn(`⚠️  AI: provayder "${s.aiProvider}", lekin kalit yo'q — botda /admin orqali kalit qo'shing`);
  else console.log(`🤖 AI: ${s.aiProvider} (${provider().model})${s.aiProvider === 'gemini' ? `, ${geminiKeys().length} ta kalit` : ''}`);
}

function handleError(where, e) {
  aiStatus.lastError = `${where}: ${e?.status ? `[${e.status}] ` : ''}${String(e?.message || e).slice(0, 500)}`;
  aiStatus.lastErrorAt = Date.now();
  if (e?.status === 429) {
    if (provider().kind === 'anthropic') claudePausedUntil = Date.now() + 60_000;
    console.warn(`⏳ ${where}: AI limiti tugadi — oddiy rejim.`);
    return 'limit';
  }
  console.error(`${where} xato:`, e?.message || e);
  return 'error';
}

// Gemini JSON-schema qo'llab-quvvatlamaydigan kalitlarni olib tashlash
function stripSchema(s) {
  if (Array.isArray(s)) return s.map(stripSchema);
  if (!s || typeof s !== 'object') return s;
  const out = {};
  for (const [k, v] of Object.entries(s)) if (k !== 'additionalProperties') out[k] = stripSchema(v);
  return out;
}

async function askJson({ system, user, schema, effort = 'medium', maxTokens = 8000 }) {
  const { kind, model } = provider();
  if (kind === 'gemini') {
    const out = await withGemini(async (g) => {
      const res = await generateGemini(g, {
        model,
        contents: user,
        config: {
          systemInstruction: system,
          responseMimeType: 'application/json',
          responseJsonSchema: stripSchema(schema),
          temperature: 0.4,
          maxOutputTokens: maxTokens,
        },
      });
      return res.text || '';
    });
    aiStatus.lastOkAt = Date.now();
    return JSON.parse(out);
  }
  const res = await claudeClient.beta.messages.create({
    model,
    max_tokens: maxTokens,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort, format: { type: 'json_schema', schema } },
    system,
    messages: [{ role: 'user', content: user }],
  });
  if (res.stop_reason === 'refusal') throw new Error('refusal');
  aiStatus.lastOkAt = Date.now();
  return JSON.parse(res.content.filter((b) => b.type === 'text').map((b) => b.text).join(''));
}

// Bot admin panelidagi "AI ni tekshirish" uchun
export async function testAi() {
  const s = settings();
  if (s.aiProvider === 'off') return { ok: false, error: "AI admin panelda o'chirilgan." };
  if (!aiEnabled()) {
    return { ok: false, error: s.aiProvider === 'gemini' ? "Gemini kaliti yo'q. /admin → 🔑 Gemini kalitlari → ➕ qo'shing." : "ANTHROPIC_API_KEY serverda yo'q." };
  }
  try {
    await askJson({
      system: 'Reply with JSON only.',
      user: 'Return {"question": "ok", "cue": []}',
      schema: { type: 'object', required: ['question', 'cue'], properties: { question: { type: 'string' }, cue: { type: 'array', items: { type: 'string' } } } },
      effort: 'low',
      maxTokens: 500,
    });
    claudePausedUntil = 0;
    return { ok: true, model: provider().model };
  } catch (e) {
    handleError('Test', e);
    return { ok: false, model: provider().model, error: aiStatus.lastError };
  }
}

async function askChat({ system, messages }) {
  const { kind, model } = provider();
  if (kind === 'gemini') {
    const text = await withGemini(async (g) => {
      const res = await generateGemini(g, {
        model,
        contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        config: { systemInstruction: system, temperature: 0.8, maxOutputTokens: 2000 },
      });
      return res.text || '';
    });
    return text.trim();
  }
  const res = await claudeClient.beta.messages.create({
    model,
    max_tokens: 2000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    system,
    messages,
  });
  if (res.stop_reason === 'refusal') return '';
  return res.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
}

// ---------- Baholash ----------
const FEEDBACK_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['band', 'scores', 'summary', 'strengths', 'improvements', 'corrections', 'better_answer', 'useful_phrases'],
  properties: {
    band: { type: 'number', description: 'Overall IELTS band 0-9 in 0.5 steps' },
    scores: {
      type: 'object',
      additionalProperties: false,
      required: ['fluency', 'lexical', 'grammar', 'task'],
      properties: {
        fluency: { type: 'number' },
        lexical: { type: 'number' },
        grammar: { type: 'number' },
        task: { type: 'number' },
      },
    },
    summary: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
    corrections: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['wrong', 'right', 'why'],
        properties: { wrong: { type: 'string' }, right: { type: 'string' }, why: { type: 'string' } },
      },
    },
    better_answer: { type: 'string' },
    useful_phrases: { type: 'array', items: { type: 'string' } },
  },
};

const EXAMINER_SYSTEM = `You are an experienced, certified IELTS and CEFR speaking examiner working for a language learning centre in Uzbekistan.
You assess a student's spoken answer (transcribed from speech, so ignore punctuation and capitalisation; do not penalise transcription artefacts).
Score honestly using official IELTS band descriptors (Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy) plus Task response (how fully and relevantly the question was answered). Bands are 0-9 in 0.5 steps.
Very short or off-topic answers must receive low bands. Do not inflate scores.
Write "summary", "strengths", "improvements" and every "why" in Uzbek (Latin script), friendly and concrete, 1-2 sentences each, max 3 items per list.
"corrections": up to 5 real mistakes from the answer with the corrected English version.
"better_answer": a natural model answer in English, one level above the student's level, reusing the student's own ideas, of suitable length for the exam part.
"useful_phrases": 3-5 English phrases or collocations that would improve this answer.
Respond with JSON only.`;

export async function evaluate({ question, answer, part, exam, durationSec }) {
  if (!available()) return heuristicFeedback(answer, aiEnabled() ? 'limit' : 'off');
  try {
    const fb = await askJson({
      system: EXAMINER_SYSTEM,
      user: `Exam: ${exam || 'IELTS'} — Part ${part || '1'}\nQuestion: ${question}\nSpeaking time: ${durationSec || 'unknown'} seconds\n\nStudent's answer:\n"""${answer}"""`,
      schema: FEEDBACK_SCHEMA,
    });
    return finalize(fb);
  } catch (e) {
    return heuristicFeedback(answer, handleError('AI baholash', e));
  }
}

export async function evaluateExam({ exam, items }) {
  const all = items.map((i) => i.answer).join(' ');
  if (!available()) return heuristicFeedback(all, aiEnabled() ? 'limit' : 'off');
  const joined = items.map((it, i) => `#${i + 1} [Part ${it.part}] Q: ${it.question}\nA: """${it.answer || '(no answer)'}"""`).join('\n\n');
  try {
    const fb = await askJson({
      system: EXAMINER_SYSTEM + '\nThis is a full mock exam: give ONE overall assessment across all parts. "better_answer" should be a model answer for the weakest response only, prefixed with its question.',
      user: `Full ${exam} speaking mock exam. Answers:\n\n${joined}`,
      schema: FEEDBACK_SCHEMA,
      effort: 'high',
      maxTokens: 12000,
    });
    return finalize(fb);
  } catch (e) {
    return heuristicFeedback(all, handleError('AI imtihon baholash', e));
  }
}

const roundBand = (n) => Math.max(0, Math.min(9, Math.round((Number(n) || 0) * 2) / 2));
const strArr = (a, n) => (Array.isArray(a) ? a.filter((x) => typeof x === 'string' && x.trim()).slice(0, n) : []);

// Model javobini tekshirib, kutilgan shaklga keltirish
function finalize(fb) {
  if (!fb || typeof fb !== 'object' || fb.band == null) throw new Error('AI javobi noto\'g\'ri formatda');
  const band = roundBand(fb.band);
  const sc = fb.scores || {};
  return {
    band,
    cefr: bandToCefr(band),
    scores: { fluency: roundBand(sc.fluency ?? band), lexical: roundBand(sc.lexical ?? band), grammar: roundBand(sc.grammar ?? band), task: roundBand(sc.task ?? band) },
    summary: String(fb.summary || ''),
    strengths: strArr(fb.strengths, 3),
    improvements: strArr(fb.improvements, 3),
    corrections: (Array.isArray(fb.corrections) ? fb.corrections : [])
      .filter((c) => c && c.wrong && c.right)
      .slice(0, 5)
      .map((c) => ({ wrong: String(c.wrong), right: String(c.right), why: String(c.why || '') })),
    better_answer: String(fb.better_answer || ''),
    useful_phrases: strArr(fb.useful_phrases, 5),
    source: 'ai',
  };
}

// ---------- AI savol bersin ----------
const QUESTION_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['question', 'cue'],
  properties: { question: { type: 'string' }, cue: { type: 'array', items: { type: 'string' } } },
};

export async function generateQuestion({ exam = 'IELTS', part = '1', level = 'B1', avoid = [] }) {
  const fallback = (reason) => {
    const q = pick({ exam, part })[0] || pick({})[0];
    return { question: q.text, cue: q.cue || [], source: 'bank', reason: reason || aiReason() || 'error' };
  };
  if (!available()) return fallback();
  try {
    const out = await askJson({
      system: 'You write realistic, fresh speaking exam questions for IELTS and the Uzbek national CEFR speaking exam. Topics should be everyday and culturally appropriate for students in Uzbekistan. Respond with JSON only.',
      user: `Write ONE new ${exam} speaking question for Part ${part}, difficulty ${level}.
For IELTS Part 2 or CEFR Part 2 give 3-4 cue-card bullet points in "cue". For CEFR Part 3 give a debate statement as "question" and 3 "FOR: ..." and 3 "AGAINST: ..." points in "cue". Otherwise "cue" is an empty array.
Do not repeat any of these: ${avoid.slice(0, 500).join(' | ') || 'none'}`,
      schema: QUESTION_SCHEMA,
      effort: 'low',
      maxTokens: 2000,
    });
    if (!out?.question) return fallback('error');
    return { question: String(out.question), cue: strArr(out.cue, 6), source: 'ai' };
  } catch (e) {
    const kind = handleError('AI savol', e);
    return fallback(kind);
  }
}

// ---------- Erkin AI suhbat ----------
export async function chat({ history, level = 'B1' }) {
  const msgs = history
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.text.slice(0, 2000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length) return { text: 'Hi! What would you like to talk about today?' };
  if (!aiEnabled()) return { text: "AI hozircha ulanmagan. Admin botda /admin orqali Gemini kalitini qo'shishi kerak." };
  if (!available()) return { text: "⏳ AI limiti vaqtincha tugadi. Birozdan keyin yana yozing." };
  try {
    const text = await askChat({
      system: `You are a friendly English speaking partner for a ${level}-level student from Uzbekistan who is preparing for IELTS/CEFR speaking.
Keep every reply short (2-4 sentences) and conversational, and always end with a follow-up question so the student keeps talking.
Use vocabulary appropriate for ${level}, slightly above it.
If the student's last message has a clear grammar or vocabulary mistake, add ONE final line starting with "💡 " that gives the correction and a very short explanation in Uzbek (Latin script). Skip the line if there are no notable mistakes.
If the student writes in Uzbek or Russian, reply in simple English and encourage them to try in English.`,
      messages: msgs,
    });
    return { text: text || "Let's talk about something else. What are your plans for this week?" };
  } catch (e) {
    const kind = handleError('AI suhbat', e);
    return { text: kind === 'limit' ? '⏳ AI limiti vaqtincha tugadi. Birozdan keyin yana yozing.' : "Uzr, hozir javob bera olmadim. Birozdan keyin qayta urinib ko'ring." };
  }
}

const DICTIONARY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['word', 'phonetic', 'partOfSpeech', 'translations', 'definition', 'synonyms', 'examples'],
  properties: {
    word: { type: 'string' },
    phonetic: { type: 'string' },
    partOfSpeech: { type: 'string' },
    translations: { type: 'array', items: { type: 'string' } },
    definition: { type: 'string' },
    synonyms: { type: 'array', items: { type: 'string' } },
    examples: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['english', 'uzbek'], properties: { english: { type: 'string' }, uzbek: { type: 'string' } } } },
  },
};

export async function dictionary(word) {
  const query = String(word || '').trim().slice(0, 80);
  if (!query) throw new Error("So'z yoki ibora kiriting.");
  if (!/^[a-zA-Z][a-zA-Z'’\- ]*$/.test(query)) throw new Error('Faqat inglizcha so‘z yoki ibora kiriting.');
  if (!aiEnabled()) throw new Error('AI lug‘at uchun ulanmagan.');
  if (!available()) throw new Error('AI limiti vaqtincha tugadi.');

  return askJson({
    system: `You are an English-Uzbek dictionary.
Return accurate dictionary data for the requested English word or phrase.
Translations and definitions must be in Uzbek Latin script.
Synonyms must be English and useful alternatives.
Examples must include natural English and Uzbek translations.
Use empty arrays where there is no reliable data.
Do not add any text outside JSON.`,
    user: `Dictionary entry for: ${query}`,
    schema: DICTIONARY_SCHEMA,
    effort: 'low',
    maxTokens: 1500,
  });
}

// ---------- AI'siz oddiy baholash ----------
const LINKERS = ['because', 'however', 'although', 'moreover', 'for example', 'for instance', 'on the other hand', 'in addition', 'as a result', 'therefore', 'whereas', 'personally', 'in my opinion', 'that said', 'overall', 'firstly', 'secondly', 'apart from'];

const REASONS = {
  off: "Bu taxminiy baho — aniq AI baholash uchun admin AI kalitini ulashi kerak.",
  limit: "AI'ning bepul limiti vaqtincha tugagan, shuning uchun bu taxminiy baho. Keyinroq qayta urinib ko'ring.",
  error: "AI hozir javob bermadi, shuning uchun bu taxminiy baho.",
};

export function heuristicFeedback(answer = '', reason = 'off') {
  const text = String(answer).toLowerCase();
  const words = text.match(/[a-z']+/g) || [];
  const n = words.length;
  const unique = new Set(words).size;
  const variety = n ? unique / n : 0;
  const linkers = LINKERS.filter((l) => text.includes(l));
  const longWords = words.filter((w) => w.length >= 8).length;

  let band = 3;
  if (n >= 15) band += 1;
  if (n >= 35) band += 1;
  if (n >= 60) band += 0.5;
  if (linkers.length >= 2) band += 0.5;
  if (linkers.length >= 4) band += 0.5;
  if (variety > 0.6 && n > 25) band += 0.5;
  if (longWords >= 5) band += 0.5;
  band = Math.min(7, roundBand(band));
  if (n < 5) band = n ? 2 : 0;

  const improvements = [];
  if (n < 35) improvements.push("Javobni kengaytiring: sabab (because...) va misol (for example...) qo'shing.");
  if (linkers.length < 2) improvements.push("Bog'lovchilarni ko'proq ishlating: however, moreover, on the other hand.");
  if (variety < 0.55 && n > 20) improvements.push("Bir xil so'zlarni takrorlamang — sinonimlardan foydalaning.");
  if (!improvements.length) improvements.push("Murakkabroq grammatika (conditionals, passive) va idiomalar qo'shib ko'ring.");

  return {
    band,
    cefr: bandToCefr(band),
    scores: { fluency: band, lexical: roundBand(band - (variety < 0.5 ? 0.5 : 0)), grammar: band, task: n >= 20 ? band : roundBand(band - 1) },
    summary: `Siz ${n} ta so'z ishlatdingiz, ${linkers.length} ta bog'lovchi bilan. ${REASONS[reason] || REASONS.off}`,
    strengths: [
      n >= 30 ? 'Javob yetarlicha uzun.' : 'Savolga javob berishga harakat qildingiz.',
      ...(linkers.length ? [`Bog'lovchilar ishlatilgan: ${linkers.slice(0, 3).join(', ')}.`] : []),
    ],
    improvements,
    corrections: [],
    better_answer: '',
    useful_phrases: ['To be honest, ...', 'The main reason is that ...', 'For instance, ...', 'On top of that, ...'],
    source: 'basic',
  };
}

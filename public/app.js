/* Speaking Mini App — vanilla JS, framework'siz */
(() => {
'use strict';

const tg = window.Telegram?.WebApp;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (sec) => { sec = Math.max(0, Math.ceil(sec)); return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; };
const haptic = (t = 'light') => { try { tg?.HapticFeedback?.impactOccurred(t); } catch {} };
const notifyH = (t = 'success') => { try { tg?.HapticFeedback?.notificationOccurred(t); } catch {} };

/* ---------------- Icons (lucide) ---------------- */
const P = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
  timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  library: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  cap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>',
  volume: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  next: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  door: '<path d="M9 21V3h10v18"/><path d="M3 21h18"/><path d="M13 12h.01"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
$$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

/* ---------------- State ---------------- */
const S = {
  me: null, content: null, center: 'Speaking', aiEnabled: false, botUsername: null, daily: [],
  tab: 'speaking', stacks: { home: [], speaking: [], words: [], dictionary: [], rating: [], profile: [] },
  cleanups: [],
};

const recentRoomsKey = 'recentSpeakingRooms';
const recentRooms = () => {
  try {
    const value = JSON.parse(localStorage.getItem(recentRoomsKey) || '[]');
    return Array.isArray(value) ? value.filter((x) => typeof x === 'string').slice(0, 12) : [];
  } catch { return []; }
};
const rememberRoom = (code) => {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return;
  const next = [clean, ...recentRooms().filter((x) => x !== clean)].slice(0, 12);
  localStorage.setItem(recentRoomsKey, JSON.stringify(next));
};

/* ---------------- API ---------------- */
function devUser() {
  let id = localStorage.getItem('devUser');
  if (!id) { id = String(1000 + Math.floor(Math.random() * 9000)); localStorage.setItem('devUser', id); }
  return id;
}
async function api(path, { method = 'GET', body, raw, headers = {} } = {}) {
  const h = { ...headers };
  if (tg?.initData) h['X-Telegram-Init-Data'] = tg.initData; else h['X-Dev-User'] = devUser();
  if (body !== undefined && !raw) h['Content-Type'] = 'application/json';
  let lastError;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch('/api' + path, { method, headers: h, body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined });
      let data = null;
      try { data = await res.json(); } catch {}
      if (!res.ok) {
        if ([502, 503, 504].includes(res.status) && attempt < 3) { await new Promise((r) => setTimeout(r, (attempt + 1) * 1200)); continue; }
        throw new Error(data?.error || `Xato (${res.status})`);
      }
      return data;
    } catch (e) {
      lastError = e;
      if (attempt < 3 && (/fetch|network|Failed/i.test(String(e?.message)) || /502|503|504/.test(String(e?.message)))) {
        await new Promise((r) => setTimeout(r, (attempt + 1) * 1200));
        continue;
      }
      throw e;
    }
  }
  throw lastError;
}

/* ---------------- UI helpers ---------------- */
let toastT;
function toast(msg, ms = 2600) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
}
function loading(on, text = 'Yuklanmoqda…') { $('#loader').classList.toggle('show', !!on); $('#loader p').textContent = text; }
async function withLoad(fn, text) { loading(true, text); try { return await fn(); } catch (e) { toast(e.message || 'Xato'); notifyH('error'); } finally { loading(false); } }
const safeInitial = (name) => (String(name || '?').trim()[0] || '?').toUpperCase();
const avatar = (name, photo) => {
  const initial = safeInitial(name);
  const url = typeof photo === 'string' && /^https?:\/\//i.test(photo) ? photo : '';
  return `<div class="avatar" data-initial="${esc(initial)}">${url ? `<img src="${esc(url)}" alt="" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.textContent=this.parentElement.dataset.initial">` : esc(initial)}</div>`;
};
const header = (title, sub, back = true) => `<div class="head">${back ? `<button class="back" data-back>${icon('back')}</button>` : ''}<div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div>`;
const rowItem = (ic, title, sub, attrs = '') => `<button class="row" ${attrs}><span class="ic">${icon(ic)}</span><span class="tx"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span><span class="chev">${icon('chev')}</span></button>`;
const subtitle = () => `${S.content.questions.length} ta real savol · IELTS & CEFR`;
const qById = (id) => S.content.questions.find((q) => q.id === id);
const PARTS = [
  { exam: 'IELTS', part: '1', label: 'IELTS P1' }, { exam: 'IELTS', part: '2', label: 'IELTS P2' }, { exam: 'IELTS', part: '3', label: 'IELTS P3' },
  { exam: 'CEFR', part: '1.1', label: 'CEFR 1.1' }, { exam: 'CEFR', part: '1.2', label: 'CEFR 1.2' }, { exam: 'CEFR', part: '2', label: 'CEFR P2' }, { exam: 'CEFR', part: '3', label: 'CEFR P3' },
];
const partLabel = (exam, part) => (exam === 'IELTS' ? `IELTS · PART ${part}` : `CEFR · ${part.includes('.') ? part : 'PART ' + part}`);
const seenQuestionsKey = (exam, part) => `seenQuestions:${S.me?.id || tg?.initDataUnsafe?.user?.id || 'dev'}:${exam}:${part}`;
const seenQuestions = (exam, part) => {
  try { return new Set(JSON.parse(localStorage.getItem(seenQuestionsKey(exam, part)) || '[]')); } catch { return new Set(); }
};
const markQuestionSeen = (exam, part, id) => {
  const seen = seenQuestions(exam, part);
  seen.add(id);
  localStorage.setItem(seenQuestionsKey(exam, part), JSON.stringify([...seen]));
};
function randomQ(exam, part, notId) {
  const seen = seenQuestions(exam, part);
  const pool = S.content.questions.filter((q) => q.exam === exam && q.part === part && q.id !== notId && !seen.has(q.id));
  if (!pool.length) return null;
  const q = pool[Math.floor(Math.random() * pool.length)];
  markQuestionSeen(exam, part, q.id);
  return q;
}
async function openPersonalDaily() {
  await withLoad(async () => {
    const r = await api('/questions/daily', { method: 'POST', body: {} });
    if (!r?.questions?.length) throw new Error('Kunlik savollar topilmadi');
    S.tab = 'speaking';
    S.stacks.speaking = [{ view: 'speaking', params: {} }, { view: 'practice', params: { queue: r.questions, title: 'Kunlik savollar' } }];
    render();
  }, 'Yangi kunlik savollar tayyorlanmoqda…');
}
const cueHtml = (cue) => (cue?.length ? `<ul class="cue">${cue.map((c) => {
  const cls = c.startsWith('FOR:') ? 'for' : c.startsWith('AGAINST:') ? 'against' : '';
  return `<li class="${cls}">${esc(c)}</li>`;
}).join('')}</ul>` : '');

/* ---------------- Speech: TTS ---------------- */
let voices = [];
function loadVoices() { voices = window.speechSynthesis?.getVoices?.() || []; }
loadVoices(); window.speechSynthesis?.addEventListener?.('voiceschanged', loadVoices);

const isMobileClient = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || ['android', 'ios'].includes(String(tg?.platform || '').toLowerCase());
const mobileTts = new Audio();
mobileTts.preload = 'auto';

function playServerTts(text, rate = 0.95) {
  mobileTts.pause();
  mobileTts.currentTime = 0;
  mobileTts.src = `/tts?text=${encodeURIComponent(String(text || '').slice(0, 500))}&rate=${encodeURIComponent(rate)}`;
  const playPromise = mobileTts.play();
  if (playPromise) playPromise.catch(() => toast("Ovozni eshitish uchun ekranga qayta bosing"));
}

function speak(text, rate = 0.95) {
  if (isMobileClient) {
    if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || '').slice(0, 500));
      u.lang = 'en-GB';
      u.rate = rate;
      const v = voices.find((x) => /en[-_]GB/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
      if (v) u.voice = v;
      let started = false;
      u.onstart = () => { started = true; };
      u.onerror = () => playServerTts(text, rate);
      window.speechSynthesis.speak(u);
      setTimeout(() => {
        if (!started && window.speechSynthesis?.speaking) return;
        if (!started) playServerTts(text, rate);
      }, 1800);
      return;
    }
    playServerTts(text, rate);
    return;
  }
  if (!window.speechSynthesis) { toast("Bu qurilmada ovozli o'qish mavjud emas"); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-GB'; u.rate = rate;
  const v = voices.find((x) => /en[-_]GB/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
const stopSpeak = () => { window.speechSynthesis?.cancel(); mobileTts.pause(); };

/* ---------------- Speech: STT + audio yozish ---------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const canRecord = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

// Mikrofon: SpeechRecognition bo'lsa matnga o'giradi, bo'lmasa audio yozadi (keyin botga yuborish mumkin)
function createMic({ onText, onAudio, onState }) {
  let rec = null, media = null, chunks = [], active = false, finalText = '', stream = null;
  const state = (s) => onState?.(s);

  async function start(prefix = '') {
    if (active) return;
    finalText = prefix ? prefix.trim() + ' ' : '';
    if (SR) {
      try {
        rec = new SR();
        rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
        rec.onresult = (e) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const t = e.results[i][0].transcript;
            if (e.results[i].isFinal) finalText += t.trim() + ' '; else interim += t;
          }
          onText?.((finalText + interim).trim());
        };
        rec.onerror = (e) => {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast('Mikrofonga ruxsat berilmadi'); stop(); }
        };
        rec.onend = () => { if (active) { try { rec.start(); } catch { stop(); } } };
        rec.start();
        active = true; state('sr');
        return 'sr';
      } catch { rec = null; }
    }
    if (canRecord) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
        media = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
        chunks = [];
        media.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        media.onstop = () => {
          stream?.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunks, { type: media.mimeType || 'audio/webm' });
          if (blob.size) onAudio?.(blob);
        };
        media.start();
        active = true; state('audio');
        return 'audio';
      } catch {
        toast('Mikrofonga ruxsat berilmadi. Javobni yozib kiriting.');
        return null;
      }
    }
    toast("Bu qurilmada mikrofon mavjud emas — javobni yozing");
    return null;
  }
  function stop() {
    if (!active) return;
    active = false;
    try { rec?.stop(); } catch {}
    try { if (media?.state !== 'inactive') media?.stop(); } catch {}
    rec = null; state('idle');
  }
  return { start, stop, get active() { return active; } };
}

async function sendAudioToBot(blob, caption) {
  await withLoad(async () => {
    await api('/voice?caption=' + encodeURIComponent(caption), { method: 'POST', body: blob, raw: true, headers: { 'Content-Type': blob.type || 'audio/webm' } });
    toast('✅ Audio botdagi chatingizga yuborildi');
    notifyH();
  }, 'Yuborilmoqda…');
}

/* ---------------- Router ---------------- */
function cleanup() { S.cleanups.splice(0).forEach((f) => { try { f(); } catch {} }); stopSpeak(); }
const onLeave = (fn) => S.cleanups.push(fn);
const curStack = () => S.stacks[S.tab];

function go(view, params = {}) { curStack().push({ view, params }); render(); }
function replace(view, params = {}) { const st = curStack(); st[st.length - 1] = { view, params }; render(); }
function back() { const st = curStack(); if (st.length > 1) { st.pop(); render(); } }
function setTab(tab) {
  S.tab = tab;
  if (!S.stacks[tab]) S.stacks[tab] = [];
  if (!S.stacks[tab].length) S.stacks[tab].push({ view: tab, params: {} });
  render();
}
function resetTab(tab) { S.stacks[tab] = [{ view: tab, params: {} }]; S.tab = tab; render(); }

function render() {
  cleanup();
  const st = curStack();
  const { view, params } = st[st.length - 1];
  $$('#tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
  const el = $('#screen');
  el.innerHTML = '';
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  (Views[view] || Views.speaking)(el, params);
  $$('[data-back]', el).forEach((b) => b.addEventListener('click', back));
  el.scrollTop = 0;
  if (tg?.BackButton) st.length > 1 ? tg.BackButton.show() : tg.BackButton.hide();
}
$$('#tabbar button').forEach((b) => b.addEventListener('click', () => {
  haptic();
  if (b.dataset.tab === S.tab) resetTab(b.dataset.tab); else setTab(b.dataset.tab);
}));
tg?.BackButton?.onClick(back);

async function refreshMe() { try { S.me = await api('/me'); } catch {} }

/* ================================================================
   VIEWS
   ================================================================ */
const Views = {};

/* ---------- Speaking (asosiy) ---------- */
Views.speaking = (el) => {
  el.innerHTML = `
    ${header('Speaking', subtitle(), false)}
    <button class="hero" data-go="practice">
      <span><small>Tavsiya: kunlik mashq</small><b>Mashqni boshlash</b></span>
      <span class="bubble">${icon('mic')}</span>
    </button>
    <div class="tiles">
      <button class="tile" data-go="practice" data-ai="1">${icon('bot')}AI Examiner</button>
      <button class="tile" data-go="exam">${icon('timer')}Real Exam</button>
      <button class="tile" data-go="friends">${icon('users')}Do‘stlar</button>
      <button class="tile" data-go="bank">${icon('library')}Savollar</button>
    </div>
    <div class="list">
      <div class="label">Yana</div>
      ${rowItem('mic', 'Kunlik savollar (5–6 ta)', 'Ovoz bilan javob, qurilmada saqlash', 'data-go="daily"')}
      ${rowItem('key', 'Speaking xonalari (Rooms)', 'Kod/havola bilan Exam va erkin xona', 'data-go="rooms"')}
      ${rowItem('users', 'Partner qidirish', 'Real onlayn sheriklar (18+)', 'data-go="partners"')}
      ${rowItem('cap', 'Speaking darslari', 'CEFR 1.1–3 va IELTS 1–3 qoliplar', 'data-go="lessons"')}
      ${rowItem('sparkles', 'Namuna javoblar', 'B1/6, B2/7, C1/8 audio bilan', 'data-go="samples"')}
      ${rowItem('volume', 'Talaffuz mashqi', 'Tovushlar, urg‘u, solishtirish', 'data-go="pron"')}
      ${rowItem('book', 'Speaking lug‘at', 'Linkers va mavzu iboralari', 'data-go="phrases"')}
      ${rowItem('book', 'So‘zlar', 'Inglizcha so‘zlarni o‘rganing', 'data-go="words"')}
      ${rowItem('chat', 'Erkin AI suhbat', 'AI bilan ingliz tilida gaplashing', 'data-go="chat"')}
    </div>`;
  $$('[data-go]', el).forEach((b) => b.addEventListener('click', () => {
    haptic();
    const v = b.dataset.go;
    if (v === 'daily') return openPersonalDaily();
    if (v === 'practice') return go('practice', { aiFirst: !!b.dataset.ai });
    go(v);
  }));
};

/* ---------- Practice / AI Examiner ---------- */
Views.practice = (el, params) => {
  if (!params.question && !params.queue && !params.personalized) {
    el.innerHTML = `${header(params.title || 'Speaking', 'Savol tayyorlanmoqda')}<div class="loader show"><p>Yangi savol tanlanmoqda…</p></div>`;
    (async () => {
      try {
        const goal = S.me?.goal || { exam: 'IELTS' };
        const r = await api('/questions/next', { method: 'POST', body: { exam: goal.exam, part: goal.exam === 'IELTS' ? '1' : '1.1' } });
        replace('practice', { ...params, question: { id: null, exam: r.exam, part: r.part, level: r.level, text: r.question, cue: r.cue, time: r.time, prep: r.prep }, personalized: true });
      } catch (e) {
        toast(e.message || 'Yangi savol topilmadi');
      }
    })();
    return;
  }
  const goal = S.me?.goal || { exam: 'IELTS' };
  const queue = params.queue || null;
  let qi = params.qi || 0;
  let q = params.question || (queue ? (typeof queue[qi] === 'object' ? queue[qi] : qById(queue[qi])) : null);
  if (!q) return;
  let filter = { exam: q.exam, part: q.part };
  let timerStop = null, timeLeft = q.time || 60, startedAt = null, lastAudio = null;
  const seen = [q.text];

  el.innerHTML = `
    ${header(params.title || 'Speaking', queue ? `Savol ${qi + 1} / ${queue.length}` : subtitle())}
    ${queue ? `<div class="bar" style="margin:-6px 0 16px"><i style="width:${(qi / queue.length) * 100}%"></i></div>` : `<div class="chips" id="parts">${PARTS.map((p) => `<button class="chip" data-exam="${p.exam}" data-part="${p.part}">${p.label}</button>`).join('')}</div>`}
    <div class="card accent" id="qcard"></div>
    <div class="card">
      ${!S.aiEnabled ? '' : ''}
      <textarea class="textarea" id="answer" placeholder="Mikrofonni bosib gapiring yoki javobingizni inglizcha yozing..."></textarea>
      <div class="row-auto mt">
        <button class="btn ghost sm" id="micBtn" style="width:auto">${icon('mic')}<span>Gapirish</span></button>
        <button class="btn primary sm" id="evalBtn">${icon('send')}Baholash (Feedback)</button>
      </div>
      <div id="audioBox"></div>
    </div>
    <div id="fb"></div>`;

  const qcard = $('#qcard', el), answer = $('#answer', el), micBtn = $('#micBtn', el), fbBox = $('#fb', el);

  function drawQ() {
    timeLeft = q.time || 60;
    qcard.innerHTML = `
      <div class="qmeta">
        <span class="qtag">${icon('bot')}${esc(partLabel(q.exam, q.part))}${q.level ? ' · ' + esc(q.level) : ''}</span>
        <button class="pill ml-auto" id="listen">${icon('volume')}Eshitish</button>
        <button class="pill timer" id="timer">${icon('clock')}<span>${fmt(timeLeft)}</span></button>
      </div>
      <p class="qtext">${esc(q.text)}</p>
      ${cueHtml(q.cue)}
      <div class="row2">
        <button class="btn ghost orange sm" id="aiQ">${icon('sparkles')}AI savol bersin</button>
        <button class="btn ghost sm" id="nextQ">${icon('shuffle')}${queue ? 'Keyingi' : 'Keyingi savol'}</button>
      </div>`;
    $('#listen', qcard).onclick = () => { haptic(); speak(q.text + (q.cue?.length ? '. You should say: ' + q.cue.join('. ') : '')); };
    $('#timer', qcard).onclick = () => (timerStop ? stopTimer() : startTimer());
    $('#aiQ', qcard).onclick = aiQuestion;
    $('#nextQ', qcard).onclick = nextQ;
    $$('#parts .chip', el).forEach((c) => c.classList.toggle('on', c.dataset.exam === filter.exam && c.dataset.part === filter.part));
  }
  function setTimerUI() {
    const t = $('#timer', qcard); if (!t) return;
    t.querySelector('span').textContent = fmt(timeLeft);
    t.classList.toggle('warn', timeLeft <= 10 && !!timerStop);
  }
  function startTimer() {
    if (timerStop) return;
    startedAt = startedAt || Date.now();
    const end = Date.now() + timeLeft * 1000;
    const iv = setInterval(() => {
      timeLeft = (end - Date.now()) / 1000;
      setTimerUI();
      if (timeLeft <= 0) { stopTimer(); mic.stop(); notifyH('warning'); toast('⏰ Vaqt tugadi!'); }
    }, 250);
    timerStop = () => { clearInterval(iv); timerStop = null; };
  }
  function stopTimer() { timerStop?.(); setTimerUI(); }

  const mic = createMic({
    onText: (t) => { answer.value = t; },
    onAudio: (blob) => {
      lastAudio = blob;
      const url = URL.createObjectURL(blob);
      $('#audioBox', el).innerHTML = `
        <audio class="audio" controls src="${url}"></audio>
        <div class="notice mt">Bu qurilmada ovoz avtomatik matnga o‘girilmaydi. Yozib olinganni tinglang va javobni qisqacha matn ko‘rinishida kiriting — AI shu matnni baholaydi.</div>
        <button class="btn ghost sm" id="toBot">${icon('send')}Audioni botga saqlash</button>`;
      $('#toBot', el).onclick = () => sendAudioToBot(lastAudio, `🎙 ${partLabel(q.exam, q.part)}\n❓ ${q.text}`);
    },
    onState: (s) => {
      micBtn.classList.toggle('rec', s !== 'idle');
      micBtn.innerHTML = s !== 'idle' ? `${icon('stop')}<span>To‘xtatish</span>` : `${icon('mic')}<span>Gapirish</span>`;
    },
  });
  micBtn.onclick = async () => {
    haptic('medium');
    if (mic.active) { mic.stop(); stopTimer(); return; }
    stopSpeak();
    const mode = await mic.start(answer.value);
    if (mode) startTimer();
  };
  onLeave(() => { mic.stop(); stopTimer(); });

  function resetAnswer() { answer.value = ''; fbBox.innerHTML = ''; $('#audioBox', el).innerHTML = ''; startedAt = null; stopTimer(); mic.stop(); }
  async function nextQ() {
    haptic();
    if (queue) {
      if (qi + 1 >= queue.length) { notifyH(); toast('🎉 Kunlik savollar tugadi!'); back(); return; }
      replace('practice', { ...params, qi: qi + 1, question: null });
      return;
    }
    try {
      const r = await api('/questions/next', { method: 'POST', body: { exam: filter.exam, part: filter.part } });
      q = { id: null, exam: r.exam, part: r.part, level: r.level, text: r.question, cue: r.cue, time: r.time, prep: r.prep };
      seen.push(q.text);
      resetAnswer(); drawQ();
    } catch (e) {
      toast(e.message || 'Bu bo‘lim uchun yangi savol topilmadi');
    }
  }
  async function aiQuestion() {
    haptic();
    await withLoad(async () => {
      const r = await api('/question', { method: 'POST', body: { exam: filter.exam, part: filter.part, level: q.level || 'B1', avoid: seen } });
      const base = S.content.formats[filter.exam].find((f) => f.part === filter.part) || {};
      q = { id: null, exam: filter.exam, part: filter.part, level: q.level, text: r.question, cue: r.cue, time: base.time || 60, prep: base.prep || 0 };
      seen.push(q.text); resetAnswer(); drawQ();
      if (r.source !== 'ai') {
        const why = {
          off: 'AI sozlanmagan',
          limit: 'AI limiti vaqtincha tugagan',
          error: 'AI javob bermadi',
        }[r.reason] || 'AI javob bermadi';
        toast(`${why} — bazadan savol berildi${S.me?.isAdmin && r.reason !== 'limit' ? ' (botda /admin → AI)' : ''}`, 4000);
      }
    }, 'AI savol tayyorlamoqda…');
  }
  $$('#parts .chip', el).forEach((c) => c.addEventListener('click', async () => {
    try {
      const r = await api('/questions/next', { method: 'POST', body: { exam: c.dataset.exam, part: c.dataset.part } });
      filter = { exam: r.exam, part: r.part };
      q = { id: null, exam: r.exam, part: r.part, level: r.level, text: r.question, cue: r.cue, time: r.time, prep: r.prep };
      seen.push(q.text); resetAnswer(); drawQ();
    } catch (e) {
      toast(e.message || 'Bu bo‘lim uchun yangi savol topilmadi');
    }
  }));

  $('#evalBtn', el).onclick = async () => {
    mic.stop(); stopTimer();
    const text = answer.value.trim();
    if (text.split(/\s+/).filter(Boolean).length < 3) { toast('Avval javob bering: gapiring yoki yozing'); return; }
    const durationSec = startedAt ? Math.round((Date.now() - startedAt) / 1000) : null;
    await withLoad(async () => {
      const fb = await api('/feedback', { method: 'POST', body: { question: q.text, questionId: q.id, answer: text, part: q.part, exam: q.exam, durationSec } });
      fbBox.innerHTML = feedbackHtml(fb, text);
      bindFeedback(fbBox, fb);
      notifyH();
      fbBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      refreshMe();
    }, 'AI Examiner baholamoqda…');
  };

  drawQ();
  if (params.aiFirst && S.aiEnabled) aiQuestion();
};

function feedbackHtml(fb, original) {
  const pct = (fb.band / 9) * 100;
  const sc = fb.scores || {};
  return `
    <div class="card">
      <div class="score">
        <div class="ring" style="--p:${pct}"><div><b>${fb.band.toFixed(1)}</b><small>${esc(fb.cefr)}</small></div></div>
        <div>
          <div class="label">${fb.source === 'ai' ? 'AI Examiner bahosi' : 'Taxminiy baho'}</div>
          <p class="mb0" style="margin:6px 0 8px">${esc(fb.summary)}</p>
          ${fb.xp ? `<span class="xp-pop">${icon('star')} +${fb.xp} XP</span>` : ''}
        </div>
      </div>
      <div class="crit">
        <div><span>Fluency & Coherence</span><b>${sc.fluency ?? '—'}</b></div>
        <div><span>Lexical Resource</span><b>${sc.lexical ?? '—'}</b></div>
        <div><span>Grammar</span><b>${sc.grammar ?? '—'}</b></div>
        <div><span>Task Response</span><b>${sc.task ?? '—'}</b></div>
      </div>
    </div>
    ${fb.strengths?.length ? `<div class="card"><h3>✅ Yaxshi tomonlar</h3><ul class="fb-list">${fb.strengths.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
    ${fb.improvements?.length ? `<div class="card"><h3>📈 Nimani yaxshilash kerak</h3><ul class="fb-list">${fb.improvements.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
    ${fb.corrections?.length ? `<div class="card"><h3>✏️ Xatolar tahlili</h3>${fb.corrections.map((c) => `<div class="corr"><s>${esc(c.wrong)}</s> → <span class="ok">${esc(c.right)}</span><p>${esc(c.why)}</p></div>`).join('')}</div>` : ''}
    ${fb.better_answer ? `<div class="card"><div class="flex between"><h3 class="mb0">🌟 Yaxshiroq javob</h3><button class="say" data-say-model>${icon('volume')}</button></div><div class="model mt">${esc(fb.better_answer)}</div></div>` : ''}
    ${fb.useful_phrases?.length ? `<div class="card"><h3>💬 Foydali iboralar</h3><div class="tagline">${fb.useful_phrases.map((p) => `<span>${esc(p)}</span>`).join('')}</div></div>` : ''}
    ${original ? `<div class="card"><h3>📝 Sizning javobingiz</h3><p class="muted mb0">${esc(original)}</p></div>` : ''}`;
}
function bindFeedback(box, fb) {
  const b = $('[data-say-model]', box);
  if (b) b.onclick = () => speak(fb.better_answer.replace(/^.*?Q:.*?\n/, ''));
}

/* ---------- Savollar bazasi ---------- */
Views.bank = (el) => {
  let f = { exam: 'IELTS', part: '1', s: '' };
  el.innerHTML = `
    ${header('Savollar', subtitle())}
    <div class="seg"><button data-exam="IELTS">IELTS</button><button data-exam="CEFR">CEFR</button></div>
    <div class="chips" id="pc"></div>
    <div class="input-ic" style="margin-bottom:14px">${icon('search')}<input class="input" id="s" placeholder="Qidirish..." style="text-transform:none;letter-spacing:0;font-weight:500"></div>
    <div class="list" id="ql"></div>`;
  const draw = () => {
    $$('.seg button', el).forEach((b) => b.classList.toggle('on', b.dataset.exam === f.exam));
    $('#pc', el).innerHTML = PARTS.filter((p) => p.exam === f.exam).map((p) => `<button class="chip ${p.part === f.part ? 'on' : ''}" data-part="${p.part}">${p.label}</button>`).join('');
    $$('#pc .chip', el).forEach((c) => (c.onclick = () => { f.part = c.dataset.part; draw(); }));
    const list = S.content.questions.filter((q) => q.exam === f.exam && q.part === f.part && q.text.toLowerCase().includes(f.s.toLowerCase()));
    $('#ql', el).innerHTML = `<div class="label">${list.length} ta savol</div>` + (list.map((q) => rowItem('mic', q.text, `${q.level} · ${fmt(q.time)}`, `data-q="${q.id}"`)).join('') || '<div class="empty">Topilmadi</div>');
    $$('[data-q]', el).forEach((b) => (b.onclick = async () => {
      const selected = qById(b.dataset.q);
      try {
        const r = await api('/questions/next', { method: 'POST', body: { exam: selected.exam, part: selected.part } });
        go('practice', { question: { id: null, exam: r.exam, part: r.part, level: r.level, text: r.question, cue: r.cue, time: r.time, prep: r.prep }, personalized: true });
      } catch (e) {
        toast(e.message || 'Bu bo‘lim uchun yangi savol topilmadi');
      }
    }));
  };
  $$('.seg button', el).forEach((b) => (b.onclick = () => { f.exam = b.dataset.exam; f.part = f.exam === 'IELTS' ? '1' : '1.1'; draw(); }));
  $('#s', el).oninput = (e) => { f.s = e.target.value; draw(); };
  draw();
};

/* ---------- Real Exam Simulation ---------- */
Views.exam = (el) => {
  let exam = S.me?.goal?.exam || 'IELTS';
  el.innerHTML = `${header('Real Exam Simulation')}<div class="card" id="ec"></div>
    <div class="card"><h3>Qanday o‘tadi?</h3><ul class="fb-list muted small">
      <li>Har bir savol ovoz bilan o‘qiladi, tayyorgarlik va javob vaqti avtomatik hisoblanadi.</li>
      <li>Vaqt tugaganda keyingi savolga o‘tiladi — xuddi haqiqiy imtihondagidek.</li>
      <li>Oxirida AI barcha javoblaringizni baholab, umumiy band/daraja beradi.</li></ul></div>`;
  const draw = () => {
    const fm = S.content.formats[exam];
    $('#ec', el).innerHTML = `
      <div class="seg"><button data-e="IELTS" class="${exam === 'IELTS' ? 'on' : ''}">IELTS format</button><button data-e="CEFR" class="${exam === 'CEFR' ? 'on' : ''}">CEFR format</button></div>
      <div class="plist">${fm.map((p, i) => `<div>${i + 1}. ${esc(p.title)}<span>${p.time} soniya${p.count > 1 ? ` × ${p.count}` : ''}</span></div>`).join('')}</div>
      <button class="btn primary" id="startExam">Imtihonni boshlash</button>`;
    $$('[data-e]', el).forEach((b) => (b.onclick = () => { exam = b.dataset.e; haptic(); draw(); }));
    $('#startExam', el).onclick = async () => {
      const items = [];
      try {
        for (const p of fm) {
          for (let i = 0; i < p.count; i++) {
            const r = await api('/questions/next', { method: 'POST', body: { exam, part: p.part } });
            items.push({ id: null, exam: r.exam, part: r.part, level: r.level, text: r.question, cue: r.cue, prep: p.prep, time: p.time, title: p.title });
          }
        }
        replace('examRun', { exam, items });
      } catch (e) {
        toast(e.message || 'Imtihon savollari tayyorlanmadi');
      }
    };
  };
  draw();
};

Views.examRun = (el, { exam, items }) => {
  let i = 0, phase = 'prep', left = 0, iv = null, readT = null;
  const answers = items.map(() => '');
  el.innerHTML = `
    ${header(`${exam} Mock Exam`, ' ')}
    <div class="bar" style="margin:-6px 0 16px"><i id="prog"></i></div>
    <div class="card accent" id="qc"></div>
    <div class="card">
      <div class="phase" id="phase"></div>
      <div class="big-timer" id="bt">00:00</div>
      <textarea class="textarea mt" id="ans" placeholder="Gapirayotganingiz shu yerda paydo bo‘ladi (yoki yozing)..."></textarea>
      <div class="row2 mt"><button class="btn ghost sm" id="mic">${icon('mic')}Mikrofon</button><button class="btn primary sm" id="nx">${icon('next')}Keyingi</button></div>
    </div>`;
  const ans = $('#ans', el), micB = $('#mic', el);
  const mic = createMic({
    onText: (t) => { ans.value = t; answers[i] = t; },
    onAudio: () => {},
    onState: (s) => micB.classList.toggle('rec', s !== 'idle'),
  });
  if (!SR) $('#ans', el).placeholder = 'Bu qurilmada ovoz matnga o‘girilmaydi — gapirib bo‘lgach asosiy fikrlarni yozing.';
  ans.oninput = () => (answers[i] = ans.value);
  micB.onclick = () => (mic.active ? mic.stop() : mic.start(ans.value));
  onLeave(() => { clearInterval(iv); clearTimeout(readT); mic.stop(); });

  function tick(sec, onDone) {
    clearInterval(iv); left = sec;
    $('#bt', el).textContent = fmt(left);
    const end = Date.now() + sec * 1000;
    iv = setInterval(() => {
      left = (end - Date.now()) / 1000;
      $('#bt', el).textContent = fmt(left);
      if (left <= 0) { clearInterval(iv); notifyH('warning'); onDone(); }
    }, 250);
  }
  function show() {
    const q = items[i];
    $('#prog', el).style.width = `${(i / items.length) * 100}%`;
    $('.head p', el).textContent = `${q.title} · savol ${i + 1}/${items.length}`;
    $('#qc', el).innerHTML = `<div class="qmeta"><span class="qtag">${icon('timer')}${esc(q.title)}</span><button class="pill ml-auto" id="rep">${icon('volume')}Qayta</button></div><p class="qtext">${esc(q.text)}</p>${cueHtml(q.cue)}`;
    $('#rep', el).onclick = () => speak(q.text);
    ans.value = answers[i] || '';
    speak(q.text);
    if (q.prep > 0) {
      phase = 'prep'; $('#phase', el).textContent = 'Tayyorgarlik';
      $('#nx', el).innerHTML = `${icon('mic')}Gapirishni boshlash`;
      tick(q.prep, startSpeaking);
    } else {
      readT = setTimeout(startSpeaking, Math.min(4000, 800 + q.text.length * 45));
      phase = 'reading'; $('#phase', el).textContent = 'Savolni tinglang…'; $('#bt', el).textContent = fmt(q.time);
    }
  }
  function startSpeaking() {
    if (phase === 'speak') return;
    clearTimeout(readT);
    const q = items[i];
    phase = 'speak'; $('#phase', el).textContent = 'Gapiring!';
    $('#nx', el).innerHTML = `${icon('next')}Keyingi`;
    haptic('heavy');
    mic.start(ans.value);
    tick(q.time, next);
  }
  function next() {
    if (phase !== 'speak') return startSpeaking();
    mic.stop(); clearInterval(iv);
    answers[i] = ans.value.trim();
    if (++i < items.length) { phase = 'prep'; setTimeout(show, 400); return; }
    finish();
  }
  async function finish() {
    stopSpeak();
    const payload = items.map((q, k) => ({ part: q.part, question: q.text, answer: answers[k] }));
    if (!payload.some((p) => p.answer.split(/\s+/).filter(Boolean).length >= 3)) {
      toast('Javoblar bo‘sh — baholab bo‘lmaydi'); back(); return;
    }
    await withLoad(async () => {
      const fb = await api('/exam/evaluate', { method: 'POST', body: { exam, items: payload } });
      replace('examResult', { fb, exam, payload });
      notifyH(); refreshMe();
    }, 'AI imtihonni baholamoqda…');
  }
  $('#nx', el).onclick = () => { haptic(); next(); };
  show();
};

Views.examResult = (el, { fb, exam, payload }) => {
  el.innerHTML = `${header('Imtihon natijasi', `${exam} Mock Exam`)}${feedbackHtml(fb)}
    <div class="card"><h3>Javoblaringiz</h3>${payload.map((p, k) => `<div class="corr"><b>${k + 1}. ${esc(p.question)}</b><p>${esc(p.answer || '— javob yo‘q —')}</p></div>`).join('')}</div>
    <button class="btn primary" id="again">Yana topshirish</button>`;
  bindFeedback(el, fb);
  $('#again', el).onclick = () => replace('exam');
};

/* ---------- Do'stlar (xonalar + partner) ---------- */
Views.friends = (el) => {
  el.innerHTML = `${header('Do‘stlar', 'Birga mashq qiling')}
    <div class="list">
      ${rowItem('key', 'Speaking xonalari (Rooms)', 'Xona ochish yoki kod bilan kirish', 'data-v="rooms"')}
      ${rowItem('users', 'Partner qidirish', 'Real onlayn sheriklar (18+)', 'data-v="partners"')}
      ${rowItem('trophy', 'Reyting', 'Kim eng faol?', 'data-tab="rating"')}
    </div>`;
  $$('[data-v]', el).forEach((b) => (b.onclick = () => go(b.dataset.v)));
  $('[data-tab]', el).onclick = () => setTab('rating');
};

Views.rooms = (el) => {
  el.innerHTML = `${header('Speaking', subtitle())}
    <div class="card">
      <h2>Yangi xona ochish</h2>
      <div class="stack">
        <input class="input" id="rn" maxlength="40" placeholder="Xona nomi (ixtiyoriy, masalan: IELTS 7.0 Group)">
        <button class="btn primary" id="cExam">${icon('plus')}Exam room (Timer)</button>
        <button class="btn green" id="cFree">${icon('users')}Erkin suhbat xonasi</button>
      </div>
      <p class="muted small" style="margin:14px 0 0">Exam room ichida: kod/havola, navbat, umumiy timer, savol kartalari, qaydlar, lug‘at yordami va faqat barchaning roziligi bilan yozib olish.</p>
    </div>
    <div class="card">
      <h3>Kod bilan qo‘shilish</h3>
      <div class="row-auto" style="grid-template-columns:minmax(0,1fr) auto">
        <div class="input-ic">${icon('key')}<input class="input" id="rc" maxlength="6" placeholder="Masalan: AB12CD"></div>
        <button class="btn ghost sm" id="join" style="width:auto;height:52px" disabled>Kirish</button>
      </div>
    </div>`;
  const rc = $('#rc', el), join = $('#join', el);
  rc.oninput = () => { rc.value = rc.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); join.disabled = rc.value.length !== 6; };
  const create = (type) => withLoad(async () => {
    const room = await api('/rooms', { method: 'POST', body: { type, name: $('#rn', el).value, exam: S.me?.goal?.exam } });
    go('room', { code: room.code });
  });
  $('#cExam', el).onclick = () => create('exam');
  $('#cFree', el).onclick = () => create('free');
  join.onclick = () => withLoad(async () => {
    const room = await api(`/rooms/${rc.value}/join`, { method: 'POST' });
    go('room', { code: room.code });
  });
};

Views.room = (el, { code }) => {
  rememberRoom(code);
  let room = null, offset = 0, poll = null, tickIv = null, streamController = null, lastMsgCount = -1, recorder = null, wasRecording = false;
  let livekitRoom = null, voiceStarted = false, voiceMuted = false;
  const notesKey = `notes_${code}`;
  el.innerHTML = `
    ${header('Xona', 'Ulanmoqda…')}
    <div class="card">
      <div class="code-box"><div><div class="label">Xona kodi</div><b>${esc(code)}</b></div>
        <div class="flex"><button class="say" id="copy">${icon('copy')}</button><button class="say" id="share">${icon('share')}</button></div></div>
    </div>
    <div id="examArea"></div>
    <div class="card"><div class="flex between"><h3 class="mb0">Ishtirokchilar</h3><span class="badge" id="cnt"></span></div><div class="members mt" id="mem"></div></div>
    <div class="card" id="consentCard"></div>
    <div class="card" id="notesCard" style="display:none">
      <h3>📝 Qaydlarim</h3>
      <textarea class="textarea" id="notes" placeholder="Kalit so‘zlar, g‘oyalar... (faqat sizga ko‘rinadi)"></textarea>
      <details class="mt"><summary class="muted">💬 Lug‘at yordami</summary><div class="tagline mt">${S.content.phrases.slice(0, 7).flatMap((g) => g.items.slice(0, 2)).map((p) => `<span>${esc(p)}</span>`).join('')}</div></details>
    </div>
    <div class="card" id="voiceCard">
      <div class="flex between"><h3 class="mb0">🎙 Jonli ovoz</h3><span class="badge" id="voiceStatus">Ulanmagan</span></div>
      <div class="row2 mt">
        <button class="btn primary" id="voiceJoin">${icon('mic')}Qo‘shilish</button>
        <button class="btn ghost" id="voiceMute" disabled>${icon('mic')}Ovoz: yoqilgan</button>
      </div>
      <div id="voiceAudios"></div>
    </div>
    <div class="card">
      <h3>Chat</h3>
      <div class="chat" id="chat"></div>
      <div class="composer" style="grid-template-columns:minmax(0,1fr) auto">
        <textarea class="textarea" id="msg" rows="1" placeholder="Xabar yozing..."></textarea>
        <button class="icon-btn primary" id="send">${icon('send')}</button>
      </div>
    </div>
    <button class="btn danger" id="leave">${icon('door')}Xonadan chiqish</button>`;

  const link = () => (S.botUsername ? `https://t.me/${S.botUsername}?start=room_${code}` : location.origin + '/?room=' + code);
  $('#copy', el).onclick = async () => { try { await navigator.clipboard.writeText(link()); toast('Havola nusxalandi'); } catch { toast(link(), 5000); } };
  $('#share', el).onclick = () => {
    const url = `https://t.me/share/url?url=${encodeURIComponent(link())}&text=${encodeURIComponent(`🎙 Speaking xonamga qo'shiling! Kod: ${code}`)}`;
    tg?.openTelegramLink ? tg.openTelegramLink(url) : window.open(url, '_blank');
  };
  const notes = $('#notes', el);
  notes.value = localStorage.getItem(notesKey) || '';
  notes.oninput = () => localStorage.setItem(notesKey, notes.value);

  const act = async (action, extra = {}) => {
    try { room = await api(`/rooms/${code}/action`, { method: 'POST', body: { action, ...extra } }); offset = room.serverNow - Date.now(); draw(); }
    catch (e) { toast(e.message); }
  };
  $('#send', el).onclick = () => { const t = $('#msg', el).value.trim(); if (!t) return; $('#msg', el).value = ''; act('message', { text: t }); };
  $('#msg', el).onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#send', el).click(); } };
  $('#leave', el).onclick = async () => { await act('leave'); toast('Xonadan chiqdingiz'); back(); };

  async function startVoice() {
    if (voiceStarted) return;
    voiceStarted = true;
    $('#voiceStatus', el).textContent = 'Ulanmoqda…';
    try {
      if (!window.LivekitClient) throw new Error('LiveKit kutubxonasi yuklanmadi');
      const credentials = await api('/livekit/token', { method: 'POST', body: { room: code } });
      const { Room, RoomEvent, Track } = window.LivekitClient;
      livekitRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
        audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      livekitRoom
        .on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
          if (track.kind !== Track.Kind.Audio) return;
          const id = `voice-${participant.identity}`;
          let audio = $(`#${id}`, el);
          if (!audio) {
            audio = document.createElement('audio');
            audio.id = id;
            audio.autoplay = true;
            $('#voiceAudios', el).appendChild(audio);
          }
          track.attach(audio);
        })
        .on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
          track.detach();
          $(`#voice-${participant.identity}`, el)?.remove();
        })
        .on(RoomEvent.Disconnected, () => {
          $('#voiceStatus', el).textContent = 'Ulanmagan';
          voiceStarted = false;
        });
      await livekitRoom.connect(credentials.url, credentials.token);
      await livekitRoom.localParticipant.setMicrophoneEnabled(true);
      $('#voiceMute', el).disabled = false;
      $('#voiceStatus', el).textContent = 'Jonli';
    } catch (e) {
      voiceStarted = false;
      $('#voiceStatus', el).textContent = 'Ulanmagan';
      toast(e.message || 'Mikrofon ruxsati berilmadi');
    }
  }

  $('#voiceJoin', el).onclick = startVoice;
  $('#voiceMute', el).onclick = () => {
    voiceMuted = !voiceMuted;
    livekitRoom?.localParticipant.setMicrophoneEnabled(!voiceMuted).catch(() => {});
    $('#voiceMute', el).textContent = voiceMuted ? 'Ovoz: o‘chiq' : 'Ovoz: yoqilgan';
  };

  function timerLeft() {
    if (!room?.timer) return room?.question?.time || 60;
    if (room.timer.pausedLeft != null) return room.timer.pausedLeft;
    return Math.max(0, (room.timer.endsAt - (Date.now() + offset)) / 1000);
  }
  function drawTimer() {
    const t = $('#rTimer', el); if (!t) return;
    const l = timerLeft();
    t.textContent = fmt(l);
    t.style.color = room?.timer?.endsAt && l <= 10 ? '#fca5a5' : '';
  }

  function draw() {
    if (!room) return;
    $('.head h1', el).textContent = room.name;
    $('.head p', el).textContent = room.type === 'exam' ? `Exam room · ${room.exam}` : 'Erkin suhbat xonasi';
    const meId = S.me.id;
    const canControl = room.isHost || room.speakerId === meId;

    // Exam qismi
    if (room.type === 'exam') {
      $('#notesCard', el).style.display = '';
      const q = room.question;
      const speaker = room.members.find((m) => m.id === room.speakerId);
      const running = !!room.timer?.endsAt;
      $('#examArea', el).innerHTML = `
        <div class="card accent">
          <div class="qmeta"><span class="qtag">${icon('key')}${q ? esc(partLabel(q.exam, q.part)) : ''}</span>
            <button class="pill ml-auto" id="rListen">${icon('volume')}Eshitish</button></div>
          <p class="qtext">${esc(q?.text || '')}</p>${cueHtml(q?.cue)}
          <div class="big-timer" id="rTimer"></div>
          <p class="center muted small" style="margin:0 0 14px">Navbat: <b style="color:var(--orange-2)">${esc(speaker?.name || '—')}</b>${speaker?.id === meId ? ' (siz)' : ''}</p>
          ${canControl ? `
            <div class="chips">${PARTS.filter((p) => p.exam === room.exam).map((p) => `<button class="chip ${q?.part === p.part ? 'on' : ''}" data-rp="${p.part}">${p.label}</button>`).join('')}</div>
            <div class="row2">
              <button class="btn ${running ? 'ghost' : 'primary'} sm" id="rTime">${icon(running ? 'pause' : 'play')}${running ? 'Pauza' : 'Timer'}</button>
              <button class="btn ghost sm" id="rReset">${icon('rotate')}Qayta</button>
              <button class="btn ghost sm" id="rNextQ">${icon('shuffle')}Keyingi savol</button>
              <button class="btn ghost orange sm" id="rNextS">${icon('users')}Keyingi spiker</button>
            </div>` : '<p class="center muted small mb0">Boshqaruv: xona egasi va navbatdagi spiker</p>'}
        </div>`;
      $('#rListen', el).onclick = () => q && speak(q.text);
      if (canControl) {
        $('#rTime', el).onclick = () => act(running ? 'timer_pause' : 'timer_start', { duration: q?.time });
        $('#rReset', el).onclick = () => act('timer_reset');
        $('#rNextQ', el).onclick = () => act('next_question');
        $('#rNextS', el).onclick = () => act('next_speaker');
        $$('[data-rp]', el).forEach((c) => (c.onclick = () => act('next_question', { part: c.dataset.rp })));
      }
      drawTimer();
    }

    // Ishtirokchilar
    $('#cnt', el).textContent = `${room.members.length} kishi`;
    $('#mem', el).innerHTML = room.members.map((m) => `
      <div class="member ${m.id === room.speakerId && room.type === 'exam' ? 'speaking' : ''}">
        ${avatar(m.name, m.photo)}
        <span class="n">${esc(m.name)}${m.id === meId ? ' (siz)' : ''}</span>
        ${m.id === room.hostId ? '<span class="badge or">Host</span>' : ''}
        ${room.type === 'exam' ? `<span class="badge ${m.consent ? 'on' : ''}">${m.consent ? 'Rozi' : 'Rozi emas'}</span>` : ''}
        ${m.username && m.id !== meId ? `<button class="say" data-tg="${esc(m.username)}">${icon('send')}</button>` : ''}
      </div>`).join('');
    $$('[data-tg]', el).forEach((b) => (b.onclick = () => tg?.openTelegramLink?.(`https://t.me/${b.dataset.tg}`)));

    // Rozilik va yozib olish
    const meM = room.members.find((m) => m.id === meId);
    if (room.type === 'exam') {
      $('#consentCard', el).style.display = '';
      $('#consentCard', el).innerHTML = `
        <div class="flex between"><h3 class="mb0">🎙 Yozib olish</h3>${room.recording ? '<span class="badge rec">● REC</span>' : ''}</div>
        <label class="check"><input type="checkbox" id="consent" ${meM?.consent ? 'checked' : ''}><span class="small">Men ushbu xonadagi suhbat yozib olinishiga roziman. Yozuv faqat mening Telegram chatimga yuboriladi.</span></label>
        ${canControl ? `<button class="btn ${room.recording ? 'danger' : 'ghost'} sm" id="recBtn" ${!room.allConsented && !room.recording ? 'disabled' : ''}>${icon(room.recording ? 'stop' : 'mic')}${room.recording ? 'Yozishni to‘xtatish' : room.allConsented ? 'Yozib olishni boshlash' : 'Barcha rozi bo‘lishi kerak'}</button>` : ''}`;
      $('#consent', el).onchange = (e) => act('consent', { value: e.target.checked });
      const rb = $('#recBtn', el);
      if (rb) rb.onclick = () => act('record', { value: !room.recording });
    } else {
      $('#consentCard', el).style.display = 'none';
    }
    syncRecording(meM);

    // Chat
    if (room.messages.length !== lastMsgCount) {
      const chat = $('#chat', el);
      const atBottom = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 40;
      chat.innerHTML = room.messages.map((m) => m.sys ? `<div class="msg sys">${esc(m.text)}</div>`
        : `<div class="msg ${m.userId === meId ? 'me' : ''}">${m.userId !== meId ? `<span class="who">${esc(m.name)}</span>` : ''}${esc(m.text)}</div>`).join('') || '<div class="msg sys">Hali xabar yo‘q</div>';
      if (atBottom || lastMsgCount < 0) chat.scrollTop = chat.scrollHeight;
      lastMsgCount = room.messages.length;
    }
  }

  // Har bir rozi ishtirokchi o'z qurilmasida yozadi, to'xtaganda o'z chatiga yuboriladi
  function syncRecording(meM) {
    const shouldRec = room.recording && meM?.consent && canRecord;
    if (shouldRec && !wasRecording) {
      recorder = (async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mr = new MediaRecorder(stream); const chunks = [];
          mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
          mr.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
            if (blob.size > 2000) sendAudioToBot(blob, `🎧 Xona: ${room.name} (${code})`);
          };
          mr.start();
          return mr;
        } catch { toast('Mikrofonga ruxsat yo‘q — yozib olinmadi'); return null; }
      })();
    } else if (!shouldRec && wasRecording && recorder) {
      recorder.then((mr) => mr?.state !== 'inactive' && mr?.stop());
      recorder = null;
    }
    wasRecording = !!shouldRec;
  }

  async function load() {
    try {
      room = await api(`/rooms/${code}`);
      offset = room.serverNow - Date.now();
      draw();
    } catch (e) {
      toast(e.message); clearInterval(poll); back();
    }
  }

  async function liveStream() {
    streamController = new AbortController();
    const headers = tg?.initData
      ? { 'X-Telegram-Init-Data': tg.initData }
      : { 'X-Dev-User': devUser() };
    try {
      const response = await fetch(`/api/rooms/${encodeURIComponent(code)}/events`, { headers, signal: streamController.signal });
      if (!response.ok) throw new Error(`Jonli ulanish xatosi (${response.status})`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let boundary;
        while ((boundary = buffer.indexOf('\n\n')) >= 0) {
          const packet = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const line = packet.split('\n').find((x) => x.startsWith('data: '));
          if (!line) continue;
          try {
            room = JSON.parse(line.slice(6));
            offset = room.serverNow - Date.now();
            draw();
          } catch {}
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') setTimeout(liveStream, 3000);
    }
  }

  load();
  liveStream();
  poll = setInterval(load, 10_000);
  tickIv = setInterval(drawTimer, 250);
  onLeave(() => {
    clearInterval(poll); clearInterval(tickIv);
    streamController?.abort();
    livekitRoom?.disconnect();
    if (recorder) recorder.then((mr) => mr?.state !== 'inactive' && mr?.stop());
  });
};

/* ---------- Partner qidirish (18+) ---------- */
Views.partners = (el) => {
  el.innerHTML = `${header('Partner qidirish', 'Real onlayn sheriklar (18+)')}<div id="pbox"></div>`;
  const box = $('#pbox', el);
  async function load() {
    const { list, mine } = await api('/partners');
    box.innerHTML = `
      <div class="card">
        <h3>Mening holatim</h3>
        ${mine ? `<p class="muted small" style="margin-top:0">Siz partner qidiryapsiz: <b>${esc(mine.goal)} · ${esc(mine.level)}</b>. Boshqalar sizni ko‘radi va taklif yuborishi mumkin.</p>
          <button class="btn danger sm" id="off">Qidirishni to‘xtatish</button>`
        : `<div class="seg" id="lvl">${['A2', 'B1', 'B2', 'C1'].map((l) => `<button data-l="${l}" class="${l === 'B1' ? 'on' : ''}">${l}</button>`).join('')}</div>
          <div class="seg" id="gl"><button data-g="IELTS" class="on">IELTS</button><button data-g="CEFR">CEFR</button></div>
          <label class="check"><input type="checkbox" id="adult"><span class="small">Men 18 yoshdan kattaman va hurmatli muloqot qoidalariga roziman.</span></label>
          <button class="btn primary" id="on">${icon('search')}Partner qidirishni boshlash</button>`}
      </div>
      <div class="list"><div class="label">Hozir onlayn (${list.length})</div>
        ${list.map((p) => `<div class="row" style="cursor:default">${avatar(p.name, p.photo)}<span class="tx"><b>${esc(p.name)}</b><span>${esc(p.goal)} · ${esc(p.level)} · ${p.xp} XP</span></span>
          <button class="btn primary sm" style="width:auto" data-inv="${p.id}">Taklif</button></div>`).join('') || '<div class="empty">Hozircha hech kim yo‘q. Qidirishni yoqing — sizga taklif kelsa bot xabar beradi.</div>'}
      </div>`;
    $$('#lvl button, #gl button', box).forEach((b) => (b.onclick = () => { $$('button', b.parentElement).forEach((x) => x.classList.remove('on')); b.classList.add('on'); }));
    const on = $('#on', box), off = $('#off', box);
    if (on) on.onclick = () => withLoad(async () => {
      await api('/partners/status', { method: 'POST', body: { looking: true, adult: $('#adult', box).checked, level: $('#lvl .on', box).dataset.l, goal: $('#gl .on', box).dataset.g } });
      toast('✅ Siz endi partnerlar ro‘yxatidasiz'); load();
    });
    if (off) off.onclick = () => withLoad(async () => { await api('/partners/status', { method: 'POST', body: { looking: false } }); load(); });
    $$('[data-inv]', box).forEach((b) => (b.onclick = () => withLoad(async () => {
      const r = await api('/partners/invite', { method: 'POST', body: { to: b.dataset.inv } });
      toast('📨 Taklif yuborildi! Xonada kuting.'); go('room', { code: r.room.code });
    })));
  }
  withLoad(load);
};

/* ---------- Darslar ---------- */
Views.lessons = (el) => {
  el.innerHTML = `${header('Speaking darslari', 'CEFR 1.1–3 va IELTS 1–3 qoliplar')}
    <div class="list">${S.content.lessons.map((l) => rowItem('cap', l.tag, l.title, `data-l="${l.id}"`)).join('')}</div>`;
  $$('[data-l]', el).forEach((b) => (b.onclick = () => go('lesson', { id: b.dataset.l })));
};
Views.lesson = (el, { id }) => {
  const l = S.content.lessons.find((x) => x.id === id);
  const [exam, partRaw] = l.tag.split(' ');
  const part = (l.tag.match(/[\d.]+/) || ['1'])[0];
  el.innerHTML = `${header(l.tag, l.title)}
    <div class="card"><h3>💡 Maslahatlar</h3><ul class="fb-list">${l.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="card"><h3>🧩 Javob qolipi</h3>${l.template.map((t) => `<div class="phrase"><span>${esc(t)}</span><button class="say" data-say="${esc(t)}">${icon('volume')}</button></div>`).join('')}</div>
    <button class="btn primary" id="pr">${icon('mic')}Shu qism bo‘yicha mashq</button>`;
  $$('[data-say]', el).forEach((b) => (b.onclick = () => speak(b.dataset.say.replace(/\.\.\./g, ', '))));
  $('#pr', el).onclick = async () => {
    try {
      const r = await api('/questions/next', { method: 'POST', body: { exam, part } });
      go('practice', { question: { id: null, exam: r.exam, part: r.part, level: r.level, text: r.question, cue: r.cue, time: r.time, prep: r.prep }, personalized: true });
    } catch (e) {
      toast(e.message || 'Bu bo‘lim uchun yangi savol topilmadi');
    }
  };
};

/* ---------- Namuna javoblar ---------- */
Views.samples = (el) => {
  el.innerHTML = `${header('Namuna javoblar', 'B1/6, B2/7, C1/8 audio bilan')}
    ${S.content.samples.map((s, i) => `<div class="card"><h3>${esc(s.question)}</h3>
      ${s.answers.map((a, k) => `<div class="corr"><div class="flex between"><span class="badge or">${esc(a.band)}</span><button class="say" data-s="${i}-${k}">${icon('volume')}</button></div><p style="color:var(--text);font-size:15px;line-height:1.5">${esc(a.text)}</p></div>`).join('')}
      </div>`).join('')}`;
  $$('[data-s]', el).forEach((b) => (b.onclick = () => { const [i, k] = b.dataset.s.split('-'); speak(S.content.samples[i].answers[k].text); }));
};

/* ---------- Talaffuz ---------- */
Views.pron = (el) => {
  el.innerHTML = `${header('Talaffuz mashqi', 'Tovushlar, urg‘u, solishtirish')}
    ${!SR ? '<div class="notice">Bu qurilmada nutqni tanish mavjud emas: so‘zlarni tinglab, ovoz chiqarib takrorlang.</div>' : '<div class="notice">So‘zni bosing — tinglang. 🎙 tugmasi bilan aytib ko‘ring: to‘g‘ri bo‘lsa yashil bo‘ladi.</div>'}
    ${S.content.pronunciation.map((p, i) => `<div class="card"><h3>${esc(p.sound)}</h3><p class="muted small" style="margin-top:0">${esc(p.tip)}</p>
      <div>${p.words.map((w) => `<span class="word-chip" data-w="${esc(w)}"><span data-play>${esc(w)}</span>${SR ? `<button class="say" data-check style="width:30px;height:30px">${icon('mic')}</button>` : ''}</span>`).join('')}</div>
      <div class="label mt">Solishtiring</div>
      ${p.pairs.map(([a, b]) => `<div class="phrase"><button class="chip" data-say="${esc(a)}">${esc(a)}</button><span class="muted">vs</span><button class="chip" data-say="${esc(b)}">${esc(b)}</button></div>`).join('')}
    </div>`).join('')}`;
  $$('[data-play]', el).forEach((s) => (s.onclick = () => speak(s.textContent, 0.8)));
  $$('[data-say]', el).forEach((b) => (b.onclick = () => speak(b.dataset.say.replace(/\(.*?\)/g, ''), 0.8)));
  $$('[data-check]', el).forEach((b) => (b.onclick = () => {
    const chip = b.closest('[data-w]'); const target = chip.dataset.w.toLowerCase();
    const r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 5;
    chip.classList.remove('good', 'bad');
    r.onresult = (e) => {
      const alts = [...e.results[0]].map((a) => a.transcript.toLowerCase().trim());
      const ok = alts.some((a) => a.includes(target));
      chip.classList.add(ok ? 'good' : 'bad');
      ok ? notifyH() : notifyH('error');
      toast(ok ? '✅ Zo‘r!' : `Eshitildi: "${alts[0]}" — qayta urinib ko‘ring`);
    };
    r.onerror = () => toast('Tanib bo‘lmadi, qayta urinib ko‘ring');
    try { r.start(); haptic(); toast('Gapiring…', 1500); } catch {}
  }));
};

/* ---------- Speaking lug'at ---------- */
Views.phrases = (el) => {
  el.innerHTML = `${header('Speaking lug‘at', 'Linkers va mavzu iboralari')}
    ${S.content.phrases.map((g) => `<div class="card"><h3>${esc(g.title)}</h3>${g.items.map((t) => `<div class="phrase"><span>${esc(t)}</span><button class="say" data-say="${esc(t)}">${icon('volume')}</button></div>`).join('')}</div>`).join('')}`;
  $$('[data-say]', el).forEach((b) => (b.onclick = () => speak(b.dataset.say.replace(/\.\.\./g, ''))));
};

/* ---------- Inglizcha-o‘zbekcha lug‘at ---------- */
Views.dictionary = (el) => {
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem('dictionaryRecent') || '[]'); } catch {}
  el.innerHTML = `${header('Lug‘at', 'Inglizcha so‘z yoki iborani tarjima qiling')}
    <div class="card">
      <label class="label" for="dictQuery">Inglizcha so‘z / ibora</label>
      <div class="composer" style="grid-template-columns:minmax(0,1fr) auto">
        <input class="input" id="dictQuery" maxlength="80" autocomplete="off" placeholder="Masalan: resilient">
        <button class="icon-btn primary" id="dictSearch">${icon('search')}</button>
      </div>
      <p class="muted small">Gap emas, bitta so‘z yoki qisqa ibora kiriting.</p>
    </div>
    <div id="dictResult"></div>
    <div class="card" id="dictRecent" ${recent.length ? '' : 'style="display:none"'}><h3>Oxirgi qidiruvlar</h3><div class="tagline" id="dictRecentItems"></div></div>`;

  const input = $('#dictQuery', el);
  const result = $('#dictResult', el);
  const recentCard = $('#dictRecent', el);
  const recentItems = $('#dictRecentItems', el);
  const renderRecent = () => {
    recentCard.style.display = recent.length ? '' : 'none';
    recentItems.innerHTML = recent.map((word) => `<button class="chip" data-recent="${esc(word)}">${esc(word)}</button>`).join('');
    $$('[data-recent]', recentItems).forEach((b) => (b.onclick = () => { input.value = b.dataset.recent; search(); }));
  };
  const remember = (word) => {
    recent = [word, ...recent.filter((x) => x.toLowerCase() !== word.toLowerCase())].slice(0, 8);
    localStorage.setItem('dictionaryRecent', JSON.stringify(recent));
    renderRecent();
  };
  const search = async () => {
    const word = input.value.trim();
    if (!word) { toast("So'z yoki ibora kiriting"); input.focus(); return; }
    result.innerHTML = '<div class="card muted center">Izlanmoqda…</div>';
    try {
      const entry = await api('/dictionary', { method: 'POST', body: { word } });
      remember(entry.word || word);
      result.innerHTML = `
        <div class="card accent">
          <div class="flex between"><h2 class="mb0">${esc(entry.word || word)}</h2><button class="say" id="dictSpeak">${icon('volume')}</button></div>
          ${entry.phonetic ? `<p class="muted small">${esc(entry.phonetic)}</p>` : ''}
          ${entry.partOfSpeech ? `<span class="badge">${esc(entry.partOfSpeech)}</span>` : ''}
          ${entry.translations?.length ? `<h3 class="mt">Tarjima</h3><div class="tagline">${entry.translations.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
          ${entry.definition ? `<p class="mt"><b>Izoh:</b> ${esc(entry.definition)}</p>` : ''}
          ${entry.synonyms?.length ? `<h3>Sinonimlar</h3><div class="tagline">${entry.synonyms.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
          ${entry.examples?.length ? `<h3>Misollar</h3>${entry.examples.map((e) => `<div class="phrase" style="align-items:flex-start"><span><b>${esc(e.english)}</b><br><span class="muted small">${esc(e.uzbek)}</span></span></div>`).join('')}` : ''}
        </div>`;
      $('#dictSpeak', result).onclick = () => speak(entry.word || word);
    } catch (e) {
      result.innerHTML = `<div class="card"><p class="muted">${esc(e.message)}</p></div>`;
    }
  };
  $('#dictSearch', el).onclick = search;
  input.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
  renderRecent();
};

/* ---------- Erkin AI suhbat ---------- */
Views.chat = (el) => {
  const history = JSON.parse(sessionStorage.getItem('aiChat') || '[]');
  const level = { 'IELTS': S.me?.goal?.target >= '7' ? 'B2' : 'B1', 'CEFR': 'B1' }[S.me?.goal?.exam] || 'B1';
  el.innerHTML = `${header('Erkin AI suhbat', `Daraja: ${level} · ingliz tilida gaplashing`)}
    ${!S.aiEnabled ? '<div class="notice">AI hali ulanmagan. Admin botda /admin orqali Gemini kalitini qo‘shishi kerak.</div>' : ''}
    <div class="card"><div class="chat chat-full" id="chat"></div>
      <div class="composer">
        <textarea class="textarea" id="m" rows="1" placeholder="Type in English..."></textarea>
        ${SR ? `<button class="icon-btn" id="mic">${icon('mic')}</button>` : '<span></span>'}
        <button class="icon-btn primary" id="send">${icon('send')}</button>
      </div>
      <button class="btn ghost sm mt" id="clear">${icon('rotate')}Yangi suhbat</button>
    </div>`;
  const chat = $('#chat', el), m = $('#m', el);
  const draw = () => {
    chat.innerHTML = (history.length ? history : [{ role: 'assistant', text: "Hi! 👋 I'm your speaking partner. What would you like to talk about today? Your hobbies, your city, or maybe your exam preparation?" }])
      .map((x) => {
        const [main, ...tip] = x.text.split('\n💡 ');
        return `<div class="msg ${x.role === 'user' ? 'me' : ''}">${esc(main)}${tip.length ? `<span class="tip">💡 ${esc(tip.join(' '))}</span>` : ''}${x.role === 'assistant' ? ` <button class="say" style="display:inline-grid;width:28px;height:28px;vertical-align:middle" data-say="${esc(main)}">${icon('volume')}</button>` : ''}</div>`;
      }).join('');
    $$('[data-say]', chat).forEach((b) => (b.onclick = () => speak(b.dataset.say)));
    chat.scrollTop = chat.scrollHeight;
  };
  async function send() {
    const t = m.value.trim(); if (!t) return;
    mic?.stop();
    m.value = ''; history.push({ role: 'user', text: t }); draw();
    chat.insertAdjacentHTML('beforeend', '<div class="msg sys" id="typing">yozmoqda…</div>'); chat.scrollTop = chat.scrollHeight;
    try {
      const r = await api('/chat', { method: 'POST', body: { history, level } });
      history.push({ role: 'assistant', text: r.text });
      sessionStorage.setItem('aiChat', JSON.stringify(history.slice(-30)));
    } catch (e) { toast(e.message); }
    draw();
  }
  const mic = SR ? createMic({ onText: (t) => (m.value = t), onState: (s) => $('#mic', el).classList.toggle('rec', s !== 'idle') }) : null;
  if (mic) { $('#mic', el).onclick = () => (mic.active ? mic.stop() : mic.start(m.value)); onLeave(() => mic.stop()); }
  $('#send', el).onclick = send;
  m.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  $('#clear', el).onclick = () => { history.length = 0; sessionStorage.removeItem('aiChat'); draw(); };
  draw();
};

/* ---------- Bosh sahifa ---------- */
Views.home = (el) => {
  const me = S.me;
  const dailyDone = 0;
  const hist = me.history || [];
  el.innerHTML = `
    <div class="home-top">
      <div class="brand-pill"><b>${esc(S.center || 'FULL IELTS')}</b><span>${esc(me.goal?.target || '8.0')}+</span></div>
      <button class="theme-pill" id="roomHistory" aria-label="Xonalar">${icon('clock')}</button>
      <button class="profile-pill" data-profile><span>${esc(me.firstName)}</span>${avatar(me.firstName, me.photo)}</button>
    </div>
    <div class="stats">
      <div class="stat">${icon('flame')}<b>${me.streak || 0}</b><span>kunlik streak</span></div>
      <div class="stat">${icon('star')}<b>${me.xp || 0}</b><span>XP</span></div>
      <div class="stat">${icon('target')}<b>${me.avgBand ?? '—'}</b><span>o‘rtacha band</span></div>
    </div>
    <button class="hero" id="daily"><span><small>Bugungi vazifa</small><b>Kunlik savollar (${S.daily.length} ta)</b></span><span class="bubble">${icon('mic')}</span></button>
    <div class="card">
      <div class="flex between"><h3 class="mb0">🎯 Maqsad: ${esc(me.goal?.exam)} ${esc(me.goal?.target)}</h3><button class="chip" id="edit">${icon('pen').replace('<svg', '<svg width="14" height="14"')}</button></div>
      ${hist.length ? `<div class="spark mt">${hist.map((h) => `<i style="height:${Math.max(8, (h.band / 9) * 100)}%" title="${h.band}"></i>`).join('')}</div><p class="muted small mb0" style="margin:8px 0 0">Oxirgi ${hist.length} ta natija</p>`
      : '<p class="muted small mb0" style="margin:10px 0 0">Hali natija yo‘q. Birinchi javobingizni bering!</p>'}
    </div>
    <div class="tiles">
      <button class="tile" data-go="practice">${icon('bot')}AI Examiner</button>
      <button class="tile" data-go="exam">${icon('timer')}Real Exam</button>
      <button class="tile" data-go="rooms">${icon('key')}Xonalar</button>
      <button class="tile" data-go="chat">${icon('chat')}AI suhbat</button>
    </div>
    <div class="list"><div class="label">O‘rganish</div>
      ${rowItem('cap', 'Speaking darslari', 'Har bir qism uchun qoliplar', 'data-go="lessons"')}
      ${rowItem('book', 'So‘zlar', `${me.wordsKnown || 0} / ${S.content.words.length} o‘rganildi`, 'data-tab="words"')}
      ${rowItem('trophy', 'Reyting', me.rank ? `Siz ${me.rank}-o‘rindasiz` : 'XP to‘plang va reytingga kiring', 'data-tab="rating"')}
    </div>`;
  void dailyDone;
  $('#roomHistory', el).onclick = () => go('roomHistory');
  $('[data-profile]', el).onclick = () => setTab('profile');
  $('#daily', el).onclick = () => openPersonalDaily();
  $('#edit', el).onclick = () => setTab('profile');
  $$('[data-go]', el).forEach((b) => (b.onclick = () => { S.tab = 'speaking'; S.stacks.speaking = [{ view: 'speaking', params: {} }, { view: b.dataset.go, params: {} }]; render(); }));
  $$('[data-tab]', el).forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));
};

Views.roomHistory = (el) => {
  el.innerHTML = `${header('Xonalar', 'Oxirgi kirilgan va davom etayotgan xonalar')}
    <div class="card"><h3>Oxirgi kirilgan xonalar</h3><div id="recentRooms"></div></div>
    <div class="card"><h3>Yopilgan xonalar</h3><div id="closedRooms">Yuklanmoqda…</div></div>
    ${S.me.isAdmin ? '<div class="card"><h3>Davom etayotgan xonalar</h3><div id="activeRooms">Yuklanmoqda…</div></div>' : ''}`;

  const recent = recentRooms();
  $('#recentRooms', el).innerHTML = recent.length
    ? recent.map((code) => `<button class="btn ghost sm mt" data-recent-room="${esc(code)}">${esc(code)}</button>`).join('')
    : '<p class="muted small mb0">Hali kirilgan xona yo‘q.</p>';
  $$('[data-recent-room]', el).forEach((b) => (b.onclick = () => go('room', { code: b.dataset.recentRoom })));

  api('/rooms/history/closed').then(({ rooms }) => {
    $('#closedRooms', el).innerHTML = rooms.length
      ? rooms.map((r) => `<button class="btn ghost sm mt" data-closed-room="${esc(r.code)}"><b>${esc(r.name)}</b><br><span class="small muted">${esc(r.code)} · ${S.me.isAdmin ? `${r.members} kishi` : 'Yopilgan'}</span></button>`).join('')
      : '<p class="muted small mb0">Yopilgan xona yo‘q.</p>';
    $$('[data-closed-room]', el).forEach((b) => (b.onclick = () => go('room', { code: b.dataset.closedRoom })));
  }).catch((e) => { $('#closedRooms', el).innerHTML = `<p class="muted small">${esc(e.message)}</p>`; });

  if (S.me.isAdmin) {
    api('/rooms/admin/active').then(({ rooms }) => {
      $('#activeRooms', el).innerHTML = rooms.length
        ? rooms.map((r) => `<button class="btn ghost sm mt" data-active-room="${esc(r.code)}"><b>${esc(r.name)}</b><br><span class="small muted">${esc(r.code)} · ${r.members} kishi</span></button>`).join('')
        : '<p class="muted small mb0">Hozir davom etayotgan xona yo‘q.</p>';
      $$('[data-active-room]', el).forEach((b) => (b.onclick = () => go('room', { code: b.dataset.activeRoom })));
    }).catch((e) => { $('#activeRooms', el).innerHTML = `<p class="muted small">${esc(e.message)}</p>`; });
  }
};

/* ---------- So'zlar ---------- */
Views.words = (el) => {
  let mode = 'learn', idx = 0;
  const words = S.content.words;
  const status = (w) => S.me.words?.[w.id];
  el.innerHTML = `${header('So‘zlar', ' ')}<div class="seg" id="wm"><button data-m="learn" class="on">O‘rganish</button><button data-m="list">Ro‘yxat</button></div><div id="wb"></div>`;
  const box = $('#wb', el);
  const updSub = () => { const k = words.filter((w) => status(w) === 'known').length; $('.head p', el).textContent = `${k} / ${words.length} so‘z o‘rganildi`; };
  function deck() { return words.filter((w) => status(w) !== 'known'); }
  async function mark(w, st) {
    haptic(st === 'known' ? 'medium' : 'light');
    try { const r = await api(`/words/${w.id}`, { method: 'POST', body: { status: st } }); S.me.words = r.words; S.me.xp = r.xp; } catch (e) { toast(e.message); }
    updSub();
  }
  function drawLearn() {
    const d = deck();
    if (!d.length) { box.innerHTML = `<div class="card center"><h2>🎉 Barakalla!</h2><p class="muted">Barcha so‘zlarni o‘rgandingiz.</p></div>`; return; }
    const w = d[idx % d.length];
    box.innerHTML = `
      <div class="bar" style="margin-bottom:14px"><i style="width:${((words.length - d.length) / words.length) * 100}%"></i></div>
      <div class="flash" id="fl"><div class="flash-inner">
        <div class="face"><span class="badge or">${esc(w.level)}</span><div class="w mt">${esc(w.word)}</div><p class="muted small">Tarjimani ko‘rish uchun bosing</p></div>
        <div class="face back"><div class="w" style="font-size:26px">${esc(w.uz)}</div><div class="ex">“${esc(w.example)}”</div></div>
      </div></div>
      <div class="row-auto" style="grid-template-columns:auto minmax(0,1fr) minmax(0,1fr)">
        <button class="icon-btn" id="say">${icon('volume')}</button>
        <button class="btn ghost sm" id="again">${icon('rotate')}Takrorlash</button>
        <button class="btn green sm" id="know">${icon('check')}Bilaman</button>
      </div>`;
    $('#fl', box).onclick = () => { $('#fl', box).classList.toggle('flip'); haptic(); };
    $('#say', box).onclick = () => speak(`${w.word}. ${w.example}`, 0.85);
    $('#again', box).onclick = () => { mark(w, 'learning'); idx++; drawLearn(); };
    $('#know', box).onclick = () => { mark(w, 'known').then(() => { S.me.words[w.id] = 'known'; drawLearn(); }); };
  }
  function drawList() {
    box.innerHTML = `<div class="list">${words.map((w) => `<div class="row" style="cursor:default"><span class="tx"><b>${esc(w.word)} <span class="badge" style="display:inline;margin-left:6px">${w.level}</span></b><span>${esc(w.uz)}</span></span>
      <button class="say" data-say="${esc(w.word)}">${icon('volume')}</button>${status(w) === 'known' ? `<span class="badge on">✓</span>` : ''}</div>`).join('')}</div>`;
    $$('[data-say]', box).forEach((b) => (b.onclick = () => speak(b.dataset.say, 0.85)));
  }
  $$('#wm button', el).forEach((b) => (b.onclick = () => { mode = b.dataset.m; $$('#wm button', el).forEach((x) => x.classList.toggle('on', x === b)); mode === 'learn' ? drawLearn() : drawList(); }));
  updSub(); drawLearn();
};

/* ---------- Reyting ---------- */
Views.rating = (el) => {
  el.innerHTML = `${header('Reyting', 'XP bo‘yicha eng faol o‘quvchilar', false)}<div id="rb"></div>`;
  withLoad(async () => {
    const { top, me } = await api('/leaderboard');
    S.me = me;
    const [a, b, c] = top;
    const pod = (u, cls, medal) => (u ? `<div class="${cls}">${avatar(u.name, u.photo)}<b>${medal} ${esc(u.name)}</b><span>${u.xp} XP</span></div>` : '<div style="visibility:hidden"></div>');
    $('#rb', el).innerHTML = `
      ${top.length ? `<div class="podium">${pod(b, '', '🥈')}${pod(a, 'first', '🥇')}${pod(c, '', '🥉')}</div>` : ''}
      <div class="card flex" style="gap:14px">${avatar(me.firstName, me.photo)}<div style="flex:1"><b>Sizning o‘rningiz</b><div class="muted small">${me.rank ? `${me.rank}-o‘rin` : 'Hali reytingda emassiz'} · 🔥 ${me.streak} kun</div></div><b style="color:var(--orange-2);font-size:20px">${me.xp} XP</b></div>
      <div class="list">${top.slice(3).map((u) => `<div class="lb-row ${u.isMe ? 'me' : ''}"><span class="pos">${u.rank}</span>${avatar(u.name, u.photo)}<span class="nm">${esc(u.name)}</span><span class="xp">${u.xp}</span></div>`).join('') || (top.length <= 3 ? '' : '')}
      ${!top.length ? '<div class="empty">Reyting bo‘sh — birinchi bo‘ling! 🚀</div>' : ''}</div>
      <div class="card small muted"><b style="color:var(--text)">XP qanday yig‘iladi?</b><br>🎙 Javob baholash: +10…28 XP<br>📝 Mock exam: +50…95 XP<br>📚 Yangi so‘z: +2 XP<br>💬 AI suhbat: +1 XP</div>`;
  });
};

/* ---------- Profil ---------- */
Views.profile = (el) => {
  const me = S.me;
  el.innerHTML = `
    <div class="card center" style="padding-top:26px">
      <div style="display:flex;justify-content:center">${avatar(me.firstName, me.photo).replace('class="avatar"', 'class="avatar" style="width:84px;height:84px;font-size:32px"')}</div>
      <h2 style="margin:12px 0 2px">${esc(me.firstName)}</h2>
      <p class="muted mb0" style="margin:0">${me.username ? '@' + esc(me.username) : ''}</p>
    </div>
    <div class="stats">
      <div class="stat">${icon('star')}<b>${me.xp}</b><span>XP</span></div>
      <div class="stat">${icon('trophy')}<b>${me.rank || '—'}</b><span>o‘rin</span></div>
      <div class="stat">${icon('flame')}<b>${me.streak}</b><span>streak</span></div>
      <div class="stat">${icon('mic')}<b>${me.attempts}</b><span>javoblar</span></div>
      <div class="stat">${icon('timer')}<b>${me.exams}</b><span>mock exam</span></div>
      <div class="stat">${icon('book')}<b>${me.wordsKnown}</b><span>so‘zlar</span></div>
    </div>
    <div class="card">
      <h3>🎯 Maqsadim</h3>
      <div class="seg" id="ge"><button data-e="IELTS">IELTS</button><button data-e="CEFR">CEFR</button></div>
      <div class="chips" id="gt"></div>
      <button class="btn primary sm" id="save">Saqlash</button>
    </div>
    <div class="card small muted">
      <b style="color:var(--text)">🎙 Mikrofon ishlamayaptimi?</b><br>
      Telegram → Sozlamalar → Maxfiylik → Mikrofon ruxsatini yoqing. Ba’zi telefonlarda ovoz matnga o‘girilmaydi — unda javobni yozib kiriting, audio esa botga saqlanadi.
    </div>`;
  let goal = { ...me.goal };
  const targets = { IELTS: ['5.5', '6.0', '6.5', '7.0', '7.5', '8.0'], CEFR: ['B1', 'B2', 'C1'] };
  const draw = () => {
    $$('#ge button', el).forEach((b) => b.classList.toggle('on', b.dataset.e === goal.exam));
    $('#gt', el).innerHTML = targets[goal.exam].map((t) => `<button class="chip ${goal.target === t ? 'on' : ''}" data-t="${t}">${t}</button>`).join('');
    $$('#gt .chip', el).forEach((c) => (c.onclick = () => { goal.target = c.dataset.t; draw(); }));
  };
  $$('#ge button', el).forEach((b) => (b.onclick = () => { goal.exam = b.dataset.e; if (!targets[goal.exam].includes(goal.target)) goal.target = targets[goal.exam][1]; draw(); }));
  $('#save', el).onclick = () => withLoad(async () => { S.me = await api('/me', { method: 'PUT', body: { goal } }); toast('✅ Saqlandi'); notifyH(); });
  draw();
};

/* ================================================================
   START
   ================================================================ */
async function boot() {
  if (tg) {
    tg.ready(); tg.expand();
    try { tg.setHeaderColor('#131417'); tg.setBackgroundColor('#131417'); tg.setBottomBarColor?.('#18191c'); } catch {}
    try { tg.disableVerticalSwipes?.(); } catch {}
  }
  loading(true);
  try {
    const d = await api('/bootstrap');
    Object.assign(S, { me: d.me, content: d.content, center: d.center, aiEnabled: d.aiEnabled, botUsername: d.botUsername, daily: d.daily });
  } catch (e) {
    loading(false);
    $('#appBoot')?.remove();
    $('#screen').innerHTML = `<div class="card center" style="margin-top:30vh"><h2>😔 Ochib bo‘lmadi</h2><p class="muted">${esc(e.message)}</p><p class="muted small">Ilovani Telegram bot orqali oching.</p></div>`;
    $('#tabbar').style.display = 'none';
    return;
  }
  loading(false);
  $('#appBoot')?.remove();

  const url = new URLSearchParams(location.search);
  const sp = tg?.initDataUnsafe?.start_param || '';
  const roomCode = (url.get('room') || (sp.startsWith('room_') ? sp.slice(5) : '')).toUpperCase();
  const tab = url.get('tab');
  const referrerId = url.get('ref') || (sp.startsWith('ref_') ? sp.slice(4) : '');
  if (referrerId) {
    try { await api('/referral/claim', { method: 'POST', body: { referrer: referrerId } }); } catch {}
  }

  if (S.me.subscription && !S.me.subscription.active) {
    const shareUrl = S.botUsername
      ? `https://t.me/${S.botUsername}?start=ref_${S.me.id}`
      : location.origin + '/?ref=' + encodeURIComponent(S.me.id);
    $('#tabbar').style.display = 'none';
    $('#screen').innerHTML = `
      <div class="card center" style="margin-top:18vh">
        <h2>VIP tarif talab qilinadi</h2>
        <p>3 kunlik tekin trial tugadi. VIP narxi: <b>20 000 so‘m</b>.</p>
        <p>To‘lov uchun Telegram’da <b>@uzz_513</b> ga yozing.</p>
        <a class="btn primary" href="https://t.me/uzz_513" target="_blank" rel="noopener">To‘lov uchun yozish</a>
        <hr style="border-color:var(--line);margin:18px 0">
        <p class="muted small">Yoki 4 do‘stni taklif qiling, do‘stlaringiz mini appni ochishi bilan sizga 30 kunlik VIP beriladi.</p>
        <button class="btn ghost" id="inviteFriends">Do‘stlarni taklif qilish</button>
      </div>`;
    $('#inviteFriends').onclick = () => {
      const text = `FULL IELTS BOTni sinab ko‘ring!`;
      const share = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
      tg?.openTelegramLink ? tg.openTelegramLink(share) : window.open(share, '_blank');
    };
    return;
  }

  if (!S.me.displayName) {
    const modal = $('#nameModal');
    const input = $('#displayNameInput');
    input.value = S.me.firstName || '';
    modal.hidden = false;
    input.focus();
    await new Promise((resolve) => {
      const close = () => { modal.hidden = true; resolve(); };
      $('#displayNameLater').onclick = close;
      $('#displayNameSave').onclick = async () => {
        const name = input.value.trim();
        if (!name) { input.focus(); toast('Ism kiriting'); return; }
        try {
          S.me = await api('/me', { method: 'PUT', body: { displayName: name } });
          close();
        } catch (e) { toast(e.message); }
      };
      input.onkeydown = (e) => { if (e.key === 'Enter') $('#displayNameSave').click(); };
    });
  }

  if (roomCode) {
    S.tab = 'speaking';
    S.stacks.speaking = [{ view: 'speaking', params: {} }, { view: 'rooms', params: {} }];
    try {
      await api(`/rooms/${roomCode}/join`, { method: 'POST' });
      S.stacks.speaking.push({ view: 'room', params: { code: roomCode } });
    } catch (e) { toast(e.message); }
    render();
  } else if (tab && S.stacks[tab]) {
    setTab(tab);
  } else {
    setTab('home');
  }
}
boot();
})();

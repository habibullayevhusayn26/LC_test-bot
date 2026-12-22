// Mini app uchun HTTP API + statik fayllar
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { WebSocketServer, WebSocket } from 'ws';
import { AccessToken } from 'livekit-server-sdk';
import { InputFile, InlineKeyboard } from 'grammy';
import { verifyInitData } from './auth.js';
import * as db from './db.js';
import * as ai from './ai.js';
import * as roomsMod from './rooms.js';
import { QUESTIONS, EXAM_FORMATS, dailySet } from './questions.js';
import { WORDS, PHRASES, LESSONS, SAMPLES, PRONUNCIATION } from './content.js';
import { settings, isAdmin } from './settings.js';

const aiUsage = new Map(); // userId -> { day, n }

function aiQuota(u) {
  const limit = settings().aiDailyLimit;
  const day = new Date().toISOString().slice(0, 10);
  let rec = aiUsage.get(u.id);
  if (!rec || rec.day !== day) aiUsage.set(u.id, (rec = { day, n: 0 }));
  if (rec.n >= limit) return false;
  rec.n++;
  return true;
}

// async handler xatolarini express'ga uzatish
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function createServer(app, bot, { botUsername, webappUrl, httpServer } = {}) {
  const BOT_TOKEN = process.env.BOT_TOKEN;
  const DEV = process.env.DEV_MODE === 'true';
  const WEBAPP_URL = webappUrl;

  app.disable('x-powered-by');

  // Har bir deploy'da CSS/JS manziliga versiya qo'shamiz (?v=...), shunda Telegram eski keshni ishlatmaydi
  const VERSION = (process.env.RENDER_GIT_COMMIT || String(Date.now())).slice(0, 12);
  const indexHtml = fs.readFileSync(path.resolve('public/index.html'), 'utf8')
    .replace(/(href|src)="\/(styles\.css|app\.js)"/g, `$1="/$2?v=${VERSION}"`);
  const sendIndex = (req, res) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.type('html').send(indexHtml);
  };
  app.get(['/', '/index.html'], sendIndex);

  app.use(express.static(path.resolve('public'), {
    index: false,
    setHeaders: (res, p) => {
      // Versiyali fayllar uzoq keshlanadi, versiyasizlari har safar tekshiriladi
      res.setHeader('Cache-Control', /[?&]v=/.test(res.req.originalUrl) ? 'public, max-age=31536000, immutable' : 'no-cache');
    },
  }));

  app.get('/tts', h(async (req, res) => {
    const text = String(req.query.text || '').trim().slice(0, 500);
    if (!text) return res.status(400).json({ error: 'Matn topilmadi' });
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&ttsspeed=1&q=${encodeURIComponent(text)}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Referer: 'https://translate.google.com/',
        Accept: 'audio/*',
      },
    });
    if (!response.ok) {
      const fallbackUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=gtx&ttsspeed=1&q=${encodeURIComponent(text)}`;
      const fallback = await fetch(fallbackUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://translate.google.com/' },
      });
      if (!fallback.ok) return res.status(502).json({ error: 'Ovozli o‘qish xizmatidan javob olinmadi' });
      res.set({ 'Content-Type': fallback.headers.get('content-type') || 'audio/mpeg', 'Cache-Control': 'private, max-age=3600' });
      return res.end(Buffer.from(await fallback.arrayBuffer()));
    }
    res.set({ 'Content-Type': response.headers.get('content-type') || 'audio/mpeg', 'Cache-Control': 'private, max-age=3600' });
    res.end(Buffer.from(await response.arrayBuffer()));
  }));
  app.get('/vendor/livekit-client.umd.js', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(path.resolve('node_modules/livekit-client/dist/livekit-client.umd.js'));
  });

  // --- Auth ---
  const auth = h(async (req, res, next) => {
    const initData = req.get('x-telegram-init-data');
    let parsed = verifyInitData(initData, BOT_TOKEN);
    if (!parsed && DEV && !initData) {
      const devId = req.get('x-dev-user') || '1';
      parsed = { user: { id: Number(devId), first_name: `Test ${devId}`, username: `test${devId}` } };
    }
    if (!parsed?.user) return res.status(401).json({ error: 'Telegram orqali oching' });
    req.user = await db.upsertUser(parsed.user);
    if (req.user.blocked) await db.setBlocked(req.user.id, false); // appni ochgan bo'lsa — botni qayta yoqqan
    req.startParam = parsed.startParam;
    next();
  });

  const api = express.Router();
  api.use(express.json({ limit: '200kb' }));
  api.use(auth);

  api.use((req, res, next) => {
    const publicPaths = ['/bootstrap', '/me', '/referral/claim'];
    if (publicPaths.includes(req.path) || isAdmin(req.user.id)) return next();
    const sub = db.subscriptionStatus(req.user);
    if (sub.active) return next();
    return res.status(402).json({
      error: 'VIP tarif talab qilinadi',
      code: 'SUBSCRIPTION_REQUIRED',
      payment: { price: 20000, currency: 'UZS', contact: '@uzz_513' },
      referralRequired: 4,
    });
  });

  const aiGuard = (req, res, next) =>
    aiQuota(req.user) ? next() : res.status(429).json({ error: `Bugungi AI limiti tugadi (${settings().aiDailyLimit} ta). Ertaga qayta urinib ko'ring.` });

  const me = async (u) => ({
    id: u.id, firstName: u.displayName || u.firstName, displayName: u.displayName || '', username: u.username, photo: u.photo, xp: u.xp, isAdmin: isAdmin(u.id),
    streak: u.lastActive === new Date().toISOString().slice(0, 10) || u.lastActive === new Date(Date.now() - 864e5).toISOString().slice(0, 10) ? u.streak : 0,
    goal: u.goal, words: u.words, partner: u.partner,
    subscription: db.subscriptionStatus(u),
    ...(await db.userStats(u)),
    rank: await db.rankOf(u),
  });

  api.post('/referral/claim', h(async (req, res) => {
    const referrerId = String(req.body?.referrer || '').trim();
    const result = await db.claimReferral(referrerId, req.user.id);
    res.json(result);
  }));

  api.get('/bootstrap', h(async (req, res) => {
    res.json({
      me: await me(req.user),
      center: settings().centerName,
      aiEnabled: ai.aiEnabled(),
      botUsername,
      startParam: req.startParam || null,
      daily: dailySet().map((q) => q.id),
      content: { questions: QUESTIONS, formats: EXAM_FORMATS, words: WORDS, phrases: PHRASES, lessons: LESSONS, samples: SAMPLES, pronunciation: PRONUNCIATION },
    });
  }));

  api.get('/me', h(async (req, res) => res.json(await me(req.user))));

  api.get('/voice/config', h(async (req, res) => {
    const stun = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }];
    let turn = [];
    if (process.env.TURN_SERVERS_JSON) {
      try {
        const parsed = JSON.parse(process.env.TURN_SERVERS_JSON);
        turn = Array.isArray(parsed) ? parsed : [];
      } catch {
        return res.status(500).json({ error: 'TURN_SERVERS_JSON noto‘g‘ri JSON' });
      }
    }
    res.json({ iceServers: [...stun, ...turn] });
  }));

  api.post('/livekit/token', h(async (req, res) => {
    const code = String(req.body?.room || '').trim().toUpperCase();
    const room = roomsMod.getRoom(code);
    if (!room || !room.members.some((m) => m.id === req.user.id)) {
      return res.status(404).json({ error: 'Xona topilmadi yoki siz xona ishtirokchisi emassiz' });
    }
    const url = process.env.LIVEKIT_URL;
    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    if (!url || !apiKey || !apiSecret) return res.status(500).json({ error: 'LiveKit sozlamalari serverda topilmadi' });

    const token = new AccessToken(apiKey, apiSecret, {
      identity: String(req.user.id),
      name: req.user.firstName || `User ${req.user.id}`,
      ttl: '6h',
    });
    token.addGrant({ roomJoin: true, room: code, canPublish: true, canSubscribe: true, canPublishData: true });
    res.json({ url, token: await token.toJwt() });
  }));

  api.put('/me', h(async (req, res) => {
    const { goal, displayName } = req.body || {};
    const fields = {};
    if (typeof displayName === 'string') {
      const cleanName = displayName.trim().slice(0, 40);
      if (cleanName) fields.displayName = cleanName;
    }
    if (goal) {
      fields.goal = { exam: goal.exam === 'CEFR' ? 'CEFR' : 'IELTS', target: String(goal.target || '').slice(0, 5) || req.user.goal?.target || '7.0' };
    }
    if (Object.keys(fields).length) await db.setFields(req.user, fields);
    res.json(await me(req.user));
  }));

  // --- Speaking ---
  api.post('/feedback', aiGuard, h(async (req, res) => {
    const { question, answer, part, exam, durationSec, questionId } = req.body || {};
    const text = String(answer || '').trim();
    if (text.split(/\s+/).length < 3) return res.status(400).json({ error: 'Javob juda qisqa — kamida bir necha gap ayting yoki yozing.' });
    const fb = await ai.evaluate({ question: String(question || '').slice(0, 500), answer: text.slice(0, 6000), part, exam, durationSec });
    const xp = 10 + Math.round(fb.band * 2);
    await db.addXp(req.user, xp);
    await db.addAttempt(req.user, { kind: 'practice', questionId: questionId || null, band: fb.band });
    res.json({ ...fb, xp });
  }));

  api.post('/exam/evaluate', aiGuard, h(async (req, res) => {
    const { exam, items } = req.body || {};
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: "Javoblar yo'q" });
    const clean = items.slice(0, 12).map((i) => ({ part: String(i.part), question: String(i.question || '').slice(0, 500), answer: String(i.answer || '').slice(0, 5000) }));
    const fb = await ai.evaluateExam({ exam: exam === 'CEFR' ? 'CEFR' : 'IELTS', items: clean });
    const xp = 50 + Math.round(fb.band * 5);
    await db.addXp(req.user, xp);
    await db.addAttempt(req.user, { kind: 'exam', exam, band: fb.band });
    res.json({ ...fb, xp });
  }));

  api.post('/question', aiGuard, h(async (req, res) => {
    const { exam, part, level, avoid } = req.body || {};
    const cleanExam = exam === 'CEFR' ? 'CEFR' : 'IELTS';
    const cleanPart = String(part || (cleanExam === 'IELTS' ? '1' : '1.1'));
    const avoided = new Set([
      ...(Array.isArray(avoid) ? avoid : []).map((text) => String(text || '').trim()).filter(Boolean),
      ...(await db.usedQuestionTexts()),
    ]);

    let out;
    for (let attempt = 0; attempt < 4; attempt++) {
      out = await ai.generateQuestion({ exam: cleanExam, part: cleanPart, level, avoid: [...avoided] });
      const question = String(out?.question || '').trim();
      if (question && await db.reserveQuestion({ userId: req.user.id, exam: cleanExam, part: cleanPart, text: question })) {
        return res.json(out);
      }
      if (question) avoided.add(question);
    }

    const bank = QUESTIONS.filter((q) => q.exam === cleanExam && q.part === cleanPart);
    for (const q of bank.sort(() => Math.random() - 0.5)) {
      if (await db.reserveQuestion({ userId: req.user.id, exam: cleanExam, part: cleanPart, text: q.text })) {
        return res.json({ question: q.text, cue: q.cue || [], source: 'bank' });
      }
    }
    return res.status(409).json({ error: 'Bu bo‘lim uchun mavjud yangi savollar tugadi.' });
  }));

  api.post('/questions/next', h(async (req, res) => {
    const exam = req.body?.exam === 'CEFR' ? 'CEFR' : 'IELTS';
    const part = String(req.body?.part || (exam === 'IELTS' ? '1' : '1.1'));
    const q = await db.reserveNextQuestion({ userId: req.user.id, exam, part, questions: QUESTIONS });
    if (!q) return res.status(409).json({ error: 'Bu bo‘lim uchun mavjud yangi savollar tugadi.' });
    res.json({ question: q.text, cue: q.cue || [], exam: q.exam, part: q.part, level: q.level, time: q.time, prep: q.prep, source: 'bank' });
  }));

  api.post('/questions/daily', aiGuard, h(async (req, res) => {
    const specs = [
      { exam: 'IELTS', part: '1' }, { exam: 'IELTS', part: '1' },
      { exam: 'CEFR', part: '1.1' }, { exam: 'CEFR', part: '1.2' },
      { exam: 'IELTS', part: '3' }, { exam: 'IELTS', part: '3' },
    ];
    const questions = [];
    for (const spec of specs) {
      let q = await db.reserveNextQuestion({ userId: req.user.id, ...spec, questions: QUESTIONS });
      if (!q && ai.aiEnabled()) {
        for (let attempt = 0; attempt < 4 && !q; attempt++) {
          const generated = await ai.generateQuestion({ exam: spec.exam, part: spec.part, level: spec.exam === 'IELTS' ? 'B2' : 'B1', avoid: questions.map((x) => x.text) });
          const text = String(generated?.question || '').trim();
          if (text && await db.reserveQuestion({ userId: req.user.id, exam: spec.exam, part: spec.part, text })) {
            q = { exam: spec.exam, part: spec.part, text, cue: generated.cue || [], level: spec.exam === 'IELTS' ? 'B2' : 'B1' };
          }
        }
      }
      if (q) questions.push({ id: `daily-${questions.length + 1}`, exam: q.exam, part: q.part, text: q.text, cue: q.cue || [], level: q.level, time: q.time || 60, prep: q.prep || 0 });
    }
    if (!questions.length) return res.status(409).json({ error: 'Yangi kunlik savollar topilmadi.' });
    res.json({ questions });
  }));

  api.post('/chat', aiGuard, h(async (req, res) => {
    const { history, level } = req.body || {};
    const out = await ai.chat({ history: Array.isArray(history) ? history : [], level: String(level || 'B1') });
    await db.addXp(req.user, 1);
    res.json(out);
  }));

  api.post('/dictionary', aiGuard, h(async (req, res) => {
    const word = String(req.body?.word || '').trim();
    if (!word) return res.status(400).json({ error: "So'z yoki ibora kiriting." });
    try {
      res.json(await ai.dictionary(word));
    } catch (e) {
      const message = String(e?.message || e);
      if (/503|UNAVAILABLE|high demand|overloaded|currently experiencing/i.test(message)) {
        return res.status(503).json({ error: 'AI lug‘at xizmati hozir band. 30–60 soniyadan keyin qayta urinib ko‘ring.' });
      }
      res.status(/AI limiti|AI lug/.test(message) ? 503 : 422).json({ error: message.slice(0, 300) });
    }
  }));

  // Ovozli javobni foydalanuvchining Telegram chatiga yuborish (qurilmada saqlanadi)
  api.post('/voice', express.raw({ type: ['audio/*', 'video/webm', 'application/octet-stream'], limit: '15mb' }), h(async (req, res) => {
    if (!req.body?.length) return res.status(400).json({ error: "Audio yo'q" });
    const ct = req.get('content-type') || '';
    const ext = ct.includes('mp4') ? 'm4a' : ct.includes('ogg') ? 'ogg' : 'webm';
    const caption = String(req.query.caption || '🎙 Speaking javobingiz').slice(0, 900);
    try {
      await bot.api.sendDocument(req.user.id, new InputFile(req.body, `speaking-${Date.now()}.${ext}`), { caption });
      res.json({ ok: true });
    } catch (e) {
      console.error('Audio yuborishda xato:', e.message);
      res.status(500).json({ error: "Botga yuborib bo'lmadi. Avval botga /start bosing." });
    }
  }));

  // --- So'zlar ---
  api.post('/words/:id', h(async (req, res) => {
    const id = req.params.id;
    if (!WORDS.some((w) => w.id === id)) return res.status(404).json({ error: "So'z topilmadi" });
    const status = req.body?.status === 'known' ? 'known' : 'learning';
    const wasKnown = req.user.words[id] === 'known';
    await db.setWord(req.user, id, status);
    if (status === 'known' && !wasKnown) await db.addXp(req.user, 2);
    res.json({ ok: true, words: req.user.words, xp: req.user.xp });
  }));

  // --- Reyting ---
  api.get('/leaderboard', h(async (req, res) => {
    const list = await db.leaderboard(50);
    const top = list.map((u, i) => ({ rank: i + 1, id: u.id, name: u.firstName, photo: u.photo, xp: u.xp, streak: u.streak, isMe: u.id === req.user.id }));
    res.json({ top, me: await me(req.user) });
  }));

  // --- Partner qidirish (18+) ---
  api.get('/partners', h(async (req, res) => {
    const list = (await db.partnersLooking(req.user.id, 15 * 60_000))
      .map((u) => ({ id: u.id, name: u.firstName, username: u.username, photo: u.photo, level: u.partner.level, goal: u.partner.goal, xp: u.xp }));
    res.json({ list, mine: req.user.partner });
  }));

  api.post('/partners/status', h(async (req, res) => {
    const { looking, level, goal, adult } = req.body || {};
    if (looking && !adult) return res.status(400).json({ error: 'Partner qidirish faqat 18 yoshdan katta foydalanuvchilar uchun.' });
    const partner = looking
      ? { looking: true, level: String(level || 'B1').slice(0, 4), goal: String(goal || 'IELTS').slice(0, 20), since: Date.now() }
      : null;
    await db.setFields(req.user, { partner });
    res.json({ ok: true, mine: partner });
  }));

  api.post('/partners/invite', h(async (req, res) => {
    const target = await db.getUser(req.body?.to);
    if (!target?.partner?.looking) return res.status(404).json({ error: 'Bu foydalanuvchi hozir partner qidirmayapti' });
    const room = roomsMod.createRoom(req.user, { type: 'free', name: `${req.user.firstName} & ${target.firstName}` });
    try {
      const kb = new InlineKeyboard().webApp('🎙 Xonaga kirish', `${WEBAPP_URL}/?room=${room.code}`);
      await bot.api.sendMessage(
        target.id,
        `👋 <b>${escapeHtml(req.user.firstName)}</b> sizni speaking mashqiga taklif qilmoqda!\nXona kodi: <code>${room.code}</code>`,
        { parse_mode: 'HTML', reply_markup: kb },
      );
      res.json({ ok: true, room: roomsMod.roomView(room, req.user.id) });
    } catch {
      res.status(500).json({ error: "Taklif yuborilmadi: foydalanuvchi botni bloklagan bo'lishi mumkin." });
    }
  }));

  // --- Xonalar (xotirada) ---
  api.get('/rooms/admin/active', h(async (req, res) => {
    if (!isAdmin(req.user.id)) return res.status(403).json({ error: 'Faqat adminlar uchun' });
    res.json({ rooms: roomsMod.activeRooms() });
  }));
  api.get('/rooms/history/closed', h(async (req, res) => {
    res.json({ rooms: roomsMod.closedRooms(req.user) });
  }));

  api.post('/rooms', (req, res) => {
    const room = roomsMod.createRoom(req.user, req.body || {});
    res.json(roomsMod.roomView(room, req.user.id));
  });

  api.post('/rooms/:code/join', (req, res) => {
    const room = roomsMod.joinRoom(req.params.code, req.user);
    if (!room) return res.status(404).json({ error: 'Bunday kodli xona topilmadi' });
    if (room.error) return res.status(400).json(room);
    res.json(roomsMod.roomView(room, req.user.id));
  });

  api.get('/rooms/:code', (req, res) => {
    const room = roomsMod.joinRoom(req.params.code, req.user); // heartbeat
    if (!room) return res.status(404).json({ error: 'Xona yopilgan' });
    if (room.error) return res.status(400).json(room);
    res.json(roomsMod.roomView(room, req.user.id));
  });

  api.post('/rooms/:code/action', (req, res) => {
    const out = roomsMod.roomAction(req.params.code, req.user, req.body || {});
    if (out.error) return res.status(400).json(out);
    if (out.left) return res.json(out);
    const room = roomsMod.getRoom(req.params.code);
    res.json(room ? roomsMod.roomView(room, req.user.id) : { left: true });
  });

  api.get('/rooms/:code/events', (req, res) => {
    const code = req.params.code.toUpperCase();
    const room = roomsMod.joinRoom(code, req.user);
    if (!room || room.error) return res.status(room?.error ? 400 : 404).json(room || { error: 'Xona topilmadi' });

    res.status(200);
    res.set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.flushHeaders?.();

    const send = (view) => {
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(view)}\n\n`);
    };
    const unsubscribe = roomsMod.subscribeRoom(code, req.user.id, send);
    if (!unsubscribe) return res.end();
    send(roomsMod.roomView(room, req.user.id));

    const keepAlive = setInterval(() => {
      if (!res.writableEnded) res.write(': keep-alive\n\n');
      const heartbeat = roomsMod.joinRoom(code, req.user);
      if (heartbeat) req.user.seenAt = Date.now();
    }, 15_000);
    res.on('close', () => {
      clearInterval(keepAlive);
      unsubscribe();
    });
  });

  api.use((req, res) => res.status(404).json({ error: 'Topilmadi' }));
  app.use('/api', api);
  app.get('/health', (req, res) => res.json({ ok: true, rooms: roomsMod.roomCount(), uptime: Math.round(process.uptime()) }));
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Server xatosi' });
  });

  if (httpServer) {
    const voiceWss = new WebSocketServer({ server: httpServer, path: '/voice' });
    const voiceRooms = new Map();

    voiceWss.on('connection', async (socket, req) => {
      try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const code = (url.searchParams.get('room') || '').toUpperCase();
        const initData = url.searchParams.get('initData');
        const devId = url.searchParams.get('dev');
        let parsed = verifyInitData(initData, BOT_TOKEN);
        if (!parsed && DEV && devId) parsed = { user: { id: Number(devId), first_name: `Test ${devId}` } };
        if (!parsed?.user) return socket.close(4001, 'Auth required');
        const user = await db.upsertUser(parsed.user);
        const room = roomsMod.joinRoom(code, user);
        if (!room || room.error) return socket.close(4404, room?.error || 'Room not found');

        if (!voiceRooms.has(code)) voiceRooms.set(code, new Map());
        const peers = voiceRooms.get(code);
        const existing = peers.get(String(user.id));
        if (existing?.readyState === WebSocket.OPEN) existing.close();
        peers.set(String(user.id), socket);
        socket.userId = String(user.id);
        socket.roomCode = code;

        const relay = (message) => {
          if (message.to) {
            const peer = peers.get(String(message.to));
            if (peer?.readyState === WebSocket.OPEN) peer.send(JSON.stringify(message));
            return;
          }
          for (const [peerId, peer] of peers) {
            if (peerId !== socket.userId && peer.readyState === WebSocket.OPEN) peer.send(JSON.stringify(message));
          }
        };
        socket.on('message', (raw) => {
          let message;
          try { message = JSON.parse(raw.toString()); } catch { return; }
          if (!['offer', 'answer', 'ice', 'mute'].includes(message.type)) return;
          relay({ ...message, from: socket.userId });
        });
        socket.on('close', () => {
          peers.delete(socket.userId);
          relay({ type: 'peer-left', from: socket.userId });
          if (!peers.size) voiceRooms.delete(code);
        });

        relay({ type: 'peer-joined', from: socket.userId });

        socket.send(JSON.stringify({
          type: 'voice-ready',
          selfId: socket.userId,
          peerIds: [...peers.keys()].filter((id) => id !== socket.userId),
        }));
      } catch (e) {
        console.error('Voice websocket error:', e);
        socket.close(1011, 'Voice connection failed');
      }
    });
  }
  return app;
}

export const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

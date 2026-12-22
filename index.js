import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import { createServer as createHttpServer } from 'node:http';
import { webhookCallback } from 'grammy';
import { createBot, setupBot } from './src/bot.js';
import { createServer } from './src/server.js';
import { connectDb, closeDb } from './src/db.js';
import { initSettings } from './src/settings.js';
import { PORT, PUBLIC_URL, WEBAPP_URL, USE_WEBHOOK } from './src/config.js';

if (!process.env.BOT_TOKEN) {
  console.error('❌ BOT_TOKEN topilmadi. .env.example dan nusxa olib .env yarating (Renderda: Environment bo\'limi).');
  process.exit(1);
}

await connectDb();
await initSettings();
(await import('./src/ai.js')).logAiStatus();

const bot = createBot();
try {
  await bot.init();
  await setupBot(bot);
} catch (e) {
  console.error("❌ Bot tokeni noto'g'ri yoki Telegram'ga ulanib bo'lmadi:", e.message);
  process.exit(1);
}
const botUsername = bot.botInfo.username;

const app = express();

// --- Webhook (Render) ---
// Render bepul tarifi 15 daqiqa harakatsizlikdan keyin "uxlaydi".
// Webhookda Telegram xabari kelganda server o'zi uyg'onadi (long polling esa o'lib qoladi).
const secret = crypto.createHash('sha256').update(process.env.BOT_TOKEN).digest('hex');
const hookPath = `/tg/${secret.slice(0, 24)}`;
if (USE_WEBHOOK) {
  app.post(hookPath, express.json({ limit: '1mb' }), webhookCallback(bot, 'express', {
    secretToken: secret.slice(0, 64),
    onTimeout: 'return',
    timeoutMilliseconds: 9000,
  }));
}

const httpServer = createHttpServer(app);
createServer(app, bot, { botUsername, webappUrl: WEBAPP_URL, httpServer });

const server = httpServer.listen(PORT, async () => {
  console.log(`🌐 Server: http://localhost:${PORT}`);
  console.log(`🔗 Mini app URL: ${WEBAPP_URL || '(sozlanmagan!)'}`);

  // Render bepul rejada 15 daqiqalik uyqudan oldin ichki trafik yuboramiz.
  // Bu 10 daqiqada bir so'rov bo'lib, ishga tushgach dastur uyg'oq qolishini yordam beradi.
  if (PUBLIC_URL) {
    const keepAlive = async () => {
      try { await fetch(`${PUBLIC_URL}/health`, { headers: { 'User-Agent': 'render-keepalive' } }); }
      catch (e) { console.warn('Keep-alive xatosi:', e.message); }
    };
    setInterval(keepAlive, 10 * 60_000).unref();
  }

  if (USE_WEBHOOK) {
    if (!PUBLIC_URL.startsWith('https://')) {
      console.error('❌ Webhook uchun https:// manzil kerak (WEBAPP_URL yoki RENDER_EXTERNAL_URL).');
      process.exit(1);
    }
    await bot.api.setWebhook(PUBLIC_URL + hookPath, {
      secret_token: secret.slice(0, 64),
      allowed_updates: ['message', 'callback_query'],
    });
    console.log(`🤖 @${botUsername} webhook rejimida ishlamoqda`);
  } else {
    await bot.api.deleteWebhook();
    bot.start({ onStart: () => console.log(`🤖 @${botUsername} long polling rejimida ishlamoqda`) });
  }
});

const stop = async () => {
  if (!USE_WEBHOOK) await bot.stop();
  server.close();
  await closeDb();
  process.exit(0);
};
process.once('SIGINT', stop);
process.once('SIGTERM', stop);

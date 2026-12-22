// Bot ichidagi admin panel: /admin
import { InlineKeyboard, GrammyError } from 'grammy';
import * as db from './db.js';
import * as ai from './ai.js';
import { roomCount } from './rooms.js';
import {
  settings, updateSettings, isAdmin, isOwner, addGeminiKeys, removeGeminiKey, addAdmin, removeAdmin, maskKey,
} from './settings.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tm = (ms) => new Date(ms).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

// Admin javobini kutish holati: adminId -> { type, chatId, msgId }
const waiting = new Map();

const PROVIDERS = { gemini: 'Gemini', anthropic: 'Claude', off: "O'chiq" };

/* ---------------- Ekranlar ---------------- */
async function homeScreen(viewerId) {
  const s = settings();
  const owner = isOwner(viewerId);
  const st = await db.globalStats();
  const keys = ai.geminiKeyReport();
  const cnt = (x) => keys.filter((k) => k.status === x).length;
  const text =
    `🛠 <b>Admin panel</b> — ${esc(s.centerName)}\n\n` +
    `👥 Foydalanuvchilar: <b>${st.users}</b> (bugun faol: ${st.activeToday})\n` +
    `🎙 Javoblar: bugun <b>${st.attemptsToday}</b> / jami ${st.attempts}\n` +
    `🚪 Ochiq xonalar: ${roomCount()}\n\n` +
    `🤖 AI: <b>${PROVIDERS[s.aiProvider]}</b>${s.aiProvider === 'off' ? '' : ` — ${ai.aiEnabled() ? (ai.aiReason() === 'limit' ? '⏳ limit' : '✅ yoqilgan') : "❌ kalit yo'q"}`}\n` +
    `🔑 Gemini kalitlari: <b>${keys.length}</b>${keys.length ? ` (✅ ${cnt('ok') + cnt('unknown')}  ⏳ ${cnt('limit')}  ❌ ${cnt('invalid')})` : ''}\n` +
    `📏 1 o'quvchiga kunlik AI limiti: ${s.aiDailyLimit}`;
  const kb = new InlineKeyboard();
  if (owner) {
    kb.text('🔑 Gemini kalitlari', 'adm:keys').text('🤖 AI sozlamalari', 'adm:ai').row()
      .text('🏫 Markaz nomi', 'adm:center').text('👮 Adminlar', 'adm:admins').row()
      .text('📊 Statistika', 'adm:stats').text('📢 Xabar yuborish', 'adm:bc').row()
      .text('⭐ VIP tarif', 'adm:vip').text('🔄 Yangilash', 'adm:home');
  } else {
    kb.text('🏫 Markaz nomi', 'adm:center').text('📊 Statistika', 'adm:stats').row()
      .text('⭐ VIP tarif', 'adm:vip').text('🔄 Yangilash', 'adm:home');
  }
  return { text, kb };
}

function keysScreen(note = '') {
  const keys = ai.geminiKeyReport();
  const statusText = (k) => {
    if (k.status === 'limit') return `⏳ ${k.daily ? 'kunlik' : 'daqiqalik'} limit, ${tm(k.until)} gacha`;
    if (k.status === 'invalid') return '❌ yaroqsiz';
    if (k.status === 'ok') return `✅ ishlayapti (${k.uses} so'rov)`;
    return '⚪ hali ishlatilmagan';
  };
  const lines = keys.map((k) => `${k.n}. <code>${esc(k.masked)}</code>${k.source === 'env' ? ' (.env)' : ''}${k.current ? ' 👈' : ''}\n    ${statusText(k)}`);
  const text =
    `🔑 <b>Gemini kalitlari</b>\n\n` +
    (lines.length ? lines.join('\n') : "Hali kalit yo'q.") +
    `\n\nBot 👈 belgili kalitdan foydalanadi. Uning limiti tugasa, avtomatik keyingisiga o'tadi.` +
    `\nModel: <code>${esc(settings().geminiModel)}</code>` +
    (note ? `\n\n${note}` : '');
  const kb = new InlineKeyboard().text("➕ Kalit qo'shish", 'adm:key_add').text('🧪 Hammasini tekshirish', 'adm:key_test').row();
  keys.filter((k) => k.source === 'bot').forEach((k, i) => {
    kb.text(`🗑 ${k.n}. ${k.masked}`, `adm:key_del:${k.id}`);
    if (i % 2 === 1) kb.row();
  });
  kb.row().text('⬅️ Orqaga', 'adm:home');
  return { text, kb };
}

function aiScreen(note = '') {
  const s = settings();
  const mark = (p) => (s.aiProvider === p ? '✅ ' : '');
  const text =
    `🤖 <b>AI sozlamalari</b>\n\n` +
    `Provayder: <b>${PROVIDERS[s.aiProvider]}</b>\n` +
    `Gemini modeli: <code>${esc(s.geminiModel)}</code> (${ai.geminiKeyReport().length} ta kalit)\n` +
    `Claude modeli: <code>${esc(s.claudeModel)}</code> (${ai.hasClaudeKey() ? 'kalit bor' : "kalit yo'q"})\n` +
    `1 o'quvchiga kunlik limit: <b>${s.aiDailyLimit}</b> ta so'rov` +
    (ai.aiStatus.lastError ? `\n\n⚠️ Oxirgi xato (${tm(ai.aiStatus.lastErrorAt)}):\n<code>${esc(ai.aiStatus.lastError.slice(0, 300))}</code>` : '') +
    (note ? `\n\n${note}` : '');
  const kb = new InlineKeyboard()
    .text(`${mark('gemini')}Gemini`, 'adm:prov:gemini').text(`${mark('anthropic')}Claude`, 'adm:prov:anthropic').text(`${mark('off')}O'chiq`, 'adm:prov:off').row()
    .text('✏️ Gemini modeli', 'adm:set:geminiModel').text('✏️ Claude modeli', 'adm:set:claudeModel').row()
    .text('✏️ Kunlik limit', 'adm:set:aiDailyLimit').text('🧪 AI ni tekshirish', 'adm:ai_test').row()
    .text('⬅️ Orqaga', 'adm:home');
  return { text, kb };
}

async function statisticsScreen() {
  const st = await db.globalStats();
  const text =
    `📊 <b>Statistika</b>\n\n` +
    `👥 Jami foydalanuvchilar: <b>${st.users}</b>\n` +
    `🆕 Bugun qo'shilgan: <b>${st.joinedToday}</b>\n` +
    `🟢 Bugun faol: <b>${st.activeToday}</b>\n\n` +
    `🎙 Bugungi javoblar: <b>${st.attemptsToday}</b>\n` +
    `• Practice: <b>${st.practiceToday}</b>\n` +
    `• Exam: <b>${st.examToday}</b>\n\n` +
    `📚 Jami javoblar: <b>${st.attempts}</b>\n` +
    `• Practice: <b>${st.practiceCount}</b>\n` +
    `• Exam: <b>${st.examCount}</b>\n\n` +
    `🚪 Ochiq xonalar: <b>${roomCount()}</b>`;
  const kb = new InlineKeyboard().text('🔄 Yangilash', 'adm:stats').text('⬅️ Orqaga', 'adm:home');
  return { text, kb };
}

async function vipGrantScreen(userId, granted = false) {
  const user = await db.getUser(userId);
  const name = user?.displayName || user?.firstName || userId;
  const kb = new InlineKeyboard().text('🔍 Boshqa ism', 'adm:vip').text('⬅️ Admin panel', 'adm:home');
  return {
    text: `${granted ? '✅ <b>VIP tarif 30 kunga berildi</b>' : '❌ <b>User topilmadi</b>'}\n\n👤 ${esc(name)}\n🆔 <code>${esc(userId)}</code>`,
    kb,
  };
}

function adminsScreen(viewerId, note = '') {
  const s = settings();
  const owner = isOwner(viewerId);
  const text =
    `👮 <b>Adminlar</b>\n\n` +
    `Asosiy ega: .env dagi ADMIN_IDS\n` +
    (s.admins.length ? s.admins.map((a, i) => `${i + 1}. <code>${a}</code>`).join('\n') : "Qo'shimcha admin yo'q.") +
    (owner ? '' : "\n\nRo'yxatni faqat asosiy ega o'zgartira oladi.") +
    (note ? `\n\n${note}` : '');
  const kb = new InlineKeyboard();
  if (owner) {
    kb.text("➕ Admin qo'shish", 'adm:admin_add').row();
    s.admins.forEach((a) => kb.text(`🗑 ${a}`, `adm:admin_del:${a}`).row());
  }
  kb.text('⬅️ Orqaga', 'adm:home');
  return { text, kb };
}

const PROMPTS = {
  key_add: "🔑 Gemini API kalit(lar)ini yuboring.\nBir nechta bo'lsa — har birini yangi qatorda.\n\nKalitni aistudio.google.com → Get API key dan olasiz.\nXavfsizlik uchun xabaringiz darhol o'chiriladi.",
  geminiModel: '✏️ Yangi Gemini model nomini yuboring.\nMasalan: <code>gemini-2.5-flash-lite</code> yoki <code>gemini-2.5-flash</code>',
  claudeModel: '✏️ Yangi Claude model nomini yuboring.\nMasalan: <code>claude-opus-5-5</code>',
  aiDailyLimit: "✏️ Bitta o'quvchiga kunlik AI so'rovlar sonini yuboring (0–1000).",
  center: '🏫 Markazning yangi nomini yuboring.',
  admin_add: "👮 Yangi adminning Telegram ID raqamini yuboring.\nID ni @userinfobot orqali bilish mumkin.",
  bc: "📢 Hammaga yuboriladigan xabarni yuboring (matn, rasm, video — istalgan turdagi).",
  vip_search: "VIP tarif berish uchun foydalanuvchi botdagi ism yoki ism qismidan yuboring.",
};

/* ---------------- Yordamchilar ---------------- */
async function show(ctx, screen, edit = true) {
  const opts = { parse_mode: 'HTML', reply_markup: screen.kb, link_preview_options: { is_disabled: true } };
  if (edit && ctx.callbackQuery) {
    try {
      await ctx.editMessageText(screen.text, opts);
      return;
    } catch (e) {
      if (String(e?.description || e?.message).includes('not modified')) return;
    }
  }
  await ctx.reply(screen.text, opts);
}

async function ask(ctx, type) {
  const kb = new InlineKeyboard().text('❌ Bekor qilish', 'adm:cancel');
  const m = await ctx.reply(PROMPTS[type], { parse_mode: 'HTML', reply_markup: kb });
  waiting.set(ctx.from.id, { type, chatId: ctx.chat.id, promptId: m.message_id });
}

export async function broadcast(bot, fromChatId, messageId, appKb, reportChatId) {
  let ok = 0, fail = 0;
  for await (const { _id } of db.activeUserIds()) {
    try {
      await bot.api.copyMessage(_id, fromChatId, messageId, { reply_markup: appKb() });
      ok++;
    } catch (e) {
      fail++;
      if (e instanceof GrammyError && e.error_code === 403) await db.setBlocked(_id, true);
    }
    await new Promise((r) => setTimeout(r, 40)); // ~25 xabar/soniya
  }
  await bot.api.sendMessage(reportChatId, `📢 Xabar yuborildi.\n✅ Yetkazildi: ${ok}\n❌ Xato: ${fail}`);
}

// Matndan Gemini kalitlarini ajratib olish
function extractKeys(text) {
  const found = text.match(/AIza[0-9A-Za-z_\-]{30,}/g);
  if (found) return found;
  return text.split(/[\s,;]+/).map((t) => t.trim()).filter((t) => t.length >= 30 && /^[0-9A-Za-z_\-.]+$/.test(t));
}

/* ---------------- Ro'yxatdan o'tkazish ---------------- */
export function registerAdmin(bot, { appKb }) {
  const guard = (ctx) => isAdmin(ctx.from?.id);

  bot.command('admin', async (ctx) => {
    if (!guard(ctx)) return;
    waiting.delete(ctx.from.id);
    await show(ctx, await homeScreen(ctx.from.id), false);
  });

  bot.command('cancel', async (ctx, next) => {
    if (!guard(ctx) || !waiting.has(ctx.from.id)) return next();
    waiting.delete(ctx.from.id);
    await ctx.reply('Bekor qilindi.');
  });

  // Eski buyruqlar ham ishlaydi
  bot.command('stats', async (ctx) => {
    if (!guard(ctx)) return;
    await show(ctx, await homeScreen(ctx.from.id), false);
  });
  bot.command('broadcast', async (ctx) => {
    if (!guard(ctx) || !isOwner(ctx.from.id)) return;
    const reply = ctx.message.reply_to_message;
    if (!reply) return ask(ctx, 'bc');
    await ctx.reply('📤 Yuborish boshlandi...');
    broadcast(bot, ctx.chat.id, reply.message_id, appKb, ctx.chat.id).catch((e) => console.error('Broadcast xatosi:', e));
  });

  bot.callbackQuery(/^adm:/, async (ctx) => {
    if (!guard(ctx)) return ctx.answerCallbackQuery({ text: 'Faqat adminlar uchun', show_alert: true });
    const [, action, arg] = ctx.callbackQuery.data.split(':');
    const uid = ctx.from.id;

    switch (action) {
      case 'home':
        await ctx.answerCallbackQuery({ text: 'Yangilandi' });
        return show(ctx, await homeScreen(uid));
      case 'stats':
        await ctx.answerCallbackQuery();
        return show(ctx, await statisticsScreen());
      case 'vip':
        await ctx.answerCallbackQuery();
        return ask(ctx, 'vip_search');
      case 'vipgrant': {
        const ok = await db.grantVip(arg, 30);
        await ctx.answerCallbackQuery({ text: ok ? 'VIP 30 kunga berildi' : 'User topilmadi', show_alert: true });
        return show(ctx, await vipGrantScreen(arg, ok), false);
      }
      case 'keys':
        if (!isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        await ctx.answerCallbackQuery();
        return show(ctx, keysScreen());
      case 'ai':
        if (!isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        await ctx.answerCallbackQuery();
        return show(ctx, aiScreen());
      case 'admins':
        if (!isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        await ctx.answerCallbackQuery();
        return show(ctx, adminsScreen(uid));
      case 'key_add':
      case 'center':
      case 'admin_add':
      case 'bc':
        if (!isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        if (action === 'admin_add' && !isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        await ctx.answerCallbackQuery();
        return ask(ctx, action);
      case 'set':
        if (!isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        await ctx.answerCallbackQuery();
        return ask(ctx, arg);
      case 'cancel':
        waiting.delete(uid);
        await ctx.answerCallbackQuery({ text: 'Bekor qilindi' });
        return ctx.deleteMessage().catch(() => {});
      case 'key_del': {
        const ok = await removeGeminiKey(arg);
        await ctx.answerCallbackQuery({ text: ok ? "🗑 Kalit o'chirildi" : 'Topilmadi' });
        return show(ctx, keysScreen());
      }
      case 'key_test': {
        await ctx.answerCallbackQuery({ text: 'Tekshirilmoqda...' });
        if (!ai.geminiKeys().length) return show(ctx, keysScreen("Tekshiradigan kalit yo'q."));
        const res = await ai.testAllGeminiKeys();
        const note = '🧪 <b>Natija:</b>\n' + res.map((r) => `${r.ok ? '✅' : r.kind === 'limit' ? '⏳' : '❌'} <code>${esc(r.masked)}</code>${r.ok ? '' : ` — ${esc(r.error.slice(0, 120))}`}`).join('\n');
        return show(ctx, keysScreen(note));
      }
      case 'prov':
        await updateSettings({ aiProvider: arg });
        await ctx.answerCallbackQuery({ text: `Provayder: ${PROVIDERS[arg]}` });
        return show(ctx, aiScreen());
      case 'ai_test': {
        await ctx.answerCallbackQuery({ text: 'Tekshirilmoqda...' });
        const r = await ai.testAi();
        return show(ctx, aiScreen(r.ok ? `✅ AI ishlayapti (${esc(r.model)})` : `❌ ${esc(r.error)}`));
      }
      case 'admin_del':
        if (!isOwner(uid)) return ctx.answerCallbackQuery({ text: 'Faqat asosiy ega', show_alert: true });
        await removeAdmin(arg);
        await ctx.answerCallbackQuery({ text: "O'chirildi" });
        return show(ctx, adminsScreen(uid));
      default:
        return ctx.answerCallbackQuery();
    }
  });

  // Admin kiritgan javoblar (kalit, nom, limit, xabar...)
  bot.on('message', async (ctx, next) => {
    const w = guard(ctx) && waiting.get(ctx.from.id);
    if (!w || ctx.chat.id !== w.chatId) return next();
    if (ctx.message.text?.startsWith('/')) return next();
    waiting.delete(ctx.from.id);
    ctx.api.deleteMessage(w.chatId, w.promptId).catch(() => {});
    const text = (ctx.message.text || '').trim();

    switch (w.type) {
      case 'key_add': {
        await ctx.deleteMessage().catch(() => {}); // kalitni chatda qoldirmaymiz
        const keys = extractKeys(text);
        if (!keys.length) return ctx.reply("❌ Xabarda Gemini kaliti topilmadi. /admin → 🔑 → ➕ orqali qayta urinib ko'ring.");
        const wait = await ctx.reply(`🧪 ${keys.length} ta kalit tekshirilmoqda...`);
        const good = [];
        const lines = [];
        for (const key of keys) {
          const r = await ai.testGeminiKey(key);
          // Limiti tugagan kalit ham haqiqiy — qo'shamiz, limiti tiklanganda ishlaydi
          if (r.ok || r.kind === 'limit') good.push(key);
          lines.push(`${r.ok ? '✅' : r.kind === 'limit' ? '⏳' : '❌'} <code>${esc(maskKey(key))}</code>${r.ok ? '' : r.kind === 'limit' ? ' — limit tugagan, baribir qo\'shildi' : ` — ${esc(r.error.slice(0, 120))}`}`);
        }
        const added = await addGeminiKeys(good, ctx.from.id);
        await ctx.api.deleteMessage(ctx.chat.id, wait.message_id).catch(() => {});
        const note = `${lines.join('\n')}\n\n➕ Qo'shildi: <b>${added}</b>${good.length > added ? ` (${good.length - added} tasi avval qo'shilgan)` : ''}`;
        return show(ctx, keysScreen(note), false);
      }
      case 'geminiModel':
      case 'claudeModel':
        if (!/^[a-z0-9][a-z0-9.\-]{2,79}$/i.test(text)) return ctx.reply("❌ Model nomi noto'g'ri.");
        await updateSettings({ [w.type]: text });
        return show(ctx, aiScreen(`✅ Model saqlandi: <code>${esc(text)}</code>\n🧪 tugmasi bilan tekshirib ko'ring.`), false);
      case 'aiDailyLimit': {
        const n = Number(text);
        if (!Number.isInteger(n) || n < 0 || n > 1000) return ctx.reply('❌ 0 dan 1000 gacha butun son yuboring.');
        await updateSettings({ aiDailyLimit: n });
        return show(ctx, aiScreen(`✅ Kunlik limit: ${n}`), false);
      }
      case 'center':
        if (!text) return ctx.reply('❌ Matn yuboring.');
        await updateSettings({ centerName: text });
        return show(ctx, await homeScreen(ctx.from.id), false);
      case 'vip_search': {
        const users = await db.findUsersByName(text);
        if (!users.length) return ctx.reply("❌ Bunday ismli user topilmadi.");
        const kb = new InlineKeyboard();
        users.slice(0, 10).forEach((u) => kb.text(`⭐ ${u.displayName || u.firstName || u.id}`, `adm:vipgrant:${u.id}`).row());
        kb.text('⬅️ Orqaga', 'adm:home');
        return show(ctx, { text: `🔍 <b>${esc(text)}</b> uchun natijalar:\nVIP berish uchun userni tanlang.`, kb }, false);
      }
      case 'admin_add': {
        if (!isOwner(ctx.from.id)) return;
        const ok = await addAdmin(text);
        return show(ctx, adminsScreen(ctx.from.id, ok ? `✅ Qo'shildi: <code>${esc(text)}</code>` : "❌ Noto'g'ri ID yoki allaqachon admin."), false);
      }
      case 'bc':
        if (!isOwner(ctx.from.id)) return;
        await ctx.reply('📤 Yuborish boshlandi... Tugagach xabar beraman.');
        broadcast(bot, ctx.chat.id, ctx.message.message_id, appKb, ctx.chat.id).catch((e) => console.error('Broadcast xatosi:', e));
        return;
      default:
        return next();
    }
  });
}

// Telegram bot (grammY)
import { Bot, InlineKeyboard } from 'grammy';
import { registerAdmin } from './admin.js';
import * as db from './db.js';
import { getRoom } from './rooms.js';
import { escapeHtml } from './server.js';
import { WEBAPP_URL } from './config.js';
import { settings, ownerIds } from './settings.js';

export function createBot() {

  const bot = new Bot(process.env.BOT_TOKEN);

  const appKb = (path = '/', label = '🎙 Speaking mashqini ochish') => new InlineKeyboard().webApp(label, WEBAPP_URL + path);

  bot.command('start', async (ctx) => {
    const u = await db.upsertUser(ctx.from);
    if (u.blocked) await db.setBlocked(u.id, false);
    const payload = ctx.match?.trim();

    if (payload?.startsWith('room_')) {
      const code = payload.slice(5).toUpperCase();
      const room = getRoom(code);
      if (!room) return ctx.reply('😔 Bu xona yopilgan yoki mavjud emas.', { reply_markup: appKb() });
      return ctx.reply(
        `🎧 <b>${escapeHtml(room.name)}</b> xonasiga taklif\nTur: ${room.type === 'exam' ? 'Exam room (AI + Timer)' : 'Erkin suhbat'}\nKod: <code>${code}</code>`,
        { parse_mode: 'HTML', reply_markup: appKb(`/?room=${code}`, '🚪 Xonaga kirish') },
      );
    }

    if (payload?.startsWith('ref_')) {
      const referrerId = payload.slice(4);
      return ctx.reply(
        `🎙 <b>FULL IELTS BOT</b>ga xush kelibsiz!\n\nMini appni ochsangiz, do‘st taklif hisobiga qo‘shilasiz.`,
        { parse_mode: 'HTML', reply_markup: appKb(`/?tab=home&ref=${encodeURIComponent(referrerId)}`, '🚀 Mini appni ochish') },
      );
    }

    await ctx.reply(
      `Assalomu alaykum, <b>${escapeHtml(u.firstName)}</b>! 👋\n\n` +
        `<b>${escapeHtml(settings().centerName)}</b> Speaking botiga xush kelibsiz.\n\n` +
        `Bu yerda siz:\n` +
        `🎙 IELTS va CEFR savollariga ovoz bilan javob berasiz\n` +
        `🤖 AI Examiner'dan band/daraja va xatolar tahlilini olasiz\n` +
        `⏱ Real imtihon simulyatsiyasini topshirasiz\n` +
        `👥 Do'stlar bilan speaking xonalarida mashq qilasiz\n` +
        `📚 So'zlar, iboralar va talaffuzni o'rganasiz\n` +
        `🏆 Reytingda boshqalar bilan bellashasiz\n\n` +
        `Boshlash uchun pastdagi tugmani bosing 👇`,
      { parse_mode: 'HTML', reply_markup: appKb('/?tab=home', '🏠 Bosh menyuni ochish') },
    );
  });

  bot.command('app', (ctx) => ctx.reply('Mini appni oching 👇', { reply_markup: appKb() }));

  bot.command('help', (ctx) =>
    ctx.reply(
      'ℹ️ <b>Yordam</b>\n\n' +
        '/start — botni ishga tushirish\n' +
        '/app — mini appni ochish\n' +
        '/me — mening natijalarim\n' +
        '/top — reyting (top 10)\n\n' +
        "Mikrofon ishlamasa: Telegram sozlamalarida mikrofon ruxsatini yoqing yoki javobni yozib yuboring.",
      { parse_mode: 'HTML' },
    ),
  );

  bot.command('me', async (ctx) => {
    const u = await db.upsertUser(ctx.from);
    const s = await db.userStats(u);
    return ctx.reply(
      `👤 <b>${escapeHtml(u.firstName)}</b>\n⭐ XP: ${u.xp}\n🔥 Streak: ${u.streak} kun\n🎙 Javoblar: ${s.attempts}\n📝 Imtihonlar: ${s.exams}\n📊 O'rtacha band: ${s.avgBand ?? '—'}\n📚 O'rganilgan so'zlar: ${s.wordsKnown}`,
      { parse_mode: 'HTML', reply_markup: appKb('/?tab=profile', '📊 Profilni ochish') },
    );
  });

  bot.command('top', async (ctx) => {
    const top = await db.leaderboard(10);
    if (!top.length) return ctx.reply("Reyting hali bo'sh. Birinchi bo'ling! 🚀", { reply_markup: appKb() });
    const medals = ['🥇', '🥈', '🥉'];
    const lines = top.map((u, i) => `${medals[i] || `${i + 1}.`} ${escapeHtml(u.firstName)} — <b>${u.xp}</b> XP`);
    return ctx.reply(`🏆 <b>Reyting — Top 10</b>\n\n${lines.join('\n')}`, { parse_mode: 'HTML', reply_markup: appKb('/?tab=rating', "🏆 To'liq reyting") });
  });

  // ---- Admin panel (/admin) — umumiy javobchidan oldin ro'yxatdan o'tishi kerak ----
  registerAdmin(bot, { appKb });

  bot.on('message', (ctx) => ctx.reply('Speaking mashqi uchun mini appni oching 👇', { reply_markup: appKb() }));

  bot.catch((err) => console.error('Bot xatosi:', err.error?.message || err));
  return bot;
}

export async function setupBot(bot) {
  const commands = [
    { command: 'start', description: 'Botni ishga tushirish' },
    { command: 'app', description: 'Mini appni ochish' },
    { command: 'me', description: 'Mening natijalarim' },
    { command: 'top', description: 'Reyting' },
    { command: 'help', description: 'Yordam' },
  ];
  await bot.api.setMyCommands(commands);
  // Asosiy egalarga menyuda /admin ham ko'rinadi (bot bilan chat ochilgan bo'lishi kerak)
  for (const id of ownerIds()) {
    await bot.api
      .setMyCommands([{ command: 'admin', description: '🛠 Admin panel' }, ...commands], { scope: { type: 'chat', chat_id: Number(id) } })
      .catch(() => {});
  }
  if (WEBAPP_URL.startsWith('https://')) {
    await bot.api.setChatMenuButton({ menu_button: { type: 'web_app', text: 'Speaking', web_app: { url: WEBAPP_URL } } });
  } else {
    console.warn("⚠️  WEBAPP_URL https:// bilan boshlanishi kerak — aks holda Telegram mini appni ochmaydi.");
  }
}

// MongoDB ma'lumotlar bazasi (MongoDB Atlas bepul M0 klasteri bilan ishlaydi)
import { MongoClient } from 'mongodb';
import crypto from 'node:crypto';

let client;
let users; // { _id: telegramId(string), firstName, username, photo, xp, streak, lastActive, words:{}, goal:{}, partner, blocked, seenAt, joinedAt }
let attempts; // { userId, at: Date, kind: 'practice'|'exam', questionId?, exam?, band }
let questionClaims;

export async function connectDb() {
  // Ko'p uchraydigan xatolarni tozalash: bo'sh joy, qo'shtirnoq, "MONGODB_URI=" prefiksi
  const uri = String(process.env.MONGODB_URI || '')
    .trim()
    .replace(/^MONGODB_URI\s*=\s*/i, '')
    .replace(/^["']|["']$/g, '')
    .trim();
  if (!uri) throw new Error('MONGODB_URI topilmadi (Render → Environment ga MongoDB ulanish satrini yozing)');
  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    throw new Error(`MONGODB_URI noto'g'ri: "mongodb+srv://" bilan boshlanishi kerak, hozir "${uri.slice(0, 10)}..." bilan boshlanyapti`);
  }
  client = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 15000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'speaking_bot');
  users = db.collection('users');
  attempts = db.collection('attempts');
  questionClaims = db.collection('questionClaims');
  await Promise.all([
    users.createIndex({ xp: -1 }),
    users.createIndex({ 'partner.looking': 1, seenAt: -1 }),
    attempts.createIndex({ userId: 1, at: -1 }),
    attempts.createIndex({ at: -1 }),
    questionClaims.createIndex({ userId: 1, exam: 1, part: 1 }),
  ]);
  console.log('🍃 MongoDB ulandi');
}

export const closeDb = () => client?.close();

const normalizedQuestion = (text) => String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');

export async function usedQuestionTexts(limit = 500) {
  const rows = await questionClaims.find({}, { projection: { text: 1 } }).sort({ at: -1 }).limit(limit).toArray();
  return rows.map((row) => row.text).filter(Boolean);
}

export async function reserveQuestion({ userId, exam, part, text }) {
  const clean = String(text || '').trim();
  if (!clean) return false;
  const hash = crypto.createHash('sha256').update(normalizedQuestion(clean)).digest('hex');
  try {
    await questionClaims.insertOne({
      _id: hash,
      userId: String(userId),
      exam: String(exam || ''),
      part: String(part || ''),
      text: clean,
      at: new Date(),
    });
    return true;
  } catch (e) {
    if (e?.code === 11000) return false;
    throw e;
  }
}

export async function reserveNextQuestion({ userId, exam, part, questions }) {
  const used = new Set((await usedQuestionTexts()).map(normalizedQuestion));
  const pool = (questions || []).filter((q) =>
    String(q.exam || '') === String(exam || '') &&
    String(q.part || '') === String(part || '') &&
    !used.has(normalizedQuestion(q.text))
  ).sort(() => Math.random() - 0.5);
  for (const q of pool) {
    if (await reserveQuestion({ userId, exam, part, text: q.text })) return q;
  }
  return null;
}

// Admin panel sozlamalari: bitta hujjat
export async function loadSettings() {
  const doc = await client.db(process.env.MONGODB_DB || 'speaking_bot').collection('settings').findOne({ _id: 'app' });
  if (!doc) return {};
  const { _id, ...rest } = doc;
  return rest;
}
export const saveSettings = (s) =>
  client.db(process.env.MONGODB_DB || 'speaking_bot').collection('settings').updateOne({ _id: 'app' }, { $set: s }, { upsert: true });

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const norm = (u) => (u ? { ...u, id: u._id, firstName: u.displayName || u.firstName, words: u.words || {} } : null);

export { norm };

export async function upsertUser(tg) {
  const now = Date.now();
  const res = await users.findOneAndUpdate(
    { _id: String(tg.id) },
    {
      $set: {
        firstName: tg.first_name || 'Foydalanuvchi',
        lastName: tg.last_name || '',
        username: tg.username || null,
        ...(typeof tg.photo_url === 'string' && /^https?:\/\//i.test(tg.photo_url) ? { photo: tg.photo_url } : {}),
        seenAt: now,
      },
      $setOnInsert: {
        xp: 0, streak: 0, lastActive: null, words: {}, joinedAt: now,
        goal: { exam: 'IELTS', target: '7.0' }, partner: null, blocked: false,
        vipUntil: null, referrals: [],
      },
    },
    { upsert: true, returnDocument: 'after' },
  );
  return norm(res);
}

export const getUser = async (id) => norm(await users.findOne({ _id: String(id) }));

export async function findUsersByName(query, limit = 20) {
  const term = String(query || '').trim().slice(0, 60);
  if (!term) return [];
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const list = await users.find({
    $or: [
      { firstName: { $regex: escaped, $options: 'i' } },
      { displayName: { $regex: escaped, $options: 'i' } },
      { lastName: { $regex: escaped, $options: 'i' } },
    ],
  }, { projection: { _id: 1, firstName: 1, displayName: 1, lastName: 1, username: 1, vipUntil: 1 } })
    .limit(limit).toArray();
  return list.map((u) => norm(u));
}

export async function grantVip(userId, days = 30) {
  const user = await users.findOne({ _id: String(userId) }, { projection: { _id: 1, vipUntil: 1 } });
  if (!user) return false;
  const base = Math.max(Date.now(), Number(user.vipUntil || 0));
  await users.updateOne({ _id: String(userId) }, { $set: { vipUntil: base + days * 24 * 3600_000 } });
  return true;
}

export async function claimReferral(referrerId, referredId) {
  const inviter = String(referrerId || '');
  const referred = String(referredId || '');
  if (!inviter || !referred || inviter === referred) return { ok: false };
  const inviterUser = await users.findOne({ _id: inviter });
  const referredUser = await users.findOne({ _id: referred });
  if (!inviterUser || !referredUser) return { ok: false };
  if (!referredUser.referredBy) await users.updateOne({ _id: referred }, { $set: { referredBy: inviter } });
  await users.updateOne({ _id: inviter }, { $addToSet: { referrals: referred } });
  const updated = await users.findOne({ _id: inviter });
  const count = [...new Set(updated?.referrals || [])].length;
  if (count >= 4) await grantVip(inviter, 30);
  return { ok: true, referralCount: count, vip: count >= 4 };
}

export function subscriptionStatus(u, now = Date.now()) {
  const vipUntil = Number(u?.vipUntil || 0);
  if (vipUntil > now) return { active: true, kind: 'vip', until: vipUntil };
  const joinedAt = Number(u?.joinedAt || now);
  const trialUntil = joinedAt + 3 * 24 * 3600_000;
  if (now < trialUntil) return { active: true, kind: 'trial', until: trialUntil };
  return { active: false, kind: 'expired', until: trialUntil };
}

export async function addXp(u, n) {
  const t = today();
  const set = {};
  if (u.lastActive !== t) {
    u.streak = u.lastActive === yesterday() ? (u.streak || 0) + 1 : 1;
    u.lastActive = t;
    set.streak = u.streak;
    set.lastActive = t;
  }
  u.xp = (u.xp || 0) + n;
  await users.updateOne({ _id: u.id }, { $inc: { xp: n }, ...(Object.keys(set).length ? { $set: set } : {}) });
}

export const setFields = (u, fields) => {
  Object.assign(u, fields);
  return users.updateOne({ _id: u.id }, { $set: fields });
};

export async function setWord(u, wordId, status) {
  u.words[wordId] = status;
  await users.updateOne({ _id: u.id }, { $set: { [`words.${wordId}`]: status } });
}

export const setBlocked = (id, blocked = true) => users.updateOne({ _id: String(id) }, { $set: { blocked } });

export const addAttempt = (u, attempt) => attempts.insertOne({ userId: u.id, at: new Date(), ...attempt });

export async function userStats(u) {
  const [agg] = await attempts.aggregate([
    { $match: { userId: u.id } },
    {
      $group: {
        _id: null,
        attempts: { $sum: 1 },
        exams: { $sum: { $cond: [{ $eq: ['$kind', 'exam'] }, 1, 0] } },
        avg: { $avg: '$band' },
      },
    },
  ]).toArray();
  const history = await attempts.find({ userId: u.id, band: { $type: 'number' } }, { projection: { _id: 0, band: 1, at: 1, kind: 1 } })
    .sort({ at: -1 }).limit(10).toArray();
  return {
    attempts: agg?.attempts || 0,
    exams: agg?.exams || 0,
    avgBand: agg?.avg != null ? Math.round(agg.avg * 2) / 2 : null,
    history: history.reverse().map((h) => ({ ...h, at: h.at.getTime() })),
    wordsKnown: Object.values(u.words || {}).filter((s) => s === 'known').length,
  };
}

export async function rankOf(u) {
  if (!u.xp) return null;
  return (await users.countDocuments({ xp: { $gt: u.xp }, blocked: { $ne: true } })) + 1;
}

export async function leaderboard(limit = 50) {
  const list = await users.find({ xp: { $gt: 0 }, blocked: { $ne: true } }, { projection: { firstName: 1, displayName: 1, photo: 1, xp: 1, streak: 1 } })
    .sort({ xp: -1 }).limit(limit).toArray();
  return list.map(norm);
}

export async function partnersLooking(excludeId, sinceMs) {
  const list = await users.find({ _id: { $ne: excludeId }, 'partner.looking': true, seenAt: { $gt: Date.now() - sinceMs }, blocked: { $ne: true } })
    .sort({ seenAt: -1 }).limit(50).toArray();
  return list.map(norm);
}

export async function globalStats() {
  const startOfDay = new Date(today());
  const startMs = startOfDay.getTime();
  const [usersCount, activeToday, joinedToday, attemptsCount, attemptsToday, practiceToday, examToday, practiceCount, examCount] = await Promise.all([
    users.estimatedDocumentCount(),
    users.countDocuments({ lastActive: today() }),
    users.countDocuments({ joinedAt: { $gte: startMs } }),
    attempts.estimatedDocumentCount(),
    attempts.countDocuments({ at: { $gte: startOfDay } }),
    attempts.countDocuments({ at: { $gte: startOfDay }, kind: 'practice' }),
    attempts.countDocuments({ at: { $gte: startOfDay }, kind: 'exam' }),
    attempts.countDocuments({ kind: 'practice' }),
    attempts.countDocuments({ kind: 'exam' }),
  ]);
  return {
    users: usersCount,
    activeToday,
    joinedToday,
    attempts: attemptsCount,
    attemptsToday,
    practiceToday,
    examToday,
    practiceCount,
    examCount,
  };
}

// Broadcast uchun: bloklanmagan barcha foydalanuvchi ID'lari (kursor)
export const activeUserIds = () => users.find({ blocked: { $ne: true } }, { projection: { _id: 1 } });

// Speaking xonalari (xotirada saqlanadi): Exam room va Erkin suhbat xonasi
import { pick, byId } from './questions.js';
import { isAdmin } from './settings.js';

const rooms = new Map();
const listeners = new Map();
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MEMBER_TTL = 30_000; // 30 soniya javob bermasa — xonadan chiqqan hisoblanadi
const ROOM_TTL = 24 * 3600_000;

function newCode() {
  let code;
  do code = Array.from({ length: 6 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('');
  while (rooms.has(code));
  return code;
}

export function createRoom(user, { name, type, exam }) {
  const code = newCode();
  const room = {
    code,
    name: String(name || '').trim().slice(0, 40) || (type === 'exam' ? 'Exam room' : 'Erkin suhbat'),
    type: type === 'exam' ? 'exam' : 'free',
    exam: exam === 'CEFR' ? 'CEFR' : 'IELTS',
    hostId: user.id,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    members: [],
    queue: [],
    speakerIdx: 0,
    question: null,
    timer: null, // { endsAt, duration } yoki { pausedLeft, duration }
    consent: {},
    recording: false,
    messages: [],
    participantIds: [String(user.id)],
    closedAt: null,
  };
  if (room.type === 'exam') room.question = pick({ exam: room.exam, part: '1' })[0];
  rooms.set(code, room);
  joinRoom(code, user);
  return room;
}

export function getRoom(code) {
  const room = rooms.get(String(code || '').toUpperCase());
  if (!room) return null;
  prune(room);
  return room;
}

function prune(room) {
  const now = Date.now();
  const before = room.members.length;
  room.members = room.members.filter((m) => now - m.seenAt < MEMBER_TTL);
  room.messages = room.messages.filter((m) => !m.at || now - m.at < ROOM_TTL);
  if (room.members.length !== before) {
    const ids = new Set(room.members.map((m) => m.id));
    room.queue = room.queue.filter((id) => ids.has(id));
    for (const id of Object.keys(room.consent)) if (!ids.has(id)) delete room.consent[id];
    if (room.speakerIdx >= room.queue.length) room.speakerIdx = 0;
    if (!ids.has(room.hostId) && room.members[0]) room.hostId = room.members[0].id;
    if (room.recording && !allConsented(room)) room.recording = false;
    if (!room.members.length) room.closedAt ||= now;
  }
}

export function joinRoom(code, user) {
  const room = getRoom(code);
  if (!room) return null;
  let m = room.members.find((x) => x.id === user.id);
  let isNew = false;
  if (!m) {
    if (room.members.length >= 12 && !isAdmin(user.id)) return { error: 'Xona to\'la (12 kishi)' };
    m = { id: user.id, name: user.firstName, username: user.username, photo: user.photo };
    room.members.push(m);
    room.queue.push(user.id);
    room.consent[user.id] = false;
    room.recording = false; // yangi odam kirsa — rozilik qaytadan so'raladi
    sysMsg(room, `${user.firstName} xonaga qo'shildi`);
    isNew = true;
  }
  m.seenAt = Date.now();
  room.closedAt = null;
  const participantId = String(user.id);
  if (!room.participantIds.includes(participantId)) room.participantIds.push(participantId);
  if (isNew) notify(room);
  return room;
}

export function leaveRoom(code, user) {
  const room = getRoom(code);
  if (!room) return;
  const m = room.members.find((x) => x.id === user.id);
  if (m) {
    m.seenAt = 0;
    prune(room);
    sysMsg(room, `${user.firstName} xonadan chiqdi`);
  }
  if (!room.members.length) rooms.delete(room.code);
  emitRoom(room);
  if (!room.members.length) listeners.delete(room.code);
}

function sysMsg(room, text) {
  room.messages.push({ id: Date.now() + Math.random(), sys: true, text, at: Date.now() });
  if (room.messages.length > 100) room.messages.shift();
  room.updatedAt = Date.now();
}

function notify(room) {
  room.updatedAt = Date.now();
  for (const listener of listeners.get(room.code) || []) {
    listener.callback(roomView(room, listener.userId));
  }
}

export function subscribeRoom(code, userId, callback) {
  const room = getRoom(code);
  if (!room || !room.members.some((m) => m.id === userId)) return null;
  const key = String(code || '').toUpperCase();
  const listener = { userId, callback };
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(listener);
  return () => {
    listeners.get(key)?.delete(listener);
    if (!listeners.get(key)?.size) listeners.delete(key);
  };
}

function emitRoom(room) {
  for (const listener of listeners.get(room.code) || []) {
    listener.callback(roomView(room, listener.userId));
  }
}

const allConsented = (room) => room.members.length > 0 && room.members.every((m) => room.consent[m.id]);

export function roomAction(code, user, body) {
  const room = getRoom(code);
  if (!room) return { error: 'Xona topilmadi' };
  if (!room.members.some((m) => m.id === user.id)) return { error: 'Siz bu xonada emassiz' };
  const isHost = room.hostId === user.id;
  const isSpeaker = room.queue[room.speakerIdx] === user.id;
  const control = isHost || isSpeaker;
  const { action } = body;

  switch (action) {
    case 'message': {
      const text = String(body.text || '').trim().slice(0, 500);
      if (!text) break;
      room.messages.push({ id: Date.now() + Math.random(), userId: user.id, name: user.firstName, text, at: Date.now() });
      if (room.messages.length > 100) room.messages.shift();
      break;
    }
    case 'consent':
      room.consent[user.id] = !!body.value;
      if (!allConsented(room)) room.recording = false;
      break;
    case 'record':
      if (!control) return { error: 'Faqat xona egasi yoki navbatdagi spiker' };
      if (body.value && !allConsented(room)) return { error: 'Yozib olish uchun barcha ishtirokchilar rozi bo\'lishi kerak' };
      room.recording = !!body.value;
      sysMsg(room, room.recording ? '🔴 Yozib olish boshlandi (barcha rozi)' : 'Yozib olish to\'xtatildi');
      break;
    case 'next_question': {
      if (!control) return { error: 'Faqat xona egasi yoki navbatdagi spiker' };
      const part = body.part || room.question?.part || '1';
      const exam = body.exam || room.exam;
      room.exam = exam;
      let q = pick({ exam, part })[0];
      for (let i = 0; i < 5 && q && q.id === room.question?.id; i++) q = pick({ exam, part })[0];
      room.question = q || room.question;
      room.timer = null;
      break;
    }
    case 'set_question': {
      if (!control) return { error: 'Ruxsat yo\'q' };
      const q = byId(body.id);
      if (q) room.question = q;
      break;
    }
    case 'timer_start': {
      if (!control) return { error: 'Ruxsat yo\'q' };
      const duration = Number(body.duration) || room.question?.time || 60;
      const left = room.timer?.pausedLeft ?? duration;
      room.timer = { endsAt: Date.now() + left * 1000, duration };
      break;
    }
    case 'timer_pause':
      if (!control) return { error: 'Ruxsat yo\'q' };
      if (room.timer?.endsAt) room.timer = { pausedLeft: Math.max(0, Math.round((room.timer.endsAt - Date.now()) / 1000)), duration: room.timer.duration };
      break;
    case 'timer_reset':
      if (!control) return { error: 'Ruxsat yo\'q' };
      room.timer = null;
      break;
    case 'next_speaker':
      if (!control) return { error: 'Ruxsat yo\'q' };
      if (room.queue.length) room.speakerIdx = (room.speakerIdx + 1) % room.queue.length;
      room.timer = null;
      sysMsg(room, `Navbat: ${room.members.find((m) => m.id === room.queue[room.speakerIdx])?.name || '—'}`);
      break;
    case 'shuffle_queue':
      if (!isHost) return { error: 'Faqat xona egasi' };
      room.queue.sort(() => Math.random() - 0.5);
      room.speakerIdx = 0;
      break;
    case 'leave':
      leaveRoom(code, user);
      return { ok: true, left: true };
    default:
      return { error: 'Noma\'lum amal' };
  }
  emitRoom(room);
  return { ok: true };
}

export function roomView(room, userId) {
  return {
    code: room.code,
    name: room.name,
    type: room.type,
    exam: room.exam,
    isHost: room.hostId === userId,
    hostId: room.hostId,
    members: room.members.map(({ id, name, username, photo }) => ({ id, name, username, photo, consent: !!room.consent[id] })),
    queue: room.queue,
    speakerId: room.queue[room.speakerIdx] || null,
    question: room.question,
    timer: room.timer,
    recording: room.recording,
    allConsented: allConsented(room),
    messages: room.messages.slice(-50),
    serverNow: Date.now(),
  };
}

// Eski xonalarni tozalash
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    prune(room);
    const closedAge = now - (room.closedAt || room.updatedAt);
    if (!room.members.length && closedAge > ROOM_TTL) rooms.delete(code);
    else if (now - room.createdAt > ROOM_TTL) rooms.delete(code);
  }
}, 60_000).unref();

export const roomCount = () => rooms.size;
const roomSummary = (room) => ({
  code: room.code,
  name: room.name,
  type: room.type,
  exam: room.exam,
  members: room.members.length,
  updatedAt: room.updatedAt,
  createdAt: room.createdAt,
  closedAt: room.closedAt,
});
export const activeRooms = () => [...rooms.values()].filter((room) => room.members.length > 0).map(roomSummary);
export const closedRooms = (user) => [...rooms.values()]
  .filter((room) => !room.members.length && (isAdmin(user.id) || room.participantIds.includes(String(user.id))))
  .map(roomSummary);

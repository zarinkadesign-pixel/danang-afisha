// Upstash Redis через REST (подключается в Vercel → Storage → Upstash Redis; переменные KV_REST_API_URL/TOKEN или UPSTASH_REDIS_REST_URL/TOKEN)
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const hasStore = () => !!(URL_ && TOKEN);
export async function r(...cmd) {
  if (!hasStore()) throw new Error('STORE_NOT_CONFIGURED');
  const res = await fetch(URL_, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) });
  const j = await res.json(); if (j.error) throw new Error(j.error); return j.result;
}
export const getJSON = async k => { const v = await r('GET', k); return v ? JSON.parse(v) : null; };
export const setJSON = (k, v) => r('SET', k, JSON.stringify(v));
// Модель: reg:<code> = {id, eventId, name, phone, telegram, chatId, seats, comment, createdAt}; regs (set кодов); chatregs:<chatId> (set)
// sub:<chatId> = {chatId, username, categories}; subs (set chatId); admin_chat
export async function saveReg(reg) { await setJSON('reg:' + reg.id, reg); await r('SADD', 'regs', reg.id); if (reg.chatId) await r('SADD', 'chatregs:' + reg.chatId, reg.id); }
export const getReg = id => getJSON('reg:' + id);
export async function allRegs() { const ids = (await r('SMEMBERS', 'regs')) || []; return (await Promise.all(ids.map(getReg))).filter(Boolean); }
export async function chatRegs(chatId) { const ids = (await r('SMEMBERS', 'chatregs:' + chatId)) || []; return (await Promise.all(ids.map(getReg))).filter(Boolean); }
export async function subscribe(chatId, username) { await setJSON('sub:' + chatId, { chatId, username, categories: [] }); await r('SADD', 'subs', String(chatId)); }
export const unsubscribe = chatId => r('SREM', 'subs', String(chatId));
export const subscribers = async () => (await r('SMEMBERS', 'subs')) || [];
export const adminChat = async () => process.env.ADMIN_CHAT_ID || (hasStore() ? await r('GET', 'admin_chat') : null);

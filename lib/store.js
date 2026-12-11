// Хранилище: Vercel Blob (private, BLOB_READ_WRITE_TOKEN) или Upstash Redis (KV_REST_API_URL/TOKEN), если подключён.
// Модель: reg/<code> {id,eventId,name,phone,telegram,chatId,seats,comment,createdAt}; sub/<chatId> {chatId,username,categories}; meta/admin_chat; sent/<flag>
import { put, get, list } from '@vercel/blob';
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const BLOB = !!process.env.BLOB_READ_WRITE_TOKEN;
export const hasStore = () => !!(RURL && RTOK) || BLOB;
const rd = async (...cmd) => { const x = await fetch(RURL, { method: 'POST', headers: { Authorization: `Bearer ${RTOK}` }, body: JSON.stringify(cmd) }); const j = await x.json(); if (j.error) throw new Error(j.error); return j.result; };
const kv = {
  async get(k) {
    if (RURL && RTOK) { const v = await rd('GET', k); return v ? JSON.parse(v) : null; }
    const b = await get(k + '.json', { access: 'private', useCache: false }).catch(() => null); if (!b || b.statusCode === 404 || !b.stream) return null;
    return JSON.parse(await new Response(b.stream).text());
  },
  async put(k, v) {
    if (RURL && RTOK) return rd('SET', k, JSON.stringify(v));
    return put(k + '.json', JSON.stringify(v), { access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 });
  },
  async keys(prefix) {
    if (RURL && RTOK) return (await rd('KEYS', prefix + '*')) || [];
    const out = []; let cursor; do { const r = await list({ prefix, cursor }); out.push(...r.blobs.map(b => b.pathname.replace(/\.json$/, ''))); cursor = r.hasMore ? r.cursor : null; } while (cursor); return out;
  },
  async del(k) { if (RURL && RTOK) return rd('DEL', k); const { del } = await import('@vercel/blob'); return del(k + '.json'); },
};
export const saveReg = reg => kv.put('reg/' + reg.id, reg);
export const getReg = id => kv.get('reg/' + id);
export async function allRegs() { return (await Promise.all((await kv.keys('reg/')).map(k => kv.get(k)))).filter(Boolean); }
export async function chatRegs(chatId) { return (await allRegs()).filter(g => String(g.chatId) === String(chatId)); }
export const subscribe = (chatId, username) => kv.put('sub/' + chatId, { chatId, username, categories: [] });
export const unsubscribe = chatId => kv.del('sub/' + chatId);
export const subscribers = async () => (await kv.keys('sub/')).map(k => k.slice(4));
export const setAdminChat = chatId => kv.put('meta/admin_chat', { chatId: String(chatId) });
export const adminChat = async () => process.env.ADMIN_CHAT_ID || (hasStore() ? (await kv.get('meta/admin_chat'))?.chatId : null) || null;
// флаг «уже отправлено» (не атомарный, но cron идёт раз в сутки)
export async function once(flag) { if (await kv.get('sent/' + flag)) return false; await kv.put('sent/' + flag, { at: Date.now() }); return true; }
// Заявки организаторов: lead/<id>
export const saveLead = lead => kv.put('lead/' + lead.id, lead);

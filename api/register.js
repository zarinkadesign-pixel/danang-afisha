import { hasStore, saveReg, adminChat } from '../lib/store.js'; import { ev, dLabel, money } from '../lib/events.js'; import { send, h } from '../lib/tg.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const e = ev(b.eventId); const name = String(b.name || '').trim().slice(0, 80), phone = String(b.phone || '').trim().slice(0, 40);
  if (!e) return res.status(400).json({ error: 'Событие не найдено' });
  if (!name || phone.replace(/\D/g, '').length < 6) return res.status(400).json({ error: 'Укажите имя и телефон' });
  if (!hasStore()) return res.status(503).json({ error: 'STORE_NOT_CONFIGURED' });
  const seats = Math.min(Math.max(parseInt(b.seats) || 1, 1), 10);
  const reg = { id: 'DN-' + Math.random().toString(36).slice(2, 8).toUpperCase(), eventId: e.id, name, phone,
    telegram: String(b.telegram || '').trim().replace(/^@/, '').slice(0, 40), chatId: null, seats, comment: String(b.comment || '').slice(0, 500), createdAt: new Date().toISOString() };
  await saveReg(reg);
  const admin = await adminChat();
  if (admin) await send(admin, `🆕 <b>Регистрация</b> ${reg.id}\n<b>${h(e.title)}</b> (${dLabel(e)})\n👤 ${h(name)} · ${h(phone)}${reg.telegram ? ' · @' + h(reg.telegram) : ''}\nМест: ${seats} · ${money(e.price * seats)}${reg.comment ? '\n💬 ' + h(reg.comment) : ''}`).catch(() => {});
  res.json({ code: reg.id });
}

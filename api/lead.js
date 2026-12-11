import { hasStore, saveLead, adminChat } from '../lib/store.js'; import { send, h } from '../lib/tg.js';
// POST /api/lead {name, contact, event, date, city} — заявка организатора
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}), c = k => String(b[k] || '').trim().slice(0, 300);
  if (!c('name') || !c('contact') || !c('event')) return res.status(400).json({ error: 'Укажите имя, контакт и событие' });
  if (!hasStore()) return res.status(503).json({ error: 'STORE_NOT_CONFIGURED' });
  const lead = { id: 'L-' + Date.now().toString(36).toUpperCase(), name: c('name'), contact: c('contact'), event: c('event'), date: c('date'), city: c('city') || 'Дананг', createdAt: new Date().toISOString() };
  await saveLead(lead);
  const a = await adminChat(); if (a) await send(a, `📣 <b>Заявка организатора</b> ${lead.id}\n👤 ${h(lead.name)} · ${h(lead.contact)}\n🎫 ${h(lead.event)}\n🗓 ${h(lead.date)} · ${h(lead.city)}`).catch(() => {});
  res.json({ ok: true, id: lead.id });
}

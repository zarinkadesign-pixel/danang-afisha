import { hasStore, getReg } from '../lib/store.js';
export default async function handler(req, res) {
  if (!hasStore()) return res.status(503).json({ error: 'STORE_NOT_CONFIGURED' });
  const g = await getReg(String(req.query.code || '').toUpperCase());
  if (!g) return res.status(404).json({ error: 'not found' });
  res.json({ code: g.id, eventId: g.eventId, name: g.name, seats: g.seats, linked: !!g.chatId });
}

import { ev } from '../lib/events.js'; import { announce } from '../lib/announce.js';
// POST /api/broadcast  {"eventId":"..."}  заголовок  x-admin-secret: <ADMIN_SECRET>
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!process.env.ADMIN_SECRET || req.headers['x-admin-secret'] !== process.env.ADMIN_SECRET) return res.status(401).json({ error: 'unauthorized' });
  const e = ev((req.body || {}).eventId); if (!e) return res.status(400).json({ error: 'unknown eventId' });
  res.json(await announce(e));
}

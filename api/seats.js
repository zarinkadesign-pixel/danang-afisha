import { hasStore, allRegs } from '../lib/store.js';
// GET /api/seats → { slug: занято_мест }
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  if (!hasStore()) return res.json({});
  const out = {}; for (const g of await allRegs()) out[g.eventId] = (out[g.eventId] || 0) + (g.seats || 1);
  res.json(out);
}

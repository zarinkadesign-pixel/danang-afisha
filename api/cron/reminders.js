import { allRegs, r } from '../../lib/store.js'; import { ev, dLabel } from '../../lib/events.js'; import { send, h } from '../../lib/tg.js';
// Vercel Cron, ежедневно 02:00 UTC = 09:00 Вьетнам: напоминания «сегодня» и «завтра»
export default async function handler(req, res) {
  if (process.env.CRON_SECRET && req.headers.authorization !== `Bearer ${process.env.CRON_SECRET}`) return res.status(401).end();
  let sent = 0;
  for (const g of await allRegs()) {
    const e = ev(g.eventId); if (!e || !g.chatId || (e.day !== 0 && e.day !== 1)) continue;
    const kind = e.day === 0 ? 'today' : 'tomorrow';
    if (!(await r('SET', `sent:${g.id}:${kind}:${new Date().toISOString().slice(0, 10)}`, '1', 'NX', 'EX', 172800))) continue;
    const t = kind === 'today' ? 'Сегодня' : 'Завтра';
    const x = await send(g.chatId, `⏰ <b>${t}: ${h(e.title)}</b>\n${dLabel(e)} · 📍 ${h(e.place)}\nБилет: <code>${g.id}</code> · мест: ${g.seats}\nДо встречи!`);
    if (x.ok) sent++;
  }
  res.json({ sent });
}

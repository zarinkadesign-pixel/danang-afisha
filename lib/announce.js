import { subscribers, unsubscribe } from './store.js'; import { send, h } from './tg.js'; import { SITE, dLabel, money, CATS } from './events.js';
export async function announce(e) {
  const text = `✨ <b>Новое событие</b>\n\n<b>${h(e.title)}</b>\n${CATS[e.cat]} · ${dLabel(e)}\n📍 ${h(e.place)}\n💳 ${money(e.price)}\n\n${h(e.desc)}`;
  const kb = { reply_markup: { inline_keyboard: [[{ text: 'Зарегистрироваться', url: `${SITE}/#/event/${e.id}` }]] } };
  let sent = 0, failed = 0;
  for (const id of await subscribers()) { const r = await send(id, text, kb); if (r.ok) sent++; else { failed++; if (r.error_code === 403) await unsubscribe(id); } }
  return { sent, failed };
}

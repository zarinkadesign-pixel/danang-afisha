import { hasStore, getReg, saveReg, chatRegs, subscribe, unsubscribe, r, adminChat } from '../lib/store.js';
import { upcoming, ev, dLabel, money, SITE, CATS } from '../lib/events.js'; import { send, h } from '../lib/tg.js'; import { announce } from '../lib/announce.js';
const btn = e => [{ text: `Зарегистрироваться · ${e.title.slice(0, 28)}`, url: `${SITE}/#/event/${e.id}` }];
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('ok');
  if (process.env.TG_WEBHOOK_SECRET && req.headers['x-telegram-bot-api-secret-token'] !== process.env.TG_WEBHOOK_SECRET) return res.status(401).end();
  const m = req.body?.message; if (!m?.text) return res.json({ ok: true });
  const chat = m.chat.id, user = m.from?.username || '', [cmd0, ...rest] = m.text.trim().split(/\s+/), cmd = cmd0.split('@')[0].toLowerCase(), arg = rest.join(' ');
  try {
    if (!hasStore()) { await send(chat, 'Бот запускается — база ещё не подключена. Попробуйте чуть позже 🙏'); return res.json({ ok: true }); }
    if (cmd === '/start') {
      await subscribe(chat, user);
      const g = arg ? await getReg(arg.toUpperCase()) : null;
      if (g) { g.chatId = chat; await saveReg(g); const e = ev(g.eventId);
        await send(chat, `✅ <b>Регистрация подтверждена</b>\n\n<b>${h(e?.title)}</b>\n🗓 ${e ? dLabel(e) : ''}\n📍 ${h(e?.place)}\nБилет: <code>${g.id}</code> · мест: ${g.seats}\n\nНапомню накануне и в день события.`, { reply_markup: { inline_keyboard: [[{ text: 'Открыть билет', url: `${SITE}/#/ticket/${g.id}` }]] } });
        const a = await adminChat(); if (a) await send(a, `🔗 ${g.id} привязал Telegram${user ? ' @' + h(user) : ''}`);
      } else await send(chat, `<b>Добро пожаловать в AMAI EVENTS · Дананг</b> ✨\n\nВы подписаны на анонсы событий.\n\n/events — ближайшие события\n/my — мои регистрации\n/stop — отписаться от анонсов`);
    } else if (cmd === '/events') {
      const l = upcoming().slice(0, 8);
      await send(chat, '<b>Ближайшие события</b>\n\n' + l.map(e => `• <b>${h(e.title)}</b>\n  ${dLabel(e)} · ${h(e.place)} · ${money(e.price)}`).join('\n'), { reply_markup: { inline_keyboard: l.map(btn) } });
    } else if (cmd === '/my') {
      const l = await chatRegs(chat);
      await send(chat, l.length ? '<b>Мои регистрации</b>\n\n' + l.map(g => { const e = ev(g.eventId); return `• <b>${h(e?.title)}</b> — ${e ? dLabel(e) : ''}\n  Билет <code>${g.id}</code> · мест: ${g.seats}`; }).join('\n') : 'Пока нет регистраций. Выберите событие: /events');
    } else if (cmd === '/stop') { await unsubscribe(chat); await send(chat, 'Вы отписаны от анонсов. Напоминания по билетам останутся. Вернуться — /start');
    } else if (cmd === '/admin') {
      if (process.env.ADMIN_SECRET && arg === process.env.ADMIN_SECRET) { await r('SET', 'admin_chat', String(chat)); await send(chat, '👑 Этот чат назначен админским: сюда будут приходить новые регистрации.\n/announce &lt;eventId&gt; — разослать анонс'); }
      else await send(chat, 'Неверный код.');
    } else if (cmd === '/announce') {
      if (String(await adminChat()) !== String(chat)) await send(chat, 'Команда только для админа.');
      else { const e = ev(arg); if (!e) await send(chat, 'ID событий:\n' + upcoming().map(x => `<code>${x.id}</code> — ${h(x.title)}`).join('\n')); else { const s = await announce(e); await send(chat, `Разослано: ${s.sent}, ошибок: ${s.failed}`); } }
    } else await send(chat, '/events — ближайшие события\n/my — мои регистрации\n/stop — отписаться');
  } catch (err) { console.error(err); await send(chat, 'Что-то пошло не так, попробуйте ещё раз.').catch(() => {}); }
  res.json({ ok: true });
}

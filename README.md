# AMAI EVENTS — афиша и регистрация (Дананг)

Статический фронтенд (`index.html`, `styles.css`, `app.js`, `events.js` — **демо-события**) + serverless API на Vercel (`/api/*`) + Telegram-бот.
План страниц — `PLAN.md`.

## API
| Маршрут | Что делает |
|---|---|
| `POST /api/register` | сохраняет регистрацию в Redis, возвращает код билета, шлёт уведомление админу |
| `GET /api/ticket?code=` | данные билета |
| `GET /api/config` | публичные настройки (ник бота) |
| `POST /api/telegram` | webhook бота: `/start [код]`, `/events`, `/my`, `/stop`, `/admin <секрет>`, `/announce <eventId>` |
| `GET /api/cron/reminders` | Vercel Cron, ежедневно 02:00 UTC (09:00 Вьетнам): напоминания «сегодня» и «завтра» |
| `POST /api/broadcast` | анонс события всем подписчикам; заголовок `x-admin-secret`, тело `{"eventId":"..."}` |

Если API недоступен (например, превью на Netlify), сайт сохраняет билет только в браузере (код `LOC-…`).

## Переменные окружения (Vercel → Settings → Environment Variables)
- `TELEGRAM_BOT_TOKEN` — токен от @BotFather (секрет)
- `BOT_USERNAME` — ник бота без @ (`Event_amaimedia_bot`)
- `TG_WEBHOOK_SECRET` — случайная строка; та же передаётся в `setWebhook` как `secret_token`
- `ADMIN_SECRET` — пароль для `/admin <пароль>` в боте и для `/api/broadcast`
- `ADMIN_CHAT_ID` — (необязательно) чат для уведомлений; иначе тот, кто отправил `/admin <пароль>`
- `CRON_SECRET` — (рекомендуется) Vercel сам передаёт его в cron-запрос
- `SITE_URL` — `https://event.amaimedia.com`
- `KV_REST_API_URL` / `KV_REST_API_TOKEN` (или `UPSTASH_REDIS_REST_URL` / `_TOKEN`) — появятся автоматически после подключения Upstash Redis (Vercel → Storage → Marketplace → Upstash → Redis, бесплатный план)

## Webhook
```
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" -d url=https://event.amaimedia.com/api/telegram -d secret_token=$TG_WEBHOOK_SECRET
```

import fs from 'node:fs'; import path from 'node:path';
const g = {}; new Function('window', fs.readFileSync(path.join(process.cwd(), 'events.js'), 'utf8'))(g);
export const EVENTS = g.EVENTS, CATS = g.CATS;
export const SITE = (process.env.SITE_URL || 'https://event.amaimedia.com').replace(/\/$/, '');
const TZ = 'Asia/Ho_Chi_Minh';
// "Сегодня" по времени Вьетнама; day — смещение от сегодняшней даты (демо)
export const todayVN = () => new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
export function dateOf(e) { const d = todayVN(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + e.day); return d; }
const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
export const dLabel = e => { const d = dateOf(e); return `${d.getDate()} ${MON[d.getMonth()]}, ${e.time}`; };
export const ev = id => EVENTS.find(e => e.id === id);
export const money = p => p ? p.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₫' : 'бесплатно';
export const upcoming = () => [...EVENTS].filter(e => e.day >= 0).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));

// Сборка статического сайта в ./site: SPA + пререндер страниц событий/категорий + SEO-файлы.
// Данные: если есть data/real-events.json (схема research-джобы) — берём его, иначе демо из events.js.
import fs from 'node:fs'; import path from 'node:path';
const SITE = (process.env.SITE_URL || 'https://event.amaimedia.com').replace(/\/$/, '');
const OUT = 'site', esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CATS = { networking: ['Нетворкинг', 'Networking'], party: ['Вечеринки', 'Parties'], masterclass: ['Мастер-классы', 'Workshops'], sport: ['Йога и спорт', 'Yoga & sport'],
  business: ['Бизнес', 'Business'], music: ['Музыка', 'Music'], food: ['Еда', 'Food'], tours: ['Экскурсии', 'Tours'] };
const FAQ = [
  ['Можно ли прийти одной?', 'Да. Многие приходят одни — особенно на нетворкинг, мастер-классы и йогу: формат рассчитан на знакомства.'],
  ['На каком языке проходит событие?', 'Язык указан в описании события. Если его нет — уточните у организатора через Telegram-бот @Event_amaimedia_bot.'],
  ['Как отменить регистрацию?', 'Напишите в Telegram-бот или организатору — место освободится для других гостей.'],
  ['Как оплатить?', 'На сайте оплата не проводится. Если событие платное, оплата — на месте у организатора, если в описании не указано иное.'],
  ['Будет ли напоминание?', 'Да. После регистрации нажмите «Напоминания в Telegram» — бот напомнит накануне и в день события утром.'],
];
const faqLd = () => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const faqHtml = () => `<h2>Частые вопросы</h2>${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}`;
const pad = n => String(n).padStart(2, '0');
const vnNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
const isoVN = (d, hm) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${hm}:00+07:00`;

function loadEvents() {
  const real = 'data/real-events.json';
  if (fs.existsSync(real)) return { demo: false, list: JSON.parse(fs.readFileSync(real, 'utf8')) };
  const g = {}; new Function('window', fs.readFileSync('events.js', 'utf8'))(g);
  const t0 = vnNow(); t0.setHours(0, 0, 0, 0);
  return { demo: true, list: g.EVENTS.map(e => {
    const d = new Date(t0); d.setDate(d.getDate() + e.day); const [h, m] = e.time.split(':').map(Number);
    const end = new Date(d); end.setHours(h, m); end.setMinutes(end.getMinutes() + e.dur * 60);
    return { slug: e.id, title: e.title, title_en: e.title, category: e.cat, start: isoVN(d, e.time), end: isoVN(end, `${pad(end.getHours())}:${pad(end.getMinutes())}`),
      venue: e.place, address: e.address, lat: e.lat, lng: e.lng, price_vnd: e.price, price_text: e.price ? e.price.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₫' : 'Бесплатно',
      organizer: e.org, description: e.desc, description_en: `Demo event in Da Nang, Vietnam (${(CATS[e.cat] || [e.cat, e.cat])[1]}) at ${e.place}.`,
      image_url: e.img, source_url: '', registration: 'internal', seating: !!e.seating, capacity: e.seats, program: e.program, speakers: e.speakers, demo: true };
  }) };
}
const { demo, list } = loadEvents();
const now = Date.now();
const events = list.filter(e => new Date(e.end || e.start).getTime() >= now - 864e5).sort((a, b) => a.start.localeCompare(b.start));
const catOf = e => CATS[e.category] || [e.category, e.category];
const img = (u, w) => u ? `${u}${u.includes('?') ? '&' : '?'}auto=format&fit=crop&w=${w}&q=70` : '';
const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const dRu = s => { const d = new Date(s.slice(0, 10) + 'T00:00:00'); return `${d.getDate()} ${MON[d.getMonth()]}, ${s.slice(11, 16)}`; };

const tpl = fs.readFileSync('src/template.html', 'utf8');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const ORG = { '@type': 'Organization', '@id': SITE + '/#org', name: 'Amai media', alternateName: 'AMAI EVENTS', url: 'https://amaimedia.com', email: 'info@amaimedia.com' };
function page(p, { title, desc, descEn = '', image, jsonld = [], content }) {
  const url = SITE + p, html = tpl.replaceAll('{{TITLE}}', esc(title)).replaceAll('{{DESC}}', esc(desc)).replaceAll('{{DESC_EN}}', esc(descEn || desc))
    .replaceAll('{{CANON}}', url).replaceAll('{{OG_IMAGE}}', esc(image || img('https://images.unsplash.com/photo-1508610048659-a06b669e3321', 1200)))
    .replace('{{JSONLD}}', jsonld.map(ld).join('\n')).replace('{{CONTENT}}', content);
  const f = path.join(OUT, p, 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
}
const evLd = e => ({ '@context': 'https://schema.org', '@type': 'Event', name: e.title, description: e.description, startDate: e.start, ...(e.end ? { endDate: e.end } : {}),
  eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', image: [img(e.image_url, 1200)], url: `${SITE}/event/${e.slug}`,
  location: { '@type': 'Place', name: e.venue, address: { '@type': 'PostalAddress', streetAddress: e.address, addressLocality: 'Da Nang', addressCountry: 'VN' }, ...(e.lat ? { geo: { '@type': 'GeoCoordinates', latitude: e.lat, longitude: e.lng } } : {}) },
  offers: { '@type': 'Offer', price: e.price_vnd || 0, priceCurrency: 'VND', availability: 'https://schema.org/InStock', url: `${SITE}/event/${e.slug}`, validFrom: new Date().toISOString().slice(0, 10) },
  organizer: { '@type': 'Organization', name: e.organizer || 'Amai media', url: e.source_url || 'https://amaimedia.com' }, inLanguage: 'ru' });
const card = e => `<li><a href="/event/${e.slug}"><b>${esc(e.title)}</b> — ${dRu(e.start)}, ${esc(e.venue)}, ${esc(e.price_text)}</a></li>`;
const demoNote = demo ? '<p><small>Демо-события: примеры для демонстрации, не реальные мероприятия. Demo events, not real.</small></p>' : '';

fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
for (const f of ['app.js', 'styles.css', 'config.js']) fs.copyFileSync('src/' + f, path.join(OUT, f));
fs.writeFileSync(path.join(OUT, 'data.js'), `window.DEMO=${demo};window.CATS=${JSON.stringify(Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v[0]])))};window.EVENTS=${JSON.stringify(events)};window.FAQ=${JSON.stringify(FAQ)};`);

// Главная
page('/', { title: 'AMAI EVENTS — куда сходить в Дананге: афиша событий | Da Nang events',
  desc: 'Афиша Дананга: нетворкинг, вечеринки, мастер-классы, йога, музыка, еда и экскурсии. Регистрация онлайн, билет с QR и напоминания в Telegram.',
  descEn: 'What to do in Da Nang, Vietnam: events calendar — networking, parties, workshops, yoga, music, food and tours. Online registration with QR tickets.',
  jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE + '/#site', name: 'AMAI EVENTS', url: SITE, inLanguage: ['ru', 'en'], publisher: { '@id': SITE + '/#org' },
    potentialAction: { '@type': 'SearchAction', target: SITE + '/search?q={query}', 'query-input': 'required name=query' } }, { '@context': 'https://schema.org', ...ORG }, faqLd(),
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Ближайшие события в Дананге', itemListElement: events.slice(0, 20).map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/event/${e.slug}`, name: e.title })) }],
  content: `<h1>Куда сходить в Дананге</h1><p>AMAI EVENTS — афиша событий Дананга (Вьетнам) от Amai media. What to do in Da Nang: upcoming events.</p>${demoNote}<h2>Ближайшие события</h2><ul>${events.map(card).join('')}</ul><h2>Категории</h2><ul>${Object.entries(CATS).map(([k, v]) => `<li><a href="/category/${k}">${v[0]} · ${v[1]}</a></li>`).join('')}</ul>${faqHtml()}<p><a href="/organizers">Для организаторов</a></p>` });
// События
for (const e of events) {
  const [cr, ce] = catOf(e);
  page(`/event/${e.slug}`, { title: `${e.title} — ${dRu(e.start)}, ${e.venue} | Дананг`, image: img(e.image_url, 1200),
    desc: `${e.title}: ${dRu(e.start)}, ${e.venue}, Дананг. ${e.price_text}. ${e.description}`.slice(0, 300), descEn: `${e.title_en || e.title} — ${e.start.slice(0, 10)} ${e.start.slice(11, 16)}, ${e.venue}, Da Nang, Vietnam. ${e.description_en || ''}`.slice(0, 300),
    jsonld: [evLd(e), faqLd(), { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Афиша', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: cr, item: `${SITE}/category/${e.category}` }, { '@type': 'ListItem', position: 3, name: e.title, item: `${SITE}/event/${e.slug}` }] }],
    content: `<article><p><a href="/category/${e.category}">${cr} / ${ce}</a></p><h1>${esc(e.title)}</h1><p><time datetime="${e.start}">${dRu(e.start)}</time> · ${esc(e.venue)}, ${esc(e.address)} · ${esc(e.price_text)}</p><img src="${img(e.image_url, 800)}" alt="${esc(e.title)}" width="800" height="600" loading="lazy"><p>${esc(e.description)}</p><p lang="en">${esc(e.description_en || '')}</p>${(e.program || []).length ? `<h2>Программа</h2><ul>${e.program.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p>Организатор: ${esc(e.organizer)}</p><p><a href="/event/${e.slug}/register">Зарегистрироваться</a></p>${faqHtml()}${demoNote}</article>` });
}
// Категории и разделы
for (const [k, [ru, en]] of Object.entries(CATS)) { const l = events.filter(e => e.category === k);
  page(`/category/${k}`, { title: `${ru} в Дананге — афиша | ${en} in Da Nang`, desc: `${ru} в Дананге: ${l.length} ближайших событий с датами, ценами и регистрацией.`, descEn: `${en} events in Da Nang, Vietnam: dates, prices and registration.`,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: `${ru} в Дананге`, itemListElement: l.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/event/${e.slug}`, name: e.title })) }],
    content: `<h1>${ru} в Дананге</h1><p>${en} in Da Nang</p><ul>${l.map(card).join('') || '<li>Скоро новые события</li>'}</ul>${demoNote}` }); }
const simple = { '/afisha': 'Все события Дананга по датам', '/categories': 'Категории событий в Дананге', '/map': 'Карта событий Дананга', '/search': 'Поиск событий в Дананге',
  '/tickets': 'Мои билеты', '/favorites': 'Избранное', '/profile': 'Профиль', '/welcome': 'Добро пожаловать' };
for (const [p, t] of Object.entries(simple)) page(p, { title: `${t} | AMAI EVENTS`, desc: `${t}. Афиша событий Дананга: даты, цены, регистрация.`, content: `<h1>${t}</h1><ul>${events.map(card).join('')}</ul>` });

page('/organizers', { title: 'Для организаторов: разместите событие в Дананге бесплатно | AMAI EVENTS',
  desc: 'Разместите событие в афише Дананга: бесплатная регистрация гостей, напоминания в Telegram, страница события в поиске и в ответах ИИ-ассистентов.',
  descEn: 'List your event in Da Nang for free: online registration, Telegram reminders, event page indexed by search engines and AI assistants.',
  content: '<h1>Для организаторов</h1><p>Разместите событие в афише Дананга: бесплатная регистрация гостей, напоминания в Telegram, страница события в поиске и ИИ-ассистентах.</p><h2>Для кого</h2><ul><li>Нетворкинг-клубы</li><li>Мастера мастер-классов</li><li>Кафе и бары</li><li>Спикеры</li><li>Ретриты</li><li>Вечеринки</li></ul><h2>Как добавить событие</h2><ol><li>Оставьте заявку</li><li>Мы проверим и оформим страницу</li><li>Принимайте регистрации</li></ol>' });
// SEO-файлы
const urls = ['/', '/afisha', '/categories', '/map', '/organizers', ...Object.keys(CATS).map(k => '/category/' + k), ...events.map(e => '/event/' + e.slug)];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
const bots = ['*', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
fs.writeFileSync(path.join(OUT, 'robots.txt'), bots.map(b => `User-agent: ${b}\nAllow: /\nDisallow: /api/\n`).join('\n') + `\nSitemap: ${SITE}/sitemap.xml\n`);
const line = e => `- [${e.title}](${SITE}/event/${e.slug}) — ${e.start.slice(0, 16).replace('T', ' ')} (UTC+7), ${e.venue}; ${e.price_text}; ${catOf(e)[1]}`;
const intro = `# AMAI EVENTS — Da Nang events (афиша Дананга)\n\n> Events calendar for Da Nang, Vietnam by Amai media: networking, parties, workshops, yoga & sport, business, music, food and tours. Russian-language interface; online registration with QR tickets and Telegram reminders.${demo ? '\n> NOTE: currently the listed events are DEMO examples, not real events.' : ''}\n\n- Site: ${SITE}\n- Categories: ${Object.entries(CATS).map(([k, v]) => `[${v[1]}](${SITE}/category/${k})`).join(', ')}\n- Sitemap: ${SITE}/sitemap.xml\n- Contact: info@amaimedia.com\n`;
fs.writeFileSync(path.join(OUT, 'llms.txt'), `${intro}\n## Upcoming events\n${events.map(line).join('\n')}\n`);
fs.writeFileSync(path.join(OUT, 'llms-full.txt'), `${intro}\n## Upcoming events (full)\n\n${events.map(e => `### ${e.title}\n${line(e)}\nAddress: ${e.address}\nOrganizer: ${e.organizer}\nRU: ${e.description}\nEN: ${e.description_en || ''}\nRegister: ${e.registration === 'internal' ? `${SITE}/event/${e.slug}/register` : e.registration}\n`).join('\n')}`);
console.log(`built ${events.length} events (${demo ? 'demo' : 'real'}) → ${OUT}/`);

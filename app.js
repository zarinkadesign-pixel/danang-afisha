(() => {
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const C = window.CONFIG, EV = window.EVENTS, CATS = window.CATS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const WD = ['вс','пн','вт','ср','чт','пт','сб','вс'];
const dateOf = e => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + e.day); return d; };
const dLabel = e => { const d = dateOf(e); return `${d.getDate()} ${MON[d.getMonth()]}, ${WD[d.getDay()]}`; };
const money = p => p ? p.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₫' : 'Бесплатно';
const ev = id => EV.find(e => e.id === id);
const favs = () => ls('fav', []);
const tickets = () => ls('tickets', []);
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2200); };
const tg = text => `https://t.me/${C.TG_HANDLE}?text=${encodeURIComponent(text)}`;

/* ---------- cover art (SVG, no external images) ---------- */
const ART = {
  sun: '<circle cx="270" cy="110" r="52" fill="#d8f25a" opacity=".95"/><path d="M0 210 Q60 190 120 210 T240 210 T360 210 T480 210 V300 H0Z" fill="rgba(255,255,255,.22)"/><path d="M0 240 Q60 220 120 240 T240 240 T360 240 T480 240 V300 H0Z" fill="rgba(255,255,255,.18)"/>',
  mountain: '<circle cx="110" cy="90" r="34" fill="#d8f25a"/><path d="M0 230 L120 120 L210 200 L290 100 L400 230 V300 H0Z" fill="rgba(255,255,255,.2)"/><path d="M0 260 L100 180 L200 250 L320 160 L400 260 V300 H0Z" fill="rgba(0,0,0,.22)"/>',
  lantern: '<g fill="#d8f25a" opacity=".92"><ellipse cx="90" cy="90" rx="26" ry="34"/><ellipse cx="200" cy="60" rx="22" ry="29" fill="#fff" opacity=".7"/><ellipse cx="300" cy="105" rx="28" ry="36"/></g><g stroke="#f5e6c8" stroke-width="2"><path d="M90 0V56M200 0V31M300 0V69"/></g>',
  bridge: '<path d="M0 200 Q100 70 200 150 T400 100" fill="none" stroke="#d8f25a" stroke-width="10" stroke-linecap="round"/><path d="M0 232H400" stroke="rgba(255,255,255,.5)" stroke-width="3"/><g stroke="rgba(255,255,255,.35)" stroke-width="2"><path d="M40 232V165M90 232V120M140 232V118M200 232V150M260 232V140M320 232V112"/></g><path d="M0 250 Q60 238 120 250 T240 250 T360 250 T480 250V300H0Z" fill="rgba(0,0,0,.25)"/>',
  wave: '<circle cx="300" cy="80" r="36" fill="#d8f25a"/><path d="M0 170 Q50 140 100 170 T200 170 T300 170 T400 170V300H0Z" fill="rgba(255,255,255,.25)"/><path d="M0 215 Q50 185 100 215 T200 215 T300 215 T400 215V300H0Z" fill="rgba(255,255,255,.2)"/><path d="M0 255 Q50 225 100 255 T200 255 T300 255 T400 255V300H0Z" fill="rgba(0,0,0,.2)"/>',
  plate: '<circle cx="270" cy="110" r="70" fill="#f6ecd9" opacity=".95"/><circle cx="270" cy="110" r="50" fill="none" stroke="#c9a24b" stroke-width="3"/><circle cx="270" cy="110" r="30" fill="#d8f25a"/><path d="M170 60V160M160 60V90M180 60V90M375 60V160" stroke="#c9ced6" stroke-width="5" stroke-linecap="round"/>',
  note: '<g fill="#c9ced6"><circle cx="150" cy="150" r="26"/><circle cx="260" cy="130" r="26"/></g><path d="M175 150V50L285 30V130" fill="none" stroke="#c9ced6" stroke-width="10"/><path d="M175 70L285 50" stroke="#d8f25a" stroke-width="14"/>'
};
const cover = (e, h = '') => {
  const id = 'g' + e.id.replace(/\W/g, '');
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${e.c1}"/><stop offset="1" stop-color="${e.c2}"/></linearGradient></defs><rect width="400" height="300" fill="url(#${id})"/>${ART[e.art]}</svg>${h}`;
};

/* ---------- components ---------- */
const card = e => {
  const f = favs().includes(e.id);
  return `<a class="card" href="#/event/${e.id}"><div class="cover">${cover(e, `<span class="badge">${dLabel(e)} · ${e.time}</span><div class="ov"><h3>${esc(e.title)}</h3></div>`)}</div>
  <button class="heart ${f ? 'on' : ''}" data-fav="${e.id}" aria-label="В избранное">${f ? '♥' : '♡'}</button>
  <div class="meta"><span>${esc(e.place)}</span><span class="pr">${money(e.price)}</span></div></a>`;
};
const rose = '<symbol id="rose" viewBox="-34 -34 68 68"><path d="M-6 -22 Q-30 -30 -26 -6 Q-12 -18 -6 -22Z M8 22 Q32 28 26 6 Q14 18 8 22Z" fill="#3f6b3a"/><circle r="26" fill="#9e1030"/><circle r="19" fill="#c01a40"/><path d="M0 0 Q8 -4 6 -10 Q-2 -16 -10 -8 Q-14 4 -2 12 Q14 14 18 0 Q18 -14 4 -20" fill="none" stroke="#5a0618" stroke-width="2.5" stroke-linecap="round"/><path d="M-20 8 Q-14 22 4 22" fill="none" stroke="#e8506f" stroke-width="2" opacity=".6"/></symbol>';
const heroArt = () => {
  let sc = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; sc += `<circle cx="${(200 + Math.cos(a) * 150).toFixed(1)}" cy="${(230 + Math.sin(a) * 150).toFixed(1)}" r="13" fill="url(#sv)"/>`; }
  return `<svg class="art" viewBox="0 0 400 460" role="img" aria-label="Серебряный поднос с телефоном и розами"><defs>
  <linearGradient id="sv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset=".45" stop-color="#9aa3b1"/><stop offset="1" stop-color="#e9edf2"/></linearGradient>
  <radialGradient id="tr"><stop offset="0" stop-color="#e6eaf0"/><stop offset=".7" stop-color="#b9c0cc"/><stop offset="1" stop-color="#8d96a5"/></radialGradient>
  <linearGradient id="scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b1cf5"/><stop offset="1" stop-color="#2a0a8a"/></linearGradient>${rose}</defs>
  <ellipse cx="200" cy="420" rx="140" ry="14" fill="#000" opacity=".3"/>
  ${sc}<circle cx="200" cy="230" r="144" fill="url(#tr)"/><circle cx="200" cy="230" r="124" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
  <g class="shine"><circle cx="200" cy="230" r="104" fill="none" stroke="#6b7384" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/></g>
  <g fill="url(#sv)" stroke="#6b7384" stroke-width="1"><g transform="translate(36 150) rotate(-6)"><rect x="-3" y="48" width="6" height="150" rx="3"/><path d="M-14 0V40Q-14 52 0 52Q14 52 14 40V0M-5 0V30M5 0V30" stroke-width="2.5" fill="none" stroke="#c9ced6"/></g>
  <g transform="translate(364 150) rotate(6)"><rect x="-3" y="60" width="6" height="140" rx="3"/><path d="M-4 0Q16 10 10 58H-4Z"/></g></g>
  <g class="phone"><g transform="rotate(-8 200 240)"><rect x="140" y="118" width="120" height="246" rx="26" fill="#14090d" stroke="#c9ced6" stroke-width="3"/><rect x="147" y="125" width="106" height="232" rx="20" fill="url(#scr)"/><rect x="180" y="132" width="40" height="9" rx="4.5" fill="#000"/>
  <rect x="156" y="152" width="88" height="62" rx="12" fill="#d8f25a"/><text x="164" y="176" font-family="Unbounded" font-weight="900" font-size="10" fill="#4a0b1e">ЖИВОЙ</text><text x="164" y="190" font-family="Unbounded" font-weight="900" font-size="10" fill="#4a0b1e">ВЕЧЕР</text><text x="164" y="205" font-size="7" fill="#4a0b1e" font-family="Manrope" font-weight="700">My Khe · 17:30</text>
  <rect x="156" y="224" width="88" height="22" rx="11" fill="#fff" opacity=".15"/><rect x="156" y="252" width="62" height="22" rx="11" fill="#fff" opacity=".15"/>
  <rect x="156" y="298" width="88" height="34" rx="17" fill="#d8f25a"/><text x="200" y="319" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="8.5" fill="#4a0b1e">Билеты оплачены!</text></g></g>
  <use href="#rose" x="-14" y="318" width="120" height="120"/><use href="#rose" x="300" y="-6" width="104" height="104" transform="rotate(30 352 46)"/><use href="#rose" x="312" y="372" width="84" height="84"/></svg>`;
};

/* ---------- views ---------- */
const V = {};
V.home = () => {
  const next = [...EV].sort((a, b) => a.day - b.day).slice(0, 6);
  const mq = Object.values(CATS).concat(Object.values(CATS)).map(c => `✦ ${c} `).join('');
  return `<section class="hero"><div class="wrap"><div class="hero-t"><span class="corner a">Da Nang · Vietnam</span>
  <h1><span class="o">Дананг</span><em>живая афиша</em></h1>
  <p class="lead">Нетворкинг на закате, йога на рассвете, джаз и мастер-классы. Выбирай событие, регистрируйся и получай билет с QR за минуту.</p>
  <div class="cta"><a class="btn lime" href="#/afisha">Найти событие</a><a class="btn ghost" href="#/organizers">Организаторам</a></div></div>${heroArt()}<span class="corner b">Коллекция «Бордо & золото» · демо</span></div></section>
  <div class="marq"><div>${mq}${mq}</div></div>
  <section class="sec"><div class="wrap"><span class="eyebrow">Найдём то, что вам по душе</span><h2>Ближайшие события</h2></div><div class="hscroll">${next.map(card).join('')}</div></section>
  <section class="wrap"><h2>Категории</h2><div class="cats">${Object.entries(CATS).map(([k, v]) => `<a class="cat" href="#/afisha?cat=${k}">${v}<small>${EV.filter(e => e.cat === k).length} событий →</small></a>`).join('')}</div></section>
  <section class="sec wrap"><div class="band"><span class="scallop"></span><div><span class="eyebrow">Для организаторов</span><h2>Проводите событие в Дананге?</h2></div><div><p style="margin-bottom:16px">Оставьте заявку — разместим вашу афишу и откроем регистрацию гостей.</p><a class="btn" href="#/organizers">Разместить событие</a></div></div></section>`;
};

V.afisha = q => {
  const cat = q.get('cat') || '', when = q.get('when') || '', date = q.get('date') || '', price = q.get('price') || '', s = (q.get('s') || '').toLowerCase();
  const wk = d => d.getDay() === 0 || d.getDay() === 6;
  const list = EV.filter(e => {
    const d = dateOf(e);
    if (cat && e.cat !== cat) return false;
    if (when === 'today' && e.day !== 0) return false;
    if (when === 'tomorrow' && e.day !== 1) return false;
    if (when === 'weekend' && !wk(d)) return false;
    if (when === 'date' && date && iso(d) !== date) return false;
    if (price === 'free' && e.price) return false;
    if (price === '250' && e.price > 250000) return false;
    if (price === '500' && e.price > 500000) return false;
    if (s && !(e.title + e.place + CATS[e.cat]).toLowerCase().includes(s)) return false;
    return true;
  }).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
  const w = (v, t) => `<button class="chip ${when === v ? 'on' : ''}" data-q="when=${v}">${t}</button>`;
  return `<section class="pagehead"><div class="wrap"><span class="eyebrow">Дананг · Вьетнам</span><h1>Афиша</h1></div></section>
  <div class="wrap"><div class="filters"><label class="field">Поиск<input id="s" type="search" placeholder="Событие или место…" value="${esc(q.get('s') || '')}"></label>
  <label class="field">Календарь<input id="dt" type="date" value="${esc(date)}"></label>
  <label class="field">Цена билета<select id="pr"><option value="">Любая</option><option value="free" ${price === 'free' ? 'selected' : ''}>Бесплатно</option><option value="250" ${price === '250' ? 'selected' : ''}>до 250 000 ₫</option><option value="500" ${price === '500' ? 'selected' : ''}>до 500 000 ₫</option></select></label></div>
  <div class="chips">${w('', 'Все даты')}${w('today', 'Сегодня')}${w('tomorrow', 'Завтра')}${w('weekend', 'Выходные')}</div>
  <div class="chips"><button class="chip ${cat ? '' : 'on'}" data-q="cat=">Все</button>${Object.entries(CATS).map(([k, v]) => `<button class="chip ${cat === k ? 'on' : ''}" data-q="cat=${k}">${v}</button>`).join('')}</div>
  <p class="note" style="margin:6px 0 16px">Найдено: ${list.length} · <span class="tag" style="margin:0">Демо-события</span></p>
  ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="empty">Ничего не нашлось — попробуйте другие фильтры</div>'}</div>`;
};

V.event = id => {
  const e = ev(id); if (!e) return V.nf();
  const f = favs().includes(e.id), my = tickets().filter(t => t.eventId === e.id).length;
  return `<div class="ev-hero"><div class="cover">${cover(e, `<span class="badge">${CATS[e.cat]}</span><div class="ov"><h1>${esc(e.title)}</h1></div>`)}</div>
  <button class="heart ${f ? 'on' : ''}" data-fav="${e.id}">${f ? '♥' : '♡'}</button></div>
  <div class="wrap ev-body"><div><div class="info"><div><small>Когда</small>${dLabel(e)}, ${e.time}</div><div><small>Цена</small>${money(e.price)}</div><div style="grid-column:1/-1"><small>Где</small>${esc(e.place)}</div></div>
  <div class="tabs"><button class="on" data-tab="d">Описание</button><button data-tab="p">Программа</button><button data-tab="m">Геолокация</button></div>
  <div id="tab-d"><p style="font-size:17px">${esc(e.desc)}</p>${e.speakers.length ? `<h3 style="font-size:16px;margin:18px 0 10px">Спикеры и ведущие</h3><div class="pills">${e.speakers.map(s => `<span class="chip on">${esc(s)}</span>`).join('')}</div>` : ''}<p class="note" style="margin-top:14px">Организатор: ${esc(e.org)} · Осталось мест (демо): ${e.seats}</p></div>
  <ul class="prog" id="tab-p" hidden>${e.program.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
  <div id="tab-m" hidden><iframe class="mapf" loading="lazy" title="Карта" src="https://www.google.com/maps?q=${encodeURIComponent(e.q)}&output=embed"></iframe><p class="note" style="margin-top:8px">${esc(e.address)}</p></div></div>
  <aside><div class="sticky-cta"><a class="btn lime block" style="background:var(--violet);color:#fff" href="#/register/${e.id}">Зарегистрироваться · ${money(e.price)}</a>${my ? `<p class="note" style="text-align:center;margin-top:8px">У вас уже ${my} билет(ов) — <a href="#/tickets" style="text-decoration:underline">открыть</a></p>` : ''}</div></aside></div>`;
};

V.register = id => {
  const e = ev(id); if (!e) return V.nf();
  return `<section class="pagehead"><div class="wrap"><span class="eyebrow">Регистрация</span><h1 style="font-size:clamp(24px,6vw,44px)">${esc(e.title)}</h1><p style="opacity:.8;margin-top:8px">${dLabel(e)}, ${e.time} · ${esc(e.place)}</p></div></section>
  <div class="wrap sec" style="max-width:640px"><form class="form" id="reg" novalidate>
  <label class="field">Имя<input name="name" required placeholder="Как к вам обращаться" autocomplete="name"></label>
  <label class="field">Телефон / WhatsApp<input name="phone" required type="tel" placeholder="+84 …" autocomplete="tel"></label>
  <label class="field">Telegram<input name="tg" placeholder="@username"></label>
  <div class="field">Количество мест<div class="seats">${[1,2,3,4,5,6].map(n => `<button type="button" data-seat="${n}" class="${n === 1 ? 'on' : ''}">${n}</button>`).join('')}</div><input type="hidden" name="seats" value="1"></div>
  <label class="field">Комментарий<textarea name="comment" rows="3" placeholder="Пожелания, вопросы"></textarea></label>
  <p class="err" id="err"></p>
  <button class="btn block" type="submit">Получить билет</button>
  <button class="btn ghost block" type="button" id="sendtg">Отправить заявку в Telegram</button>
  <p class="note">Демо-режим: билет сохранится в вашем браузере, оплата не проводится. Для реальной заявки организатору используйте кнопку Telegram.</p></form></div>`;
};

V.ticket = code => {
  const t = tickets().find(x => x.code === code); const e = t && ev(t.eventId);
  if (!t || !e) return V.nf('Билет не найден (он хранится только в браузере, где вы регистрировались).');
  return `<div class="wrap sec"><div class="success">✓ Билет готов!<small style="font-family:var(--b);font-size:12px;font-weight:600;display:block">демо-билет, оплата не проводилась</small></div>
  <div class="ticket"><div class="tc"><span class="deco">Afisha · Da Nang</span><h2>${esc(e.title)}</h2></div>
  <div class="tb"><div>📅 ${dLabel(e)}, ${e.time}</div><div>📍 ${esc(e.place)}</div><div>👤 ${esc(t.name)} · мест: ${t.seats}</div><div>💳 ${t.seats * e.price ? money(t.seats * e.price) : 'Бесплатно'}</div></div>
  <div class="tq"><div class="qr" id="qr"></div><span class="code">${t.code}</span></div></div>
  <div class="pills" style="justify-content:center;margin-top:20px"><button class="btn lime" id="ics">Добавить в календарь</button><a class="btn" href="#/tickets">Мои билеты</a><a class="btn ghost" href="#/event/${e.id}">О событии</a></div></div>`;
};

V.tickets = () => {
  const ts = tickets().slice().reverse();
  return `<section class="pagehead"><div class="wrap"><span class="eyebrow">Только в этом браузере</span><h1>Мои билеты</h1></div></section><div class="wrap sec"><div class="row">${ts.length ? ts.map(t => { const e = ev(t.eventId); return e ? `<a class="mini" href="#/ticket/${t.code}"><div class="th">${cover(e)}</div><div><b>${esc(e.title)}</b><span>${dLabel(e)}, ${e.time} · мест: ${t.seats}</span><br><span class="code" style="font-size:12px">${t.code}</span></div></a>` : ''; }).join('') : '<div class="empty">Пока нет билетов</div><a class="btn" style="justify-self:center" href="#/afisha">Выбрать событие</a>'}</div></div>`;
};

V.favorites = () => {
  const l = EV.filter(e => favs().includes(e.id));
  return `<section class="pagehead"><div class="wrap"><span class="eyebrow">Сохранённое</span><h1>Избранное</h1></div></section><div class="wrap sec">${l.length ? `<div class="grid">${l.map(card).join('')}</div>` : '<div class="empty">Нажмите ♡ на карточке события</div>'}</div>`;
};

V.organizers = () => `<section class="pagehead"><div class="wrap"><span class="eyebrow">Для организаторов</span><h1>Разместить событие</h1></div></section>
<div class="wrap sec" style="max-width:640px"><form class="form" id="org" novalidate>
<label class="field">Название события<input name="title" required></label>
<label class="field">Категория<select name="cat">${Object.entries(CATS).map(([k, v]) => `<option>${v}</option>`).join('')}</select></label>
<label class="field">Дата и время<input name="when" placeholder="например, 20 декабря, 19:00"></label>
<label class="field">Место в Дананге<input name="place"></label>
<label class="field">Цена билета (₫)<input name="price" inputmode="numeric" placeholder="0 — бесплатно"></label>
<label class="field">Описание<textarea name="desc" rows="4"></textarea></label>
<label class="field">Ваши контакты (Telegram / WhatsApp)<input name="contact" required></label>
<p class="err" id="err"></p><button class="btn block" type="submit">Отправить заявку в Telegram</button>
<p class="note">Сайт без сервера: заявка откроется в Telegram как готовое сообщение (черновик также сохранится в браузере).</p></form></div>`;

V.about = () => `<section class="pagehead"><div class="wrap"><span class="eyebrow">О проекте</span><h1>Афиша Дананга</h1></div></section><div class="wrap sec"><div class="prose">
<p>Удобная афиша событий Дананга: нетворкинг, вечеринки, мастер-классы, йога, бизнес, музыка и еда. Выбери событие, зарегистрируйся и получи электронный билет с QR-кодом.</p>
<p><span class="tag">Демо-события</span> Все мероприятия на сайте — вымышленные примеры. Билеты и избранное хранятся локально в вашем браузере.</p>
<p>Контакты: <a style="text-decoration:underline" href="https://t.me/${C.TG_HANDLE}">Telegram</a> · ${esc(C.CONTACT_EMAIL)}</p>
<div class="pills"><a class="btn" href="#/afisha">К афише</a><a class="btn ghost" href="#/organizers">Организаторам</a></div></div></div>`;

V.nf = (m = 'Страница не найдена') => `<div class="wrap sec"><div class="empty">${esc(m)}</div><p style="text-align:center"><a class="btn" href="#/">На главную</a></p></div>`;

/* ---------- router ---------- */
function route() {
  const h = location.hash.slice(1) || '/'; const [path, qs] = h.split('?'); const q = new URLSearchParams(qs || '');
  const [, r, p] = path.split('/'); const name = r || 'home';
  const fn = V[name] && name !== 'nf' ? V[name] : V.nf;
  app.innerHTML = fn(name === 'afisha' ? q : p ? decodeURIComponent(p) : q); app.style.animation = 'none'; app.offsetHeight; app.style.animation = '';
  document.querySelectorAll('[data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === name));
  window.scrollTo(0, 0); after(name, p, q);
}
function after(name, p, q) {
  if (name === 'ticket') {
    const t = tickets().find(x => x.code === p), e = t && ev(t.eventId);
    if (t && e && window.qrcode) { const qr = qrcode(0, 'M'); qr.addData(`AFISHA-DEMO|${t.code}|${e.id}|${t.name}|${t.seats}`); qr.make(); $('#qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    $('#ics')?.addEventListener('click', () => ics(e, t));
  }
  if (name === 'event') document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
    ['d', 'p', 'm'].forEach(k => $('#tab-' + k).hidden = k !== b.dataset.tab);
  });
  if (name === 'afisha') {
    const go = (k, v) => { const n = new URLSearchParams(location.hash.split('?')[1] || ''); v ? n.set(k, v) : n.delete(k); if (k === 'date') v ? n.set('when', 'date') : n.delete('when'); if (k === 'when') n.delete('date'); location.hash = '#/afisha?' + n; };
    document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.q.split('='); go(k, v); });
    $('#dt').onchange = e => go('date', e.target.value); $('#pr').onchange = e => go('price', e.target.value);
    $('#s').onchange = e => go('s', e.target.value);
  }
  if (name === 'register') {
    const f = $('#reg'), e = ev(p);
    f.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => { f.seats.value = b.dataset.seat; f.querySelectorAll('[data-seat]').forEach(x => x.classList.toggle('on', x === b)); });
    const data = () => Object.fromEntries(new FormData(f));
    const ok = d => { if (!d.name.trim() || d.phone.replace(/\D/g, '').length < 6) { $('#err').textContent = 'Укажите имя и телефон / WhatsApp'; return false; } return true; };
    f.onsubmit = x => { x.preventDefault(); const d = data(); if (!ok(d)) return;
      const t = { code: 'DN-' + Math.random().toString(36).slice(2, 8).toUpperCase(), eventId: e.id, name: d.name.trim(), phone: d.phone, tg: d.tg, seats: +d.seats, comment: d.comment, ts: Date.now() };
      save('tickets', [...tickets(), t]); location.hash = '#/ticket/' + t.code; };
    $('#sendtg').onclick = () => { const d = data(); if (!ok(d)) return; window.open(tg(`Регистрация: ${e.title} (${dLabel(e)}, ${e.time})\nИмя: ${d.name}\nТелефон: ${d.phone}\nTelegram: ${d.tg}\nМест: ${d.seats}\n${d.comment}`), '_blank'); };
  }
  if (name === 'organizers') $('#org').onsubmit = x => { x.preventDefault(); const d = Object.fromEntries(new FormData(x.target));
    if (!d.title.trim() || !d.contact.trim()) { $('#err').textContent = 'Укажите название и контакты'; return; }
    save('orgDrafts', [...ls('orgDrafts', []), { ...d, ts: Date.now() }]);
    window.open(tg(`Заявка на размещение события\nНазвание: ${d.title}\nКатегория: ${d.cat}\nКогда: ${d.when}\nМесто: ${d.place}\nЦена: ${d.price}\nОписание: ${d.desc}\nКонтакты: ${d.contact}`), '_blank'); toast('Черновик сохранён'); };
}
function ics(e, t) {
  const d = dateOf(e), [h, m] = e.time.split(':').map(Number); d.setHours(h, m);
  const f = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const end = new Date(d.getTime() + e.dur * 3600e3);
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Afisha Danang//RU', 'BEGIN:VEVENT', `UID:${t.code}@afisha-danang`, `DTSTAMP:${f(new Date())}`, `DTSTART;TZID=Asia/Ho_Chi_Minh:${f(d)}`, `DTEND;TZID=Asia/Ho_Chi_Minh:${f(end)}`, `SUMMARY:${e.title}`, `LOCATION:${e.place}\\, ${e.address}`, `DESCRIPTION:Билет ${t.code} (демо)`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = `${e.id}.ics`; a.click();
}
document.addEventListener('click', ev_ => {
  const b = ev_.target.closest('[data-fav]'); if (!b) return; ev_.preventDefault(); ev_.stopPropagation();
  let l = favs(); const id = b.dataset.fav; l = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; save('fav', l);
  document.querySelectorAll(`[data-fav="${id}"]`).forEach(x => { const on = l.includes(id); x.classList.toggle('on', on); x.textContent = on ? '♥' : '♡'; });
  if (location.hash.startsWith('#/favorites')) route();
}, true);
window.addEventListener('hashchange', route); route();
})();

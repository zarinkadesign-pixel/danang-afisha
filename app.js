(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), C = window.CONFIG, EV = window.EVENTS, CATS = window.CATS;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const WD = ['вс','пн','вт','ср','чт','пт','сб'];
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const dateOf = e => { const d = today(); d.setDate(d.getDate() + e.day); return d; };
const startOf = e => { const d = dateOf(e), [h, m] = e.time.split(':'); d.setHours(+h, +m); return d; };
const dLabel = e => { const d = dateOf(e); return `${d.getDate()} ${MON[d.getMonth()]}, ${WD[d.getDay()]}`; };
const money = p => p ? p.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₫' : 'Free entry';
const ev = id => EV.find(e => e.id === id);
const img = (e, w = 900) => `${e.img}?auto=format&fit=crop&w=${w}&q=70`;
const favs = () => ls('fav', []), tickets = () => ls('tickets', []);
const sorted = () => [...EV].filter(e => e.day >= 0).sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2400); };
let BOT = C.BOT_USERNAME; fetch('api/config').then(r => r.ok ? r.json() : {}).then(j => { if (j.botUsername) BOT = j.botUsername; }).catch(() => {});
const I = { search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>' };
const top = (back) => `<div class="top">${back ? `<a class="ib" href="${back}" aria-label="Назад">${I.back}</a>` : ''}<a class="logo" href="#/">AMAI EVENTS<small>DA NANG</small></a><a class="ib" href="#/afisha" aria-label="Поиск">${I.search}</a></div>`;
const heart = e => { const f = favs().includes(e.id); return `<button class="heart ${f ? 'on' : ''}" data-fav="${e.id}" aria-label="В избранное">${f ? '♥' : '♡'}</button>`; };
const photoCard = (e, big) => `<div><a class="photo ${big ? '' : 'sm'}" href="#/event/${e.id}"><img src="${img(e)}" alt="" loading="lazy"><div class="tags">${big ? '<span class="tg">♥ Featured</span>' : ''}<span class="tg">${CATS[e.cat]}</span><span class="tg">@${esc(e.org.toLowerCase().replace(/\s/g, ''))}</span></div>${big ? '<span class="edge">HEY</span>' : ''}<span class="cap" style="color:var(--cream);opacity:.9;margin-bottom:8px">${dLabel(e)} · ${e.time}</span><h1>${esc(e.title)}</h1></a>${heart(e)}
  <div class="meta"><div><i>◎</i><span><small>Место</small><b>${esc(e.place)}</b></span></div><div><i>🏷</i><span><small>Вход</small><b>${money(e.price)}</b></span></div></div></div>`;
const wrapHeart = h => h.replace('<div><a class="photo', '<div style="position:relative"><a class="photo');

function clock() {
  const n = new Date(), h = n.getHours() % 12 + n.getMinutes() / 60, m = n.getMinutes();
  const tick = [...Array(12)].map((_, i) => `<line x1="50" y1="8" x2="50" y2="${i % 3 ? 13 : 17}" transform="rotate(${i * 30} 50 50)" stroke="#efe6d8" stroke-opacity=".5" stroke-width="2"/>`).join('');
  return `<svg class="clock" viewBox="0 0 100 100">${tick}<line x1="50" y1="50" x2="50" y2="28" stroke="#efe6d8" stroke-width="4" stroke-linecap="round" transform="rotate(${h * 30} 50 50)"/><line x1="50" y1="50" x2="50" y2="16" stroke="#c98a8a" stroke-width="2.5" stroke-linecap="round" transform="rotate(${m * 6} 50 50)"/><circle cx="50" cy="50" r="4" fill="#c98a8a"/></svg>`;
}
const countdown = e => { const ms = startOf(e) - new Date(); if (ms <= 0) return 'идёт сейчас'; const h = Math.floor(ms / 36e5), d = Math.floor(h / 24); return d ? `через ${d} д ${h % 24} ч` : `через ${h} ч ${Math.floor(ms / 6e4) % 60} м`; };

function week(selected) {
  const t = today(), mon = new Date(t); mon.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  const names = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  return `<div class="week">${names.map(n => `<span class="wd">${n}</span>`).join('')}${[...Array(7)].map((_, i) => {
    const d = new Date(mon); d.setDate(mon.getDate() + i); const n = EV.filter(e => iso(dateOf(e)) === iso(d)).length;
    const cls = d < t ? 'past' : iso(d) === selected ? 'sel' : ''; return `<div><button class="day ${cls} ${iso(d) === iso(t) ? 'today' : ''}" data-day="${iso(d)}">${d.getDate()}</button><div class="dots">${'<i></i>'.repeat(Math.min(n, 3))}</div></div>`;
  }).join('')}</div>`;
}

const V = {};
V.home = () => {
  const s = sorted(), next = s[0], nT = EV.filter(e => e.cat === 'networking' && e.day <= 7).length, todayN = EV.filter(e => e.day === 0).length;
  const d = dateOf(next);
  return `${top()}
  <div style="padding:2px 6px"><div class="script">Добро пожаловать</div><div class="cap" style="margin-top:6px">Афиша · Дананг · Вьетнам</div></div>
  <div class="widgets"><a class="circ f" href="#/event/${next.id}"><span class="script">Save the date</span><b>${pad(d.getDate())}.${pad(d.getMonth() + 1)}</b></a>
  <a class="circ d" href="#/event/${next.id}">${clock()}<span class="cd">${countdown(next)}</span></a>
  <a class="circ r" href="#/afisha?when=today"><b>${todayN}</b><small>сегодня</small></a></div>
  <div class="row"><a class="pill grow" href="#/afisha">Смотреть все</a><a class="plus" href="#/organizers" aria-label="Разместить событие">+</a></div>
  ${wrapHeart(photoCard(next, true))}
  <div class="box"><div class="ev-h"><img class="ava" src="${img(s[1], 120)}" alt=""><div><b>${esc(s[1].title)}</b><span><span class="up">upcoming</span> · ${dLabel(s[1])} · ${s[1].time}</span></div></div>
  <a class="plus corner" href="#/register/${s[1].id}" aria-label="Зарегистрироваться">+</a>${week()}</div>
  <div class="tiles"><a class="tile a" href="#/afisha?cat=networking"><span class="ic">✦</span><span><b>Нетворкинг</b><small>${nT} на этой неделе</small></span></a>
  <a class="tile b" href="#/afisha?cat=party"><span class="ic">♪</span><span><b>Вечеринки</b><small>места есть</small></span></a>
  <a class="tile c" href="#/afisha?cat=masterclass"><span class="ic">✂</span><span><b>Мастер-классы</b><small>${EV.filter(e => e.cat === 'masterclass').length} события</small></span></a>
  <a class="tile e" href="#/afisha?cat=sport"><span class="ic">☀</span><span><b>Йога и спорт</b><small>рассветы у моря</small></span></a></div>
  <div style="padding:6px 6px 0"><span class="cap">Скоро</span><h2 style="margin-top:4px">Ближайшие события</h2></div>
  <div class="grid">${s.slice(2, 6).map(e => wrapHeart(photoCard(e))).join('')}</div>`;
};

V.afisha = q => {
  const cat = q.get('cat') || '', when = q.get('when') || '', date = q.get('date') || '', price = q.get('price') || '', s = (q.get('s') || '').toLowerCase();
  const list = sorted().filter(e => { const d = dateOf(e), wk = d.getDay() === 0 || d.getDay() === 6;
    return (!cat || e.cat === cat) && (when !== 'today' || e.day === 0) && (when !== 'tomorrow' || e.day === 1) && (when !== 'weekend' || wk) && (when !== 'date' || !date || iso(d) === date)
      && (price !== 'free' || !e.price) && (price !== '250' || e.price <= 250000) && (!s || (e.title + e.place + CATS[e.cat]).toLowerCase().includes(s)); });
  const c = (k, v, t, on) => `<button class="chip ${on ? 'on' : ''}" data-q="${k}=${v}">${t}</button>`;
  return `${top('#/')}<div class="box head"><span class="script">Save the date</span><h1 style="margin-top:6px">Афиша</h1><div style="margin-top:14px">${week(date)}</div></div>
  <div class="row"><input id="s" type="search" placeholder="Событие или место…" value="${esc(q.get('s') || '')}"><select id="pr" style="max-width:150px"><option value="">Любая цена</option><option value="free" ${price === 'free' ? 'selected' : ''}>Бесплатно</option><option value="250" ${price === '250' ? 'selected' : ''}>до 250k ₫</option></select></div>
  <div class="chips">${c('when', '', 'Все даты', !when)}${c('when', 'today', 'Сегодня', when === 'today')}${c('when', 'tomorrow', 'Завтра', when === 'tomorrow')}${c('when', 'weekend', 'Выходные', when === 'weekend')}</div>
  <div class="chips">${c('cat', '', 'Все', !cat)}${Object.entries(CATS).map(([k, v]) => c('cat', k, v, cat === k)).join('')}</div>
  <p class="ph" style="padding:0 6px">Найдено: ${list.length} · <span class="tag">Демо-события</span></p>
  ${list.length ? `<div class="grid">${list.map(e => wrapHeart(photoCard(e))).join('')}</div>` : '<div class="box empty"><div class="script">Пусто…</div><p class="ph">Попробуйте другие фильтры</p></div>'}`;
};

V.event = id => {
  const e = ev(id); if (!e) return V.nf();
  const my = tickets().filter(t => t.eventId === e.id).length;
  return `${top('#/afisha')}${wrapHeart(photoCard(e, true)).replace(`href="#/event/${e.id}"`, '')}
  <div class="box"><div class="ev-h"><img class="ava" src="${img(e, 120)}" alt=""><div><b>${esc(e.org)}</b><span><span class="up">upcoming</span> · ${dLabel(e)} · ${e.time}</span></div></div>
  <a class="plus corner" href="#/register/${e.id}" aria-label="Зарегистрироваться">+</a>${week(iso(dateOf(e)))}</div>
  <div class="box"><div class="tabs"><button class="on" data-tab="d">Описание</button><button data-tab="p">Программа</button><button data-tab="m">Карта</button></div>
  <div id="tab-d" class="prose"><p>${esc(e.desc)}</p>${e.speakers.length ? `<div class="chips" style="flex-wrap:wrap">${e.speakers.map(s => `<span class="chip">${esc(s)}</span>`).join('')}</div>` : ''}<p class="ph">Мест (демо): ${e.seats} · ${esc(e.address)}</p></div>
  <ul id="tab-p" class="prog" hidden>${e.program.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
  <div id="tab-m" hidden><iframe class="mapf" loading="lazy" title="Карта" src="https://www.google.com/maps?q=${encodeURIComponent(e.q)}&output=embed"></iframe></div></div>
  <a class="pill burg block" style="padding:18px" href="#/register/${e.id}">Зарегистрироваться · ${money(e.price)}</a>
  ${my ? `<p class="ph" style="text-align:center">У вас уже ${my} билет(ов) — <a href="#/tickets" style="text-decoration:underline">открыть</a></p>` : ''}`;
};

const inp = (ic, name, ph, type = 'text', extra = '') => `<label class="inp"><i>${ic}</i><input name="${name}" type="${type}" placeholder="${ph}" ${extra}></label>`;
V.register = id => {
  const e = ev(id); if (!e) return V.nf();
  return `${top('#/event/' + e.id)}<div class="auth"><img src="${img(e, 1000)}" alt=""><form class="glass" id="reg" novalidate>
  <div><span class="script">Добро пожаловать</span><h2 style="margin-top:6px">${esc(e.title)}</h2><p class="cap" style="margin-top:6px">${dLabel(e)} · ${e.time} · ${esc(e.place)}</p></div>
  ${inp('☺', 'name', 'Ваше имя', 'text', 'required autocomplete="name"')}${inp('✆', 'phone', 'Телефон / WhatsApp', 'tel', 'required autocomplete="tel"')}${inp('✈', 'telegram', 'Telegram @username')}
  <div class="row" style="justify-content:space-between"><span class="ph">Мест</span><div class="seats">${[1,2,3,4,5].map(n => `<button type="button" data-seat="${n}" class="${n === 1 ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  <label class="inp ta"><i>✎</i><textarea name="comment" rows="2" placeholder="Комментарий"></textarea></label>
  <p class="err" id="err"></p><button class="pill black block" type="submit" id="go">Получить билет</button>
  <p class="ph" style="font-size:11px;text-align:center">Нажимая кнопку, вы соглашаетесь передать контакты организатору события.</p></form></div>`;
};

V.ticket = code => {
  const t = tickets().find(x => x.code === code), e = t && ev(t.eventId);
  if (!t || !e) return V.nf('Билет не найден в этом браузере');
  const link = BOT ? `https://t.me/${BOT}?start=${t.code}` : '';
  return `${top('#/tickets')}<div class="ok"><span style="font-size:26px">✓</span><span><b>Вы зарегистрированы!</b><small>${t.local ? 'Сохранено в браузере (сервер недоступен)' : 'Регистрация сохранена · оплата на месте'}</small></span></div>
  <div class="ticket"><div class="tc"><span class="script" style="color:var(--rose)">Save the date</span><h2>${esc(e.title)}</h2></div>
  <div class="tb"><div>🗓 ${dLabel(e)}, ${e.time}</div><div>📍 ${esc(e.place)}</div><div>👤 ${esc(t.name)} · мест: ${t.seats}</div><div>💳 ${e.price ? money(e.price * t.seats) : 'Бесплатно'}</div></div>
  <div class="tq"><div class="qr" id="qr"></div><span class="code">${t.code}</span></div></div>
  ${link && !t.local ? `<a class="pill burg block" style="padding:18px" href="${link}" target="_blank" rel="noopener">✈ Получать напоминания в Telegram</a>` : ''}
  <div class="row"><button class="pill grow" id="ics">В календарь</button><a class="pill olive grow" href="#/event/${e.id}">О событии</a></div>`;
};

V.tickets = () => { const ts = tickets().slice().reverse();
  return `${top('#/')}<div class="box head"><span class="cap">Только в этом браузере</span><h1 style="margin-top:6px">Мои билеты</h1></div>
  ${ts.length ? ts.map(t => { const e = ev(t.eventId); return e ? `<a class="mini" href="#/ticket/${t.code}"><img src="${img(e, 160)}" alt=""><div><b>${esc(e.title)}</b><span>${dLabel(e)}, ${e.time} · мест: ${t.seats}</span><br><span class="code" style="font-size:11px">${t.code}</span></div></a>` : ''; }).join('') : '<div class="box empty"><div class="script">Пока пусто</div><p class="ph" style="margin:8px 0 16px">Выберите событие и зарегистрируйтесь</p><a class="pill" href="#/afisha">Смотреть все</a></div>'}`; };

V.favorites = () => { const l = EV.filter(e => favs().includes(e.id));
  return `${top('#/')}<div class="box head"><span class="cap">Сохранённое</span><h1 style="margin-top:6px">Избранное</h1></div>${l.length ? `<div class="grid">${l.map(e => wrapHeart(photoCard(e))).join('')}</div>` : '<div class="box empty"><div class="script">Нажмите ♡</div><p class="ph">на карточке события</p></div>'}`; };

V.organizers = () => `${top('#/')}<div class="box head" style="background:var(--burg)"><span class="script">Для организаторов</span><h1 style="margin-top:6px">Разместить событие</h1><p class="ph" style="margin-top:8px;color:var(--cream)">Анонс уйдёт подписчикам Telegram-бота, регистрация — с QR-билетами.</p></div>
<form class="box" id="org" novalidate style="display:grid;gap:12px">
${inp('✦', 'title', 'Название события', 'text', 'required')}<label class="inp"><i>☰</i><select name="cat" style="background:transparent;border:0">${Object.values(CATS).map(v => `<option>${v}</option>`).join('')}</select></label>
${inp('🗓', 'when', 'Дата и время')}${inp("◎", 'place', 'Место в Дананге')}${inp('₫', 'price', 'Цена (0 — бесплатно)', 'text', 'inputmode="numeric"')}
<label class="inp ta"><i>✎</i><textarea name="desc" rows="3" placeholder="Описание"></textarea></label>${inp('✈', 'contact', 'Ваш Telegram / WhatsApp', 'text', 'required')}
<p class="err" id="err"></p><button class="pill solid block" type="submit">Отправить заявку в Telegram</button></form>`;

V.about = () => `${top('#/')}<div class="box head"><span class="script">О проекте</span><h1 style="margin-top:6px">AMAI EVENTS</h1></div>
<div class="box prose"><p>Афиша событий Дананга: нетворкинг, вечеринки, мастер-классы, йога, бизнес, музыка и еда. Регистрация в пару касаний, QR-билет и напоминания в Telegram.</p>
<p><span class="tag">Демо-события</span> Сейчас на сайте вымышленные примеры событий.</p>
<p>Контакты: ${esc(C.CONTACT_EMAIL)}${BOT ? ` · бот <a style="text-decoration:underline" href="https://t.me/${BOT}">@${BOT}</a>` : ''}</p>
<div class="row"><a class="pill grow" href="#/afisha">Афиша</a><a class="pill burg grow" href="#/organizers">Организаторам</a></div></div>`;

V.nf = (m = 'Страница не найдена') => `${top('#/')}<div class="box empty"><div class="script">Ой…</div><p class="ph" style="margin:8px 0 16px">${esc(m)}</p><a class="pill" href="#/">На главную</a></div>`;

function route() {
  const h = location.hash.slice(1) || '/', [path, qs] = h.split('?'), q = new URLSearchParams(qs || ''), [, r, p] = path.split('/'), name = r || 'home';
  const fn = V[name] && name !== 'nf' ? V[name] : V.nf;
  app.innerHTML = fn(name === 'afisha' ? q : p ? decodeURIComponent(p) : q); app.style.animation = 'none'; app.offsetHeight; app.style.animation = '';
  $$('[data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === name)); window.scrollTo(0, 0); after(name, p);
}
const goQ = (k, v) => { const n = new URLSearchParams(location.hash.startsWith('#/afisha') ? location.hash.split('?')[1] || '' : ''); v ? n.set(k, v) : n.delete(k); if (k === 'date') v ? n.set('when', 'date') : n.delete('when'); if (k === 'when') n.delete('date'); location.hash = '#/afisha?' + n; };
function after(name, p) {
  $$('[data-day]').forEach(b => b.onclick = () => goQ('date', b.dataset.day));
  if (name === 'afisha') { $$('[data-q]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.q.split('='); goQ(k, v); }); $('#pr').onchange = e => goQ('price', e.target.value); $('#s').onchange = e => goQ('s', e.target.value); }
  if (name === 'event') $$('.tabs button').forEach(b => b.onclick = () => { $$('.tabs button').forEach(x => x.classList.toggle('on', x === b)); ['d', 'p', 'm'].forEach(k => $('#tab-' + k).hidden = k !== b.dataset.tab); });
  if (name === 'ticket') { const t = tickets().find(x => x.code === p), e = t && ev(t.eventId);
    if (t && window.qrcode) { const qr = qrcode(0, 'M'); qr.addData(`AMAI|${t.code}|${t.eventId}`); qr.make(); $('#qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    $('#ics')?.addEventListener('click', () => ics(e, t)); }
  if (name === 'register') { const f = $('#reg'), e = ev(p);
    $$('[data-seat]', f).forEach(b => b.onclick = () => { $$('[data-seat]', f).forEach(x => x.classList.toggle('on', x === b)); f.dataset.seats = b.dataset.seat; });
    f.onsubmit = async x => { x.preventDefault(); const d = Object.fromEntries(new FormData(f)); d.seats = +(f.dataset.seats || 1); d.eventId = e.id;
      if (!d.name.trim() || d.phone.replace(/\D/g, '').length < 6) { $('#err').textContent = 'Укажите имя и телефон / WhatsApp'; return; }
      $('#go').disabled = true; $('#go').textContent = 'Отправляем…'; let code, local = false;
      try { const r = await fetch('api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); const j = await r.json(); if (!r.ok) throw new Error(j.error); code = j.code; }
      catch (err) { if (err.message && !/STORE|JSON|fetch|Unexpected/i.test(err.message)) { $('#err').textContent = err.message; $('#go').disabled = false; $('#go').textContent = 'Получить билет'; return; }
        code = 'LOC-' + Math.random().toString(36).slice(2, 8).toUpperCase(); local = true; }
      save('tickets', [...tickets(), { code, eventId: e.id, name: d.name.trim(), seats: d.seats, local, ts: Date.now() }]); location.hash = '#/ticket/' + code; }; }
  if (name === 'organizers') $('#org').onsubmit = x => { x.preventDefault(); const d = Object.fromEntries(new FormData(x.target));
    if (!d.title.trim() || !d.contact.trim()) { $('#err').textContent = 'Укажите название и контакты'; return; }
    save('orgDrafts', [...ls('orgDrafts', []), { ...d, ts: Date.now() }]);
    const to = C.TG_HANDLE && !/YOUR_/.test(C.TG_HANDLE) ? C.TG_HANDLE : BOT; window.open(`https://t.me/${to}?text=${encodeURIComponent(`Заявка на размещение события\nНазвание: ${d.title}\nКатегория: ${d.cat}\nКогда: ${d.when}\nМесто: ${d.place}\nЦена: ${d.price}\nОписание: ${d.desc}\nКонтакты: ${d.contact}`)}`, '_blank'); toast('Черновик сохранён'); };
}
function ics(e, t) {
  const d = startOf(e), end = new Date(d.getTime() + e.dur * 36e5), f = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AMAI EVENTS//RU', 'BEGIN:VEVENT', `UID:${t.code}@event.amaimedia.com`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(end)}`, `SUMMARY:${e.title}`, `LOCATION:${e.place}\\, ${e.address}`, `DESCRIPTION:Билет ${t.code}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = `${e.id}.ics`; a.click();
}
document.addEventListener('click', x => { const b = x.target.closest('[data-fav]'); if (!b) return; x.preventDefault(); x.stopPropagation();
  const id = b.dataset.fav; let l = favs(); l = l.includes(id) ? l.filter(y => y !== id) : [...l, id]; save('fav', l);
  $$(`[data-fav="${id}"]`).forEach(y => { const on = l.includes(id); y.classList.toggle('on', on); y.textContent = on ? '♥' : '♡'; });
  if (location.hash.startsWith('#/favorites')) route(); }, true);
window.addEventListener('hashchange', route); route();
})();

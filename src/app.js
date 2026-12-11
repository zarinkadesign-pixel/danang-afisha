(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), C = window.CONFIG, EV = window.EVENTS || [], CATS = window.CATS || {};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const pad = n => String(n).padStart(2, '0');
const MON = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'], WD = ['вс','пн','вт','ср','чт','пт','сб'];
const dOf = e => new Date(e.start.slice(0, 10) + 'T00:00:00'), tOf = e => e.start.slice(11, 16);
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const dayDiff = e => Math.round((dOf(e) - today()) / 864e5);
const dLabel = e => { const d = dOf(e); return `${d.getDate()} ${MON[d.getMonth()]}, ${WD[d.getDay()]}`; };
const money = e => e.price_vnd ? e.price_vnd.toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₫' : (e.price_text && !/^\d/.test(e.price_text) ? e.price_text : 'Бесплатно');
const img = (u, w = 800) => u ? `${u}${u.includes('?') ? '&' : '?'}auto=format&fit=crop&w=${w}&q=70` : '';
const ev = s => EV.find(e => e.slug === s);
const favs = () => ls('fav', []), tickets = () => ls('tickets', []), prefs = () => ls('prefs', {}), profile = () => ls('profile', {});
const toast = m => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2400); };
let TAKEN = {};
const left = e => e.capacity ? Math.max(0, e.capacity - (TAKEN[e.slug] || 0)) : null;
const seatsTag = e => { const n = left(e); return n === null ? '' : n === 0 ? '<span class="tag">Мест нет</span>' : n <= 10 ? `<span class="tag hot">Осталось ${n} мест</span>` : ''; };
const FAQ = window.FAQ || [];
const faqBlock = () => `<section class="pad" style="display:grid;gap:8px" id="faq">${rule('Частые вопросы', 'FAQ')}${FAQ.map(([q, x]) => `<details><summary>${q}</summary><p class="small mut" style="margin-top:8px">${x}</p></details>`).join('')}</section>`;
let BOT = C.BOT_USERNAME; fetch('/api/config').then(r => r.ok ? r.json() : {}).then(j => { if (j.botUsername) BOT = j.botUsername; }).catch(() => {});
const ic = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg>', map: '<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>' };
const top = (back, title = '') => `<div class="top">${back ? `<a class="ib" href="${back}" aria-label="Назад">${ic.back}</a>` : `<a class="city" href="/welcome?step=3"><small>Город</small>${esc(prefs().city || 'Дананг')} ⌄</a>`}
  ${title ? `<span class="lbl">${title}</span>` : ''}<div style="display:flex;gap:8px"><a class="ib" href="/search" aria-label="Поиск">${ic.search}</a><a class="ib" href="/map" aria-label="Карта">${ic.map}</a></div></div>`;
const rule = (...a) => `<div class="rule">${a.map(x => `<span>${x}</span>`).join('')}</div>`;
const heart = e => { const f = favs().includes(e.slug); return `<button class="heart ${f ? 'on' : ''}" data-fav="${e.slug}" aria-label="В избранное">${f ? '♥' : '♡'}</button>`; };
const split = t => { const w = t.split(' '); const k = Math.ceil(w.length / 2); return `${esc(w.slice(0, k).join(' '))} <b>${esc(w.slice(k).join(' '))}</b>`; };
const ecard = e => `<div style="position:relative"><a class="ecard photo" href="/event/${e.slug}"><img class="bg" src="${img(e.image_url, 700)}" alt="${esc(e.title)}" loading="lazy">
  <div class="tagrow"><span class="tag">${CATS[e.category] || e.category}</span>${dayDiff(e) === 0 ? '<span class="tag og">● сегодня</span>' : ''}${seatsTag(e)}</div>
  <span class="lbl" style="color:rgba(255,255,255,.75)">${dLabel(e)} · ${tOf(e)}</span><h3>${split(e.title)}</h3>
  <div class="meta"><span class="small">${esc(e.venue)} · <b>${money(e)}</b>${left(e) !== null ? ` · мест: ${left(e)}` : ''}</span><span class="arr">↗</span></div></a>${heart(e)}</div>`;
const li = e => `<a class="li" href="/event/${e.slug}"><img src="${img(e.image_url, 160)}" alt="" loading="lazy"><div><b>${esc(e.title)}</b><span>${dLabel(e)}, ${tOf(e)} · ${money(e)}</span></div><span class="go">↗</span></a>`;
const upcoming = () => EV.filter(e => dayDiff(e) >= 0);
function filt(list, { when, cat, price, q, part, from, to } = {}) {
  return list.filter(e => { const dd = dayDiff(e), d = dOf(e), h = +tOf(e).slice(0, 2), wk = [0, 6].includes(d.getDay());
    return (!cat || e.category === cat) && (!when || (when === 'today' ? dd === 0 : when === 'tomorrow' ? dd === 1 : when === 'weekend' ? wk && dd < 7 : when === 'period' ? (!from || iso(d) >= from) && (!to || iso(d) <= to) : true))
      && (!price || (price === 'free' ? !e.price_vnd : price === '200' ? e.price_vnd <= 200000 : price === '500' ? e.price_vnd <= 500000 : true))
      && (!part || (part === 'morning' ? h < 12 : part === 'day' ? h >= 12 && h < 18 : h >= 18))
      && (!q || (e.title + e.venue + (CATS[e.category] || '') + e.description).toLowerCase().includes(q.toLowerCase())); }); }

const V = {};
/* 1–4 onboarding */
V.welcome = q => {
  const step = +(q.get('step') || 1), p = prefs(), dots = `<div class="dots">${[1, 2, 3, 4].map(i => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>`;
  const head = `<div class="tbar">${step > 1 ? `<a class="ib" href="/welcome?step=${step - 1}">${ic.back}</a>` : '<span class="lbl">AMAI EVENTS</span>'}<span class="lang">RU</span></div>`;
  const aura = '<span class="aura" style="width:420px;height:420px;left:50%;top:22%;transform:translateX(-50%)"></span>';
  if (step === 1) return `<section class="onb">${aura}${head}<div class="vis"><div class="orb"><img src="${img(C.ONB_IMG, 700)}" alt=""></div></div>
    <h1 class="h">Найдём то, что <b>вам по душе</b></h1><p class="serif">Афиша Дананга: встречи, музыка, мастер-классы и закаты у моря.</p>${dots}<a class="btn w block" href="/welcome?step=2">Продолжить</a></section>`;
  if (step === 2) { const all = { ...CATS }; return `<section class="onb">${aura}${head}<div style="flex:1;display:grid;align-content:center;gap:22px"><h1 class="h">Что вам <b>интересно?</b></h1><p class="serif">Выберите темы — подберём события.</p>
    <div class="chips wrap" style="justify-content:center">${Object.entries(all).map(([k, v]) => `<button class="chip ${(p.interests || []).includes(k) ? 'on' : ''}" data-int="${k}" style="font-size:16px;padding:12px 20px">${v}</button>`).join('')}</div></div>${dots}<a class="btn w block" href="/welcome?step=3">Продолжить</a></section>`; }
  if (step === 3) return `<section class="onb">${aura}${head}<div style="flex:1;display:grid;align-content:center;gap:16px"><h1 class="h">Ваш <b>город</b></h1>
    <div class="bar"><span class="ib">${ic.search}</span><input id="cityq" placeholder="Поиск города" value=""></div>
    <button class="btn o block" id="geo">${ic.pin.replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"')} Определить положение</button>
    <div class="list" style="padding:0" id="cities">${['Дананг', 'Хойан', 'Нячанг', 'Хошимин', 'Ханой'].map(c => `<button class="li" data-city="${c}" style="width:100%;text-align:left;color:inherit;cursor:pointer"><div><b>${c}</b><span>${c === 'Дананг' ? 'событий: ' + EV.length : 'скоро'}</span></div><span class="go">${(p.city || 'Дананг') === c ? '●' : ''}</span></button>`).join('')}</div></div>${dots}<a class="btn w block" href="/welcome?step=4">Продолжить</a></section>`;
  const opt = (k, v, t) => `<button class="chip ${p[k] === v ? 'on' : ''}" data-p="${k}=${v}">${t}</button>`;
  return `<section class="onb">${aura}${head}<div style="flex:1;display:grid;align-content:center;gap:14px"><h1 class="h">Давайте уточним <b>параметры</b></h1>
    <div class="opt"><span class="lbl">Когда идём?</span><div class="chips wrap">${opt('when', 'today', 'Сегодня')}${opt('when', 'tomorrow', 'Завтра')}${opt('when', 'period', 'Календарь')}</div>
    <div class="two" id="period" ${p.when === 'period' ? '' : 'hidden'}><input type="date" id="from" value="${p.from || ''}"><input type="date" id="to" value="${p.to || ''}"></div>
    <span class="lbl">Время дня</span><div class="chips wrap">${opt('part', 'morning', 'Утро')}${opt('part', 'day', 'День')}${opt('part', 'evening', 'Вечер')}</div>
    <span class="lbl">Цена билета</span><div class="chips wrap">${opt('price', 'free', 'Бесплатно')}${opt('price', '200', 'до 200k ₫')}${opt('price', '500', 'до 500k ₫')}${opt('price', '', 'Не важно')}</div></div></div>
    ${dots}<button class="btn block" id="done">Начать</button><a class="btn dk block" href="/" data-skip>Пропустить</a></section>`;
};
/* 5 home */
V.home = () => {
  const up = upcoming(), p = prefs(), mine = p.interests?.length ? up.filter(e => p.interests.includes(e.category)) : up;
  const pop = ls('popf', ''), list = filt(up, pop === 'free' ? { price: 'free' } : pop === 'mine' ? {} : { when: pop }).filter(e => pop !== 'mine' || mine.includes(e));
  const cats = Object.entries(CATS).map(([k, v]) => ({ k, v, n: up.filter(e => e.category === k).length, e: up.find(e => e.category === k) })).filter(c => c.e);
  const c = (v, t) => `<button class="chip ${pop === v ? 'on' : ''}" data-pop="${v}">${t}</button>`;
  return `<section class="hero photo"><img class="bg" src="${img(C.HERO_IMG, 1400)}" alt="" fetchpriority="high"><span class="pager lbl" style="color:#fff">${pad(Math.min(4, up.length))}/${pad(up.length)}</span>
    <div style="position:absolute;top:14px;right:14px;display:flex;gap:8px"><a class="ib" href="/search" aria-label="Поиск">${ic.search}</a><a class="ib" href="/map" aria-label="Карта">${ic.map}</a></div>
    <span class="lbl" style="color:rgba(255,255,255,.75)">Дананг · Вьетнам · ${new Date().getFullYear()}</span><h1 class="h" style="margin-top:12px">Куда<br><b>сходить</b></h1>
    <p class="serif" style="max-width:420px;margin-top:16px;color:#fff">Найди, куда сходить в Дананге сегодня — за 1 минуту, без чатов и поиска по группам.</p>
    <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;justify-content:center"><a class="btn" href="/afisha">Найти событие ↗</a><a class="btn o" href="/map">На карте</a></div>
    <a class="down" href="#popular" aria-label="Вниз">↓</a></section>
  <div class="statement"><b>Лучшие события Дананга — в одной афише.</b><p class="serif">Встречи, которые меняют <i>маршрут</i> вашего вечера: от рассвета на Сон Тра до джаза в Ан Тхыонге.</p><a class="oval" href="/afisha" style="justify-self:start">Смотреть афишу</a></div>
  <div class="pad"><a class="bar" href="/search"><span class="ib">${ic.plus}</span><input placeholder="Найти событие, место, тему…" readonly style="pointer-events:none"><span class="arr">↗</span></a></div>
  ${rule('Нетворкинг', 'Вечеринки', 'Мастер-классы', new Date().getFullYear())}
  <div class="stories">${cats.map(c => `<a class="story" href="/category/${c.k}"><div class="c"><img src="${img(c.e.image_url, 160)}" alt="" loading="lazy"></div><span class="n">${c.n}</span>${c.v}</a>`).join('')}</div>
  <div class="bento">
    <div class="card stat s2" style="min-height:170px"><span class="aura" style="width:260px;height:260px;right:-60px;bottom:-90px"></span><span class="lbl">Событий в афише</span><div><div class="num o">${up.length}+</div><p class="small mut">ближайшие две недели · Дананг</p></div></div>
    <a class="card stat teal notch" href="/categories"><span class="circles"><i></i><i></i><i></i></span><div><div class="num">${cats.length}</div><span class="lbl">категорий</span></div></a>
    <a class="card stat white" href="/welcome?step=2"><span class="lbl">Подборка</span><div><b style="font-size:20px;font-weight:300;line-height:1.05">Найдите события <b style="font-weight:800">по интересам</b></b><div style="margin-top:10px"><span class="btn sm w" style="background:#0d0d0d;color:#fff">Подробнее</span></div></div></a>
  </div>
  <div id="popular" style="display:grid;gap:12px"><div class="pad" style="display:flex;justify-content:space-between;align-items:end"><h2 class="h" style="font-size:34px">Попу<b>лярное</b></h2><a class="lbl og" href="/afisha">Все ↗</a></div>
  <div class="chips">${c('', 'Все')}${c('today', 'Сегодня')}${c('tomorrow', 'Завтра')}${c('weekend', 'Выходные')}${c('free', 'Бесплатно')}${p.interests?.length ? c('mine', 'Для вас') : ''}</div>
  <div class="cards">${list.slice(0, 6).map(ecard).join('') || '<div class="card empty"><p class="serif">Ничего не нашлось</p></div>'}</div></div>
  <a class="photo card banner" href="/welcome?step=2" style="margin:0 14px;min-height:220px;display:flex;flex-direction:column;justify-content:flex-end;border-radius:28px;padding:18px"><img class="bg" src="${img(C.FLOWER_IMG, 900)}" alt="" loading="lazy">
    <div class="glass" style="display:flex;gap:12px;align-items:center"><span class="circles"><i></i><i></i><i></i></span><div style="flex:1"><span class="lbl" style="color:#fff">01 · Подборка</span><b style="display:block;font-weight:600">Найдите события по интересам</b></div><span class="arr ln">↗</span></div></a>
  ${faqBlock()}
  <a class="card red" href="/organizers" style="margin:0 14px;display:flex;justify-content:space-between;align-items:center;gap:12px"><div><span class="lbl" style="color:#fff">Для организаторов</span><b style="display:block;font-size:20px;font-weight:300">Разместите событие <b style="font-weight:800">бесплатно</b></b></div><span class="arr ln">↗</span></a>
  ${foot()}`;
};
const foot = () => `<div class="wordmark" aria-hidden="true">AMAI</div><div class="foot">${window.DEMO ? '<span><b class="og">Демо-события</b> — примеры, не реальные мероприятия.</span>' : ''}<span>© Amai media · AMAI EVENTS · Дананг · <a href="/organizers">Организаторам</a> · <a href="/profile">Поддержка</a> · Фото: Unsplash</span></div>`;
/* 6 search */
V.search = q => { const s = q.get('q') || '', r = s ? filt(upcoming(), { q: s }) : [];
  return `${top('/', 'Поиск')}<form class="pad" id="sf"><div class="bar"><span class="ib">${ic.search}</span><input name="q" value="${esc(s)}" placeholder="Событие, место, категория" autofocus><button class="arr" style="border:0;cursor:pointer">↗</button></div></form>
  ${s ? `${rule('Результаты', r.length + ' найдено')}<div class="list">${r.map(li).join('') || '<div class="card empty"><p class="serif">Ничего не нашлось — попробуйте другое слово</p></div>'}</div>` : `<div class="pad"><span class="lbl">Популярные запросы</span><div class="chips wrap" style="margin-top:10px">${['йога', 'джаз', 'нетворкинг', 'кофе', 'вечеринка', 'бесплатно'].map(t => `<a class="chip" href="/search?q=${t}">${t}</a>`).join('')}</div></div>`}`; };
/* 7 map */
V.map = () => { const l = upcoming().filter(e => e.lat);
  return `<div class="mapwrap"><div id="map"></div><div style="position:absolute;top:14px;left:14px;right:14px;z-index:600;display:flex;gap:8px"><a class="ib" href="/">${ic.back}</a><a class="bar" href="/search" style="flex:1;background:rgba(5,5,5,.8)"><input placeholder="Поиск на карте" readonly style="pointer-events:none"></a></div>
  <div class="sheet glass" style="padding:10px 0 14px"><div class="grab"></div><p class="pad" style="margin-bottom:10px"><b>${l.length} событий найдено</b> <span class="mut small">· Дананг</span></p><div class="hs">${l.map(li).join('')}</div></div></div>`; };
/* 8 list by date */
V.afisha = () => { const g = {}; upcoming().forEach(e => (g[e.start.slice(0, 10)] ||= []).push(e));
  return `${top('/', 'Афиша')}<div class="pad"><h1 class="h" style="font-size:44px">Все <b>события</b></h1></div>${Object.entries(g).map(([d, l]) => `${rule(dLabel(l[0]), l.length + ' соб.')}<div class="list">${l.map(li).join('')}</div>`).join('')}`; };
/* 9 event */
V.event = s => { const e = ev(s); if (!e) return V.nf();
  return `<section class="evh photo"><img class="bg" src="${img(e.image_url, 1200)}" alt="${esc(e.title)}" fetchpriority="high">
    <div style="position:absolute;top:14px;left:14px;right:14px;display:flex;justify-content:space-between"><a class="ib" href="/afisha">${ic.back}</a>${heart(e).replace('class="heart', 'style="position:static" class="heart')}</div>
    <div class="glass" style="display:grid;gap:8px"><div style="display:flex;gap:10px;align-items:center"><span class="circles"><i></i><i></i><i></i></span><span class="lbl" style="color:#fff">${CATS[e.category] || ''} · ${esc(e.organizer)}</span></div><h1 class="h">${split(e.title)}</h1></div></section>
  <div class="facts"><div class="fact"><span class="lbl">Когда</span>${dLabel(e)}, ${tOf(e)}</div><div class="fact"><span class="lbl">Цена</span><span class="og">${money(e)}</span></div>${left(e) !== null ? `<div class="fact" style="grid-column:1/-1;display:flex;justify-content:space-between;align-items:center"><span><span class="lbl">Свободных мест</span>${left(e)} из ${e.capacity}</span>${seatsTag(e)}</div>` : ''}<div class="fact" style="grid-column:1/-1"><span class="lbl">Где</span>${esc(e.venue)}<br><span class="small mut">${esc(e.address)}</span></div></div>
  <div class="tabs"><button class="on" data-tab="d">Описание</button><button data-tab="r">Отзывы</button><button data-tab="m">Геолокация</button></div>
  <div class="tabc" id="tab-d"><p class="serif" style="font-size:22px">${esc(e.description)}</p>${(e.program || []).length ? `<span class="lbl">Программа</span><ul class="prog">${e.program.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${(e.speakers || []).length ? `<div class="chips wrap">${e.speakers.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}${e.demo ? '<p class="small mut">Демо-событие.</p>' : ''}</div>
  <div class="tabc" id="tab-r" hidden><div class="card"><div class="num o">—</div><p class="serif">Отзывы появятся после события. Будьте первым, кто поделится впечатлением.</p></div></div>
  <div class="tabc" id="tab-m" hidden><div class="minimap" id="mini"></div><a class="btn o block" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.lat ? e.lat + ',' + e.lng : e.venue + ' Da Nang')}">Открыть в Google Maps ↗</a></div>
  ${faqBlock()}
  <div class="cta">${e.registration && e.registration !== 'internal' ? `<a class="btn block" href="${esc(e.registration)}" target="_blank" rel="noopener">Регистрация на сайте организатора ↗</a>` : `<a class="btn block" href="/event/${e.slug}/${e.seating ? 'seats' : 'register'}">${e.seating ? 'Выбрать места' : 'Зарегистрироваться'} · ${money(e)}</a>`}</div>`; };
/* 11 seats */
const ROWS = 'ABCDEF', COLS = 10;
const reserved = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = new Set(); for (let i = 0; i < 14; i++) { h = (h * 1103515245 + 12345) >>> 0; r.add(ROWS[h % 6] + (1 + (h >> 8) % COLS)); } return r; };
V.seats = s => { const e = ev(s); if (!e) return V.nf(); const res = reserved(s);
  return `${top('/event/' + s, 'Выбор мест')}<div class="pad"><h1 class="h" style="font-size:30px">${split(e.title)}</h1><p class="small mut">${dLabel(e)}, ${tOf(e)}</p></div><div class="stage">СЦЕНА</div>
  <div class="seatmap">${[...ROWS].map(r => `<div class="srow"><span class="rl">${r}</span>${[...Array(COLS)].map((_, i) => { const id = r + (i + 1); return `<button class="seat ${'AB'.includes(r) ? 'vip' : ''} ${res.has(id) ? 'res' : ''}" data-seat="${id}" ${res.has(id) ? 'disabled' : ''} aria-label="Место ${id}"></button>`; }).join('')}</div>`).join('')}</div>
  <div class="legend"><span><i style="background:var(--o2);border:0"></i>Выбрано</span><span><i style="background:#2c2c2c;border:0"></i>Занято</span><span><i></i>Свободно</span><span><i style="border-color:var(--o1)"></i>VIP ×1.5</span></div>
  <div class="two pad"><div class="card"><span class="lbl">Стандарт</span><b>${money(e)}</b></div><div class="card"><span class="lbl">VIP · ряды A–B</span><b>${e.price_vnd ? money({ price_vnd: Math.round(e.price_vnd * 1.5) }) : 'Бесплатно'}</b></div></div>
  <div class="cta"><button class="btn block" id="seatgo" disabled>Выберите места</button></div>`; };
/* 10 register */
V.register = (s, q) => { const e = ev(s); if (!e) return V.nf(); const pr = profile(), seats = (q.get('seats') || '').split(',').filter(Boolean);
  return `${top('/event/' + s, 'Регистрация')}<div class="pad"><h1 class="h" style="font-size:38px">Проверьте <b>данные</b></h1></div>
  <div class="card sum"><img src="${img(e.image_url, 160)}" alt="" style="width:64px;height:64px;border-radius:16px;object-fit:cover"><div><b>${esc(e.title)}</b><p class="small mut">${dLabel(e)}, ${tOf(e)} · ${esc(e.venue)}</p>${seats.length ? `<p class="small og">Места: ${seats.join(', ')}</p>` : ''}</div></div>
  <form class="form" id="reg" novalidate><label class="field"><span>Имя</span><input name="name" required autocomplete="name" value="${esc([pr.first, pr.last].filter(Boolean).join(' '))}"></label>
  <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" value="${esc(pr.email || '')}"></label>
  <label class="field"><span>Телефон / WhatsApp</span><input name="phone" type="tel" required autocomplete="tel" value="${esc(pr.phone || '')}" placeholder="+84 …"></label>
  <label class="field"><span>Telegram</span><input name="telegram" placeholder="@username" value="${esc(pr.tg || '')}"></label>
  ${seats.length ? `<input type="hidden" name="seatlist" value="${seats.join(',')}">` : `<div class="field"><span>Количество мест</span><div class="stepper"><button type="button" data-st="-1">−</button><b id="sc">1</b><button type="button" data-st="1">+</button></div></div>`}
  <p class="err" id="err"></p><button class="btn block" id="go">Подтвердить регистрацию</button><p class="small mut" style="text-align:center">Контакты передаются только организатору события.</p></form>`; };
/* 12 success */
V.ticket = code => { const t = tickets().find(x => x.code === code), e = t && ev(t.eventId); if (!t || !e) return V.nf('Билет не найден в этом браузере');
  return `${top('/tickets', 'Билет')}<div class="card red" style="margin:0 14px;text-align:center"><span class="aura w" style="width:240px;height:240px;left:50%;top:-120px;transform:translateX(-50%)"></span><span class="lbl" style="color:#fff">Регистрация подтверждена</span><h1 class="h" style="font-size:44px;margin-top:6px">Вы <b>записаны!</b></h1></div>
  ${ticketCard(t, e, true)}${BOT && !t.local ? `<div class="pad"><a class="btn w block" target="_blank" rel="noopener" href="https://t.me/${BOT}?start=${t.code}">Напоминания в Telegram ↗</a></div>` : ''}
  <div class="two pad"><button class="btn dk" id="ics">В календарь</button><a class="btn o" href="/event/${e.slug}">О событии</a></div>`; };
const ticketCard = (t, e, qr) => `<a class="ticket" href="/ticket/${t.code}"><div class="tp photo"><img class="bg" src="${img(e.image_url, 700)}" alt="" loading="lazy"><span class="lbl" style="color:#fff">${dLabel(e)} · ${tOf(e)}</span><b style="font-size:20px;font-weight:600">${esc(e.title)}</b></div>
  <div class="tb"><span>📍 ${esc(e.venue)}</span><span>👤 ${esc(t.name)} · мест: ${t.seats}${t.seatlist ? ' (' + esc(t.seatlist) + ')' : ''}</span></div>
  <div class="tq">${qr ? '<div class="qr" id="qr"></div>' : ''}<div style="flex:1;display:grid;gap:8px"><div class="barcode"></div><span class="code">${t.code}</span></div></div></a>`;
/* 13 categories */
V.categories = () => `${top('/', 'Категории')}<div class="pad"><h1 class="h" style="font-size:44px">Катего<b>рии</b></h1></div>${rule('Все темы', Object.keys(CATS).length)}
  <div class="bento" style="grid-template-columns:1fr 1fr">${Object.entries(CATS).map(([k, v], i) => { const l = upcoming().filter(e => e.category === k); return `<a class="card ${['', 'teal', 'white', 'red'][i % 4]} stat" href="/category/${k}" style="min-height:140px">${i % 4 === 3 ? '' : '<span class="aura" style="width:160px;height:160px;right:-50px;bottom:-70px;opacity:.5"></span>'}<span class="lbl">${pad(i + 1)}</span><div><div class="num" style="font-size:42px">${l.length}</div><b style="font-weight:600">${v}</b></div></a>`; }).join('')}</div>`;
V.category = k => { const l = upcoming().filter(e => e.category === k); if (!CATS[k]) return V.nf();
  return `${top('/categories', 'Категория')}<div class="pad"><h1 class="h" style="font-size:44px">${esc(CATS[k])}</h1><p class="serif mut">${l.length} событий в Дананге</p></div><div class="cards">${l.map(ecard).join('') || '<div class="card empty"><p class="serif">Скоро новые события</p></div>'}</div>`; };
/* 14 tickets */
V.tickets = () => { const ts = tickets().slice().reverse();
  return `${top('/', 'Билеты')}<div class="pad"><h1 class="h" style="font-size:44px">Мои <b>билеты</b></h1></div>${ts.length ? `<div style="display:grid;gap:14px">${ts.map(t => { const e = ev(t.eventId); return e ? ticketCard(t, e) : ''; }).join('')}</div>` : `<div class="card empty" style="margin:0 14px"><span class="aura" style="width:200px;height:200px;top:-80px"></span><div class="num o">0</div><p class="serif">Пока нет билетов</p><a class="btn" href="/afisha">Найти событие</a></div>`}`; };
/* 15 favorites */
V.favorites = () => { const l = EV.filter(e => favs().includes(e.slug));
  return `${top('/', 'Избранное')}<div class="pad"><h1 class="h" style="font-size:44px">Избран<b>ное</b></h1></div>${l.length ? `<div class="list">${l.map(e => `<div style="position:relative">${li(e)}</div>`).join('')}</div>` : `<div class="card empty" style="margin:0 14px"><span class="aura" style="width:200px;height:200px;top:-80px"></span><div class="num o">♡</div><p class="serif">Сохраняйте события сердечком — они появятся здесь</p><a class="btn w" href="/">На главную</a></div>`}`; };
/* 16 profile */
V.profile = () => { const pr = profile(), n = [pr.first, pr.last].filter(Boolean).join(' ') || 'Гость';
  const row = (h, t, i) => `<a class="row-i" href="${h}"><span class="ic">${i}</span>${t}<span class="go">↗</span></a>`;
  return `${top('/', 'Профиль')}<div class="pad col"><div class="card"><span class="aura" style="width:220px;height:220px;right:-80px;top:-100px"></span><div class="prof"><div class="ava">${esc(n[0])}</div><div><b style="font-size:20px">${esc(n)}</b><p class="small mut">${esc(pr.email || pr.phone || 'Заполните профиль')}</p></div></div>
  <div class="two" style="margin-top:14px"><div><div class="num" style="font-size:36px">${tickets().length}</div><span class="lbl">билетов</span></div><div><div class="num" style="font-size:36px">${favs().length}</div><span class="lbl">в избранном</span></div></div></div>
  <div class="menu">${row('/profile/account', 'Управление аккаунтом', '☺')}${row('/welcome?step=2', 'Настройки и интересы', '⚙')}${row('/profile/events', 'Мои события', '✦')}${row(BOT ? 'https://t.me/' + BOT : 'mailto:' + C.CONTACT_EMAIL, 'Поддержка', '✉')}${row('/profile#faq', 'Частые вопросы', '?')}</div>
  <div id="faq" style="display:grid;gap:8px"><span class="lbl">Частые вопросы</span>${[['Как получить билет?', 'Нажмите «Зарегистрироваться» на странице события — билет с QR появится в разделе «Билеты».'], ['Как получать напоминания?', 'На странице билета нажмите «Напоминания в Telegram» и запустите бота.'], ['Как разместить своё событие?', 'Профиль → Мои события → «Добавить событие».']].map(([q, a]) => `<details><summary>${q}</summary><p class="small mut" style="margin-top:8px">${a}</p></details>`).join('')}</div></div>`; };
/* 17 account */
V.account = () => { const pr = profile(), f = (k, t, ty = 'text') => `<label class="field"><span>${t}</span><input name="${k}" type="${ty}" value="${esc(pr[k] || (k === 'city' ? 'Дананг' : ''))}"></label>`;
  return `${top('/profile', 'Аккаунт')}<div class="pad"><h1 class="h" style="font-size:38px">Управление <b>аккаунтом</b></h1></div><form class="form" id="acc">${f('first', 'Имя')}${f('last', 'Фамилия')}${f('email', 'Email', 'email')}${f('phone', 'Телефон', 'tel')}${f('tg', 'Telegram')}${f('city', 'Город')}<button class="btn block">Сохранить</button><p class="small mut">Данные хранятся только на этом устройстве.</p></form>`; };
/* 18 my events */
V.myevents = q => { const st = q.get('s') || 'review', d = ls('orgDrafts', []).map(x => ({ ...x, status: x.status || 'review' })), l = d.filter(x => x.status === st);
  const t = (v, n) => `<a class="chip ${st === v ? 'on' : ''}" href="/profile/events?s=${v}">${n} · ${d.filter(x => x.status === v).length}</a>`;
  return `${top('/profile', 'Организатор')}<div class="pad"><h1 class="h" style="font-size:38px">Мои <b>события</b></h1></div><div class="chips">${t('review', 'На модерации')}${t('live', 'Опубликованы')}${t('past', 'Прошедшие')}</div>
  <div class="list">${l.map(x => `<div class="li"><div><b>${esc(x.title)}</b><span>${esc(x.when || '')} · ${esc(x.place || '')}</span></div><span class="tag" style="margin-left:auto">${st === 'review' ? 'модерация' : st}</span></div>`).join('') || '<div class="card empty"><p class="serif">Здесь пока пусто</p></div>'}</div>
  <a class="card teal" href="/organizers" style="margin:0 14px;display:flex;justify-content:space-between;align-items:center"><span><span class="lbl">Для организаторов</span><b style="display:block">Как это работает и что вы получите</b></span><span class="arr ln">↗</span></a>
  <div class="pad"><a class="btn block" href="/profile/events/new">${ic.plus.replace('<svg', '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"')} Добавить событие</a></div>`; };
V.newevent = () => { const f = (k, t, ph = '') => `<label class="field"><span>${t}</span><input name="${k}" placeholder="${ph}"></label>`;
  return `${top('/profile/events', 'Новое событие')}<div class="pad"><h1 class="h" style="font-size:38px">Добавить <b>событие</b></h1></div><form class="form" id="org">${f('title', 'Название')}<label class="field"><span>Категория</span><select name="cat">${Object.values(CATS).map(v => `<option>${v}</option>`).join('')}</select></label>${f('when', 'Дата и время', '20 декабря, 19:00')}${f('place', 'Место в Дананге')}${f('price', 'Цена, ₫', '0 — бесплатно')}<label class="field"><span>Описание</span><textarea name="desc" rows="4"></textarea></label>${f('contact', 'Ваш Telegram / WhatsApp')}<p class="err" id="err"></p><button class="btn block">Отправить на модерацию</button><p class="small mut">Заявка уйдёт в Telegram команде AMAI EVENTS.</p></form>`; };
V.organizers = () => { const role = (t, d, i) => `<div class="card ${i % 3 === 1 ? 'teal' : ''}" style="min-height:120px"><span class="lbl">${pad(i + 1)}</span><b style="display:block;font-size:17px;margin-top:6px">${t}</b><p class="small mut">${d}</p></div>`;
  const get = (n, t, d) => `<div class="card"><div class="num o" style="font-size:42px">${n}</div><b>${t}</b><p class="small mut">${d}</p></div>`;
  const f = (k, t, ph = '') => `<label class="field"><span>${t}</span><input name="${k}" placeholder="${ph}" ${['name', 'contact', 'event'].includes(k) ? 'required' : ''}></label>`;
  return `${top('/', 'Организаторам')}<section class="card" style="margin:0 14px;min-height:300px;display:flex;flex-direction:column;justify-content:flex-end"><span class="aura" style="width:380px;height:380px;right:-140px;top:-160px"></span><span class="aura w" style="width:200px;height:200px;left:-80px;bottom:-90px;opacity:.35"></span>
    <span class="lbl">Для организаторов · Дананг</span><h1 class="h" style="font-size:42px;margin-top:8px">Соберите гостей <b>без чатов и таблиц</b></h1><p class="serif" style="margin-top:10px">Разместите событие бесплатно — регистрация, напоминания в Telegram и страница, которую находят в поиске и в ответах ИИ.</p><a class="btn" href="#lead" style="margin-top:16px;align-self:flex-start">Добавить событие ↗</a></section>
  ${rule('Для кого', 'Роли', '06')}<div class="bento">${[['Нетворкинг-клубы', 'встречи, бизнес-завтраки, игры на знакомство'], ['Мастера мастер-классов', 'кофе, роспись, кулинария, рукоделие'], ['Кафе и бары', 'живая музыка, дегустации, тематические вечера'], ['Спикеры', 'лекции, разборы, круглые столы'], ['Ретриты', 'йога, практики, выезды на природу'], ['Вечеринки', 'DJ-сеты, rooftop, тематические party']].map(([t, d], i) => role(t, d, i)).join('')}</div>
  ${rule('Что вы получите', '04')}<div class="bento">${get('01', 'Бесплатная регистрация', 'форма, QR-билет, список гостей')}${get('02', 'Напоминания в Telegram', 'бот напомнит гостям накануне и в день события')}${get('03', 'Страница в поиске и GPT', 'разметка schema.org, sitemap и llms.txt')}${get('04', 'Статистика', 'регистрации по событию [УТОЧНИТЬ формат отчёта]')}</div>
  ${rule('Кейсы', 'скоро')}<div class="bento"><div class="card s2"><span class="lbl">Кейс 01</span><p class="serif">[УТОЧНИТЬ] — здесь появится реальный кейс организатора: событие, сколько регистраций, что сработало.</p></div><div class="card s2 teal"><span class="lbl">Кейс 02</span><p class="serif">[УТОЧНИТЬ] — второй кейс после первых событий на платформе.</p></div></div>
  ${rule('Как это работает', '3 шага')}<div class="list">${['Оставьте заявку — это 1 минута', 'Мы проверим и оформим страницу события', 'Принимайте регистрации и напоминайте гостям через бота'].map((s, i) => `<div class="li"><div class="num o" style="font-size:34px;padding:0 8px">${i + 1}</div><div><b>${s}</b></div></div>`).join('')}</div>
  <section class="pad" style="display:grid;gap:8px">${rule('FAQ организатора')}${[['Это бесплатно?', 'Да, размещение и регистрация гостей бесплатны.'], ['Можно ли принимать оплату?', 'Пока оплата проходит у вас напрямую; на сайте указываем цену и способ оплаты.'], ['Что если событие не на русском?', 'Подходят события на любом языке — укажите язык в описании.'], ['Как быстро опубликуют?', '[УТОЧНИТЬ] — обычно после проверки заявки командой.']].map(([q, x]) => `<details><summary>${q}</summary><p class="small mut" style="margin-top:8px">${x}</p></details>`).join('')}</section>
  <form class="form card" id="lead" style="margin:0 14px;padding:18px"><span class="aura" style="width:240px;height:240px;right:-90px;bottom:-110px;opacity:.6"></span><h2 class="h" style="font-size:30px">Добавить <b>событие</b></h2>${f('name', 'Ваше имя')}${f('contact', 'Контакт / Telegram', '@username')}${f('event', 'Событие', 'Название и формат')}${f('date', 'Дата', '20 декабря, 19:00')}${f('city', 'Город', 'Дананг')}<p class="err" id="err"></p><button class="btn block" id="lgo">Отправить заявку</button></form>
  ${foot()}`; };
V.nf = (m = 'Страница не найдена') => `${top('/')}<div class="card empty" style="margin:0 14px"><div class="num o">404</div><p class="serif">${esc(m)}</p><a class="btn w" href="/">На главную</a></div>`;

/* router */
function resolve(path, q) { const p = path.split('/').filter(Boolean);
  if (!p.length) return !ls('onboarded') ? ['welcome', () => V.welcome(new URLSearchParams())] : ['home', V.home];
  const [a, b, c] = p;
  if (a === 'event' && b && c === 'register') return ['event', () => V.register(b, q)];
  if (a === 'event' && b && c === 'seats') return ['event', () => V.seats(b)];
  if (a === 'event' && b) return ['event', () => V.event(b)];
  if (a === 'category' && b) return ['categories', () => V.category(b)];
  if (a === 'ticket' && b) return ['tickets', () => V.ticket(b)];
  if (a === 'profile' && b === 'account') return ['profile', V.account];
  if (a === 'profile' && b === 'events' && c === 'new') return ['profile', V.newevent];
  if (a === 'profile' && b === 'events') return ['profile', () => V.myevents(q)];
  const map = { organizers: V.organizers, welcome: () => V.welcome(q), search: () => V.search(q), map: V.map, afisha: V.afisha, categories: V.categories, tickets: V.tickets, favorites: V.favorites, profile: V.profile };
  return map[a] ? [a, map[a]] : ['', () => V.nf()]; }
function render() {
  const q = new URLSearchParams(location.search), [tab, fn] = resolve(location.pathname, q);
  app.innerHTML = fn(); document.body.classList.toggle('onb-mode', tab === 'welcome');
  $$('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.t === (['afisha', 'search', 'map', 'event'].includes(tab) ? 'home' : tab)));
  if (!location.hash) window.scrollTo(0, 0); else $(location.hash)?.scrollIntoView();
  after(tab, location.pathname.split('/').filter(Boolean), q);
}
const go = h => { history.pushState(null, '', h); render(); };
document.addEventListener('click', x => {
  const f = x.target.closest('[data-fav]'); if (f) { x.preventDefault(); x.stopPropagation(); const id = f.dataset.fav; let l = favs(); l = l.includes(id) ? l.filter(y => y !== id) : [...l, id]; save('fav', l);
    $$(`[data-fav="${id}"]`).forEach(y => { const on = l.includes(id); y.classList.toggle('on', on); y.textContent = on ? '♥' : '♡'; }); return; }
  const a = x.target.closest('a[href]'); if (!a || a.target || x.metaKey || x.ctrlKey) return; const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname.startsWith('/api/')) return; x.preventDefault();
  if (a.hasAttribute('data-skip')) save('onboarded', true);
  if (u.pathname === location.pathname && u.search === location.search && u.hash) { $(u.hash)?.scrollIntoView({ behavior: 'smooth' }); return; }
  go(u.pathname + u.search + u.hash); }, true);
window.addEventListener('popstate', render);

function loadLeaflet() { if (window.L) return Promise.resolve(); return new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.append(l); const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = r; document.head.append(s); }); }
function mkMap(el, list, zoom) { const m = L.map(el, { zoomControl: false, attributionControl: true }).setView([list[0]?.lat || 16.054, list[0]?.lng || 108.22], zoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(m);
  const icon = L.divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [28, 28], iconAnchor: [14, 28] });
  list.forEach(e => L.marker([e.lat, e.lng], { icon }).addTo(m).bindPopup(`<b>${esc(e.title)}</b><br>${dLabel(e)}, ${tOf(e)}<br><a href="/event/${e.slug}">Подробнее ↗</a>`));
  if (list.length > 1) m.fitBounds(list.map(e => [e.lat, e.lng]), { padding: [40, 40] }); return m; }

function after(tab, p, q) {
  if (tab === 'welcome') { const pr = prefs(), set = (k, v) => { pr[k] = v; save('prefs', pr); };
    $$('[data-int]').forEach(b => b.onclick = () => { const l = new Set(pr.interests || []); l.has(b.dataset.int) ? l.delete(b.dataset.int) : l.add(b.dataset.int); set('interests', [...l]); b.classList.toggle('on'); });
    $$('[data-city]').forEach(b => b.onclick = () => { set('city', b.dataset.city); $$('[data-city] .go').forEach(g => g.textContent = ''); b.querySelector('.go').textContent = '●'; });
    $('#cityq')?.addEventListener('input', x => $$('[data-city]').forEach(b => b.hidden = !b.dataset.city.toLowerCase().includes(x.target.value.toLowerCase())));
    $('#geo')?.addEventListener('click', () => { if (!navigator.geolocation) return toast('Геолокация недоступна'); navigator.geolocation.getCurrentPosition(pos => { const near = Math.abs(pos.coords.latitude - 16.05) < 1 && Math.abs(pos.coords.longitude - 108.2) < 1; set('city', 'Дананг'); toast(near ? 'Вы в Дананге ✓' : 'Пока работаем в Дананге'); }, () => toast('Нет доступа к геолокации — выбран Дананг')); });
    $$('[data-p]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.p.split('='); set(k, v); $$(`[data-p^="${k}="]`).forEach(x => x.classList.toggle('on', x === b)); if (k === 'when') $('#period').hidden = v !== 'period'; });
    $('#from')?.addEventListener('change', x => set('from', x.target.value)); $('#to')?.addEventListener('change', x => set('to', x.target.value));
    $('#done')?.addEventListener('click', () => { save('onboarded', true); const pr2 = prefs(); save('popf', pr2.when === 'today' || pr2.when === 'tomorrow' ? pr2.when : pr2.interests?.length ? 'mine' : ''); go('/'); }); }
  if (tab === 'home') $$('[data-pop]').forEach(b => b.onclick = () => { save('popf', b.dataset.pop); render(); $('#popular').scrollIntoView(); });
  if (tab === 'search') $('#sf').onsubmit = x => { x.preventDefault(); go('/search?q=' + encodeURIComponent(new FormData(x.target).get('q'))); };
  if (tab === 'map') loadLeaflet().then(() => mkMap($('#map'), upcoming().filter(e => e.lat), 13));
  if (tab === 'event' && p.length === 2) { const e = ev(p[1]); $$('.tabs button').forEach(b => b.onclick = () => { $$('.tabs button').forEach(x => x.classList.toggle('on', x === b)); ['d', 'r', 'm'].forEach(k => $('#tab-' + k).hidden = k !== b.dataset.tab);
      if (b.dataset.tab === 'm' && e?.lat && !$('#mini')._m) loadLeaflet().then(() => { $('#mini')._m = mkMap($('#mini'), [e], 15); }); }); }
  if (tab === 'event' && p[2] === 'seats') { const sel = new Set(), e = ev(p[1]), btn = $('#seatgo');
    $$('.seat:not(.res)').forEach(b => b.onclick = () => { const id = b.dataset.seat; sel.has(id) ? sel.delete(id) : sel.size < 6 && sel.add(id); b.classList.toggle('sel', sel.has(id));
      const sum = [...sel].reduce((s, x) => s + (e.price_vnd || 0) * ('AB'.includes(x[0]) ? 1.5 : 1), 0); btn.disabled = !sel.size; btn.textContent = sel.size ? `Продолжить · ${sel.size} мест · ${sum ? money({ price_vnd: sum }) : 'бесплатно'}` : 'Выберите места'; });
    btn.onclick = () => go(`/event/${e.slug}/register?seats=${[...sel].join(',')}`); }
  if (tab === 'event' && p[2] === 'register') { const f = $('#reg'), e = ev(p[1]); let n = 1;
    $$('[data-st]', f).forEach(b => b.onclick = () => { n = Math.min(10, Math.max(1, n + +b.dataset.st)); $('#sc').textContent = n; });
    f.onsubmit = async x => { x.preventDefault(); const d = Object.fromEntries(new FormData(f)); const seatlist = d.seatlist || ''; const seats = seatlist ? seatlist.split(',').length : n;
      if (!d.name.trim() || d.phone.replace(/\D/g, '').length < 6) { $('#err').textContent = 'Укажите имя и телефон / WhatsApp'; return; }
      const pr = profile(); if (!pr.first) { const [first, ...last] = d.name.trim().split(' '); save('profile', { ...pr, first, last: last.join(' '), email: d.email, phone: d.phone, tg: d.telegram }); }
      $('#go').disabled = true; $('#go').textContent = 'Отправляем…'; let code, local = false;
      try { const r = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eventId: e.slug, name: d.name, phone: d.phone, telegram: d.telegram, seats, comment: [d.email && 'email: ' + d.email, seatlist && 'места: ' + seatlist].filter(Boolean).join('; ') }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error); code = j.code; }
      catch (err) { if (err.message && !/STORE|JSON|fetch|Unexpected|not valid/i.test(err.message)) { $('#err').textContent = err.message; $('#go').disabled = false; $('#go').textContent = 'Подтвердить регистрацию'; return; }
        code = 'LOC-' + Math.random().toString(36).slice(2, 8).toUpperCase(); local = true; }
      save('tickets', [...tickets(), { code, eventId: e.slug, name: d.name.trim(), seats, seatlist, local, ts: Date.now() }]); go('/ticket/' + code); }; }
  if (tab === 'tickets' && p[0] === 'ticket') { const t = tickets().find(x => x.code === p[1]), e = t && ev(t.eventId);
    const draw = () => { if (t && window.qrcode && $('#qr')) { const qr = qrcode(0, 'M'); qr.addData(`AMAI|${t.code}|${t.eventId}`); qr.make(); $('#qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } };
    window.qrcode ? draw() : setTimeout(draw, 600); $('#ics')?.addEventListener('click', () => ics(e, t)); }
  if (tab === 'organizers') $('#lead').onsubmit = async x => { x.preventDefault(); const d = Object.fromEntries(new FormData(x.target));
    if (!d.name.trim() || !d.contact.trim() || !d.event.trim()) { $('#err').textContent = 'Укажите имя, контакт и событие'; return; }
    $('#lgo').disabled = true; save('orgDrafts', [...ls('orgDrafts', []), { title: d.event, when: d.date, place: d.city, contact: d.contact, status: 'review', ts: Date.now() }]);
    try { const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw 0; toast('Заявка отправлена ✓'); go('/profile/events'); }
    catch { $('#lgo').disabled = false; const to = C.TG_HANDLE && !/YOUR_/.test(C.TG_HANDLE) ? C.TG_HANDLE : BOT; window.open(`https://t.me/${to}?text=${encodeURIComponent(`Заявка организатора\nИмя: ${d.name}\nКонтакт: ${d.contact}\nСобытие: ${d.event}\nДата: ${d.date}\nГород: ${d.city}`)}`, '_blank'); toast('Сервер недоступен — откроется Telegram'); } };
  if (tab === 'profile' && $('#acc')) $('#acc').onsubmit = x => { x.preventDefault(); save('profile', { ...profile(), ...Object.fromEntries(new FormData(x.target)) }); toast('Сохранено'); };
  if (tab === 'profile' && $('#org')) $('#org').onsubmit = x => { x.preventDefault(); const d = Object.fromEntries(new FormData(x.target));
    if (!d.title.trim() || !d.contact.trim()) { $('#err').textContent = 'Укажите название и контакты'; return; }
    save('orgDrafts', [...ls('orgDrafts', []), { ...d, status: 'review', ts: Date.now() }]);
    const to = C.TG_HANDLE && !/YOUR_/.test(C.TG_HANDLE) ? C.TG_HANDLE : BOT; window.open(`https://t.me/${to}?text=${encodeURIComponent(`Заявка на размещение события\nНазвание: ${d.title}\nКатегория: ${d.cat}\nКогда: ${d.when}\nМесто: ${d.place}\nЦена: ${d.price}\nОписание: ${d.desc}\nКонтакты: ${d.contact}`)}`, '_blank'); go('/profile/events'); toast('Заявка сохранена'); };
}
function ics(e, t) { const f = s => s.replace(/[-:]/g, '').slice(0, 15), s = e.start.slice(0, 19), en = (e.end || e.start).slice(0, 19);
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AMAI EVENTS//RU', 'BEGIN:VEVENT', `UID:${t.code}@event.amaimedia.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;TZID=Asia/Ho_Chi_Minh:${f(s)}`, `DTEND;TZID=Asia/Ho_Chi_Minh:${f(en)}`, `SUMMARY:${e.title}`, `LOCATION:${e.venue}\\, ${e.address}`, `URL:${location.origin}/event/${e.slug}`, `DESCRIPTION:Билет ${t.code}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = `${e.slug}.ics`; a.click(); }
render();
fetch('/api/seats').then(r => r.ok ? r.json() : {}).then(j => { TAKEN = j || {}; if (Object.keys(TAKEN).length && ['home', 'event', 'categories'].includes(resolve(location.pathname, new URLSearchParams(location.search))[0]) && !/register|seats/.test(location.pathname)) render(); }).catch(() => {});
})();

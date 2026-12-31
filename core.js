/* Shared helpers: text binding, petals, music, calendar files, reveal-on-scroll */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dt = s => new Date(s + INVITE.timezone);
const fmt = (s, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', ...o }).format(dt(s));

/* <span data-t="bride.first"> is filled from config.js */
function bindText() {
  $$('[data-t]').forEach(e => { e.textContent = e.dataset.t.split('.').reduce((o, k) => o?.[k], INVITE) ?? '' });
  document.title = `${INVITE.bride.first} & ${INVITE.groom.first} | ${INVITE.city}`;
}
/* adds .in once when an element is seen, then runs fn */
function onSee(el, fn, amount = .35) {
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); el.classList.add('in'); fn?.(el) } }), { threshold: amount });
  o.observe(el);
}

/* ---------- drifting petals, or embers that rise like sparks from a lamp ---------- */
const Petals = (() => {
  let c, x, W, H, list = [], on = false, colors = [], ember = false;
  const add = (p = {}) => list.push({ x: Math.random() * W, y: -20, vx: (Math.random() - .5) * .5, vy: .5 + Math.random() * .8, s: 3.5 + Math.random() * 4, a: Math.random() * 6, va: (Math.random() - .5) * .05, f: Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)], life: Infinity, ...(ember && { y: H + 10, vy: -.35 - Math.random() * .6, s: 1 + Math.random() * 1.5 }), ...p });
  const size = () => { const r = c.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0) };
  const tick = () => {
    x.clearRect(0, 0, W, H);
    if (on && list.length < 11 && Math.random() < .025) add();
    list = list.filter(p => p.y < H + 30 && p.y > -30 && p.life > 0);
    for (const p of list) {
      p.x += p.vx + Math.sin(p.f += .02) * .4; p.y += p.vy; if (p.g) { p.vy += p.g; p.vx *= .985 } p.a += p.va; p.life--;
      if (ember) { const a = Math.min(1, p.life / 40) * (.55 + .45 * Math.sin(p.f * 4)); x.fillStyle = p.c; x.globalAlpha = a * .22; x.beginPath(); x.arc(p.x, p.y, p.s * 3.6, 0, 6.3); x.fill(); x.globalAlpha = a; x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.3); x.fill(); continue }
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, .45 + .5 * Math.abs(Math.sin(p.f * 1.3))); x.globalAlpha = Math.min(.9, p.life / 40); x.fillStyle = p.c;
      x.beginPath(); x.moveTo(0, -p.s); x.bezierCurveTo(p.s * 1.3, -p.s * .8, p.s, p.s, 0, p.s * 1.1); x.bezierCurveTo(-p.s, p.s, -p.s * 1.3, -p.s * .8, 0, -p.s); x.fill(); x.restore();
    }
    x.globalAlpha = 1; requestAnimationFrame(tick);
  };
  return {
    start(canvas, cols, kind) { ember = kind === 'ember'; c = canvas; x = c.getContext('2d'); colors = cols; size(); addEventListener('resize', size); on = !calm; tick() },
    burst(el, n = 26) { if (calm) return; const r = el.getBoundingClientRect(), b = c.getBoundingClientRect(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 3; add({ x: r.left - b.left + r.width / 2, y: r.top + r.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, g: .05, life: 150 }) } }
  };
})();

/* ---------- add to calendar (.ics) ---------- */
function saveEvent(ev) {
  const z = s => dt(s).toISOString().replace(/[-:]|\.\d+/g, ''), esc = s => s.replace(/([,;\\])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN', 'BEGIN:VEVENT', `UID:${z(ev.start)}-${ev.name.replace(/\W/g, '')}@invite`, `DTSTAMP:${z(ev.start)}`, `DTSTART:${z(ev.start)}`, `DTEND:${z(ev.end)}`, `SUMMARY:${esc(`${ev.name}: ${INVITE.bride.first} & ${INVITE.groom.first}`)}`, `LOCATION:${esc(`${INVITE.venue.name}, ${INVITE.venue.address}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: ev.name.toLowerCase().replace(/\W+/g, '-') + '.ics' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- calendar grid ---------- */
function monthGrid(box, year, month, monday) { // month is 1-12
  const pad = (new Date(year, month - 1, 1).getDay() + (monday ? 6 : 0)) % 7, days = new Date(year, month, 0).getDate();
  box.replaceChildren(...(monday ? 'Mo Tu We Th Fr Sa Su' : 'Su Mo Tu We Th Fr Sa').split(' ').map(d => Object.assign(document.createElement('b'), { textContent: d })), ...Array.from({ length: pad + days }, (_, i) => { const s = document.createElement('span'); if (i >= pad) { s.textContent = i - pad + 1; s.dataset.d = i - pad + 1 } s.style.setProperty('--i', i); return s }));
}

/* ---------- reply form ---------- */
function setupReply() {
  const form = $('#reply-form'), dlg = $('#reply-preview'), guests = form.guests;
  $('#event-checks').replaceChildren(...INVITE.events.map(e => { const l = document.createElement('label'); l.className = 'check'; const i = Object.assign(document.createElement('input'), { type: 'checkbox', name: 'events', value: e.name }); const s = document.createElement('span'); s.append(e.name, Object.assign(document.createElement('small'), { textContent: fmt(e.start, { day: 'numeric', month: 'short' }) })); l.append(i, s); return l }));
  $$('[data-step]', form).forEach(b => b.onclick = () => { guests.value = Math.min(10, Math.max(1, +guests.value + +b.dataset.step)) });
  form.onchange = () => form.classList.toggle('declined', form.join.value === 'no');
  form.onsubmit = e => {
    e.preventDefault(); const d = new FormData(form), yes = d.get('join') === 'yes', evs = d.getAll('events');
    const lines = [`Dear ${INVITE.bride.first} & ${INVITE.groom.first},`, yes ? `We will gladly join you. Guests: ${guests.value}.` : 'Sorry, we cannot be there, but we send our love.', yes && evs.length ? `Celebrations: ${evs.join(', ')}.` : '', d.get('wish').trim(), `With love, ${d.get('name').trim()}`].filter(Boolean);
    $('#reply-text').replaceChildren(...lines.map(t => Object.assign(document.createElement('p'), { textContent: t })));
    const send = $('#reply-send'), wa = INVITE.whatsapp.replace(/\D/g, ''); send.hidden = !wa; if (wa) send.href = `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;
    $('#reply-note').hidden = !!wa; dlg.showModal(); 
  };
  $('#reply-close').onclick = () => dlg.close();
}
function setupMenu() {
  const m = $('#menu'); $('#menu-open').onclick = () => m.showModal(); m.onclick = e => { if (e.target === m || e.target.closest('a,button')) m.close() };
  $$('[data-music]').forEach(b => b.onclick = () => Music.toggle());
  document.addEventListener('visibilitychange', () => { if (document.hidden) Music.stop() });
}

/* counts from 0 to 1 over ms, calling fn(eased) every frame */
const tween = (ms, fn) => new Promise(done => { if (calm) { fn(1); return done() } const t0 = performance.now(); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); fn(k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); k < 1 ? requestAnimationFrame(f) : done() }; requestAnimationFrame(f) });
/* the parts every invitation shares: words, events, countdown, replies, reveals */
function setupPage() {
  bindText(); setupReply(); $$('[data-music]').forEach(b => b.onclick = () => Music.toggle());
  document.addEventListener('visibilitychange', () => { if (document.hidden) Music.stop() });
  $('#map').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(INVITE.venue.map);
  const main = INVITE.events.find(e => e.start.startsWith(INVITE.wedding)); $('#save').onclick = () => saveEvent(main);
  $$('.rise').forEach(e => onSee(e, null, Math.min(.35, innerHeight * .3 / e.offsetHeight)));
  const units = $$('[data-unit]'), left = () => { let s = Math.max(0, Math.floor((dt(main.start) - Date.now()) / 1000)); const v = { days: s / 86400, hours: s / 3600 % 24, minutes: s / 60 % 60, seconds: s % 60 }; units.forEach(u => { const n = String(Math.floor(v[u.dataset.unit])).padStart(2, '0'); if (u.textContent !== n) { u.textContent = n; if (!calm) u.animate([{ transform: 'translateY(-.25em)', opacity: .3 }, { transform: 'none', opacity: 1 }], 350) } }) }; left(); setInterval(left, 1000);
}
const eventTime = e => `${fmt(e.start, { weekday: 'long', day: 'numeric', month: 'long' })}, ${fmt(e.start, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, '\u00a0')}`;
/* leaves the opening and hands over to the page */
function unlock() {
  if (!document.body.classList.contains('locked')) return; document.body.classList.remove('locked'); $('#open').inert = true; $$('header, main, footer').forEach(e => { e.inert = false });
  setTimeout(() => $('#open').remove(), calm ? 0 : 1600); $('h1').focus({ preventScroll: true });
}
function lock() { document.documentElement.classList.add('js'); $$('header, main, footer').forEach(e => { e.inert = true }); $('#again').onclick = () => { scrollTo({ top: 0, behavior: 'instant' }); location.reload() } }

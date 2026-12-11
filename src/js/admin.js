/* Levelz HQ: private CRO dashboard (/admin/). Talks to /api/admin/*.
   Every number shown comes from the daily summaries built by
   netlify/lib/rollup.mjs. Text from visitors (page paths, sources) is always
   escaped before it goes into the page. */
import { ordersFromCsv } from './shopify-csv.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let csrf = '';
let days = 30;
let data = null;
/* Demo data: made-up numbers from the server (nothing stored). Remembered for this tab. */
let demo = (() => { try { return sessionStorage.getItem('lz-hq-demo') === '1'; } catch (e) { return false; } })();
function setDemo(on) {
  demo = on;
  try { sessionStorage.setItem('lz-hq-demo', on ? '1' : '0'); } catch (e) {}
  load();
}
/* UK only: leaves out visits from abroad (we only sell in the UK). */
let uk = (() => { try { return sessionStorage.getItem('lz-hq-uk') === '1'; } catch (e) { return false; } })();

/* ---------- formatting ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const int = (n) => Math.round(n || 0).toLocaleString('en-GB');
const rate = (a, b) => (b ? (a / b) * 100 : 0);
const pct = (a, b) => (b ? rate(a, b).toFixed(rate(a, b) < 10 ? 1 : 0) + '%' : '–');
const money = (p) => '£' + ((p || 0) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dur = (ms) => { const s = Math.round((ms || 0) / 1000); return s < 60 ? s + 's' : Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's'; };
const dayLabel = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const NAMES = { google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', yahoo: 'Yahoo', ecosia: 'Ecosia', brave: 'Brave', yandex: 'Yandex', chatgpt: 'ChatGPT', perplexity: 'Perplexity', gemini: 'Gemini', copilot: 'Copilot', claude: 'Claude', deepseek: 'DeepSeek', 'meta-ai': 'Meta AI', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', x: 'X', reddit: 'Reddit', discord: 'Discord', twitch: 'Twitch', kick: 'Kick', snapchat: 'Snapchat', pinterest: 'Pinterest', linkedin: 'LinkedIn', threads: 'Threads' };
const CH = { search: 'search', paid: 'paid ad', ai: 'AI chat', social: 'social', creator: 'creator', email: 'email', referral: 'link', campaign: 'campaign' };
const srcLabel = (key) => {
  const [ch, src] = key.split(':');
  if (ch === 'direct') return 'Direct / typed in';
  return (NAMES[src] || src) + ' · ' + (CH[ch] || ch);
};
const btnLabel = (at) => {
  const fixed = { 'flavour-card': 'Flavour card · Add to basket', 'crew-pick': 'Crew pick · Add', 'blog-shop-card': 'Blog shop card · Add', 'product-add': 'Product page · Add to basket', 'product-buynow': 'Product page · Buy it now', 'product-shoppay': 'Product page · Shop Pay', 'basket-checkout': 'Basket · Check out', 'hero-shop-now': 'Hero · Shop now', 'hero-play': 'Hero · Play the game', header: 'Header · Basket' };
  if (fixed[at]) return fixed[at];
  const [where, what] = at.split(':');
  return (where || '').replace(/-/g, ' ') + (what ? ' · ' + what.replace(/-/g, ' ') : '');
};

const SECTION_NAMES = { shop: 'Hero', flavours: 'Choose your flavour', arcade: 'Kumo game', powerups: 'What’s inside', crew: 'Team', creators: 'Creator squad', blog: 'Blog cards', squad: 'Newsletter', phero: 'Product: top (buy box)', inside: 'Product: what’s inside', facts: 'Product: supplement facts', how: 'Product: how to use', guides: 'Product: guides', post: 'Blog post' };
const secLabel = (id) => SECTION_NAMES[id] || id.replace(/-/g, ' ');

/* ---------- API ---------- */
async function api(path, opts = {}) {
  const res = await fetch('/api/admin/' + path, {
    credentials: 'same-origin',
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.method === 'POST' ? { 'X-CSRF-Token': csrf } : {}), ...(opts.headers || {}) },
  });
  let body = {};
  try { body = await res.json(); } catch (e) {}
  if (!res.ok) { const err = new Error(body.error || 'Something went wrong (' + res.status + ').'); err.status = res.status; throw err; }
  return body;
}
const msg = (t) => { $('[data-hq-msg]').textContent = t || ''; };

function showLogin(totp) {
  $('[data-hq-dash]').hidden = true;
  $('[data-hq-controls]').hidden = true;
  $('[data-hq-login]').hidden = false;
  $('[data-hq-code]').hidden = !totp;
  $('[data-hq-form] [name="password"]').focus();
}
function showDash() {
  /* whoever logs in here is us: leave this browser out of the site analytics (js/track.js) */
  try { localStorage.setItem('lz-internal', '1'); } catch (e) {}
  $('[data-hq-login]').hidden = true;
  $('[data-hq-controls]').hidden = false;
  $('[data-hq-dash]').hidden = false;
}

async function start() {
  try {
    const s = await api('session');
    csrf = s.csrf;
    if (s.loggedIn) { showDash(); await load(); } else showLogin(s.totp);
  } catch (e) { msg(e.message); }
}

$('[data-hq-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const err = $('[data-hq-error]');
  err.textContent = '';
  const btn = $('button', f);
  btn.disabled = true;
  try {
    const r = await api('login', { method: 'POST', body: JSON.stringify({ password: f.password.value, code: f.code.value }) });
    csrf = r.csrf;
    f.reset();
    showDash();
    await load();
  } catch (ex) {
    err.textContent = ex.message;
    if (ex.status === 403) { const s = await api('session').catch(() => null); if (s) csrf = s.csrf; }
  }
  btn.disabled = false;
});

$('[data-hq-logout]').addEventListener('click', async () => {
  await api('logout', { method: 'POST' }).catch(() => {});
  const s = await api('session').catch(() => ({}));
  csrf = s.csrf || '';
  showLogin(s.totp);
});
$('[data-hq-refresh]').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  msg('Rebuilding today’s numbers…');
  try { await api('refresh', { method: 'POST' }); await load(); msg(''); } catch (ex) { msg(ex.message); }
  btn.disabled = false;
});
/* Past orders: a Shopify orders export, read here (js/shopify-csv.js), sent
   250 at a time, then the summaries of the days they fall on are rebuilt. */
$('[data-hq-import]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget, btn = $('button', f), status = $('[data-hq-import-status]');
  const file = f.file.files[0];
  if (!file) { status.textContent = 'Choose the CSV file you exported from Shopify.'; f.file.focus(); return; }
  btn.disabled = true;
  try {
    status.textContent = 'Reading the file…';
    const { orders, skipped } = ordersFromCsv(await file.text());
    let imported = 0, rejected = 0, early = 0;
    const days = new Set();
    for (let i = 0; i < orders.length; i += 250) {
      status.textContent = `Uploading orders… ${i} of ${orders.length}`;
      const r = await api('import-orders', { method: 'POST', body: JSON.stringify({ orders: orders.slice(i, i + 250) }) });
      imported += r.imported; rejected += r.rejected; early += r.early || 0;
      r.days.forEach((d) => days.add(d));
    }
    let left = [...days];
    const total = left.length;
    while (left.length) {
      status.textContent = `Rebuilding daily numbers… ${total - left.length} of ${total} days`;
      left = (await api('rebuild', { method: 'POST', body: JSON.stringify({ days: left }) })).left;
    }
    const notes = [early && `${early} from the old site, before ${dayLabel(data && data.launch || '2026-10-16')}`, skipped.unpaid && `${skipped.unpaid} not paid`, skipped.test && `${skipped.test} test`, (skipped.noId + rejected) && `${skipped.noId + rejected} unreadable`].filter(Boolean);
    status.textContent = `Done: ${imported} order${imported === 1 ? '' : 's'} imported` + (notes.length ? ` (skipped: ${notes.join(', ')}).` : '.');
    f.reset();
    if (!demo) await load();
  } catch (ex) { status.textContent = ex.message; }
  btn.disabled = false;
});
$('[data-hq-demo]').addEventListener('click', () => setDemo(!demo));
$('[data-hq-uk]').addEventListener('click', () => {
  uk = !uk;
  try { sessionStorage.setItem('lz-hq-uk', uk ? '1' : '0'); } catch (e) {}
  load();
});
$('[data-hq-demo-switch]').addEventListener('click', () => setDemo(!demo));
$$('[data-days]').forEach((b) => b.addEventListener('click', () => {
  days = Number(b.dataset.days);
  $$('[data-days]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  load();
}));

async function load() {
  msg('Loading…');
  try {
    data = await api('data?days=' + days + (demo ? '&demo=1' : '') + (uk ? '&uk=1' : ''));
    msg('');
    render();
  } catch (e) {
    if (e.status === 401) { const s = await api('session'); csrf = s.csrf; showLogin(s.totp); msg(''); return; }
    msg(e.message);
  }
}

/* ---------- building blocks ---------- */
function table(cols, rows, opts = {}) {
  if (!rows.length) return '<p class="hq-empty">Nothing yet for this range.</p>';
  const head = '<tr>' + cols.map((c) => `<th scope="col">${c.h}</th>`).join('') + '</tr>';
  const body = rows.map((r, i) => {
    const attrs = opts.row ? ` data-row="${esc(opts.row(r))}" tabindex="0"` : '';
    return `<tr${attrs}>` + cols.map((c, j) => `<td>${j === 0 && opts.rank ? `<span class="rank">${i + 1}</span>` : ''}${c.f(r)}</td>`).join('') + '</tr>';
  }).join('');
  return `<div class="hq-table-wrap"><table class="hq-table">${opts.caption ? `<caption class="sr-only">${esc(opts.caption)}</caption>` : ''}<thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}
const entries = (o) => Object.entries(o || {});
const stats = (list) => '<div class="hq-stats">' + list.map(([l, v]) => `<div><span class="px">${esc(l)}</span><b>${v}</b></div>`).join('') + '</div>';
const segCols = (first) => [
  first,
  { h: 'Visits', f: (r) => int(r[1].s) },
  { h: 'Engaged / visit', f: (r) => dur(r[1].e / (r[1].s || 1)) },
  { h: 'Added', f: (r) => pct(r[1].a, r[1].s) },
  { h: 'Checkout', f: (r) => pct(r[1].c, r[1].s) },
  { h: 'Bought', f: (r) => pct(r[1].p, r[1].s) },
  { h: 'Revenue', f: (r) => money(r[1].r) },
];
function rowClicks(el, fn) {
  $$('tr[data-row]', el).forEach((tr) => {
    const go = () => { $$('tr[data-row]', el).forEach((x) => x.removeAttribute('aria-selected')); tr.setAttribute('aria-selected', 'true'); fn(tr.dataset.row); };
    tr.addEventListener('click', go);
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

/* ---------- panels ---------- */
const STEPS = [['sessions', 'Visits'], ['product', 'Product page'], ['add', 'Added (basket or Buy it now)'], ['checkout', 'Pressed checkout'], ['started', 'Checkout opened'], ['contact', 'Contact details'], ['address', 'Address'], ['shipping', 'Delivery'], ['payment', 'Payment details'], ['paid', 'Paid']];
const ADVICE = {
  product: 'Most visitors never reach the product page. Make the hero "Shop now" stronger and link the gummies from the entry pages that bring the most visits.',
  add: 'People look at the product but don’t add it. Put price, delivery cost and what’s inside right next to the Add button, and check how far down the product page they get.',
  checkout: 'Baskets are filled but not checked out. Show delivery cost and the free-delivery threshold in the basket, and keep Check out in view.',
  started: 'Check out is pressed but Shopify’s checkout isn’t opening. Make sure the Shopify details are filled in and the hand-off works.',
  contact: 'People open the checkout and leave before giving contact details. Check delivery cost surprises and that Shop Pay / express buttons are on.',
  address: 'Drop-off at the address step: check delivery countries and that address lookup works on phones.',
  shipping: 'Drop-off at delivery: compare delivery prices and speed with competitors; consider free delivery over a lower basket value.',
  payment: 'Drop-off at payment: make sure Shop Pay, Apple Pay and Google Pay are switched on.',
  paid: 'Payment details entered but not paid: check for card declines in Shopify and test the payment step on a phone.',
};

function boss(t) {
  const f = t.funnel || {};
  let worst = null;
  for (let i = 1; i < STEPS.length; i++) {
    const [k, name] = STEPS[i], [pk, pname] = STEPS[i - 1];
    if ((f[pk] || 0) < 20) continue;
    const r = rate(f[k] || 0, f[pk]);
    if (k !== 'paid' && (f.started || 0) === 0 && i > 4) continue;
    if (!worst || r < worst.r) worst = { k, name, pname, r, i };
  }
  const tips = [];
  const land = entries(t.landing).filter(([, m]) => m.s >= 20).sort((a, b) => rate(b[1].p || b[1].a, b[1].s) - rate(a[1].p || a[1].a, a[1].s));
  if (land.length > 1) {
    tips.push(`Best entry page: <b>${esc(land[0][0])}</b> (${pct(land[0][1].p || land[0][1].a, land[0][1].s)} ${land[0][1].p ? 'bought' : 'added'}). Point creators and ads there.`);
    const busy = land.slice(1).sort((a, b) => b[1].s - a[1].s)[0];
    if (busy) tips.push(`Busy but weak: <b>${esc(busy[0])}</b> brings ${int(busy[1].s)} visits but only ${pct(busy[1].a, busy[1].s)} add to basket. Give it a clearer route to the shop.`);
  }
  const dv = t.device || {};
  if (dv.mobile && dv.desktop && dv.mobile.s >= 30 && dv.desktop.s >= 30) {
    const m = rate(dv.mobile.a, dv.mobile.s), d = rate(dv.desktop.a, dv.desktop.s);
    if (m < d * 0.7) tips.push(`Phones add to basket ${pct(dv.mobile.a, dv.mobile.s)} vs desktop ${pct(dv.desktop.a, dv.desktop.s)}. Something on mobile is getting in the way.`);
  }
  const fr = t.frustration || {};
  const topDead = entries(fr.dead).sort((a, c) => c[1] - a[1])[0];
  if (topDead && topDead[1] >= 10) tips.push(`People keep tapping <b>${esc(btnLabel(topDead[0].split('|')[1]))}</b> on ${esc(topDead[0].split('|')[0])} (${int(topDead[1])} times) and nothing happens. Make it a link.`);
  const topRage = entries(fr.rage).sort((a, c) => c[1] - a[1])[0];
  if (topRage && topRage[1] >= 5) tips.push(`Rage clicks on <b>${esc(btnLabel(topRage[0].split('|')[1]))}</b> (${esc(topRage[0].split('|')[0])}, ${int(topRage[1])} times): check it responds, especially on phones.`);
  const b = entries(t.buttons).filter(([, x]) => x.adds > 0).sort((a, c) => c[1].adds - a[1].adds)[0];
  if (b) tips.push(`Top add-to-basket button: <b>${esc(btnLabel(b[0]))}</b> (${int(b[1].adds)} adds).`);
  $('[data-hq-boss]').innerHTML = worst
    ? `Biggest leak: only <b>${worst.r.toFixed(1)}%</b> of visits that reached <b>${worst.pname}</b> went on to <b>${worst.name}</b>. ${ADVICE[worst.k] || ''}`
    : 'Not enough visits yet. The boss shows up once a funnel step has 20 visits.';
  $('[data-hq-tips]').innerHTML = tips.map((x) => `<li>${x}</li>`).join('');
  return worst;
}

function kpis(t, p) {
  const f = t.funnel || {}, pf = p.funnel || {};
  const o = t.orders || {}, po = p.orders || {};
  const tiles = [
    ['VISITS', int(t.sessions), t.sessions, p.sessions, true, false],
    ['CONVERSION RATE', pct(f.paid, f.sessions), rate(f.paid, f.sessions), rate(pf.paid, pf.sessions), true, true],
    ['REVENUE', money(o.r), o.r, po.r, true, false],
    ['ORDERS', int(o.n), o.n, po.n, true, false],
    ['ADD / BUY-NOW RATE', pct(f.add, f.sessions), rate(f.add, f.sessions), rate(pf.add, pf.sessions), true, true],
    ['BASKETS LEFT', pct((t.basket || {}).left, f.add), rate((t.basket || {}).left, f.add), null, false, true],
    ['CHECKOUT ABANDONMENT', f.checkout ? pct(f.checkout - f.paid, f.checkout) : '–', rate(f.checkout - f.paid, f.checkout), rate(pf.checkout - pf.paid, pf.checkout), false, true],
    ['ENGAGED TIME / VISIT', dur(t.engaged / (t.sessions || 1)), t.engaged / (t.sessions || 1), p.engaged / (p.sessions || 1), true, false],
  ];
  $('[data-hq-kpis]').innerHTML = tiles.map(([l, v, now, before, upGood, isRate]) => {
    let d = '<small class="hq-flat">no earlier data</small>';
    if (before !== null && before !== undefined && Number.isFinite(before) && (before > 0 || now > 0) && p.sessions) {
      const diff = isRate ? now - before : before ? ((now - before) / before) * 100 : 100;
      const good = upGood ? diff > 0 : diff < 0;
      const word = Math.abs(diff) < 0.5 ? 'flat' : diff > 0 ? 'up' : 'down';
      const cls = word === 'flat' ? 'hq-flat' : good ? 'hq-up' : 'hq-down';
      d = `<small class="${cls}">${word === 'up' ? '▲' : word === 'down' ? '▼' : '■'} ${word} ${Math.abs(diff).toFixed(1)}${isRate ? ' pts' : '%'} vs previous ${days} days</small>`;
    }
    return `<div class="hq-kpi"><span class="px">${l}</span><b>${v}</b>${d}</div>`;
  }).join('') + freeTile(o);
}

/* Free (£0) orders: samples, giveaways, 100% codes. Shown on their own so
   they never inflate orders, revenue or conversion. */
function freeTile(o) {
  const pouches = Object.values(o.freeItems || {}).reduce((a, n) => a + n, 0);
  const top = entries(o.codes).filter(([, c]) => c.f).sort((a, b) => b[1].f - a[1].f).slice(0, 3).map(([k, c]) => `${esc(k)} (${int(c.f)})`).join(', ');
  return `<div class="hq-kpi hq-kpi--free"><span class="px">FREE ORDERS · SAMPLES &amp; GIVEAWAYS</span><b>${int(o.free)}</b><small>${int(pouches)} pouch${pouches === 1 ? '' : 'es'} given away${top ? ' · top codes: ' + top : ''}. Not counted in orders, revenue, average order or conversion.</small></div>`;
}

function funnel(t, worst) {
  const f = t.funnel || {};
  const top = f.sessions || 0;
  $('[data-hq-funnel]').innerHTML = '<div class="hq-fun">' + STEPS.map(([k, name], i) => {
    const n = f[k] || 0;
    const prev = i ? f[STEPS[i - 1][0]] || 0 : 0;
    const drop = i && prev ? `${(100 - rate(n, prev)).toFixed(1)}% drop` : '';
    const w = top ? Math.max(0.3, rate(n, top)) : 0;
    return `<span class="hq-fun__name">${name}</span><span class="hq-fun__bar"${worst && worst.k === k ? ' data-boss' : ''} title="${int(n)} visits"><i style="width:${w}%"></i></span><span class="hq-fun__n">${int(n)} · ${pct(n, top)}<span>${drop}${worst && worst.k === k ? ' · boss' : ''}</span></span>`;
  }).join('') + '</div>';
}

/* One-series chart with a hover crosshair/tooltip. */
function chart(el, series, key, kind) {
  const W = 600, H = 200, L = 34, R = 8, T = 10, B = 26;
  const vals = series.map((d) => d[key] || 0);
  const max = Math.max(1, ...vals);
  const nice = max <= 5 ? 5 : Math.ceil(max / 5) * 5;
  const x = (i) => L + (series.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (series.length - 1));
  const y = (v) => T + (H - T - B) * (1 - v / nice);
  const ticks = [0, nice / 2, nice];
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(key === 'paid' ? 'Orders' : 'Visits')} per day, ${esc(dayLabel(series[0].day))} to ${esc(dayLabel(series[series.length - 1].day))}; highest ${int(max)}">`;
  svg += ticks.map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${int(v)}</text>`).join('');
  const lab = [0, Math.floor((series.length - 1) / 2), series.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  svg += lab.map((i) => `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'}">${esc(dayLabel(series[i].day))}</text>`).join('');
  if (kind === 'bar') {
    const bw = Math.max(2, ((W - L - R) / series.length) - 2);
    svg += vals.map((v, i) => (v ? `<rect class="bar" x="${x(i) - bw / 2}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" rx="${Math.min(4, bw / 2)}"/>` : '')).join('');
  } else {
    svg += `<polyline class="line" points="${vals.map((v, i) => `${x(i)},${y(v)}`).join(' ')}"/>`;
  }
  /* change-log notes: a yellow line on their day */
  const at = new Map(series.map((d, i) => [d.day, i]));
  const marks = (data.notes || []).filter((n) => at.has(n.day));
  svg += [...new Set(marks.map((n) => at.get(n.day)))].map((i) => `<line class="mark" x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}"/><path class="mark-flag" d="M${x(i)} ${T} l7 4 l-7 4z"/>`).join('');
  svg += `<line class="cross" data-cross x1="0" x2="0" y1="${T}" y2="${H - B}" visibility="hidden"/><circle class="dot" data-dot r="5" visibility="hidden"/>`;
  svg += `<rect class="hit" x="${L}" y="0" width="${W - L - R}" height="${H}"/></svg>`;
  el.innerHTML = svg;
  const s = $('svg', el), tip = $('[data-hq-tooltip]'), cross = $('[data-cross]', s), dot = $('[data-dot]', s);
  const move = (e) => {
    const r = s.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(series.length - 1, Math.round(((px - L) / (W - L - R)) * (series.length - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(vals[i])); dot.setAttribute('visibility', 'visible');
    const d = series[i];
    const said = marks.filter((n) => n.day === d.day).map((n) => `<br><span class="hq-tip__note">✎ ${esc(n.text)}</span>`).join('');
    tip.innerHTML = `<b>${esc(dayLabel(d.day))}</b><br>${int(d.sessions)} visits · ${int(d.add)} added · ${int(d.paid)} orders${d.revenue ? ' · ' + money(d.revenue) : ''}${said}`;
    tip.hidden = false;
    tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 14) + 'px';
    tip.style.top = e.clientY + 14 + 'px';
  };
  const out = () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); };
  s.addEventListener('pointermove', move);
  s.addEventListener('pointerleave', out);
}

/* Add to basket vs Buy it now vs Shop Pay */
const ROUTES = [['basket', 'Add to basket, then Check out'], ['buynow', 'Buy it now'], ['shoppay', 'Shop Pay']];
function routes(t) {
  const r = t.routes || {};
  const rows = ROUTES.map(([k, name]) => [name, r[k] || { s: 0, o: 0, p: 0, r: 0, w: 0 }]);
  $('[data-hq-routes]').innerHTML = rows.some(([, x]) => x.s)
    ? table([
      { h: 'Route', f: (x) => esc(x[0]) },
      { h: 'Visits that used it', f: (x) => int(x[1].s) },
      { h: 'Opened checkout', f: (x) => pct(x[1].o, x[1].s) },
      { h: 'Bought', f: (x) => pct(x[1].p, x[1].s) },
      { h: 'Won the sale', f: (x) => int(x[1].w) },
      { h: 'Revenue (visits)', f: (x) => money(x[1].r) },
    ], rows, { caption: 'Buy routes' })
    : '<p class="hq-empty">Nothing yet for this range.</p>';
}

/* JavaScript errors and failed actions */
const ERR_KIND = { err: 'Page error', fail: 'Failed' };
function errors(t) {
  const ev = t.errVisits || {}, f = t.funnel || {};
  const rows = entries(t.errors).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const [kind, page, br, ...what] = k.split('|'); return { kind, page, br, what: what.join('|'), n }; });
  $('[data-hq-errors]').innerHTML = stats([
    ['VISITS WITH AN ERROR', `${int(ev.s)} (${pct(ev.s, t.sessions)})`],
    ['…OF THOSE, BOUGHT', `${pct(ev.p, ev.s)} vs ${pct(f.paid, f.sessions)} overall`],
  ]) + table([
    { h: 'Type', f: (x) => esc(ERR_KIND[x.kind] || x.kind) },
    { h: 'What happened', f: (x) => esc(x.what) },
    { h: 'Page', f: (x) => esc(x.page) },
    { h: 'Browser', f: (x) => esc(BR_NAMES[x.br] || x.br) },
    { h: 'Times', f: (x) => int(x.n) },
  ], rows.slice(0, 30), { rank: true, caption: 'Errors' });
}

/* Change log: notes drawn on the charts */
function notes() {
  const list = (data.notes || []).slice().reverse();
  const el = $('[data-hq-notes]');
  el.innerHTML = list.length
    ? list.map((n) => `<li><b>${esc(dayLabel(n.day))} ${esc(n.day.slice(0, 4))}</b><span>${esc(n.text)}</span><button type="button" class="hq-notes__del" data-note-del="${esc(n.id)}" aria-label="Delete the note: ${esc(n.text)}">Delete</button></li>`).join('')
    : '<li class="hq-empty">No changes noted yet.</li>';
  $$('[data-note-del]', el).forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Delete this note?')) return;
    try { data.notes = (await api('notes-delete', { method: 'POST', body: JSON.stringify({ id: b.dataset.noteDel }) })).notes; render(); } catch (ex) { $('[data-hq-note-status]').textContent = ex.message; }
  }));
}
$('[data-hq-noteform]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget, status = $('[data-hq-note-status]');
  if (!f.day.value || !f.text.value.trim()) { status.textContent = 'Give a date and a short note of what changed.'; (f.day.value ? f.text : f.day).focus(); return; }
  try {
    data.notes = (await api('notes', { method: 'POST', body: JSON.stringify({ day: f.day.value, text: f.text.value }) })).notes;
    status.textContent = 'Note added.';
    f.text.value = '';
    render();
  } catch (ex) { status.textContent = ex.message; }
});

function sources(t) {
  const rows = entries(t.source).sort((a, b) => b[1].s - a[1].s);
  const el = $('[data-hq-sources]');
  el.innerHTML = table(segCols({ h: 'Source', f: (r) => esc(srcLabel(r[0])) }), rows, { rank: true, row: (r) => r[0], caption: 'Visits by source' });
  rowClicks(el, (key) => {
    const sel = $('[data-hq-landing-filter]');
    sel.value = key;
    landing(t);
    $('#land-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const sel = $('[data-hq-landing-filter]');
  const keep = sel.value;
  sel.innerHTML = '<option value="">All sources</option>' + rows.map(([k]) => `<option value="${esc(k)}">${esc(srcLabel(k))}</option>`).join('');
  sel.value = rows.some(([k]) => k === keep) ? keep : '';
}

function landing(t) {
  const filter = $('[data-hq-landing-filter]').value;
  const rows = filter
    ? entries(t.landingSource).filter(([k]) => k.startsWith(filter + '|')).map(([k, m]) => [k.slice(filter.length + 1), m])
    : entries(t.landing);
  rows.sort((a, b) => b[1].s - a[1].s);
  const el = $('[data-hq-landing]');
  const cols = segCols({ h: 'Entry page', f: (r) => esc(r[0]) });
  cols.splice(2, 0, { h: 'Left quickly', f: (r) => pct(r[1].b, r[1].s) });
  el.innerHTML = table(cols, rows.slice(0, 50), { rank: true, row: (r) => r[0], caption: 'Entry pages' });
  $('[data-hq-landing-detail]').hidden = true;
  rowClicks(el, (page) => {
    const next = entries(filter ? (t.nextSource || {})[filter + '|' + page] : (t.next || {})[page]).sort((a, b) => b[1] - a[1]);
    const total = next.reduce((a, [, n]) => a + n, 0);
    const srcs = entries(t.landingSource).filter(([k]) => k.endsWith('|' + page)).map(([k, m]) => [k.split('|')[0], m]).sort((a, b) => b[1].s - a[1].s);
    const d = $('[data-hq-landing-detail]');
    d.hidden = false;
    d.innerHTML = `<h3>${esc(page)}${filter ? ' <span>· visits from ' + esc(srcLabel(filter)) + '</span>' : ''}</h3><div class="hq-grid2">` +
      `<div>${table([{ h: 'Went next to', f: (r) => esc(r[0] === '(left)' ? 'Left the site' : r[0]) }, { h: 'Visits', f: (r) => int(r[1]) }, { h: 'Share', f: (r) => pct(r[1], total) }], next.slice(0, 8))}</div>` +
      `<div>${table([{ h: 'Arrived from', f: (r) => esc(srcLabel(r[0])) }, { h: 'Visits', f: (r) => int(r[1].s) }, { h: 'Added', f: (r) => pct(r[1].a, r[1].s) }, { h: 'Bought', f: (r) => pct(r[1].p, r[1].s) }], srcs.slice(0, 8))}</div></div>`;
  });
}

function buttons(t) {
  const rows = entries(t.buttons).sort((a, b) => b[1].s - a[1].s);
  $('[data-hq-buttons]').innerHTML = table([
    { h: 'Button', f: (r) => esc(btnLabel(r[0])) },
    { h: 'Visits clicked', f: (r) => int(r[1].s) },
    { h: 'Clicks', f: (r) => int(r[1].clicks) },
    { h: 'Added (pouches)', f: (r) => (r[1].adds ? `${int(r[1].adds)} (${int(r[1].units)})` : '–') },
    { h: 'Of those, bought', f: (r) => pct(r[1].p, r[1].s) },
    { h: 'Revenue', f: (r) => money(r[1].r) },
  ], rows.slice(0, 40), { rank: true, caption: 'Buttons' });
}

function sections(t) {
  const sel = $('[data-hq-section-page]');
  const pages = entries(t.sections).sort((a, b) => b[1].v - a[1].v);
  const keep = sel.value;
  sel.innerHTML = pages.map(([p]) => `<option value="${esc(p)}">${esc(p)}</option>`).join('');
  if (pages.some(([p]) => p === keep)) sel.value = keep;
  const draw = () => {
    const sc = (t.sections || {})[sel.value];
    const el = $('[data-hq-sections]');
    if (!sc) { el.innerHTML = '<p class="hq-empty">Nothing yet for this range.</p>'; return; }
    const rows = entries(sc.sec).sort((a, b) => b[1].s - a[1].s);
    el.innerHTML = `<p class="hq-legend"><span><i style="background:var(--grey-1)"></i>All views (${int(sc.v)})</span><span><i style="background:var(--levelz-pink)"></i>Visits that added to basket (${int(sc.va)})</span></p><div class="hq-reach">` +
      rows.map(([id, x]) => `<span>${esc(secLabel(id))}</span><span class="hq-reach__bars"><i style="width:${rate(x.s, sc.v)}%"></i><i style="width:${rate(x.a, sc.va)}%"></i></span><span>${pct(x.s, sc.v)} · ${pct(x.a, sc.va)}</span>`).join('') + '</div>';
  };
  sel.onchange = draw;
  draw();
}

function paths(t) {
  const rows = entries(t.paths).sort((a, b) => b[1].n - a[1].n);
  $('[data-hq-paths]').innerHTML = table([
    { h: 'Pages before checkout', f: (r) => esc(r[0]) },
    { h: 'Visits', f: (r) => int(r[1].n) },
    { h: 'Bought', f: (r) => pct(r[1].p, r[1].n) },
  ], rows.slice(0, 20), { rank: true, caption: 'Paths to checkout' });
}

function basket(t) {
  const b = t.basket || {}, f = t.funnel || {};
  const units = entries(b.units).map(([k, n]) => `${esc(k === 'berry' ? 'Mixed Berry' : k === 'tropical' ? 'Tropical' : k)} ${int(n)}`).join(' · ') || '–';
  const bundles = entries(b.bundles).sort().map(([k, n]) => `${esc(k)}: ${int(n)}`).join(' · ') || '–';
  $('[data-hq-basket]').innerHTML = stats([
    ['VISITS THAT ADDED', int(f.add)],
    ['LEFT WITH A FULL BASKET', `${int(b.left)} (${pct(b.left, f.add)})`],
    ['CAME BACK TO A BASKET', int(b.back)],
    ['…AND BOUGHT', pct(b.backPaid, b.back)],
    ['AVG BASKET AT CHECKOUT', b.checkoutN ? money(b.checkoutValue / b.checkoutN) : '–'],
  ]) + `<p class="hq-note">Pouches added by flavour: ${units}<br>Pouches per add: ${bundles}</p>`;
}

const OS_NAMES = { ios: 'iOS (iPhone, iPad)', android: 'Android', windows: 'Windows', macos: 'macOS', chromeos: 'ChromeOS', linux: 'Linux', other: 'Other' };
const BR_NAMES = { safari: 'Safari', chrome: 'Chrome', edge: 'Edge', firefox: 'Firefox', samsung: 'Samsung Internet', opera: 'Opera', 'instagram-app': 'Instagram in-app', 'facebook-app': 'Facebook in-app', 'tiktok-app': 'TikTok in-app', 'snapchat-app': 'Snapchat in-app', other: 'Other' };
const DEV_NAMES = { mobile: 'Phone', tablet: 'Tablet', desktop: 'Desktop' };
function devices(t) {
  const rows = entries(t.device).sort((a, b) => b[1].s - a[1].s);
  const dv = t.deviceVisitors || {};
  const people = Object.values(dv).reduce((a, n) => a + n, 0);
  const cols = segCols({ h: 'Device type', f: (r) => esc(DEV_NAMES[r[0]] || r[0]) });
  cols.splice(2, 0, { h: 'Share of visits', f: (r) => pct(r[1].s, t.sessions) }, { h: 'Visitors', f: (r) => int(dv[r[0]]) }, { h: 'Share of visitors', f: (r) => pct(dv[r[0]] || 0, people) });
  $('[data-hq-devices]').innerHTML = (rows.length ? '<div class="hq-split">' + rows.map(([k, m]) => `<span data-dev="${esc(k)}" style="flex:${m.s}" title="${esc(DEV_NAMES[k] || k)} ${pct(m.s, t.sessions)}">${esc(DEV_NAMES[k] || k)} ${pct(m.s, t.sessions)}</span>`).join('') + '</div>' : '') +
    table(cols, rows, { caption: 'Device type' }) +
    '<p class="hq-note">Visitors are counted once per day and added up across the range, so someone who comes back on three days counts three times.</p>';
  const small = (names) => [
    { h: '', f: (r) => esc(names[r[0]] || r[0]) },
    { h: 'Visits', f: (r) => int(r[1].s) },
    { h: 'Share', f: (r) => pct(r[1].s, t.sessions) },
    { h: 'Added', f: (r) => pct(r[1].a, r[1].s) },
    { h: 'Bought', f: (r) => pct(r[1].p, r[1].s) },
  ];
  $('[data-hq-os]').innerHTML = table(small(OS_NAMES), entries(t.os).sort((a, b) => b[1].s - a[1].s), { caption: 'Operating system' });
  $('[data-hq-browser]').innerHTML = table(small(BR_NAMES), entries(t.browser).sort((a, b) => b[1].s - a[1].s), { caption: 'Browser' });
}

function frustration(t) {
  const fr = t.frustration || { rage: {}, dead: {}, rageVisits: {}, deadVisits: {} };
  const list = (m) => entries(m).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1), n]; });
  const cols = (h) => [{ h, f: (r) => esc(btnLabel(r[1])) }, { h: 'Page', f: (r) => esc(r[0]) }, { h: 'Times', f: (r) => int(r[2]) }];
  const rv = fr.rageVisits || {}, dv = fr.deadVisits || {}, f = t.funnel || {};
  $('[data-hq-frustration]').innerHTML = stats([
    ['VISITS WITH RAGE CLICKS', `${int(rv.s)} (${pct(rv.s, t.sessions)})`],
    ['…OF THOSE, BOUGHT', `${pct(rv.p, rv.s)} vs ${pct(f.paid, f.sessions)} overall`],
    ['VISITS WITH DEAD CLICKS', `${int(dv.s)} (${pct(dv.s, t.sessions)})`],
    ['…OF THOSE, BOUGHT', `${pct(dv.p, dv.s)} vs ${pct(f.paid, f.sessions)} overall`],
  ]) + '<div class="hq-grid2 hq-grid2--tight">' +
    `<div><h3 class="hq-sub">Rage clicks</h3>${table(cols('Element'), list(fr.rage).slice(0, 15), { rank: true, caption: 'Rage clicks' })}</div>` +
    `<div><h3 class="hq-sub">Dead clicks</h3>${table(cols('Element'), list(fr.dead).slice(0, 15), { rank: true, caption: 'Dead clicks' })}</div></div>`;
}

function pages(t) {
  const rows = entries(t.pages).sort((a, b) => b[1].v - a[1].v);
  $('[data-hq-pages]').innerHTML = table([
    { h: 'Page', f: (r) => esc(r[0]) },
    { h: 'Views', f: (r) => int(r[1].v) },
    { h: 'Engaged / view', f: (r) => dur(r[1].e / (r[1].v || 1)) },
    { h: 'Avg scroll', f: (r) => Math.round(r[1].sc / (r[1].v || 1)) + '%' },
    { h: 'Exit rate', f: (r) => pct(r[1].x, r[1].v) },
  ], rows.slice(0, 40), { rank: true, caption: 'Pages' });
}

function game(t) {
  const g = t.game || { played: {}, not: {} };
  $('[data-hq-game]').innerHTML = stats([
    ['GAMES PLAYED', int(g.plays)],
    ['AVERAGE SCORE', g.plays ? (g.scoreSum / g.plays).toFixed(1) : '–'],
    ['PLAYERS WHO ADDED', pct(g.played.a, g.played.s)],
    ['NON-PLAYERS WHO ADDED', pct(g.not.a, g.not.s)],
    ['PLAYERS WHO BOUGHT', pct(g.played.p, g.played.s)],
    ['NON-PLAYERS WHO BOUGHT', pct(g.not.p, g.not.s)],
    ['NEWSLETTER SIGN-UPS', int(t.signups)],
    ['CONTACT FORMS', int(t.contacts)],
  ]);
}

function orders(t) {
  const o = t.orders || {};
  const codes = entries(o.codes).sort((a, b) => (b[1].n + (b[1].f || 0)) - (a[1].n + (a[1].f || 0)));
  $('[data-hq-orders]').innerHTML = stats([
    ['PAID ORDERS', int(o.n)],
    ['FREE ORDERS', int(o.free)],
    ['REVENUE', money(o.r)],
    ['AVERAGE ORDER', o.n ? money(o.r / o.n) : '–'],
    ['MATCHED TO A VISIT', pct(o.attributed, o.n)],
    ['REPEAT CUSTOMERS', pct(o.returning, o.n)],
  ]) + table([{ h: 'Discount code', f: (r) => esc(r[0]) }, { h: 'Paid orders', f: (r) => int(r[1].n) }, { h: 'Revenue', f: (r) => money(r[1].r) }, { h: 'Free orders', f: (r) => int(r[1].f || 0) }], codes.slice(0, 20), { caption: 'Discount codes' });
}

function achievements(t) {
  const f = t.funnel || {}, o = t.orders || {};
  const list = [
    ['Insert coin', 'First visit recorded', t.sessions > 0],
    ['Crowd forming', '100 visits', t.sessions >= 100],
    ['Arcade packed', '1,000 visits', t.sessions >= 1000],
    ['Loot dropped', 'First add to basket', f.add > 0],
    ['Checkout online', 'Shopify checkout connected', f.started > 0],
    ['First blood', 'First sale', o.n > 0],
    ['Combo x10', '10 sales', o.n >= 10],
    ['Century', '100 sales', o.n >= 100],
    ['Level up', 'Conversion rate 2%+', f.sessions >= 100 && rate(f.paid, f.sessions) >= 2],
    ['Boss beaten', 'Conversion rate 3%+', f.sessions >= 100 && rate(f.paid, f.sessions) >= 3],
    ['Basket rescue', 'A returning basket was bought', (t.basket || {}).backPaid > 0],
    ['Four figures', '£1,000 revenue in this range', o.r >= 100000],
  ];
  $('[data-hq-ach]').innerHTML = list.map(([n, d, on]) => `<li${on ? ' data-on' : ''}><img src="/assets/logos/panda-pink.svg" alt="" width="26" height="22"><span><b>${n}</b>${d}${on ? '' : ' <span class="sr-only">(locked)</span>'}</span></li>`).join('');
}

function demoBanner() {
  const banner = $('[data-hq-demo-banner]'), text = $('[data-hq-demo-text]'), sw = $('[data-hq-demo-switch]');
  $('[data-hq-demo]').setAttribute('aria-pressed', String(demo));
  $('[data-hq-refresh]').disabled = demo;
  $('[data-hq-import]').hidden = demo;
  const empty = !demo && !((data.totals || {}).sessions > 0);
  banner.hidden = !demo && !empty;
  if (demo) {
    text.textContent = 'Made-up visits on the real site pages, buttons and creators, to show how the dashboard reads. None of these numbers are real.';
    sw.textContent = 'Show real data';
  } else if (empty) {
    banner.querySelector('.px').textContent = 'NO VISITS YET';
    text.textContent = 'Real numbers appear here once people visit the site (rebuilt hourly). Want to see how it will look?';
    sw.textContent = 'Show demo data';
  }
  if (demo) banner.querySelector('.px').textContent = 'DEMO DATA';
}

function render() {
  const t = data.totals || {};
  demoBanner();
  const p = data.prev || {};
  const fl = t.filtered || {};
  const left = [fl.bots && `${int(fl.bots)} automated-looking visit${fl.bots === 1 ? '' : 's'}`, uk && fl.abroad && `${int(fl.abroad)} visit${fl.abroad === 1 ? '' : 's'} from outside the UK`].filter(Boolean);
  $('[data-hq-built]').textContent = data.built
    ? `${demo ? 'Demo · ' : ''}${uk ? 'UK only · ' : ''}${dayLabel(data.from)} to ${dayLabel(data.to)}${!demo && data.launch && data.from === data.launch ? ' (the new site’s launch: nothing earlier is counted)' : ''} · numbers last rebuilt ${new Date(data.built).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })} (hourly, or press Refresh)` +
      (left.length ? ` · left out: ${left.join(' and ')}` : '') +
      (uk && !demo && data.missing ? ` · ${int(data.missing)} day${data.missing === 1 ? '' : 's'} not in the UK view yet (filled in hourly)` : '')
    : 'No summaries yet. They build hourly once visits come in, or press Refresh.';
  $('[data-hq-uk]').setAttribute('aria-pressed', String(uk));
  kpis(t, p);
  const worst = boss(t);
  funnel(t, worst);
  routes(t);
  chart($('[data-hq-trend="sessions"]'), data.series, 'sessions', 'line');
  chart($('[data-hq-trend="paid"]'), data.series, 'paid', 'bar');
  sources(t);
  landing(t);
  buttons(t);
  sections(t);
  paths(t);
  basket(t);
  devices(t);
  frustration(t);
  errors(t);
  pages(t);
  game(t);
  orders(t);
  achievements(t);
  notes();
}
$('[data-hq-landing-filter]').addEventListener('change', () => data && landing(data.totals || {}));

/* ---------- link builder ---------- */
const linkForm = $('[data-hq-linkform]');
function buildLink() {
  const f = linkForm;
  const clean = (s) => s.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-|-$/g, '');
  const q = new URLSearchParams();
  q.set('utm_source', clean(f.source.value) || 'source');
  q.set('utm_medium', f.medium.value);
  if (clean(f.campaign.value)) q.set('utm_campaign', clean(f.campaign.value));
  $('[data-hq-link]').textContent = 'https://levelzenergy.co.uk' + f.page.value + '?' + q.toString();
}
linkForm.addEventListener('input', buildLink);
linkForm.addEventListener('submit', (e) => e.preventDefault());
$('[data-hq-copy]').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  try { await navigator.clipboard.writeText($('[data-hq-link]').textContent); btn.textContent = 'Copied'; } catch (x) { btn.textContent = 'Select and copy'; }
  setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
});
buildLink();
$('[data-hq-noteform]').day.value = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });

start();

/* First-party site analytics (our own, never shared, never used for ads),
   plus a Google Tag Manager-ready dataLayer.

   1. Our analytics: one small JSON record per page view is sent to /api/t
      when the page is hidden or left: which page, where the visit came from,
      device type / OS / browser, how far down the page it got (by section),
      engaged time, and every click or tap on a link or button, add to
      basket, rage click (repeated fast clicks) and dead click (clicks on
      things that look clickable but aren't). Stored privately in Netlify
      Blobs; read only by /admin/. Runs for everyone unless the visitor
      switches "Site analytics" off in cookie settings or their browser sends
      Global Privacy Control. Storage: lz-vid (random visitor ID, renewed
      after 13 months) and lz-sess (the visit; ends after 30 minutes idle).

   2. dataLayer: the same moments are pushed to window.dataLayer as GA4-style
      events (page_view-style lz_page, view_item, add_to_cart, view_cart,
      begin_checkout, generate_lead, lz_click, lz_outbound, lz_rage_click,
      lz_dead_click, lz_section_view, lz_game_start, lz_game_over). Pushing to
      dataLayer sends nothing anywhere; Google Tag Manager only loads after
      analytics or marketing consent (consent.js, GTM_ID) and then reads it.

   Other scripts call track('event', {...}) for things only they know about
   (game played, newsletter sign-up), and fail('where', error) when something
   the visitor asked for didn't work (e.g. Shopify checkout not starting).
   JavaScript errors on our pages are recorded too (message and file only).

   Our own visits: open any page with ?lz_internal=1 (or log in to /admin/)
   and this browser is left out from then on; ?lz_internal=0 undoes it. */
import { DATA, count, total, lines, flavour, bundle } from './store.js';

const VID = 'lz-vid';
const SESS = 'lz-sess';
const GAP = 30 * 60 * 1000;
const VID_LIFE = 396 * 24 * 60 * 60 * 1000;
const MAX_EVENTS = 150;
const INTERNAL = 'lz-internal';

const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const del = (k) => { try { localStorage.removeItem(k); } catch (e) {} };
const rid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20); };

/* ---------- device type, operating system, browser (broad groups only) ---------- */
const ua = navigator.userAgent;
const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
const w0 = window.innerWidth || screen.width;
let dev = /iPad|Tablet|PlayBook|Silk|Kindle/i.test(ua) || iPadOS || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? 'tablet'
  : (navigator.userAgentData && navigator.userAgentData.mobile) || /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua) ? 'mobile' : 'desktop';
if (dev === 'desktop' && w0 < 768 && matchMedia('(pointer: coarse)').matches) dev = 'mobile';
const os = /iPhone|iPad|iPod/.test(ua) || iPadOS ? 'ios' : /Android/.test(ua) ? 'android' : /CrOS/.test(ua) ? 'chromeos' : /Windows/.test(ua) ? 'windows' : /Macintosh|Mac OS X/.test(ua) ? 'macos' : /Linux/.test(ua) ? 'linux' : 'other';
const br = /Instagram/.test(ua) ? 'instagram-app' : /FBAN|FBAV|FB_IAB/.test(ua) ? 'facebook-app' : /musical_ly|TikTok|BytedanceWebview/i.test(ua) ? 'tiktok-app' : /Snapchat/.test(ua) ? 'snapchat-app'
  : /SamsungBrowser/.test(ua) ? 'samsung' : /Edg(e|A|iOS)?\//.test(ua) ? 'edge' : /OPR\/|Opera/.test(ua) ? 'opera' : /Firefox|FxiOS/.test(ua) ? 'firefox' : /CriOS|Chrome\//.test(ua) ? 'chrome' : /Safari/.test(ua) ? 'safari' : 'other';

/* ?lz_internal=1 / =0: leave this browser out of (or back in) the analytics */
function note(text) {
  const n = document.createElement('p');
  n.setAttribute('role', 'status');
  n.textContent = text;
  Object.assign(n.style, { position: 'fixed', left: '50%', top: '24px', transform: 'translateX(-50%)', zIndex: 2147483647, margin: 0, padding: '12px 18px', background: '#111', color: '#fff', border: '3px solid #fca41b', borderRadius: '10px', font: '600 15px/1.4 system-ui, sans-serif', maxWidth: '90vw', textAlign: 'center' });
  const show = () => { document.body.appendChild(n); setTimeout(() => n.remove(), 6000); };
  if (document.body) show(); else addEventListener('DOMContentLoaded', show);
}
{
  const flag = new URLSearchParams(location.search).get('lz_internal');
  if (flag === '1') { put(INTERNAL, 1); note('This browser is now left out of the Levelz site analytics.'); }
  if (flag === '0') { del(INTERNAL); note('This browser is counted in the Levelz site analytics again.'); }
}

function allowed() {
  if (location.pathname.startsWith('/admin')) return false;
  if (get(INTERNAL)) return false;
  if (navigator.globalPrivacyControl === true || navigator.webdriver) return false;
  if (/bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview/i.test(ua)) return false;
  /* read the saved cookie choice directly: consent.js may not have run yet */
  const c = get('lz-consent-v2');
  return !(c && c.s === false);
}

let on = allowed();
const now = Date.now();
const path = location.pathname.replace(/\/index\.html$/, '/') || '/';
let vid = null, sid = null, rec = null;

if (on) {
  /* visitor */
  let v = get(VID);
  const isNew = !v || !v.id || now - v.t > VID_LIFE;
  if (isNew) { v = { id: rid(), t: now }; put(VID, v); }
  vid = v.id;
  const q = new URLSearchParams(location.search);
  const utm = {};
  ['source', 'medium', 'campaign', 'content', 'term'].forEach((k) => { const x = q.get('utm_' + k); if (x) utm[k] = x.slice(0, 80); });
  const click = ['gclid', 'msclkid', 'fbclid', 'ttclid', 'gbraid', 'wbraid'].filter((k) => q.has(k));
  let ref = '';
  try {
    const r = new URL(document.referrer);
    /* our own pages, checkout and Shopify don't count as a new source */
    if (r.hostname !== location.hostname && !/(^|\.)levelzenergy\.co\.uk$|\.myshopify\.com$|(^|\.)shopify\.com$|^shop\.app$/.test(r.hostname)) ref = (r.hostname + r.pathname).slice(0, 160);
  } catch (e) {}
  /* visit: a new one after 30 minutes idle, or when someone arrives again from
     a different campaign link or site (as GA4 does) */
  const camp = Object.keys(utm).length || click.length ? JSON.stringify(utm) + click.join() : ref ? 'ref:' + ref.split('/')[0] : '';
  let s = get(SESS);
  const entry = !s || !s.id || now - s.last > GAP || (camp && camp !== s.c);
  if (entry) s = { id: rid(), n: 0, c: camp };
  s.n += 1;
  s.last = now;
  put(SESS, s);
  sid = s.id;

  rec = {
    v: 1, pv: rid(), sid, vid, nv: isNew ? 1 : 0, entry: entry ? 1 : 0, n: s.n,
    path, flav: q.get('flavour') || undefined,
    ref, utm, click,
    dev, os, br, w: w0,
    ts: now, eng: 0, scroll: 0, sec: [], ev: [], hi: 0,
    b0: count(),
  };
}

export const ids = () => (on ? { sid, vid } : null);

/* ---------- dataLayer (for Google Tag Manager) ---------- */
window.dataLayer = window.dataLayer || [];
const item = (f, b, q) => {
  const fl = flavour(f) || {}, bu = bundle(b || 'single') || {};
  return { item_id: f, item_name: fl.name || f, item_brand: 'Levelz Energy', item_variant: bu.id || b || 'single', price: bu.unit || fl.price, quantity: q || 1 };
};
const basketItems = () => lines().map((l) => ({ item_id: l.flavour, item_name: l.name, item_brand: 'Levelz Energy', item_variant: l.bundle, price: l.unit, quantity: l.qty }));
const ecom = (event, items, extra = {}) => {
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ...extra, ecommerce: { currency: 'GBP', value: Math.round(items.reduce((a, i) => a + (i.price || 0) * i.quantity, 0) * 100) / 100, items } });
};
function toDataLayer(k, d = {}) {
  const dl = window.dataLayer;
  switch (k) {
    case 'add': ecom('add_to_cart', [item(d.f, d.b, d.q)], { placement: d.at }); break;
    case 'cart': ecom('view_cart', basketItems(), { placement: d.at }); break;
    case 'checkout': ecom('begin_checkout', basketItems().length ? basketItems() : [item((DATA.flavours[0] || {}).id)], { placement: d.at }); break;
    case 'flav': ecom('view_item', [item(d.f)]); break;
    case 'signup': dl.push({ event: 'generate_lead', lead_type: 'newsletter' }); break;
    case 'contact': dl.push({ event: 'generate_lead', lead_type: 'contact_form' }); break;
    case 'click': dl.push({ event: 'lz_click', click_label: d.at, link_url: d.h || '' }); break;
    case 'out': dl.push({ event: 'lz_outbound', click_label: d.at, link_domain: d.h }); break;
    case 'rage': dl.push({ event: 'lz_rage_click', click_label: d.at }); break;
    case 'dead': dl.push({ event: 'lz_dead_click', click_label: d.at }); break;
    case 'game': dl.push({ event: 'lz_game_start' }); break;
    case 'gameover': dl.push({ event: 'lz_game_over', score: d.s }); break;
    case 'sec': dl.push({ event: 'lz_section_view', section: d.at }); break;
  }
}
const pageType = path === '/' ? 'home' : path.startsWith('/gummies') ? 'product' : path.startsWith('/blog/') ? (path === '/blog/' || /\/(category|author|page)\//.test(path) ? 'blog_list' : 'blog_post') : path.startsWith('/creators/') ? 'creator' : 'info';
window.dataLayer.push({ event: 'lz_page', page_type: pageType, device_type: dev, os, browser: br });
if (pageType === 'product') ecom('view_item', [item(new URLSearchParams(location.search).get('flavour') || 'berry')]);

/* Record something that happened on this page. */
export function track(k, d) {
  toDataLayer(k, d || {});
  if (!on || !rec || rec.ev.length >= MAX_EVENTS) return;
  rec.ev.push([Date.now() - rec.ts, k, d || 0]);
  if (k === 'checkout' || k === 'fail') flush();
}

/* ---------- things that went wrong ---------- */
const errText = (m) => String(m || '').replace(/https?:\/\/\S+/g, '').replace(/[|\s]+/g, ' ').trim().slice(0, 100);
/* Something the visitor asked for didn't work (e.g. checkout didn't start). */
export const fail = (at, err) => track('fail', { at, m: errText((err && err.message) || err) });
let errs = 0;
const jsError = (m, file, line) => {
  m = errText(m);
  /* "Script error." is another site's script: no detail to act on */
  if (!m || /^script error\.?$/i.test(m) || errs >= 5) return;
  errs++;
  const f = String(file || '').split(/[?#]/)[0].split('/').pop();
  track('err', { m, h: f ? f + ':' + (line || 0) : '' });
};
addEventListener('error', (e) => { if (e.message) jsError(e.message, e.filename, e.lineno); });
addEventListener('unhandledrejection', (e) => { const r = e.reason; jsError((r && r.message) || r); });

/* ---------- send ---------- */
function flush() {
  if (!on || !rec) return;
  rec.b = { n: count(), v: Math.round(total() * 100) };
  const body = JSON.stringify(rec);
  try {
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/t', new Blob([body], { type: 'text/plain' })))) {
      fetch('/api/t', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
    }
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
window.addEventListener('pagehide', flush);

/* ---------- engaged time: tab visible and the visitor active in the last 30s ---------- */
if (on) {
  let lastActive = Date.now();
  /* hi: the visitor moved, tapped, scrolled or typed (bots usually don't) */
  const poke = () => { lastActive = Date.now(); if (rec) rec.hi = 1; };
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach((e) => addEventListener(e, poke, { passive: true }));
  setInterval(() => { if (on && document.visibilityState === 'visible' && Date.now() - lastActive < 30000) rec.eng += 1000; }, 1000);
}

/* ---------- scroll depth (max %) and sections reached ---------- */
const label = (el) => {
  const id = (el.dataset && el.dataset.trackSection) || el.id || (el.getAttribute('aria-labelledby') || '').replace(/-(title|heading)$/, '') || (el.getAttribute('aria-label') || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30) || String(el.className || '').split(' ')[0];
  return (id || '').slice(0, 40);
};
addEventListener('scroll', () => {
  if (!rec) return;
  const h = document.documentElement.scrollHeight - innerHeight;
  const p = h > 0 ? Math.round((scrollY / h) * 100) : 100;
  if (p > rec.scroll) rec.scroll = Math.min(100, p);
}, { passive: true });
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((list) => {
    list.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.intersectionRatio >= 0.25 || e.intersectionRect.height >= innerHeight * 0.5) {
        const l = label(e.target);
        if (l) {
          toDataLayer('sec', { at: l });
          if (rec && !rec.sec.includes(l)) rec.sec.push(l);
        }
        io.unobserve(e.target);
      }
    });
  }, { threshold: [0, 0.25, 0.5, 1] });
  document.querySelectorAll('main section, main [data-track-section]').forEach((el) => io.observe(el));
}

/* ---------- clicks and taps ---------- */
const INTERACTIVE = 'a[href], button, [data-add], shop-pay-button, summary, [role="button"], [role="tab"], input, select, textarea, label, canvas, [tabindex]:not([tabindex="-1"])';
const where = (el) => {
  const s = el.closest('section, [data-track-section], header, footer, aside, .drawer, .lzc');
  if (!s) return 'page';
  if (s.matches('header')) return 'header';
  if (s.matches('footer')) return 'footer';
  if (s.matches('.drawer')) return 'basket';
  if (s.matches('.lzc')) return 'cookie-banner';
  return label(s) || 'page';
};
const slug = (t) => String(t || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const nameOf = (el) => el.dataset.track || where(el) + ':' + slug(el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('name') || el.textContent || el.getAttribute('title') || el.tagName);

/* things that look clickable but aren't: images, pouches, cards */
const LOOKS = 'img, picture, svg, [class*="card"], [class*="pouch"], [class*="creator"], .loved__ring';
const deadName = (t) => {
  const el = t.closest(LOOKS);
  if (!el) return '';
  const img = el.matches('img') ? el : el.querySelector('img');
  const what = (img && (img.getAttribute('alt') || (img.getAttribute('src') || '').split('/').pop().split('.')[0])) || String(el.className || el.tagName).split(' ')[0];
  return where(el) + ':' + slug(what || 'element');
};

let burst = [];
document.addEventListener('click', (e) => {
  const t = e.target;
  if (!t || !t.closest) return;
  /* rage click: 3+ clicks within 0.8s in the same small area */
  const tnow = Date.now();
  burst = burst.filter((c) => tnow - c.t < 800 && Math.abs(c.x - e.clientX) < 40 && Math.abs(c.y - e.clientY) < 40);
  burst.push({ t: tnow, x: e.clientX, y: e.clientY });
  const el = t.closest(INTERACTIVE);
  if (t.closest('canvas, .game__frame')) return; /* tapping fast is how the game is played */
  if (burst.length === 3) track('rage', { at: el ? nameOf(el) : deadName(t) || where(t) + ':' + slug(t.tagName) });

  if (!el) {
    if (t.closest('main, header, footer')) { const n = deadName(t); if (n) track('dead', { at: n }); }
    return;
  }
  if (el.matches('canvas, input[type="text"], input[type="email"], input[type="password"], textarea')) return; /* typing and the game aren't clicks */
  const at = nameOf(el);
  if (el.matches('shop-pay-button')) { track('shoppay', { at: 'product-shoppay' }); track('checkout', { at: 'product-shoppay' }); return; }
  if (el.hasAttribute('data-add')) { track('add', { at, f: el.dataset.add, q: Number(el.dataset.qty || 1), b: el.dataset.bundle || 'single' }); return; }
  if (el.matches('[data-cart-checkout]')) { track('checkout', { at: 'basket-checkout', n: count() }); return; }
  if (el.matches('[data-p-buynow]')) { track('checkout', { at: 'product-buynow' }); return; }
  if (el.matches('.hud__cart')) { track('cart', { at: 'header' }); return; }
  if (el.matches('[data-flavour-pick]')) { track('flav', { f: el.dataset.flavourPick }); return; }
  if (el.matches('[data-p-qty]')) { track('qty', { d: Number(el.dataset.pQty) }); return; }
  if (el.matches('a[href]')) {
    let u;
    try { u = new URL(el.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) { track('out', { at, h: u.hostname }); return; }
    track('click', { at, h: u.pathname.slice(0, 80) });
    return;
  }
  track('click', { at });
}, true);

/* Switched off in cookie settings: stop and forget the IDs. */
addEventListener('lz:analytics-off', () => { on = false; rec = null; del(VID); del(SESS); });

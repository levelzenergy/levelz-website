/* Shared behaviour for the arcade pages: header, display mode, cart drawer,
   panda narrator, add-to-cart buttons and the newsletter form. */
import { DATA, onCart, add, setQty, lines, count, total } from './store.js';
import { configured, checkoutUrl } from './shopify.js';
import { track, fail } from './track.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '£' + n.toFixed(2);
const HUD_OFFSET = 76;
const drawer = $('#cart');

try { localStorage.removeItem('lz-cb'); } catch (e) {} /* colour-blind mode was removed */

/* The hero fills the screen below the header; tell CSS how tall the header is. */
const hud = $('.hud');
if (hud) {
  const setHud = () => document.documentElement.style.setProperty('--hud-h', hud.offsetHeight + 'px');
  setHud();
  if ('ResizeObserver' in window) new ResizeObserver(setHud).observe(hud);
}

/* ---------------- Mobile menu (hamburger) ---------------- */
const burger = $('[data-menu-toggle]');
if (hud && burger) {
  const setMenu = (open, returnFocus) => {
    hud.dataset.menu = open ? '1' : '0';
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    if (open) { const first = $('#hud-menu a, #hud-menu button'); if (first) first.focus(); }
    else if (returnFocus) burger.focus();
  };
  burger.addEventListener('click', () => setMenu(hud.dataset.menu !== '1'));
  $('#hud-menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hud.dataset.menu === '1') setMenu(false, true); });
  document.addEventListener('click', (e) => { if (hud.dataset.menu === '1' && !hud.contains(e.target)) setMenu(false); });
  matchMedia('(min-width: 761px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
}

/* ---------------- Display mode (Arcade / Calm) ---------------- */
const MODE_KEY = 'lz-mode';
function setMode(mode) {
  document.body.classList.toggle('calm', mode === 'calm');
  $$('[data-mode]').forEach((b) => {
    const on = b.dataset.mode === mode;
    b.dataset.on = on ? '1' : '0';
    b.setAttribute('aria-pressed', String(on));
  });
  try { localStorage.setItem(MODE_KEY, mode); } catch (e) {}
}
let savedMode = 'arcade';
try { savedMode = localStorage.getItem(MODE_KEY) || 'arcade'; } catch (e) {}
setMode(savedMode);
$$('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

/* ---------------- Smooth scroll to sections (same page) ---------------- */
function scrollToId(id, focus) {
  const el = document.getElementById(id);
  if (!el) return false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HUD_OFFSET, behavior: reduce ? 'auto' : 'smooth' });
  if (focus) {
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
  return true;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href, location.href);
  if (url.pathname !== location.pathname || !url.hash) return;
  const id = decodeURIComponent(url.hash.slice(1));
  if (id === 'main') return;
  if (scrollToId(id, true)) {
    e.preventDefault();
    history.replaceState(null, '', '#' + id);
  }
});
if (location.hash) requestAnimationFrame(() => scrollToId(location.hash.slice(1)));

/* ---------------- Narrator ---------------- */
const narr = $('[data-narr]');
const narrText = $('[data-narr-text]');
/* Home talks from the start; the product page only pipes up after an add. */
const isHome = !!document.getElementById('shop');
let said = isHome ? 'shop' : null;
let narrOff = !isHome;
let scrolledPast = false;
function renderNarr() {
  if (!narr) return;
  const msg = said && DATA.narration[said];
  const drawerOpen = drawer && drawer.dataset.open === '1';
  const show = !!msg && !narrOff && scrolledPast && !drawerOpen;
  if (show && narrText.textContent !== msg) narrText.textContent = msg;
  narr.hidden = !show;
}
export function narrate(key) {
  if (said === key && !narrOff) return;
  said = key;
  narrOff = false;
  renderNarr();
}
if (narr) {
  $('[data-narr-close]').addEventListener('click', () => { narrOff = true; renderNarr(); });
  const onScroll = () => {
    const past = window.scrollY > 240;
    if (past !== scrolledPast) { scrolledPast = past; renderNarr(); }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  /* Never let the bubble sit on top of whatever has keyboard focus. */
  document.addEventListener('focusin', (e) => {
    if (narr.hidden || narr.contains(e.target)) return;
    const a = narr.getBoundingClientRect();
    const b = e.target.getBoundingClientRect();
    if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) { narrOff = true; renderNarr(); }
  });
}

/* ---------------- Section tracking (home page) ---------------- */
const navLinks = $$('.hud__link[data-section]');
const sections = navLinks.map((a) => document.getElementById(a.dataset.section)).filter(Boolean);
if (sections.length) {
  const visible = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => visible.set(en.target.id, en.isIntersecting));
    const cur = sections.find((s) => visible.get(s.id)) || null;
    navLinks.forEach((a) => {
      const on = !!cur && a.dataset.section === cur.id;
      a.dataset.on = on ? '1' : '0';
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    const key = cur ? cur.id : 'shop';
    if (said !== 'cartAdd' && DATA.narration[key] && said !== key) { said = key; renderNarr(); }
  }, { rootMargin: `-${HUD_OFFSET + 64}px 0px -55% 0px` });
  sections.forEach((s) => io.observe(s));
}

/* ---------------- Cart drawer ---------------- */
const scrim = $('[data-cart-scrim]');
const linesEl = $('[data-cart-lines]');
const live = $('[data-cart-live]');
const msg = $('[data-cart-msg]');
const checkoutBtn = $('[data-cart-checkout]');
let lastFocus = null;

function lineHTML(l) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<div class="line">
    <div class="line__thumb" data-flavour="${esc(l.flavour)}"><img src="${esc(l.art)}" alt="" width="50" height="57"></div>
    <div class="line__info">
      <b>${esc(l.name)}</b>
      <span class="px">${esc(l.tail.toUpperCase())} · ${money(l.unit)}</span>
      <div class="qty" role="group" aria-label="Quantity of ${esc(l.name)}">
        <button type="button" class="caps" data-qty="${esc(l.key)}" data-d="-1" aria-label="Remove one ${esc(l.name)}">−</button>
        <output class="px" aria-live="polite">${l.qty}</output>
        <button type="button" class="caps" data-qty="${esc(l.key)}" data-d="1" aria-label="Add one more ${esc(l.name)}">+</button>
      </div>
    </div>
  </div>`;
}

function renderCart() {
  if (!drawer) return;
  const ls = lines();
  linesEl.innerHTML = ls.length
    ? ls.map(lineHTML).join('')
    : '<div class="drawer__empty"><img src="/assets/characters/panda-run.gif" alt="" width="92" height="92"><span class="px lbl">BASKET EMPTY</span></div>';
  $('[data-cart-total]').textContent = money(total());
  checkoutBtn.disabled = ls.length === 0;
  $$('[data-cart-count]').forEach((el) => (el.textContent = count()));
}

function focusables() {
  return $$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', drawer).filter((el) => el.offsetParent !== null);
}

export function openCart() {
  if (!drawer || drawer.dataset.open === '1') return;
  lastFocus = document.activeElement;
  if (hud && hud.dataset.menu === '1') { hud.dataset.menu = '0'; if (burger) burger.setAttribute('aria-expanded', 'false'); }
  drawer.dataset.open = '1';
  scrim.dataset.open = '1';
  renderNarr();
  $('[data-cart-close]').focus();
}

export function closeCart() {
  if (!drawer || drawer.dataset.open !== '1') return;
  drawer.dataset.open = '0';
  scrim.dataset.open = '0';
  msg.textContent = '';
  renderNarr();
  const back = lastFocus && lastFocus !== document.body && document.contains(lastFocus) && !drawer.contains(lastFocus) ? lastFocus : $('.hud__cart');
  back.focus();
}

if (drawer) {
  onCart(renderCart);
  $$('.hud__cart').forEach((b) => b.addEventListener('click', openCart));
  $('[data-cart-close]').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  linesEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-qty]');
    if (!b) return;
    const l = lines().find((x) => x.key === b.dataset.qty);
    if (!l) return;
    const next = l.qty + Number(b.dataset.d);
    setQty(l.key, next);
    live.textContent = next > 0 ? `${l.name}: ${next} in basket` : `${l.name} removed from basket`;
    if (next <= 0) $('[data-cart-close]').focus();
    else {
      const again = $(`[data-qty="${CSS.escape(l.key)}"][data-d="${b.dataset.d}"]`, linesEl);
      if (again) again.focus();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (drawer.dataset.open !== '1') {
      if (e.key === 'Escape' && narr && !narr.hidden) { narrOff = true; renderNarr(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closeCart(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  checkoutBtn.addEventListener('click', async () => {
    if (!configured()) {
      msg.textContent = 'Checkout opens soon. Your basket is saved on this device until then.';
      return;
    }
    checkoutBtn.disabled = true;
    msg.textContent = 'Taking you to secure checkout…';
    try {
      location.href = await checkoutUrl(lines());
    } catch (err) {
      fail('basket-checkout', err);
      msg.textContent = 'Sorry, checkout could not start: ' + err.message + ' Please try again.';
      checkoutBtn.disabled = false;
    }
  });
}

/* ---------------- Add to cart ---------------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  const n = Number(b.dataset.qty || 1);
  add(b.dataset.add, b.dataset.bundle || 'single', n);
  const fl = DATA.flavours.find((f) => f.id === b.dataset.add);
  if (live && fl) live.textContent = `${fl.name} added to basket`;
  said = 'cartAdd';
  narrOff = false;
  openCart();
});

/* ---------------- Contact form (Netlify Forms) ---------------- */
$$('[data-ajax-form]').forEach((wrap) => {
  const form = $('form', wrap);
  const done = $('[data-form-done]', wrap);
  const check = (field) => {
    const v = field.value.trim();
    const ok = field.type === 'email' ? /^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(v) : v.length > 0;
    const p = $(`[data-err="${field.name}"]`, form);
    if (p) p.textContent = ok ? '' : field.dataset.msg || 'This field is required.';
    field.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = $$('[required]', form);
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { bad[0].focus(); return; }
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!res.ok) throw new Error(String(res.status));
      track('contact');
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch (ex) {
      const last = $('[data-err="message"]', form);
      if (last) last.textContent = 'Sorry, that did not send. Please try again, or email us directly.';
      btn.disabled = false;
    }
  });
});

/* ---------------- Newsletter sign-up (Netlify Forms) ---------------- */
$$('[data-signup]').forEach((wrap) => {
  const form = $('form', wrap);
  const done = $('[data-signup-done]', wrap);
  const err = (name, text) => {
    const p = $(`[data-err="${name}"]`, form);
    const input = form.elements[name];
    p.textContent = text;
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.elements.email.value.trim();
    const okEmail = /^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email);
    err('email', okEmail ? '' : 'Enter an email address in the format name@example.com.');
    err('consent', form.elements.consent.checked ? '' : 'Tick the box to say we can email you.');
    if (!okEmail) { form.elements.email.focus(); return; }
    if (!form.elements.consent.checked) { form.elements.consent.focus(); return; }
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    try {
      const body = new URLSearchParams(new FormData(form)).toString();
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!res.ok) throw new Error(String(res.status));
      track('signup');
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch (ex) {
      err('email', 'Sorry, that did not go through. Please try again in a moment.');
      btn.disabled = false;
    }
  });
});

/* ---------------- Creator squad carousel ---------------- */
$$('[data-carousel]').forEach((car) => {
  const track = $('[data-carousel-track]', car);
  const prev = $('[data-carousel-prev]', car);
  const next = $('[data-carousel-next]', car);
  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  };
  const page = (dir) => track.scrollBy({ left: dir * Math.max(160, track.clientWidth * 0.8), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

/* Product page: gallery + lightbox, flavour switch, pack picker, buy now, sticky add bar, actives. */
import { DATA, flavour, add } from './store.js';
import { configured, checkoutUrl, shopPayStore, variantId } from './shopify.js';
import { fail, track } from './track.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '£' + n.toFixed(2);

let current = 'berry';
/* Pack: "one" = a pouch of the flavour shown; "both" = one of each flavour. */
let pack = 'one';
const OTHER = { berry: 'tropical', tropical: 'berry' };

/* A per-flavour page (/gummies/<slug>) fixes the flavour. On /gummies,
   ?flavour=tropical (used by blog links) picks the flavour on load. */
const fromUrl = $('[data-product]').dataset.flavourFixed || new URLSearchParams(location.search).get('flavour');

const unitPrice = () => DATA.bundles.find((b) => b.id === 'single').unit;
/* The pouches the current choice buys, as cart lines. */
const picked = () => (pack === 'both' ? [current, OTHER[current]] : [current]).map((f) => ({ flavour: f, qty: 1, sub: false }));

function renderPrice() {
  const unit = unitPrice();
  const n = picked().length;
  $('[data-p-total]').textContent = money(unit * n);
  $('[data-p-unit]').textContent = n > 1 ? `${money(unit)} / POUCH · ONE OF EACH` : `${money(unit)} / POUCH`;
  const addBtn = $('[data-p-add]');
  /* One pouch: the shared [data-add] handler in main.js adds it. Both: handled below. */
  if (pack === 'both') addBtn.removeAttribute('data-add');
  else addBtn.dataset.add = current;
  addBtn.dataset.bundle = 'single';
  addBtn.dataset.qty = '1';
  addBtn.textContent = pack === 'both' ? 'Add both to basket' : 'Add to basket';
  const stickyName = $('[data-p-sticky-name]');
  if (stickyName) {
    stickyName.textContent = pack === 'both' ? 'Both flavours' : flavour(current).name;
    $('[data-p-sticky-price]').textContent = money(unit * n);
    $('[data-p-sticky-add]').textContent = addBtn.textContent;
  }
  updateShopPay();
}

/* ---------- Buy with Shop Pay ----------
   Shopify's <shop-pay-button> web component: one tap to Shop Pay checkout for
   the flavour and quantity picked here. Only shown once Shopify is set up. */
const shopPayBox = $('[data-p-shoppay]');
let shopPayBtn = null;
function updateShopPay() {
  if (!shopPayBtn) return;
  const ids = picked().map((l) => variantId(l.flavour));
  const ok = ids.every(Boolean);
  shopPayBtn.setAttribute('variants', ok ? ids.map((id) => `${id}:1`).join(',') : '');
  shopPayBox.hidden = !ok;
}
if (shopPayBox && configured()) {
  const s = document.createElement('script');
  s.src = 'https://cdn.shopify.com/shopifycloud/shop-js/v1.0/client.js';
  s.type = 'module';
  document.head.appendChild(s);
  shopPayBtn = document.createElement('shop-pay-button');
  shopPayBtn.setAttribute('store-url', shopPayStore());
  shopPayBox.appendChild(shopPayBtn);
}

/* ---------- gallery ---------- */
function showShot(gallery, i) {
  $$('[data-shot]', gallery).forEach((img) => (img.hidden = Number(img.dataset.shot) !== i));
  $$('[data-thumb]', gallery).forEach((t) => t.setAttribute('aria-pressed', String(Number(t.dataset.thumb) === i)));
}
$$('[data-gallery]').forEach((g) => {
  g.addEventListener('click', (e) => {
    const t = e.target.closest('[data-thumb]');
    if (t) { showShot(g, Number(t.dataset.thumb)); return; }
    /* A tap anywhere on the main photo (or the zoom button) opens it larger. */
    if (e.target.closest('[data-zoom], .gallery__main')) openLightbox(g);
  });
});

/* ---------- lightbox: the current flavour's photos, swipe or arrow between them ---------- */
const lb = $('[data-lightbox]');
let lbShots = [];
let lbAt = 0;
function lbRender() {
  const fig = $('[data-lb-fig]', lb);
  fig.innerHTML = '';
  const src = lbShots[lbAt];
  if (!src) return;
  /* Clone the page's own <picture>/<img> so the browser picks the right size. */
  const node = (src.closest('picture') || src).cloneNode(true);
  node.querySelectorAll('img, source').forEach((n) => { n.removeAttribute('hidden'); n.removeAttribute('fetchpriority'); n.setAttribute('sizes', '100vw'); n.loading = 'eager'; n.className = 'lightbox__img'; });
  if (node.tagName === 'IMG') { node.hidden = false; node.setAttribute('sizes', '100vw'); node.className = 'lightbox__img'; }
  fig.appendChild(node);
  $('[data-lb-count]', lb).textContent = `${lbAt + 1} / ${lbShots.length}`;
  const one = lbShots.length < 2;
  $('[data-lb-prev]', lb).hidden = one;
  $('[data-lb-next]', lb).hidden = one;
}
function openLightbox(gallery) {
  if (!lb || typeof lb.showModal !== 'function') return;
  lbShots = $$('[data-shot]', gallery);
  lbAt = Math.max(0, lbShots.findIndex((img) => !img.hidden));
  lbRender();
  lb.showModal();
  track('zoom', { f: current, i: lbAt });
}
function lbStep(d) { if (!lbShots.length) return; lbAt = (lbAt + d + lbShots.length) % lbShots.length; lbRender(); }
if (lb) {
  $('[data-lb-close]', lb).addEventListener('click', () => lb.close());
  $('[data-lb-prev]', lb).addEventListener('click', () => lbStep(-1));
  $('[data-lb-next]', lb).addEventListener('click', () => lbStep(1));
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); lbStep(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); lbStep(1); }
  });
  /* Tap on the dark backdrop (outside the photo and buttons) closes. */
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target.matches('[data-lb-fig]')) lb.close(); });
  let sx = 0, sy = 0;
  lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) lbStep(dx < 0 ? 1 : -1);
  }, { passive: true });
  lb.addEventListener('close', () => { $('[data-lb-fig]', lb).innerHTML = ''; });
}

/* ---------- flavour ---------- */
const STAT_BAR = (n) => [1, 2, 3, 4, 5].map((i) => `<i data-on="${i <= n ? 1 : 0}"></i>`).join('');
function setFlavour(id) {
  const fl = flavour(id);
  if (!fl) return;
  current = id;
  $$('[data-flavour-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.flavourPick === id)));
  $$('[data-gallery]').forEach((g) => {
    g.hidden = g.dataset.gallery !== id;
    if (!g.hidden) showShot(g, 0);
  });
  $('[data-p-name]').textContent = fl.name;
  const pn = $('[data-p-pack-name]');
  if (pn) pn.textContent = fl.name;
  $('[data-p-blurb]').textContent = fl.blurb;
  $('[data-p-ingredients-title]').textContent = fl.name;
  $('[data-p-ingredients]').textContent = fl.ingredients;
  const stats = (DATA.flavourStats || {})[id];
  if (stats) {
    $('[data-p-stats]').innerHTML = stats
      .map(([label, n]) => `<div class="statblock__row"><span class="caps">${label}</span><span class="statblock__bar" role="img" aria-label="${n} out of 5">${STAT_BAR(n)}</span></div>`)
      .join('');
  }
  renderPrice();
}
$$('[data-flavour-pick]').forEach((b) => b.addEventListener('click', () => setFlavour(b.dataset.flavourPick)));

/* ---------- pack picker, add both, buy now, sticky bar ---------- */
$$('[data-p-pack]').forEach((r) =>
  r.addEventListener('change', () => {
    if (!r.checked) return;
    pack = r.value;
    track('pack', { p: pack });
    renderPrice();
  })
);

/* "Add both to basket": one pouch of each flavour (the single-pouch add is the
   shared [data-add] handler in main.js, which also opens the basket). */
$('[data-p-add]').addEventListener('click', () => {
  if (pack !== 'both') return;
  picked().forEach((l) => add(l.flavour, 'single', 1));
  document.querySelector('.hud__cart').click();
});

const stickyAdd = $('[data-p-sticky-add]');
if (stickyAdd) stickyAdd.addEventListener('click', () => $('[data-p-add]').click());

/* Phones: show the sticky bar once the buy box has scrolled up out of view. */
const sticky = $('[data-p-sticky]');
const buybox = $('.buybox');
if (sticky && buybox && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([en]) => {
    const show = !en.isIntersecting && en.boundingClientRect.top < 0;
    sticky.hidden = !show;
    document.documentElement.classList.toggle('has-sticky', show);
  }, { threshold: 0 });
  io.observe(buybox);
}

$('[data-p-buynow]').addEventListener('click', async () => {
  const msg = $('[data-p-msg]');
  if (!configured()) {
    picked().forEach((l) => add(l.flavour, 'single', 1));
    document.querySelector('.hud__cart').click();
    return;
  }
  msg.textContent = 'Taking you to secure checkout…';
  try {
    location.href = await checkoutUrl(picked());
  } catch (err) {
    fail('product-buynow', err);
    msg.textContent = 'Sorry, checkout could not start: ' + err.message;
  }
});

/* ---------- actives ---------- */
const activeButtons = $$('[data-active]');
function selectActive(i) {
  const a = DATA.actives[i];
  if (!a) return;
  activeButtons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.active) === i)));
  $('[data-active-icon]').src = a[2];
  $('[data-active-label]').textContent = `${a[0].toUpperCase()} · ${a[1]} PER SERVING`;
  $('[data-active-text]').textContent = a[3];
  const g = (DATA.guides || {})[a[0]];
  const guide = $('[data-active-guide]');
  guide.hidden = !g;
  if (g) { const l = $('a', guide); l.href = g.url; l.textContent = g.label; }
}
activeButtons.forEach((b) => {
  const i = Number(b.dataset.active);
  ['click', 'mouseenter', 'focus'].forEach((ev) => b.addEventListener(ev, () => selectActive(i)));
});

setFlavour(fromUrl && flavour(fromUrl) ? fromUrl : current);

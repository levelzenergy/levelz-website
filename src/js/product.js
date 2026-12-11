/* Product page: gallery, flavour switch, quantity, buy now, actives. */
import { DATA, flavour, add } from './store.js';
import { configured, checkoutUrl, shopPayStore, variantId } from './shopify.js';
import { fail } from './track.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '£' + n.toFixed(2);

let current = 'berry';
let qty = 1;

/* A per-flavour page (/gummies/<slug>) fixes the flavour. On /gummies,
   ?flavour=tropical (used by blog links) picks the flavour on load. */
const fromUrl = $('[data-product]').dataset.flavourFixed || new URLSearchParams(location.search).get('flavour');

const bundleFor = (n) => DATA.bundles.find((b) => b.id === (n >= 3 ? 'triple' : n === 2 ? 'double' : 'single'));

function renderPrice() {
  const b = bundleFor(qty);
  $('[data-p-qty-out]').textContent = qty;
  $('[data-p-total]').textContent = money(b.unit * qty);
  $('[data-p-unit]').textContent = `${money(b.unit)} / POUCH`;
  const addBtn = $('[data-p-add]');
  addBtn.dataset.add = current;
  addBtn.dataset.bundle = b.id;
  addBtn.dataset.qty = String(qty);
  updateShopPay();
}

/* ---------- Buy with Shop Pay ----------
   Shopify's <shop-pay-button> web component: one tap to Shop Pay checkout for
   the flavour and quantity picked here. Only shown once Shopify is set up. */
const shopPayBox = $('[data-p-shoppay]');
let shopPayBtn = null;
function updateShopPay() {
  if (!shopPayBtn) return;
  const id = variantId(current);
  shopPayBtn.setAttribute('variants', id ? `${id}:${qty}` : '');
  shopPayBox.hidden = !id;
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
    if (t) showShot(g, Number(t.dataset.thumb));
  });
});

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

/* ---------- quantity + buy now ---------- */
$$('[data-p-qty]').forEach((b) =>
  b.addEventListener('click', () => {
    qty = Math.max(1, Math.min(12, qty + Number(b.dataset.pQty)));
    renderPrice();
  })
);

$('[data-p-buynow]').addEventListener('click', async () => {
  const msg = $('[data-p-msg]');
  if (!configured()) {
    add(current, bundleFor(qty).id, qty);
    document.querySelector('.hud__cart').click();
    return;
  }
  msg.textContent = 'Taking you to secure checkout…';
  try {
    location.href = await checkoutUrl([{ flavour: current, qty, sub: false }]);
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

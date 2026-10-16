/* Shop data + cart state, shared by every page.
   The cart is kept in localStorage so it survives moving between pages. */

const raw = document.getElementById('lz-data');
export const DATA = raw ? JSON.parse(raw.textContent) : { flavours: [], bundles: [], narration: {}, powerups: [], crew: [] };

const KEY = 'lz-cart-v1';
const listeners = new Set();

function read() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || '{}');
    return c && typeof c === 'object' ? c : {};
  } catch (e) {
    return {};
  }
}

let cart = read();

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
  listeners.forEach((fn) => fn(cart));
}

export const flavour = (id) => DATA.flavours.find((f) => f.id === id);
export const bundle = (id) => DATA.bundles.find((b) => b.id === id) || DATA.bundles[0];

export function onCart(fn) {
  listeners.add(fn);
  fn(cart);
  return () => listeners.delete(fn);
}

export function getCart() {
  return cart;
}

/* Add n pouches of a flavour under a bundle (single | double | triple | sub). */
export function add(flavourId, bundleId = 'single', n = 1) {
  if (!flavour(flavourId)) return;
  const key = flavourId + ':' + bundleId;
  const qty = (cart[key] ? cart[key].qty : 0) + n;
  cart = { ...cart, [key]: { flavour: flavourId, bundle: bundleId, qty } };
  save();
}

export function setQty(key, qty) {
  const next = { ...cart };
  if (qty <= 0) delete next[key];
  else next[key] = { ...next[key], qty: Math.min(99, qty) };
  cart = next;
  save();
}

export function clear() {
  cart = {};
  save();
}

/* Cart lines with names and prices, ready to render. */
export function lines() {
  return Object.entries(cart)
    .filter(([, l]) => l.qty > 0 && flavour(l.flavour))
    .map(([key, l]) => {
      const fl = flavour(l.flavour);
      const b = bundle(l.bundle);
      return {
        key,
        flavour: l.flavour,
        bundle: b.id,
        art: fl.art,
        name: fl.name,
        tail: b.sub ? 'Monthly' : b.packs > 1 ? b.packs + ' pack' : 'Single',
        qty: l.qty,
        unit: b.unit,
        sub: !!b.sub,
      };
    });
}

export const count = () => lines().reduce((a, l) => a + l.qty, 0);
export const total = () => lines().reduce((a, l) => a + l.unit * l.qty, 0);

/* Home page widgets: power-ups picker and crew picker. */
import { DATA, flavour } from './store.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const meter = (n) => [1, 2, 3, 4, 5].map((i) => `<i data-on="${i <= n ? 1 : 0}"></i>`).join('');

/* ---------------- Power-ups ---------------- */
const puButtons = $$('[data-pu]');
function selectPowerup(i) {
  const p = DATA.powerups[i];
  if (!p) return;
  puButtons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.pu) === i)));
  $('[data-pu-label]').textContent = `${p[0].toUpperCase()} · ${p[1].toUpperCase()}`;
  $('[data-pu-text]').textContent = p[2];
  const m = $('[data-pu-meter]');
  m.innerHTML = meter(p[3]);
  m.setAttribute('aria-label', `Potency ${p[3]} out of 5`);
  const g = (DATA.guides || {})[p[0]];
  const guide = $('[data-pu-guide]');
  guide.hidden = !g;
  if (g) { const a = $('a', guide); a.href = g.url; a.textContent = g.label; }
}
/* Hover, focus or click an ingredient to read about it. */
puButtons.forEach((b) => ['click', 'mouseenter', 'focus'].forEach((ev) => b.addEventListener(ev, () => selectPowerup(Number(b.dataset.pu)))));

/* ---------------- Crew ---------------- */
const crewButtons = $$('[data-crew]');
let crewSel = 0;
function selectCrew(i) {
  const c = DATA.crew[i];
  if (!c || i === crewSel && $('[data-crew-label]').dataset.done) return;
  crewSel = i;
  $('[data-crew-label]').dataset.done = '1';
  crewButtons.forEach((b) => {
    const on = Number(b.dataset.crew) === i;
    b.dataset.on = on ? '1' : '0';
    b.setAttribute('aria-pressed', String(on));
  });
  const fl = flavour(c.picks);
  $('[data-crew-label]').textContent = `${c.name.toUpperCase()} — ${c.role.toUpperCase()}`;
  $('[data-crew-bio]').textContent = c.bio;
  $('[data-crew-setup]').innerHTML = c.setup
    .map((s) => `<li><img src="/assets/product/gummy-yellow.png" alt="" width="14" height="13">${s.replace(/</g, '&lt;')}</li>`)
    .join('');
  $('[data-crew-session]').textContent = c.session;
  $('[data-crew-pick]').dataset.flavour = fl.id;
  $('[data-crew-pickname]').textContent = `${c.name.toUpperCase()}'S PICK`;
  $('[data-crew-art]').src = fl.art;
  $('[data-crew-flavour]').textContent = fl.name;
  $('[data-crew-why]').textContent = `“${c.why}”`;
  const addBtn = $('[data-crew-add]');
  addBtn.dataset.add = fl.id;
  addBtn.textContent = `Add ${c.name}'s pick`;
}

/* Phones: the detail box is a pop-up, opened by tapping a card. */
const phone = matchMedia('(max-width: 760px)');
const detail = $('#crew-detail');
const crewScrim = $('[data-crew-scrim]');
let opener = null;
function openCrew(btn) {
  opener = btn;
  detail.dataset.open = '1';
  crewScrim.dataset.open = '1';
  detail.setAttribute('role', 'dialog');
  detail.setAttribute('aria-modal', 'true');
  detail.setAttribute('aria-label', `${DATA.crew[crewSel].name}, ${DATA.crew[crewSel].role}`);
  detail.removeAttribute('aria-live');
  document.documentElement.classList.add('crew-open');
  detail.scrollTop = 0;
  $('[data-crew-close]').focus();
}
function closeCrew() {
  if (detail.dataset.open !== '1') return;
  detail.dataset.open = '0';
  crewScrim.dataset.open = '0';
  ['role', 'aria-modal', 'aria-label'].forEach((a) => detail.removeAttribute(a));
  detail.setAttribute('aria-live', 'polite');
  document.documentElement.classList.remove('crew-open');
  if (opener) opener.focus({ preventScroll: true });
}
if (detail && crewScrim) {
  $('[data-crew-close]').addEventListener('click', closeCrew);
  crewScrim.addEventListener('click', closeCrew);
  /* adding the pick opens the basket, so the pop-up gets out of the way first */
  $('[data-crew-add]').addEventListener('click', closeCrew);
  phone.addEventListener('change', (m) => { if (!m.matches) closeCrew(); });
  document.addEventListener('keydown', (e) => {
    if (detail.dataset.open !== '1') return;
    if (e.key === 'Escape') { e.preventDefault(); closeCrew(); return; }
    if (e.key !== 'Tab') return;
    /* keep keyboard focus inside the pop-up */
    const els = $$('button, a[href]', detail);
    const i = els.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); els[els.length - 1].focus(); }
    else if (!e.shiftKey && (i === -1 || i === els.length - 1)) { e.preventDefault(); els[0].focus(); }
  });
}

crewButtons.forEach((b) => {
  const i = Number(b.dataset.crew);
  b.addEventListener('click', () => { selectCrew(i); if (phone.matches && detail && crewScrim) openCrew(b); });
  b.addEventListener('mouseenter', () => selectCrew(i));
});

/* The Kumo game (game.js, ~50KB) loads when the arcade is about to scroll
   into view (or is touched or focused), not with the page. A Start click that
   lands before it has loaded is replayed once it has. */
const arcade = document.querySelector('[data-g-canvas]');
if (arcade) {
  const section = arcade.closest('section') || arcade;
  let game = null;
  let ready = false;
  const load = () => {
    if (!game) {
      io.disconnect();
      game = import('./game.js').then(() => { ready = true; });
    }
    return game;
  };
  const io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) load(); }, { rootMargin: '800px 0px' });
  io.observe(section);
  section.addEventListener('pointerdown', load, { once: true });
  section.addEventListener('focusin', load, { once: true });
  section.addEventListener('click', (e) => {
    const start = !ready && e.target.closest('[data-g-start]');
    if (start) load().then(() => start.click());
  });
}

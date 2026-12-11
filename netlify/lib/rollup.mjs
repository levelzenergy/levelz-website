/* Turns the raw records into one summary file per UK day: daily/<day>.
   A visit (session) belongs to the day its first page view happened.
   Every figure is a count or a sum, so any range of days can be added up
   (see merge()). Runs hourly (functions/rollup-cron.mjs) and from the
   dashboard's Refresh button.
   Two summaries per day: daily/<day> (every visit) and daily-uk/<day> (visits
   from the UK only). Both leave out automated-looking visits (see botLike). */
import { store, getMany } from "./store.mjs";
import { ukDay, addDays, ukHour, LAUNCH } from "./days.mjs";
import { classify } from "./sources.mjs";

/* Shopify checkout steps (custom pixel), in order. */
const STEPS = ["checkout_started", "checkout_contact_info_submitted", "checkout_address_info_submitted", "checkout_shipping_info_submitted", "payment_info_submitted", "checkout_completed"];
const M = () => ({ s: 0, a: 0, c: 0, p: 0, r: 0, e: 0, b: 0 });
const bump = (map, key, by = 1) => { map[key] = (map[key] || 0) + by; };
const seg = (map, key) => (map[key] || (map[key] = M()));
/* How a visit went to checkout: Add to basket (then the basket's Check out),
   Buy it now or Shop Pay on the product page. */
const ROUTE = { "product-buynow": "buynow", "product-shoppay": "shoppay" };

/* No tap, click, key, scroll or mouse movement, and gone within 3 seconds:
   almost always a bot or a link preview, so left out. Older records have no
   hi (interaction) flag: any event or any scrolling counts instead. */
export function botLike(list) {
  const human = list.some((p) => p.hi === 1 || (p.hi === undefined && (p.ev.length > 0 || p.scroll > 0)));
  return !human && list.reduce((a, p) => a + (p.eng || 0), 0) < 3000;
}

async function load(prefix) {
  const { blobs } = await store().list({ prefix });
  return getMany(blobs.map((b) => b.key));
}

export async function computeDay(day) {
  const today = ukDay();
  const days = day < today ? [day, addDays(day, 1)] : [day];
  const [pvs, cos, ords] = await Promise.all([
    Promise.all(days.map((d) => load(`pv/${d}/`))).then((a) => a.flat()),
    Promise.all(days.map((d) => load(`co/${d}/`))).then((a) => a.flat()),
    Promise.all(days.map((d) => load(`ord/${d}/`))).then((a) => a.flat()),
  ]);
  const out = summarise(day, pvs, cos, ords);
  await store().setJSON(`daily/${day}`, out);
  await store().setJSON(`daily-uk/${day}`, summarise(day, pvs, cos, ords, { uk: true }));
  return out;
}

/* The summary itself, from records in memory (also used for demo data). */
export function summarise(day, pvs, cos, ords, opts = {}) {
  const filtered = { bots: 0, abroad: 0 };

  /* page views -> visits */
  const bySid = new Map();
  for (const pv of pvs) {
    if (!bySid.has(pv.sid)) bySid.set(pv.sid, []);
    bySid.get(pv.sid).push(pv);
  }
  const sessions = [];
  for (const [sid, list] of bySid) {
    list.sort((a, b) => a.ts - b.ts || a.n - b.n);
    if (ukDay(list[0].ts) !== day) continue;
    if (botLike(list)) { filtered.bots++; continue; }
    if (opts.uk && list[0].geo !== "GB") { filtered.abroad++; continue; }
    sessions.push({ sid, vid: list[0].vid, pvs: list, start: list[0].ts, orders: [], steps: new Set() });
  }
  const sessBySid = new Map(sessions.map((s) => [s.sid, s]));

  /* checkout steps and orders -> visits. Free (£0) orders, such as creator
     samples on a 100% code, aren't sales: they don't count as a visit buying
     and are counted on their own (orders.free). Nothing before LAUNCH. */
  for (const c of cos) {
    const s = c.sid && sessBySid.get(c.sid); const i = STEPS.indexOf(c.e);
    if (s && i > -1 && !(i === 5 && c.v === 0)) s.steps.add(i);
  }
  const dayOrders = ords.filter((o) => ukDay(o.ts) === day && day >= LAUNCH);
  for (const o of ords) {
    if (!(o.total > 0)) continue;
    let s = o.sid && sessBySid.get(o.sid);
    if (!s && o.vid) s = sessions.filter((x) => x.vid === o.vid && x.start <= o.ts).sort((a, b) => b.start - a.start)[0];
    if (s && !s.orders.some((x) => x.id === o.id)) s.orders.push(o);
  }

  const out = {
    day, built: Date.now(), uk: opts.uk ? 1 : 0, filtered, sessions: 0, pageviews: 0, visitors: 0, newVisitors: 0, engaged: 0, bounces: 0,
    funnel: { sessions: 0, product: 0, add: 0, checkout: 0, started: 0, contact: 0, address: 0, shipping: 0, payment: 0, paid: 0 },
    device: {}, deviceVisitors: {}, os: {}, browser: {}, channel: {}, source: {}, landing: {}, landingSource: {}, next: {}, nextSource: {},
    buttons: {}, sections: {}, pages: {}, paths: {},
    basket: { left: 0, back: 0, backPaid: 0, adds: 0, units: {}, bundles: {}, checkoutValue: 0, checkoutN: 0 },
    game: { played: { s: 0, a: 0, p: 0 }, not: { s: 0, a: 0, p: 0 }, plays: 0, scoreSum: 0 },
    signups: 0, contacts: 0, geo: {},
    /* frustration: rage clicks (3+ fast clicks in one spot) and dead clicks
       (clicks on images/cards that do nothing), per page + element */
    frustration: { rage: {}, dead: {}, rageVisits: { s: 0, a: 0, p: 0 }, deadVisits: { s: 0, a: 0, p: 0 } },
    orders: { n: 0, r: 0, attributed: 0, returning: 0, codes: {}, items: {}, free: 0, freeItems: {} },
    /* per route: visits that used it, of those opened Shopify's checkout and
       paid; w = paid visits where it was the last route used (each sale once) */
    routes: { basket: { s: 0, o: 0, p: 0, r: 0, w: 0 }, buynow: { s: 0, o: 0, p: 0, r: 0, w: 0 }, shoppay: { s: 0, o: 0, p: 0, r: 0, w: 0 } },
    /* JavaScript errors and failed actions: "kind|page|browser|what" -> times */
    errors: {}, errVisits: { s: 0, a: 0, p: 0 },
  };
  const visitors = new Set();
  const devVisitors = {};

  for (const s of sessions) {
    const first = s.pvs[0], last = s.pvs[s.pvs.length - 1];
    const ev = s.pvs.flatMap((p) => p.ev.map((e) => ({ k: e[1], d: e[2], path: p.path })));
    const has = (k) => ev.some((e) => e.k === k);
    const src = classify(first);
    const srcKey = `${src.ch}:${src.src}`;
    const revenue = s.orders.reduce((a, o) => a + o.total, 0);
    const paid = s.orders.length > 0 || s.steps.has(5);
    const used = new Set();
    let lastRoute = "";
    for (const e of ev) {
      if (e.k === "add") used.add("basket");
      if (e.k === "checkout") { lastRoute = ROUTE[(e.d && e.d.at) || ""] || "basket"; used.add(lastRoute); }
    }
    /* "added": put it in the basket, or went straight to checkout with Buy it now / Shop Pay */
    const add = has("add") || used.has("buynow") || used.has("shoppay");
    const checkout = has("checkout") || s.steps.size > 0 || paid;
    const eng = s.pvs.reduce((a, p) => a + p.eng, 0);
    const bounce = s.pvs.length === 1 && first.eng < 10000 && first.ev.length === 0;
    const mx = (m) => { m.s++; if (add) m.a++; if (checkout) m.c++; if (paid) m.p++; m.r += revenue; m.e += eng; if (bounce) m.b++; };

    out.sessions++;
    out.pageviews += s.pvs.length;
    out.engaged += eng;
    if (bounce) out.bounces++;
    if (first.nv) out.newVisitors++;
    visitors.add(s.vid);
    if (first.geo) bump(out.geo, first.geo);

    /* funnel: each step counts visits that reached it or any later step */
    const reached = Math.max(-1, ...s.steps);
    const f = out.funnel;
    f.sessions++;
    if (s.pvs.some((p) => p.path.startsWith("/gummies")) || add || checkout) f.product++;
    if (add || checkout) f.add++;
    if (checkout) f.checkout++;
    ["started", "contact", "address", "shipping", "payment"].forEach((k, i) => { if (reached >= i || paid) f[k]++; });
    if (paid) f.paid++;

    mx(seg(out.device, first.dev));
    (devVisitors[first.dev] || (devVisitors[first.dev] = new Set())).add(s.vid);
    mx(seg(out.os, first.os || "other"));
    mx(seg(out.browser, first.br || "other"));
    const fr = out.frustration;
    for (const e of ev) if (e.k === "rage" || e.k === "dead") bump(fr[e.k], `${e.path}|${(e.d && e.d.at) || "?"}`);
    for (const k of ["rage", "dead"]) if (has(k)) { const x = fr[k + "Visits"]; x.s++; if (add) x.a++; if (paid) x.p++; }
    for (const e of ev) {
      if (e.k !== "err" && e.k !== "fail") continue;
      const what = e.k === "fail" ? `${(e.d && e.d.at) || "?"}: ${(e.d && e.d.m) || "failed"}` : `${(e.d && e.d.m) || "?"}${e.d && e.d.h ? " (" + e.d.h + ")" : ""}`;
      bump(out.errors, `${e.k}|${e.path}|${first.br || "other"}|${what.replace(/\|/g, "/")}`);
    }
    if (has("err") || has("fail")) { const x = out.errVisits; x.s++; if (add) x.a++; if (paid) x.p++; }
    const opened = s.steps.size > 0 || paid;
    for (const k of used) { const x = out.routes[k]; x.s++; if (opened) x.o++; if (paid) { x.p++; x.r += revenue; } }
    if (paid && lastRoute) out.routes[lastRoute].w++;
    mx(seg(out.channel, src.ch));
    mx(seg(out.source, srcKey));
    mx(seg(out.landing, first.path));
    mx(seg(out.landingSource, `${srcKey}|${first.path}`));
    const second = s.pvs[1] ? s.pvs[1].path : "(left)";
    bump(out.next[first.path] || (out.next[first.path] = {}), second);
    const ns = `${srcKey}|${first.path}`;
    bump(out.nextSource[ns] || (out.nextSource[ns] = {}), second);

    /* buttons: clicks and adds per placement, and the visits that went on to buy */
    const btn = {};
    for (const e of ev) {
      if (!["add", "click", "checkout", "out", "cart", "shoppay"].includes(e.k)) continue;
      const at = (e.d && e.d.at) || e.k;
      const b = btn[at] || (btn[at] = { clicks: 0, adds: 0, units: 0 });
      b.clicks++;
      if (e.k === "add") { b.adds++; b.units += e.d.q || 1; }
    }
    for (const [at, b] of Object.entries(btn)) {
      const o = out.buttons[at] || (out.buttons[at] = { clicks: 0, adds: 0, units: 0, s: 0, p: 0, r: 0 });
      o.clicks += b.clicks; o.adds += b.adds; o.units += b.units; o.s++;
      if (paid) { o.p++; o.r += revenue; }
    }

    /* pages and sections reached */
    s.pvs.forEach((p, i) => {
      const pg = out.pages[p.path] || (out.pages[p.path] = { v: 0, e: 0, sc: 0, x: 0 });
      pg.v++; pg.e += p.eng; pg.sc += p.scroll; if (i === s.pvs.length - 1) pg.x++;
      const sc = out.sections[p.path] || (out.sections[p.path] = { v: 0, va: 0, vp: 0, sec: {} });
      sc.v++; if (add) sc.va++; if (paid) sc.vp++;
      for (const id of p.sec) {
        const x = sc.sec[id] || (sc.sec[id] = { s: 0, a: 0, p: 0 });
        x.s++; if (add) x.a++; if (paid) x.p++;
      }
    });

    /* the last pages before checking out */
    if (checkout) {
      let upto = s.pvs.findIndex((p) => p.ev.some((e) => e[1] === "checkout"));
      if (upto === -1) upto = s.pvs.length - 1;
      const seq = [];
      for (const p of s.pvs.slice(0, upto + 1)) if (seq[seq.length - 1] !== p.path) seq.push(p.path);
      const key = seq.slice(-4).join(" › ");
      const pt = out.paths[key] || (out.paths[key] = { n: 0, p: 0 });
      pt.n++; if (paid) pt.p++;
    }

    /* basket */
    const bk = out.basket;
    if (last.b && last.b.n > 0 && !checkout) bk.left++;
    if (first.b0 > 0) { bk.back++; if (paid) bk.backPaid++; }
    for (const e of ev) {
      if (e.k !== "add") continue;
      bk.adds++;
      if (e.d.f) bump(bk.units, e.d.f, e.d.q || 1);
      bump(bk.bundles, e.d.q >= 3 ? "3+" : String(e.d.q || 1));
    }
    if (checkout && last.b && last.b.v) { bk.checkoutValue += last.b.v; bk.checkoutN++; }

    /* game, forms */
    const g = has("game") ? out.game.played : out.game.not;
    g.s++; if (add) g.a++; if (paid) g.p++;
    for (const e of ev) if (e.k === "gameover") { out.game.plays++; out.game.scoreSum += e.d.s || 0; }
    out.signups += ev.filter((e) => e.k === "signup").length;
    out.contacts += ev.filter((e) => e.k === "contact").length;
  }
  out.visitors = visitors.size;
  for (const [d, set] of Object.entries(devVisitors)) out.deviceVisitors[d] = set.size;

  /* orders placed this day (attributed or not) */
  for (const o of dayOrders) {
    const ord = out.orders;
    if (!(o.total > 0)) {
      ord.free++;
      for (const c of o.codes || []) { const x = ord.codes[c] || (ord.codes[c] = { n: 0, r: 0 }); x.f = (x.f || 0) + 1; }
      for (const it of o.items || []) bump(ord.freeItems, it.t || it.v, it.q);
      continue;
    }
    ord.n++; ord.r += o.total;
    if (o.sid || o.vid) ord.attributed++;
    if (o.returning) ord.returning++;
    for (const c of o.codes || []) { const x = ord.codes[c] || (ord.codes[c] = { n: 0, r: 0 }); x.n++; x.r += o.total; }
    for (const it of o.items || []) bump(ord.items, it.t || it.v, it.q);
  }

  /* keep the long tails short */
  out.paths = Object.fromEntries(Object.entries(out.paths).sort((a, b) => b[1].n - a[1].n).slice(0, 300));
  out.landingSource = Object.fromEntries(Object.entries(out.landingSource).sort((a, b) => b[1].s - a[1].s).slice(0, 600));
  out.nextSource = Object.fromEntries(Object.entries(out.nextSource).filter(([k]) => out.landingSource[k]));
  out.errors = Object.fromEntries(Object.entries(out.errors).sort((a, b) => b[1] - a[1]).slice(0, 200));

  return out;
}

/* What the hourly job does: today, plus yesterday until 4am (late page
   views), plus any of the last 7 days that has no summary yet. Once a day,
   raw records older than 13 months are deleted (the summaries stay). */
export async function rollup(budget = 20000) {
  const today = ukDay();
  const todo = [today];
  if (ukHour() < 4) todo.push(addDays(today, -1));
  for (let i = 1; i <= 7; i++) {
    const d = addDays(today, -i);
    if (!todo.includes(d) && !(await store().get(`daily/${d}`))) todo.push(d);
  }
  /* days since launch with no UK summary yet (built before it existed):
     rebuilt a few per run, so older days pick up the UK view and bot filter */
  const { blobs } = await store().list({ prefix: "daily-uk/" });
  const have = new Set(blobs.map((b) => b.key.slice(9)));
  for (let d = LAUNCH; d < today; d = addDays(d, 1)) if (!have.has(d) && !todo.includes(d)) todo.push(d);
  const done = [];
  const t0 = Date.now();
  for (const d of todo) { if (done.length && Date.now() - t0 > budget) break; await computeDay(d); done.push(d); }
  if (ukHour() === 4) await prune(today);
  return done;
}

async function prune(today) {
  for (let i = 396; i <= 403; i++) {
    const d = addDays(today, -i);
    for (const p of ["pv", "co", "ord"]) {
      const { blobs } = await store().list({ prefix: `${p}/${d}/` });
      for (const b of blobs) await store().delete(b.key);
    }
  }
}

/* Add day summaries together: numbers are summed, objects merged. */
export function merge(a, b) {
  for (const [k, v] of Object.entries(b)) {
    if (typeof v === "number") a[k] = (typeof a[k] === "number" ? a[k] : 0) + v;
    else if (v && typeof v === "object" && !Array.isArray(v)) a[k] = merge(a[k] && typeof a[k] === "object" ? a[k] : {}, v);
  }
  return a;
}

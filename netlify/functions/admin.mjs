/* /api/admin/* — the analytics dashboard's back end (see netlify/lib/auth.mjs).
   GET  /api/admin/session   am I logged in? + a CSRF token for the next POST
   POST /api/admin/login     { password, code }  (CSRF token required)
   POST /api/admin/logout    (CSRF token required)
   GET  /api/admin/data?days=30   summaries for the range + the one before it
                                  (&uk=1: UK visits only; &demo=1: made-up demo
                                  numbers, nothing stored), plus the change log
   POST /api/admin/notes     { day, text }  add a change-log note (drawn on the charts)
   POST /api/admin/notes-delete  { id }  remove one
   POST /api/admin/refresh   rebuild today's summary now (CSRF token required)
   POST /api/admin/import-orders  { orders: [...] }  past paid orders from an
                             uploaded Shopify export (read in the browser by
                             js/shopify-csv.js), up to 250 per call; returns the
                             days whose summaries to rebuild
   POST /api/admin/rebuild   { days: [...] }  rebuild those days' summaries,
                             as many as fit in one call; returns the rest
   Failed logins: 5 per address per 15 minutes, 30 in total per hour. */
import { createHash } from "node:crypto";
import { store, getMany, json } from "../lib/store.mjs";
import { ukDay, addDays, isDay, LAUNCH } from "../lib/days.mjs";
import { rollup, merge, computeDay } from "../lib/rollup.mjs";
import { fromUpload, saveOrder } from "../lib/orders.mjs";
import { demoDays } from "../lib/demo.mjs";
import {
  configured, totpOn, checkPassword, checkTotp, makeSession, readSession, csrfFor, cookies, setCookie,
  nonce, same, SESSION_COOKIE, PRE_COOKIE, SESSION_HOURS,
} from "../lib/auth.mjs";

const WINDOW = 15 * 60e3;
/* Netlify stops a function after 10 seconds: stop starting new work after this. */
const BUDGET = 7000;

async function failures(ipKey) {
  const st = store();
  const now = Date.now();
  const mine = ((await st.get(`auth/fails/${ipKey}`)) || []).filter((t) => now - t < WINDOW);
  const all = ((await st.get("auth/fails-all")) || []).filter((t) => now - t < 3600e3);
  return { mine, all };
}
async function addFailure(ipKey, f) {
  const now = Date.now();
  await store().setJSON(`auth/fails/${ipKey}`, [...f.mine, now]);
  await store().setJSON("auth/fails-all", [...f.all, now]);
}

export default async (req, context) => {
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/admin\/?/, "");
  if (!configured()) return json({ error: "The admin login is not set up yet. See netlify/lib/auth.mjs." }, 503);

  const jar = cookies(req);
  const session = readSession(jar[SESSION_COOKIE]);

  if (req.method === "POST") {
    /* same-site requests only, with the right CSRF token */
    const origin = req.headers.get("origin");
    if (!origin || new URL(origin).host !== url.host) return json({ error: "Bad origin" }, 403);
    const token = req.headers.get("x-csrf-token") || "";
    const expected = session ? csrfFor(session.id) : jar[PRE_COOKIE] ? csrfFor("pre:" + jar[PRE_COOKIE]) : "";
    if (!expected || !same(token, expected)) return json({ error: "Your session expired. Reload the page and try again." }, 403);
  }

  if (route === "session" && req.method === "GET") {
    if (session) return json({ loggedIn: true, csrf: csrfFor(session.id), totp: totpOn() });
    const pre = nonce();
    return json({ loggedIn: false, csrf: csrfFor("pre:" + pre), totp: totpOn() }, 200, { "Set-Cookie": setCookie(PRE_COOKIE, pre, 1800) });
  }

  if (route === "login" && req.method === "POST") {
    const ip = (context && context.ip) || req.headers.get("x-nf-client-connection-ip") || "?";
    const ipKey = createHash("sha256").update(ip).digest("hex").slice(0, 24);
    const f = await failures(ipKey);
    if (f.mine.length >= 5 || f.all.length >= 30) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    let body = {};
    try { body = await req.json(); } catch {}
    const okPw = await checkPassword(String(body.password || ""));
    let okCode = true;
    if (totpOn()) {
      const step = checkTotp(body.code);
      const last = (await store().get("auth/totp-last")) || 0;
      okCode = step > last; /* each code works once */
      if (okPw && okCode) await store().setJSON("auth/totp-last", step);
    }
    if (!okPw || !okCode) {
      await addFailure(ipKey, f);
      return json({ error: totpOn() ? "That password or code is not right." : "That password is not right." }, 401);
    }
    const token = makeSession();
    const s = readSession(token);
    const headers = new Headers({ "Content-Type": "application/json", "Cache-Control": "no-store" });
    headers.append("Set-Cookie", setCookie(SESSION_COOKIE, token, SESSION_HOURS * 3600));
    headers.append("Set-Cookie", setCookie(PRE_COOKIE, "", 0));
    return new Response(JSON.stringify({ loggedIn: true, csrf: csrfFor(s.id) }), { status: 200, headers });
  }

  if (!session) return json({ error: "Please log in." }, 401);

  if (route === "logout" && req.method === "POST") {
    return json({ loggedIn: false }, 200, { "Set-Cookie": setCookie(SESSION_COOKIE, "", 0) });
  }

  if (route === "refresh" && req.method === "POST") {
    const done = await rollup(BUDGET);
    return json({ done });
  }

  if (route === "import-orders" && req.method === "POST") {
    let body = {};
    try { body = await req.json(); } catch {}
    const list = Array.isArray(body.orders) ? body.orders : null;
    if (!list || list.length > 250) return json({ error: "Send up to 250 orders at a time." }, 400);
    const days = new Set();
    let imported = 0, rejected = 0, early = 0;
    for (const o of list) {
      const rec = fromUpload(o);
      if (!rec) { rejected++; continue; }
      if (ukDay(rec.ts) < LAUNCH) { early++; continue; } /* old Shopify site */
      await saveOrder(rec);
      imported++;
      /* an order counts on its own day, and towards a visit that began the day before */
      const d = ukDay(rec.ts);
      days.add(d); days.add(addDays(d, -1));
    }
    const today = ukDay();
    return json({ imported, rejected, early, days: [...days].filter((d) => d <= today).sort() });
  }

  if (route === "rebuild" && req.method === "POST") {
    let body = {};
    try { body = await req.json(); } catch {}
    const todo = [...new Set(Array.isArray(body.days) ? body.days.filter(isDay) : [])].sort().slice(0, 500);
    const t0 = Date.now();
    const done = [];
    while (todo.length && Date.now() - t0 < BUDGET) { const d = todo.shift(); await computeDay(d); done.push(d); }
    return json({ done, left: todo });
  }

  if (route === "notes" && req.method === "POST") {
    let body = {};
    try { body = await req.json(); } catch {}
    const text = String(body.text || "").replace(/\s+/g, " ").trim().slice(0, 140);
    if (!isDay(body.day) || !text) return json({ error: "Give a date and a short note of what changed." }, 400);
    const notes = (await store().get("notes")) || [];
    if (notes.length >= 500) return json({ error: "The change log is full (500 notes). Delete some old ones first." }, 400);
    notes.push({ id: nonce().slice(0, 12), day: body.day, text, at: Date.now() });
    await store().setJSON("notes", notes);
    return json({ notes });
  }

  if (route === "notes-delete" && req.method === "POST") {
    let body = {};
    try { body = await req.json(); } catch {}
    const notes = ((await store().get("notes")) || []).filter((n) => n.id !== String(body.id || ""));
    await store().setJSON("notes", notes);
    return json({ notes });
  }

  if (route === "data" && req.method === "GET") {
    const days = Math.max(1, Math.min(400, parseInt(url.searchParams.get("days") || "30", 10) || 30));
    const to = ukDay();
    const list = (end, n) => Array.from({ length: n }, (_, i) => addDays(end, -i)).reverse();
    const demo = url.searchParams.get("demo") === "1";
    const uk = url.searchParams.get("uk") === "1";
    const prefix = uk ? "daily-uk/" : "daily/";
    /* real data starts at the new site's launch (demo data shows full ranges) */
    const live = (l) => (demo ? l : l.filter((d) => d >= LAUNCH));
    const cur = live(list(to, days)), prev = live(list(addDays(to, -days), days));
    const [a, b] = demo
      ? [demoDays(cur, uk), demoDays(prev, uk)]
      : await Promise.all([getMany(cur.map((d) => prefix + d)), getMany(prev.map((d) => prefix + d))]);
    const strip = (o) => { const { day, built, uk: _u, ...rest } = o; return rest; };
    const totals = a.reduce((acc, d) => merge(acc, strip(d)), {});
    const before = b.reduce((acc, d) => merge(acc, { sessions: d.sessions, funnel: d.funnel, orders: { n: d.orders.n, r: d.orders.r, free: d.orders.free || 0 }, engaged: d.engaged }), {});
    const series = cur.map((day) => {
      const d = a.find((x) => x.day === day);
      return { day, sessions: d ? d.sessions : 0, add: d ? d.funnel.add : 0, checkout: d ? d.funnel.checkout : 0, paid: d ? d.funnel.paid : 0, revenue: d ? d.orders.r : 0 };
    });
    const built = a.reduce((m, d) => Math.max(m, d.built || 0), 0);
    /* days in the range whose UK summary isn't built yet (filled in hourly) */
    const missing = cur.length - a.length;
    const notes = ((await store().get("notes")) || []).sort((x, y) => (x.day < y.day ? -1 : x.day > y.day ? 1 : x.at - y.at));
    return json({ from: cur[0], to, days, launch: LAUNCH, totals, prev: before, series, built, demo, uk, missing, notes });
  }

  return json({ error: "Not found" }, 404);
};

export const config = { path: "/api/admin/*" };

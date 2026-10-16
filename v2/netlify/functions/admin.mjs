/* /api/admin/* — the analytics dashboard's back end (see netlify/lib/auth.mjs).
   GET  /api/admin/session   am I logged in? + a CSRF token for the next POST
   POST /api/admin/login     { password, code }  (CSRF token required)
   POST /api/admin/logout    (CSRF token required)
   GET  /api/admin/data?days=30   summaries for the range + the one before it
                                  (&demo=1: made-up demo numbers, nothing stored)
   POST /api/admin/refresh   rebuild today's summary now (CSRF token required)
   Failed logins: 5 per address per 15 minutes, 30 in total per hour. */
import { createHash } from "node:crypto";
import { store, getMany, json } from "../lib/store.mjs";
import { ukDay, addDays } from "../lib/days.mjs";
import { rollup, merge } from "../lib/rollup.mjs";
import { demoDays } from "../lib/demo.mjs";
import {
  configured, totpOn, checkPassword, checkTotp, makeSession, readSession, csrfFor, cookies, setCookie,
  nonce, same, SESSION_COOKIE, PRE_COOKIE, SESSION_HOURS,
} from "../lib/auth.mjs";

const WINDOW = 15 * 60e3;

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
    const done = await rollup();
    return json({ done });
  }

  if (route === "data" && req.method === "GET") {
    const days = Math.max(1, Math.min(400, parseInt(url.searchParams.get("days") || "30", 10) || 30));
    const to = ukDay();
    const list = (end, n) => Array.from({ length: n }, (_, i) => addDays(end, -i)).reverse();
    const cur = list(to, days), prev = list(addDays(to, -days), days);
    const demo = url.searchParams.get("demo") === "1";
    const [a, b] = demo
      ? [demoDays(cur), demoDays(prev)]
      : await Promise.all([getMany(cur.map((d) => `daily/${d}`)), getMany(prev.map((d) => `daily/${d}`))]);
    const strip = (o) => { const { day, built, ...rest } = o; return rest; };
    const totals = a.reduce((acc, d) => merge(acc, strip(d)), {});
    const before = b.reduce((acc, d) => merge(acc, { sessions: d.sessions, funnel: d.funnel, orders: { n: d.orders.n, r: d.orders.r }, engaged: d.engaged }), {});
    const series = cur.map((day) => {
      const d = a.find((x) => x.day === day);
      return { day, sessions: d ? d.sessions : 0, add: d ? d.funnel.add : 0, checkout: d ? d.funnel.checkout : 0, paid: d ? d.funnel.paid : 0, revenue: d ? d.orders.r : 0 };
    });
    const built = a.reduce((m, d) => Math.max(m, d.built || 0), 0);
    return json({ from: cur[0], to, days, totals, prev: before, series, built, demo });
  }

  return json({ error: "Not found" }, 404);
};

export const config = { path: "/api/admin/*" };

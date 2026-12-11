/* Analytics collector.
   POST /api/t           one page-view record from js/track.js (sendBeacon)
   POST /api/t/checkout  a checkout step from the Shopify custom pixel
                         (shopify/custom-pixel.js), matched by our visit ID
   Every field is checked and cut to size; anything else is dropped.
   Stored privately in Netlify Blobs:
     pv/<day>/<pageview id>      (re-sending the same page view overwrites it)
     co/<day>/<checkout>-<step>  */
import { store, json } from "../lib/store.mjs";
import { ukDay } from "../lib/days.mjs";

const ID = /^[a-z0-9]{8,24}$/;
const STEPS = ["checkout_started", "checkout_contact_info_submitted", "checkout_address_info_submitted", "checkout_shipping_info_submitted", "payment_info_submitted", "checkout_completed"];
const EVENTS = new Set(["add", "cart", "checkout", "shoppay", "flav", "qty", "out", "click", "rage", "dead", "game", "gameover", "signup", "contact", "err", "fail"]);
const OS = ["ios", "android", "windows", "macos", "chromeos", "linux", "other"];
const BROWSERS = ["safari", "chrome", "edge", "firefox", "samsung", "opera", "instagram-app", "facebook-app", "tiktok-app", "snapchat-app", "other"];
const BOT = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|facebookexternalhit|embedly|monitor/i;

const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const num = (v, max) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.round(+v))) : 0);
const tag = (v) => str(v, 40).replace(/[^a-z0-9:_.\/-]/gi, "");

/* A little protection against floods: per function instance, per address. */
const hits = new Map();
function limited(ip) {
  const t = Math.floor(Date.now() / 60000);
  const k = ip + ":" + t;
  const n = (hits.get(k) || 0) + 1;
  hits.set(k, n);
  if (hits.size > 5000) hits.clear();
  return n > 120;
}

function cleanEvent(e) {
  if (!Array.isArray(e) || !EVENTS.has(e[1])) return null;
  const d = e[2] && typeof e[2] === "object" ? e[2] : {};
  const out = {};
  if (d.at) out.at = tag(d.at);
  if (d.f) out.f = tag(d.f);
  if (d.b) out.b = tag(d.b);
  if (d.h) out.h = str(d.h, 80);
  if (d.m) out.m = str(d.m, 100).replace(/\|/g, "/");
  if (d.q !== undefined) out.q = num(d.q, 99);
  if (d.n !== undefined) out.n = num(d.n, 99);
  if (d.s !== undefined) out.s = num(d.s, 1000);
  if (d.d !== undefined) out.d = Math.sign(+d.d) || 0;
  return [num(e[0], 864e5), e[1], out];
}

function cleanPageview(r, geo) {
  if (!r || r.v !== 1 || !ID.test(r.pv) || !ID.test(r.sid) || !ID.test(r.vid)) return null;
  const utm = {};
  for (const k of ["source", "medium", "campaign", "content", "term"]) if (r.utm && r.utm[k]) utm[k] = str(r.utm[k], 80);
  const path = str(r.path, 200);
  if (!path.startsWith("/")) return null;
  return {
    pv: r.pv, sid: r.sid, vid: r.vid, nv: r.nv ? 1 : 0, entry: r.entry ? 1 : 0, n: num(r.n, 9999),
    path, flav: r.flav ? tag(r.flav) : undefined,
    ref: str(r.ref, 160), utm, click: Array.isArray(r.click) ? r.click.filter((c) => /^[a-z]{4,8}$/.test(c)).slice(0, 6) : [],
    dev: ["mobile", "tablet", "desktop"].includes(r.dev) ? r.dev : "desktop", w: num(r.w, 10000),
    os: OS.includes(r.os) ? r.os : "other", br: BROWSERS.includes(r.br) ? r.br : "other",
    ts: num(r.ts, 9e15), eng: num(r.eng, 864e5), scroll: num(r.scroll, 100), hi: r.hi ? 1 : 0,
    sec: Array.isArray(r.sec) ? r.sec.map(tag).filter(Boolean).slice(0, 40) : [],
    ev: Array.isArray(r.ev) ? r.ev.slice(0, 150).map(cleanEvent).filter(Boolean) : [],
    b0: num(r.b0, 999), b: { n: num(r.b && r.b.n, 999), v: num(r.b && r.b.v, 1e7) },
    geo: geo || "",
  };
}

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (BOT.test(req.headers.get("user-agent") || "")) return json(null, 204);
  const ip = (context && context.ip) || req.headers.get("x-nf-client-connection-ip") || "?";
  if (limited(ip)) return json(null, 429);
  const text = await req.text();
  if (text.length > 64000) return json(null, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json(null, 400); }
  const url = new URL(req.url);
  const now = Date.now();

  if (url.pathname.endsWith("/checkout")) {
    /* From Shopify's checkout (another site), so no same-origin check here. */
    const step = STEPS.includes(body && body.e) ? body.e : "";
    const token = str(body && body.token, 80).replace(/[^a-zA-Z0-9_-]/g, "");
    if (!step || !token) return json(null, 400);
    const rec = { e: step, token, sid: ID.test(body.sid) ? body.sid : "", vid: ID.test(body.vid) ? body.vid : "", v: num(body.v, 1e7), ts: now };
    await store().setJSON(`co/${ukDay(now)}/${token}-${STEPS.indexOf(step)}`, rec);
    return json(null, 204);
  }

  /* Page views only come from our own pages. */
  const site = req.headers.get("sec-fetch-site");
  const origin = req.headers.get("origin");
  if (site && site !== "same-origin") return json(null, 403);
  if (origin && new URL(origin).host !== url.host) return json(null, 403);

  const geo = context && context.geo && context.geo.country ? str(context.geo.country.code, 2) : "";
  const pv = cleanPageview(body, geo);
  if (!pv) return json(null, 400);
  /* trust the browser's start time only if it's within a day of now */
  if (Math.abs(now - pv.ts) > 864e5) pv.ts = now;
  pv.rx = now;
  await store().setJSON(`pv/${ukDay(pv.ts)}/${pv.pv}`, pv);
  return json(null, 204);
};

export const config = { path: ["/api/t", "/api/t/checkout"] };

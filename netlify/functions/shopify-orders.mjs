/* Shopify order webhook (orders/paid) -> the "paid" step of the funnel.
   Set up in Shopify admin › Settings › Notifications › Webhooks:
     event "Order payment", format JSON,
     URL https://levelzenergy.co.uk/api/shopify/orders
   and put the signing secret shown there into the Netlify environment
   variable SHOPIFY_WEBHOOK_SECRET.
   Only what the dashboard needs is kept: no names, emails or addresses.
   Stored as ord/<day>/<order id>. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { store, json } from "../lib/store.mjs";
import { ukDay } from "../lib/days.mjs";

const ID = /^[a-z0-9]{8,24}$/;
const pence = (v) => Math.round((parseFloat(v) || 0) * 100);

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return json({ error: "Not configured" }, 503);
  const raw = await req.text();
  const given = Buffer.from(req.headers.get("x-shopify-hmac-sha256") || "", "base64");
  const want = createHmac("sha256", secret).update(raw, "utf8").digest();
  if (given.length !== want.length || !timingSafeEqual(given, want)) return json({ error: "Bad signature" }, 401);

  let o;
  try { o = JSON.parse(raw); } catch { return json(null, 400); }
  if (!o || !o.id) return json(null, 400);
  const attr = (k) => ((o.note_attributes || []).find((a) => a && a.name === k) || {}).value || "";
  const sid = attr("_lz_sid"), vid = attr("_lz_vid");
  const created = Date.parse(o.created_at) || Date.now();
  const rec = {
    id: String(o.id),
    ts: created,
    sid: ID.test(sid) ? sid : "",
    vid: ID.test(vid) ? vid : "",
    total: pence(o.total_price),
    subtotal: pence(o.subtotal_price),
    currency: String(o.currency || "GBP").slice(0, 3),
    codes: (o.discount_codes || []).map((d) => String(d.code || "").toUpperCase().slice(0, 40)).filter(Boolean),
    items: (o.line_items || []).map((l) => ({ v: String(l.variant_id || ""), t: String(l.title || "").slice(0, 60), q: Number(l.quantity) || 0, sub: !!l.selling_plan_allocation })),
    returning: o.customer && Number(o.customer.orders_count) > 1 ? 1 : 0,
    source: String(o.source_name || "").slice(0, 30),
  };
  await store().setJSON(`ord/${ukDay(created)}/${rec.id}`, rec);
  return json(null, 200);
};

export const config = { path: "/api/shopify/orders" };

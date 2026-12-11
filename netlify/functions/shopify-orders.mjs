/* Shopify order webhook (orders/paid) -> the "paid" step of the funnel.
   Set up in Shopify admin › Settings › Notifications › Webhooks:
     event "Order payment", format JSON, newest stable API version,
     URL https://levelzenergy.co.uk/api/shopify/orders
   and put the signing secret shown there into the Netlify environment
   variable SHOPIFY_WEBHOOK_SECRET.
   Orders from before the webhook existed: the dashboard's "Upload past
   orders" (a Shopify orders export).
   Only what the dashboard needs is kept: no names, emails or addresses.
   Stored as ord/<day>/<order id> (netlify/lib/orders.mjs). Test orders are
   ignored. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { json } from "../lib/store.mjs";
import { fromWebhook, saveOrder } from "../lib/orders.mjs";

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
  if (o.test) return json(null, 200);
  await saveOrder(fromWebhook(o));
  return json(null, 200);
};

export const config = { path: "/api/shopify/orders" };

/* One stored order record (ord/<day>/<order id>), made either from the
   order webhook (Shopify REST JSON) or from an uploaded Shopify orders
   export. Only what the dashboard needs: no names, emails or addresses. */
import { store } from "./store.mjs";
import { ukDay } from "./days.mjs";

const ID = /^[a-z0-9]{8,24}$/;
const pence = (v) => Math.round((parseFloat(v) || 0) * 100);
const visitIds = (get) => {
  const sid = get("_lz_sid"), vid = get("_lz_vid");
  return { sid: ID.test(sid) ? sid : "", vid: ID.test(vid) ? vid : "" };
};

/* From the "Order payment" webhook body. */
export function fromWebhook(o) {
  const get = (k) => ((o.note_attributes || []).find((a) => a && a.name === k) || {}).value || "";
  return {
    id: String(o.id),
    ts: Date.parse(o.created_at) || Date.now(),
    ...visitIds(get),
    total: pence(o.total_price),
    subtotal: pence(o.subtotal_price),
    currency: String(o.currency || "GBP").slice(0, 3),
    codes: (o.discount_codes || []).map((d) => String(d.code || "").toUpperCase().slice(0, 40)).filter(Boolean),
    items: (o.line_items || []).map((l) => ({ v: String(l.variant_id || ""), t: String(l.title || "").slice(0, 60), q: Number(l.quantity) || 0, sub: !!l.selling_plan_allocation })),
    returning: o.customer && Number(o.customer.orders_count) > 1 ? 1 : 0,
    source: String(o.source_name || "").slice(0, 30),
  };
}

/* From the dashboard's "Upload past orders" (a Shopify orders export, read
   in the browser by src/js/shopify-csv.js). Checked and cut to size here,
   since it comes from a browser. null = not a usable order. */
const START = Date.parse("2020-01-01");
export function fromUpload(o) {
  if (!o || typeof o !== "object") return null;
  const id = String(o.id || "");
  const ts = Number(o.ts);
  if (!/^\d{1,20}$/.test(id) || !(ts >= START && ts <= Date.now() + 864e5)) return null;
  const int = (v, max) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.round(+v))) : 0);
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  return {
    id, ts,
    ...visitIds((k) => str(o[k === "_lz_sid" ? "sid" : "vid"], 24)),
    total: int(o.total, 1e8),
    subtotal: int(o.subtotal, 1e8),
    currency: str(o.currency, 3).toUpperCase() || "GBP",
    codes: (Array.isArray(o.codes) ? o.codes : []).slice(0, 5).map((c) => str(c, 40).toUpperCase()).filter(Boolean),
    items: (Array.isArray(o.items) ? o.items : []).slice(0, 30).map((l) => ({ v: "", t: str(l && l.t, 60), q: int(l && l.q, 999), sub: false })),
    returning: o.returning ? 1 : 0,
    source: str(o.source, 30),
    imported: 1,
  };
}

export const orderKey = (rec) => `ord/${ukDay(rec.ts)}/${rec.id}`;
export const saveOrder = (rec) => store().setJSON(orderKey(rec), rec);

/* Reads a Shopify orders export (Orders › Export, "CSV for Excel, Numbers,
   or other spreadsheet programs") in the browser, for the dashboard's
   "Upload past orders". Only what the order webhook would keep leaves the
   browser: no names, emails, addresses or phone numbers.
   Shopify writes one row per line item; only an order's first row has its
   totals, status and dates. Used by admin.js and scripts/test-analytics.mjs. */

/* RFC 4180 CSV: quoted fields may hold commas, quotes ("") and line breaks. */
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false; }
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim()));
}

const PAID = new Set(['paid', 'partially_refunded', 'refunded']);
const pence = (v) => Math.round((parseFloat(String(v).replace(/[^0-9.-]/g, '')) || 0) * 100);

/* "2026-10-20 14:03:11 +0100" -> ms */
function when(s) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*([+-]\d{2}):?(\d{2})?/.exec(String(s).trim());
  if (m) return Date.parse(`${m[1]}T${m[2]}${m[3]}:${m[4] || '00'}`);
  return Date.parse(s) || 0;
}

/* "key: value" lines (Shopify's "Note Attributes" column) */
function attrs(s) {
  const out = {};
  for (const line of String(s || '').split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

/* -> { orders: [...], skipped: { unpaid, test, noId } } */
export function ordersFromCsv(text) {
  const rows = parseCsv(text);
  if (!rows.length) throw new Error('That file is empty.');
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name) => head.indexOf(name);
  const need = ['name', 'financial status', 'created at', 'total', 'id'];
  const missing = need.filter((n) => col(n) < 0);
  if (missing.length) throw new Error('This doesn’t look like a Shopify orders export (missing: ' + missing.join(', ') + '). Export from Orders › Export as “CSV for Excel, Numbers, or other spreadsheet programs”.');
  const get = (r, name) => { const i = col(name); return i < 0 ? '' : (r[i] || '').trim(); };

  const byName = new Map();
  for (const r of rows.slice(1)) {
    const name = get(r, 'name');
    if (!name) continue;
    if (!byName.has(name)) byName.set(name, { first: r, items: [] });
    const o = byName.get(name);
    const t = get(r, 'lineitem name');
    if (t) o.items.push({ t: t.slice(0, 60), q: parseInt(get(r, 'lineitem quantity'), 10) || 0 });
  }

  const skipped = { unpaid: 0, test: 0, noId: 0 };
  const list = [];
  for (const { first: r, items } of byName.values()) {
    if (!PAID.has(get(r, 'financial status').toLowerCase())) { skipped.unpaid++; continue; }
    if (/bogus/i.test(get(r, 'payment method')) || /bogus/i.test(get(r, 'payment gateway'))) { skipped.test++; continue; }
    const id = get(r, 'id').replace(/\D/g, '');
    const ts = when(get(r, 'created at'));
    if (!id || !ts) { skipped.noId++; continue; }
    const a = attrs(get(r, 'note attributes'));
    list.push({
      id, ts,
      sid: a._lz_sid || '', vid: a._lz_vid || '',
      total: pence(get(r, 'total')),
      subtotal: pence(get(r, 'subtotal')),
      currency: get(r, 'currency') || 'GBP',
      codes: get(r, 'discount code').split(',').map((c) => c.trim().toUpperCase()).filter(Boolean),
      items,
      source: get(r, 'source'),
      email: get(r, 'email').toLowerCase(), /* only to spot repeat customers, removed below */
    });
  }

  /* repeat customer: an earlier order in this file with the same email */
  list.sort((x, y) => x.ts - y.ts);
  const seen = new Set();
  const orders = list.map(({ email, ...o }) => {
    const returning = email && seen.has(email) ? 1 : 0;
    if (email) seen.add(email);
    return { ...o, returning };
  });
  return { orders, skipped };
}

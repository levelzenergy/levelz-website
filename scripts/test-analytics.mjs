/* End-to-end check of the analytics back end, without Netlify:
   collector -> checkout pixel -> order webhook -> summary -> admin login -> data.
   Uses a temporary folder instead of Netlify Blobs. Run in the repo root: npm run test:analytics */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHmac, randomBytes } from "node:crypto";

const dir = mkdtempSync(path.join(tmpdir(), "lz-analytics-"));
process.env.LZ_LOCAL_BLOBS = dir;
process.env.ADMIN_SESSION_SECRET = randomBytes(40).toString("base64url");
process.env.SHOPIFY_WEBHOOK_SECRET = "test-webhook-secret";
const auth = await import("../netlify/lib/auth.mjs");
const PASSWORD = "correct horse battery";
process.env.ADMIN_PASSWORD_HASH = await auth.hashPassword(PASSWORD);
process.env.ADMIN_TOTP_SECRET = auth.base32(randomBytes(20));

const t = (await import("../netlify/functions/t.mjs")).default;
const orders = (await import("../netlify/functions/shopify-orders.mjs")).default;
const admin = (await import("../netlify/functions/admin.mjs")).default;
const { computeDay } = await import("../netlify/lib/rollup.mjs");
const { ukDay } = await import("../netlify/lib/days.mjs");

const SITE = "https://levelzenergy.co.uk";
let pass = 0, fail = 0;
const ok = (cond, label) => { cond ? pass++ : fail++; console.log((cond ? "  ok   " : "  FAIL ") + label); };
const ctx = { ip: "203.0.113.7", geo: { country: { code: "GB" } } };
const req = (url, { method = "POST", body, headers = {} } = {}) =>
  new Request(SITE + url, { method, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body), headers });

const id = () => randomBytes(10).toString("hex").slice(0, 20);
const now = Date.now();
let clock = now - 3600e3;
function pv(s, path, extra = {}) {
  clock += 60e3;
  return { v: 1, pv: id(), sid: s.sid, vid: s.vid, nv: s.n === 0 ? 1 : 0, entry: s.n === 0 ? 1 : 0, n: ++s.n, path, ref: "", utm: {}, click: [], dev: s.dev || "desktop", os: s.dev === "mobile" ? "ios" : "windows", br: s.dev === "mobile" ? "instagram-app" : "chrome", w: 1300, ts: clock, eng: 20000, scroll: 60, sec: [], ev: [], b0: 0, b: { n: 0, v: 0 }, ...extra };
}
const send = (rec) => t(req("/api/t", { body: rec, headers: { "sec-fetch-site": "same-origin", "content-type": "text/plain" } }), ctx);
const visit = (dev) => ({ sid: id(), vid: id(), n: 0, dev });

console.log("Collector");
/* 1: Google search -> blog post -> product -> add -> checkout -> paid */
const s1 = visit("desktop");
await send(pv(s1, "/blog/are-energy-gummies-safe-for-adults/", { ref: "www.google.com/", sec: ["post"], ev: [[9000, "click", { at: "blog-shop-card:x", h: "/gummies" }]] }));
await send(pv(s1, "/gummies", { sec: ["phero", "inside"], ev: [[4000, "err", { m: "x is not defined", h: "product.js:12" }], [5000, "add", { at: "product-add", f: "berry", q: 2, b: "double" }], [8000, "checkout", { at: "basket-checkout", n: 2 }]], b: { n: 2, v: 4798 } }));
/* 2: ChatGPT -> product -> add -> leaves with a full basket */
const s2 = visit("mobile");
await send(pv(s2, "/gummies", { utm: { source: "chatgpt.com" }, ev: [[3000, "add", { at: "product-add", f: "tropical", q: 1 }]], b: { n: 1, v: 2499 } }));
/* 3: direct bounce */
const s3 = visit("desktop");
await send(pv(s3, "/", { eng: 3000, ev: [[1000, "rage", { at: "flavours:pouch" }], [1500, "dead", { at: "flavours:sour-mixed-berry-gummies-pouch" }]] }));
/* 4: Instagram -> home -> game -> crew pick -> checkout, abandoned at delivery */
const s4 = visit("mobile");
await send(pv(s4, "/", { ref: "l.instagram.com/", sec: ["shop", "flavours", "arcade", "crew"], ev: [[2000, "game", 0], [30000, "gameover", { s: 12 }], [40000, "add", { at: "crew-pick", f: "berry", q: 1 }], [50000, "checkout", { at: "basket-checkout" }]], b: { n: 1, v: 2499 } }));
/* 5: TikTok ad on a phone, bounce */
const s5 = visit("mobile");
await send(pv(s5, "/", { click: ["ttclid"], eng: 4000 }));
/* 6: product page -> Buy it now -> checkout opened, then Shopify fails once */
const s6 = visit("desktop");
await send(pv(s6, "/gummies", { ev: [[3000, "checkout", { at: "product-buynow" }], [3500, "fail", { at: "product-buynow", m: "Load failed | twice" }]], hi: 1 }));
/* 7: a bot: no interaction, gone in a second (left out) */
const s7 = visit("desktop");
await send(pv(s7, "/", { eng: 1000, scroll: 0, hi: 0 }));
/* 8: a visitor from the US (left out of the UK view) */
const s8 = visit("desktop");
await t(req("/api/t", { body: pv(s8, "/", { hi: 1 }), headers: { "sec-fetch-site": "same-origin" } }), { ip: "198.51.100.4", geo: { country: { code: "US" } } });

const bad1 = await t(req("/api/t", { body: pv(visit(), "/"), headers: { "sec-fetch-site": "cross-site" } }), ctx);
ok(bad1.status === 403, "page view from another site is refused (403)");
const bad2 = await t(req("/api/t", { body: { v: 1, pv: "x" }, headers: { "sec-fetch-site": "same-origin" } }), ctx);
ok(bad2.status === 400, "malformed page view is refused (400)");
const bad3 = await t(req("/api/t", { body: pv(visit(), "/"), headers: { "sec-fetch-site": "same-origin", "user-agent": "Googlebot/2.1" } }), ctx);
ok(bad3.status === 204, "bot page view is ignored");

console.log("Checkout pixel + order webhook");
const steps = ["checkout_started", "checkout_contact_info_submitted", "checkout_address_info_submitted", "checkout_shipping_info_submitted", "payment_info_submitted", "checkout_completed"];
for (const e of steps) await t(req("/api/t/checkout", { body: { e, token: "tok1", sid: s1.sid, vid: s1.vid, v: 4798 } }), ctx);
for (const e of steps.slice(0, 3)) await t(req("/api/t/checkout", { body: { e, token: "tok4", sid: s4.sid, vid: s4.vid, v: 2499 } }), ctx);
await t(req("/api/t/checkout", { body: { e: steps[0], token: "tok6", sid: s6.sid, vid: s6.vid, v: 2499 } }), ctx);
const order = JSON.stringify({ id: 1001, created_at: new Date().toISOString(), total_price: "47.98", subtotal_price: "47.98", currency: "GBP", discount_codes: [{ code: "abicoops10" }], line_items: [{ variant_id: 1, title: "Sour Mixed Berry", quantity: 2 }], note_attributes: [{ name: "_lz_sid", value: s1.sid }, { name: "_lz_vid", value: s1.vid }], customer: { orders_count: 1, email: "secret@example.com" } });
const sig = createHmac("sha256", "test-webhook-secret").update(order).digest("base64");
const w1 = await orders(req("/api/shopify/orders", { body: order, headers: { "x-shopify-hmac-sha256": sig } }));
ok(w1.status === 200, "signed order webhook accepted");
const w2 = await orders(req("/api/shopify/orders", { body: order, headers: { "x-shopify-hmac-sha256": "AAAA" } }));
ok(w2.status === 401, "unsigned order webhook refused (401)");
const testOrder = JSON.stringify({ id: 9999, test: true, created_at: new Date().toISOString(), total_price: "1.00" });
const w3 = await orders(req("/api/shopify/orders", { body: testOrder, headers: { "x-shopify-hmac-sha256": createHmac("sha256", "test-webhook-secret").update(testOrder).digest("base64") } }));
ok(w3.status === 200, "Shopify test order acknowledged (200)");

console.log("Summary");
const d = await computeDay(ukDay());
ok(d.sessions === 7 && d.filtered.bots === 1, `7 visits, the bot left out (got ${d.sessions}, ${d.filtered.bots} left out)`);
ok(d.funnel.product === 4 && d.funnel.add === 4 && d.funnel.checkout === 3, `funnel product/add/checkout = 4/4/3, Buy it now counted as added (got ${d.funnel.product}/${d.funnel.add}/${d.funnel.checkout})`);
ok(d.funnel.started === 3 && d.funnel.shipping === 1 && d.funnel.paid === 1, `checkout started/shipping/paid = 3/1/1 (got ${d.funnel.started}/${d.funnel.shipping}/${d.funnel.paid})`);
ok(d.routes.basket.s === 3 && d.routes.basket.p === 1 && d.routes.basket.w === 1 && d.routes.buynow.s === 1 && d.routes.buynow.o === 1 && d.routes.buynow.p === 0, "buy routes: basket 3 visits (1 bought), Buy it now 1 visit (checkout opened)");
ok(d.errors["err|/gummies|chrome|x is not defined (product.js:12)"] === 1 && d.errors["fail|/gummies|chrome|product-buynow: Load failed / twice"] === 1 && d.errVisits.s === 2 && d.errVisits.p === 1, "page errors and failed checkouts counted by page and browser");
const { botLike } = await import("../netlify/lib/rollup.mjs");
ok(botLike([{ eng: 1000, scroll: 0, ev: [] }]) && !botLike([{ eng: 1000, scroll: 0, ev: [], hi: 1 }]) && !botLike([{ eng: 1000, scroll: 30, ev: [] }]) && !botLike([{ eng: 9000, scroll: 0, ev: [], hi: 0 }]), "bot rule: no interaction and under 3s only");
const dUk = (await import("../netlify/lib/store.mjs")).store();
const ukSum = await dUk.get(`daily-uk/${ukDay()}`);
ok(ukSum && ukSum.sessions === 6 && ukSum.filtered.abroad === 1 && ukSum.orders.n === 1, `UK summary leaves out the US visit (got ${ukSum && ukSum.sessions})`);
ok(d.orders.n === 1 && d.orders.r === 4798 && d.orders.attributed === 1, "order matched to its visit, £47.98");
ok(d.source["search:google"] && d.source["search:google"].p === 1, "Google visit credited with the sale");
ok(d.source["ai:chatgpt"] && d.source["social:instagram"] && d.source["paid:tiktok"] && d.source["direct:direct"], "ChatGPT, Instagram, TikTok ad and direct all recognised");
ok(d.landingSource["search:google|/blog/are-energy-gummies-safe-for-adults/"].s === 1, "entry page from Google recorded");
ok(d.next["/blog/are-energy-gummies-safe-for-adults/"]["/gummies"] === 1, "next page after the entry page recorded");
ok(d.buttons["product-add"].adds === 2 && d.buttons["product-add"].p === 1, "button leaderboard: product page Add, 2 adds, 1 visit bought");
ok(d.basket.left === 1, "one basket left without checkout");
ok(d.game.played.s === 1 && d.game.plays === 1, "game play recorded");
ok(d.bounces === 1, `1 quick exit (got ${d.bounces}; the visit with rage clicks isn't a quick exit)`);
ok(d.frustration.rage["/|flavours:pouch"] === 1 && d.frustration.dead["/|flavours:sour-mixed-berry-gummies-pouch"] === 1 && d.frustration.rageVisits.s === 1, "rage and dead clicks counted per page and element");
ok(d.device.mobile.s === 3 && d.device.desktop.s === 4 && d.deviceVisitors.mobile === 3, "device split: 3 phone, 4 desktop visits; 3 phone visitors");
ok(d.os.ios.s === 3 && d.browser["instagram-app"].s === 3 && d.browser.chrome.s === 4, "operating system and browser recorded");
ok(d.paths["/blog/are-energy-gummies-safe-for-adults/ › /gummies"].p === 1, "path to checkout recorded");
ok(!JSON.stringify(d).includes("secret@example.com"), "no customer email stored");

console.log("Admin login");
const jar = {};
const keep = (res) => { for (const c of res.headers.getSetCookie()) { const [kv] = c.split(";"); const [k, v] = kv.split("="); jar[k] = v; } return res; };
const cookie = () => Object.entries(jar).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join("; ");
const call = async (route, { method = "GET", body, csrf, origin = SITE } = {}) =>
  keep(await admin(req("/api/admin/" + route, { method, body, headers: { cookie: cookie(), ...(method === "POST" ? { origin } : {}), ...(csrf ? { "x-csrf-token": csrf } : {}) } }), ctx));

const noLogin = await call("data?days=7");
ok((await call("data?days=7&demo=1")).status === 401, "demo data also needs a login (401)");
ok(noLogin.status === 401, "data without logging in is refused (401)");
let s = await (await call("session")).json();
ok(s.loggedIn === false && s.csrf && jar["__Host-lz_pre"], "session gives a CSRF token and pre-login cookie");
const noCsrf = await call("login", { method: "POST", body: { password: PASSWORD } });
ok(noCsrf.status === 403, "login without CSRF token refused (403)");
const wrong = await call("login", { method: "POST", body: { password: "nope", code: "000000" }, csrf: s.csrf });
ok(wrong.status === 401, "wrong password refused (401)");
const step = Math.floor(Date.now() / 30000);
const noCode = await call("login", { method: "POST", body: { password: PASSWORD, code: "123456" === auth.totp(process.env.ADMIN_TOTP_SECRET, step) ? "654321" : "123456" }, csrf: s.csrf });
ok(noCode.status === 401, "right password, wrong 2FA code refused (401)");
const evil = await call("login", { method: "POST", body: { password: PASSWORD, code: auth.totp(process.env.ADMIN_TOTP_SECRET, step) }, csrf: s.csrf, origin: "https://evil.example" });
ok(evil.status === 403, "login from another site refused (403)");
const good = await call("login", { method: "POST", body: { password: PASSWORD, code: auth.totp(process.env.ADMIN_TOTP_SECRET, step) }, csrf: s.csrf });
const g = await good.json();
ok(good.status === 200 && jar["__Host-lz_adm"], "right password + code logs in and sets the session cookie");
const replay = await call("login", { method: "POST", body: { password: PASSWORD, code: auth.totp(process.env.ADMIN_TOTP_SECRET, step) }, csrf: g.csrf });
ok(replay.status === 401, "the same 2FA code can't be used twice");
const data = await (await call("data?days=7")).json();
ok(data.totals.sessions === 7 && data.totals.funnel.paid === 1 && data.series.length === 7, "dashboard data: 7 visits, 1 sale, 7 days of series");
const ukData = await (await call("data?days=7&uk=1")).json();
ok(ukData.uk === true && ukData.totals.sessions === 6 && ukData.totals.filtered.abroad === 1, "UK only: 6 visits, 1 from abroad left out");
const demoUk = await (await call("data?days=7&demo=1&uk=1")).json();
const demoAll = await (await call("data?days=7&demo=1")).json();
ok(demoUk.totals.sessions < demoAll.totals.sessions && demoAll.totals.filtered.bots > 0, "demo data: UK view smaller, bots left out");
const demo = await (await call("data?days=30&demo=1")).json();
ok(demo.demo === true && demo.totals.sessions > 500 && demo.totals.orders.n > 0 && demo.series.length === 30, `demo data: ${demo.totals.sessions} made-up visits, ${demo.totals.orders.n} orders over 30 days`);
const again = await (await call("data?days=7")).json();
ok(again.totals.sessions === 7 && again.demo === false, "demo data doesn't touch the real numbers");
const noTok = await call("refresh", { method: "POST" });
ok(noTok.status === 403, "refresh without CSRF token refused (403)");
const ref = await call("refresh", { method: "POST", csrf: g.csrf });
ok(ref.status === 200, "refresh with CSRF token works");

console.log("Change log");
ok((await call("notes", { method: "POST", body: { day: ukDay(), text: "Moved flavour cards up" } })).status === 403, "note without CSRF token refused (403)");
ok((await call("notes", { method: "POST", body: { day: "nope", text: "x" }, csrf: g.csrf })).status === 400, "note without a proper date refused (400)");
const n1 = await (await call("notes", { method: "POST", body: { day: ukDay(), text: "  Moved   flavour cards up <b>  " }, csrf: g.csrf })).json();
ok(n1.notes.length === 1 && n1.notes[0].text === "Moved flavour cards up <b>", "note saved (spaces tidied; shown escaped on the page)");
const withNote = await (await call("data?days=7")).json();
ok(withNote.notes.length === 1 && withNote.notes[0].day === ukDay(), "notes come back with the dashboard data");
const n2 = await (await call("notes-delete", { method: "POST", body: { id: n1.notes[0].id }, csrf: g.csrf })).json();
ok(n2.notes.length === 0, "note deleted");

console.log("Upload past orders (Shopify CSV export)");
const { ordersFromCsv } = await import("../src/js/shopify-csv.js");
const { ukDay: day } = await import("../netlify/lib/days.mjs");
const stamp = (d) => { const t = new Date(now - d * 864e5); return t.toISOString().slice(0, 10) + " " + t.toISOString().slice(11, 19) + " +0000"; };
const HEAD = "Name,Email,Financial Status,Paid at,Fulfillment Status,Fulfilled at,Accepts Marketing,Currency,Subtotal,Shipping,Taxes,Total,Discount Code,Discount Amount,Shipping Method,Created at,Lineitem quantity,Lineitem name,Lineitem price,Billing Name,Billing Street,Notes,Note Attributes,Cancelled at,Payment Method,Refunded Amount,Id,Tags,Source";
const row = (o) => HEAD.split(",").map((h) => { const v = o[h] ?? ""; return /[",\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v; }).join(",");
const csv = "﻿" + [HEAD,
  row({ Name: "#1101", Email: "Fan@Example.com", "Financial Status": "paid", Currency: "GBP", Subtotal: "44.98", Total: "39.98", "Discount Code": "lvlznsausage20", "Created at": stamp(3), "Lineitem quantity": "1", "Lineitem name": "Sour Mixed Berry", "Billing Name": "Secret Person", "Billing Street": "1 Private Road, Leeds", "Note Attributes": `source: levelzenergy.co.uk\n_lz_sid: ${s1.sid}\n_lz_vid: ${s1.vid}`, "Payment Method": "Shopify Payments", Id: "2001", Source: "web" }),
  row({ Name: "#1101", "Lineitem quantity": "1", "Lineitem name": "Sour Tropical Fruit" }),
  row({ Name: "#1102", Email: "x@example.com", "Financial Status": "paid", Total: "1.00", "Created at": stamp(3), "Lineitem name": "Test", "Payment Method": "Bogus Gateway", Id: "2002" }),
  row({ Name: "#1103", Email: "y@example.com", "Financial Status": "pending", Total: "24.99", "Created at": stamp(4), Id: "2003" }),
  row({ Name: "#1104", Email: "fan@example.com", "Financial Status": "partially_refunded", Currency: "GBP", Subtotal: "24.99", Total: "24.99", "Created at": stamp(2), "Lineitem quantity": "1", "Lineitem name": "Sour Tropical Fruit", Id: "2004", Source: "web" }),
  row({ Name: "#1105", Email: "creator@example.com", "Financial Status": "paid", Currency: "GBP", Subtotal: "24.99", Total: "0.00", "Discount Code": "LVLZ-FREE-TEST", "Created at": stamp(2), "Lineitem quantity": "2", "Lineitem name": "Sour Mixed Berry", Id: "2005", Source: "shopify_draft_order" }),
  row({ Name: "#1000", Email: "old@example.com", "Financial Status": "paid", Currency: "GBP", Total: "29.99", "Created at": "2026-09-01 12:00:00 +0100", "Lineitem quantity": "1", "Lineitem name": "Sour Mixed Berry", Id: "1999" }),
  row({ Name: "#1001", Email: "z@example.com", "Financial Status": "paid", Total: "47.98", "Created at": stamp(0), "Lineitem quantity": "2", "Lineitem name": "Sour Mixed Berry", Id: "1001" }),
].join("\r\n") + "\r\n";
const parsed = ordersFromCsv(csv);
const p1 = parsed.orders.find((o) => o.id === "2001");
ok(parsed.orders.length === 5 && parsed.skipped.unpaid === 1 && parsed.skipped.test === 1, `CSV: 5 paid orders read, 1 unpaid + 1 test skipped (got ${parsed.orders.length})`);
ok(p1 && p1.total === 3998 && p1.items.length === 2 && p1.codes[0] === "LVLZNSAUSAGE20" && p1.sid === s1.sid, "CSV: totals, both line items, code and visit IDs from Note Attributes");
ok(!JSON.stringify(parsed).match(/secret person|private road|example\.com/i), "CSV: no names, addresses or emails leave the browser");
ok(parsed.orders.find((o) => o.id === "2004").returning === 1 && p1.returning === 0, "CSV: same email's later order counts as repeat");
let threw = ""; try { ordersFromCsv("a,b\n1,2"); } catch (e) { threw = e.message; }
ok(/Shopify orders export/.test(threw), "CSV: a different file gets a clear error");

const before = await (await call("data?days=30", { csrf: g.csrf })).json();
ok((await call("import-orders", { method: "POST", body: { orders: parsed.orders } })).status === 403, "upload without CSRF token refused (403)");
const bad = await (await call("import-orders", { method: "POST", body: { orders: [{ id: "abc", ts: 1 }, { id: "5", ts: now + 9e9 }] }, csrf: g.csrf })).json();
ok(bad.imported === 0 && bad.rejected === 2, "server rejects orders with a bad ID or date");
const up = await (await call("import-orders", { method: "POST", body: { orders: parsed.orders }, csrf: g.csrf })).json();
ok(up.imported === 4 && up.early === 1 && !up.days.some((d) => d < "2026-10-16") && up.days.includes(day(now - 3 * 864e5)) && up.days.includes(day(now)), "upload stores the orders and lists their days");
ok((await call("rebuild", { method: "POST", body: { days: up.days } })).status === 403, "rebuild without CSRF token refused (403)");
const rb = await (await call("rebuild", { method: "POST", body: { days: up.days }, csrf: g.csrf })).json();
ok(rb.left.length === 0 && rb.done.length === up.days.length, "rebuild does every day it was given");
await (await call("import-orders", { method: "POST", body: { orders: parsed.orders }, csrf: g.csrf })).json();
await call("rebuild", { method: "POST", body: { days: up.days }, csrf: g.csrf });
const after = await (await call("data?days=30", { csrf: g.csrf })).json();
const ao = after.totals.orders, bo = before.totals.orders;
ok(ao.n === bo.n + 2, `uploading twice, and the webhook's order 1001, never count twice (${bo.n} → ${ao.n})`);
ok(ao.free === (bo.free || 0) + 1 && ao.freeItems["Sour Mixed Berry"] === 2 && ao.codes["LVLZ-FREE-TEST"].f === 1 && ao.codes["LVLZ-FREE-TEST"].n === 0, "£0 order counted as a free order (with its code and pouches), not as an order");
ok(ao.items["Sour Mixed Berry"] === (bo.items["Sour Mixed Berry"] || 0) + 1, "free pouches kept out of the sold items");
const year = await (await call("data?days=365", { csrf: g.csrf })).json();
ok(year.from === "2026-10-16" && year.series[0].day === "2026-10-16" && year.launch === "2026-10-16", "12-month view starts at the new site's launch (16 Oct)");
const demoYear = await (await call("data?days=365&demo=1", { csrf: g.csrf })).json();
ok(demoYear.series.length === 365, "demo data still shows the full range");
ok(ao.r === bo.r + 3998 + 2499, "revenue adds the uploaded totals");
ok(ao.codes.LVLZNSAUSAGE20 && ao.codes.LVLZNSAUSAGE20.n === 1, "discount code counted (upper case)");
ok(ao.returning === (bo.returning || 0) + 1, "repeat customer counted");

const out = await call("logout", { method: "POST", csrf: g.csrf });
ok(out.status === 200 && !jar["__Host-lz_adm"], "logout clears the session cookie");
for (let i = 0; i < 5; i++) await call("login", { method: "POST", body: { password: "bad" + i }, csrf: (await (await call("session")).json()).csrf });
const locked = await call("login", { method: "POST", body: { password: PASSWORD, code: auth.totp(process.env.ADMIN_TOTP_SECRET, step + 1) }, csrf: (await (await call("session")).json()).csrf });
ok(locked.status === 429, "locked for 15 minutes after 5 wrong attempts (429)");

rmSync(dir, { recursive: true, force: true });
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

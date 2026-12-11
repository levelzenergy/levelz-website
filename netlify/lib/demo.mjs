/* Demo data for the dashboard ("Demo data" switch in /admin/): made-up visits
   on the real site pages, buttons, sections and creators, run through the same
   summary code as real data (rollup.mjs summarise). Nothing is stored, and the
   real analytics are never touched. The same day always gives the same
   numbers, so it reads like a real, steady account. Rates are set to be
   typical for a small UK online shop (about 2% of visits buying). */
import { summarise } from "./rollup.mjs";
import { ukDay, addDays } from "./days.mjs";

const POSTS = [
  ["are-energy-gummies-safe-for-adults", 9], ["best-energy-gummies-for-gaming-2026", 8], ["best-no-crash-energy-gummies-gaming", 7],
  ["l-theanine-and-caffeine-for-gamers", 6], ["how-long-do-energy-gummies-take-to-work", 6], ["how-much-caffeine-should-gamers-have", 5],
  ["energy-gummies-vs-energy-drinks-for-gaming", 5], ["energy-gummies-for-streamers", 4], ["gaming-energy-gummies-buyers-guide", 4],
  ["what-is-lions-mane-gaming-focus", 3], ["best-low-sugar-energy-gaming-2026", 3], ["energy-gummies-vs-energy-shots", 2],
  ["energy-gummies-vs-energy-powder-tubs", 2], ["energy-gummies-vs-powder-tub-brands", 1], ["vegan-gluten-free-energy-gaming", 1],
  ["ready-to-eat-vs-mix-it-yourself-gaming-energy", 1],
].map(([s, w]) => [`/blog/${s}/`, w]);
const CREATORS = ["abicoops", "tobiasdafirst", "trisp", "lilgoona", "depthplayscod", "northernsausage", "faizye", "stingzy"];
const SECTIONS = {
  "/": ["shop", "flavours", "arcade", "powerups", "crew", "creators", "blog", "squad"],
  "/gummies": ["phero", "inside", "facts", "how", "guides"],
  post: ["about-author", "shop-the-gummies", "related"],
};
const STEPS = ["checkout_started", "checkout_contact_info_submitted", "checkout_address_info_submitted", "checkout_shipping_info_submitted", "payment_info_submitted", "checkout_completed"];
/* chance of moving on from each checkout step to the next */
const STEP_ON = [0.86, 0.9, 0.9, 0.86, 0.88];
const PRICE = 2499;

function rng(seedText) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let x = h >>> 0 || 1;
  return () => ((x = (x * 48271) % 2147483647) / 2147483647);
}

function makeDay(day, uk) {
  const r = rng("levelz-demo-" + day);
  const pick = (list) => { let t = r() * list.reduce((a, [, w]) => a + w, 0); for (const [v, w] of list) if ((t -= w) <= 0) return v; return list[0][0]; };
  const id = () => Math.floor(r() * 36 ** 10).toString(36).padStart(10, "0") + Math.floor(r() * 36 ** 10).toString(36).padStart(10, "0");
  const dow = new Date(day + "T12:00:00Z").getUTCDay();
  const age = Math.max(0, Math.round((Date.parse(day) - Date.parse("2026-06-01")) / 864e5));
  let visits = Math.round((48 + age * 0.25) * (dow === 0 || dow === 6 ? 1.25 : 1) * (0.8 + r() * 0.4));
  /* 00:30–23:00 UTC stays inside the UK day in both GMT and BST */
  const start = Date.parse(day + "T00:30:00Z");
  const today = ukDay();
  let latest = Infinity;
  if (day === today) { const done = (Date.now() - start) / 864e5; visits = Math.round(visits * Math.max(0.05, Math.min(1, done))); latest = Date.now() - 60e3; }
  const pvs = [], cos = [], ords = [];

  for (let v = 0; v < visits; v++) {
    const sid = id(), vid = id();
    const dev = pick([["mobile", 66], ["desktop", 28], ["tablet", 6]]);
    const src = pick([["google", 30], ["direct", 18], ["tiktok", 12], ["instagram", 10], ["creator", 8], ["google-ads", 5], ["chatgpt", 4], ["bing", 4], ["tiktok-ads", 3], ["email", 2], ["discord", 2], ["perplexity", 1], ["reddit", 1]]);
    const creator = src === "creator" ? CREATORS[Math.floor(r() * CREATORS.length)] : "";
    const entryInfo = {
      google: { ref: "www.google.com/" }, bing: { ref: "www.bing.com/" }, direct: {}, tiktok: { ref: "www.tiktok.com/" }, instagram: { ref: "l.instagram.com/" },
      chatgpt: { utm: { source: "chatgpt.com" } }, perplexity: { ref: "www.perplexity.ai/" }, reddit: { ref: "www.reddit.com/r/ukgaming/" }, discord: { ref: "discord.com/" },
      creator: { utm: { source: pick([["tiktok", 3], ["instagram", 2], ["twitch", 1]]), medium: "creator", campaign: creator } },
      "google-ads": { click: ["gclid"] }, "tiktok-ads": { click: ["ttclid"] }, email: { utm: { source: "newsletter", medium: "email", campaign: "restock" } },
    }[src];
    const land = ["google", "bing", "chatgpt", "perplexity", "reddit"].includes(src) ? pick([...POSTS, ["/", 10], ["/gummies", 8], ["/faq", 2]])
      : ["google-ads", "tiktok-ads", "email"].includes(src) ? "/gummies"
      : src === "creator" ? pick([["/", 3], ["/gummies", 4], [`/creators/${creator}/`, 3]])
      : src === "direct" ? pick([["/", 8], ["/gummies", 3], ["/blog/", 1]]) : pick([["/", 6], ["/gummies", 3]]);
    let os = "windows", br = "chrome";
    if (dev === "desktop") [os, br] = pick([[["windows", "chrome"], 5], [["macos", "safari"], 3], [["windows", "edge"], 2], [["macos", "chrome"], 1]]);
    else if (dev === "tablet") [os, br] = pick([[["ios", "safari"], 4], [["android", "chrome"], 1]]);
    else {
      os = r() < 0.58 ? "ios" : "android";
      if ((src === "instagram" || (src === "creator" && entryInfo.utm.source === "instagram")) && r() < 0.7) br = "instagram-app";
      else if ((src === "tiktok" || src === "tiktok-ads" || (src === "creator" && entryInfo.utm.source === "tiktok")) && r() < 0.7) br = "tiktok-app";
      else br = os === "ios" ? (r() < 0.85 ? "safari" : "chrome") : (r() < 0.75 ? "chrome" : "samsung");
    }
    /* how likely this visit is to add to basket */
    let intent = 1;
    if (dev === "mobile") intent *= 0.8;
    if (br.endsWith("-app")) intent *= 0.6;
    if (src === "creator") intent *= 1.5;
    if (src === "email") intent *= 2.2;
    if (src === "google-ads") intent *= 1.2;
    if (land === "/blog/are-energy-gummies-safe-for-adults/" || land === "/blog/best-no-crash-energy-gummies-gaming/") intent *= 1.3;
    const returning = r() < 0.06;
    const geo = pick([["GB", 82], ["US", 7], ["IE", 4], ["DE", 3], ["IN", 2], ["NL", 2]]);
    if (returning) intent *= 2;

    /* the pages of the visit */
    const pages = [land];
    for (let i = 0; i < 5; i++) {
      const at = pages[pages.length - 1];
      const next = at.startsWith("/blog/") && at !== "/blog/" ? pick([["/gummies", 30], [pick(POSTS), 15], ["/blog/", 10], ["/", 10], [null, 35]])
        : at === "/" ? pick([["/gummies", 35], ["/blog/", 8], ["/about", 5], ["/faq", 5], [null, 47]])
        : at === "/gummies" ? pick([["/faq", 8], ["/shipping", 6], ["/", 6], [null, 80]])
        : at === "/blog/" ? pick([[pick(POSTS), 50], ["/gummies", 15], [null, 35]])
        : at.startsWith("/creators/") ? pick([["/gummies", 40], ["/", 20], [null, 40]])
        : pick([["/gummies", 25], ["/", 15], [null, 60]]);
      if (!next) break;
      pages.push(next);
    }
    const sawProduct = pages.includes("/gummies");
    const addChance = (sawProduct ? 0.105 : 0.022) * intent;
    const added = r() < addChance;
    /* product page buyers: Add to basket, Buy it now (straight to checkout) or Shop Pay */
    const route = added && sawProduct ? pick([["product-add", 80], ["product-buynow", 14], ["product-shoppay", 6]]) : "product-add";
    const direct = route !== "product-add";
    const checkout = added && (direct ? r() < 0.9 : r() < 0.62);
    let reached = -1;
    if (checkout) { reached = 0; while (reached < 5 && r() < STEP_ON[reached]) reached++; }
    const paid = reached === 5;
    const played = pages.includes("/") && r() < 0.12;
    const q = pick([[1, 70], [2, 22], [3, 8]]);
    const fl = r() < 0.55 ? "berry" : "tropical";
    const bounce = pages.length === 1 && !added && r() < 0.68;

    let t = start + Math.floor(r() * 864e5 * 0.9);
    if (t > latest) t = Math.max(start, latest - Math.floor(r() * 3600e3));
    const addPage = !added ? -1 : sawProduct && (direct || r() < 0.8) ? pages.lastIndexOf("/gummies") : Math.floor(r() * pages.length);
    pages.forEach((p, i) => {
      const last = i === pages.length - 1;
      const kind = p === "/" ? "/" : p === "/gummies" ? "/gummies" : p.startsWith("/blog/") && p !== "/blog/" ? "post" : null;
      const deep = paid ? 1.15 : added ? 1.05 : 1;
      const sec = kind ? SECTIONS[kind].filter((_, x) => r() < Math.min(1, deep * (1 - x * (kind === "/" ? 0.1 : 0.14)))) : [];
      const ev = [];
      const e = (ms, k, d = 0) => ev.push([ms, k, d]);
      if (p === "/" && r() < 0.16) e(4000, "click", { at: "hero-shop-now", h: "/gummies" });
      if (p === "/" && r() < 0.05) e(5000, "click", { at: "hero-play", h: "/" });
      if (p !== "/gummies" && r() < 0.1) e(6000, "click", { at: "header:shop-gummies", h: "/gummies" });
      if (r() < 0.05) e(7000, "click", { at: "header:blog", h: "/blog/" });
      if (r() < 0.04) e(7000, "click", { at: "header:play", h: "/" });
      if (r() < 0.025) e(7000, "click", { at: "header:crew", h: "/" });
      if (r() < 0.02) e(7000, "click", { at: "header:contact", h: "/contact" });
      if (r() < 0.03) e(9000, "click", { at: "footer:faq", h: "/faq" });
      if (r() < 0.02) e(9000, "click", { at: "footer:shipping-returns", h: "/shipping" });
      if (r() < 0.01) e(9000, "out", { at: "footer:levelz-energy-on-tiktok-opens-in-a-new-tab", h: "www.tiktok.com" });
      if (p === "/gummies" && r() < 0.3) e(8000, "flav", { f: fl });
      if (p === "/gummies" && r() < 0.15) e(9000, "qty", { d: 1 });
      if (p === "/" && played) { e(15000, "game"); e(60000, "gameover", { s: Math.floor(r() * r() * 45) }); }
      if (p === "/" && dev === "mobile" && r() < 0.06) e(3000, "dead", { at: "shop:sour-tropical-fruit-gummies" });
      if (p === "/gummies" && r() < 0.07) e(5000, "dead", { at: "phero:sour-mixed-berry-front-of-pouch" });
      if (p === "/" && r() < 0.025) e(11000, "dead", { at: "flavours:sour-mixed-berry-gummies-pouch" });
      if (p === "/" && played && dev === "mobile" && r() < 0.15) e(16000, "rage", { at: "arcade:start" });
      if (r() < 0.006) e(12000, "rage", { at: "header:basket" });
      if (p === "/gummies" && r() < 0.008) e(12000, "rage", { at: "product-add" });
      if (i === addPage && direct) {
        if (route === "product-shoppay") e(20000, "shoppay", { at: route });
        e(20000, "checkout", { at: route });
      } else if (i === addPage) {
        const at = p === "/gummies" ? "product-add" : p === "/" ? (r() < 0.85 ? "flavour-card" : "crew-pick") : "blog-shop-card";
        e(20000, "add", { at, f: fl, q, b: q === 1 ? "single" : q === 2 ? "double" : "triple" });
        if (checkout && !last) e(26000, "checkout", { at: "basket-checkout", n: q });
      }
      if (checkout && last && !ev.some((x) => x[1] === "checkout")) e(30000, "checkout", { at: "basket-checkout", n: q });
      if (p === "/" && r() < 0.015) e(40000, "signup");
      const inBasket = added && !direct && i >= addPage;
      t += 30e3 + Math.floor(r() * 150e3);
      pvs.push({
        pv: id(), sid, vid, nv: returning ? 0 : 1, entry: i === 0 ? 1 : 0, n: i + 1, path: p,
        ref: i === 0 ? entryInfo.ref || "" : "", utm: i === 0 ? entryInfo.utm || {} : {}, click: i === 0 ? entryInfo.click || [] : [],
        dev, os, br, w: dev === "mobile" ? 390 : dev === "tablet" ? 820 : 1440, ts: Math.min(t, latest),
        eng: bounce ? 2000 + Math.floor(r() * 7000) : 12000 + Math.floor(r() * (kind === "post" ? 160e3 : 90e3)),
        scroll: bounce ? Math.floor(r() * 25) : Math.floor(20 + r() * 80), sec: bounce ? sec.slice(0, 1) : sec, ev: bounce ? [] : ev,
        b0: returning && r() < 0.6 ? 1 : 0, b: { n: inBasket ? q : 0, v: inBasket ? q * PRICE : 0 }, geo, hi: 1,
      });
    });
    if (reached >= 0) for (let k = 0; k <= reached; k++) cos.push({ e: STEPS[k], token: sid, sid, vid, v: q * PRICE, ts: t });
    if (paid) {
      const code = src === "creator" && r() < 0.7 ? creator.toUpperCase().slice(0, 10) + "10" : r() < 0.12 ? "SQUAD10" : "";
      const total = Math.round(q * PRICE * (code ? 0.9 : 1));
      ords.push({ id: sid, ts: Math.min(t + 240e3, latest), sid, vid, total, subtotal: q * PRICE, currency: "GBP", codes: code ? [code] : [], items: [{ v: fl, t: fl === "berry" ? "Sour Mixed Berry" : "Sour Tropical Fruit", q }], returning: returning ? 1 : 0, source: "web" });
    }
  }
  /* a few link previews and bots, which the summary leaves out */
  for (let b = 0; b < Math.round(visits * 0.04); b++) {
    const sid = id();
    pvs.push({ pv: id(), sid, vid: id(), nv: 1, entry: 1, n: 1, path: "/", ref: "", utm: {}, click: [], dev: "desktop", os: "linux", br: "chrome", w: 1280, ts: Math.min(start + Math.floor(r() * 864e5 * 0.9), latest), eng: 1000, scroll: 0, sec: [], ev: [], b0: 0, b: { n: 0, v: 0 }, geo: "US", hi: 0 });
  }
  return summarise(day, pvs, cos, ords, { uk });
}

const cache = new Map();
export function demoDay(day, uk = false) {
  const key = (day === ukDay() ? day + ":" + new Date().getUTCHours() : day) + (uk ? ":uk" : "");
  if (!cache.has(key)) { if (cache.size > 1800) cache.clear(); cache.set(key, makeDay(day, uk)); }
  return cache.get(key);
}
export const demoDays = (list, uk = false) => list.map((d) => demoDay(d, uk));
export { addDays };

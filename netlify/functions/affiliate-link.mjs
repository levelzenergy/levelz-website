/* UpPromote creator short links, e.g. levelzenergy.co.uk/cloudplays
   UpPromote makes each short link as a Shopify URL redirect
   (/cloudplays -> /?sca_ref=...). The domain now points at Netlify, so Shopify
   never sees the request. This runs for any one-word address that isn't a real
   page (last rule in netlify.toml): it asks Shopify whether that slug is a
   redirect, and if it lands on an affiliate link (?sca_ref=) sends the visitor
   there on this site. Anything else gets the normal 404 page.
   New UpPromote links work straight away: nothing to add here or in Netlify.
   No `config.path` on purpose: it must only be reached through the rewrite, so
   real pages and earlier redirect rules always come first. */

const SHOP = process.env.SHOPIFY_STORE_DOMAIN || "cmr4st-qf.myshopify.com";
const SLUG = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

const notFound = async (origin) => {
  let html = "<h1>Page not found</h1>";
  try {
    const r = await fetch(`${origin}/404.html`);
    if (r.ok) html = await r.text();
  } catch {}
  return new Response(html, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
};

export default async (req) => {
  const url = new URL(req.url);
  const slug = (url.searchParams.get("slug") || url.pathname.split("/").filter(Boolean).pop() || "").trim();
  if (!SLUG.test(slug)) return notFound(url.origin);

  let target;
  try {
    const r = await fetch(`https://${SHOP}/${encodeURIComponent(slug)}`, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(4000),
    });
    const loc = r.status >= 300 && r.status < 400 && r.headers.get("location");
    if (loc) target = new URL(loc, `https://${SHOP}`);
  } catch {}

  /* Only follow affiliate links, and always onto this site (never Shopify's own
     storefront, never anywhere else). */
  if (!target || !target.searchParams.get("sca_ref")) return notFound(url.origin);

  /* Creator links land on the shop page, not the home page: visits that start
     on /gummies convert several times better (first-party analytics, Dec 2026). */
  const path = target.pathname === "/" || target.pathname === "" ? "/gummies" : target.pathname;
  const dest = new URL(path + target.search, url.origin);
  /* Keep any extra tags on the creator's link (utm_source etc.). */
  for (const [k, v] of url.searchParams) if (k !== "slug" && !dest.searchParams.has(k)) dest.searchParams.set(k, v);

  return new Response(null, { status: 302, headers: { Location: dest.toString(), "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
};

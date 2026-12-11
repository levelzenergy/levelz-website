/* Brand portal export for brand.levelzenergy.co.uk (static files on the
   CloudPanel / nginx host, behind Cloudflare).
   Run in the repo root:  npm run brand:export   (production build, then export)
   Output: brand-export/ — upload EVERYTHING inside it to the subdomain's
   web root. The server rules (noindex header, caching, old PHP redirects) live
   in the nginx vhost, not in the files: see scripts/brand-nginx.conf.

   What it does to the built portal (.cache/brand-build/brand/):
   - puts the portal at the root: /brand/press/ -> /press/, the ZIP at /levelz-brand-assets-all.zip
   - copies only the CSS, JS, fonts and images the portal actually uses
   - links to the rest of the new site (shop, blog, FAQ…) go to the current
     live https://levelzenergy.co.uk/ instead, so the new website stays private;
     the new site's main menu, basket and footer links are hidden
   - no analytics (js/track.js is replaced by an empty stub) and no cookie
     banner: nothing non-essential runs on the portal
   - stamps a new ?v= on every script, stylesheet and script import
   Re-run and re-upload whenever the portal changes. */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const V2 = fileURLToPath(new URL("..", import.meta.url));
/* the production build to export from (npm run brand:export builds it into .cache/brand-build) */
const SITE = path.resolve(V2, process.argv[2] || "_site");
const SRC = path.join(SITE, "brand");
const OUT = path.join(V2, "brand-export");
const LIVE = "https://levelzenergy.co.uk/";
const PORTAL = "https://brand.levelzenergy.co.uk/";
/* A fresh version on every export, so browsers and Cloudflare never keep an
   old script or style (or a "not found" saved mid-upload): every upload gets
   new addresses, including the scripts' imports of each other. */
const STAMP = Date.now().toString(36);
const SHARED = /^\/(css|js|assets|img)\/|^\/(apple-touch-icon\.png|site\.webmanifest|favicon[^/]*|icon-\d+\.png)$/;

const need = new Set();          /* site files the portal uses, e.g. /css/site.css */
const sentLive = new Map();      /* site page -> how many times linked (now to the live site) */
const clean = (u) => u.split(/[?#]/)[0];

function mapUrl(u) {
  if (!u) return u;
  if (u.startsWith("https://levelzenergy.co.uk/brand/")) return PORTAL + u.slice("https://levelzenergy.co.uk/brand/".length);
  if (!u.startsWith("/") || u.startsWith("//")) return u;
  if (u === "/brand" || u.startsWith("/brand/") || u.startsWith("/brand?") || u.startsWith("/brand#")) return u.replace(/^\/brand\/?/, "/");
  if (SHARED.test(clean(u))) { need.add(clean(u)); return u; }
  sentLive.set(clean(u), (sentLive.get(clean(u)) || 0) + 1);
  return LIVE;
}
const mapSrcset = (v) => v.split(",").map((part) => { const [u, ...rest] = part.trim().split(/\s+/); return [mapUrl(u), ...rest].join(" "); }).join(", ");
const mapCssUrls = (text) => text.replace(/url\((['"]?)([^)'"]+)\1\)/g, (m, q, u) => `url(${q}${mapUrl(u)}${q})`);

function transformHtml(html) {
  html = html.replace(/\s(href|src|srcset|action|poster|data-[\w-]+)="([^"]*)"/g, (m, attr, val) =>
    ` ${attr}="${attr === "srcset" ? mapSrcset(val) : val.startsWith("/") || val.startsWith("https://levelzenergy.co.uk/brand/") ? mapUrl(val) : val}"`);
  html = html.replace(/\scontent="https:\/\/levelzenergy\.co\.uk\/brand\/([^"]*)"/g, (m, rest) => ` content="${PORTAL}${rest}"`);
  html = html.replace(/style="([^"]*url\([^"]*)"/g, (m, css) => `style="${mapCssUrls(css)}"`);
  /* no cookie banner: nothing non-essential runs here */
  html = html.replace(/<script[^>]*src="\/js\/consent\.js[^"]*"[^>]*><\/script>\s*/g, "");
  html = html.replace(/(\/(?:js|css)\/[\w.-]+\.(?:js|css))(\?v=[\w-]+)?"/g, `$1?v=${STAMP}"`);
  html = html.replace("</head>", `<link rel="stylesheet" href="/export.css?v=${STAMP}">\n</head>`);
  return html;
}

const EXPORT_CSS = `/* brand.levelzenergy.co.uk only: hide the new website's menu, basket,
   narrator and footer links (they belong to the main site). */
.hud__nav,.hud__cart,.hud__account,.drawer,[data-cart-scrim],.narr,.foot__links{display:none!important}
.hud__burger{margin-left:auto}
`;
const TRACK_STUB = `/* Brand portal export: no analytics on brand.levelzenergy.co.uk. */
export const ids = () => null;
export function track() {}
export function fail() {}
`;
const README = `LEVELZ BRAND PORTAL — upload to brand.levelzenergy.co.uk
==========================================================

1. First time only: in CloudPanel, Sites > brand.levelzenergy.co.uk > Vhost,
   replace the first server { } block with the one in
   scripts/brand-nginx.conf, and save. It serves the portal straight from
   disk, keeps every page, image and the ZIP out of search engines, and
   redirects old links like /assets.php.
2. Upload EVERYTHING in this folder to the subdomain's web root (overwrite).
   The old PHP portal files can be deleted once backed up.
3. Cloudflare: Caching > Configuration > Purge Everything.
4. Check: https://brand.levelzenergy.co.uk/assets/ shows the agreement, and
   Accept & Continue opens the portal; Download full pack downloads the ZIP.

Updating later: re-run \`npm run brand:export\`, upload the whole folder
again (overwrite), then purge Cloudflare. Every export uses new script and
style addresses, so nobody gets an old version.

Links to the shop, blog and other site pages go to the live
https://levelzenergy.co.uk/ home page until the new site launches.
The server never shows this file (the vhost blocks it).
`;

async function copy(from, to) { await fs.mkdir(path.dirname(to), { recursive: true }); await fs.copyFile(from, to); }
async function walk(dir) {
  const out = [];
  for (const it of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, it.name);
    if (it.isDirectory()) out.push(...(await walk(p))); else out.push(p);
  }
  return out;
}

try { await fs.access(path.join(SRC, "index.html")); } catch { console.error(`No built portal at ${SRC}. Use \`npm run brand:export\`.`); process.exit(1); }
/* the dev server's on-the-fly image URLs only work while it runs */
if ((await fs.readFile(path.join(SRC, "index.html"), "utf8")).includes("/.11ty/image/")) { console.error("That build is from the dev server (temporary image URLs). Use `npm run brand:export`, which makes a production build."); process.exit(1); }
await fs.rm(OUT, { recursive: true, force: true });

/* 1. the portal itself, moved to the root */
let pages = 0, files = 0;
for (const file of await walk(SRC)) {
  const rel = path.relative(SRC, file);
  const dest = path.join(OUT, rel);
  if (file.endsWith(".html")) {
    await fs.mkdir(path.dirname(dest), { recursive: true });
    await fs.writeFile(dest, transformHtml(await fs.readFile(file, "utf8")));
    pages++;
  } else { await copy(file, dest); files++; }
}

/* 2. the shared site files it uses (CSS first: it points at fonts and images) */
const js = new Set();
for (const u of [...need]) if (u.startsWith("/js/")) js.add(u);
/* follow JS imports so every module the portal loads comes along */
for (const u of [...js]) {
  const text = await fs.readFile(path.join(SITE, u), "utf8").catch(() => "");
  for (const m of text.matchAll(/from\s+['"]\.\/([\w.-]+\.js)(?:\?v=[\w-]+)?['"]|import\s+['"]\.\/([\w.-]+\.js)(?:\?v=[\w-]+)?['"]/g)) {
    const dep = "/js/" + (m[1] || m[2]);
    if (!js.has(dep)) { js.add(dep); need.add(dep); }
  }
}
for (const u of [...need]) {
  const from = path.join(SITE, u), to = path.join(OUT, u);
  if (u === "/js/track.js") { await fs.mkdir(path.dirname(to), { recursive: true }); await fs.writeFile(to, TRACK_STUB); continue; }
  if (u.endsWith(".css")) {
    const css = mapCssUrls(await fs.readFile(from, "utf8"));
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.writeFile(to, css);
    continue;
  }
  if (u.endsWith(".js")) {
    const text = (await fs.readFile(from, "utf8"))
      .replace(/(['"`])\/brand\//g, "$1/")
      .replace(/((?:from|import)\s*['"]\.\/[\w.-]+\.js)(?:\?v=[\w-]+)?(['"])/g, `$1?v=${STAMP}$2`);
    await fs.mkdir(path.dirname(to), { recursive: true });
    await fs.writeFile(to, text);
    continue;
  }
  if (u.endsWith(".webmanifest")) {
    const text = await fs.readFile(from, "utf8").catch(() => "");
    for (const m of text.matchAll(/"src"\s*:\s*"(\/[^"]+)"/g)) await copy(path.join(SITE, m[1]), path.join(OUT, m[1])).catch(() => {});
  }
  await copy(from, to).catch(() => console.warn("  missing: " + u));
}
/* files found while copying the CSS (fonts, background tiles) */
for (const u of [...need]) if (!(await fs.access(path.join(OUT, u)).then(() => true).catch(() => false))) await copy(path.join(SITE, u), path.join(OUT, u)).catch(() => console.warn("  missing: " + u));

await fs.writeFile(path.join(OUT, "export.css"), EXPORT_CSS);
await fs.writeFile(path.join(OUT, "README-UPLOAD.txt"), README);

const total = (await walk(OUT)).length;
const bytes = (await Promise.all((await walk(OUT)).map((f) => fs.stat(f).then((s) => s.size)))).reduce((a, b) => a + b, 0);
console.log(`Brand portal exported to brand-export/: ${pages} pages, ${total} files, ${(bytes / 1048576).toFixed(1)} MB (version ${STAMP}).`);
console.log(`Links to new-site pages now go to ${LIVE}: ${[...sentLive.keys()].sort().join(", ") || "none"}`);
console.log("Upload everything inside it to brand.levelzenergy.co.uk, then purge Cloudflare. Server rules: scripts/brand-nginx.conf. See README-UPLOAD.txt.");

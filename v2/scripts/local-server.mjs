/* Local preview of the site WITH the analytics functions (no Netlify CLI needed).
   Serves the built site from _site/ (run `npm run dev` or `npm run build` first)
   and runs /api/t, /api/t/checkout, /api/admin/* and /api/shopify/orders
   against a local folder instead of Netlify Blobs (.cache/local-blobs).
     node scripts/local-server.mjs          http://localhost:8095
   For made-up numbers, use the dashboard's "Demo data" switch.
   Local admin password (no 2FA locally): levelz-local-dev */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT || 8095);
const V2 = fileURLToPath(new URL("..", import.meta.url));
const ROOT = path.join(V2, "_site");
process.env.LZ_LOCAL_BLOBS = path.join(V2, ".cache/local-blobs");
process.env.ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "local-dev-only-secret-not-for-production-0123456789";
const auth = await import("../netlify/lib/auth.mjs");
process.env.ADMIN_PASSWORD_HASH = await auth.hashPassword("levelz-local-dev");
delete process.env.ADMIN_TOTP_SECRET;

const handlers = [
  [/^\/api\/t(\/checkout)?$/, (await import("../netlify/functions/t.mjs")).default],
  [/^\/api\/admin\//, (await import("../netlify/functions/admin.mjs")).default],
  [/^\/api\/shopify\/orders$/, (await import("../netlify/functions/shopify-orders.mjs")).default],
];
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".gif": "image/gif", ".jpg": "image/jpeg" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const h = handlers.find(([re]) => re.test(url.pathname));
  if (h) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks);
    /* The functions expect HTTPS (for the __Host- cookies); pretend we're on it. */
    const headers = { ...req.headers };
    if (headers.origin) headers.origin = headers.origin.replace(/^http:/, "https:");
    const r = await h[1](new Request("https://localhost:" + PORT + url.pathname + url.search, { method: req.method, headers, body }), { ip: "127.0.0.1", geo: { country: { code: "GB" } } });
    const out = { "content-type": r.headers.get("content-type") || "application/json" };
    const cookies = r.headers.getSetCookie();
    if (cookies.length) out["set-cookie"] = cookies;
    res.writeHead(r.status, out);
    res.end(Buffer.from(await r.arrayBuffer()));
    return;
  }
  let file = path.join(ROOT, decodeURIComponent(url.pathname));
  try { if ((await stat(file)).isDirectory()) file = path.join(file, "index.html"); } catch { if (!path.extname(file)) file += ".html"; }
  try {
    const buf = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(buf);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
  }
}).listen(PORT, () => console.log(`Local site + analytics: http://localhost:${PORT}  (admin: /admin/)`));

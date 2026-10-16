/* Private storage for the analytics: Netlify Blobs ("lz-analytics" store).
   Blobs are only readable by our functions; nothing here is on the public site.
   For local testing set LZ_LOCAL_BLOBS=<folder> and the same calls read and
   write JSON files in that folder instead. */
import { getStore } from "@netlify/blobs";
import { promises as fs } from "node:fs";
import path from "node:path";

function localStore(dir) {
  const file = (key) => path.join(dir, ...key.split("/").map(encodeURIComponent)) + ".json";
  return {
    async get(key) {
      try { return JSON.parse(await fs.readFile(file(key), "utf8")); } catch { return null; }
    },
    async setJSON(key, value) {
      await fs.mkdir(path.dirname(file(key)), { recursive: true });
      await fs.writeFile(file(key), JSON.stringify(value));
    },
    async delete(key) { await fs.rm(file(key), { force: true }); },
    async list({ prefix = "" } = {}) {
      const base = path.join(dir, ...prefix.split("/").filter(Boolean).map(encodeURIComponent));
      const out = [];
      const walk = async (d, rel) => {
        let items = [];
        try { items = await fs.readdir(d, { withFileTypes: true }); } catch { return; }
        for (const it of items) {
          const name = decodeURIComponent(it.name);
          if (it.isDirectory()) await walk(path.join(d, it.name), rel + name + "/");
          else if (name.endsWith(".json")) out.push({ key: rel + name.slice(0, -5) });
        }
      };
      await walk(base, prefix.endsWith("/") || !prefix ? prefix : prefix + "/");
      return { blobs: out };
    },
  };
}

let cached = null;
export function store() {
  if (cached) return cached;
  if (process.env.LZ_LOCAL_BLOBS) return (cached = localStore(process.env.LZ_LOCAL_BLOBS));
  const s = getStore({ name: "lz-analytics", consistency: "strong" });
  return (cached = {
    get: (key) => s.get(key, { type: "json" }),
    setJSON: (key, value) => s.setJSON(key, value),
    delete: (key) => s.delete(key),
    list: (opts) => s.list(opts),
  });
}

/* Read many keys at once, a few at a time. */
export async function getMany(keys, limit = 48) {
  const st = store();
  const out = new Array(keys.length);
  let i = 0;
  const worker = async () => { while (i < keys.length) { const n = i++; out[n] = await st.get(keys[n]).catch(() => null); } };
  await Promise.all(Array.from({ length: Math.min(limit, keys.length) }, worker));
  return out.filter(Boolean);
}

export const json = (body, status = 200, headers = {}) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...headers },
  });

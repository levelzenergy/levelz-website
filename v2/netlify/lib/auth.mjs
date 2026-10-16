/* Admin login for /admin/: one account.
   Netlify environment variables (make them with `npm run admin:setup`):
     ADMIN_PASSWORD_HASH   scrypt hash of the password (never the password)
     ADMIN_TOTP_SECRET     authenticator-app secret (base32); blank = no 2FA
     ADMIN_SESSION_SECRET  long random string that signs cookies and tokens
   Cookies are __Host- (HTTPS only, this host only), HttpOnly, SameSite=Strict.
   Every POST needs a CSRF token tied to the cookie, and a same-site Origin. */
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb);
export const SESSION_COOKIE = "__Host-lz_adm";
export const PRE_COOKIE = "__Host-lz_pre";
export const SESSION_HOURS = 8;

const b64u = (buf) => Buffer.from(buf).toString("base64url");
const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET || "";
  if (s.length < 32) throw new Error("ADMIN_SESSION_SECRET is not set");
  return s;
};
export const configured = () => !!(process.env.ADMIN_PASSWORD_HASH && (process.env.ADMIN_SESSION_SECRET || "").length >= 32);
export const totpOn = () => !!process.env.ADMIN_TOTP_SECRET;
const mac = (s) => createHmac("sha256", secret()).update(s).digest("base64url");
export const same = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
export const nonce = () => b64u(randomBytes(24));

/* ---- password ---- */
const N = 16384, R = 8, P = 1;
export async function hashPassword(pw) {
  const salt = randomBytes(16);
  const key = await scrypt(pw.normalize("NFKC"), salt, 64, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${b64u(salt)}$${b64u(key)}`;
}
export async function checkPassword(pw, stored = process.env.ADMIN_PASSWORD_HASH || "") {
  const [kind, n, r, p, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !hash) return false;
  const key = await scrypt(String(pw).normalize("NFKC"), Buffer.from(salt, "base64url"), 64, { N: +n, r: +r, p: +p, maxmem: 64 * 1024 * 1024 });
  return same(b64u(key), hash);
}

/* ---- authenticator codes (TOTP, RFC 6238: 30s, 6 digits, SHA-1) ---- */
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32(buf) {
  let bits = 0, val = 0, out = "";
  for (const b of buf) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += B32[(val << (5 - bits)) & 31];
  return out;
}
function unbase32(s) {
  const clean = s.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0, val = 0;
  const out = [];
  for (const c of clean) { val = (val << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}
export function totp(secretB32, counter) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", unbase32(secretB32)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const code = ((h.readUInt32BE(o) & 0x7fffffff) % 1e6).toString().padStart(6, "0");
  return code;
}
/* Returns the time step the code matched (one step either side allowed), or -1. */
export function checkTotp(code, secretB32 = process.env.ADMIN_TOTP_SECRET || "", now = Date.now()) {
  const c = String(code || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return -1;
  const step = Math.floor(now / 30000);
  for (const s of [step, step - 1, step + 1]) if (same(totp(secretB32, s), c)) return s;
  return -1;
}

/* ---- signed session + CSRF ---- */
export function makeSession() {
  const body = b64u(JSON.stringify({ id: nonce(), exp: Date.now() + SESSION_HOURS * 3600e3 }));
  return `${body}.${mac("s:" + body)}`;
}
export function readSession(token) {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  if (!same(mac("s:" + body), sig)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString());
    return s.exp > Date.now() ? s : null;
  } catch { return null; }
}
export const csrfFor = (id) => mac("csrf:" + id);

/* ---- cookies ---- */
export function cookies(req) {
  const out = {};
  for (const part of (req.headers.get("cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
export const setCookie = (name, value, maxAge) =>
  `${name}=${encodeURIComponent(value)}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`;

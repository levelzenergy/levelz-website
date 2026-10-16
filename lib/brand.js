/* Brand mark rule:
     "Levelz Energy"  ->  "Levelz Energy®"
     "Levelz" alone   ->  "Levelz®"   (e.g. "the Levelz® team")
   Left alone: the company's legal name "Levelz Energy Ltd", anything already
   marked, and words joined to other characters (levelzenergy.co.uk,
   @levelz_energy, levelz-energy.myshopify.com). Case is preserved (LEVELZ -> LEVELZ®). */
const WORD = /\bLevelz\b(\s+Energy\b)?(®)?/gi;

export function mark(text) {
  return String(text).replace(WORD, (m, energy, reg, offset, str) => {
    if (reg) return m;
    if (energy && /^\s+Ltd\b/i.test(str.slice(offset + m.length))) return m;
    // hostnames such as levelz-energy.myshopify.com
    if (!energy && /^-[\w-]*\.[a-z]{2,}/i.test(str.slice(offset + m.length))) return m;
    return m + "®";
  });
}

/* Apply mark() to the text of an HTML page, never to tags, attributes,
   scripts or styles. Wrap text in <!--nomark--> … <!--/nomark--> to keep it
   exactly as written (e.g. the legal trademark notice). */
export function markHtml(html) {
  const parts = String(html).split(/(<!--nomark-->[\s\S]*?<!--\/nomark-->|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)/i);
  return parts.map((p, i) => (i % 2 === 1 ? p : mark(p))).join("");
}

/* Apply mark() to every human-readable string in a data object
   (skips paths, URLs and object keys). */
export function markData(value) {
  if (typeof value === "string") return /^(\/|https?:|mailto:|#)/.test(value) ? value : mark(value);
  if (Array.isArray(value)) return value.map(markData);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, markData(v)]));
  return value;
}

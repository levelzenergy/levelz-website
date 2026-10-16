/* Where a visit came from: channel + source, from the referring site,
   campaign tags (utm_*) and ad click IDs. Order matters: AI chats before
   search (gemini.google.com), tags before referrer. */
const AI = [["chatgpt", /(^|\.)(chatgpt\.com|chat\.openai\.com)$/], ["perplexity", /(^|\.)perplexity\.ai$/], ["gemini", /^gemini\.google\.com$/], ["copilot", /(^|\.)copilot\.microsoft\.com$/], ["claude", /(^|\.)claude\.ai$/], ["deepseek", /(^|\.)deepseek\.com$/], ["meta-ai", /(^|\.)meta\.ai$/]];
const SEARCH = [["google", /(^|\.)google\.[a-z.]+$/], ["bing", /(^|\.)bing\.com$/], ["duckduckgo", /(^|\.)duckduckgo\.com$/], ["yahoo", /(^|\.)search\.yahoo\.com$/], ["ecosia", /(^|\.)ecosia\.org$/], ["brave", /^search\.brave\.com$/], ["yandex", /(^|\.)yandex\./]];
const SOCIAL = [["tiktok", /(^|\.)tiktok\.com$/], ["instagram", /(^|\.)instagram\.com$/], ["facebook", /(^|\.)(facebook\.com|fb\.com|fb\.me)$/], ["youtube", /(^|\.)(youtube\.com|youtu\.be)$/], ["x", /(^|\.)(x\.com|twitter\.com|t\.co)$/], ["reddit", /(^|\.)reddit\.com$/], ["discord", /(^|\.)(discord\.com|discordapp\.com|discord\.gg)$/], ["twitch", /(^|\.)twitch\.tv$/], ["kick", /(^|\.)kick\.com$/], ["snapchat", /(^|\.)snapchat\.com$/], ["pinterest", /(^|\.)pinterest\./], ["linkedin", /(^|\.)(linkedin\.com|lnkd\.in)$/], ["threads", /(^|\.)threads\.net$/]];
const EMAIL = /(^|\.)(mail\.google\.com|outlook\.(live|office)\.com|mail\.yahoo\.com)$/;

const match = (list, host) => (list.find(([, re]) => re.test(host)) || [])[0];
const clean = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 40);

export function classify({ ref = "", utm = {}, click = [] } = {}) {
  const host = String(ref).split("/")[0].toLowerCase().replace(/^www\./, "").replace(/^(m|l|lm)\./, "");
  const us = clean(utm.source), um = clean(utm.medium);
  /* paid clicks */
  if (click.includes("gclid") || click.includes("gbraid") || click.includes("wbraid")) return { ch: "paid", src: "google" };
  if (click.includes("msclkid")) return { ch: "paid", src: "bing" };
  if (click.includes("ttclid")) return { ch: "paid", src: "tiktok" };
  /* tagged links */
  if (us) {
    const h = us.replace(/^www\./, "");
    if (/^(cpc|ppc|paid|paidsocial|paid-social|display|ads?)$/.test(um)) return { ch: "paid", src: match(SEARCH, h) || match(SOCIAL, h) || us };
    if (um === "creator" || um === "affiliate" || um === "influencer") return { ch: "creator", src: clean(utm.campaign) || us };
    if (um === "email" || um === "newsletter") return { ch: "email", src: us };
    const ai = match(AI, h) || (["chatgpt", "perplexity", "gemini", "copilot", "claude"].includes(us) ? us : "");
    if (ai) return { ch: "ai", src: ai };
    const so = match(SOCIAL, h) || (SOCIAL.some(([n]) => n === us) ? us : "");
    if (so) return { ch: "social", src: so };
    const se = match(SEARCH, h) || (SEARCH.some(([n]) => n === us) ? us : "");
    if (se) return { ch: "search", src: se };
    return { ch: "campaign", src: us };
  }
  if (click.includes("fbclid")) return { ch: "social", src: host.includes("instagram") ? "instagram" : "facebook" };
  if (!host) return { ch: "direct", src: "direct" };
  const ai = match(AI, host);
  if (ai) return { ch: "ai", src: ai };
  const se = match(SEARCH, host);
  if (se) return { ch: "search", src: se };
  const so = match(SOCIAL, host);
  if (so) return { ch: "social", src: so };
  if (EMAIL.test(host)) return { ch: "email", src: host.split(".")[0] };
  return { ch: "referral", src: clean(host) };
}

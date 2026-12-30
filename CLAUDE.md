# Levelz Energy website — project notes

Levelz Energy® (levelzenergy.co.uk): caffeine gummies for UK gamers. Static site hosted on **Netlify**, selling through **Shopify** (headless), blog built in.
Owner works plan-first: evaluate and plan before big changes, then implement. British English throughout.

## Where things are

| Path | What |
|---|---|
| repo root | **The site.** Eleventy 3 + plain ES-module JavaScript (no React, no framework). This is what gets deployed. |
| `.claude/launch.json` | Preview servers: `site` (Eleventy, port 8080), `site-built`, `analytics-local`, `brand-export`. |

### Layout (repo root)
- `src/_data/` — **edit content here once, every page updates**:
  - `site.js` company details (address, phone, email, trademark notice), social links, footer links
  - `arcade.js` flavours, power-ups, crew, marquee text, narrator lines
  - `product.js` product page gallery, specs, actives, how-to-use, "read this bit properly" rules
  - `creators.js` the 12 creator/streamer partners (photo, bio, channel links)
  - `blogConfig.json` blog categories, authors, CTA, link targets for `{{EXT:key:text}}`
  - `shopify.js` Storefront API settings (blank until Shopify details arrive)
  - `guides.js` which blog post explains each ingredient
  - `client.js` / `thumbs.js` build the JSON the browser reads (cart, widgets)
- `src/_includes/layouts/` — `base.njk` → `arcade.njk` (header, footer, basket drawer, narrator; used by **every** page) → `page.njk` (info pages), `post.njk` (blog posts)
- `src/_includes/partials/` — `hud.njk` (header), `foot.njk`, `hero.njk`, `game.njk`, `drawer.njk`, `signup.njk`, `social.njk`, `creator-carousel.njk`, macros
- `src/css/` — joined in order by `src/css/site.11ty.js` into `/css/site.css`: fonts → tokens → arcade → components → product → pages → blog → type → responsive. Brand portal pages load `/css/site-brand.css` instead (same, plus `brand.css` before type; set by `cssBundle` in `brand.11tydata.js`). `type.css` sets the site-wide copy rules; `responsive.css` holds breakpoints.
- `src/_data/jsonld.js` — shared structured data: one Organization (`#org`), WebSite (`#website`) and the Product (SKUs = Shopify variant IDs). Pages pick them with `ld: [org, website, product]` in front matter; blog posts include `org` in their graph. Extra sameAs profiles go in `site.sameAs`.
- `src/js/` — `main.js` (header, basket drawer, narrator, forms, carousel), `store.js` (cart in localStorage), `shopify.js` (Storefront cart → checkout), `home.js`, `game.js` (Kumo game), `product.js`, `consent.js` (cookie banner)
- `src/blog/posts/*.md` — blog posts; how-to in `src/blog/README.md`
- `src/brand/` — **partner brand portal** at `/brand/` (moved from brand.levelzenergy.co.uk), styled on the Claude Design "Brand asset pack" (numbered section headers, checkerboard previews, pixel nav, toast): guidelines, assets (with the asset usage agreement gate), press kit, co-branding, showcase, legal. Content + asset lists in `src/_data/brandPortal.js`; components in `partials/brand-macros.njk`; layout `layouts/brand.njk`; styles `src/css/brand.css`; JS `src/js/brand.js` + `brand-gate.js` (head, hides the gate before paint if already accepted this session).
  - `src/brand/media/` downloadable originals (`/brand/media/`); `src/brand/partners/` showcase streamer photos (`/brand/partners/`) — **never in the ZIP, by owner decision**.
  - `lib/brandpack.js` renders on build (cached in `.cache/brand-pack`, only re-rendered when inputs change): 2000px PNGs of every vector logo, logo-on-colour 1080² SVG/PNG, banner backgrounds (7 colourways × 6 sizes, SVG/PNG) → `/brand/pack/`. Then the "Download all" ZIP (`lib/zip.js`, cached in `.cache/brand-zip`) is built from `packManifest()`: listed groups + generated files + other files in `media/` + README. ~200 files, ~30MB.
  - `eleventy.config.js` imports `brandPortal.js`, so **restart the dev server after editing it** for the pack/ZIP to update.
  - **FTP copy for brand.levelzenergy.co.uk** (temporary, so partners can use it without the new site being public): `npm run brand:export` makes a production build in `.cache/brand-build` and writes `brand-export/` (git-ignored) — portal at the root, only the CSS/JS/fonts/images it uses, links to new-site pages sent to the live `levelzenergy.co.uk` home, new-site menu/basket/footer links hidden (`export.css`), no analytics (track.js stub) or cookie banner, and `README-UPLOAD.txt`. Re-run and re-upload after portal changes. The Netlify `brand.` redirects in `netlify.toml` only matter if that DNS ever points at Netlify. Host facts (2026-10-15): CloudPanel **nginx** (+ Varnish) behind Cloudflare, so no `.htaccess`; the vhost's static rule sent `expires max` (old 404s from mid-upload got stuck in caches). Server rules now live in `scripts/brand-nginx.conf` (paste over the first server block in CloudPanel's Vhost editor): static files from disk, X-Robots-Tag noindex on everything, 7-day file caching, ZIP 1h, old `.php` redirects. Every export also stamps a new `?v=` on all scripts, styles and JS imports; purge Cloudflare after uploading.
- `netlify/functions/scores.mjs` — shared game scores (all-time record + top-ten board) at `/api/scores`, stored in Netlify Blobs
- `netlify/functions/affiliate-link.mjs` — **UpPromote creator short links** (`levelzenergy.co.uk/<name>`). UpPromote stores each link as a Shopify URL redirect, which never runs because the domain points at Netlify. The last redirect rule in `netlify.toml` (`/:slug`, status 200, no `force`, keep it last) sends any unmatched one-word path here; it asks Shopify (`SHOPIFY_STORE_DOMAIN`, default `cmr4st-qf.myshopify.com`) and, if the redirect lands on `?sca_ref=`, sends the visitor to that URL on our domain (extra utm tags kept); otherwise the normal 404 page. New UpPromote links need no action. Don't add per-creator redirect rules.
- `lib/brand.js` — adds ® automatically (see rules below)
- `netlify.toml` — build, security headers/CSP, caching, redirects from old URLs, functions dir, build cache plugin

## Commands (run in ``)
- `npm run dev` — local preview at http://localhost:8080 with live reload (no GitHub needed)
- `npm run build` — production build into `_site/` (Netlify runs this itself)
- **Restart the dev server after editing `eleventy.config.js`** — config changes aren't hot-reloaded.
- Netlify Functions (`/api/scores`) only run on Netlify or via `netlify dev`; locally the game falls back to on-device scores.

## Rules and decisions (keep to these)
- **Brand mark:** "Levelz Energy" → "Levelz Energy®", "Levelz" alone → "Levelz®". Applied automatically at build to all page text and browser data (`lib/brand.js`). Never added to "Levelz Energy Ltd", URLs, emails, @levelz_energy. Wrap text in `<!--nomark-->…<!--/nomark-->` to keep it verbatim (used for the legal trademark notice).
- **Copy:** every paragraph uses `--font-size-copy` (16px small phones → 18px) and is **white** on dark. Grey (`--text-inactive`) only for unselected / not-yet-reached states.
- **Visual WCAG (contrast) changes are out of scope** by owner decision — don't change colours for contrast. Non-visual accessibility (labels, focus, keyboard, ARIA, error messages) *is* in scope and currently passes axe on every page.
- **No eyebrow text** above headings, except: "▶ Insert coin…" in the hero, P1–P5 crew tags, blog category labels.
- **Headings** on dark backgrounds use the purple drop shadow `text-shadow:3px 3px 0 var(--levelz-purple)`.
- **Terminology:** "basket", not "cart". "Shop gummies", "Play", "1 month supply".
- **Game:** mascot is **Kumo** the panda. The game gives **no discount codes**. Players enter a nickname (no emails collected).
- **No age-gate popup** (removed deliberately). 18+ stays in copy/warnings.
- **No colour-blind mode** (removed). Arcade/Calm toggle stays; Calm pauses animations.
- **Images:** write normal `<img src="/assets/…">`; Eleventy turns it into AVIF/WebP at `eleventy:widths`. Add `eleventy:ignore` for pixel art, GIFs and tiny icons. Global `picture{display:contents}` keeps layouts identical.
- **Header:** sticky on all screens except short landscape phones. `html,body` must use `overflow-x:clip` (not `hidden`) or sticky breaks. Mobile (≤760px): logo + basket (cart icon) + hamburger; nav, social icons and Arcade/Calm live in the drop-down (`.hud__menu`, which is `display:contents` on larger screens).
- **Social icons** are the official brand assets (Discord, TikTok, Instagram) in `src/assets/icons/social/`; never hand-draw brand icons.
- **Fonts** self-hosted (`src/assets/fonts/`, SIL OFL) — don't re-add Google Fonts.
- **Internal links:** every blog post links to the shop (`{{EXT:…}}`) and to related posts (`{{POST:…}}`); main pages link into the blog. Keep doing this for new content.
- **Security:** strict CSP in `netlify.toml` (no inline scripts; `style-src 'unsafe-inline'` only for style attributes). Add any new third-party script host to the CSP.
- **Brand portal is hidden:** noindex via meta robots *and* `X-Robots-Tag` on `/brand/*` (covers images + ZIP), not in sitemap/llms.txt/collections, linked **only** from the footer ("Brand portal", `rel="nofollow"`). Don't link it anywhere else, and don't add it to robots.txt (crawlers must fetch it to see the noindex). Its Colour/Typography sections document the live tokens — keep `brandPortal.js` in step with `tokens.css`. The agreement gate's structure is fixed by owner decision; restyle only. Portal-only design exceptions (owner asked for the Claude Design look): "▶ PRESS START" pixel line in the portal header, numbered section headers and pixel sub-labels.
- **GDPR:** `consent.js` — separate Analytics/Marketing choices, equal "Reject all", versioned + timestamped consent, deletes tracking cookies on withdrawal. GA4/Pixel/UpPromote only load after consent.

## Done in session 1 (2026-10-14)
- Rebuilt the React site as Eleventy + plain JS in ``, pixel-matched, then: removed loading screen, colour-blind mode, age gate, prototype checkout, fake "code sent" newsletter message, game discount codes and game email capture.
- Speed: home 4.9MB → ~0.5MB, gummies 4.3MB → ~0.2MB; responsive AVIF/WebP, self-hosted fonts, one CSS file, no framework.
- Security headers + CSP, redirects from old `.html`/product URLs, Netlify Forms (newsletter "squad", "contact").
- Blog (16 posts) migrated from the old static generator into Eleventy and reskinned; categories, authors, pagination, RSS, sitemap, llms.txt, FAQ schema; internal linking both ways.
- Shopify Storefront API cart + checkout hand-off coded (waiting for credentials); basket persists across pages; Account link appears once `accountUrl` is set.
- GDPR consent rebuild + privacy policy rewrite (cookie table, transfers, accounts, subscriptions, affiliates).
- Accessibility: basket drawer as proper dialog, narrator (bottom-left, no timeout), game keyboard only when focused, blink stops after 4s, skip links, landmarks, labels, errors, autocomplete.
- Content/design amends: new hero (Loved-by creator carousel with pixel circles, centred main block, marquee inside first screen), new nav + logo, social icons, 18px white copy, team cards tinted, creator squad carousel + 12 creator profile pages, Kumo game copy + shared all-time score and top-ten board, contact page with form and company details, trademark notice, "Read this bit properly" cards, ® everywhere.

## Done in session 2 (2026-10-14)
- Brand portal moved from the PHP subdomain into `/brand/` and reskinned onto the site's design system (site header/footer + portal tabs). Colour and Typography guidance rewritten for the current tokens/fonts; eyebrow tags removed; loader screen and Google Fonts dropped; agreement gate kept structurally identical (now a proper modal dialog). Footer link added.

- Brand portal restyled to the Claude Design "Brand asset pack" and extended: logo on colour, PNG logos, banner backgrounds, flavour-crew characters, open pouch, gummies spill, round profile picture, quick DO/DON'T rules, pack spec, organised ZIP with README. Streamer photos removed from the ZIP.
- Logo clear space/minimum size: the portal's figures are correct (height of the "L"; 80px wide digital, 25mm print) — ignore Claude Design's "panda's ear / 32px".
- Press kit copy: removed "crash-free" and "support focus, stamina and mental performance" claims (owner decision) to match the portal's "no health promises" rule.

## Done in session 3 (2026-10-15) — mobile snags (≤760px only; desktop untouched)
- "Insert coin" line on one line (font scales to screen); hero pouches ~1.5× bigger, still side by side; falling gummy stars back on mobile (half as many, no shadow), static stars no longer squashed.
- Panda rail: no longer stretched, runs one way off the right edge and back in from the left (2.8s).
- Game: on phones, Start/tap opens a full-screen portrait view (`.is-full` on `.game__frame`, CSS-fixed; real Fullscreen API where supported, not iPhone) with BEST + Exit bar. Exit / Esc / back button close it; exiting mid-run = game over. Portrait size set in `setView()` in `game.js`; new gaps stay within 200px of the last in portrait.
- High-score names: `src/js/profanity.js` (LDNOOBW English list, CC BY 4.0, curated + UK slang; CONTAINS / WHOLE / SAFE lists). Checked in the game (error message) and in `scores.mjs` (rude name → score kept, no name; stored rude names hidden on read).

- Crew (≤560px): odd last card (Rich) centred. Crew setup/session box is a pop-up on phones (≤760px, `home.js`); inline as before on desktop.
- Creator carousel arrows are inline SVG (◀/▶ showed as emoji on iPhone); @handles wrap. Creator bios no longer shown on profile pages (owner decision); all 12 profiles are now indexable and in the sitemap.
- Home page "Read up before you level up": 3 blog cards (no-crash, are energy gummies safe, L-theanine + caffeine), picked by slug in `index.njk`.

- **First-party analytics + "Levelz HQ" dashboard (Phase 1)** at `/admin/` (hidden like the brand portal: noindex meta + `X-Robots-Tag`, not linked, not in robots.txt/sitemap). Owner decision: runs for all visitors without consent (PECR analytics exemption, DUAA 2025): never shared, no ads, no IPs, opt-out switch "Site analytics" in cookie Settings + Global Privacy Control respected. GA4/Meta/UpPromote stay opt-in. Consent version bumped to 2.
  - Browser: `src/js/track.js` (imported by `main.js`; `track(k,d)` for custom events; `data-track="…"` names a button's placement). IDs `lz-vid` (13 months) and `lz-sess` (30 min idle; a new campaign link/referrer starts a new visit).
  - Functions: `t.mjs` (`/api/t` page views, `/api/t/checkout` Shopify pixel steps), `shopify-orders.mjs` (`/api/shopify/orders`, HMAC-checked), `rollup-cron.mjs` (hourly), `admin.mjs` (`/api/admin/*`: login with scrypt password + TOTP 2FA, `__Host-` cookies, CSRF token + Origin check on every POST, lockout after 5 fails). Shared code in `netlify/lib/`.
  - Storage: Netlify Blobs store `lz-analytics` (private JSON): `pv/<day>/`, `co/<day>/`, `ord/<day>/`, `daily/<day>` summaries, `auth/`. Raw records deleted after ~13 months; daily summaries kept.
  - Dashboard: `src/admin.njk`, `src/js/admin.js`, `src/css/admin.css` (published by `admin.11ty.js`, not in site.css).
  - Also tracked: every link/button click or tap (named `section:text` or `data-track`), rage clicks (3+ in 0.8s same spot), dead clicks (taps on images/cards/pouches), device type (UA-based phone/tablet/desktop), OS, browser incl. Instagram/TikTok/Facebook in-app. Dashboard has Devices (visits + visitors split) and Frustration panels.
  - GTM-ready: `track.js` pushes GA4-style events to `window.dataLayer` (lz_page, view_item, add_to_cart, view_cart, begin_checkout, generate_lead, lz_click, lz_outbound, lz_rage_click, lz_dead_click, lz_section_view, lz_game_start/over, lz_consent). `GTM_ID` in `consent.js` loads GTM only after analytics or marketing consent; set GA4/Meta up inside GTM and leave `GA4_ID`/`PIXEL_ID` blank. CSP blocks inline scripts, so use GTM tag templates, not Custom HTML. Purchase events come from Shopify's own GA4/Meta integration (checkout is on Shopify).
  - 2FA is optional: no `ADMIN_TOTP_SECRET` = password only (currently the plan for testing). `npm run admin:setup -- --generate --no-2fa` writes `.admin-credentials.txt` (git-ignored, not published).
  - **Orders (2026-12-11):** live orders need the Shopify "Order payment" webhook + `SHOPIFY_WEBHOOK_SECRET`, checkout steps need `shopify/custom-pixel.js` as a custom pixel; neither was connected until then, so the dashboard showed 0 orders despite real sales. Webhook live since 2026-12-11 (pixel added the same day). Past orders: "Upload past orders" in the Orders & codes panel takes a Shopify orders export CSV (Orders › Export › All orders, "CSV for Excel…"), read in the browser by `src/js/shopify-csv.js` (only order ID, date, totals, codes, line items, visit IDs from Note Attributes and a repeat flag leave the browser; repeat = earlier order with the same email in the file), then `/api/admin/import-orders` (checked by `fromUpload` in `netlify/lib/orders.mjs`) + `/api/admin/rebuild`. Same key as the webhook (order ID), so re-uploading never double counts. Paid/partially refunded/refunded only; Bogus-gateway test orders skipped. (An Admin API import was built first and dropped as overkill.) **Owner decisions 2026-12-11:** the dashboard starts at the new site's launch (`LAUNCH` = 2026-10-16 in `netlify/lib/days.mjs`): real-data ranges are cut there and uploads skip older orders (old Shopify site; pre-launch records already stored are ignored, not deleted). **£0 orders** (creator samples, giveaways, and orders with a 100% discount) are "free orders": own headline tile and columns, never in orders, revenue, average order, repeat or conversion.
  - **CRO additions (2026-12-11):** Buy it now / Shop Pay presses count as "added" in the funnel and every segment, and a Buy routes panel compares Add to basket / Buy it now / Shop Pay (`routes` in the summary). Own visits: `?lz_internal=1` on any page (or logging in to `/admin/`) sets `lz-internal` in localStorage and `track.js` stops sending; `=0` undoes. Bot-like visits (no `hi` interaction flag, under 3s; older records: no events and no scroll) are left out of every summary (`botLike` in `rollup.mjs`, count in `filtered.bots`). Each day also gets `daily-uk/<day>` (first page view's geo = GB) for the dashboard's "UK only" switch; the hourly job backfills missing UK days since launch (20s budget). JS errors (`err`) and failed actions (`fail('where', err)`, used on both checkout buttons) go into an Errors panel. Change log: notes in blob `notes` (POST `/api/admin/notes`, `notes-delete`), drawn as yellow lines on the charts.
  - Tests: `npm run test:analytics` (68 checks). Local preview with functions: launch config `analytics-local` (`node scripts/local-server.mjs`, port 8095, local password in the script header).
  - **Demo data switch** in the dashboard header (`?demo=1`, `netlify/lib/demo.mjs`): made-up but realistic visits (~2.5% buying) on the real pages, buttons, sections, creators and discount codes, generated on the fly through the real `summarise()`; never stored, real data untouched, clearly bannered. Shown as a prompt when there's no real data yet. Also a "How to read this dashboard" guide at the top. Phase 2 (Search Console/Bing data, blog return, frustration signals, page speed, quest cards) and Phase 3 (A/B tests) not built.

## Done in session 4 (2026-10-16)
- Repo moved to GitHub (levelzenergy/levelz-website); site moved from `v2/` to the repo root, legacy React site removed (history only). Netlify base directory blank.
- Shopify wired in `src/_data/shopify.js`: store `levelz-energy.myshopify.com`, public Storefront token, variant IDs (berry 57204774142300, tropical 57283131867484), selling plan 692476871004 ("Deliver every month, 10% off", same plan on both). Basket to Shopify checkout tested from localhost.
- **Launch blocker:** Shopify's primary domain is still `levelzenergy.co.uk`, so every `checkoutUrl` points there. Before pointing levelzenergy.co.uk at Netlify, add `shop.levelzenergy.co.uk` in Shopify (DNS CNAME) and make it the PRIMARY domain, or checkout will land on the new site and fail.
- UpPromote: tracking method "Redirect to Shopify"; event-tracking script `https://pixel.uppromote.com/collect/v1/collect?shop=cmr4st-qf.myshopify.com` set as `UPPROMOTE_SRC` in `consent.js` (loads after marketing consent), `*.uppromote.com` allowed in the CSP. App embed enabled (2026-10-16). Auto-discount skipped (needs UpPromote Pro): customers type creator codes at Shopify checkout. If Pro is bought later, UpPromote's Auto-discount wants `upTag('event','cart_updated',{ id: cart.id })` with the new cart's ID just before checkout (in `checkoutUrl()` in `shopify.js`), plus "Grant access to cart and checkout" switched on. Redirect method sets UpPromote cookies before the banner: privacy page and banner say so; lawful basis left as a <mark> for legal review. Consent version now 3. Still to do: "Verify tracking status" in the app after launch.
- Fixed `lib/brand.js` adding ® inside hostnames like `levelz-energy.myshopify.com`.
- Squad carousel cards (home "Meet our creator squad" and each profile's "More of the squad") use tall photos from `squadImage` (`src/assets/creators/vertical/`; abicoops, depthplayscod, northernsausage, trisp still on their old `image` until tall versions arrive).
- Homepage "Loved by" carousel has its own photos (`lovedImage` in `creators.js`, files in `src/assets/creators/loved/`); other pages keep `image`. marzgaming02 and thejameslife removed everywhere (12 creators).

- **Went live 2026-10-16:** Shopify primary domain `shop.levelzenergy.co.uk` (checkout links confirmed on it), then Cloudflare DNS: apex CNAME (flattened) `apex-loadbalancer.netlify.com`, `www` CNAME `levelz.netlify.app`, both DNS only; Netlify certificate covers apex + www, www 301s to apex. Checked: home page, `/api/scores` 200, `/gummies.html` 301 to `/gummies`.
- DNS notes for later: SPF (`v=spf1 ip4:5.134.14.166 include:spf.myukcloud.com include:spf.protection.outlook.com -all`) doesn't include Google although MX is Google Workspace; Brevo DKIM records exist (likely the newsletter platform); leftover `_acme-challenge` TXT, cPanel host records (5.134.14.166) and `testing.`/`new.`/`old.`/`sign.` subdomains to review.

## Done in session 5 (2026-10-16) — SEO audit + fixes
- Audit (claude-seo): technical basics pass; gaps were product page targeting, reviews/GTINs, unsourced health posts, overlapping posts, off-site presence. Sitemap for GSC: `https://levelzenergy.co.uk/sitemap.xml`.
- GSC target keywords: "energy gummies that don't cause a crash" → `best-no-crash-energy-gummies-gaming` (kept, reworked: why crashes happen, "no sugar crash" framing); "best gummies for energy"/"best caffeine gummies" → `best-energy-gummies-for-gaming-2026` (the one ranked list); "are caffeine gummies safe" → `are-energy-gummies-safe-for-adults`; "caffeine combined with l-theanine" → `l-theanine-and-caffeine-for-gamers`. `gaming-energy-gummies-buyers-guide` is now a label-reading checklist (no ranking). `energy-gummies-vs-powder-tub-brands` merged into `energy-gummies-vs-energy-powder-tubs` (301 in `netlify.toml`).
- Health/ingredient posts cite EFSA, NHS, FSA and PubMed studies (Sources list at the end). Keep citing for new health content.
- Product page: title "Caffeine Gummies UK: Sugar-Free Energy Gummies", H1 "<flavour> caffeine gummies", own share image `/og-gummies.jpg`.
- Blog: "Updated" date shows when `modified` is later than `date`; TOC title is a `<p>` (no H2 before the H1). Authors take `fullName` and `sameAs` (LinkedIn) in `blogConfig.json`; an expert reviewer goes in `reviewers` and a post's `reviewed_by:` (shows "Reviewed by" + `reviewedBy` schema). Both blank until the owner supplies them.
- Speed: `/css/*` and `/js/*` cached for a year; every build stamps `?v=` on tags and on JS imports (`eleventy.after`), brand export handles stamped imports. `game.js` loads only when the arcade nears the screen (`home.js`). Press Start font no longer preloaded.

## Done in session 6 (2026-11-23) — Search Console review + first fixes
- GSC (6 months): 166 clicks / 8,024 impressions; blog posts sit at position 5–6 with <1% CTR (mostly AI-answer style queries); "caffeine gummies" position 12; merchant listings fell to 1 item after the move. `old.` and `new.` subdomains deleted by the owner.
- Redirects added for leftover Shopify URLs (`/pages/shipping` etc., `/checkout`, old `sitemap_*.xml`), `/creators` → `/#creators`, old blog paths on the main domain (`/guides/…`, `/authors/…`); `favicon.ico` added; sitemap `lastmod` only on posts (real dates).
- Product schema: `validFrom`, `handlingTime` (dispatch next working day), `gtin13` (berry 5070003815807, tropical 5070003815814; also `slug`/`gtin` on `arcade.flavours`), Organization on `/gummies`, WebSite `alternateName` "Levelz". Still missing: `returnShippingFeesAmount` (owner to give the return postage cost).
- **Per-flavour pages** `/gummies/sour-mixed-berry` and `/gummies/sour-tropical-fruit` (`src/gummies-flavour.njk`; shared body in `partials/product-page.njk`, also used by `gummies.njk`). Approved by the owner 2026-11-23: indexable, in the sitemap, linked from the home flavour cards, blog `{{EXT:berry|tropical}}` links and the old `/products/*` redirects. Each has its own Product schema (`jsonld.variants`, `isVariantOf` a ProductGroup); `/gummies` keeps the two-offer Product. Open: `/gummies` and the berry page are near-duplicates (same H1); consider making `/gummies` a hub.
- **Health claims rewritten (owner approved):** only the authorised B6/B12 claims remain; no "no crash", "crash-free", "all natural", focus/memory/mood claims in hero, marquee, power-ups, actives or flavour blurbs. Keep new copy to this. Not yet done: blog posts, the "Focus"/"Stamina" stat bars, H1 "Fuel your game naturally".
- Product page: buy box trust list (free delivery, next-working-day dispatch, price per serving, 14-day returns), "quick answers" FAQ section (`.pfaq`), per-flavour ingredient lists (`ingredients` on each flavour in `arcade.js`; footer shows a generic list). Home title is brand-led ("Levelz Energy: Caffeine Gummies for Gamers") so `/gummies` owns "caffeine gummies UK". `llms.txt` carries product facts and company details.
- Blog: 8 highest-impression posts rewritten (query-matched titles, answer-first, question H2s, sources, named UK competitors with "checked November 2026" tables; sugar levy corrected to 5g now, 4.5g/100ml from 1 Jan 2028). New posts `caffeine-gummies-guide` (hub for "caffeine gummies") and `levelz-energy-alternatives`; both reuse existing hero images. Competitor prices/labels date quickly: re-check when updating. **The site has no subscription option, so never mention "10% off monthly" in copy.**
- Second content round (2026-11-23): all 22 posts now sourced and answer-first. Reworked: drinks-for-gaming (`energy-gummies-vs-energy-drinks-for-gaming`), six-format comparison (`…-vs-energy-shots`), streamers, vegan, how-much-caffeine, powder tubs, ready-to-eat. New: `best-gaming-snacks-candy-and-gum`, `gaming-supplements-guide`, `levelz-vs-sneak-energy-gummies`, `levelz-vs-bytes-energy-gummies`, `levelz-vs-myprotein-caffeine-gummies`. Slugs kept (they already rank). Topic-cluster plan for the next ten posts: energy gummies explained, caffeine + L-theanine gummies, does caffeine help gaming, tablets vs gummies, late-night gaming, caffeine pouches, under-16 energy drink ban (April 2027), Lion's Mane + caffeine, L-theanine ratio, nootropics.
- `/gummies` is a hub (H1 "Caffeine gummies", ProductGroup schema with the two flavour pages as `hasVariant`); flavour pages keep "<flavour> caffeine gummies". About page expanded with AboutPage schema. Organization carries the store-wide returns policy. Category/author archives have an "about" block (`about` HTML in `blogConfig.json`).
- Blog images: `eleventy.after` cuts each hero into 16:9/4:3/1:1 WebP (schema) and a 1200x630 JPG (og:image) in `/assets/blog/crops/` (cached in `.cache/blog-crops`). Many new posts reuse existing heroes: new artwork wanted.
- Phones: 44px touch targets via `@media (pointer:coarse)` in `responsive.css`.
- Product pages: buy column order is title, intro, flavour switch, **buy box**, then blurb/specs/stats, so Add to basket is on the first screen (laptop 1366x768 and phones 375x812). On ≤760px `.phero__buy` is `display:contents` and `order` puts the title above the gallery (`product.css`).
- **Home page "NO_LCP" in Lighthouse desktop (fixed 2026-11-23):** `scroll-behavior:smooth` on the scroll-snapping creator carousel (`.squadcar__track`) started a smooth scroll on load, which Chrome treats as a scroll and stops recording LCP. Never put CSS `scroll-behavior:smooth` on a snapping scroller; the buttons pass `behavior:'smooth'` in `main.js`.
- Lighthouse (owner, 2026-11-23): mobile performance 97. Accessibility 92 is colour contrast only (white on pink buttons, out of scope by owner decision). Crew sprites now lossless WebP.
- Halal/kosher: "suitable by ingredient, not certified" is correct (owner). Splitting a serving (one now, one later) is the customer's choice.
- **Caffeine source (from the pouch, owner confirmed):** 150mg per serving = 90mg caffeine anhydrous + 60mg natural caffeine from 240mg guarana extract. Never write "all from guarana" or "plant-based caffeine".
- Owner decisions: authors stay first-name only (no full names/LinkedIn, no reviewer); creator pages stay indexable as they are; ignore non-UK traffic; naming competitors (Sneak, Myprotein…) in comparisons is fine; no reviews platform or Merchant Center yet; lab/GMP proof to follow later.
- `blog.` / `brand.` are Netlify domain aliases with DNS pointing at Netlify, but on 2026-11-23 the certificate only covered `*.netlify.app`, so HTTPS failed: renew the certificate in Netlify (Domain management › HTTPS).

## Done in session 7 (2026-12-30) — CRO round 1 (from the first-party analytics report)
- Three new creators (Andybrew3, ZoomNineTails, GotGames_TB) in `creators.js`; channel links still to come.
- **Product page:** tap the main photo (or "Tap to zoom") opens a `<dialog class="lightbox">` with swipe/arrow keys between shots; the quantity stepper is gone, replaced by a **pack picker** ("1 pouch" / "2 pouches, one of each" = two single lines in the basket; Buy it now and Shop Pay follow it); on ≤760px a **sticky Add to basket bar** (`.stickybuy`) appears once the buy box scrolls off the top. Events `zoom` and `pack` go to `track()`.
- **Panda narrator removed** (owner decision: no use, AI-sounding copy): partial, JS, CSS and `narration` data all deleted.
- **Dead taps fixed:** whole home flavour card and whole blog card are links (`::after` stretched over the card; buttons/category chip sit above it); hero pouches link to their flavour pages with the flavour name under each.
- **Blog shop strips:** `shopStrips` filter (eleventy.config.js) puts a compact strip (`b.strip`, `.bstrip`) before the first H2 and before the middle H2 (posts with 4+ sections); the full box at the end stays. Target comes from `shop:` front matter (product | berry | tropical | inside); ingredient posts default to `inside`.
- **Game:** "Shop gummies" on the game-over screen; a tap on the idle overlay starts the game at once (touchstart); taps on the canvas no longer count as rage clicks in `track.js`.
- **Creator links land on `/gummies`:** `affiliate-link.mjs` rewrites a `/` destination to `/gummies` (visits that start on the shop page convert ~6× better). Dashboard Link builder defaults to Gummies. Social bios still to be updated by the owner.
- Not done from the report: reviews/quotes (owner to supply), Shopify 2-pouch automatic discount (owner, in Shopify), newsletter incentive copy, Android/in-app browser checkout test.

## Shopify original DNS (backup, before moving the domain to Netlify)
- `levelzenergy.co.uk` A `23.227.38.65`
- `www.levelzenergy.co.uk` CNAME `shops.myshopify.com`
Restore these if the Netlify cutover has to be rolled back. Don't touch MX/email records.

## Creator short links (UpPromote) — added 2026-11-08, automatic since 2026-11-24
- Short links like `levelzenergy.co.uk/warsz` are URL redirects created by UpPromote **in Shopify**. Since 2026-11-24 `affiliate-link.mjs` (see the functions list) looks each unmatched one-word path up on Shopify and sends `?sca_ref=` links to `/?sca_ref=…` on our domain, so **new creator/discount links need nothing in this repo**. Live checks passed 2026-11-24; the old per-creator rules were removed. `levelzenergy.co.uk/discount/CODE` (Shopify share links made before the primary domain moved) 302 to `shop.levelzenergy.co.uk/discount/CODE` by one wildcard rule (added 2026-12-11; they had been 404 since launch). Shopify saves the code, shows the theme loading page (`shopify/loading-page.liquid`, installed in `layout/theme.liquid`) and returns to the main site after ≤4s. Whether that saved code auto-applies at checkout started from the headless basket is untested. One-word discount-only short links (no `?sca_ref`, e.g. `/test20`) still need their own 302 rule, or the function returns 404.

## Still to do (next sessions)

### Owner to supply / set up
**Shopify** (`src/_data/shopify.js`)
- [ ] Store domain (`xxxx.myshopify.com`)
- [ ] Headless sales channel → public Storefront API token + API version
- [ ] Variant IDs for Sour Mixed Berry and Sour Tropical Fruit
- [ ] Subscriptions app → selling plan IDs per variant
- [ ] Multi-pouch automatic discounts (2 and 3 pouch), if wanted
- [ ] Newsletter welcome code as a Shopify discount (if offered)
- [ ] Real shipping rates (prototype assumed £3.95, free over £40) — also fill `shipping.njk`
- [ ] New customer accounts enabled; Customer Account API callback/origin/logout URLs; `accountUrl` (shows ACCOUNT in header)
- [ ] Shop Pay switched on (Shopify Payments) — the product page's "Buy with Shop Pay" button (`<shop-pay-button>`, `product.js`) appears automatically once the store domain, token and variant IDs are set; test it then
- [ ] Checkout subdomain `shop.levelzenergy.co.uk` (Shopify Domains + DNS CNAME); keep the Shopify theme storefront out of search
- [ ] GA4 + Meta Pixel in Shopify Customer events; checkout privacy settings

**Analytics dashboard (Levelz HQ)**
- [ ] Credentials generated (2FA off for testing) in `.admin-credentials.txt`: paste `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` into Netlify env vars (Functions scope), store the password in a password manager, delete the file
- [ ] Before real launch: turn 2FA on (`npm run admin:setup -- --generate`, add `ADMIN_TOTP_SECRET`)
- [ ] GTM: create a container, put its ID in `GTM_ID` (`consent.js`), set GA4/Meta tags up inside it
- [ ] After deploy: log in at `/admin/`, check visits appear (summaries build hourly or via Refresh)
- [ ] Shopify order webhook (Settings › Notifications › Webhooks, "Order payment", JSON) → `https://levelzenergy.co.uk/api/shopify/orders`; signing secret → `SHOPIFY_WEBHOOK_SECRET`
- [ ] Shopify custom pixel: paste `shopify/custom-pixel.js` (Settings › Customer events), privacy "Not required"
- [ ] Legal review: mention the site analytics exemption basis (privacy policy updated)

**UpPromote**
- [ ] Third-party tracking script + auto-discount script ("redirect to Shopify" mode) → paste URL into `consent.js` (`UPPROMOTE_SRC`) and add its host to the CSP
- [ ] UpPromote cookie names + durations for the privacy cookie table

**Netlify**
- [ ] Put the project on GitHub and connect Netlify (or deploy with Netlify CLI); base directory blank (site is at the repo root), build `npm run build`, publish `_site`
- [ ] Forms: enable form detection; set email notifications for "squad" and "contact"
- [ ] After first deploy: check `/api/scores` (game all-time + board) works

**Content / legal**
- [ ] GA4 measurement ID and Meta Pixel ID → `consent.js`
- [x] ICO registration number: removed from privacy page (owner decision, 2026-10-16)
- [x] Email platform: privacy page says "our email provider (marketing email from hello@levelzenergy.co.uk)"
- [x] "Last updated" dates on privacy + terms (16 October 2026)
- [x] Shipping page filled (2026-10-16): free UK delivery (matches Shopify's £0 "Standard" rate), dispatch email, 30-day non-delivery refund, customer pays change-of-mind return postage, faulty/damaged/wrong reported within 30 days. Royal Mail Tracked 48, usually 2–3 working days after dispatch.
- [x] Legal review of privacy policy + terms (approved by owner 2026-10-16). Creator-link affiliate tracking basis: legitimate interests.
- [ ] Creators (`creators.js`): photos for Nathan Yeadon, tobiasdafirst, lilgoona, aidenshack, jadaxplays, Faizye, Stingzy, Filerplays; bios + channel links (Twitch, Kick, YouTube, Instagram, TikTok, X) for all; Nathan Yeadon's @handle.
- [ ] Final product/photography images (replace files in `src/assets/…`, same names; pipeline resizes automatically). Re-export the two corrupt WebPs; a wider `gummies-spill` (~1600px) would look sharper.

**Old blog subdomain (blog.levelzenergy.co.uk) — retire it**
The blog now lives at `/blog/` on the main site. In this order (don't delete before the redirects work, or old links/Google results break):
- [ ] Redirect every old blog URL to its new home with 301s. Old → new mapping:
  - `/guides/:category/:slug` → `https://levelzenergy.co.uk/blog/:slug/`
  - `/guides/:category` → `https://levelzenergy.co.uk/blog/category/:category/`
  - `/authors/:author` → `https://levelzenergy.co.uk/blog/author/:author/`
  - `/sitemap.xml` → `https://levelzenergy.co.uk/sitemap.xml`
  - anything else → `https://levelzenergy.co.uk/blog/`
  Either (a) point the `blog.` DNS at Netlify and add it as a domain alias on the site (the host-specific `[[redirects]]` are now in `netlify.toml`, added 2026-10-16, every old sitemap URL checked); or (b) temporarily put an `.htaccess` with those RewriteRules on the current blog host. The ready-made rules are in the old package `D:\levelz-energy-website-main-with-blog (1).zip` (`netlify.toml` blog section and `blog-redirects.htaccess`).
- [ ] Test a few old URLs return 301 to the right new pages.
- [ ] Download a backup of the old blog's FTP files and database, then delete the FTP content for the blog subdomain (owner does this; it's no longer needed).
- [ ] Keep the redirects in place for at least a year (option a keeps them free on Netlify); then the `blog.` DNS record can be removed.
- [ ] In Google Search Console, add/verify the main domain and submit `https://levelzenergy.co.uk/sitemap.xml`; if the blog subdomain was a separate property, leave it so Google sees the 301s.

**Old brand portal subdomain (brand.levelzenergy.co.uk) — retire it**
The portal now lives at `/brand/`. Host-specific 301s are already in `netlify.toml` (`/`, each page with or without `.php`, `/media/*`, `/download-all.php` → ZIP, anything else → `/brand/`).
- [ ] After v2 is live: point `brand.` DNS at Netlify and add it as a domain alias, then test a few old URLs return 301.
- [ ] Back up then delete the old PHP portal files from the old host (owner).
- [ ] Keep the alias + redirects for at least a year.

### Open questions / for later
- Footer still uses the stacked logo; header uses the new combined logo — swap footer too?
- Trading Standards: "NO CRASH", "crash-free", "all natural ingredients", "focus"/"memory and mood" style claims remain in hero, marquee, product copy and some blog posts (see old `SEO-AUDIT.md`). Owner to decide.
- TikTok's developer logo pack says logos need prior written permission; owner was told, chose to use the official icon.
- (Done 2026-10-16) Legacy React site removed and the Eleventy site moved to the repo root; Netlify base directory is blank. The old site is in git history (first commit on levelzenergy/levelz-website).
- Optional later: embedded Shopify login via Customer Account API (reported ~60-day order history limit for headless — check with Shopify first).

## Git
- Never add Claude/Anthropic attribution (no Co-Authored-By trailer, no "Generated with Claude Code") to commits or PRs.
- Commit as the repo-local identity `levelzenergy <342893990+levelzenergy@users.noreply.github.com>`; Netlify (free plan, one contributor) only builds commits from that linked account.

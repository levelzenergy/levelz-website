# Levelz Energy: SEO audit + backend checklist

## Fixed in this package

| # | Problem found | Fix |
|---|---|---|
| 1 | **Google saw an empty page.** The whole site was built in the browser, so the HTML was just an empty `<div>`. | Real heading, intro, flavours, ingredients and links are now in the HTML of the home and gummies pages. The game loads over the top. |
| 2 | **Slow load.** The browser was converting all the code (about 3MB of extra script) on every visit. | Code is pre-built into `home.js` and `gummies.js`. Much faster first load. |
| 3 | **Titles and descriptions didn't target your keywords.** | Home: *Caffeine Gummies UK for Gamers*. Gummies: *Lion's Mane & L-Theanine Caffeine Gummies*. FAQ targets "caffeine gummies". |
| 4 | **Meta descriptions said "no crash" and "win a discount".** That's a flagged claim and an offer you've dropped. | Rewritten with facts only (caffeine mg, ingredients, price). |
| 5 | **Share image (`og-image.jpg`) was missing.** Links on TikTok, Discord and Facebook showed no picture. | 1200×630 image created. |
| 6 | **Product page was `product.html`.** | Now `/gummies`, with the old URL redirected (301). |
| 7 | **No sitemap or robots.txt.** | `sitemap.xml` (8 pages, with pouch images) and `robots.txt` added. |
| 8 | **Privacy, Terms, FAQ, About, Contact, Shipping were missing.** Footer links went nowhere. | All built as fast, plain HTML pages and linked from every footer. |
| 9 | **Structured data.** | Product (price, stock, 18+), Organization, Breadcrumbs. **No review stars**, as you asked. |
| 10 | **No age gate or cookie consent.** | `consent.js`: 18+ check first, then a UK GDPR cookie banner. GA4 and the Meta Pixel only load after "Accept all". Search engines skip the age gate. |
| 11 | **No 404 page, icons or security headers.** | `404.html`, phone home-screen icons, and security plus caching headers for Netlify. |

## You need to fill in (search for `[` in the files; they show up yellow on the pages)

- **Registered address:** footer of every page, plus contact, privacy and terms.
- **Social links:** contact.html, the four `#..._URL` links.
- **Shipping:** carrier, delivery time, cost, return postage.
- **Privacy:** ICO registration number, email platform, date.
- **consent.js:** your `GA4_ID` and `PIXEL_ID`.
- **shopify.js:** the `DOMAIN` and the two `VARIANTS` IDs. Until these are set, checkout uses the demo screen.
- **Domain:** everything assumes `https://levelzenergy.co.uk`. If it's different, find and replace across the files.

## Still on the site, NOT fixed (Trading Standards)

These claims are still in the site content, for you to decide on:

- **Marquee:** "NO CRASH".
- **Product page timeline:** "focus holds steady", "No crash".
- **Ingredient blurbs:** "promote focus", "memory and mood".
- **data.js:** mission line, "focus for longer".
- **data.js ingredients line:** still the old list.
- **Back-of-pouch photo:** old artwork with the flagged claims.

## Backend checklist

### 1. Netlify + custom domain + HTTPS
1. Unzip, then drag the `levelz-site` folder onto **app.netlify.com/drop**.
2. Go to Site settings › Domain management › Add domain › `levelzenergy.co.uk`.
3. At your domain registrar, point DNS to Netlify: either change the nameservers, or add an A record `75.2.60.5` and a CNAME `www` → `yoursite.netlify.app`.
4. HTTPS: Netlify issues the certificate automatically. Then turn on **Force HTTPS**.
5. If Shopify currently owns the domain, remove it from Shopify first. The shop stays at `xxx.myshopify.com` for checkout.

### 2. Google Search Console
1. Go to search.google.com/search-console › Add property › **Domain** › verify with a DNS TXT record.
2. Sitemaps › submit `https://levelzenergy.co.uk/sitemap.xml`.
3. URL inspection › test `/` and `/gummies` › **Request indexing**.
4. Check Enhancements › Products after a few days.

### 3. Google Analytics 4 / Meta Pixel
1. GA4: analytics.google.com › Admin › Create property › Web stream › copy `G-XXXX` into `consent.js`.
2. Meta: Events Manager › Connect data › Web › Pixel › copy the ID into `consent.js`.
3. Purchases happen on Shopify checkout. Add the same GA4 and Pixel in **Shopify › Settings › Customer events** so sales are tracked.

### 4. Cookie consent
Done in `consent.js` (Consent Mode v2, everything denied by default). The **Cookie settings** link is in the static page footers. Add one to the shop footer too if you want it there.

### 5. Age gate
Done. It remembers the answer per browser. It isn't proof of age, so keep the 18+ wording on the pack and at checkout.

## Next SEO wins (after launch)
- **Blog or guide pages:** "Caffeine gummies vs energy drinks", "What is L-theanine?", "Lion's Mane gummies UK". Keep them factual, no health claims.
- **Product pages:** one page per flavour (`/gummies/mixed-berry`) once you have more stock or copy.
- **Reviews:** collect real ones (Judge.me or Shopify reviews), then add review stars to the structured data.
- **Backlinks:** Google Business Profile, plus links from creators' bios and Linktree to `/gummies`.

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { markHtml } from "./lib/brand.js";
import { zipFiles } from "./lib/zip.js";
import { buildPack, packManifest, packReadme, cssFill, bgName, lockupName, pngName } from "./lib/brandpack.js";
import brandPortal from "./src/_data/brandPortal.js";

/* Eleventy config.
   - src/ is the site, _site/ is what Netlify publishes.
   - Partials live in src/_includes, shared data (company details, products,
     social links) in src/_data. Edit those once and every page picks it up.
   - Every <img> in a template is turned into AVIF/WebP at the widths given
     in its eleventy:widths attribute (default 400/800/1200), with width and
     height filled in. Add eleventy:ignore to leave an image untouched. */
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  /* Brand portal downloads, served untouched at /brand/media/. Partner
     (showcase) photos are served from /brand/partners/ and never zipped. */
  eleventyConfig.addPassthroughCopy({ "src/brand/media": "brand/media" });
  eleventyConfig.addPassthroughCopy({ "src/brand/partners": "brand/partners" });

  /* Brand portal asset pack (lib/brandpack.js): renders PNG logos,
     logo-on-colour squares and banner backgrounds into .cache/brand-pack
     (only when their inputs change), copies them to /brand/pack/, then builds
     the "Download all" ZIP from the pack manifest (cached the same way). */
  const PACK = { mediaDir: "src/brand/media", tileFile: "src/assets/patterns/pattern-tile-white.png", tileSize: 200, cacheDir: ".cache/brand-pack" };
  const manifest = () => packManifest(brandPortal, { mediaDir: PACK.mediaDir, packDir: PACK.cacheDir });
  eleventyConfig.on("eleventy.after", async ({ dir, directories }) => {
    /* the real output folder, also when built with --output (npm run brand:export) */
    const out = ((directories && directories.output) || dir.output).replace(/\/$/, "");
    await buildPack(brandPortal, PACK);

    /* Blog hero crops (see blogImageCrops), cached in .cache/blog-crops. */
    {
      const sharp = (await import("sharp")).default;
      const srcDir = "src/assets/blog";
      const cache = ".cache/blog-crops";
      mkdirSync(cache, { recursive: true });
      for (const f of readdirSync(srcDir).filter((n) => /\.(webp|jpe?g|png)$/i.test(n))) {
        const base = f.replace(/\.[a-z]+$/i, "");
        const mtime = statSync(`${srcDir}/${f}`).mtimeMs;
        for (const [tag, w, h, fmt] of [["16x9", 1200, 675, "webp"], ["4x3", 1200, 900, "webp"], ["1x1", 900, 900, "webp"], ["og", 1200, 630, "jpg"]]) {
          const dest = `${cache}/${base}-${tag}.${fmt}`;
          if (!existsSync(dest) || statSync(dest).mtimeMs < mtime) {
            const img = sharp(`${srcDir}/${f}`).resize(w, h, { fit: "cover", position: "centre" });
            await (fmt === "jpg" ? img.jpeg({ quality: 82, mozjpeg: true }) : img.webp({ quality: 82 })).toFile(dest);
          }
        }
      }
      cpSync(cache, `${out}/assets/blog/crops`, { recursive: true });
    }
    cpSync(PACK.cacheDir, `${out}/brand/pack`, { recursive: true, filter: (src) => !src.endsWith(".key") });

    const files = manifest();
    const readme = Buffer.from(packReadme(brandPortal, files.length + 1));
    const entries = [["levelz-brand-assets/README.txt", readme], ...files.map(([z, src]) => [`levelz-brand-assets/${z}`, src])];
    const key = createHash("sha1").update(readme);
    for (const [z, src] of files) key.update(`${z}|${statSync(src).size}|${statSync(src).mtimeMs}`);
    const cached = ".cache/brand-zip/levelz-brand-assets-all.zip";
    const stamp = ".cache/brand-zip/.key";
    const k = key.digest("hex");
    if (!existsSync(stamp) || readFileSync(stamp, "utf8") !== k) {
      zipFiles(entries, cached);
      writeFileSync(stamp, k);
    }
    mkdirSync(`${out}/brand`, { recursive: true });
    copyFileSync(cached, `${out}${brandPortal.zip}`);

    /* Stamp this build's ?v= on the JS modules' imports of each other (static
       and dynamic), matching the ?v= on the <script> tags, so /js/* can be
       cached for a year: every deploy gets new URLs. */
    const jsDir = `${out}/js`;
    if (existsSync(jsDir)) {
      for (const f of readdirSync(jsDir).filter((n) => n.endsWith(".js"))) {
        const file = `${jsDir}/${f}`;
        const src = readFileSync(file, "utf8");
        const next = src.replace(/((?:from\s*|import\s*\(\s*|import\s+)(['"])\.\/[\w.-]+\.js)(?:\?v=[\w-]+)?(['"])/g, `$1?v=${buildId}$3`);
        if (next !== src) writeFileSync(file, next);
      }
    }
  });
  eleventyConfig.addFilter("packCount", () => manifest().length + 1);
  eleventyConfig.addFilter("cssFill", cssFill);
  eleventyConfig.addFilter("bgName", bgName);
  eleventyConfig.addFilter("lockupName", lockupName);
  eleventyConfig.addFilter("pngName", pngName);
  eleventyConfig.addFilter("monthYearShort", () => new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric" }).toUpperCase());

  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.addWatchTarget("src/js/");

  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["avif", "webp"],
    widths: [400, 800, 1200],
    svgShortCircuit: true,
    urlPath: "/img/", /* written to <output>/img/ */
    failOnError: true,
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async" },
      pictureAttributes: {},
    },
  });

  /* ® after every "Levelz Energy" / "Levelz" in page text (see lib/brand.js). */
  eleventyConfig.addTransform("brandMark", function (content) {
    return (this.page.outputPath || "").endsWith(".html") ? markHtml(content) : content;
  });

  /* Cache-busting: "/css/site.css" | v  ->  "/css/site.css?v=<build id>".
     A new id on every build, so a deploy always serves fresh CSS/JS. */
  const buildId = Date.now().toString(36);
  eleventyConfig.addFilter("v", (url) => `${url}?v=${buildId}`);

  /* Only list social links whose official icon file is present. */
  eleventyConfig.addFilter("withIcons", (list) => (list || []).filter((s) => s.icon && existsSync("src" + s.icon)));
  eleventyConfig.addFilter("anyValue", (obj) => Object.values(obj || {}).some(Boolean));
  eleventyConfig.addFilter("byId", (list, id) => (list || []).find((x) => x.id === id));
  /* Creator profile page: ProfilePage + Person with their channels as sameAs. */
  eleventyConfig.addFilter("creatorSchema", (c, siteUrl) => {
    const url = `${siteUrl}/creators/${c.slug}/`;
    const sameAs = Object.values(c.links || {}).flatMap((v) => (Array.isArray(v) ? v : [v])).map((v) => (v && v.url) || v).filter(Boolean);
    const person = { "@type": "Person", name: c.name, url };
    if (c.handle) person.alternateName = `@${c.handle}`;
    const img = c.lovedImage || c.image;
    if (img) person.image = siteUrl + img;
    if (sameAs.length) person.sameAs = sameAs;
    return [
      { "@context": "https://schema.org", "@type": "ProfilePage", url, mainEntity: person },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Creator squad", item: `${siteUrl}/#creators` },
        { "@type": "ListItem", position: 3, name: c.name, item: url } ] },
    ];
  });
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("upper", (s) => String(s).toUpperCase());
  eleventyConfig.addFilter("money", (n) => Number(n).toFixed(2));
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  eleventyConfig.addFilter("monthYear", () => new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" }));

  /* ------------------------------------------------------------------
     Blog. Posts are src/blog/posts/*.md; categories, authors, CTA copy and
     link targets live in src/_data/blogConfig.json.
     ------------------------------------------------------------------ */
  eleventyConfig.ignores.add("src/**/README.md");
  const BLOG = JSON.parse(readFileSync("src/_data/blogConfig.json", "utf8"));
  const stripTags = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const toDate = (d) => (d instanceof Date ? d : new Date(d));

  /* {{POST:slug:text}} -> link to another post; {{EXT:key:text}} -> link to a
     page listed under "links" in blogConfig.json (e.g. product, faq). */
  eleventyConfig.addFilter("blogLinks", (html) => {
    let lastHeading = "Table";
    return String(html)
      .replace(/\{\{POST:([^:}]+):([^}]+)\}\}/g, (_, slug, text) => `<a href="/blog/${slug}/">${text}</a>`)
      .replace(/\{\{EXT:([^:}]+):([^}]+)\}\}/g, (_, key, text) => (BLOG.links[key] ? `<a href="${BLOG.links[key]}">${text}</a>` : text))
      /* Give each scrollable table region a unique name from its section heading. */
      .replace(/<h2 id="[^"]+">([\s\S]*?)<\/h2>|<div class="table-scroll" role="region"(?![^>]*aria-label)/g, (m, h) => {
        if (h !== undefined) { lastHeading = stripTags(h); return m; }
        return `<div class="table-scroll" role="region" aria-label="${lastHeading.replace(/"/g, "&quot;")} (table)"`;
      });
  });
  /* Shop strips inside a post: `top` goes in before the first H2 (after the
     intro); `mid` before the H2 nearest the middle, once a post has 4+ sections.
     The full shop box at the end stays (post.njk). */
  eleventyConfig.addFilter("shopStrips", (html, top, mid) => {
    let out = String(html);
    const h2s = [...out.matchAll(/<h2 id="[^"]+">/g)].map((m) => m.index);
    if (!h2s.length) return out;
    const inserts = [];
    if (top) inserts.push([h2s[0], top]);
    if (mid && h2s.length >= 4) inserts.push([h2s[Math.floor(h2s.length / 2)], mid]);
    /* Insert from the back so earlier offsets stay valid. */
    inserts.sort((a, b) => b[0] - a[0]).forEach(([at, s]) => { out = out.slice(0, at) + s + "\n" + out.slice(at); });
    return out;
  });
  eleventyConfig.addFilter("headings", (html) =>
    [...String(html).matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], text: stripTags(m[2]) }))
  );
  eleventyConfig.addFilter("faqs", (html) =>
    [...String(html).matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><div class="faq-answer">([\s\S]*?)<\/div><\/details>/g)].map((m) => ({
      q: stripTags(m[1]),
      a: stripTags(m[2]),
    }))
  );
  eleventyConfig.addFilter("wordCount", (html) => stripTags(html).split(" ").length);
  eleventyConfig.addFilter("readTime", (html, given) => given || Math.max(1, Math.round(stripTags(html).split(" ").length / 220)));
  eleventyConfig.addFilter("niceDate", (d) => { const x = toDate(d); return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`; });
  eleventyConfig.addFilter("isoDay", (d) => toDate(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("isoTime", (d) => toDate(d).toISOString().slice(0, 10) + "T09:00:00+01:00");
  eleventyConfig.addFilter("rfcDate", (d) => toDate(d).toUTCString());

  /* Up to 3 related posts: the ones named in `related`, then same category, then newest. */
  eleventyConfig.addFilter("relatedPosts", (post, posts) => {
    const out = [];
    const seen = new Set([post.page.fileSlug]);
    const push = (p) => { if (p && !seen.has(p.page.fileSlug) && out.length < 3) { seen.add(p.page.fileSlug); out.push(p); } };
    (post.data.related || []).forEach((slug) => push(posts.find((p) => p.page.fileSlug === slug)));
    posts.filter((p) => p.data.category === post.data.category).forEach(push);
    posts.forEach(push);
    return out;
  });

  eleventyConfig.addFilter("head", (list, n) => (list || []).slice(0, n));
  eleventyConfig.addFilter("buildDate", () => new Date().toISOString().slice(0, 10));
  eleventyConfig.addFilter("byUrl", (list, url) => (list || []).find((p) => p.url === url));

  /* Author as a Person entity, the same @id on posts and the author page.
     fullName, image and sameAs (LinkedIn etc.) in blogConfig.json are used once filled in. */
  const authorPerson = (slug, site) => {
    const a = BLOG.authors[slug];
    const url = `${site}/blog/author/${slug}/`;
    const p = { "@type": "Person", "@id": `${url}#person`, name: a.fullName || a.name, jobTitle: a.role, url, worksFor: { "@id": `${site}/#org` } };
    if (a.image) p.image = site + a.image;
    if (a.sameAs?.length) p.sameAs = a.sameAs;
    return p;
  };
  const reviewerPerson = (r) => ({ "@type": "Person", name: r.name, jobTitle: r.credentials, ...(r.url ? { url: r.url } : {}), ...(r.sameAs?.length ? { sameAs: r.sameAs } : {}) });
  eleventyConfig.addFilter("authorSchema", (slug, site, pageUrl) => ({
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: site + pageUrl,
    mainEntity: authorPerson(slug, site),
  }));
  eleventyConfig.addFilter("isLater", (a, b) => !!a && toDate(a).getTime() > toDate(b).getTime());

  /* Google wants article images in 16:9, 4:3 and 1:1, cropped from each hero
     after the build (eleventy.after), along with a 1200x630 JPG for og:image. */
  const blogImageCrops = (site, img) => {
    const base = String(img).replace(/\.[a-z]+$/i, "");
    return ["16x9", "4x3", "1x1"].map((t) => `${site}/assets/blog/crops/${base}-${t}.webp`);
  };

  /* BlogPosting + breadcrumb (+ FAQPage when the post has FAQs) as one graph. */
  eleventyConfig.addFilter("postSchema", function (html) {
    const d = this.ctx;
    const site = d.site.url;
    const url = site + this.page.url;
    const a = BLOG.authors[d.author];
    const c = BLOG.categories[d.category];
    const iso = (x) => toDate(x).toISOString().slice(0, 10) + "T09:00:00+01:00";
    const graph = [
      (({ "@context": _, ...org }) => org)(d.jsonld.org),
      {
        "@type": "BlogPosting", "@id": `${url}#article`, mainEntityOfPage: url, headline: d.title, description: d.description,
        image: blogImageCrops(site, d.image), datePublished: iso(this.page.date), dateModified: iso(d.modified || this.page.date),
        wordCount: stripTags(html).split(" ").length, keywords: (d.keywords || []).join(", "), articleSection: c.name, inLanguage: "en-GB",
        author: authorPerson(d.author, site), publisher: { "@id": `${site}/#org` }, isPartOf: { "@id": `${site}/#website` },
        ...(d.reviewed_by && BLOG.reviewers?.[d.reviewed_by] ? { reviewedBy: reviewerPerson(BLOG.reviewers[d.reviewed_by]) } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Blog", item: `${site}/blog/` },
          { "@type": "ListItem", position: 2, name: c.name, item: `${site}/blog/category/${d.category}/` },
          { "@type": "ListItem", position: 3, name: d.title, item: url },
        ],
      },
    ];
    const faqList = [...String(html).matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><div class="faq-answer">([\s\S]*?)<\/div><\/details>/g)];
    if (faqList.length) {
      graph.push({ "@type": "FAQPage", mainEntity: faqList.map((m) => ({ "@type": "Question", name: stripTags(m[1]), acceptedAnswer: { "@type": "Answer", text: stripTags(m[2]) } })) });
    }
    return { "@context": "https://schema.org", "@graph": graph };
  });

  const byNewest = (a, b) => b.date - a.date || a.page.fileSlug.localeCompare(b.page.fileSlug);
  eleventyConfig.addCollection("posts", (api) => api.getFilteredByTag("post").sort(byNewest));

  /* Every listing page: the archive, each category and each author, split
     into pages of BLOG.per_page. One template renders them all. */
  eleventyConfig.addCollection("blogListings", (api) => {
    const posts = api.getFilteredByTag("post").sort(byNewest);
    const lists = [
      { base: "/blog/", list: posts, title: `${BLOG.blog_title} | ${BLOG.site_name}`, h1: BLOG.blog_title, intro: BLOG.blog_intro, description: BLOG.blog_description, schemaName: BLOG.blog_name },
    ];
    for (const [slug, c] of Object.entries(BLOG.categories)) {
      const list = posts.filter((p) => p.data.category === slug);
      if (list.length) lists.push({ base: `/blog/category/${slug}/`, list, title: `${c.title} | ${BLOG.site_name}`, h1: c.title, intro: c.desc, about: c.about, description: c.meta, schemaName: c.title, activeCat: slug });
    }
    for (const [slug, a] of Object.entries(BLOG.authors)) {
      const list = posts.filter((p) => p.data.author === slug);
      if (list.length) lists.push({ base: `/blog/author/${slug}/`, list, title: `Posts by ${a.name} | ${BLOG.site_name}`, h1: `Posts by ${a.name}`, intro: a.bio, about: a.about, description: a.meta, schemaName: `Posts by ${a.name}`, author: slug });
    }
    const out = [];
    for (const l of lists) {
      const pages = Math.max(1, Math.ceil(l.list.length / BLOG.per_page));
      const url = (n) => (n === 1 ? l.base : `${l.base}page/${n}/`);
      for (let n = 1; n <= pages; n++) {
        out.push({
          ...l,
          url: url(n),
          page: n,
          pages,
          prev: n > 1 ? url(n - 1) : null,
          next: n < pages ? url(n + 1) : null,
          posts: l.list.slice((n - 1) * BLOG.per_page, n * BLOG.per_page),
          title: n > 1 ? l.title.replace(" | ", ` (Page ${n}) | `) : l.title,
          description: n > 1 ? `${l.description} Page ${n} of ${pages}.` : l.description,
          counts: Object.fromEntries(Object.keys(BLOG.categories).map((c) => [c, posts.filter((p) => p.data.category === c).length])),
          total: posts.length,
        });
      }
    }
    return out;
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}

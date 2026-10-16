import { readFileSync, existsSync } from "node:fs";

/* Joins the stylesheets below, in this order, into one file and strips
   comments and extra whitespace. One request instead of nine chained
   @imports. To add a stylesheet, drop it in src/css and list it here.
   Two bundles: /css/site.css for the public site, and /css/site-brand.css
   (the same plus brand.css, in the same order) for the partner brand portal,
   so public pages don't download the portal's styles. */
const SITE = ["fonts.css", "tokens.css", "arcade.css", "components.css", "product.css", "pages.css", "blog.css", "type.css", "responsive.css"];
const BUNDLES = [
  { name: "site", files: SITE },
  { name: "site-brand", files: [...SITE.slice(0, 7), "brand.css", ...SITE.slice(7)] },
];

export default class {
  data() {
    return {
      pagination: { data: "bundles", size: 1, alias: "bundle" },
      bundles: BUNDLES,
      permalink: (data) => `/css/${data.bundle.name}.css`,
      eleventyExcludeFromCollections: true,
    };
  }

  render({ bundle }) {
    return bundle.files.map((f) => new URL(f, import.meta.url))
      .filter((u) => existsSync(u))
      .map((u) => readFileSync(u, "utf8"))
      .join("\n")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s*\n\s*/g, "\n")
      .replace(/\s*([{};,>])\s*/g, "$1")
      .replace(/;}/g, "}")
      .trim();
  }
}

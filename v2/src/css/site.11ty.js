import { readFileSync, existsSync } from "node:fs";

/* Joins the stylesheets below, in this order, into one /css/site.css and
   strips comments and extra whitespace. One request instead of nine chained
   @imports. To add a stylesheet, drop it in src/css and list it here. */
const FILES = ["fonts.css", "tokens.css", "arcade.css", "components.css", "product.css", "pages.css", "blog.css", "brand.css", "type.css", "responsive.css"];

export default class {
  data() {
    return { permalink: "/css/site.css", eleventyExcludeFromCollections: true };
  }

  render() {
    return FILES.map((f) => new URL(f, import.meta.url))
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

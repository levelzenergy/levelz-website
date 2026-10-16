import { readFileSync } from "node:fs";

/* /css/admin.css for the private dashboard only (kept out of site.css). */
export default class {
  data() {
    return { permalink: "/css/admin.css", eleventyExcludeFromCollections: true };
  }
  render() {
    return readFileSync(new URL("admin.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "\n").trim();
  }
}

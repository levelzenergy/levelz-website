/* Every page in src/brand/ is the partner brand portal: kept out of search
   (robots meta here + X-Robots-Tag in netlify.toml), out of the sitemap and
   collections, and linked only from the footer. */
export default {
  layout: "layouts/brand.njk",
  robots: "noindex,nofollow,noarchive,nosnippet,noimageindex",
  noCanonical: true,
  eleventyExcludeFromCollections: true,
  here: "brand",
  bodyClass: "bp-page",
  cssBundle: "site-brand",
  pageScripts: ["/js/brand.js"],
  permalink: (data) => (data.page.fileSlug === "brand" ? "/brand/" : `/brand/${data.page.fileSlug}/`),
};

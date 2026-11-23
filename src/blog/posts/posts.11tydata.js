/* Every Markdown file in this folder is a blog post.
   The file name is the URL: my-post.md -> /blog/my-post/
   Front matter fields are documented in src/blog/README.md. */
export default {
  layout: "layouts/post.njk",
  tags: ["post"],
  here: "blog",
  /* Bodies are HTML with {{POST:slug:text}} / {{EXT:key:text}} link tokens,
     so they are rendered as Markdown only, never through Nunjucks. */
  templateEngineOverride: "md",
  eleventyComputed: {
    permalink: (data) => (data.draft && process.env.ELEVENTY_RUN_MODE === "build" ? false : `/blog/${data.page.fileSlug}/`),
    eleventyExcludeFromCollections: (data) => !!data.draft && process.env.ELEVENTY_RUN_MODE === "build",
    canonicalPath: (data) => `/blog/${data.page.fileSlug}/`,
    ogType: "article",
    /* 1200x630 JPG cut from the hero in eleventy.after (blog crops). */
    ogImage: (data) => `/assets/blog/crops/${String(data.image).replace(/\.[a-z]+$/i, "")}-og.jpg`,
    ogImageAlt: (data) => data.image_alt,
    pageTitle: (data) => data.meta_title || `${data.title} | Levelz Energy`,
  },
};

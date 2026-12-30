# Blog: how to add or edit a post

Posts live in `src/blog/posts/`. The file name is the URL: `my-post.md` → `/blog/my-post/`.
Eleventy builds the post, the listing pages, categories, authors, RSS feed, sitemap and llms.txt automatically.

## Front matter

```
---
title: "Post title"
meta_title: "Title tag, optional"
description: "Meta description, also the card excerpt"
category: comparisons          # key from src/_data/blogConfig.json
author: ian                    # rich | ian | justin
date: 2026-10-14
modified: 2026-10-14           # optional
read_time: 5
image: my-hero.webp            # file in src/assets/blog/, 1200x630
image_alt: "Alt text"
keywords: ["one", "two"]
related: [other-slug, another-slug]
tldr: "Summary shown in the box under the hero"
draft: true                    # optional: shows in local preview, never published
shop: berry                    # optional: where the in-post shop strips point (product | berry | tropical | inside). Ingredient posts default to inside, everything else to product
---
```

## Body

HTML below the front matter.
- `<h2 id="kebab-id">` headings become the "On this page" list.
- `<details class="faq-item"><summary>Q</summary><div class="faq-answer"><p>A</p></div></details>` becomes FAQ schema.
- Tables: wrap in `<div class="table-scroll" role="region" tabindex="0">` and give every `th`/`td` a `data-label`.
- Links to another post: `{{POST:slug:anchor text}}`.
- Links to the shop: `{{EXT:key:anchor text}}`, where key is one of the `links` in `blogConfig.json`
  (product, berry, tropical, facts, how, inside, faq, shipping, about, game).

Aim for 3–6 contextual links per post: at least one to the shop (`EXT`) and two to related posts (`POST`).

## Preview

From the `v2` folder: `npm run dev`, then open http://localhost:8080/blog/

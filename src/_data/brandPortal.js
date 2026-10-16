/* Brand portal (/brand/). Partner-only, noindex, linked from the footer only.
   Layout and components follow the Claude Design "Brand asset pack".

   Files:
   - src/brand/media/     downloadable originals, served at /brand/media/
   - src/brand/partners/  showcase photos, served at /brand/partners/ (NOT in the ZIP)
   - generated on build (lib/brandpack.js), served at /brand/pack/: PNG copies of
     every vector logo, logo-on-colour squares and banner backgrounds.
   The "Download all" ZIP holds everything listed in `pack` below plus the
   generated files and the other files in src/brand/media (founder sprites,
   guideline examples). Partner photos are never included.

   To add an asset: drop the file in src/brand/media/ and add it to a group. */

export default {
  email: "partnerships@levelzenergy.co.uk",
  zip: "/brand/levelz-brand-assets-all.zip",
  version: "1.1",

  /* Portal tabs, in order. */
  nav: [
    { href: "/brand/", label: "Guidelines" },
    { href: "/brand/assets/", label: "Assets" },
    { href: "/brand/press/", label: "Press kit" },
    { href: "/brand/co-branding/", label: "Co-branding" },
    { href: "/brand/showcase/", label: "Showcase" },
    { href: "/brand/legal/", label: "Legal" },
  ],

  /* ------------------------------------------------------------------
     Assets page, in order. Each item: label, file (in src/brand/media),
     bg "d" (dark preview) or "l" (light preview), pix (pixel art: keep crisp).
     kind "svg" groups also get a 2000px PNG generated on build.
     zip: the folder the files go in inside the ZIP.
     ------------------------------------------------------------------ */
  pack: [
    {
      id: "logo", title: "Logo", kind: "svg", zip: "logo",
      intro: "The primary lockup. White on dark is the default; black on light for print and pale backgrounds. See the guidelines for clear space and minimum size.",
      items: [
        { label: "White", file: "white-on-dark-levelz-energy-logo.svg", bg: "d" },
        { label: "Black", file: "black-on-white-levelz-energy-logo.svg", bg: "l" },
        { label: "Purple", file: "accent-purple-on-dark-levelz-energy-logo.svg", bg: "d" },
        { label: "Pink", file: "levelz-logo-pink.svg", bg: "d" },
        { label: "Orange", file: "levelz-logo-orange.svg", bg: "d" },
        { label: "Yellow", file: "levelz-logo-yellow.svg", bg: "d" },
      ],
    },
    {
      id: "onbg", title: "Logo on colour", kind: "lockups",
      intro: "Ready-made pairings on approved brand grounds, for when you need a solid file rather than a transparent one: posts, thumbnails, profile pictures, slides.",
    },
    {
      id: "panda", title: "Panda mark", kind: "svg", zip: "panda",
      intro: "Standalone icon for avatars, favicons, emotes and anywhere the full logo won't fit. One colour only. Never outline it or add a gradient.",
      items: [
        { label: "White", file: "panda-only-white.svg", bg: "d" },
        { label: "Purple", file: "panda-only-purple.svg", bg: "l" },
        { label: "Pink", file: "panda-only-pink.svg", bg: "d" },
        { label: "Orange", file: "panda-only-orange.svg", bg: "d" },
        { label: "Yellow", file: "panda-only-yellow.svg", bg: "d" },
      ],
    },
    {
      id: "word", title: "Wordmark", kind: "svg", zip: "wordmark",
      intro: "Type-only version for tight horizontal spaces: lower thirds, headers, watermarks.",
      items: [
        { label: "White", file: "text-only-levelz-logo-white.svg", bg: "d" },
        { label: "Purple", file: "text-only-levelz-logo-purple.svg", bg: "l" },
        { label: "Pink", file: "text-only-levelz-logo-pink.svg", bg: "d" },
        { label: "Orange", file: "text-only-levelz-logo-orange.svg", bg: "d" },
        { label: "Yellow", file: "text-only-levelz-logo-yellow.svg", bg: "d" },
      ],
    },
    {
      id: "char", title: "Characters", kind: "raster", zip: "characters",
      intro: "Kumo the pixel panda, the flavour crew and the pixel fruit. Scale pixel art in whole multiples (2×, 3×, 4×) and keep smoothing off so the pixels stay crisp.",
      subs: [
        { title: "Kumo the panda", items: [
          { label: "Kumo run · animated", file: "panda-run.gif", bg: "d", pix: true },
          { label: "Kumo · static pose", file: "Panda0003.png", bg: "d", pix: true },
          { label: "Kumo · alternate pose", file: "Panda0010.png", bg: "d", pix: true },
        ] },
        { title: "Flavour crew", items: [
          { label: "Strawberry", file: "characters/char-strawberry.png", bg: "d" },
          { label: "Blueberry", file: "characters/char-blueberry.png", bg: "d" },
          { label: "Raspberry", file: "characters/char-raspberry.png", bg: "d" },
        ] },
        { title: "Pixel fruit & gummy stars", small: true, items: [
          { label: "Strawberry", file: "Strawberry.png", bg: "d", pix: true },
          { label: "Blueberry", file: "Blueberry.png", bg: "d", pix: true },
          { label: "Raspberry", file: "Raspberry.png", bg: "d", pix: true },
          { label: "Orange", file: "Orange.png", bg: "d", pix: true },
          { label: "Pineapple", file: "Pineapple.png", bg: "d", pix: true },
          { label: "Banana", file: "Banana.png", bg: "d", pix: true },
          { label: "Gummy star · purple", file: "Gummy_Purple.png", bg: "d", pix: true },
          { label: "Gummy star · yellow", file: "Gummy_Yellow.png", bg: "d", pix: true },
        ] },
      ],
    },
    {
      id: "prod", title: "Product", kind: "raster", zip: "product", big: true,
      intro: "Pouch and gummy cutouts on transparent backgrounds, high resolution for web, print and promotion. Don't recolour the pouches or swap flavour artwork between them.",
      items: [
        { label: "Sour Mixed Berry · front", file: "new-pouch-design-hero-transparent-background-berry.png", bg: "d" },
        { label: "Sour Tropical Fruit · front", file: "new-pouch-design-hero-transparent-background-tropical.png", bg: "d" },
        { label: "Sour Mixed Berry · back", file: "levelz-energy-pouch-back-mixed-berry.png", bg: "d" },
        { label: "Sour Tropical Fruit · back", file: "levelz-energy-pouch-back-tropical-fruit.png", bg: "d" },
        { label: "Berry pouch · with flourish", file: "levelz-energy-mixed-berry-flourish.png", bg: "d" },
        { label: "Tropical pouch · with flourish", file: "levelz-energy-tropical-fruit-flourish.png", bg: "d" },
        { label: "Sour Mixed Berry · back artwork (flat)", file: "new-pouch-design-back-berry.jpg", bg: "d" },
        { label: "Sour Tropical Fruit · back artwork (flat)", file: "new-pouch-design-back-tropical-jpg.jpg", bg: "d" },
        { label: "Open pouch", file: "levelz-energy-pouch-open-cutout.png", bg: "d" },
        { label: "Gummies spill", file: "levelz-energy-gummies-spill.png", bg: "d", fill: true },
      ],
    },
    {
      id: "bg", title: "Banner backgrounds", kind: "backgrounds",
      intro: "Seven brand colourways with no text or character. Drop your own copy on top. Pick a size, then download.",
    },
    {
      id: "pattern", title: "Pattern", kind: "raster", zip: "pattern", fill: true,
      intro: "The repeating pixel pattern. Use at 10 to 20% opacity as background texture only.",
      items: [
        { label: "Pattern · dark tinted", file: "pattern-repeat-jpg-small-200-tinted.jpg", bg: "d", fill: true },
        { label: "Pattern · white on black", file: "pattern-repeat-png-levelz-energy.png", bg: "d", fill: true },
      ],
    },
    {
      id: "photo", title: "Photography", kind: "raster", zip: "photography", photo: true,
      intro: "Official promotional photography for press, social media and marketing.",
      items: [
        { label: "Tropical pouch with gummy stars", file: "promo/IMG_5149.jpg" },
        { label: "Tropical pouch front", file: "promo/IMG_5161.jpg" },
        { label: "Tropical pouch with controller", file: "promo/IMG_5181.jpg" },
        { label: "Gummy stars close-up", file: "promo/IMG_5227.jpg" },
        { label: "Full range pouch line-up", file: "promo/IMG_5239.jpg" },
        { label: "Tropical pouch with fresh fruit", file: "promo/IMG_5264.jpg" },
        { label: "Mixed Berry pouch with berries", file: "promo/IMG_5282.jpg" },
        { label: "Both flavours at gaming set-up", file: "promo/IMG_5291.jpg" },
        { label: "Tropical pouch at desk set-up", file: "promo/IMG_5295.jpg" },
        { label: "Mixed Berry with headset", file: "promo/IMG_5306.jpg" },
        { label: "Tropical pouch on RGB keyboard", file: "promo/IMG_5318.jpg" },
        { label: "Holding Mixed Berry at set-up", file: "promo/IMG_5360.jpg" },
        { label: "Tropical pouch in hand, gaming", file: "promo/IMG_5445.jpg" },
        { label: "Gaming session overhead shot", file: "promo/IMG_5452.jpg" },
        { label: "Mixed Berry with headset and pad", file: "promo/IMG_5478.jpg" },
      ],
    },
    {
      id: "colour", title: "Colour", kind: "colour",
      intro: "Core palette. Select any swatch to copy the hex. The full palette is in the guidelines.",
    },
  ],

  /* Grounds used by logo-on-colour and their CSS/SVG fills.
     "s" solid, "l" linear (angle, stops), "r" midnight radial glow. */
  grounds: {
    midnight: ["s", "#0a0a12"],
    purple: ["s", "#6633fb"],
    pink: ["s", "#ff158e"],
    yellow: ["s", "#fca41b"],
    white: ["s", "#fcfcfc"],
    electric: ["l", 135, [[0, "#6633fb"], [1, "#ff158e"]]],
    berry: ["l", 135, [[0, "#3b2a8c"], [0.55, "#8e1f55"], [1, "#a41338"]]],
    tropical: ["l", 135, [[0, "#f27729"], [0.35, "#fca41b"], [0.65, "#7bbd3f"], [1, "#ff158e"]]],
  },

  /* Logo on colour, 1080 × 1080. [id, label, logo file, ground]. */
  lockups: {
    logo: {
      title: "Stacked logo · 1080 × 1080", scale: 0.62,
      items: [
        ["white-on-midnight", "White on Midnight", "white-on-dark-levelz-energy-logo.svg", "midnight"],
        ["white-on-purple", "White on Purple", "white-on-dark-levelz-energy-logo.svg", "purple"],
        ["white-on-pink", "White on Pink", "white-on-dark-levelz-energy-logo.svg", "pink"],
        ["white-on-electric", "White on Electric", "white-on-dark-levelz-energy-logo.svg", "electric"],
        ["white-on-berry", "White on Berry", "white-on-dark-levelz-energy-logo.svg", "berry"],
        ["black-on-yellow", "Black on Yellow", "black-on-white-levelz-energy-logo.svg", "yellow"],
        ["black-on-white", "Black on White", "black-on-white-levelz-energy-logo.svg", "white"],
        ["pink-on-midnight", "Pink on Midnight", "levelz-logo-pink.svg", "midnight"],
        ["yellow-on-midnight", "Yellow on Midnight", "levelz-logo-yellow.svg", "midnight"],
      ],
    },
    panda: {
      title: "Profile picture · panda mark · 1080 × 1080", scale: 0.5,
      items: [
        ["white-on-purple", "White on Purple", "panda-only-white.svg", "purple"],
        ["white-on-pink", "White on Pink", "panda-only-white.svg", "pink"],
        ["white-on-electric", "White on Electric", "panda-only-white.svg", "electric"],
        ["white-on-midnight", "White on Midnight", "panda-only-white.svg", "midnight"],
        ["pink-on-midnight", "Pink on Midnight", "panda-only-pink.svg", "midnight"],
        ["yellow-on-purple", "Yellow on Purple", "panda-only-yellow.svg", "purple"],
        ["purple-on-yellow", "Purple on Yellow", "panda-only-purple.svg", "yellow"],
      ],
    },
  },
  /* Ready-made round profile picture (supplied as PNG). */
  profileCircle: { label: "Round profile picture · 512 × 512", file: "panda-profile-picture-circle.png" },

  /* Banner backgrounds: colourways × sizes. bd = frame colour. */
  backgrounds: [
    { id: "electric", name: "Electric", fill: ["l", 90, [[0, "#6633fb"], [1, "#ff158e"]]], bd: "#000000" },
    { id: "berry", name: "Sour Mixed Berry", fill: ["l", 135, [[0, "#3b2a8c"], [0.55, "#8e1f55"], [1, "#a41338"]]], bd: "#000000" },
    { id: "tropical", name: "Tropical", fill: ["l", 135, [[0, "#f27729"], [0.35, "#fca41b"], [0.65, "#7bbd3f"], [1, "#ff158e"]]], bd: "#000000" },
    { id: "pink", name: "Pink", fill: ["s", "#ff158e"], bd: "#000000" },
    { id: "purple", name: "Purple", fill: ["s", "#6633fb"], bd: "#000000" },
    { id: "yellow", name: "Yellow", fill: ["s", "#fca41b"], bd: "#000000" },
    { id: "midnight", name: "Midnight", fill: ["r", "#0a0a12"], bd: "#6633fb" },
  ],
  formats: [
    { id: "hd", w: 1920, h: 1080, use: "Stream scenes, YouTube" },
    { id: "hd720", w: 1280, h: 720, use: "Thumbnails" },
    { id: "web", w: 800, h: 450, use: "Web and email" },
    { id: "wide", w: 1500, h: 500, use: "X / Twitter header" },
    { id: "square", w: 1080, h: 1080, use: "Instagram post" },
    { id: "story", w: 1080, h: 1920, use: "Stories, TikTok" },
  ],

  /* Core colour swatches on the assets page. */
  core: [
    ["Purple", "#6633fb"], ["Pink", "#ff158e"], ["Orange", "#f27729"],
    ["Yellow", "#fca41b"], ["White", "#fcfcfc"], ["Black", "#0a0a12"],
  ],

  /* Quick usage rules (assets page + guidelines). */
  quickRules: {
    do: [
      "Use the files exactly as supplied",
      "Keep the logo on a plain area of your layout",
      "Say \"sugar-free energy gummies\"",
      "Link to levelzenergy.co.uk",
    ],
    dont: [
      "Recolour, stretch, outline or add effects to the logo",
      "Add timing claims (\"kicks in within X minutes\") or health promises",
      "Place the mark on busy photography without a background",
      "Combine Levelz with other energy brands in one graphic",
    ],
  },

  /* ------------------------------------------------------------------
     Guidelines page
     ------------------------------------------------------------------ */
  logos: [
    { file: "white-on-dark-levelz-energy-logo.svg", bg: "dark", label: "Primary: White on Dark", sub: "Default. Use on all dark backgrounds." },
    { file: "black-on-white-levelz-energy-logo.svg", bg: "white", label: "Reversed: Black on White", sub: "For light background contexts only." },
    { file: "accent-purple-on-dark-levelz-energy-logo.svg", bg: "dark", label: "Accent: Purple on Dark", sub: "Featured placements and highlights." },
    { file: "white-on-dark-levelz-energy-logo.svg", bg: "purple", label: "Knockout: White on Purple", sub: "Promotional and high-impact uses." },
  ],

  logoRules: [
    { ok: false, img: "dont-stretch-levelz-logo.svg", title: "Don't stretch or distort", text: "Always scale the logo uniformly. Never compress, expand, or skew." },
    { ok: false, img: "dont-recolour-levelz-energy-logo.svg", title: "Don't recolour", text: "Only use the four approved colour treatments shown above." },
    { ok: false, img: "dont-add-effects-levelz-energy-logo.svg", title: "Don't add effects", text: "No drop shadows, glows, outlines, bevels, gradients, or 3D effects." },
    { ok: false, img: "dont-crop-levelz-logo.svg", title: "Don't crop or obscure", text: "The full wordmark must be visible at all times. Never partially hide it." },
    { ok: false, img: "dont-rotate-levelz-logo.svg", title: "Don't rotate", text: "The logo always sits horizontally. Never angle, flip, or rotate." },
    { ok: true, title: "Do use ® where required", text: "Include the registered trademark symbol at the top-right of the wordmark in formal contexts." },
  ],

  /* Colour. Values match src/css/tokens.css; keep them in step. */
  colours: [
    {
      group: "Core brand",
      items: [
        { name: "Levelz Purple", hex: "#6633fb", token: "--levelz-purple" },
        { name: "Levelz Pink", hex: "#ff158e", token: "--levelz-pink" },
        { name: "Levelz Orange", hex: "#f27729", token: "--levelz-orange" },
        { name: "Levelz Yellow", hex: "#fca41b", token: "--levelz-yellow" },
        { name: "Levelz White", hex: "#fcfcfc", token: "--levelz-white" },
        { name: "Levelz Black", hex: "#0a0a12", token: "--levelz-black" },
      ],
    },
    {
      group: "Sour Mixed Berry range",
      items: [
        { name: "Berry Violet", hex: "#3b2a8c", token: "--berry-violet" },
        { name: "Berry Plum", hex: "#5c2a6e", token: "--berry-plum" },
        { name: "Berry Magenta", hex: "#8e1f55", token: "--berry-magenta" },
        { name: "Berry Crimson", hex: "#a41338", token: "--berry-crimson" },
      ],
    },
    {
      group: "Sour Tropical Fruit range",
      items: [
        { name: "Tropical Orange", hex: "#f27729", token: "--tropical-orange" },
        { name: "Tropical Amber", hex: "#fca41b", token: "--tropical-amber" },
        { name: "Tropical Lime", hex: "#7bbd3f", token: "--tropical-lime" },
        { name: "Tropical Pink", hex: "#ff158e", token: "--tropical-pink" },
      ],
    },
    {
      group: "Neutrals",
      items: [
        { name: "Ink 0 (inset)", hex: "#000000", token: "--ink-0" },
        { name: "Ink 1 (page)", hex: "#0a0a12", token: "--ink-1" },
        { name: "Ink 2 (raised)", hex: "#12111c", token: "--ink-2" },
        { name: "Ink 3 (cards)", hex: "#1b1a28", token: "--ink-3" },
        { name: "Ink 4", hex: "#262438", token: "--ink-4" },
        { name: "Ink 5 (borders)", hex: "#3a3752", token: "--ink-5" },
      ],
    },
  ],
  gradients: [
    { name: "Berry", value: "linear-gradient(135deg,#3b2a8c 0%,#8e1f55 55%,#a41338 100%)", use: "Sour Mixed Berry content" },
    { name: "Tropical", value: "linear-gradient(135deg,#f27729 0%,#fca41b 35%,#7bbd3f 65%,#ff158e 100%)", use: "Sour Tropical Fruit content" },
    { name: "Electric", value: "linear-gradient(90deg,#6633fb 0%,#ff158e 100%)", use: "Sign-ups and community banners" },
  ],

  /* Press kit: founders (pixel sprites from src/brand/media). */
  founders: [
    { name: "Ian", img: "image-removebg-preview.png", role: "Co-Founder · Social Media & Strategy", bio: "Co-owner of Levelz Energy. Gamer at heart, my all-time favourites are Elden Ring, Halo 3, Apex Legends, and Runescape." },
    { name: "Justin", img: "justin-sprite.png", role: "Co-Founder · Finance & Planning", bio: "Co-owner of Levelz Energy. Favourite games: Elden Ring, GTA: San Andreas and COD BO1." },
    { name: "Fab", img: "fab-sprite.png", role: "Social Media & Data", bio: "A lifelong gamer with a passion for gaming communities. My favourite multiplayer games of all time are Apex Legends, Marvel Rivals, COD BO2 and MW2." },
    { name: "Ben", img: "ben-sprite-2-1.png", role: "e-Sports & Collaboration", bio: "Favourite games: Elden Ring, Halo: Combat Evolved and Final Fantasy Online." },
    { name: "Rich", img: "rich-sprite-removebg-preview.png", role: "Web & Brand", bio: "Keen PC gamer. My favourites are mainly single player: Homeworld, Dishonored/Dishonored 2 and TES: Oblivion." },
  ],

  /* Showcase: partners using the brand. Photos in src/brand/partners/
     (deliberately kept out of the downloadable ZIP). */
  partners: [
    { name: "abicoops", image: "abicoops.JPG", type: "Streamer" },
    { name: "aidenshack", image: "aidenshack.JPG", type: "Streamer" },
    { name: "depthplayscod", image: "depthplayscod.JPG", type: "Streamer" },
    { name: "lilgoona", image: "lilgoona.jpeg", type: "Streamer" },
    { name: "marzgaming02", image: "marzgaming02.JPG", type: "Streamer" },
    { name: "nathanyeadon", image: "nathanyeadon.jpeg", type: "Streamer" },
    { name: "tobiasdafirst", image: "tobiasdafirst.JPG", type: "Streamer" },
    { name: "trisp", image: "trisp.JPG", type: "Streamer" },
    { name: "the_jameslife", image: "thejameslife.JPG", type: "Streamer" },
    { name: "northernsausagettv", image: "northernsausage.JPG", type: "Streamer" },
  ],

  credentials: [
    { icon: "®", label: "UK Registered Trademark" },
    { icon: "🏢", label: "Companies House Registered" },
    { icon: "🌿", label: "Vegan & Vegetarian" },
    { icon: "🛡️", label: "Product Liability Insured" },
    { icon: "🇬🇧", label: "Made in the UK" },
  ],
};

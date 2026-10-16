/* Site-wide globals. Change a value here and every page updates.
   Anything in [SQUARE BRACKETS] is a placeholder still to be filled in. */
export default {
  name: "Levelz Energy",
  legalName: "Levelz Energy Ltd",
  url: "https://levelzenergy.co.uk",
  email: "hello@levelzenergy.co.uk",
  companyNo: "16192753",
  registeredIn: "England & Wales",
  address: "Norwich, Norfolk, NR1",
  phone: "+44 7500 069041",
  phoneHref: "+447500069041",
  businessTag: "#business",
  trademark: "LEVELZ ENERGY® and the LEVELZ ENERGY logo are registered trademarks of Levelz Energy Ltd in the United Kingdom (UK00004156849). All rights reserved.",
  ogImage: "/og-image.jpg",
  themeColor: "#0a0a12",

  /* Social profiles. Used in the header, footer and contact page.
     Icons are the official brand assets in src/assets/icons/social/; a link is
     only shown once its icon file is there. */
  social: [
    { id: "tiktok", label: "TikTok", handle: "@levelz_energy", url: "https://www.tiktok.com/@levelz_energy", icon: "/assets/icons/social/tiktok.png" },
    { id: "instagram", label: "Instagram", handle: "@levelz_energy", url: "https://www.instagram.com/levelz_energy/", icon: "/assets/icons/social/instagram.png" },
    { id: "discord", label: "Discord", handle: "Levelz Discord", url: "https://discord.gg/zcPdTJg37Z", icon: "/assets/icons/social/discord.svg" },
  ],

  /* Other official profiles for the Organization schema (sameAs) only, e.g.
     YouTube, LinkedIn, Twitch, Wikidata. Not shown on the page. */
  sameAs: [],

  /* Statutory warning, shown on every page. */
  warning:
    "Not recommended for children or pregnant or breastfeeding women. Not suitable for under 18s. Do not exceed 2 gummies in 24 hours. Food supplements should not be used as a substitute for a varied, balanced diet and healthy lifestyle.",
  warningLead: "WARNING: HIGH CAFFEINE CONTENT (150mg per 2 gummies).",

  footerLinks: [
    { href: "/blog/", label: "Blog" },
    { href: "/about", label: "About" },
    { href: "/faq", label: "FAQ" },
    { href: "/shipping", label: "Shipping & returns" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    /* Partner brand portal: noindex, and linked from nowhere else on the site. */
    { href: "/brand/", label: "Brand portal", rel: "nofollow" },
  ],
};

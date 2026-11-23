/* Structured data shared across pages. One Organization (@id #org) and one
   WebSite (@id #website) that every other entity points at, so Google and AI
   engines see a single brand. Pages list the entities they want with
   `ld: [org, website, product]` in front matter (rendered in head.njk);
   blog posts pull `org` into their graph in eleventy.config.js. */
import site from "./site.js";
import arcade from "./arcade.js";
import product from "./product.js";
import shopify from "./shopify.js";

const url = site.url;
const ORG = `${url}/#org`;

/* Offers need a price end date for merchant listings: the end of next year,
   so it rolls forward on every build. */
const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;
/* When the current price started: the day this site went live. */
const validFrom = "2026-10-16";

const org = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG,
  name: site.name,
  legalName: site.legalName,
  url: `${url}/`,
  logo: { "@type": "ImageObject", url: `${url}/icon-512.png`, width: 512, height: 512 },
  image: `${url}${site.ogImage}`,
  description: "Sugar-free, vegan caffeine gummies made by UK gamers. 150mg caffeine per two-gummy serving with L-theanine and Lion's Mane.",
  email: site.email,
  telephone: site.phone,
  address: { "@type": "PostalAddress", addressLocality: "Norwich", addressRegion: "Norfolk", postalCode: "NR1", addressCountry: "GB" },
  contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: site.email, telephone: site.phone, areaServed: "GB", availableLanguage: "en-GB" },
  identifier: { "@type": "PropertyValue", propertyID: "Companies House", value: site.companyNo },
  sameAs: [...site.social.map((s) => s.url), ...(site.sameAs || [])],
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${url}/#website`,
  name: site.name,
  alternateName: "Levelz",
  url: `${url}/`,
  inLanguage: "en-GB",
  publisher: { "@id": ORG },
};

const shipping = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "GBP" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "GB" },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    /* Orders go out the next working day. */
    handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
    businessDays: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((d) => `https://schema.org/${d}`),
    },
    transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 3, unitCode: "DAY" },
  },
};

const returns = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "GB",
  returnPolicyCountry: "GB",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/ReturnShippingFees",
  refundType: "https://schema.org/FullRefund",
  merchantReturnLink: `${url}/shipping`,
};

const offer = (f, page) => ({
  "@type": "Offer",
  sku: shopify.variants[f.id] || f.id,
  gtin13: f.gtin,
  price: f.price,
  priceCurrency: "GBP",
  validFrom,
  priceValidUntil,
  availability: "https://schema.org/InStock",
  itemCondition: "https://schema.org/NewCondition",
  url: page,
  seller: { "@id": ORG },
  shippingDetails: shipping,
  hasMerchantReturnPolicy: returns,
});

/* Every gallery shot, both flavours, without repeats. */
const images = [...new Set(Object.values(product.shots).flat().map((s) => url + s.src))];

const productLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  "@id": `${url}/gummies#product`,
  name: "Levelz Energy Caffeine Gummies",
  url: `${url}/gummies`,
  brand: { "@type": "Brand", name: site.name },
  manufacturer: { "@id": ORG },
  category: "Food supplement",
  description: "Sugar-free, vegan caffeine gummies. 150mg caffeine per two-gummy serving (90mg caffeine anhydrous, 60mg from guarana), with Lion's Mane, L-theanine and L-tyrosine. 60 gummies (30 servings) per pouch.",
  image: images,
  audience: { "@type": "PeopleAudience", suggestedMinAge: 18 },
  additionalProperty: [
    { "@type": "PropertyValue", name: "Caffeine per serving", value: "150mg" },
    { "@type": "PropertyValue", name: "Gummies per pouch", value: "60" },
    { "@type": "PropertyValue", name: "Sugar", value: "Sugar-free" },
    { "@type": "PropertyValue", name: "Suitable for", value: "Vegan, gluten-free" },
  ],
  offers: arcade.flavours.map((f) => ({ ...offer(f, `${url}/gummies`), name: f.name })),
};

/* One Product per flavour, for the per-flavour pages (/gummies/<slug>). */
const variants = Object.fromEntries(
  arcade.flavours.map((f) => {
    const page = `${url}/gummies/${f.slug}`;
    const { offers, image, ...shared } = productLd;
    return [f.id, {
      ...shared,
      "@id": `${page}#product`,
      name: `Levelz Energy Caffeine Gummies: ${f.name}`,
      url: page,
      sku: shopify.variants[f.id] || f.id,
      gtin13: f.gtin,
      image: product.shots[f.id].map((sh) => url + sh.src),
      additionalProperty: [...shared.additionalProperty, { "@type": "PropertyValue", name: "Flavour", value: f.name }],
      isVariantOf: { "@id": `${url}/gummies#group` },
      offers: offer(f, page),
    }];
  })
);

/* /gummies: the group the two flavour pages belong to. Each variant has its
   own URL (/gummies/<slug>), so Google can list both flavours. */
const group = {
  "@context": "https://schema.org",
  "@type": "ProductGroup",
  "@id": `${url}/gummies#group`,
  name: productLd.name,
  url: `${url}/gummies`,
  productGroupID: "levelz-caffeine-gummies",
  brand: productLd.brand,
  manufacturer: productLd.manufacturer,
  category: productLd.category,
  description: productLd.description,
  image: productLd.image,
  audience: productLd.audience,
  hasVariant: arcade.flavours.map((f) => {
    const { "@context": _, isVariantOf, ...v } = variants[f.id];
    return v;
  }),
};

/* Store-wide returns policy, so it also applies to anything without its own. */
org.hasMerchantReturnPolicy = returns;

export default { org, website, product: productLd, group, variants };

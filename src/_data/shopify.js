/* Shopify connection. Fill these in from Shopify admin, then rebuild.
   Until storeDomain and storefrontToken are set the cart still works on the
   site, and "Check out" explains that checkout is not open yet.

   - storeDomain: the permanent xxxx.myshopify.com domain (no https://)
   - storefrontToken: PUBLIC Storefront API token from the Headless channel.
     It is designed to be visible in the browser. Never put an Admin API
     token here.
   - variants / sellingPlans: numeric IDs from the product's variant page. */
export default {
  storeDomain: "levelz-energy.myshopify.com",
  storefrontToken: "88d48518d3123de4e9a3e3fb23711d0e",
  apiVersion: "2025-07",
  accountUrl: "",
  variants: { berry: "57204774142300", tropical: "57283131867484" },
  sellingPlans: { berry: "692476871004", tropical: "692476871004" },
};

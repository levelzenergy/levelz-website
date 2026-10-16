/* Shopify hand-off — cart permalinks.
   The arcade cart stays ours; Shopify takes over at checkout via a permalink
   of the form  /cart/{variantId}:{qty},{variantId}:{qty}  so a mixed bundle
   arrives intact. No API key, no SDK, no CORS, works on a static Netlify host.

   TO GO LIVE, fill in the three marked values below. Until DOMAIN is set the
   site keeps using the prototype checkout screen, so it is safe to deploy now. */

window.LZ_SHOPIFY = {
  /* 1. Your permanent Shopify domain, no https:// and no trailing slash.
        Admin → Settings → Domains → the ".myshopify.com" one. */
  DOMAIN: '',

  /* 2. Variant IDs, not product IDs. Admin → Products → open the flavour →
        click the variant → the URL ends /variants/1234567890. Digits only. */
  VARIANTS: {
    berry: '',
    tropical: ''
  },

  /* 3. Selling plan IDs for the monthly subscription, if you run one
        (Shopify Subscriptions app → plan → the ID in the URL). Leave blank
        and subscriptions fall back to a normal one-off purchase. */
  SELLING_PLANS: {
    berry: '',
    tropical: ''
  },

  /* Discount code applied automatically at checkout, e.g. a Bamboo Hop reward. */
  discountFor(cart, wonCode) { return wonCode || ''; },

  configured() {
    return !!this.DOMAIN && Object.values(this.VARIANTS).some(Boolean);
  },

  /* cart: the shop's { 'flavour:bundle': {flavour,bundle,qty} } map. */
  checkoutUrl(cart, wonCode) {
    if (!this.configured()) return null;
    const D = window.LZ_ARCADE;
    const parts = [];
    let sub = false;
    Object.values(cart).forEach(line => {
      const id = this.VARIANTS[line.flavour];
      if (!id || line.qty < 1) return;
      const b = (D.bundles || []).find(x => x.id === line.bundle);
      const plan = b && b.sub ? this.SELLING_PLANS[line.flavour] : '';
      if (b && b.sub) sub = true;
      parts.push(id + ':' + line.qty + (plan ? '?selling_plan=' + plan : ''));
    });
    if (!parts.length) return null;
    const q = [];
    const code = this.discountFor(cart, wonCode);
    if (code) q.push('discount=' + encodeURIComponent(code));
    /* Bundle pricing lives in Shopify as an automatic quantity discount, so the
       per-pouch rate is applied there rather than passed in the URL. */
    q.push('ref=arcade');
    if (sub) q.push('attributes[Plan]=Monthly');
    return 'https://' + this.DOMAIN + '/cart/' + parts.join(',') + (q.length ? '?' + q.join('&') : '');
  },

  /* Straight to checkout with one variant — used by the product page. */
  buyNowUrl(flavour, qty, wonCode) {
    const cart = {}; cart[flavour + ':single'] = { flavour, bundle: 'single', qty: qty || 1 };
    return this.checkoutUrl(cart, wonCode);
  },

  go(cart, wonCode) {
    const url = this.checkoutUrl(cart, wonCode);
    if (!url) return false;
    window.location.href = url;
    return true;
  }
};

/* Shopify checkout hand-off using the Storefront API cart.
   Settings come from src/_data/shopify.js (written into the page as JSON).
   Until the store domain and public token are filled in, configured() is
   false and the cart drawer says checkout is not open yet. */
import { DATA } from './store.js';
import { ids } from './track.js';

const S = DATA.shopify || {};

export const configured = () => !!(S.storeDomain && S.storefrontToken && Object.values(S.variants || {}).some(Boolean));

/* For the "Buy with Shop Pay" button on the product page. */
export const shopPayStore = () => `https://${S.storeDomain}`;
export const variantId = (flavour) => (S.variants || {})[flavour] || '';

async function gql(query, variables) {
  const res = await fetch(`https://${S.storeDomain}/api/${S.apiVersion}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': S.storefrontToken },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error('Shopify responded ' + res.status);
  const json = await res.json();
  if (json.errors && json.errors.length) throw new Error(json.errors[0].message);
  return json.data;
}

const CART_CREATE = `mutation cartCreate($input: CartInput!) {
  cartCreate(input: $input) {
    cart { id checkoutUrl }
    userErrors { field message }
  }
}`;

/* Builds a Shopify cart from our lines and returns its checkout URL.
   lines: [{ flavour, qty, sub }] */
export async function checkoutUrl(lines) {
  const items = lines
    .filter((l) => S.variants[l.flavour] && l.qty > 0)
    .map((l) => {
      const item = { merchandiseId: `gid://shopify/ProductVariant/${S.variants[l.flavour]}`, quantity: l.qty };
      const plan = l.sub && S.sellingPlans && S.sellingPlans[l.flavour];
      if (plan) item.sellingPlanId = `gid://shopify/SellingPlan/${plan}`;
      return item;
    });
  if (!items.length) throw new Error('Nothing in the basket can be bought yet.');
  /* Hidden attributes (leading _) carry our visit ID through Shopify's checkout
     and onto the order, so /admin/ can match a sale to the journey before it. */
  const attributes = [{ key: 'source', value: 'levelzenergy.co.uk' }];
  const me = ids();
  if (me) attributes.push({ key: '_lz_sid', value: me.sid }, { key: '_lz_vid', value: me.vid });
  const data = await gql(CART_CREATE, { input: { lines: items, attributes } });
  const r = data.cartCreate;
  if (r.userErrors && r.userErrors.length) throw new Error(r.userErrors[0].message);
  return r.cart.checkoutUrl;
}

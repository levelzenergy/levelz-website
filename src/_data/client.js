import arcade from "./arcade.js";
import product from "./product.js";
import shopify from "./shopify.js";
import guides from "./guides.js";
import thumbs from "./thumbs.js";
import { markData } from "../../lib/brand.js";

/* The slice of shop data the browser needs (cart lines, narrator, widgets).
   Written into each arcade page as JSON. `art` is the small thumbnail. */
export default async function () {
  const t = await thumbs();
  return markData({
  flavours: arcade.flavours.map(({ id, name, price, art, tagline, blurb, ingredients }) => ({ id, name, price, art: t[id] || art, tagline, blurb, ingredients })),
  flavourStats: Object.fromEntries(arcade.flavours.map((f) => [f.id, f.stats])),
  bundles: arcade.bundles,
  narration: arcade.narration,
  powerups: arcade.powerups,
  crew: arcade.crew.map(({ name, role, sprite, bio, picks, session, setup, why }) => ({ name, role, sprite, bio, picks, session, setup, why })),
  shots: product.shots,
  actives: product.actives,
  shopify,
  guides,
  });
}

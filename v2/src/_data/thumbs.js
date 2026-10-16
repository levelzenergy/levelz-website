import Image from "@11ty/eleventy-img";
import arcade from "./arcade.js";

/* Small pouch images for places that show the pack at thumbnail size
   (crew pick panel, cart lines, bundle rows). Generated once per build
   so the browser never downloads the full 2400px pouch for an 84px slot. */
export default async function () {
  const out = {};
  for (const f of arcade.flavours) {
    const meta = await Image("src" + f.art, {
      widths: [168],
      formats: ["webp"],
      outputDir: "./_site/img/",
      urlPath: "/img/",
    });
    out[f.id] = meta.webp[0].url;
  }
  return out;
}

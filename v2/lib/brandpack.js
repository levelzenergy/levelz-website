import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import sharp from "sharp";

/* Brand portal asset pack, built at build time (the Claude Design page did
   this in the browser with html-to-image + JSZip, which the CSP blocks).
   Generates into a cache folder, so it only re-renders when the config or
   source logos change:
     png/<group>/<logo>.png                        2000px PNG of every vector logo
     logo-on-colour/<logo|panda>/levelz-…-1080.svg/png
     backgrounds/<WxH>/levelz-background-<id>-<WxH>.svg/png
   packManifest() lists every file that goes in the "Download all" ZIP. */

const SELF = readFileSync(new URL(import.meta.url));
const PNG_SIZE = 2000;

/* ---- fills ---- */
export function cssFill(g) {
  if (g[0] === "s") return g[1];
  if (g[0] === "r") return `radial-gradient(ellipse at 80% 50%,rgba(102,51,251,.55),rgba(10,10,18,0) 60%),${g[1]}`;
  return `linear-gradient(${g[1]}deg,${g[2].map(([o, c]) => `${c} ${o * 100}%`).join(",")})`;
}

function svgFill(g, w, h) {
  if (g[0] === "s") return { defs: "", body: `<rect width="${w}" height="${h}" fill="${g[1]}"/>` };
  if (g[0] === "r") {
    return {
      defs: `<radialGradient id="lzr" cx=".8" cy=".5" r="1.13"><stop offset="0" stop-color="#6633fb" stop-opacity=".55"/><stop offset=".6" stop-color="#0a0a12" stop-opacity="0"/></radialGradient>`,
      body: `<rect width="${w}" height="${h}" fill="${g[1]}"/><rect width="${w}" height="${h}" fill="url(#lzr)"/>`,
    };
  }
  const [x2, y2] = g[1] === 90 ? [1, 0] : [1, 1];
  return {
    defs: `<linearGradient id="lzg" x1="0" y1="0" x2="${x2}" y2="${y2}">${g[2].map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`,
    body: `<rect width="${w}" height="${h}" fill="url(#lzg)"/>`,
  };
}

/* ---- SVG helpers ---- */
const viewBox = (svg) => {
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
  const [, , w, h] = (vb || "0 0 1000 1000").split(/[\s,]+/).map(Number);
  return [w, h];
};
/* The logo as a nested <svg> placed at x/y with a given size; strips the XML
   declaration and any embedded metadata. */
const placeLogo = (svg, x, y, w, h) =>
  svg
    .replace(/<\?xml[^>]*\?>/, "")
    .replace(/<metadata>[\s\S]*?<\/metadata>/, "")
    .replace(/<svg\b/, `<svg x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"`)
    .trim();

function lockupSvg(logoSvg, ground, scale) {
  const S = 1080;
  const [lw, lh] = viewBox(logoSvg);
  const h = S * scale;
  const w = (h * lw) / lh;
  const f = svgFill(ground, S, S);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><defs>${f.defs}</defs>${f.body}${placeLogo(logoSvg, (S - w) / 2, (S - h) / 2, w, h)}</svg>`;
}

function backgroundSvg(bg, w, h, tile, tileSize) {
  const bw = w / h >= 3 ? 6 : 8;
  const f = svgFill(bg.fill, w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${f.defs}<pattern id="lzt" width="${tileSize}" height="${tileSize}" patternUnits="userSpaceOnUse"><image width="${tileSize}" height="${tileSize}" href="${tile}" xlink:href="${tile}"/></pattern></defs>${f.body}<rect width="${w}" height="${h}" fill="url(#lzt)" opacity=".08"/><rect x="${bw / 2}" y="${bw / 2}" width="${w - bw}" height="${h - bw}" fill="none" stroke="${bg.bd}" stroke-width="${bw}"/></svg>`;
}

const sized = (svg, maxSide) => {
  const [w, h] = viewBox(svg);
  const k = maxSide / Math.max(w, h);
  return svg.replace(/<svg\b/, `<svg width="${Math.round(w * k)}" height="${Math.round(h * k)}"`);
};
const toPng = (svg) => sharp(Buffer.from(svg)).png({ compressionLevel: 9, adaptiveFiltering: true }).toBuffer();

/* ---- public ---- */
export const bgName = (bg, f) => `levelz-background-${bg.id}-${f.w}x${f.h}`;
export const lockupName = (k, id) => `levelz-${k}-${id}-1080`;
export const pngName = (file) => basename(file).replace(/\.svg$/i, ".png");

const svgGroups = (cfg) => cfg.pack.filter((g) => g.kind === "svg");

/* Render every generated file into cacheDir (skipped if the inputs haven't
   changed since the last build). Returns cacheDir. */
export async function buildPack(cfg, { mediaDir, tileFile, tileSize, cacheDir }) {
  const read = (f) => readFileSync(join(mediaDir, f), "utf8");
  const logoFiles = new Set([
    ...svgGroups(cfg).flatMap((g) => g.items.map((i) => i.file)),
    ...Object.values(cfg.lockups).flatMap((l) => l.items.map((i) => i[2])),
  ]);
  const hash = createHash("sha1")
    .update(SELF)
    .update(JSON.stringify([cfg.pack, cfg.lockups, cfg.grounds, cfg.backgrounds, cfg.formats, tileSize]))
    .update(readFileSync(tileFile));
  for (const f of [...logoFiles].sort()) hash.update(read(f));
  const key = hash.digest("hex");
  const stamp = join(cacheDir, ".key");
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === key) return cacheDir;

  rmSync(cacheDir, { recursive: true, force: true });
  const out = (rel, data) => {
    const p = join(cacheDir, rel);
    mkdirSync(join(p, ".."), { recursive: true });
    writeFileSync(p, data);
  };
  const jobs = [];

  for (const g of svgGroups(cfg)) {
    for (const i of g.items) jobs.push(toPng(sized(read(i.file), PNG_SIZE)).then((b) => out(`png/${g.id}/${pngName(i.file)}`, b)));
  }
  for (const [k, l] of Object.entries(cfg.lockups)) {
    for (const [id, , logo, ground] of l.items) {
      const svg = lockupSvg(read(logo), cfg.grounds[ground], l.scale);
      out(`logo-on-colour/${k}/${lockupName(k, id)}.svg`, svg);
      jobs.push(toPng(svg).then((b) => out(`logo-on-colour/${k}/${lockupName(k, id)}.png`, b)));
    }
  }
  const tile = "data:image/png;base64," + readFileSync(tileFile).toString("base64");
  for (const f of cfg.formats) {
    for (const bg of cfg.backgrounds) {
      const svg = backgroundSvg(bg, f.w, f.h, tile, tileSize);
      const rel = `backgrounds/${f.w}x${f.h}/${bgName(bg, f)}`;
      out(`${rel}.svg`, svg);
      jobs.push(toPng(svg).then((b) => out(`${rel}.png`, b)));
    }
  }
  await Promise.all(jobs);
  writeFileSync(stamp, key);
  return cacheDir;
}

/* Every file in the "Download all" ZIP as [path in zip, source file].
   packDir = generated files; partner photos live outside mediaDir so they
   can never end up in here. */
export function packManifest(cfg, { mediaDir, packDir }) {
  const list = [];
  const used = new Set();
  const media = (zipPath, file) => { used.add(file); list.push([zipPath, join(mediaDir, file)]); };
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  for (const g of cfg.pack) {
    if (g.kind === "svg") {
      for (const i of g.items) {
        media(`${g.zip}/svg/${basename(i.file)}`, i.file);
        list.push([`${g.zip}/png/${pngName(i.file)}`, join(packDir, `png/${g.id}/${pngName(i.file)}`)]);
      }
    } else if (g.kind === "raster") {
      const subs = g.subs || [{ items: g.items }];
      for (const s of subs) for (const i of s.items) media(`${g.zip}/${s.title ? slug(s.title) + "/" : ""}${basename(i.file)}`, i.file);
    } else if (g.kind === "lockups") {
      for (const [k, l] of Object.entries(cfg.lockups)) {
        for (const [id] of l.items) for (const ext of ["svg", "png"]) {
          list.push([`logo-on-colour/${k}/${lockupName(k, id)}.${ext}`, join(packDir, `logo-on-colour/${k}/${lockupName(k, id)}.${ext}`)]);
        }
      }
      media(`logo-on-colour/panda/${basename(cfg.profileCircle.file)}`, cfg.profileCircle.file);
    } else if (g.kind === "backgrounds") {
      for (const f of cfg.formats) for (const bg of cfg.backgrounds) for (const ext of ["svg", "png"]) {
        list.push([`backgrounds/${f.w}x${f.h}/${bgName(bg, f)}.${ext}`, join(packDir, `backgrounds/${f.w}x${f.h}/${bgName(bg, f)}.${ext}`)]);
      }
    }
  }

  /* Anything else in src/brand/media (founder sprites, guideline examples). */
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));
  for (const abs of walk(mediaDir).sort()) {
    const rel = relative(mediaDir, abs).split("\\").join("/");
    if (!used.has(rel)) list.push([`guidelines-and-press/${rel}`, abs]);
  }
  return list;
}

export function packReadme(cfg, count) {
  return `LEVELZ ENERGY - BRAND ASSET PACK v${cfg.version}
${count} files. Every vector logo is supplied as SVG and as a 2000px PNG.

logo/                  Primary lockup (svg/ + png/)
panda/                 Standalone panda mark (svg/ + png/)
wordmark/              Type-only logo (svg/ + png/)
logo-on-colour/        Logo and panda mark on brand grounds, 1080 x 1080, plus a round profile picture
characters/            Kumo the panda, the flavour crew, pixel fruit and gummy stars.
                       Scale pixel art in whole multiples (2x, 3x, 4x) with smoothing off.
product/               Pouch and gummy cutouts, transparent
backgrounds/           Blank banner backgrounds, ${cfg.backgrounds.length} colourways x ${cfg.formats.length} sizes (svg + png)
pattern/               Brand pattern tiles
photography/           Promotional photography
guidelines-and-press/  Founder sprites and logo-usage examples

DO: use files as supplied, keep the logo on a plain area, link to levelzenergy.co.uk
DON'T: recolour/stretch the logo, add timing or health claims, combine Levelz
with other energy brands in one graphic

Use of these files is subject to the Partner Asset Usage Terms:
https://levelzenergy.co.uk/brand/legal/#terms

Questions: ${cfg.email}
`;
}

import { readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, extname } from "node:path";
import { deflateRawSync } from "node:zlib";

/* Minimal ZIP writer for the brand portal's "Download all" file (replaces the
   old download-all.php, which built the ZIP on every request). No
   dependencies: images are stored as-is (already compressed), text formats
   like SVG are deflated. Only the files passed in go in the ZIP. */

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/* Write a ZIP of `entries`: [path inside the zip, source file path or Buffer]. */
export function zipFiles(entries, outFile) {
  const DEFLATE = new Set([".svg", ".pdf", ".txt"]);
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const [zipPath, src] of entries) {
    const file = typeof src === "string" ? src : null;
    const ext = extname(zipPath).toLowerCase();
    const name = Buffer.from(zipPath, "utf8");
    const raw = file ? readFileSync(file) : src;
    const method = DEFLATE.has(ext) ? 8 : 0;
    const data = method ? deflateRawSync(raw) : raw;
    const crc = crc32(raw);
    const t = file ? statSync(file).mtime : new Date();
    const time = (t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1);
    const date = ((Math.max(t.getFullYear(), 1980) - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate();

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name, data);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(date, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);

    offset += local.length + name.length + data.length;
  }

  const count = centrals.length / 2;
  const centralSize = centrals.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, Buffer.concat([...locals, ...centrals, end]));
  return count;
}

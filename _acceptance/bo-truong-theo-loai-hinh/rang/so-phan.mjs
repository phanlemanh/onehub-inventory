// Compares the per-part PNGs of two capture folders pixel by pixel: node so-phan.mjs <old dir> <new dir>
// Prints, per size and scheme, the parts that differ (size or any pixel) and those only one side has.
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(join(process.cwd(), "package.json"));
const sharp = require("sharp");

const [oldDir, newDir] = process.argv.slice(2);
const raw = async (file) => {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};

let ok = true;
for (const size of readdirSync(newDir).sort()) {
  const parts = new Set([
    ...readdirSync(join(newDir, size)),
    ...(existsSync(join(oldDir, size)) ? readdirSync(join(oldDir, size)) : []),
  ]);
  const differ = [];
  const same = [];
  for (const p of [...parts].filter((f) => f !== "panel.png").sort()) {
    const a = join(oldDir, size, p);
    const b = join(newDir, size, p);
    if (!existsSync(a) || !existsSync(b)) {
      differ.push(`${p.replace(".png", "")} (only ${existsSync(a) ? "old" : "new"})`);
      continue;
    }
    const [x, y] = [await raw(a), await raw(b)];
    if (x.w !== y.w || x.h !== y.h) differ.push(`${p.replace(".png", "")} ${x.w}×${x.h} → ${y.w}×${y.h}`);
    else if (!x.data.equals(y.data)) {
      let n = 0;
      for (let i = 0; i < x.data.length; i += 4) if (x.data.readUInt32BE(i) !== y.data.readUInt32BE(i)) n++;
      differ.push(`${p.replace(".png", "")} ${n} px`);
    } else same.push(p.replace(".png", ""));
  }
  console.log(`${size}: differ [${differ.join("; ")}] · identical [${same.join(", ")}]`);
  if (differ.some((d) => !/^listing-(completeness|unit)\b/.test(d))) ok = false;
}
console.log(ok ? "so-phan: only listing-completeness and listing-unit differ" : "so-phan: another part differs");
process.exit(ok ? 0 : 1);

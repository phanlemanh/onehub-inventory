// E12 of the record hom-nay-dung-khung-chung, judged again in the round of mot-lan-luu-mot-dong: the pictures of the tree with this
// row against those of the tree without it, both taken on this machine in one go. The signed pictures come from another machine, which
// draws the edges of letters otherwise, so they cannot say what this row changed.
// node so-anh.mjs <without> <with> [--level 0] [--minutes-differ]   one line a picture that differs; exit 1 when any does
// node so-anh.mjs --red <with>                                      the comparison goes red on faults made on purpose; exit 1 when it does not
import { readdirSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

const COUNT = 52;
/** The one part that may be left out, and only when asked: the minute under the owner's message, [left, top, right, bottom]. */
const MINUTE = { 1440: [945, 263, 981, 278], 1024: [631, 263, 667, 278], 768: [465, 263, 501, 278], 360: [24, 390, 60, 405] };

const raw = async (path) => {
  const { data, info } = await sharp(path).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
};
const names = (dir) => readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
const widthOf = (name) => Number(/-(\d+)-(?:light|dark)\.png$/.exec(name)?.[1]);

/** How many points differ by more than `level`, the most any does, and the box round them. */
export function compare(a, b, level, skip) {
  if (a.width !== b.width || a.height !== b.height || a.channels !== b.channels)
    return { points: Infinity, faint: 0, most: 255, box: "another size" };
  let points = 0, faint = 0, most = 0, box = [Infinity, Infinity, -1, -1];
  for (let y = 0; y < a.height; y += 1)
    for (let x = 0; x < a.width; x += 1) {
      if (skip && x >= skip[0] && x < skip[2] && y >= skip[1] && y < skip[3]) continue;
      const at = (y * a.width + x) * a.channels;
      let far = 0;
      for (let c = 0; c < a.channels; c += 1) far = Math.max(far, Math.abs(a.data[at + c] - b.data[at + c]));
      if (far === 0) continue;
      most = Math.max(most, far);
      if (far <= level) { faint += 1; continue; }
      points += 1;
      box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x + 1), Math.max(box[3], y + 1)];
    }
  return { points, faint, most, box: points ? box.join(",") : "" };
}

async function folders(without, withRow, level, minutesDiffer) {
  const [a, b] = [names(without), names(withRow)];
  let red = 0, faint = 0, most = 0;
  if (a.length !== COUNT || b.length !== COUNT || a.join() !== b.join()) {
    console.log(`RED  not the same ${COUNT} pictures: ${a.length} and ${b.length}`);
    return 1;
  }
  for (const name of a) {
    const skip = minutesDiffer && name.startsWith("hom-nay-nhan-") ? MINUTE[widthOf(name)] : undefined;
    const found = compare(await raw(join(without, name)), await raw(join(withRow, name)), level, skip);
    faint += found.faint; most = Math.max(most, found.most);
    if (found.points === 0) continue;
    red += 1;
    console.log(`RED  ${name}: ${found.points} points differ, at most ${found.most} of 255, in ${found.box}`);
  }
  console.log(`${COUNT - red}/${COUNT} pictures the same; allowed ${level} of 255, points within it ${faint}, the most ${most}${minutesDiffer ? "; the minute of the message left out" : ""}`);
  return red ? 1 : 0;
}

/** Faults made on purpose in a copy held in memory: each must be seen, at every width, also right beside the part left out. */
async function red(dir, level) {
  let missed = 0, tried = 0;
  const tell = (what, found) => {
    tried += 1;
    if (found.points === 0) { missed += 1; console.log(`MISSED ${what}`); }
  };
  for (const width of [360, 768, 1024, 1440]) for (const theme of ["light", "dark"]) {
    const name = `hom-nay-nhan-${width}-${theme}.png`;
    const real = await raw(join(dir, name)), skip = MINUTE[width];
    const copy = () => ({ ...real, data: Buffer.from(real.data) });
    /** The block [left, top, right, bottom] set one point to the right. */
    const moved = ([l, t, r, b]) => {
      const c = copy();
      for (let y = t; y < b; y += 1) for (let x = r; x > l; x -= 1)
        real.data.copy(c.data, (y * c.width + x) * c.channels, (y * c.width + x - 1) * c.channels, (y * c.width + x) * c.channels);
      return c;
    };
    // The message of the owner stands just over the minute.
    tell(`${name}: a block one point to the right`, compare(real, moved([skip[0] - 10, skip[1] - 50, skip[2] + 60, skip[1] - 4]), level, skip));
    const one = copy();
    const at = ((skip[1] - 1) * one.width + skip[0]) * one.channels;
    one.data[at] = one.data[at] > 127 ? one.data[at] - level - 1 : one.data[at] + level + 1;
    tell(`${name}: one point, one step past what is allowed, on the edge of the part left out`, compare(real, one, level, skip));
    tell(`${name}: another size`, compare(real, { ...real, width: real.width - 1 }, level, skip));
  }
  console.log(`${tried - missed}/${tried} faults seen`);
  return missed ? 1 : 0;
}

const args = process.argv.slice(2);
const flag = args.indexOf("--level");
const level = flag < 0 ? 0 : Number(args.splice(flag, 2)[1]);
const minutes = args.includes("--minutes-differ");
const rest = args.filter((a) => !a.startsWith("--"));
if (!Number.isInteger(level) || level < 0) throw new Error("--level takes a whole number");
if (args.includes("--red") && rest.length === 1) process.exitCode = await red(rest[0], level);
else if (rest.length === 2) process.exitCode = await folders(rest[0], rest[1], level, minutes);
else { console.error("usage: so-anh.mjs <without> <with> [--level n] [--minutes-differ] | --red <with>"); process.exitCode = 2; }

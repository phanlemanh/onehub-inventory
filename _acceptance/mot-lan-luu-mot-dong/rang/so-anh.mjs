// E12 of the record hom-nay-dung-khung-chung, judged again in the round of mot-lan-luu-mot-dong: the pictures of the tree with this
// row against those of the tree without it, both taken on this machine in one go. The signed pictures come from another machine, which
// draws the edges of letters otherwise, so they cannot say what this row changed.
// node so-anh.mjs <without> <with> [--minutes-differ]   one line a picture that differs, also one let through; exit 1 when any is red
// node so-anh.mjs <without> <without again>             how far two takes of one tree are apart; exit 1: the limits do not hold here
// node so-anh.mjs --same-minute <one> <other>           exit 1 when the messages of the two takes carry another minute
// node so-anh.mjs --red <with>                          the comparison goes red on faults made on purpose; exit 1 when it does not
import { readdirSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

const COUNT = 52;
/**
 * No point may differ. A picture that does is taken for noise of the drawing only inside BOTH limits: how far one point is off, of 255,
 * and how many points are off in the whole picture. The first alone would let a button of a slightly other colour through.
 */
const NOISE = { steps: 2, points: 50 };
/** The one part that may be left out, and only when asked: the minute under the owner's message, [left, top, right, bottom]. */
const MINUTE = { 1440: [945, 263, 981, 278], 1024: [631, 263, 667, 278], 768: [465, 263, 501, 278], 360: [24, 390, 60, 405] };

const raw = async (path) => {
  const { data, info } = await sharp(path).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
};
const names = (dir) => readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
const widthOf = (name) => Number(/-(\d+)-(?:light|dark)\.png$/.exec(name)?.[1]);

/** How many points differ at all, the most any does, the box round them, and what that makes of the picture. */
function compare(a, b, { skip, only } = {}) {
  if (a.width !== b.width || a.height !== b.height || a.channels !== b.channels)
    return { points: a.width * a.height, most: 255, box: "another size", is: "RED" };
  let points = 0, most = 0, box = [Infinity, Infinity, -1, -1];
  const inside = ([l, t, r, b], x, y) => x >= l && x < r && y >= t && y < b;
  for (let y = 0; y < a.height; y += 1)
    for (let x = 0; x < a.width; x += 1) {
      if ((skip && inside(skip, x, y)) || (only && !inside(only, x, y))) continue;
      const at = (y * a.width + x) * a.channels;
      let far = 0;
      for (let c = 0; c < a.channels; c += 1) far = Math.max(far, Math.abs(a.data[at + c] - b.data[at + c]));
      if (far === 0) continue;
      points += 1;
      most = Math.max(most, far);
      box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x + 1), Math.max(box[3], y + 1)];
    }
  const is = points === 0 ? "same" : most <= NOISE.steps && points <= NOISE.points ? "noise" : "RED";
  return { points, most, box: points ? box.join(",") : "", is };
}

async function folders(one, other, minutesDiffer) {
  const [a, b] = [names(one), names(other)];
  if (a.length !== COUNT || b.length !== COUNT || a.join() !== b.join()) {
    console.log(`RED  not the same ${COUNT} pictures: ${a.length} and ${b.length}`);
    return 1;
  }
  const count = { same: 0, noise: 0, RED: 0 };
  for (const name of a) {
    const skip = minutesDiffer && name.startsWith("hom-nay-nhan-") ? MINUTE[widthOf(name)] : undefined;
    const found = compare(await raw(join(one, name)), await raw(join(other, name)), { skip });
    count[found.is] += 1;
    if (found.is !== "same") console.log(`${found.is.padEnd(5)} ${name}: ${found.points} points differ, at most ${found.most} of 255, in ${found.box}`);
  }
  console.log(
    `${count.same} of ${COUNT} pictures the same, ${count.noise} differ by noise (at most ${NOISE.steps} of 255 and ${NOISE.points} points), ` +
      `${count.RED} red${minutesDiffer ? "; the minute of the message left out" : ""}`,
  );
  return count.RED ? 1 : 0;
}

async function sameMinute(one, other) {
  const name = "hom-nay-nhan-1440-light.png";
  const found = compare(await raw(join(one, name)), await raw(join(other, name)), { only: MINUTE[1440] });
  console.log(found.is === "RED" ? "the minutes differ" : "the same minute");
  return found.is === "RED" ? 1 : 0;
}

/** Faults made on purpose in a copy held in memory, at every width, also right beside the part left out; and what must pass. */
async function red(dir) {
  let missed = 0, tried = 0;
  const tell = (what, found, wanted = "RED") => {
    tried += 1;
    if (found.is !== wanted) { missed += 1; console.log(`MISSED ${what}: ${found.is}, wanted ${wanted}`); }
  };
  for (const width of [360, 768, 1024, 1440]) for (const theme of ["light", "dark"]) {
    const name = `hom-nay-nhan-${width}-${theme}.png`;
    const real = await raw(join(dir, name)), skip = MINUTE[width], [l, t, r] = skip;
    /** The first `count` points of rows of `wide`, from (left, top), each off by `steps`. */
    const off = (left, top, wide, count, steps) => {
      const c = { ...real, data: Buffer.from(real.data) };
      for (let i = 0; i < count; i += 1) {
        const at = ((top + Math.floor(i / wide)) * c.width + left + (i % wide)) * c.channels;
        c.data[at] += c.data[at] > 127 ? -steps : steps;
      }
      return c;
    };
    /** The block [left, top, right, bottom] set one point to the right. */
    const moved = ([left, top, right, bottom]) => {
      const c = { ...real, data: Buffer.from(real.data) };
      for (let y = top; y < bottom; y += 1) for (let x = right; x > left; x -= 1)
        real.data.copy(c.data, (y * c.width + x) * c.channels, (y * c.width + x - 1) * c.channels, (y * c.width + x) * c.channels);
      return c;
    };
    // The message of the owner stands just over the minute.
    tell(`${name}: a block one point to the right`, compare(real, moved([l - 10, t - 50, r + 60, t - 4]), { skip }));
    tell(`${name}: 10 by 10 points, 2 steps`, compare(real, off(l, t - 20, 10, 100, 2), { skip }));
    tell(`${name}: 51 points, 2 steps`, compare(real, off(l, t - 20, 10, 51, 2), { skip }));
    tell(`${name}: 50 points, 2 steps`, compare(real, off(l, t - 20, 10, 50, 2), { skip }), "noise");
    tell(`${name}: one point, 3 steps, on the edge of the part left out`, compare(real, off(l, t - 1, 1, 1, 3), { skip }));
    tell(`${name}: one point, 3 steps, in the minute, nothing left out`, compare(real, off(l, t, 1, 1, 3)));
    tell(`${name}: one point, 3 steps, in the minute left out`, compare(real, off(l, t, 1, 1, 3), { skip }), "same");
    tell(`${name}: another size`, compare(real, { ...real, width: real.width - 1 }, { skip }));
  }
  console.log(`${tried - missed}/${tried} as wanted: 48 faults red, 8 pictures let through as noise, 8 with only the minute off`);
  return missed ? 1 : 0;
}

const args = process.argv.slice(2);
const dirs = args.filter((a) => !a.startsWith("--")), flags = args.filter((a) => a.startsWith("--")).join();
if (flags === "--red" && dirs.length === 1) process.exitCode = await red(dirs[0]);
else if (flags === "--same-minute" && dirs.length === 2) process.exitCode = await sameMinute(dirs[0], dirs[1]);
else if ((flags === "" || flags === "--minutes-differ") && dirs.length === 2) process.exitCode = await folders(dirs[0], dirs[1], flags !== "");
else { console.error("usage: so-anh.mjs <one> <other> [--minutes-differ] | --same-minute <one> <other> | --red <with>"); process.exitCode = 2; }

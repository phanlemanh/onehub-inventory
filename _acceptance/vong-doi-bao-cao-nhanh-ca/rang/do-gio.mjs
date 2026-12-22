// E3 (AC-3): lifecycle.py --report on this repository is fast again. Times this tree's tool and the merge-base's tool
// on the same tree, one warm-up run each, then five runs each, taken in turn so a busy machine weighs on both alike.
// Pass: this tree's median at most 0.6 of the base's median. On Studio that bound is about 1.46 s (main measured
// 2.44 s, the cache 1.0–1.2 s, 21/12); the bound is a ratio so it holds on any grading machine and under load. The red
// side is main's own tool: its ratio to itself is 1, over the bound, and a tool that is not faster stays red.
// Usage: node do-gio.mjs [--base <rev>]
// Exit 0 in bounds; 1 otherwise; 2 when there is no base.
import { join } from "node:path";
import { baseRev, drop, root, runTool, toolsAt, needDerived } from "./ban-cu.mjs";
needDerived("do-gio");

const STUDIO_MAIN_GIAY = 2.44;
const TI_LE = 0.6;
const LUOT = 5;

const time = (dir) => {
  const t = process.hrtime.bigint();
  const r = runTool(dir, "lifecycle.py", ["--report"]);
  if (r.code !== 0) throw new Error(`lifecycle.py --report thoát ${r.code}`);
  return Number(process.hrtime.bigint() - t) / 1e9;
};
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const s = (x) => `${x.toFixed(2)} s`;

const base = baseRev(process.argv.slice(2), "do-gio");
const oldDir = toolsAt(base);
let exit = 0;
try {
  const now = join(root, "tools");
  const old = join(oldDir, "tools");
  time(old);
  time(now);
  const a = [];
  const b = [];
  for (let i = 0; i < LUOT; i += 1) {
    a.push(time(old));
    b.push(time(now));
  }
  const mOld = median(a);
  const mNew = median(b);
  const ratio = mNew / mOld;
  console.log(`do-gio: bản này ${s(mNew)} [${b.map(s).join(", ")}]`);
  console.log(`do-gio: ${base.slice(0, 9)} ${s(mOld)} [${a.map(s).join(", ")}]`);
  console.log(`do-gio: tỉ lệ ${ratio.toFixed(2)} (trần ${TI_LE}; trên Studio ≈ ${(TI_LE * STUDIO_MAIN_GIAY).toFixed(2)} s)`);
  if (ratio > TI_LE) {
    console.log(`do-gio: chưa đủ nhanh so main — tỉ lệ ${ratio.toFixed(2)} > ${TI_LE}`);
    exit = 1;
  }
} finally {
  drop(oldDir);
}
process.exit(exit);

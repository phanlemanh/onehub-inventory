// E6 (AC-7): every file the branch changes since it left main is on the allowed list.
import { execFileSync } from "node:child_process";
import { arg, fail, printRoot, rootFromArgs } from "./lib.mjs";

const N = "pham-vi";
const root = rootFromArgs(process.argv);
printRoot(N, root);
const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8" }).trim();
const base = arg(process.argv, "--base") ?? git("merge-base", "HEAD", "origin/main");
const allowed = [
  /^PRODUCT-INVARIANTS\.md$/,
  /^AGENTS\.md$/,
  /^wiki\/decisions\/0066-viet-lai-sp-3\.md$/,
  /^wiki\/log\/[^/]+\.md$/,
  /^_acceptance\/sp-3-viet-lai\//,
  /^docs\/superpowers\/specs\/2026-12-06-sp-3-viet-lai-[^/]+$/,
  /^docs\/superpowers\/plans\/2026-12-06-sp-3-viet-lai[^/]*$/,
];
const files = git("diff", "--name-only", base, "HEAD").split("\n").filter(Boolean);
const outside = files.filter((f) => !allowed.some((r) => r.test(f)));
if (outside.length) fail(N, `outside the allowed list: ${outside.join(", ")}`);
console.log(`${N}: ${files.length} files changed since ${base.slice(0, 8)}, all on the allowed list`);

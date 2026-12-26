#!/usr/bin/env node
// E6, dot for dot: hinh.pw.ts takes its pictures on the tree of the commit this row starts from (the merge base with the
// main branch, or HINH_GOC), then looks for the same pictures on today's tree, then on today's tree with 8 px added under
// an owner's line, and with «Lưu» one shade lighter, which must each be red. Four runs of the browser suite, one after the
// other, in copies of the trees.
import { cpSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { copyOf, drop, edit, must, overlay, ROOT, sh } from "./cay.mjs";

const RANG = "_acceptance/so-co-zalo-va-ket-ban/rang";
const PLACES = 20; // two states, five places, two widths
const base =
  process.env["HINH_GOC"] ??
  must("git", ["-C", ROOT, "merge-base", "HEAD", "origin/main"]).trim();

let before;
let today;
let ok = false;
const run = (dir, pictures, ...more) =>
  sh("npx", ["playwright", "test", "-c", `${RANG}/playwright.config.ts`, ...more], {
    cwd: dir,
    env: {
      ...process.env,
      ZALO_RANG: "hinh.pw.ts",
      HINH_DIR: pictures,
      INIT_CWD: dir,
      PWD: dir,
      NO_COLOR: "1",
    },
  });
/** A red comparison leaves its pictures behind: the copies of the trees are gone by the time anybody looks. */
const keep = (dir) => {
  const from = join(dir, "node_modules/.cache/onehub-ket-qua");
  const to = join(ROOT, ".acceptance-runs/so-co-zalo-va-ket-ban/e6-do", String(Date.now()));
  if (existsSync(from)) cpSync(from, to, { recursive: true });
  console.error(`the pictures of the red comparison: ${to}`);
};
const tail = (r) => r.out.split("\n").slice(-80).join("\n");
try {
  before = copyOf(base);
  overlay(before, RANG);
  const pictures = join(before, "hinh");
  const taken = run(before, pictures, "--update-snapshots=all");
  const count = taken.status === 0 ? readdirSync(pictures).length : 0;
  if (count !== PLACES) throw new Error(`the first commit gave ${count} pictures\n${tail(taken)}`);
  console.log(`${count} pictures of ${base.slice(0, 9)}`);
  today = copyOf();
  const now = run(today, pictures, "--update-snapshots=none");
  if (now.status !== 0) {
    keep(today);
    throw new Error(tail(now));
  }
  console.log(`today: ${count} pictures, 0 dots apart`);
  // Each break alone: the first is seen by anybody, the second by nobody. Both must be red with the name of the picture.
  const OWNER = "src/modules/contacts/ui/owner-part.tsx";
  const breaks = [
    [
      "8 px under an owner's line",
      "off-owners-1440",
      '<li data-slot="owner-line" data-owner={owner.id} className={row}>',
      '<li data-slot="owner-line" data-owner={owner.id} className={`${row} mb-2`}>',
    ],
    [
      "«Lưu» one shade lighter",
      "off-adding-1440",
      "onClick={() => void save()}",
      "style={{ opacity: 0.99 }} onClick={() => void save()}",
    ],
  ];
  ok = true;
  for (const [what, picture, from, to] of breaks) {
    edit(today, OWNER, from, to);
    const moved = run(today, pictures, "--update-snapshots=none", "--grep", "off 1440");
    edit(today, OWNER, to, from);
    const red = moved.status !== 0 && moved.out.includes(`owner part moved: ${picture}`);
    ok &&= red;
    if (red) console.log(`${what}: red with «owner part moved: ${picture}»`);
    else console.error(`${what}: not red with its message\n${tail(moved)}`);
  }
} catch (error) {
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (process.env["HINH_GIU"]) console.log([before, today].join("\n"));
  else for (const dir of [before, today]) if (dir) drop(dir);
}
process.exit(ok ? 0 : 1);

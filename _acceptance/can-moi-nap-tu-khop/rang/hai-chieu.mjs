// The two-way measure: every red sentence evals.yaml pins is seen once. In a copy of the tree it makes one break of
// pha.json at a time, runs that eval, wants exit 1 with the pinned sentence, puts the file back, and at the end wants
// every eval it broke green again. The cases share the lane, so the breaks run one after another.
// Usage: node _acceptance/can-moi-nap-tu-khop/rang/hai-chieu.mjs [2/3] [E1 E5 …]   (no name: every eval of pha.json)
//   2/3 takes every third break, from the second: parts run side by side, each on a lane of its own (DB_LANE, DB_PORT),
//   and all of them together are the measure.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { BREAKS, RANG, ROOT, breakTree, copyTree } from "./ban-chep.mjs";

const PART = /^([1-9])\/([1-9])$/;
const [, part, parts] = (process.argv.slice(2).find((a) => PART.test(a)) ?? "1/1").match(PART).map(Number);
const asked = process.argv.slice(2).filter((a) => !PART.test(a));
if (part > parts) {
  console.error(`no part ${part} of ${parts}`);
  process.exit(2);
}
const breaks = BREAKS.filter((b) => asked.length === 0 || asked.includes(b.eval)).filter(
  (_, i) => i % parts === part - 1,
);
if (breaks.length === 0) {
  console.error(`no break for ${asked.join(" ") || "any eval"}`);
  process.exit(2);
}
// Every sentence between single quotes that evals.yaml says a red direction prints has a break that must say it.
const yaml = readFileSync(join(ROOT, RANG, "../evals.yaml"), "utf8");
const unseen = yaml
  .split(/\n {2}- id: /)
  .slice(1)
  .flatMap((part) => {
    const name = part.split("\n", 1)[0];
    const red = part.split(/Red directions?/)[1] ?? "";
    return [...red.matchAll(/'((?:[^']|'(?=s ))+)'/g)]
      .map((m) => m[1])
      .filter((s) => /^[a-z]{2}/.test(s) && s !== "none" && s !== "second-offer")
      .filter((s) => !BREAKS.some((b) => b.eval === name && b.says.includes(s.split(" N ")[0])))
      .map((s) => `${name}: no break for '${s}'`);
  });
if (unseen.length > 0) {
  console.error(unseen.join("\n"));
  process.exit(2);
}

const scratch = mkdtempSync(join(tmpdir(), "tu-khop-hai-chieu-"));
const faults = [];
const run = (tree, name, only = []) => {
  const r = spawnSync("bash", [`${RANG}/chay.sh`, name, ...only], {
    cwd: tree,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const judge = (ok, line, r) => {
  console.log(`${ok ? "ok  " : "MISS"} ${line}`);
  if (!ok) faults.push(`${line}: exit ${r.code}\n${r.out.slice(-1500)}`);
};
try {
  const tree = copyTree(join(scratch, "tree"));
  for (const b of breaks) {
    const mend = breakTree(tree, b);
    // `case`: words of the one case that must turn red; the whole eval runs on the sound tree at the end.
    const r = run(tree, b.eval, b.case ? [b.case] : []);
    mend();
    // The lines of code vitest prints round a red assertion hold the sentences of its neighbours: they say nothing.
    const told = r.out.replace(/^\s*\d*\s*\|.*$/gm, "");
    const said = told.includes(b.says) && (!b.with || told.includes(b.with));
    judge(r.code === 1 && said, `red ${b.eval} · ${b.says}${b.with ? ` … ${b.with}` : ""}`, r);
  }
  for (const name of new Set(breaks.map((b) => b.eval))) {
    const r = run(tree, name);
    judge(r.code === 0, `green ${name} on the sound tree`, r);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
if (faults.length > 0) {
  console.error(`\n${faults.join("\n\n")}`);
  process.exit(1);
}
console.log(`${breaks.length} breaks seen red, each eval green again`);

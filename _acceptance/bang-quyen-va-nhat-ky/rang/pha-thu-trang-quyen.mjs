#!/usr/bin/env node
// E2 of bang-quyen-va-nhat-ky (row 19a, AC-2): the permission page follows ontology/actions.yaml with no file of its
// own changed. On a copy of the repository at HEAD it (a) changes viewContacts' BuyerAgent cell to own, (b) adds a live
// action probeAction with no label, (c) turns updateListing planned; after `make gen` each time it reads the table the
// page builds and runs the page's «trang quyền» tests; and it searches the page's folder for a hand-written cell.
// Exit 0 when all hold; 1 with one line per miss.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const PAGE = "src/app/(app)/settings/roles";
const misses = [];
const miss = (m) => {
  misses.push(m);
  console.log(`HỎNG ${m}`);
};

// The page's folder holds no action name, and no scope word written by hand ('hand-written cell').
const { ACTIONS_NAMES } = { ACTIONS_NAMES: [...readFileSync(join(ROOT, "ontology/actions.yaml"), "utf8").matchAll(/^ {2}- name: (\w+)/gm)].map((m) => m[1]) };
function walk(dir) {
  return readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
}
for (const file of walk(join(ROOT, PAGE))) {
  const text = readFileSync(file, "utf8");
  for (const name of ACTIONS_NAMES)
    if (new RegExp(`["'\`]${name}["'\`]`).test(text) && !["viewPermissionTable"].includes(name))
      miss(`hand-written cell: ${file.slice(ROOT.length + 1)} names ${name}`);
  if (/["'`](company|own)["'`]/.test(text)) miss(`hand-written cell: ${file.slice(ROOT.length + 1)} writes a scope`);
  if (/(Toàn sàn|Của tôi)/.test(text)) miss(`hand-written cell: ${file.slice(ROOT.length + 1)} writes a scope word`);
}

const copy = mkdtempSync(join(tmpdir(), "pha-thu-trang-quyen-"));
try {
  execFileSync("sh", ["-c", `git -C "${ROOT}" archive HEAD | tar -x -C "${copy}"`]);
  symlinkSync(join(ROOT, "node_modules"), join(copy, "node_modules"));
  const actionsFile = join(copy, "ontology/actions.yaml");
  const original = readFileSync(actionsFile, "utf8");
  const pageBefore = execFileSync("sh", ["-c", `cd "${copy}" && find "${PAGE}" -type f -exec shasum {} + | sort`], { encoding: "utf8" });

  const gen = () => spawnSync("make", ["gen"], { cwd: copy, encoding: "utf8" });
  const table = () => {
    const r = spawnSync(
      "npx",
      ["tsx", "-e", "import('./src/modules/identity/permission-page.ts').then(m => console.log(JSON.stringify(m.permissionGroups().flatMap(g => g.rows.map(r => [r.action, r.cells])))))"],
      { cwd: copy, encoding: "utf8" },
    );
    return { ok: r.status === 0, rows: r.status === 0 ? new Map(JSON.parse(r.stdout.trim().split("\n").pop())) : null, err: r.stderr };
  };
  const pageTests = () =>
    spawnSync("npx", ["vitest", "run", "--coverage.enabled=false", "src/modules/identity/permission-page.test.ts", "-t", "trang quyền"], {
      cwd: copy,
      encoding: "utf8",
    });
  const edit = (from, to) => {
    if (!original.includes(from)) throw new Error(`the copy has no «${from.split("\n")[0]}»`);
    writeFileSync(actionsFile, original.replace(from, to));
  };
  const viewContacts = original.slice(original.indexOf("  - name: viewContacts\n"));
  const scopeLine = viewContacts.split("\n").find((l) => l.trim().startsWith("scope:"));

  // (a) One cell changed: the page reads the new cell and its tests stay green.
  edit(`  - name: viewContacts\n${viewContacts.slice("  - name: viewContacts\n".length, viewContacts.indexOf(scopeLine))}${scopeLine}`,
    `  - name: viewContacts\n${viewContacts.slice("  - name: viewContacts\n".length, viewContacts.indexOf(scopeLine))}${scopeLine.replace(/BuyerAgent: \w+/, "BuyerAgent: own")}`);
  let g = gen();
  if (g.status !== 0) miss(`(a) make gen: ${g.stderr.trim().split("\n").pop()}`);
  let t = table();
  if (!t.ok) miss(`(a) the page's table did not build: ${t.err.trim().split("\n").pop()}`);
  else if (t.rows.get("viewContacts")?.BuyerAgent !== "own") miss(`(a) the page did not follow the changed cell: ${JSON.stringify(t.rows.get("viewContacts"))}`);
  else console.log("ok (a) viewContacts × BuyerAgent reads own after make gen");
  const pt = pageTests();
  if (pt.status !== 0) miss("(a) the page's «trang quyền» tests went red on a changed cell");
  const pageAfter = execFileSync("sh", ["-c", `cd "${copy}" && find "${PAGE}" -type f -exec shasum {} + | sort`], { encoding: "utf8" });
  if (pageAfter !== pageBefore) miss("(a) a file of the page changed");

  // (b) A live action with no label: the page refuses it, naming it.
  writeFileSync(
    actionsFile,
    original.replace(
      "  - name: viewPermissionTable\n",
      "  - name: probeAction\n    description: A probe of the permission page.\n    entity: Member\n    kind: query\n    status: live\n    scope: { CompanyAdmin: company }\n    doors:\n      api: [\"GET /api/v1/probe\"]\n\n  - name: viewPermissionTable\n",
    ),
  );
  g = gen();
  if (g.status !== 0) miss(`(b) make gen: ${g.stderr.trim().split("\n").pop()}`);
  t = table();
  if (t.ok) miss("(b) the page built a row for probeAction, which has no label");
  else if (!/probeAction/.test(t.err)) miss("(b) the page refused without naming probeAction");
  else console.log("ok (b) the page refuses probeAction, naming it");
  const pb = pageTests();
  if (pb.status === 0 || !/probeAction/.test(pb.stdout + pb.stderr)) miss("(b) the page's tests did not go red naming probeAction");

  // (c) A live action turned planned leaves the page.
  const ul = original.slice(original.indexOf("  - name: updateListing\n"));
  const ulBlock = ul.slice(0, ul.indexOf("\n  - name: ", 1) + 1);
  const planned = ulBlock.replace("status: live", "status: planned").replace(/\n {4}doors:\n(?: {6}.*\n)+/, "\n");
  writeFileSync(actionsFile, original.replace(ulBlock, planned));
  g = gen();
  if (g.status !== 0) miss(`(c) make gen: ${g.stderr.trim().split("\n").pop()}`);
  t = table();
  if (!t.ok) miss(`(c) the page's table did not build: ${t.err.trim().split("\n").pop()}`);
  else if (t.rows.has("updateListing")) miss("(c) updateListing, planned, still has a row");
  else console.log("ok (c) updateListing, planned, left the page");
} finally {
  rmSync(copy, { recursive: true, force: true });
}
console.log(misses.length ? `pha-thu-trang-quyen: ${misses.length} miss(es)` : "pha-thu-trang-quyen: ok");
process.exit(misses.length ? 1 : 0);

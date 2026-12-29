// canh.mjs: every file the measures of E1..E9 are built on (the tests chay.sh runs, what they import under tests/ and here, the data
// they read, the rights, the door that keeps the brokerages apart) is among the `paths` of their eval: a file that is not would leave
// the evidence standing after it changed. `chay.sh kiem` asks it before a round. As in ket-ban-va-nhan-tin-khach (ZL-8a), and like
// there not a test of `make test`: a later row may give a shared scene one more import, and must not have to touch this record.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const RECORD = "_acceptance/the-can-va-anh-chu-gui";
const OURS = /^(tests|_acceptance\/the-can-va-anh-chu-gui\/rang)\//;
const GUARDS = /^src\/modules\/identity\/(permission|with-company)/;
const EVALS = ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8", "E9"];

const runner = readFileSync(`${RECORD}/rang/chay.sh`, "utf8");
const evals = readFileSync(`${RECORD}/evals.yaml`, "utf8").split(/^(?= {2}- id: )/m);

/** The value of a folder's short name in the runner (`I=$M/ui/inbox`). */
const folder = (name) =>
  runner.match(new RegExp(`^${name}=(\\S+)$`, "m"))[1].replace(/\$([A-Z])/g, (_, inner) => folder(inner));

/** The files the case of this eval runs, read from the case itself: a second list would be forgotten. */
function filesOf(id) {
  const body = runner.split(`\n  ${id})\n`)[1]?.split("\n    ;;")[0];
  if (!body) throw new Error(`${id}: no such case in chay.sh`);
  const files = [];
  for (const line of body.replace(/\\\n/g, " ").split("\n")) {
    const words = line.trim().replace(/\$([A-Z])\b/g, (_, name) => folder(name)).split(/\s+/);
    const command = words.find((word) => !/^\w+=/.test(word));
    if (command === "db") files.push(...words.slice(1).map((name) => `tests/db/${name}.db.test.ts`));
    else if (command === "man") files.push(`tests/e2e-db/the-can-anh-${words[1]}.spec.ts`, `${RECORD}/rang/playwright.config.ts`);
    else files.push(...words.filter((word) => /\.(test|spec)\.tsx?$/.test(word)));
    if (/cach-ly\.sh/.test(line)) files.push("db/scripts/cach-ly.sh");
    if (words.includes("trinh-duyet")) files.push(`${RECORD}/rang/pha.pw.ts`);
  }
  return files;
}

function withScenes(files) {
  const seen = new Set();
  const left = [...files];
  for (let file = left.pop(); file; file = left.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    if (!OURS.test(file) && !/\.test\.tsx?$/.test(file)) continue;
    const text = readFileSync(file, "utf8");
    for (const [, from] of text.matchAll(/(?:from|import)\s*\(?\s*"((?:\.|@\/)[^"]+)"/g)) {
      const base = from.startsWith("@/") ? `src/${from.slice(2)}` : normalize(join(dirname(file), from));
      const found = [base, `${base}.ts`, `${base}.tsx`].find((path) => /\.\w+$/.test(path) && existsSync(path));
      if (found && (OURS.test(found) || GUARDS.test(found))) left.push(found);
    }
    for (const [, data] of text.matchAll(/["'`](tests\/[\w./-]+\.json)["'`]/g)) if (existsSync(data)) left.push(data);
  }
  return [...seen].sort();
}

/** The pattern of the kit (pathGlobToRe): two stars take any folders, or none; one star stays inside a folder. */
const asKit = (glob) =>
  new RegExp(
    `^${glob.replace(/\*\*\/?|[*?]|[.()+^$[\]{}|\\]/g, (c) => (c.startsWith("**") ? ".*" : c === "*" ? "[^/]*" : c === "?" ? "[^/]" : `\\${c}`))}$`,
  );

let missing = 0;
for (const id of EVALS) {
  const block = evals.find((text) => text.startsWith(`  - id: ${id}\n`));
  const files = filesOf(id);
  if (!block || files.length === 0) throw new Error(`${id}: no such eval, or no file to start from`);
  const watched = [...block.split("\n    paths: [")[1].split("]\n")[0].matchAll(/"([^"]+)"/g)].map(([, glob]) => asKit(glob));
  for (const file of withScenes(files).filter((path) => !watched.some((glob) => glob.test(path)))) {
    console.error(`${id} stands on ${file} and is not asked again when it changes`);
    missing += 1;
  }
}
process.exit(missing ? 1 : 0);

// canh.mjs <eval> <file…>: every file those tests are built on (what they import under tests/ and here, the data they read, the
// rights, the door that keeps the brokerages apart) is among the `paths` of the eval. `chay.sh kiem` asks it before a round.
// Not a test of `make test`: a later row may give a shared scene one more import, and must not have to touch this record.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const RECORD = "_acceptance/ket-ban-va-nhan-tin-khach";
const OURS = /^(tests|_acceptance\/ket-ban-va-nhan-tin-khach\/rang)\//;
const GUARDS = /^src\/modules\/identity\/(permission|with-company)/;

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

/** The pattern of the kit; the test of the grading command has the same one. */
const asKit = (glob) =>
  new RegExp(
    `^${glob.replace(/\*\*\/?|[*?]|[.()+^$[\]{}|\\]/g, (c) => (c.startsWith("**") ? ".*" : c === "*" ? "[^/]*" : c === "?" ? "[^/]" : `\\${c}`))}$`,
  );

const [id, ...files] = process.argv.slice(2);
const block = readFileSync(`${RECORD}/evals.yaml`, "utf8")
  .split(/^(?= {2}- id: )/m)
  .find((text) => text.startsWith(`  - id: ${id}\n`));
if (!block || files.length === 0) throw new Error(`${id}: no such eval, or no file to start from`);
const paths = block.split("\n    paths: [")[1].split("]\n")[0];
// As the kit reads them (pathGlobToRe): two stars take any folders, or none; one star stays inside a folder.
const watched = [...paths.matchAll(/"([^"]+)"/g)].map(([, glob]) => asKit(glob));
const missing = withScenes(files).filter((file) => !watched.some((glob) => glob.test(file)));
for (const file of missing) console.error(`${id} stands on ${file} and is not asked again when it changes`);
process.exit(missing.length ? 1 : 0);

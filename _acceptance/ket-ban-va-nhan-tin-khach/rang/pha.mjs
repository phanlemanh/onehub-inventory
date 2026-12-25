#!/usr/bin/env node
// Break runs of ket-ban-va-nhan-tin-khach: `node pha.mjs E1` … `E12`. Works on a copy of the tree in the system's temporary
// folder, removed at the end, so neither the working tree nor a committed migration is touched. A break is one sentence
// under «Chiều đỏ» of evals.yaml; each task adds its own. Exit 0 only when every break of the eval turned its check red with
// the pinned text; an eval with no break written is red too. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const M = "src/modules/messaging";
const unit = (...files) => ["vitest", "run", "--coverage.enabled=false", ...files];
const SIDES = "db/migrations/082_phia_cua_dong.sql";
/** One case of a test on Postgres, by a part of its name. */
const db = (file, name) => ["vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${file}.db.test.ts`, "-t", name];

/** `[eval, the break in words, texts the red run must say, [file, what stands there, what stands there instead], the check]`. */
const BREAKS = [
  [
    "E12",
    "whoever is not an owner now counts as a buyer",
    ["side of A2 in"],
    [`${M}/entry-side.ts`, 'return person.ownsNow || person.everOwned ? "list" : "none"', 'return person.ownsNow ? "list" : "buyer"'],
    unit("tests/khach-bang.test.ts"),
  ],
  [
    "E12",
    "a list agent reads the lines nobody can place",
    ["readers of P in"],
    [`${M}/entry-side.ts`, 'keeper: ["none", "list"]', 'keeper: ["none", "list", "unclear"]'],
    unit("tests/khach-bang.test.ts"),
  ],
  [
    "E12",
    "a line names its own side",
    ["a line named its own side"],
    [SIDES, "for each row execute function app.messaging_stamp_side()", "for each row when (new.transaction_side = 'none') execute function app.messaging_stamp_side()"],
    db("khach-phia", "a line cannot name its own side"),
  ],
  [
    "E12",
    "an old line of a buyer who once owned is shown to the buyer's agent",
    ["buys and owned once, in : buyer, not unclear"],
    [SIDES, "when not p.ever_owned then 'buyer'", "when not p.owns_now then 'buyer'"],
    db("khach-phia", "lines from before the migration"),
  ],
  [
    "E12",
    "a line that is tagged does not open its side",
    ["tagged line left the side done"],
    [SIDES, "v_side = v_to and v_to is distinct from v_from", "v_side = v_to and tg_op = 'INSERT'"],
    db("khach-phia", "opens when a line is tagged there"),
  ],
  [
    "E4",
    "the buyers have no share of their own",
    ["turn 41", "turn 9"],
    [SIDES, "count(*) < app.messaging_buyer_limit(p_kind)", "count(*) < 1000000"],
    db("khach-phu-trach", "the one after it is not"),
  ],
  [
    "E7",
    "a merge leaves what waits for the buyer",
    ["a task outlived the merge"],
    [SIDES, "set handed_over = true", "set handed_over = false"],
    db("khach-phu-trach", "merged into"),
  ],
];

const id = process.argv[2] ?? "";
if (!/^E([1-9]|10|12)$/.test(id)) {
  console.error("usage: pha.mjs E1..E10 | E12");
  process.exit(2);
}
const breaks = BREAKS.filter(([of]) => of === id);
if (!breaks.length) {
  console.error(`${id}: no break is written yet`);
  process.exit(1);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "khach-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  const clone = sh("cp", ["-cR", join(ROOT, "node_modules"), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  rmSync(join(dir, "node_modules", ".cache"), { recursive: true, force: true });
  return dir;
}

/** The check must fail and say every text of `want`; red for another reason does not count. */
function isRed(name, want, args, dir) {
  const r = sh("npx", args, { cwd: dir, env: { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" } });
  const missing = want.filter((text) => !r.out.includes(text));
  if (r.status !== 0 && missing.length === 0) {
    console.log(`${name}: red with «${want.join("», «")}»`);
    return true;
  }
  console.error(`${name}: ${r.status === 0 ? "STAYED GREEN" : `red without «${missing.join("», «")}»`}`);
  console.error(r.out.split("\n").slice(-60).join("\n"));
  return false;
}

let dir;
let ok = true;
try {
  dir = workingCopy();
  for (const [of, words, want, [file, from, to], check] of breaks) {
    const path = join(dir, file);
    const whole = readFileSync(path, "utf8");
    if (whole.split(from).length !== 2) throw new Error(`${of} ${words}: the break does not fit one place of ${file}`);
    writeFileSync(path, whole.replace(from, () => to));
    ok = isRed(`${of} ${words}`, want, check, dir) && ok;
    writeFileSync(path, whole);
  }
} catch (error) {
  ok = false;
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);

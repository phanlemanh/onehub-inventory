#!/usr/bin/env node
// Break runs of noi-zalo-cua-san: `node pha.mjs E1` … `E10`. Works on a copy of the tree in the system's temporary folder,
// removed at the end, so the working tree is never touched. E1–E6 and E8 go through pha.pw.ts, which makes one break
// after another on one dev server; E7 and E10 break a file here and run the check that guards it. Exit 0 only when every
// break turned its check red with the pinned message. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RANG = "_acceptance/noi-zalo-cua-san/rang";
const id = process.argv[2] ?? "";
if (!/^E([1-8]|10)$/.test(id)) {
  console.error("usage: pha.mjs E1..E8 | E10");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "zalo-pha-")));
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
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

function edit(dir, rel, from, to) {
  const before = readFileSync(join(dir, rel), "utf8");
  if (before.split(from).length !== 2)
    throw new Error(`the break does not fit one place of ${rel}`);
  writeFileSync(
    join(dir, rel),
    before.replace(from, () => to),
  );
}

/** Runs a check that must fail and say every text of `want`. */
function red(name, want, cmd, args, opts) {
  const r = sh(cmd, args, opts);
  const missing = want.filter((text) => !r.out.includes(text));
  if (r.status !== 0 && missing.length === 0) {
    console.log(`${name}: red with ${want.map((t) => `«${t}»`).join(", ")}`);
    return true;
  }
  console.error(
    `${name}: ${r.status === 0 ? "STAYED GREEN" : `red without «${missing.join("», «")}»`}`,
  );
  console.error(r.out.split("\n").slice(-60).join("\n"));
  return false;
}

let dir;
let ok;
try {
  dir = workingCopy();
  const env = { ...process.env, ZALO_BAN_SAO: dir, INIT_CWD: dir, PWD: dir };
  if (id === "E7") {
    edit(
      dir,
      "db/migrations/064_zalo_cua_san.sql",
      `create policy messaging_channels_read_by_permission on messaging_channels as restrictive for select
  using ((select app.allowed('viewMessagingChannel')) = 'company');`,
      "",
    );
    ok = red(
      "E7 the narrowing by permission is gone",
      ['+   "LA channel read": 1'], // the list agent of the test's table
      "npx",
      [
        "vitest",
        "run",
        "-c",
        "vitest.db.config.ts",
        "tests/db/zalo-cua-san.db.test.ts",
        "-t",
        "ai lam duoc gi",
      ],
      { cwd: dir, env },
    );
  } else if (id === "E10") {
    edit(dir, "src/modules/messaging/ui/copy.ts", 'new: "Chưa nối"', 'new: "Chưa kết nối"');
    ok = red(
      "E10 another word for a state",
      ["empty @1440: word"],
      "npx",
      [
        "playwright",
        "test",
        "-c",
        "playwright.db.config.ts",
        "tests/e2e-db/zalo-cua-san.spec.ts",
        "--project=1440",
        "--grep",
        "mọi trạng thái",
      ],
      { cwd: dir, env },
    );
    rmSync(join(dir, "design/screens/company-zalo.yaml"));
    ok =
      red(
        "E10 the page is not in the register of screens",
        ["company-zalo"],
        "npx",
        [
          "vitest",
          "run",
          "tests/coverage-matrix.test.ts",
          "tests/vai-man-so-man.test.ts",
          "--coverage.enabled=false",
        ],
        { cwd: dir, env },
      ) && ok;
  } else {
    // What pha.pw.ts asks to know which code the dev server serves.
    mkdirSync(join(dir, "src/app/api/pha-do"), { recursive: true });
    writeFileSync(
      join(dir, "src/app/api/pha-do/route.ts"),
      'export const dynamic = "force-dynamic";\nexport const GET = () => new Response("goc");\n',
    );
    // The dev server of the copy looks at the files itself. macOS told it of a change seconds late, and minutes late when
    // several measures ran at once (rounds 1 and 2: E5, then E2 and E5), so the break was never served.
    edit(
      dir,
      "next.config.ts",
      "const config: NextConfig = {\n",
      "const config: NextConfig = {\n  watchOptions: { pollIntervalMs: 500 },\n",
    );
    const r = spawnSync(
      "npx",
      ["playwright", "test", "-c", `${RANG}/playwright.config.ts`, "--grep", `${id} `],
      { cwd: dir, env, stdio: "inherit" },
    );
    ok = r.status === 0;
  }
} catch (error) {
  ok = false;
  console.error(String(error instanceof Error ? error.message : error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);

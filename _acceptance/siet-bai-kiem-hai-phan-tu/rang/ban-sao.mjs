// The grading bench of siet-bai-kiem-hai-phan-tu (plan Task 1): runs a command in a throwaway copy of HEAD, under one
// duplicate condition of dieu-kien.mjs, with the area's tests as the branch has them (--ban moi) or as the branch base
// had them (--ban cu). The copy lives in .acceptance-runs/siet-bai-kiem-hai-phan-tu/ban-sao-<pid>/ and is removed on
// every way out. The repository's own tree is never changed.
//
// Usage: node _acceptance/siet-bai-kiem-hai-phan-tu/rang/ban-sao.mjs --ban cu|moi --dieu-kien <tên>|khong -- <lệnh…>
// Exit: the command's own code; 1 when the copy or a condition cannot be set («điều kiện không đặt được: <tep>»);
// 2 for wrong arguments.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { DIEU_KIEN } from "./dieu-kien.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "siet-bai-kiem-hai-phan-tu";
const HERE = dirname(fileURLToPath(import.meta.url));
/** Below this many ms of overlap, a condition meant to hold two copies for 800 ms did not hold them. */
const NGUONG_MS = 700;

/** The overlap a TRUNG line of do-trung.spec.ts printed, or null. */
export function trung(output, dieuKien) {
  const m = output.match(new RegExp(`^TRUNG ${dieuKien} (\\d+)$`, "m"));
  return m ? Number(m[1]) : null;
}

/** The bench's own verdict on a run: a message when an 800 ms condition held less than NGUONG_MS, else null. */
export function khongGiu(output, dieuKien) {
  if (!dieuKien.endsWith("-800")) return null;
  const ms = trung(output, dieuKien);
  if (ms === null || ms >= NGUONG_MS) return null;
  return dieuKien.startsWith("giu-ngan") ? `không giữ được ngăn (${ms} ms)` : `không giữ được khối (${ms} ms)`;
}

/** The test files of the row's area: with --ban cu they are put back as the branch base had them. */
export const BAI_TRONG_VUNG = [
  "tests/e2e-db/anh-can.spec.ts",
  "tests/e2e-db/anh-can-quyen.spec.ts",
  "tests/e2e/anh-can.spec.ts",
  "tests/e2e/frame.spec.ts",
  "tests/e2e/grid.spec.ts",
  "tests/e2e/behavior.spec.ts",
  "tools/e2e_templates/recipes.ts",
  "tools/e2e_templates/settle.ts",
  "tools/e2e_templates/e2e-templates.test.ts",
];

function args(argv) {
  const at = argv.indexOf("--");
  const own = at === -1 ? argv : argv.slice(0, at);
  const command = at === -1 ? [] : argv.slice(at + 1);
  const value = (name) => {
    const i = own.indexOf(name);
    return i === -1 ? null : own[i + 1] ?? null;
  };
  return { ban: value("--ban"), dieuKien: value("--dieu-kien"), command };
}

const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8" }).trim();

/** Applies one condition's edits in the copy; each `cu` must occur exactly once. Returns the file that failed, or null. */
export function apply(copy, edits) {
  for (const { tep, cu, moi } of edits) {
    const path = join(copy, tep);
    const text = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (text.split(cu).length - 1 !== 1) return tep;
    writeFileSync(path, text.replace(cu, moi));
  }
  return null;
}

function main() {
  const { ban, dieuKien, command } = args(process.argv.slice(2));
  if (!["cu", "moi"].includes(ban ?? "") || !dieuKien || command.length === 0) {
    console.error("dùng: ban-sao.mjs --ban cu|moi --dieu-kien <tên>|khong -- <lệnh…>");
    return 2;
  }
  const edits = dieuKien === "khong" ? [] : DIEU_KIEN[dieuKien];
  if (!edits) {
    console.error(`điều kiện không đặt được: không có điều kiện «${dieuKien}»`);
    return 1;
  }
  const home = join(ROOT, ".acceptance-runs", SLUG);
  mkdirSync(home, { recursive: true });
  const copy = join(home, `ban-sao-${process.pid}`);
  const head = git(ROOT, "rev-parse", "HEAD");
  git(ROOT, "worktree", "add", "--detach", copy, head);
  const cleanUp = () => {
    try {
      git(ROOT, "worktree", "remove", "--force", copy);
    } catch {
      // Already gone.
    }
  };
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () => {
      cleanUp();
      process.exit(128 + (signal === "SIGINT" ? 2 : 15));
    });
  try {
    if (git(copy, "rev-parse", "HEAD") !== head) {
      console.error("điều kiện không đặt được: bản sao không ở đúng commit HEAD");
      return 1;
    }
    // A copy-on-write clone: Turbopack does not follow a linked node_modules.
    const clone = process.platform === "darwin" ? ["-cR"] : ["-a", "--reflink=auto"];
    execFileSync("cp", [...clone, join(ROOT, "node_modules"), join(copy, "node_modules")]);
    // A fresh worktree has none of the derived files git ignores (the one-file ledger of screens among them), and the
    // bench calls Playwright directly, not through `make e2e` which writes them first: write them here.
    const derived = spawnSync("make", ["design-role-table"], { cwd: copy, encoding: "utf8" });
    if (derived.status !== 0) {
      console.error(`điều kiện không đặt được: make design-role-table — ${derived.stderr || derived.stdout}`);
      return 1;
    }
    if (ban === "cu") {
      const base = git(ROOT, "merge-base", "HEAD", "origin/main");
      const atBase = BAI_TRONG_VUNG.filter((f) => {
        try {
          git(ROOT, "cat-file", "-e", `${base}:${f}`);
          return true;
        } catch {
          return false;
        }
      });
      git(copy, "checkout", base, "--", ...atBase);
      console.log(`ban cu: ${atBase.length} tệp bài lấy từ ${base.slice(0, 9)}`);
    }
    const failed = apply(copy, edits);
    if (failed) {
      console.error(`điều kiện không đặt được: ${failed}`);
      return 1;
    }
    console.log(`dieu kien: ${dieuKien} (${edits.length} chỗ sửa) · ban ${ban} · ${head.slice(0, 9)}`);
    // The bench's own specs go in beside the tests as <name>.spec.ts: do-trung prints «TRUNG <condition> <ms>», doc-ngay
    // is E2's red direction (the base's read against openTab). They are kept as *.pw.ts here so the repo's unit runner
    // never loads them.
    for (const spec of readdirSync(HERE).filter((f) => f.endsWith(".pw.ts")))
      copyFileSync(join(HERE, spec), join(copy, "tests/e2e", spec.replace(/\.pw\.ts$/, ".spec.ts")));
    const run = spawnSync(command[0], command.slice(1), {
      cwd: copy,
      env: { ...process.env, DIEU_KIEN: dieuKien },
      encoding: "utf8",
      maxBuffer: 256 * 1024 * 1024,
    });
    const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
    process.stdout.write(output);
    const held = khongGiu(output, dieuKien);
    if (held) {
      console.error(held);
      return 1;
    }
    return run.status ?? 1;
  } finally {
    cleanUp();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main());

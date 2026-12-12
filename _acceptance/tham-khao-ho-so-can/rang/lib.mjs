// The matrix written first for this record, and the helpers every measure shares. Nothing here writes to the repository.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
// The repository this record lives in, worked out from where this file is.
export const ROOT = path.resolve(HERE, "../../..");
export const SLUG = "tham-khao-ho-so-can";
export const KIND = "ho-so-can";

// ---- The matrix, written before any measure ran ----
// The branch stands on PR 303 (the tool at 0.142.0); once that branch is gone, on origin/main.
export const STACKED_ON = "chore/design-assembly-upgrade-0-142-0";
export const PLUGIN_DIR = () =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/0.142.0`;
export const RECORD = `design/references/${KIND}.json`;
export const PAGE = `design/references/${KIND}.md`;
export const PICTURES = `design/references/${KIND}/`;
export const SOURCES = { product: 2, research: 2, kit: 2, library: 3, users: 0 };
// The shared patterns and where each stands against design/patterns/ho-so-can.md.
export const POINTS = [
  { id: "anh-va-gia-dau-ho-so", page: "matches", line: 25, question: null },
  { id: "so-chinh-canh-gia", page: "contradicts", line: 38, question: "reference-ho-so-can-so-chinh-canh-gia" },
  { id: "phan-gap-duoc", page: "missing", line: null, question: "reference-ho-so-can-phan-gap-duoc" },
];
export const IDEAS = 2;
export const QUESTIONS = POINTS.filter((p) => p.question).map((p) => ({ id: p.question, point: p.id }));
export const SHOTS = { keep: ["keep-360.png", "keep-1440.png"], change: ["change-360.png", "change-1440.png"] };
export const TRIAL_FILE = "src/app/(app)/proto/[slug]/record-showcase.tsx";
export const trialPath = (point) => `/proto/${KIND}?thu=${point}`;
// The pictures kept, each with the item that names it.
export const PICTURE_ITEMS = ["batdongsan", "nhatot", "reui-schedule-7", "mobbin-twenty", "mobbin-hubspot", "mobbin-pipedrive"];
// The questions this branch puts on the waiting list, none answered, and the one ledger row it takes away.
export const NEW_QUESTIONS = [
  "design/waiting/plug-accessibility-report.json",
  "design/waiting/plug-content.json",
  "design/waiting/plug-foundations.json",
  "design/waiting/plug-reference.json",
  ...QUESTIONS.map((q) => `design/waiting/${q.id}.json`),
];
export const OWNER_KEYS = ["answer", "said", "by", "on"];
export const LEDGER = "design/decisions.yaml";
export const LEDGER_REMOVED = "plug-reference";
// Every file the branch may change against where it leaves the stack (exact paths, or folders ending in "/").
export const BRANCH_MAY_CHANGE = [
  RECORD,
  PAGE,
  PICTURES,
  ...NEW_QUESTIONS,
  LEDGER,
  "src/app/(app)/proto/[slug]/page.tsx",
  TRIAL_FILE,
  "src/modules/listings/ui/index.tsx",
  "src/modules/listings/ui/listing-record-full.tsx",
  "src/modules/listings/ui/record-parts/stand-ins.tsx",
  "wiki/log/2026-12-12-02-gom-tham-kh-o-cho-h-s-c-n-t-b-n-lo-i-ngu.md",
  "tests/e2e/thu-tham-khao-ho-so-can.spec.ts",
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-12-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-12-${SLUG}.md`,
  // Drawn by the gate commands when a gate closes.
  "PRODUCT-MAP.md",
  "LO-TRINH.html",
];
export const NEVER = ["tools/", "mk/", "ontology/", "db/"];

// ---- Helpers ----
export function option(name, fallback = null) {
  const at = process.argv.indexOf(name);
  return at === -1 ? fallback : process.argv[at + 1];
}

export function run(cmd, args, cwd, env = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, ...env } });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}`, stdout: r.stdout ?? "" };
}

export function git(dir, ...args) {
  const r = run("git", ["-C", dir, ...args], dir);
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.out.trim()}`);
  return r.stdout;
}

// Where the branch leaves the stack: the branch of PR 303 while it is there, else origin/main.
export function baseOf(root) {
  for (const ref of [`refs/heads/${STACKED_ON}`, `refs/remotes/origin/${STACKED_ON}`, "refs/remotes/origin/main"]) {
    const has = run("git", ["-C", root, "rev-parse", "--verify", "-q", ref], root);
    if (has.status === 0) return { ref, sha: git(root, "merge-base", "HEAD", has.stdout.trim()).trim() };
  }
  throw new Error("no base: neither the branch of PR 303 nor origin/main is here");
}

// The folder git shares between worktrees, where the pictures of a question wait.
export const shotsOf = (root) => process.env.DA_SHOTS ??
  path.join(path.resolve(root, git(root, "rev-parse", "--git-common-dir").trim()), "design-assembly/shots");

export const head = (root) => git(root, "rev-parse", "HEAD").trim().slice(0, 12);
export const has = (file) => existsSync(file);

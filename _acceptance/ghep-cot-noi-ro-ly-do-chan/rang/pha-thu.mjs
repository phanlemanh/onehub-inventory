#!/usr/bin/env node
// Break pairs of the record ghep-cot-noi-ro-ly-do-chan (eval E13, PAIR_COUNT = 9). Each pair replaces one pinned
// snippet of one file, runs the eval of chay.sh that measures it, and asks for a non-zero exit with the pinned message
// in the output; then it puts the file back. The runner is the one of _acceptance/ghi-cuoc-goi/rang/pha-thu.mjs.
//
// No break ever touches the tree being graded: the pairs run in a temporary worktree built from HEAD at
// .acceptance-runs/ghep-cot-noi-ro-ly-do-chan/pha-thu-<run>/ (ignored by git), with the main checkout's node_modules
// linked in, and the worktree is removed at the end, however the run ends. Pair 7 runs on the lane's Postgres
// (DB_LANE/DB_PORT, as chay.sh sets them). The tree being graded must not change by one byte: `git status --porcelain`
// is compared before and after.
//
// Usage: node pha-thu.mjs [pair name …]   ·   --doan checks only that every snippet occurs once in HEAD, runs nothing.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const CHAY = "_acceptance/ghep-cot-noi-ro-ly-do-chan/rang/chay.sh";
const RUNS = ".acceptance-runs/ghep-cot-noi-ro-ly-do-chan";

/** The number of pairs evals.yaml pins (E13); the run is red when the list below holds another number. */
export const PAIR_COUNT = 9;

const MARK = "src/modules/imports/mark.ts";
const MAPPING = "src/modules/imports/ui/column-mapping.tsx";
const WIZARD = "src/modules/imports/ui/import-wizard.tsx";
const COPY = "src/modules/imports/ui/copy.ts";

/** One pair: file, exact snippet (must occur once), its replacement, the eval of chay.sh to run, the pinned message. */
export const PAIRS = [
  // 1. No column gets a free name.
  {
    ten: "1-khong-dat-ten-trong",
    tep: MARK,
    tu: "  nameFreely(out, layer);\n  return out;",
    thanh: "  return out;",
    nhom: "E1",
    ghim: "no free name for a taken header",
  },
  // 2. A refused column loses its reasons.
  {
    ten: "2-bo-ly-do",
    tep: MARK,
    tu: "          learnLabel: null,\n          problems,\n        };",
    thanh: "          learnLabel: null,\n        };",
    nhom: "E1",
    ghim: "refusal without its reason",
  },
  // 3. A refused column blocks the column that holds the name, as before the row.
  {
    ten: "3-keo-cot-khac",
    tep: MARK,
    tu: "      !refused(a) &&\n      out.some((b) => b !== a && !refused(b) && sameTarget(a.target, b.target))",
    thanh: "      out.some((b) => b !== a && sameTarget(a.target, b.target))",
    nhom: "E1",
    ghim: "a refused column blocked the column that holds the name",
  },
  // 4. A name handed out is not remembered: two columns get one name.
  {
    ten: "4-hai-cot-mot-ten",
    tep: MARK,
    tu: "    given.push(name);\n",
    thanh: "",
    nhom: "E1",
    ghim: "two columns got one name",
  },
  // 5. A refused column stays among the custom fields kept.
  {
    ten: "5-cot-chan-o-nhom-giu",
    tep: MAPPING,
    tu: "      !stuck.includes(c) &&\n",
    thanh: "",
    nhom: "E2",
    ghim: "a refused column is shown as kept",
  },
  // 6. «Áp» counts the blocks again instead of naming the column.
  {
    ten: "6-ap-khong-goi-ten",
    tep: WIZARD,
    tu: "      ? stuck.length > 0",
    thanh: "      ? stuck.length < 0",
    nhom: "E2",
    ghim: "Áp is blocked without naming the column",
  },
  // 7. The company layer's rule is skipped: the server takes a refused field.
  {
    ten: "7-may-chu-nhan-truong-bi-tu-choi",
    tep: MARK,
    tu: "      if (problems.length)\n        return {",
    thanh: "      if (problems.length < 0)\n        return {",
    nhom: "E3",
    ghim: "the server let a refused field in",
  },
  // 8. A column whose header is free gets another name all the same.
  {
    ten: "8-cot-ten-trong-bi-doi-ten",
    tep: MARK,
    tu: "    if (name !== own) c.freeName = name;",
    thanh: "    c.freeName = name === own ? `${own} (tệp)` : name;",
    nhom: "E1",
    ghim: "a free header got another name",
  },
  // 9. A concept word written by hand again.
  {
    ten: "9-viet-tay-truong-rieng",
    tep: COPY,
    tu: "  keepAsCustom: `Giữ làm ${word(\"CustomField\")}`,",
    thanh: "  keepAsCustom: \"Giữ làm trường riêng\",",
    nhom: "E5",
    ghim: "hand-written concept word",
  },
];

/** The text with `tu` replaced by `thanh`; `tu` must occur exactly once. */
function broken(text, { tu, thanh }) {
  const first = text.indexOf(tu);
  const count = first === -1 ? 0 : text.split(tu).length - 1;
  if (count !== 1) throw new Error(`đoạn ghim gặp ${count} lần, cần đúng 1`);
  return text.slice(0, first) + thanh + text.slice(first + tu.length);
}

const git = (cwd, ...args) => spawnSync("git", args, { cwd, encoding: "utf8" });

/** Checks every snippet against HEAD without running anything; the problems, one line each. */
function snippetProblems(list) {
  const out = [];
  for (const p of list) {
    const show = git(ROOT, "show", `HEAD:${p.tep}`);
    if (show.status !== 0) {
      out.push(`${p.ten}: ${p.tep} không có ở HEAD`);
      continue;
    }
    try {
      const once = broken(show.stdout, p);
      if (p.them) broken(once, p.them);
    } catch (e) {
      out.push(`${p.ten}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return out;
}

let child = null;
let tree = null;

/** Removes the temporary worktree; safe to call twice. */
function dropTree() {
  if (!tree) return;
  git(ROOT, "worktree", "remove", "--force", tree);
  if (existsSync(tree)) rmSync(tree, { recursive: true, force: true });
  git(ROOT, "worktree", "prune");
  tree = null;
}

function stop(signal) {
  // The child leads its own process group (detached), so the group goes too.
  if (child?.pid) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      // already gone
    }
  }
  dropTree();
  console.log(`DO dừng giữa chừng (${signal}) — đã gỡ worktree tạm, cây đang chấm không bị chạm`);
  process.exit(130);
}

/** Runs one group of chay.sh inside the temporary worktree. */
function chay(nhom) {
  return new Promise((done) => {
    let out = "";
    child = spawn("bash", [CHAY, nhom], { cwd: tree, detached: true, env: process.env });
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (status) => {
      child = null;
      done({ status, out });
    });
  });
}

async function run(pair) {
  const path = join(tree, pair.tep);
  const original = readFileSync(path, "utf8");
  try {
    const once = broken(original, pair);
    writeFileSync(path, pair.them ? broken(once, pair.them) : once);
    const r = await chay(pair.nhom);
    if (r.status === 0) return { ok: false, why: "nhóm vẫn xanh trên bản phá" };
    if (!r.out.includes(pair.ghim)) return { ok: false, why: `đỏ nhưng thiếu câu ghim «${pair.ghim}»` };
    return { ok: true };
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message : String(e) };
  } finally {
    writeFileSync(path, original);
  }
}

/** A worktree of HEAD under .acceptance-runs/, with the main checkout's node_modules and the drawn glossary. */
function buildTree() {
  const at = resolve(ROOT, RUNS, `pha-thu-${Date.now()}`);
  mkdirSync(dirname(at), { recursive: true });
  const made = git(ROOT, "worktree", "add", "--detach", at, "HEAD");
  if (made.status !== 0) throw new Error(`không dựng được worktree tạm: ${made.stderr.trim()}`);
  tree = at;
  symlinkSync(join(ROOT, "node_modules"), join(at, "node_modules"), "dir");
  // Drawn files (make derived) are not in git; the model test reads the glossary.
  for (const drawn of ["ontology/glossary.md", "wiki/log.md", "wiki/index.md"])
    if (existsSync(join(ROOT, drawn)) && !existsSync(join(at, drawn)))
      writeFileSync(join(at, drawn), readFileSync(join(ROOT, drawn)));
}

async function main() {
  const args = process.argv.slice(2);
  const onlySnippets = args.includes("--doan");
  const chosen = args.filter((a) => a !== "--doan");
  const list = chosen.length > 0 ? PAIRS.filter((p) => chosen.includes(p.ten)) : PAIRS;
  let red = false;
  if (PAIRS.length !== PAIR_COUNT) {
    console.log(`DO danh sách có ${PAIRS.length} cặp, evals.yaml ghim ${PAIR_COUNT}`);
    red = true;
  }
  const unknown = chosen.filter((n) => !PAIRS.some((p) => p.ten === n));
  if (unknown.length > 0) {
    console.log(`DO không có cặp: ${unknown.join(", ")}`);
    red = true;
  }
  const problems = snippetProblems(list);
  for (const p of problems) console.log(`DO ${p}`);
  if (problems.length > 0 || onlySnippets) {
    if (onlySnippets && problems.length === 0) console.log(`đoạn ghim: ${list.length}/${list.length} gặp đúng một lần ở HEAD`);
    process.exitCode = problems.length > 0 || red ? 1 : 0;
    return;
  }
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => stop(signal));
  const before = git(ROOT, "status", "--porcelain").stdout;
  let passed = 0;
  try {
    buildTree();
    for (const pair of list) {
      const r = await run(pair);
      if (r.ok) passed += 1;
      console.log(r.ok ? `đỏ đúng ${pair.ten}` : `DO ${pair.ten} — ${r.why}`);
    }
  } finally {
    dropTree();
  }
  if (git(ROOT, "status", "--porcelain").stdout !== before) {
    console.log("DO cây đang chấm đổi sau khi chạy (git status khác lúc đầu)");
    red = true;
  }
  console.log(`pha-thu: ${passed}/${list.length}`);
  if (red || passed !== list.length) process.exitCode = 1;
}

// Only as the main script: a file that imports this one (a syntax check, a tool) never builds a worktree.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) await main();

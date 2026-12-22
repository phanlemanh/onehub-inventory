// E1 (AC-1): the faster tool says exactly what main's tool says. Five commands — buttons.py --json, buttons.py --check,
// lifecycle.py --check, --report and --json — run once with tools/ of the merge-base and once with tools/ of this tree,
// and stdout, stderr and exit code are compared byte for byte. They run on copies of the tree in a temporary folder,
// never on the working tree (make check rewrites design/role-screen-buttons.md while it runs): a clean copy, and two
// broken copies so the error paths are compared too — Member without its edit cell, and the members screen opened to
// every role. 3 trees × 5 commands = 15 comparisons.
// Red side: this tree's tools/ run through vo-hong.py, whose used_files keeps only its first file, must differ on the
// clean copy, and the measure says «so-dau-ra: đối chứng đỏ đúng». Only one kind of difference counts: buttons --json
// ends with exit 0 on both sides and prints something else. A wrapper that crashed, or never reached used_files
// (exit 9), is a control that did not run, and that is red.
// Usage: node so-dau-ra.mjs [--base <rev>]
// Exit 0 when the 15 match and the broken tool is caught; 1 otherwise; 2 when there is no base to compare with.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { baseRev, drop, root, toolsAt, needDerived } from "./ban-cu.mjs";
needDerived("so-dau-ra");

const here = dirname(fileURLToPath(import.meta.url));
const COMMANDS = [
  ["buttons.py", ["--json"]],
  ["buttons.py", ["--check"]],
  ["lifecycle.py", ["--check"]],
  ["lifecycle.py", ["--report"]],
  ["lifecycle.py", ["--json"]],
];
// The command the red side runs: its output lists what used_files found, so a broken used_files shows there.
const CONTROL = COMMANDS[0];
// What the two tools read: the ontology, the design folder (with the derived role table when it is there), the code,
// the roadmap, and every dossier's ledger (cells point at ledger lines).
const PARTS = ["ontology", "design", "src/app", "src/modules", "src/components", "docs/plan/lo-trinh.json", ".cho"];

const label = ([script, args]) => `${script.replace(".py", "")} ${args.join(" ")}`;

function copyTree(dir) {
  for (const p of PARTS) if (existsSync(join(root, p))) cpSync(join(root, p), join(dir, p), { recursive: true });
  for (const d of readdirSync(join(root, "_acceptance"))) {
    const f = join(root, "_acceptance", d, "decisions.jsonl");
    if (existsSync(f)) {
      mkdirSync(join(dir, "_acceptance", d), { recursive: true });
      cpSync(f, join(dir, "_acceptance", d, "decisions.jsonl"));
    }
  }
  return dir;
}

function breakFile(dir, rel, from, to) {
  const f = join(dir, rel);
  const t = readFileSync(f, "utf8");
  if (!t.includes(from)) throw new Error(`không dựng được bản hỏng: ${rel} không còn «${from.trim()}»`);
  writeFileSync(f, t.replace(from, to));
}

function run(argv, tree) {
  const r = spawnSync("python3", ["-I", ...argv, "--root", tree], { cwd: tree, maxBuffer: 64 << 20 });
  return { out: r.stdout, err: r.stderr, code: r.status };
}
const plain = (tools) => (script, args, tree) => run([join(tools, "coverage_matrix", script), ...args], tree);
const shim = (tools) => (script, args, tree) => run([join(here, "vo-hong.py"), tools, script, ...args], tree);

function firstDiff(a, b) {
  const x = a.toString("utf8").split("\n");
  const y = b.toString("utf8").split("\n");
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    if (x[i] !== y[i]) return `dòng ${i + 1}: «${x[i] ?? "(hết)"}» ≠ «${y[i] ?? "(hết)"}»`;
  }
  return "khác byte cuối dòng";
}

function compare(runA, runB, tree, name) {
  const lines = [];
  for (const cmd of COMMANDS) {
    const a = runA(...cmd, tree);
    const b = runB(...cmd, tree);
    const at = `${label(cmd)} (${name})`;
    if (a.code !== b.code) lines.push(`so-dau-ra: lệch ${at} — mã thoát ${a.code} ≠ ${b.code}`);
    else if (!a.out.equals(b.out)) lines.push(`so-dau-ra: lệch ${at} — stdout ${firstDiff(a.out, b.out)}`);
    else if (!a.err.equals(b.err)) lines.push(`so-dau-ra: lệch ${at} — stderr ${firstDiff(a.err, b.err)}`);
  }
  return lines;
}

const base = baseRev(process.argv.slice(2), "so-dau-ra");
const oldDir = toolsAt(base);
const work = mkdtempSync(join(tmpdir(), "vong-doi-so-"));
let exit = 0;
try {
  const oldTools = join(oldDir, "tools");
  const newTools = join(root, "tools");
  const trees = {
    "sạch": copyTree(join(work, "sach")),
    "Member thiếu ô sửa": copyTree(join(work, "thieu-sua")),
    "members mở cho mọi vai": copyTree(join(work, "vao-null")),
  };
  breakFile(trees["Member thiếu ô sửa"], "ontology/entities/Member.yaml", "  sua: { co: changeMemberRoles }\n", "");
  breakFile(trees["members mở cho mọi vai"], "design/screens.yaml", "    vao: listMembers\n", "    vao: null\n");

  const found = [];
  for (const [name, tree] of Object.entries(trees)) found.push(...compare(plain(oldTools), plain(newTools), tree, name));
  const n = COMMANDS.length * Object.keys(trees).length;
  if (found.length) {
    for (const l of found) console.log(l);
    exit = 1;
  } else console.log(`so-dau-ra: ${n}/${n} lần so giống từng byte với tools/ của ${base.slice(0, 9)} (3 cây × 5 lệnh)`);

  const good = plain(oldTools)(...CONTROL, trees["sạch"]);
  const bad = shim(newTools)(...CONTROL, trees["sạch"]);
  if (good.code !== 0 || bad.code !== 0) {
    const why = bad.code === 9 ? "lớp bọc không gọi tới used_files" : String(bad.err).trim().split("\n").at(-1);
    console.log(`so-dau-ra: đối chứng không chạy — mã thoát ${good.code} và ${bad.code}: ${why}`);
    exit = 1;
  } else if (!good.out.equals(bad.out))
    console.log(`so-dau-ra: đối chứng đỏ đúng — used_files chỉ giữ tệp đầu: lệch ${label(CONTROL)} (đối chứng) — stdout ${firstDiff(good.out, bad.out)}`);
  else {
    console.log("so-dau-ra: đối chứng KHÔNG đỏ — phép so không thấy used_files hỏng");
    exit = 1;
  }
} finally {
  drop(oldDir);
  drop(work);
}
process.exit(exit);

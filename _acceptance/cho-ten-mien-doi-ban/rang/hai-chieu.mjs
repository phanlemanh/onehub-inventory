// cho-ten-mien-doi-ban — two-way of E1, E3–E8: the block «cho-ten-mien-doi-ban» of tools/deploy/deploy.test.ts is green
// on the object, and its pinned case is red on a copy of the repository broken in one named place.
//
//   node _acceptance/cho-ten-mien-doi-ban/rang/hai-chieu.mjs
//
// The copy is the working tree as it stands (tracked and new files, not ignored ones) in a temporary folder, with
// node_modules linked; every breakage is applied, measured and taken back before the next. The real tree is never
// written. Last line `hai-chieu: <n>/<n> chỗ phá đều đỏ đúng ca`, exit 0 when all hold. A breakage whose text is not
// in the object is a problem of its own, never a pass.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const BLOCK = "cho-ten-mien-doi-ban";
const TEST = "tools/deploy/deploy.test.ts";
const LEN_BAN = "tools/deploy/len-ban.mjs";
const KIEM_NHANH = "tools/deploy/kiem-nhanh.mjs";
const RUNBOOK = "docs/van-hanh/dua-ban-len.md";

/** `[from, to]` pairs: every `from` must be in the file exactly once. */
const PHA = [
  {
    ten: "bỏ đọc lại",
    file: LEN_BAN,
    doi: [["if (!coTheLaBanCu(r, want)) return r;", "return r;"]],
    ghim: "E1 · staging: tên miền trả bản cũ hai lần rồi bản mới",
  },
  {
    ten: "in số giây danh nghĩa",
    file: LEN_BAN,
    doi: [["(performance.now() - batDau) / 1000", "((n - 1) * waitMs) / 1000"]],
    ghim: "E1 · số giây là giờ thật",
  },
  {
    ten: "đọc lại mọi lỗi",
    file: LEN_BAN,
    doi: [
      ["if (!coTheLaBanCu(r, want)) return r;", ""],
      ["if (!banCu || r.health.commit !== banCu) return r;", ""],
    ],
    ghim: "E3 · staging · bản mới, vai chưa đạt",
  },
  {
    ten: "bỏ điều kiện env",
    file: LEN_BAN,
    doi: [["if (!h || h.env !== want.env) return false;", "if (!h) return false;"]],
    ghim: "E3 · staging · bản cũ, env sai",
  },
  {
    ten: "chờ mất kết nối mà không hỏi là bản nào",
    file: LEN_BAN,
    doi: [
      [
        "if (!banCu || r.health.commit !== banCu) return r;",
        "if (r.health.ok === true && (!banCu || r.health.commit !== banCu)) return r;",
      ],
    ],
    ghim: "E3 · staging · bản mới, không nối được cơ sở dữ liệu",
  },
  {
    ten: "bỏ nhánh mất kết nối",
    file: LEN_BAN,
    doi: [["if (VAI_CHUA_NOI.test(r.reason)) return true;", ""]],
    ghim: "E4 · staging · bản cũ cùng commit mất kết nối hai lần rồi bản mới",
  },
  {
    ten: "coi «không biết bản cũ» là bản cũ",
    file: LEN_BAN,
    doi: [
      [
        "if (!banCu || r.health.commit !== banCu) return r;",
        "if (banCu && r.health.commit !== banCu) return r;",
      ],
    ],
    ghim: "E5 · staging · tên miền chưa từng gắn · mất kết nối cùng commit",
  },
  {
    ten: "bỏ khoảng nghỉ",
    file: LEN_BAN,
    doi: [["await sleep(waitMs); // ten-mien", ""]],
    ghim: "E6 · khoảng nghỉ",
  },
  {
    ten: "đặt vòng đọc lại vào kiemNhanh dùng chung",
    file: KIEM_NHANH,
    doi: [
      [
        "export async function kiemNhanh(base, { env: appEnv, commit }, env = process.env) {",
        `export async function kiemNhanh(base, want, env = process.env) {
  const first = await kiemNhanhMotLan(base, want, env);
  return first.ok ? first : await kiemNhanhMotLan(base, want, env);
}
async function kiemNhanhMotLan(base, { env: appEnv, commit }, env) {`,
      ],
    ],
    ghim: "E7 · make smoke",
  },
  {
    ten: "bỏ hai hàng sổ tay",
    file: RUNBOOK,
    broken: (t) =>
      t
        .split("\n")
        .filter((l) => !(l.startsWith("| `kiem-nhanh-ten-mien`") && l.includes("tên miền chưa sang bản mới sau")))
        .join("\n"),
    ghim: "E8 · dòng đỏ hết trần",
  },
];

function doiMotLan(text, pairs) {
  let out = text;
  for (const [from, to] of pairs) {
    if (out.split(from).length !== 2) return null;
    out = out.split(from).join(to);
  }
  return out;
}

/** The block's cases in `cwd`; `eval_` narrows the run to the cases of one eval («E3»). */
function chay(cwd, eval_ = "") {
  const pattern = eval_ ? `${BLOCK}.*${eval_} ·` : BLOCK;
  const r = spawnSync(
    "npx",
    ["vitest", "run", TEST, "--coverage.enabled=false", "--reporter=verbose", "--maxWorkers=2", "-t", pattern],
    { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  const lines = `${r.stdout ?? ""}${r.stderr ?? ""}`.split("\n").filter((l) => l.includes(BLOCK));
  return {
    code: r.status ?? 1,
    xanh: lines.filter((l) => l.trimStart().startsWith("✓")),
    do: lines.filter((l) => l.trimStart().startsWith("×")),
  };
}

/** The working tree as it stands, tracked and new files, in a temporary folder; node_modules linked. */
function copyTree() {
  const dest = mkdtempSync(join(tmpdir(), "hai-chieu-ten-mien-"));
  const files = spawnSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .stdout.split("\0")
    .filter(Boolean);
  for (const f of files) {
    try {
      mkdirSync(dirname(join(dest, f)), { recursive: true });
      cpSync(join(ROOT, f), join(dest, f), { dereference: false });
    } catch {
      // A tracked file deleted in the working tree: not part of the object.
    }
  }
  symlinkSync(join(ROOT, "node_modules"), join(dest, "node_modules"));
  return dest;
}

const problems = [];
let dung = 0;
// Every anchor is checked before anything runs: a measure that cannot break the object says so at once.
for (const p of PHA) {
  const t = readFileSync(join(ROOT, p.file), "utf8");
  const broken = p.broken ? p.broken(t) : doiMotLan(t, p.doi);
  if (broken === null || broken === t) problems.push(`chỗ phá «${p.ten}»: không tìm thấy đúng một chỗ trong ${p.file}`);
}
if (!problems.length) {
  const copy = copyTree();
  try {
    const green = chay(copy);
    if (green.code !== 0 || !green.xanh.length) {
      problems.push(`bản sao nguyên: mã ${green.code}, ${green.xanh.length} ca xanh, ${green.do.length} ca đỏ`);
    } else {
      console.log(`bản sao nguyên: ${green.xanh.length} ca xanh`);
      for (const p of PHA) {
        if (!green.xanh.some((l) => l.includes(p.ghim))) {
          problems.push(`«${p.ten}»: ca ghim «${p.ghim}» không có trên bản sao nguyên`);
          continue;
        }
        const path = join(copy, p.file);
        const original = readFileSync(path, "utf8");
        writeFileSync(path, p.broken ? p.broken(original) : doiMotLan(original, p.doi));
        const red = chay(copy, p.ghim.split(" ")[0]);
        writeFileSync(path, original);
        if (red.do.some((l) => l.includes(p.ghim))) {
          dung += 1;
          console.log(`«${p.ten}»: đỏ ở «${p.ghim}» (${red.do.length} ca đỏ)`);
        } else {
          problems.push(`«${p.ten}»: ca ghim «${p.ghim}» không đỏ (mã ${red.code}, ${red.do.length} ca đỏ)`);
        }
      }
    }
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
}
for (const p of problems) console.log(p);
console.log(`hai-chieu: ${dung}/${PHA.length} chỗ phá đều đỏ đúng ca`);
process.exit(problems.length ? 1 : 0);

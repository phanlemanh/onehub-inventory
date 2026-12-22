// E2 (AC-2): one lifecycle.py --report run reads each source file under src/ at most once. Counts the reads of this
// tree's tools/ (must be at most 1 per file), then of the merge-base's tools/ on the same tree — the red side: main's
// tool reads files again for every screen, and the measure must say so with «dem-doc: <tệp> đọc <n> lần».
// Usage: node dem-doc.mjs [--base <rev>]
// Exit 0 when every file is read once and the base's tool is caught; 1 otherwise; 2 when there is no base.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { baseRev, drop, root, toolsAt, needDerived } from "./ban-cu.mjs";
needDerived("dem-doc");

const here = dirname(fileURLToPath(import.meta.url));

function count(toolsDir) {
  const r = spawnSync("python3", ["-I", join(here, "dem-doc.py"), toolsDir, root], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 << 20,
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  if (r.status !== 0) throw new Error(`dem-doc.py thoát ${r.status}: ${r.stderr}`);
  return JSON.parse(r.stdout.trim().split("\n").pop());
}

const say = (who, c) => {
  const [file, n] = c.nhieu_nhat ?? ["(không tệp nào)", 0];
  return n > 1
    ? `dem-doc: ${who}: ${file} đọc ${n} lần (${c.lan} lần đọc trên ${c.tep} tệp)`
    : `dem-doc: ${who}: mỗi tệp đọc nhiều nhất 1 lần (${c.tep} tệp)`;
};

const base = baseRev(process.argv.slice(2), "dem-doc");
const oldDir = toolsAt(base);
let exit = 0;
try {
  const now = count(join(root, "tools"));
  console.log(say("bản này", now));
  if (now.ma !== 0 || now.tep === 0 || (now.nhieu_nhat?.[1] ?? 0) > 1) exit = 1;
  if (now.tep === 0) console.log("dem-doc: bản này không đọc tệp nào dưới src/ — phép đếm rỗng");

  const old = count(join(oldDir, "tools"));
  console.log(say(`đối chứng ${base.slice(0, 9)}`, old));
  if ((old.nhieu_nhat?.[1] ?? 0) <= 1) {
    console.log("dem-doc: đối chứng KHÔNG đỏ — bản của main cũng chỉ đọc mỗi tệp một lần");
    exit = 1;
  }
} finally {
  drop(oldDir);
}
process.exit(exit);

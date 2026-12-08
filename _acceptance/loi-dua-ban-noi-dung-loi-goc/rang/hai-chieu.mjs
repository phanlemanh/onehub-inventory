// loi-dua-ban-noi-dung-loi-goc — two-way of E1–E7: each eval is green on the object and red, with its pinned case name,
// on a copy of the repository broken in one named place (the table «Chiều đỏ» in the header of evals.yaml).
//
//   node _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/hai-chieu.mjs <E1|…|E7|all>
//
// The copy is the working tree as it stands (tracked and new files, not ignored ones) in a temporary folder, with
// node_modules linked; every breakage is applied, measured and taken back before the next. The real tree is never
// written. Prints one line per eval: `<E> hai chiều: xanh trên vật, đỏ trên bản sao (<chỗ phá>)`, exit 0 when all hold.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const ROOT = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).stdout.trim();
const VITEST = "npx vitest run --coverage.enabled=false --reporter=verbose";
const DEPLOY = "tools/deploy/deploy.test.ts";
// E1–E6 run what evals.yaml runs: config executors.test.deploy_kiem, the whole tools/deploy suite.
const DEPLOY_KIEM = `${VITEST} tools/deploy`;
const RUNBOOK = "docs/van-hanh/dua-ban-len.md";
const LEN_BAN = "tools/deploy/len-ban.mjs";
const HEALTH = "src/modules/identity/health.ts";

/** A row of the runbook's kiem-nhanh step, picked by the start of its second cell. */
const rowOf = (text, start) =>
  text.split("\n").find((l) => new RegExp(`^\\| \`kiem-nhanh\` +\\| ${start}`).test(l));

const EVALS = {
  E1: {
    cmd: DEPLOY_KIEM,
    pha: "sổ tay bỏ hàng cửa cách ly",
    file: RUNBOOK,
    broken: (t) => t.replace(`${rowOf(t, "`sức khoẻ ok khác true \\(vai: cửa từ chối")}\n`, ""),
    ghim: "E1 · staging: cửa từ chối vai",
  },
  E2: {
    cmd: DEPLOY_KIEM,
    pha: "hàng đợi nới về mọi «sức khoẻ ok khác true»",
    file: RUNBOOK,
    broken: (t) => {
      const row = rowOf(t, "`vai nối chưa đạt: không nối được");
      return t.replace(
        row,
        row.replace("`sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)`", "`sức khoẻ ok khác true …`"),
      );
    },
    ghim: "E2 · mỗi lý do sức khoẻ",
  },
  E3: {
    cmd: DEPLOY_KIEM,
    pha: "hàm phân loại không nhận 28P01 là mật khẩu",
    file: LEN_BAN,
    broken: (t) => t.replace('if (code === "28P01") {', 'if (code === "28P01-hong") {'),
    ghim: "E3 · phân loại 28P01",
  },
  E4: {
    cmd: DEPLOY_KIEM,
    pha: "dòng stderr bỏ lý do",
    file: LEN_BAN,
    broken: (t) => t.replace("đăng nhập thử lỗi khác mật khẩu: ${probe.lyDo}", "đăng nhập thử lỗi khác mật khẩu"),
    ghim: "E4 · staging: đăng nhập thử lỗi ECONNREFUSED",
  },
  E5: {
    cmd: DEPLOY_KIEM,
    pha: "dòng đỏ bỏ «— lỗi cuối»",
    file: LEN_BAN,
    broken: (t) => t.replace(" — lỗi cuối: ${waited.lyDo}", ""),
    ghim: "E5 · staging: mãi không đăng nhập được, lỗi cuối khác mật khẩu",
  },
  E6: {
    cmd: DEPLOY_KIEM,
    pha: "lý do không qua redact",
    file: LEN_BAN,
    broken: (t) =>
      t
        .replace("let out = redact(lyDo, env);", "let out = lyDo;")
        .replace('out = out.split(encodeURIComponent(pw)).join("***");', ""),
    ghim: "E6 · staging: không khoá nào lên đầu ra",
  },
  E7: {
    cmd: `${VITEST} ${DEPLOY} -t "E7 · healthOf"`,
    pha: "health.ts đổi chữ hằng, len-ban.mjs giữ nguyên",
    file: HEALTH,
    broken: (t) =>
      t.replace(
        'export const VAI_KHONG_NOI = "không nối được cơ sở dữ liệu";',
        'export const VAI_KHONG_NOI = "không kết nối được cơ sở dữ liệu";',
      ),
    ghim: "E7 · healthOf với kết nối hỏng",
  },
};

function sh(cmd, cwd) {
  const r = spawnSync("bash", ["-c", cmd], { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The working tree as it stands, tracked and new files, in a temporary folder; node_modules linked. */
function copyTree() {
  const dest = mkdtempSync(join(tmpdir(), "hai-chieu-22a-"));
  const files = spawnSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .stdout.split("\0")
    .filter(Boolean);
  for (const f of files) {
    const from = join(ROOT, f);
    try {
      mkdirSync(dirname(join(dest, f)), { recursive: true });
      cpSync(from, join(dest, f), { dereference: false });
    } catch {
      // A tracked file deleted in the working tree: not part of the object.
    }
  }
  symlinkSync(join(ROOT, "node_modules"), join(dest, "node_modules"));
  return dest;
}

const want = process.argv[2] ?? "all";
const ids = want === "all" ? Object.keys(EVALS) : [want];
for (const id of ids) if (!EVALS[id]) {
  console.error(`hai-chieu: không có eval ${id} (có: ${Object.keys(EVALS).join(", ")}, all)`);
  process.exit(2);
}

const problems = [];
/** Green on the object, once per command: E1–E6 share one. */
const greenOf = new Map();
const copy = copyTree();
try {
  for (const id of ids) {
    const e = EVALS[id];
    if (!greenOf.has(e.cmd)) greenOf.set(e.cmd, sh(e.cmd, ROOT));
    const green = greenOf.get(e.cmd);
    if (green.code !== 0) {
      problems.push(`${id}: đỏ trên vật (mã ${green.code})`);
      continue;
    }
    const path = join(copy, e.file);
    const original = readFileSync(path, "utf8");
    const broken = e.broken(original);
    if (broken === original) {
      problems.push(`${id}: chỗ phá «${e.pha}» không đổi gì — vật đã khác bản đo`);
      continue;
    }
    writeFileSync(path, broken);
    const red = sh(e.cmd, copy);
    writeFileSync(path, original);
    const pinned = red.out.split("\n").some((l) => l.includes("×") && l.includes(e.ghim));
    if (red.code === 0) problems.push(`${id}: xanh trên bản sao «${e.pha}»`);
    else if (!pinned) problems.push(`${id}: bản sao «${e.pha}» đỏ mà không ở ca ghim «${e.ghim}»`);
    else console.log(`${id} hai chiều: xanh trên vật, đỏ trên bản sao (${e.pha})`);
  }
} finally {
  rmSync(copy, { recursive: true, force: true });
}
if (problems.length) {
  console.log(problems.join("\n"));
  process.exit(1);
}

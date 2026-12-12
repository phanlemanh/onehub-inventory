#!/usr/bin/env node
// Phép đo của hồ sơ luat-cham-va-bai-do-hong (lát 2 của hàng V), viết trước khi chấm. Một chế độ cho mỗi phép của evals.yaml:
//   --luat                 E1  AC-1  trang luật chấm: đủ luật theo lời chủ kho, mỗi luật đủ gốc, giá, cách áp; make ontology xanh
//   --agents --khoang      E2  AC-2  AGENTS.md: đúng một dòng trỏ trang; trong khoảng chỉ thêm đúng dòng ấy
//   --lop                  E3  AC-3  bảng lớp = lệnh quét, commit trước sửa, sàn, phép cấy, mỗi «hỏng» đã neo hoặc hoãn có tên
//   --dem-migration        E4  AC-4  số tệp migration của #135 lấy từ cây
//   --c4                   E5  AC-5  năm chỗ C4: mỗi chỗ một lượt đỏ thật
//   --lane-helpers         E6  AC-6  bài tests/db-helpers-lane.test.ts, một tệp, mã thoát của nó (lệnh cũ của E6, nay qua tệp này)
//   --khong-noi --khoang   E7  AC-7  hồ sơ đã ký bị sửa: không bỏ phép, giữ thứ tự, đúng một dòng sổ; ghi khong-noi.diff
//   --adopt-checks         E8  AC-8  E4 E6 E7 của design-assembly-adopt-checks xanh, bảng lớp ghi «đã sửa ở #136»
//   --tu-kiem-neo          E9  AC-9  rang/ không đọc tham chiếu sống; bản chép có commit sau đỉnh vẫn xanh
//   --khoang: gốc và đỉnh từ rang/khoang.txt («goc <sha>», «dinh <sha>»; đỉnh trống = HEAD). Không đọc origin/main.
//   Thoát 0 xanh · 1 đỏ (dòng «DO <ca>: …» ghim) · 2 không chạy được («kiem: không chạy được — …»).
// Mọi bản chép là git worktree ở thư mục tạm, gỡ khi thoát. Không chế độ nào chạy cả bộ kiểm của kho.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { c5ChuDong, chuDong } from "./c5-bang.mjs";

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const SLUG = "luat-cham-va-bai-do-hong";
const ROOT = join(HERE, "..", "..", "..");
const argv = process.argv.slice(2);
const has = (k) => argv.includes(k);
const fail = (m) => (console.log(`kiem: không chạy được — ${m}`), process.exit(2));

function kitRoot() {
  if (process.env.CLAUDE_PLUGIN_ROOT && existsSync(join(process.env.CLAUDE_PLUGIN_ROOT, "lib", "eval-yaml.cjs"))) return process.env.CLAUDE_PLUGIN_ROOT;
  try {
    const r = execFileSync("node", [join(ROOT, "tools", "kit-root.mjs")], { encoding: "utf8" }).trim();
    if (r && existsSync(join(r, "lib", "eval-yaml.cjs"))) return r;
  } catch {
    /* fall through */
  }
  return "";
}
const KIT = kitRoot();
if (!KIT) fail("không có kit (CLAUDE_PLUGIN_ROOT trống và tools/kit-root.mjs không thấy bản cài)");
const Y = require(join(KIT, "lib", "eval-yaml.cjs"));
const FIELDS = ["executor", "status", "cmd", "criterion", "expected"];

const git = (args, cwd = ROOT) => {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.error) fail(`git: ${r.error.message}`);
  return r;
};
const gitOut = (args, cwd = ROOT) => {
  const r = git(args, cwd);
  if (r.status !== 0) fail(`git ${args.slice(0, 2).join(" ")}: ${r.stderr.trim().split("\n")[0]}`);
  return r.stdout;
};
const show = (rev, f, cwd = ROOT) => {
  const r = git(["show", `${rev}:${f}`], cwd);
  return r.status === 0 ? r.stdout : null;
};
const sh = (cmd, cwd = ROOT, env = process.env) => spawnSync("bash", ["-c", cmd], { cwd, encoding: "utf8", env, maxBuffer: 1 << 30 });

function khoang(root = ROOT) {
  const p = join(root, "_acceptance", SLUG, "rang", "khoang.txt");
  if (!existsSync(p)) fail("thiếu rang/khoang.txt");
  const kv = Object.fromEntries(readFileSync(p, "utf8").split("\n").filter((l) => /^\w+(\s|$)/.test(l)).map((l) => l.trim().split(/\s+/)));
  if (!kv.goc) fail("rang/khoang.txt không có dòng «goc <sha>»");
  return { goc: gitOut(["rev-parse", kv.goc], root).trim(), dinh: gitOut(["rev-parse", kv.dinh || "HEAD"], root).trim() };
}
const s8 = (x) => x.slice(0, 8);

let red = 0;
const DO = (ca, m) => (console.log(`DO ${ca}: ${m}`), red++);

// ── temp copies ──────────────────────────────────────────────────────────────────
const copies = [];
function banChep(rev = "HEAD", { goiThat = false } = {}) {
  const d = join(mkdtempSync(join(tmpdir(), "kiem-lat2-")), "cay");
  gitOut(["worktree", "add", "-q", "--detach", d, rev]);
  copies.push(d);
  // Tools that need dependencies (make ontology, playwright) find them through a link to this checkout's node_modules.
  // A copy that starts the dev server needs a real folder instead: Turbopack refuses a node_modules link that points
  // outside the copy («Could not find the Next.js package»), so the browser cases get hard links (same volume, ~20 s).
  if (existsSync(join(ROOT, "node_modules"))) {
    const r = goiThat
      ? spawnSync("cp", ["-al", join(ROOT, "node_modules"), join(d, "node_modules")], { encoding: "utf8" })
      : spawnSync("ln", ["-s", join(ROOT, "node_modules"), join(d, "node_modules")], { encoding: "utf8" });
    if (r.status !== 0) fail(`bản chép: node_modules: ${`${r.stderr ?? ""}`.trim()}`);
  }
  return d;
}
process.on("exit", () => copies.forEach((d) => git(["worktree", "remove", "--force", d])));
const commitTam = (d, msg) => {
  gitOut(["add", "-A"], d);
  const r = git(["-c", "core.hooksPath=/dev/null", "-c", "user.name=kiem", "-c", "user.email=kiem@localhost", "commit", "-q", "--no-verify", "--allow-empty", "-m", msg], d);
  if (r.status !== 0) fail(`commit tạm: ${r.stderr.trim()}`);
};
/**
 * A copy cut at the committed tip, carrying this record's own folder as it is at HEAD, committed. The self-tests start
 * here, not at HEAD: once the branch takes main in, HEAD carries main's changes after the tip, and a range read from a
 * copy of HEAD measures them too (round 2 findings on E9 and --pha). After the tip the branch only changes this record's
 * folder, which the measures leave out of their range (E7 skips SLUG), so this copy is the pinned range plus the tools.
 */
function banChepDinh() {
  const { dinh } = khoang();
  const c = banChep(dinh);
  gitOut(["checkout", gitOut(["rev-parse", "HEAD"]).trim(), "--", `_acceptance/${SLUG}`], c);
  commitTam(c, "this record's tools as at HEAD");
  return c;
}
/** Runs this same file in a copy with the given mode; returns {code, out}. */
const chayO = (d, args) => {
  const r = spawnSync("node", [join(d, "_acceptance", SLUG, "rang", "kiem.mjs"), ...args], { cwd: d, encoding: "utf8", maxBuffer: 1 << 30 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};

// ── E1 · AC-1 · the grading rules page ───────────────────────────────────────────
const LUAT = [
  ["L1", "xem-truoc-ghi"],
  ["L2", "chan-vong"],
  ["L3", "quet-ca-lop"],
  ["L4", "thuoc-khong-chep-env"],
];
/** The owner's answer to «luật thứ tư», from the gate1 line of this record's ledger (the latest one not replaced). */
function loiLuatThuTu(root = ROOT) {
  const lines = readFileSync(join(root, "_acceptance", SLUG, "decisions.jsonl"), "utf8").split("\n").filter(Boolean).flatMap((l) => {
    try {
      return [JSON.parse(l)];
    } catch {
      return [];
    }
  });
  const replaced = new Set(lines.map((l) => l.supersedes).filter(Boolean));
  const hit = lines.filter((l) => l.stage === "gate1" && !replaced.has(l.id) && /luật thứ tư/.test(l.decision ?? "")).at(-1);
  const m = hit && /:\s*(dua-vao|khong)\b/.exec(hit.decision);
  if (!m) fail("sổ không có dòng gate1 ghi lời chủ kho ở câu «luật thứ tư»");
  return m[1];
}
function luat(root = ROOT, { make = true } = {}) {
  const pages = gitOut(["ls-files", "wiki/decisions"], root).split("\n").filter((f) => /\/\d+-luat-cham-bai-do\.md$/.test(f));
  if (pages.length !== 1) return DO("luat", `${pages.length} trang luat-cham-bai-do`);
  const page = pages[0];
  const txt = readFileSync(join(root, page), "utf8");
  const loi = loiLuatThuTu(root);
  const can = LUAT.filter(([n]) => n !== "L4" || loi === "dua-vao");
  const sections = new Map();
  for (const m of txt.matchAll(/^### (L\d) (\S+) —[^\n]*\n([\s\S]*?)(?=^### |^## |(?![\s\S]))/gm)) sections.set(m[1], { key: m[2], body: m[3] });
  const before = red;
  for (const [n, key] of LUAT.slice(0, 3)) {
    const sct = sections.get(n);
    if (!sct || sct.key !== key) DO("luat", `thiếu ${n}`);
  }
  if (sections.has("L4") !== (loi === "dua-vao")) DO("luat", "L4 khác lời chủ kho");
  for (const [n] of can) {
    const sct = sections.get(n);
    if (!sct) continue;
    for (const [nhan, ten] of [
      ["Gốc", "gốc"],
      ["Giá", "giá"],
      ["Cách áp", "cách áp"],
    ])
      if (!new RegExp(`^- ${nhan}: \\S`, "m").test(sct.body)) DO("luat", `${n} thiếu ${ten}`);
  }
  if (red > before) return;
  console.log(`luat: ${page} · ${can.length}/${can.length} luật theo câu luat-thu-tu = ${loi} (${can.map(([n, k]) => `${n} ${k}`).join(", ")}) · mỗi luật đủ gốc, giá, cách áp`);
  if (!make) return;
  const r = sh("make -s ontology", root);
  if (r.status === 0) console.log("luat: make ontology xanh");
  else DO("luat", `make ontology đỏ (exit ${r.status}): ${`${r.stdout}${r.stderr}`.trim().split("\n").slice(-2).join(" | ")}`);
}

// ── E2 · AC-2 · the one line in AGENTS.md ────────────────────────────────────────
function agents(root = ROOT) {
  const pages = gitOut(["ls-files", "wiki/decisions"], root).split("\n").filter((f) => /\/\d+-luat-cham-bai-do\.md$/.test(f));
  if (pages.length !== 1) return DO("agents", `${pages.length} trang luat-cham-bai-do`);
  const page = pages[0];
  const tren = readFileSync(join(root, "AGENTS.md"), "utf8").split("\n").filter((l) => l.includes(page));
  const before = red;
  if (tren.length !== 1) DO("agents", `trên cây ${tren.length} dòng trỏ ${page}`);
  const { goc, dinh } = khoang(root);
  const d = gitOut(["diff", "--unified=0", goc, dinh, "--", "AGENTS.md"], root).split("\n");
  const them = d.filter((l) => l.startsWith("+") && !l.startsWith("+++"));
  const bo = d.filter((l) => l.startsWith("-") && !l.startsWith("---"));
  if (them.length !== 1 || !them[0].includes(page)) DO("agents", `${them.length} dòng thêm trong khoảng${them.length === 1 ? " (không trỏ trang)" : ""}`);
  for (const l of bo) DO("agents", `dòng bị đổi hay bỏ: ${l.slice(1, 120)}`);
  if (red === before) console.log(`agents: trên cây 1 dòng trỏ ${page} · trong khoảng ${s8(goc)}..${s8(dinh)} +${them.length} −${bo.length} dòng`);
}

// ── E4 · AC-4 · #135 counts its migration files from the tree ────────────────────
const K135 = "_acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs";
/** Code lines of #135's measure that still write a file count or a break number by hand. */
function soCung(txt) {
  const out = [];
  txt.split("\n").forEach((l, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(l)) return;
    const m = /(?:«|"|`|\s)(\d{1,3}) (?:tệp|migration)\b/.exec(l) || /["'`](0\d\d)_pha\.sql/.exec(l);
    if (m && !/\$\{/.test(l.slice(Math.max(0, m.index - 3), m.index + m[0].length))) out.push({ k: m[1], d: i + 1 });
  });
  return out;
}
function demMigration(root = ROOT) {
  const before = red;
  for (const { k, d } of soCung(readFileSync(join(root, K135), "utf8"))) DO("dem-migration", `còn số viết cứng ${k} ở dòng ${d}`);
  const dem = (d) => {
    const r = spawnSync("node", [join(d, K135), "--dem"], { cwd: d, encoding: "utf8" });
    const m = /^dem: (\d+) tệp · noi-ban-thu (\d+) · du-migration (\d+) · da-ap-tu-truoc (\d+) · ban-pha (\d{3})_pha\.sql$/m.exec(r.stdout);
    if (r.status !== 0 || !m) fail(`${K135} --dem: exit ${r.status} ${r.stdout.trim()}`);
    return m.slice(1).map(Number);
  };
  const files = (d) => readdirSync(join(d, "db", "migrations")).filter((f) => /^\d{3}_.*\.sql$/.test(f));
  const n = files(root).length;
  const [a, noi, du, cu] = dem(root);
  if (a !== n || noi !== n - 1 || du !== n || cu !== n - 2) DO("dem-migration", `số in ra (${a}/${noi}/${du}/${cu}) khác số tệp của cây (${n})`);
  // A copy with one more (fake) migration must print n + 1, without Postgres.
  const c = banChep("HEAD");
  const next = String(Math.max(...files(c).map((f) => Number(f.slice(0, 3)))) + 1).padStart(3, "0");
  writeFileSync(join(c, "db", "migrations", `${next}_gia_kiem_dem.sql`), "-- fake migration of the count measure\n");
  const [a2] = dem(c);
  if (a2 !== n + 1) DO("dem-migration", `bản chép thêm tệp vẫn in ${a2}`);
  // The break: the old count written by hand again must be caught.
  const pha = readFileSync(join(c, K135), "utf8").replace("`đã áp ${DEM.cu} tệp cũ:", "`đã áp 13 tệp cũ:");
  const bat = soCung(pha).length > 0;
  if (!bat) DO("dem-migration", "bản phá viết cứng «13 tệp cũ» không bị bắt");
  if (red === before) console.log(`dem-migration: số tệp lấy từ cây (${n} migration) · bản chép thêm 1 tệp giả → in ${a2} · bản phá viết cứng → đỏ`);
}

// ── E8 · AC-8 · design-assembly-adopt-checks E4 E6 E7 ────────────────────────────
function adoptChecks(root = ROOT) {
  const before = red;
  const evs = Y.parseEvals(readFileSync(join(root, "_acceptance/design-assembly-adopt-checks/evals.yaml"), "utf8"), FIELDS);
  for (const id of ["E4", "E6", "E7"]) {
    const e = evs.find((x) => x.id === id);
    if (!e || !e.cmd) {
      DO("adopt-checks", `${id} không có trong evals.yaml`);
      continue;
    }
    const r = sh(String(e.cmd), root);
    if (r.status !== 0) DO("adopt-checks", `${id} exit ${r.status}`);
  }
  const bang = readFileSync(join(root, "_acceptance", SLUG, "bang-lop.tsv"), "utf8").split("\n");
  for (const id of ["E4", "E6", "E7"]) if (!bang.some((l) => l.startsWith(`AC8\tdesign-assembly-adopt-checks\t${id}\t`) && l.includes("đã sửa ở #136"))) DO("adopt-checks", `bảng lớp thiếu dòng ${id}`);
  if (red === before) console.log(`adopt-checks: E4 E6 E7 xanh trên ${s8(gitOut(["rev-parse", "HEAD"], root))} (chứa main ${s8(khoang(root).goc)}) · bảng lớp ghi «đã sửa ở #136»`);
}

// ── E7 · AC-7 · signed records the slice changed ─────────────────────────────────
const signedAt = (rev, s, root = ROOT) => /^status:\s*(signed-off|machine-cleared)\s*$/m.test(show(rev, `_acceptance/${s}/contract.md`, root) ?? "");
function khongNoi(root = ROOT) {
  const before = red;
  const { goc, dinh } = khoang(root);
  const doi = gitOut(["diff", "--name-only", goc, dinh], root).split("\n").filter(Boolean);
  const hs = [...new Set(doi.filter((f) => f.startsWith("_acceptance/")).map((f) => f.split("/")[1]))].filter((s) => s !== SLUG && signedAt(goc, s, root)).sort();
  let fix = 0;
  for (const s of hs) {
    const ids = (rev) => Y.parseEvals(show(rev, `_acceptance/${s}/evals.yaml`, root) ?? "", FIELDS).map((e) => e.id);
    const a = ids(goc);
    const b = ids(dinh);
    for (const id of a) if (!b.includes(id)) DO("khong-noi", `${s} bỏ phép ${id}`);
    if (a.join() !== b.join() && a.every((id) => b.includes(id))) DO("khong-noi", `${s} đổi danh sách phép`);
    const L0 = (show(goc, `_acceptance/${s}/decisions.jsonl`, root) ?? "").split("\n").filter(Boolean);
    const L1 = (show(dinh, `_acceptance/${s}/decisions.jsonl`, root) ?? "").split("\n").filter(Boolean);
    if (L1.slice(0, L0.length).join("\n") !== L0.join("\n")) DO("khong-noi", `${s} sổ không còn chỉ thêm dòng`);
    const moi = L1.slice(L0.length).flatMap((l) => {
      try {
        return [JSON.parse(l)];
      } catch {
        return [{}];
      }
    });
    const cua = moi.filter((x) => x.type === "fix" && JSON.stringify(x).includes(SLUG));
    if (moi.length === 0 || cua.length === 0) DO("khong-noi", `${s} thiếu dòng sổ`);
    else if (moi.length !== 1) DO("khong-noi", `${s} có ${moi.length} dòng sổ mới`);
    else fix++;
  }
  // The changes a judge reads (E7j): evals.yaml and rang/ of the signed records, and tests/.
  const vung = [...hs.flatMap((s) => [`_acceptance/${s}/evals.yaml`, `_acceptance/${s}/rang`]), "tests"];
  // Written without trailing spaces and with one final newline: the repository's commit hooks would rewrite it otherwise.
  const diff = `${gitOut(["diff", "--no-color", goc, dinh, "--", ...vung], root)
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n*$/, "")}\n`;
  const khoi = (diff.match(/^@@ /gm) || []).length;
  const p = join(root, "_acceptance", SLUG, "khong-noi.diff");
  const cu = existsSync(p) ? readFileSync(p, "utf8") : null;
  // Compared before it is written: a red run leaves the committed file as it is, so the next run is red too. The new
  // diff goes beside the run's other artifacts; --ghi-diff writes it over the committed file on purpose.
  if (cu === null || cu === diff || has("--ghi-diff")) writeFileSync(p, diff);
  else {
    const moi = join(root, ".acceptance-runs", SLUG, "khong-noi.moi.diff");
    mkdirSync(dirname(moi), { recursive: true });
    writeFileSync(moi, diff);
    DO("khong-noi", `khong-noi.diff lệch khoảng commit (bản mới: ${moi})`);
  }
  if (red === before) console.log(`khong-noi: ${hs.length} hồ sơ đã ký bị sửa · 0 phép bỏ · số và thứ tự giữ · ${fix} dòng sổ fix mới · đã ghi khong-noi.diff (${khoi} khối)`);
}

// ── E9 · AC-9 · no live reference in rang/; a commit after the tip changes nothing ─
const SONG = [/origin\/main/, /merge-base/, /@\{u\}/, /\.\.\.?HEAD\b/];
function tuKiemNeo() {
  const before = red;
  const tep = readdirSync(HERE).filter((f) => /\.(mjs|cjs|js|sh|py)$/.test(f));
  let soPhep = 0;
  for (const f of tep) {
    readFileSync(join(HERE, f), "utf8")
      .split("\n")
      .forEach((l, i) => {
        if (/^\s*(\/\/|#|\*|\/\*)/.test(l) || /\/\/ planted$/.test(l)) return;
        const code = l.replace(/\s\/\/\s.*$/, "").replace(/\/(?:[^/\n\\]|\\.)+\/[gimsuy]*/g, "");
        // Only a line that runs git or a process can read a live reference; a message that names one does not.
        if (/\bgit(Out)?\(|["']git["']|execFileSync|spawnSync|\bsh\(/.test(code))
          for (const re of SONG) if (re.test(code)) DO("tu-kiem-neo", `${f}:${i + 1} đọc ${re.source.replace(/\\/g, "")}`);
        if (/khoang\(/.test(code) && !/function khoang/.test(code)) soPhep++;
      });
  }
  // The committed khoang.txt must name its tip: an empty «dinh» reads HEAD, a live reference that moves with main once
  // the branch is merged (round 1 finding on E9). The copy below pins its own tip, so it cannot see this; read it here.
  {
    const kv = Object.fromEntries(
      (show("HEAD", `_acceptance/${SLUG}/rang/khoang.txt`) ?? "").split("\n").filter((l) => /^\w+(\s|$)/.test(l)).map((l) => l.trim().split(/\s+/)),
    );
    if (!/^[0-9a-f]{40}$/.test(kv.dinh ?? "")) DO("tu-kiem-neo", `khoang.txt đã commit không ghim đỉnh («dinh ${kv.dinh ?? ""}») — đọc HEAD đang trôi`);
  }
  // A copy whose khoang.txt pins the tip, then one commit after it that touches what E1, E2, E7 read.
  const c = banChepDinh();
  const tip = gitOut(["rev-parse", "HEAD"], c).trim();
  const kp = join(c, "_acceptance", SLUG, "rang", "khoang.txt");
  writeFileSync(kp, readFileSync(kp, "utf8").replace(/^dinh.*$/m, `dinh ${tip}`));
  commitTam(c, "pin the tip");
  // A well-formed decision page after the tip: this record's own page under another number and title.
  const trang = gitOut(["ls-files", "wiki/decisions"], c).split("\n").find((f) => /\/\d+-luat-cham-bai-do\.md$/.test(f));
  const so = basename(trang).slice(0, 4);
  writeFileSync(
    join(c, "wiki", "decisions", "9999-trang-sau-dinh.md"),
    readFileSync(join(c, trang), "utf8").replaceAll(so, "9999").replace(/^title: .*$/m, "title: Trang sau đỉnh").replace(/^# 9999 .*$/m, "# 9999 Trang sau đỉnh"),
  );
  writeFileSync(join(c, "AGENTS.md"), `${readFileSync(join(c, "AGENTS.md"), "utf8")}\n- A line added after the tip.\n`);
  writeFileSync(join(c, "db", "migrations", "999_sau_dinh.sql"), "-- fake migration after the tip\n");
  commitTam(c, "after the tip");
  const ca = [
    ["E1", ["--luat"]],
    ["E2", ["--agents", "--khoang"]],
    ["E7", ["--khong-noi", "--khoang"]],
  ];
  let xanh = 0;
  for (const [id, args] of ca) {
    const r = chayO(c, args);
    if (r.code === 0) xanh++;
    else DO("tu-kiem-neo", `${id} đỏ trên bản chép sau đỉnh: ${r.out.trim().split("\n").find((l) => l.startsWith("DO ")) ?? r.out.trim().split("\n").at(-1)}`);
  }
  if (red === before) console.log(`tu-kiem-neo: ${soPhep} phép so khoảng · 0 phép đọc origin/main hay điểm rẽ · bản chép có commit sau đỉnh chạm vùng → ${xanh}/${ca.length} vẫn xanh`);
}

// ── E3 · AC-3 · the class table against the scan ─────────────────────────────────
const BANG = `_acceptance/${SLUG}/bang-lop.tsv`;
// C5 spots under T3 paths (db/**, tools/** of _acceptance/config.yaml): this T2 slice does not edit them; Gate 2 item.
export const NO_T3 = ["db/scripts/nap-mau-dev.ts:20", "tools/deploy/thu-ban-dung.sh:26", "tools/deploy/thu-ban-dung.sh:27"];
// Commands an anchored eval runs that need a browser, a database or a Postgres container: the re-pin lane of each record
// runs them on main; this measure lists them instead of running a heavy suite (design.md, «Không phép nào … cả bộ»).
const NANG = /playwright|vitest\.db|--pg\s|docker|make (check|e2e|ci-db)|chuan-hoa-he-design\/rang\/chay\.sh E(1|3|4|5|6|7|8|9|12|18|19)\b/;
/** Deferred records: one slug a line in rang/hoan.txt, «#» lines are notes. A missing file means none deferred. */
function docHoan(root = ROOT) {
  const p = join(root, "_acceptance", SLUG, "rang", "hoan.txt");
  if (!existsSync(p)) return [];
  return readFileSync(p, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}
function bangLop(root = ROOT) {
  return readFileSync(join(root, BANG), "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("lop\t"))
    .map((l) => {
      const [lop, ho_so, phep, cho, phan, can_cu] = l.split("\t");
      return { lop, ho_so, phep, cho, phan, can_cu };
    });
}
const keyOf = (r) => (r.lop === "C5" ? `C5 ${r.cho}` : `${r.lop} ${r.ho_so}:${r.phep}`);
/** The scan of a tree, grouped the way the table writes it: C1/C2 one row per (record, eval), C5 one row per spot. */
function quetNhom(d) {
  const r = spawnSync("node", [join(HERE, "quet.mjs"), "--root", d], { cwd: d, encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.status !== 0) fail(`quet.mjs: exit ${r.status} ${r.stdout.trim().split("\n").at(-1)}`);
  const m = new Map();
  for (const h of JSON.parse(r.stdout)) {
    const k = h.lop === "C5" ? `C5 ${h.tep}:${h.dong}` : `${h.lop} ${h.ho_so}:${h.phep}`;
    if (!m.has(k)) m.set(k, new Set());
    if (h.lop !== "C5" && h.tep !== "evals.yaml") m.get(k).add(`${basename(h.tep)}:${h.dong}`);
  }
  return m;
}
const CHUYEN = `_acceptance/${SLUG}/chuyen-hang-moi.tsv`;
const tsvRows = (txt) => txt.split("\n").filter((l) => l && !l.startsWith("#") && !l.startsWith("lop\t"));
/** E3 step 4c. Returns {c1c2, c5, ho} counts of the list for the summary line. */
function chuyenSo(root, goc) {
  const p = join(root, CHUYEN);
  if (!existsSync(p)) {
    DO("lop", `thiếu danh sách chuyển ${CHUYEN}`);
    return null;
  }
  const txt = readFileSync(p, "utf8");
  const ghi = (/gốc ([0-9a-f]{40})\b/.exec(txt) || [])[1];
  if (ghi !== goc) DO("lop", `danh sách chuyển sinh trên gốc ${ghi ? s8(ghi) : "?"}, khoảng commit có gốc ${s8(goc)}`);
  const T = new Set(tsvRows(txt));
  const r = spawnSync("node", [join(HERE, "chuyen.mjs"), "--root", root], { cwd: root, encoding: "utf8", maxBuffer: 1 << 30 });
  if (r.status !== 0) fail(`chuyen.mjs: exit ${r.status} ${`${r.stdout}`.trim().split("\n").at(-1)}`);
  const H = new Set(tsvRows(r.stdout));
  const g = banChep(goc);
  const q = spawnSync("node", [join(HERE, "quet.mjs"), "--root", g], { cwd: g, encoding: "utf8", maxBuffer: 1 << 30 });
  if (q.status !== 0) fail(`quet.mjs trên gốc: exit ${q.status}`);
  // On main at the base the same spot must hold the same line text: a line the PR rewrote in place into another shape, then
  // wrote into the list, is not main's (clean reader, third pass).
  const chuG = (h) => [h.lop, h.ho_so, h.phep, h.tep, h.dong, h.chu].join("\t");
  const G = new Set(JSON.parse(q.stdout).map(chuG));
  const qc = spawnSync("node", [join(HERE, "quet.mjs"), "--root", root], { cwd: root, encoding: "utf8", maxBuffer: 1 << 30 });
  if (qc.status !== 0) fail(`quet.mjs trên cây: exit ${qc.status}`);
  const chuCay = new Map();
  for (const h of JSON.parse(qc.stdout)) chuCay.set([h.lop, h.ho_so, h.phep, h.tep, h.dong].join("\t"), chuG(h));
  const ten = (k) => {
    const [l, s, e, f, d] = k.split("\t");
    return l === "C5" ? `C5 ${f}:${d}` : `${l} ${s}:${e} ${f}:${d}`;
  };
  const ke = (xs) => `${xs.slice(0, 5).map(ten).join(", ")}${xs.length > 5 ? ` (và ${xs.length - 5} chỗ nữa)` : ""}`;
  const thieu = [...H].filter((k) => !T.has(k));
  const thua = [...T].filter((k) => !H.has(k));
  const moi = [...T].filter((k) => !G.has(chuCay.get(k) ?? `${k}\t?`));
  if (thieu.length) DO("lop", `cây có chỗ mà bảng lẫn danh sách chuyển không có: ${ke(thieu)}`);
  if (thua.length) DO("lop", `danh sách chuyển có mà cây không còn: ${ke(thua)}`);
  if (moi.length) DO("lop", `danh sách chuyển có chỗ main ${s8(goc)} không có (PR thêm dáng mới): ${ke(moi)}`);
  const rows = [...T].map((k) => k.split("\t"));
  return {
    c1c2: new Set(rows.filter((x) => x[0] !== "C5").map((x) => `${x[1]}:${x[2]}`)).size,
    ho: new Set(rows.filter((x) => x[0] !== "C5").map((x) => x[1])).size,
    c5: new Set(rows.filter((x) => x[0] === "C5").map((x) => x[3])).size,
  };
}
function lop() {
  const before = red;
  const rows = bangLop();
  const head = readFileSync(join(ROOT, BANG), "utf8");
  const tren = (/trên ([0-9a-f]{8,40})\b/.exec(head) || [])[1];
  if (!tren) fail("bảng không ghi commit mà lệnh quét chạy («trên <sha>»)");
  // 1. table = scan, the scan run again by this file on the commit the table names (the scan finds, it does not read the table).
  const c0 = banChep(tren);
  const scan = quetNhom(c0);
  const quet = rows.filter((r) => ["C1", "C2", "C5"].includes(r.lop) && r.ho_so !== "doi-chieu-G");
  const bk = new Map(quet.map((r) => [keyOf(r), r]));
  if (bk.size !== quet.length) {
    const seen = new Set();
    for (const r of quet) if (seen.has(keyOf(r))) DO("lop", `bảng có hai dòng cho một phép: ${keyOf(r).slice(3)}`);
    else seen.add(keyOf(r));
  }
  for (const [k, cho] of scan) {
    const r = bk.get(k);
    if (!r) DO("lop", `quét thấy mà bảng không có: ${k.slice(3)}`);
    else if (r.lop !== "C5") {
      // The table cuts its «chỗ» column near 120 characters: a cut cell must be the start of the scan's list.
      const full = [...cho].sort().join(",");
      if (full !== r.cho && !(r.cho.length >= 100 && full.startsWith(r.cho))) DO("lop", `bảng ghi chỗ khác lệnh quét: ${k.slice(3)} (${full})`);
    }
  }
  for (const k of bk.keys()) if (!scan.has(k)) DO("lop", `bảng có mà quét không thấy: ${k.slice(3)}`);
  for (const r of quet) if (!["hỏng", "ổn"].includes(r.phan) || !r.can_cu) DO("lop", `${keyOf(r).slice(3)} thiếu phán hay căn cứ`);
  // 2. the table was committed before the slice's first fix (a commit touching anything but this record, wiki/, AGENTS.md).
  const { goc, dinh } = khoang();
  const t0 = gitOut(["log", "--diff-filter=A", "--format=%H", dinh, "--", BANG]).trim().split("\n").at(-1);
  const order = gitOut(["rev-list", "--reverse", `${goc}..${dinh}`]).trim().split("\n").filter(Boolean);
  const sua = order.find((c) => gitOut(["diff-tree", "--no-commit-id", "--name-only", "-r", c]).split("\n").filter(Boolean).some((f) => !f.startsWith(`_acceptance/${SLUG}/`) && !f.startsWith("wiki/") && f !== "AGENTS.md" && !f.startsWith("docs/")));
  if (!t0 || order.indexOf(t0) < 0 || (sua && order.indexOf(t0) >= order.indexOf(sua))) DO("lop", "bảng commit sau sửa đầu tiên");
  // 2b. a scan row (C1, C2, C5) written in or after the first fix says so where it stands: under a comment «# Thêm <ngày>»,
  // or a reason that starts «(phán lại <ngày>». Rows of AC-8 are not scan rows. git blame names the commit of each line.
  let sau = 0;
  if (sua) {
    // The fixed range, not the live head (AC-9). The table was born inside goc..dinh (step 2 above), so a line's commit that
    // is not in that range came after the tip — a record-only commit — and counts as after the first fix too.
    const iSua = order.indexOf(sua);
    const sauSua = (c) => !order.includes(c) || order.indexOf(c) >= iSua;
    const ai = [];
    for (const l of gitOut(["blame", "--line-porcelain", "HEAD", "--", BANG]).split("\n")) {
      const m = /^([0-9a-f]{40}) \d+ (\d+)/.exec(l);
      if (m) ai[Number(m[2])] = m[1];
    }
    let chu = "";
    readFileSync(join(ROOT, BANG), "utf8")
      .split("\n")
      .forEach((l, i) => {
        if (l.startsWith("#")) return void (chu = l);
        const c = l.split("\t");
        // A comment speaks for the run of later rows right under it: a row written before the fix ends the run.
        if (!["C1", "C2", "C5"].includes(c[0]) || !sauSua(ai[i + 1])) return void (chu = "");
        sau++;
        if (!/^# Thêm \d{1,2}\/\d{1,2}\b/.test(chu) && !/^\(phán lại \d{1,2}\/\d{1,2}\b/.test(c[5] || "")) DO("lop", `dòng ${i + 1} của bảng viết từ commit sửa đầu trở đi mà không nói ra: ${c.slice(0, 4).join(" ")}`);
      });
  }
  // 3. the floor (supervisor, 28/11): C1 records «hỏng» ≥ 12, C2 records ≥ 4, unless a doi-chieu-G line says why.
  const ho = (l) => new Set(quet.filter((r) => r.lop === l && r.phan === "hỏng").map((r) => r.ho_so)).size;
  for (const [l, san] of [
    ["C1", 12],
    ["C2", 4],
  ])
    if (ho(l) < san && !rows.some((r) => r.lop === l && r.ho_so === "doi-chieu-G" && r.can_cu)) DO("lop", `${l} dưới sàn (${ho(l)} < ${san}) không có dòng đối chiếu`);
  // 4. planted shapes on a copy: every shape of quet.mjs — each live-ruler variant (C1), each live-tree read (C2), each lane
  // default (C5: ??, ||, :- in a script, ?= in a make file). A shape quet.mjs adds without a plant here leaves it unmeasured.
  const c1 = banChep("HEAD");
  const P = "_acceptance/zz-cay-lop";
  mkdirSync(join(c1, P, "rang"), { recursive: true });
  writeFileSync(join(c1, P, "contract.md"), "---\nslug: zz-cay-lop\nstatus: signed-off\n---\n");
  const cay = {
    "merge-base … HEAD": 'execFileSync("git", ["merge-base", "x", "HEAD"]);', // planted
    "origin/main...HEAD": 'execFileSync("git", ["diff", "origin/main...HEAD"]);', // planted
    "--base origin/main": 'execFileSync("bash", ["gate.sh", "--base", "origin/main"]);', // planted
    "@{u}": 'execFileSync("git", ["rev-parse", "@{u}"]);', // planted
    "<sha>..HEAD": 'execFileSync("git", ["diff", "9e34103c..HEAD"]);', // planted
    "git ls-files": 'if (execFileSync("git", ["ls-files"]).split("\\n").length !== 41) process.exit(1);',
    "git ls-files (lệnh shell)": 'execSync("git ls-files | wc -l");', // planted
    "readdirSync(_acceptance)": 'readdirSync(join(ROOT, "_acceptance"));', // planted
  };
  const ids = Object.keys(cay).map((_, i) => `E${i + 1}`);
  Object.values(cay).forEach((code, i) => writeFileSync(join(c1, P, "rang", `c${i + 1}.mjs`), `${code}\n`));
  // One more check whose only shape is in its command (quet.mjs reads evals.yaml cmd with SONG_CMD): no rang/ file at all.
  const idCmd = `E${ids.length + 1}`;
  writeFileSync(
    join(c1, P, "evals.yaml"),
    `schema_version: 1\nevals:\n${ids.map((id, i) => `  - id: ${id}\n    criterion: AC-1\n    executor: script\n    cmd: node ${P}/rang/c${i + 1}.mjs\n    expected: exit 0\n`).join("")}  - id: ${idCmd}\n    criterion: AC-1\n    executor: script\n    cmd: bash gate.sh --base origin/main\n    expected: exit 0\n`,
  );
  writeFileSync(join(c1, "tests", "zz-cay-lop.ts"), 'export const lane = process.env["DB_LANE"] ?? "zz";\nexport const port = process.env["DB_PORT"] || "5599";\n');
  writeFileSync(join(c1, "tests", "zz-cay-lop.sh"), 'LANE="${DB_LANE:-zz}"\n');
  writeFileSync(join(c1, "mk", "zz-cay-lop.mk"), "DB_PORT ?= 5599\n");
  commitTam(c1, "planted shapes");
  const s1 = quetNhom(c1);
  const thay = [
    ...Object.keys(cay).map((dang, i) => [dang, `${i < 5 ? "C1" : "C2"} zz-cay-lop:${ids[i]}`]),
    ['?? "<dãy>"', "C5 tests/zz-cay-lop.ts:1"],
    ['|| "<cổng>"', "C5 tests/zz-cay-lop.ts:2"],
    ["${DB_LANE:-<dãy>}", "C5 tests/zz-cay-lop.sh:1"],
    ["DB_PORT ?= <cổng>", "C5 mk/zz-cay-lop.mk:1"],
    ["--base origin/main trong lệnh của phép", `C1 zz-cay-lop:${idCmd}`],
  ];
  let duoc = 0;
  for (const [dang, k] of thay) if (s1.has(k)) duoc++;
  else DO("lop", `phép cấy ${dang} không được thấy`);
  // 4b. deferred records (owner, option 1, 2026-12-09): each name in rang/hoan.txt has rows in the table, and the PR
  // changes none of its files in the pinned range — a deferred record is left exactly as main has it, never half-anchored.
  const hoan = docHoan();
  for (const s of hoan) {
    if (!quet.some((r) => r.ho_so === s)) DO("lop", `hồ sơ hoãn không có trong bảng: ${s}`);
    const doi = gitOut(["diff", "--name-only", goc, dinh, "--", `_acceptance/${s}`]).split("\n").filter(Boolean);
    if (doi.length) DO("lop", `hồ sơ hoãn mà PR vẫn đổi: ${s} (${doi.join(" ")})`);
  }
  // 4c. the tree as it is now (round 3, option 1): every spot the scan finds on this tree is in the table or in the
  // transfer list, the list is what rang/chuyen.mjs makes of this tree (no more, no less), and every line of the list is
  // also on main at the range's base — a spot the PR itself adds is red, whichever of the two files it is missing from.
  const chuyen = chuyenSo(ROOT, goc);
  if (red > before) return;
  // 5. every «hỏng» outside the deferred records is anchored: a fixed range file in its record, or the scan of this tree
  // no longer finds it.
  const now = quetNhom(ROOT);
  const hongTat = quet.filter((r) => r.phan === "hỏng");
  const hoanRows = hongTat.filter((r) => r.lop !== "C5" && hoan.includes(r.ho_so));
  const hong = hongTat.filter((r) => !hoanRows.includes(r));
  const no = [];
  // A C5 spot is gone when its line text (at the table's commit) is no longer a code line of its file — a spot that only
  // moved down its file is still there, and a T3 spot that moved stays in the T3 debt.
  const chuBang = c5ChuDong(ROOT, SLUG);
  const conTren = (r) => {
    const [f, chu] = chuBang.get(r.cho).split("\t");
    return existsSync(join(ROOT, f)) && readFileSync(join(ROOT, f), "utf8").split("\n").some((l) => chu && chuDong(l) === chu);
  };
  for (const r of hong) {
    const neo = r.lop === "C5" ? !conTren(r) : existsSync(join(ROOT, "_acceptance", r.ho_so, "rang", "khoang.txt")) || !now.has(keyOf(r));
    if (neo) continue;
    if (r.lop === "C5" && NO_T3.includes(r.cho)) no.push(r.cho);
    else DO("lop", `${keyOf(r).slice(3)} hỏng chưa neo`);
  }
  // 6. … and still green on this tree: each anchored eval's command once (same command once), heavy ones left to the re-pin.
  const cmds = new Map();
  for (const r of hong.filter((x) => x.lop !== "C5")) {
    const e = Y.parseEvals(readFileSync(join(ROOT, "_acceptance", r.ho_so, "evals.yaml"), "utf8"), FIELDS).find((x) => x.id === r.phep);
    if (e && e.cmd) cmds.set(String(e.cmd), `${r.ho_so}:${r.phep}`);
  }
  let xanh = 0;
  const nang = [];
  // --chua-chay-lai (while building only, not an eval): stop before running the anchored evals.
  for (const [cmd, ten] of has("--chua-chay-lai") ? [] : cmds) {
    if (NANG.test(cmd)) {
      nang.push(ten);
      continue;
    }
    const r = sh(cmd);
    if (r.status === 0) xanh++;
    else DO("lop", `${ten} đã neo mà đỏ trên cây (exit ${r.status})`);
  }
  if (red > before) return;
  const dem = (l) => {
    const q = quet.filter((r) => r.lop === l);
    const h = q.filter((r) => r.phan === "hỏng");
    const t3 = h.filter((r) => no.includes(r.cho)).length;
    const ho = h.filter((r) => hoanRows.includes(r)).length;
    return `${q.length} ${l === "C5" ? "chỗ" : `phép ở ${new Set(q.map((r) => r.ho_so)).size} hồ sơ`} (${h.length - t3 - ho} hỏng đã neo${ho ? ` · ${ho} hỏng hoãn` : ""}${t3 ? ` · ${t3} nợ vùng T3` : ""} · ${q.filter((r) => r.phan === "ổn").length} ổn)`;
  };
  console.log(`lop: C1 ${dem("C1")} · C2 ${dem("C2")} · C5 ${dem("C5")} · bảng = lệnh quét · bảng commit trước sửa (${sau} dòng viết sau nói ra tại chỗ) · sàn đạt · ${duoc}/${thay.length} phép cấy được thấy · ${xanh} phép đã neo xanh trên cây`);
  console.log(`lop: ${nang.length} phép nặng (trình duyệt, CSDL) để làn ghim chạy lại: ${nang.join(" ")}`);
  if (no.length) console.log(`lop: nợ vùng T3, lát T2 không sửa (mục Cổng Bằng chứng): ${no.join(" ")}`);
  if (hoan.length) console.log(`lop: ${hoanRows.length} phép hỏng hoãn ở ${hoan.length} hồ sơ, tệp y như main (rang/hoan.txt, hàng quet-lai-lop-bai-do-tren-main): ${hoan.join(" ")}`);
  console.log(`lop: cây = bảng + danh sách chuyển (${chuyen.c5} tệp C5, ${chuyen.c1c2} phép C1/C2 ở ${chuyen.ho} hồ sơ) · mọi dòng danh sách có trên main ${s8(goc)} · hàng quet-lai-lop-bai-do-tren-main nhận`);
}

// ── E5 · AC-5 · the five C4 spots, each with a real red run ─────────────────────
// Each spot runs its own test once: one spec file at one size, or the record's own self-test. Never a whole suite.
function c4() {
  const before = red;
  const ra = (r) => `${r.stdout ?? ""}${r.stderr ?? ""}`;
  const dong = (out) => out.trim().split("\n").filter(Boolean).at(-1) ?? "";
  // The browser cases run in their own copy of HEAD: a gate round runs make check and the build in this checkout at the
  // same time, and a file they write made the dev server reload under the cases of round 1 («Execution context was
  // destroyed», «region not hydrated»). Same specs, same size, same code; only the folder the dev server watches differs.
  let cay;
  const pw = (spec, g) => sh(`npx playwright test ${spec} -g ${JSON.stringify(g)} --project=1440 --reporter=list`, (cay ??= banChep("HEAD", { goiThat: true })));
  let dat = 0;
  // (i) #135: a database stopped half way → the isolation case refuses it (its self-test, a Postgres container).
  {
    const r = sh("node _acceptance/migration-vai-chu-khong-sieu-cap/rang/kiem.mjs --pg 17 --tu-kiem");
    const o = ra(r);
    if (/^ok pha-cach-ly-dich-nang-cap-do — cơ sở chưa nâng cấp đủ/m.test(o) && r.status === 0) dat++;
    else if (/^DO pha-cach-ly-dich-nang-cap-do/m.test(o)) DO("c4", `(i) cach-ly-dich không đỏ trên bản phá: ${dong(o.split("\n").filter((l) => l.includes("pha-cach-ly-dich")).join("\n"))}`);
    else DO("c4", `(i) cach-ly-dich đỏ vì lý do khác: ${dong(o)}`);
  }
  // (ii) VP11: the count is written before the run (32), not worked out from the list it counts. Green: 32 of 32 and the
  // group's own red cases pass. Red, on the copy: the list loses one history cell, as a careless edit would, and the
  // case must stop on «measured 30 of 32 cells» — the branch round 3 found could never run.
  {
    const SPEC = "tests/e2e/chuan-hoa-mau.spec.ts";
    const r = pw(SPEC, "AC-2 · ");
    const o = ra(r);
    const m = /AC-2 colour comparisons made: (\d+) of (\d+)/.exec(o);
    if (!(r.status === 0 && m && m[1] === "32" && m[2] === "32")) DO("c4", `(ii) lượt xanh không in 32 of 32: ${m ? `${m[1]} of ${m[2]}` : dong(o)}`);
    else {
      const p = join(cay, SPEC);
      const goc = readFileSync(p, "utf8");
      const phaTxt = goc.replace(/\n {2}\["1202", "Incomplete"\],\n\];/, "\n];");
      if (phaTxt === goc) DO("c4", "(ii) bản phá không bớt được ô lịch sử 1202 (spec đã đổi?)");
      else {
        writeFileSync(p, phaTxt);
        const rd = pw(SPEC, "AC-2 · .*grid, phone card");
        writeFileSync(p, goc);
        const od = ra(rd);
        if (rd.status !== 0 && /measured 30 of 32 cells/.test(od)) {
          dat++;
          console.log(`c4: (ii) so màu 32 of 32 ghi sẵn · bản phá bớt một ô → «measured 30 of 32 cells»`);
        } else if (rd.status === 0) DO("c4", "(ii) bớt một ô mà bài vẫn xanh");
        else DO("c4", `(ii) đỏ vì lý do khác: ${dong(od)}`);
      }
    }
  }
  // (iii) VP11: a real padlock drawn again on the page, read by the page reader → the check goes red (the test asserts it).
  {
    const r = pw("tests/e2e/chuan-hoa-mau.spec.ts", "AC-3 · the check fails");
    if (r.status === 0) dat++;
    else DO("c4", `(iii) ca ổ khoá không đỏ trên bản phá: ${dong(ra(r))}`);
  }
  // (iv) VP11 E8: saving a value the editor does not understand → «an unread value was saved».
  {
    const r = pw("tests/e2e/chuan-hoa-sua-o.spec.ts", "AC-7 · .*does not understand");
    if (r.status === 0) dat++;
    else DO("c4", `(iv) E8 không đỏ trên bản phá: ${dong(ra(r))}`);
  }
  // (v) #134: the break writes the run's environment through the real line, under a fake environment. A sentinel set in
  // the real environment must reach no file, and the repository's tracked files must not change (hash before and after).
  {
    const sentinel = `kiem-that-${process.pid}-${Date.now()}`;
    const bam = () => createHash("sha256").update(gitOut(["diff", "--binary", "HEAD"])).update(gitOut(["ls-files", "-s"])).digest("hex");
    const truoc = bam();
    const runs = join(ROOT, ".acceptance-runs", "dat-khoa-cau-hoi-hien");
    const da = new Set(existsSync(runs) ? readdirSync(runs) : []);
    const r = sh("node _acceptance/dat-khoa-cau-hoi-hien/rang/kiem.mjs --tu-kiem", ROOT, { ...process.env, KIEM_THAT_C4: sentinel });
    const o = ra(r);
    const moi = (existsSync(runs) ? readdirSync(runs) : []).filter((d) => !da.has(d));
    const lo = moi.flatMap((d) => sh(`grep -rl ${JSON.stringify(sentinel)} ${JSON.stringify(join(runs, d))} || true`).stdout.split("\n").filter(Boolean));
    if (r.status === 0 && /^ok pha-plan-mang-env — đỏ đúng/m.test(o) && !lo.length && bam() === truoc) dat++;
    else if (lo.length) DO("c4", `(v) môi trường thật ra đĩa: ${lo.join(" ")}`);
    else if (bam() !== truoc) DO("c4", "(v) tệp của kho bị chạm");
    else DO("c4", `(v) ca phá của #134 đỏ vì lý do khác: ${dong(o)}`);
  }
  if (red === before) console.log(`c4: ${dat}/5 chỗ có lượt đỏ thật`);
}

// ── --pha · the red direction of E1, E2, E3 (deferred records), E6, E7, E8 on copies ─────────────────────────
// Each break is applied to a fresh copy of HEAD and committed there, and khoang.txt pinned to it; the mode
// must exit 1 with its pinned message. E3, E4, E9 carry their own breaks (planted shapes, hard-coded count, after-tip).
function pha() {
  const trang = (c) => gitOut(["ls-files", "wiki/decisions"], c).split("\n").find((f) => /\/\d+-luat-cham-bai-do\.md$/.test(f));
  const sua = (c, f, fn) => writeFileSync(join(c, f), fn(readFileSync(join(c, f), "utf8")));
  const boMuc = (t, n) => t.replace(new RegExp(`^### ${n} [\\s\\S]*?(?=^### |^## )`, "m"), "");
  const { goc } = khoang();
  const kyRoi = gitOut(["diff", "--name-only", goc, khoang().dinh]).split("\n").filter((f) => /^_acceptance\/[^/]+\/evals\.yaml$/.test(f) && !f.includes(SLUG))[0];
  const ca = [
    ["luat-bo-L3", ["--luat", "--khong-make"], "DO luat: thiếu L3", (c) => sua(c, trang(c), (t) => boMuc(t, "L3"))],
    ["luat-L2-thieu-gia", ["--luat", "--khong-make"], "DO luat: L2 thiếu giá", (c) => sua(c, trang(c), (t) => t.replace(/(### L2[\s\S]*?)^- Giá:[^\n]*\n/m, "$1"))],
    ["luat-L4-vang", ["--luat", "--khong-make"], "DO luat: L4 khác lời chủ kho", (c) => sua(c, trang(c), (t) => boMuc(t, "L4"))],
    ["luat-hai-trang", ["--luat", "--khong-make"], "DO luat: 2 trang luat-cham-bai-do", (c) => writeFileSync(join(c, "wiki/decisions/9998-luat-cham-bai-do.md"), readFileSync(join(c, trang(c)), "utf8"))],
    ["agents-hai-dong", ["--agents", "--khoang"], "DO agents: trên cây 2 dòng trỏ", (c) => sua(c, "AGENTS.md", (t) => `${t}\n- again: \`${trang(c)}\`.\n`)],
    ["agents-doi-dong", ["--agents", "--khoang"], "DO agents: dòng bị đổi hay bỏ", (c) => sua(c, "AGENTS.md", (t) => t.replace("- Never commit secrets.", "- Never commit secret values."))],
    ["khong-noi-bo-phep", ["--khong-noi", "--khoang"], " bỏ phép ", (c) => sua(c, kyRoi, (t) => t.replace(/\n {2}- id: \S+\n[\s\S]*?(?=\n {2}- id: |\s*$)/, ""))],
    ["khong-noi-hai-dong", ["--khong-noi", "--khoang"], "có 2 dòng sổ mới", (c) => sua(c, kyRoi.replace("evals.yaml", "decisions.jsonl"), (t) => `${t}{"id":"d-pha","type":"fix","decision":"${SLUG} pha"}\n`)],
    ["lane-mac-dinh-n", ["--lane-helpers"], "DO lane-helpers: tests/db-helpers-lane.test.ts exit 1", (c) => sua(c, "tests/db/helpers.ts", (t) => t.replace('DB_LANE: laneVar("DB_LANE")', 'DB_LANE: process.env["DB_LANE"] ?? "n"'))],
    ["lane-bai-db-mac-dinh", ["--lane-helpers"], "DO lane-helpers: tests/db-helpers-lane.test.ts exit 1", (c) => sua(c, "tests/db/migrate-so-thieu.db.test.ts", (t) => t.replace('const LANE = laneVar("DB_LANE");', 'const LANE = process.env["DB_LANE"] ?? "c";'))],
    ["adopt-thieu-dong", ["--adopt-checks"], "DO adopt-checks: bảng lớp thiếu dòng E6", (c) => sua(c, BANG, (t) => t.replace(/^AC8\tdesign-assembly-adopt-checks\tE6\t[^\n]*\n/m, ""))],
    // Round 1 findings: an empty «dinh» reads HEAD; a red E7 must stay red on the next run, not heal by writing first.
    ["khoang-dinh-trong", ["--tu-kiem-neo"], "khoang.txt đã commit không ghim đỉnh", (c) => sua(c, `_acceptance/${SLUG}/rang/khoang.txt`, (t) => t.replace(/^dinh.*$/m, "dinh"))],
    ["khong-noi-lech-hai-lan", ["--khong-noi", "--khoang"], "DO khong-noi: khong-noi.diff lệch khoảng commit", (c) => sua(c, `_acceptance/${SLUG}/khong-noi.diff`, (t) => `${t}+ a line the range does not have\n`), 2],
    // Option 1 (2026-12-09): a deferred record the PR still changes is red, not counted as deferred.
    ["hoan-con-doi", ["--lop", "--chua-chay-lai"], "DO lop: hồ sơ hoãn mà PR vẫn đổi", (c) => sua(c, `_acceptance/${docHoan(c)[0]}/decisions.jsonl`, (t) => `${t}{"id":"d-pha","type":"fix","decision":"${SLUG} pha"}\n`)],
    // Round 3, option 1: a shape the table and the transfer list do not have — a new test with a lane default, the shape
    // of the incident — is red; writing it into the transfer list does not hide it, because main at the base lacks it.
    ["lop-dang-moi", ["--lop", "--chua-chay-lai"], "DO lop: cây có chỗ mà bảng lẫn danh sách chuyển không có: C5 tests/zz-dang-moi.ts:1", (c) => writeFileSync(join(c, "tests", "zz-dang-moi.ts"), 'export const lane = process.env["DB_LANE"] ?? "zz";\n')],
    ["lop-chuyen-giau", ["--lop", "--chua-chay-lai"], "DO lop: danh sách chuyển có chỗ main", (c) => {
      writeFileSync(join(c, "tests", "zz-dang-moi.ts"), 'export const lane = process.env["DB_LANE"] ?? "zz";\n');
      sua(c, CHUYEN, (t) => `${t}C5\t\t\ttests/zz-dang-moi.ts\t1\n`);
    }],
    // Clean reader before round 4: a new spot in a file the table already has was hidden when C5 was subtracted by whole
    // file. Now by file and line text, counted: even a second copy of a line the table has is a new spot.
    ["lop-dang-moi-tep-bang", ["--lop", "--chua-chay-lai"], "DO lop: cây có chỗ mà bảng lẫn danh sách chuyển không có: C5 db/scripts/ci-db.sh:", (c) =>
      sua(c, "db/scripts/ci-db.sh", (t) => `${t}export DB_PORT="\${DB_PORT:-5432}"\n`)],
    // Clean reader, second pass: a new live ruler inside a check the table already has (C1, a signed record's rang/ file)
    // was hidden when C1 and C2 were subtracted by record and check. Now by file and line text too.
    ["lop-dang-moi-phep-bang", ["--lop", "--chua-chay-lai"], "DO lop: cây có chỗ mà bảng lẫn danh sách chuyển không có: C1 nang-kit-3-1-1:", (c) =>
      sua(c, "_acceptance/nang-kit-3-1-1/rang/kit.mjs", (t) => `${t}export const zz = (root) => git(root, "merge-base", "HEAD", "origin/main");\n`)],
    // Clean reader, third pass: a listed spot rewritten in place into another shape, the list left as it was, is red —
    // main at the base has that place, not that line.
    ["lop-viet-de", ["--lop", "--chua-chay-lai"], "DO lop: danh sách chuyển có chỗ main", (c) => {
      const [, , , tep, dong] = readFileSync(join(c, CHUYEN), "utf8").split("\n").find((l) => l.startsWith("C5\t")).split("\t");
      sua(c, tep, (t) => t.split("\n").map((l, i) => (i === Number(dong) - 1 ? 'const zz = process.env["DB_LANE"] || "zz";' : l)).join("\n"));
    }],
    // A row of the table re-written after the first fix, without «# Thêm» above it or «(phán lại» in its reason, is red.
    ["lop-bang-sua-im", ["--lop", "--chua-chay-lai"], "của bảng viết từ commit sửa đầu trở đi mà không nói ra", (c) =>
      sua(c, BANG, (t) => t.replace("\thỏng\tthiếu biến thì", "\thỏng\t(sửa im) thiếu biến thì"))],
  ];
  let dung = 0;
  // Positive control on the same footing as the breaks: an unbroken copy, its tip pinned the same way, must be green on
  // the modes the breaks turn red — a break that matches its message on a copy already red proves nothing.
  {
    const c = banChepDinh();
    const kp = join(c, "_acceptance", SLUG, "rang", "khoang.txt");
    writeFileSync(kp, readFileSync(kp, "utf8").replace(/^dinh.*$/m, `dinh ${gitOut(["rev-parse", "HEAD"], c).trim()}`));
    commitTam(c, "pin the unbroken copy");
    for (const args of [["--khong-noi", "--khoang"], ["--agents", "--khoang"], ["--luat", "--khong-make"], ["--lop", "--chua-chay-lai"]]) {
      const r = chayO(c, args);
      if (r.code !== 0) DO("pha", `đối chứng chưa phá ${args[0]} không xanh (exit ${r.code}: ${r.out.trim().split("\n").at(-1)})`);
    }
  }
  for (const [ten, args, ghim, phaFn, lan = 1] of ca) {
    const c = banChepDinh();
    phaFn(c);
    commitTam(c, `break ${ten}`);
    // The break is the last change of the copy's PR: khoang.txt names it as the tip, as the real range names the branch
    // head (a fixed «dinh» would leave the break outside the range). The case that breaks khoang.txt itself keeps its own.
    if (ten !== "khoang-dinh-trong") {
      const kp = join(c, "_acceptance", SLUG, "rang", "khoang.txt");
      writeFileSync(kp, readFileSync(kp, "utf8").replace(/^dinh.*$/m, `dinh ${gitOut(["rev-parse", "HEAD"], c).trim()}`));
      commitTam(c, `pin the break ${ten}`);
    }
    // A case run twice must be red both times: the second run sees whatever the first one wrote.
    let r;
    for (let i = 0; i < lan; i++) r = chayO(c, args);
    if (r.code === 1 && r.out.includes(ghim)) {
      dung++;
      console.log(`ok ${ten} — ${r.out.split("\n").find((l) => l.includes(ghim))}`);
    } else DO("pha", `${ten} không đỏ «${ghim}» (exit ${r.code}: ${r.out.trim().split("\n").at(-1)})`);
  }
  console.log(`pha: ${dung}/${ca.length} bản phá đỏ đúng thông điệp ghim`);
}

// ── E6 · AC-6 · the lane test of the database helpers, one file ──────────────────
// The command E6 had before, run through this file so the evidence names a script (verifier rule of the gate's hook).
function laneHelpers() {
  const r = spawnSync("npx", ["vitest", "run", "tests/db-helpers-lane.test.ts", "--coverage.enabled=false", "--reporter=verbose"], {
    cwd: ROOT,
    stdio: "inherit",
  });
  if (r.error) fail(`vitest: ${r.error.message}`);
  if (r.status !== 0) DO("lane-helpers", `tests/db-helpers-lane.test.ts exit ${r.status}`);
  else console.log("lane-helpers: tests/db-helpers-lane.test.ts exit 0");
}

// ── dispatch ─────────────────────────────────────────────────────────────────────
const modes = {
  "--luat": () => luat(ROOT, { make: !has("--khong-make") }),
  "--agents": () => agents(),
  "--dem-migration": () => demMigration(),
  "--khong-noi": () => khongNoi(),
  "--adopt-checks": () => adoptChecks(),
  "--tu-kiem-neo": () => tuKiemNeo(),
  "--lop": () => lop(),
  "--c4": () => c4(),
  "--pha": () => pha(),
  "--lane-helpers": () => laneHelpers(),
};
const chon = Object.keys(modes).filter(has);
if (chon.length !== 1) fail(`chọn đúng một chế độ: ${Object.keys(modes).join(" ")}`);
if (["--agents", "--khong-noi"].includes(chon[0]) && !has("--khoang")) fail(`${chon[0]} cần --khoang`);
modes[chon[0]]();
process.exitCode = red ? 1 : 0;

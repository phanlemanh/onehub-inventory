#!/usr/bin/env node
// Measures of row NT-F (nap-tep-khai-niem-moi). One subcommand per eval of evals.yaml; each prints one line and exits
// 0 (green) or 1 (red, with a pinned message). Every element comes from ma-tran.mjs. The repository root is derived
// from this file's place (rang/ → ../../..) unless --root names another, which is how hai-chieu measures a copy.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import * as M from "./ma-tran.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const rootAt = argv.indexOf("--root");
const ROOT = rootAt >= 0 ? resolve(argv[rootAt + 1]) : resolve(HERE, "../../..");
const CMD = argv.find((a, i) => !a.startsWith("--") && argv[i - 1] !== "--root");

const LOAD =
  "import json,sys;from pathlib import Path;sys.path.insert(0,sys.argv[2]+'/tools');" +
  "from repo_ontology import load_yaml_file;print(json.dumps(load_yaml_file(Path(sys.argv[1]))))";

function yaml(rel, root = ROOT) {
  return JSON.parse(execFileSync("python3", ["-c", LOAD, join(root, rel), root], { encoding: "utf8" }));
}
function git(args, root = ROOT) {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8" });
}
function base(root = ROOT) {
  return (process.env.NT_F_BASE || git(["merge-base", "HEAD", "origin/main"], root)).trim();
}
const entity = (name) => yaml(`ontology/entities/${name}.yaml`);
const labels = () => yaml("ontology/labels.yaml").concepts;

/** Glossary rows by code: `| `Code` | definition | not to be confused with | display |`. */
function glossary() {
  const text = readFileSync(join(ROOT, "ontology/glossary.md"), "utf8");
  const rows = new Map();
  for (const m of text.matchAll(/^\| `(\w+)` *\|(.*)\|$/gm)) rows.set(m[1], m[2]);
  return rows;
}
const sameSet = (a = [], b = []) => a.length === b.length && b.every((v) => a.includes(v));

/** Prints the pinned messages and sets exit 1, or prints the green line. Never exits, so cleanup still runs. */
function done(errors, line) {
  if (errors.length) {
    for (const e of errors) console.log(e);
    process.exitCode = 1;
    return;
  }
  console.log(line);
}

function on1() {
  const errors = [];
  const g = glossary();
  const l = labels();
  for (const code of M.ON1.glossary) if (!g.has(code)) errors.push(`thiếu glossary: ${code}`);
  for (const [code, word] of Object.entries(M.ON1.glossaryMentions))
    if (!(g.get(code) ?? "").includes(word)) errors.push(`thiếu glossary: ${code} chưa nói ${word}`);
  for (const code of M.ON1.labels) {
    if (!l[code]) errors.push(`thiếu nhãn: ${code}`);
    else if (l[code].own !== true) errors.push(`không own: ${code}`);
  }
  const ent = existsSync(join(ROOT, `ontology/entities/${M.ON1.entity}.yaml`)) ? entity(M.ON1.entity) : null;
  if (!ent) errors.push(`thiếu thực thể: ${M.ON1.entity}`);
  else if (ent.properties?.companyId?.required !== true) errors.push(`${M.ON1.entity}.companyId không bắt buộc`);
  const c = M.ON1.contexts;
  const def = g.get(c.term) ?? "";
  for (const s of c.scopes) if (g.has(c.term) && !def.includes(s)) errors.push(`thiếu tầm áp: ${c.term} chưa nói ${s}`);
  if (entity(c.entity).properties?.[c.property]) errors.push(`${c.entity}.${c.property} không có cột: để NT-D thêm cùng cột`);
  const lp = entity("Listing").properties ?? {};
  const ok = M.NGUON_LISTING.filter((p) => sameSet(lp[p]?.values, M.GIA_TRI_NGUON));
  for (const p of M.NGUON_LISTING) if (!ok.includes(p)) errors.push(`thiếu Supplemented: Listing.${p}`);
  done(
    errors,
    `on1: 3/3 khái niệm của lần nhập có ở glossary và nhãn, đều own: true; ${M.ON1.entity} là thực thể, companyId bắt buộc; ` +
      `ImportContext nói ba tầm áp, ImportRun chưa có contexts (NT-D thêm cùng cột); ` +
      `Supplemented có trong ${ok.length}/${M.NGUON_LISTING.length} thuộc tính nguồn của Listing`,
  );
}

function on2() {
  const errors = [];
  const g = glossary();
  const l = labels();
  for (const c of M.ON2) {
    if (!g.has(c.code)) errors.push(`thiếu glossary: ${c.code}`);
    const lab = l[c.code];
    if (!lab) errors.push(`thiếu nhãn: ${c.code}`);
    else if (c.reso ? lab.reso !== c.reso : lab.own !== true) errors.push(`reso sai: nhãn ${c.code}`);
  }
  let props = 0;
  for (const [ent, list] of Object.entries(M.THUOC_TINH)) {
    const p = entity(ent).properties ?? {};
    for (const t of list) {
      const spec = p[t.name];
      if (!spec) errors.push(`thiếu thuộc tính: ${ent}.${t.name}`);
      else {
        props += 1;
        if ((spec.reso ?? null) !== (t.reso ?? null)) errors.push(`reso sai: ${ent}.${t.name}`);
        if (spec.required) errors.push(`bắt buộc: ${ent}.${t.name}`);
        if (t.values && !sameSet(spec.values, M.TAP_GIA_TRI[t.values])) errors.push(`tập giá trị sai: ${ent}.${t.name}`);
      }
    }
  }
  const lp = entity("Listing").properties ?? {};
  for (const s of M.NGUON_MOI) if (!lp[s]) errors.push(`thiếu thuộc tính: Listing.${s}`);
  for (const [code, [concept, value]] of Object.entries(M.NHAN_GIA_TRI))
    if (!l[code] || l[code].kind !== "value") errors.push(`thiếu nhãn: ${concept}.${value}`);
  const rule = (entity(M.LUAT_GHEP.entity).rules ?? []).find((r) => r.id === M.LUAT_GHEP.id);
  if (!rule) errors.push(`thiếu luật: ${M.LUAT_GHEP.id}`);
  const pairs = rule?.pairs ?? {};
  for (const [type, target] of Object.entries(M.CAP_GHEP))
    if (rule && pairs[type] !== target) errors.push(`ghép sai: ${type} → ${pairs[type] ?? "(không có)"}`);
  const total = Object.values(M.THUOC_TINH).flat().length;
  done(
    errors,
    `on2: 6/6 khái niệm thấp tầng có ở glossary, nhãn và thực thể; reso đúng 2/2 (Stories, ListingContractDate), own 4/4; ` +
      `Unit ${M.THUOC_TINH.Unit.length}/4 thuộc tính, Listing ${M.THUOC_TINH.Listing.length}/6 thuộc tính và ${M.NGUON_MOI.length}/4 nguồn; ` +
      `${props}/${total} thuộc tính mới không bắt buộc; nhãn giá trị ${Object.keys(M.NHAN_GIA_TRI).length}/13; ` +
      `luật ${M.LUAT_GHEP.id} ghép đúng ${Object.keys(M.CAP_GHEP).length}/5 cặp của ma trận`,
  );
}

function on3() {
  const errors = [];
  const l = labels();
  const codes = [...M.ON1.labels, ...M.ON2.map((c) => c.code), ...Object.keys(M.NHAN_GIA_TRI)];
  for (const code of codes) {
    const reso = String(l[code]?.reso ?? "");
    for (const bad of M.CAM_RESO) if (reso.split(".").includes(bad)) errors.push(`tên RESO cấm: nhãn ${code} ← ${bad}`);
  }
  for (const [ent, list] of Object.entries(M.THUOC_TINH)) {
    const p = entity(ent).properties ?? {};
    for (const t of list) {
      const reso = p[t.name]?.reso;
      if (M.CAM_RESO.includes(reso)) errors.push(`tên RESO cấm: ${ent}.${t.name} ← ${reso}`);
      for (const v of p[t.name]?.values ?? []) if (M.CAM_RESO.includes(v)) errors.push(`tên RESO cấm: ${ent}.${t.name} = ${v}`);
    }
  }
  done(
    errors,
    `on3: 0 khái niệm mới mang tên RESO cấm (${M.CAM_RESO.join(", ")}); LowRiseType không có giá trị Duplex hay Quadruplex`,
  );
}

function day() {
  const errors = [];
  const lab = labels()[M.DAY.label] ?? {};
  const row = glossary().get(M.DAY.label) ?? "";
  if (!(lab.alt ?? []).includes(M.DAY.alt) || !row.includes(M.DAY.glossaryWord)) errors.push("Building thiếu dãy");
  const [ent, key] = M.DAY.key;
  if (entity(ent).properties?.[key]?.required !== true) errors.push(`${ent}.${key} thôi bắt buộc`);
  for (const name of M.DAY.noEntity)
    if (existsSync(join(ROOT, `ontology/entities/${name}.yaml`))) errors.push(`có thực thể dãy riêng: ${name}`);
  done(errors, `day: Building nói dãy ở glossary và nhãn (alt ${M.DAY.alt}); Unit.buildingKey bắt buộc; không thực thể dãy riêng`);
}

function kieuSinh() {
  const errors = [];
  const ts = readFileSync(join(ROOT, "src/generated/ontology.ts"), "utf8");
  const decl = (name) => new RegExp(`^export (?:interface|type) ${name}\\b(.*)$`, "m").exec(ts);
  for (const name of M.KIEU_MOI) if (!decl(name)) errors.push(`thiếu kiểu: ${name}`);
  for (const name of M.KIEU_NGUON_CU) if (!(decl(name)?.[1] ?? "").includes('"Supplemented"')) errors.push(`thiếu kiểu: ${name} chưa có Supplemented`);
  if (!errors.length) {
    const r = spawnSync("python3", ["tools/ontology_codegen.py", "--lang", "ts", "--out", "src/generated/ontology.ts", "--check"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    if (r.status !== 0) errors.push(`tệp sinh lệch ontology: ${(r.stdout + r.stderr).trim().split("\n").pop()}`);
  }
  done(
    errors,
    `kieu-sinh: src/generated/ontology.ts trùng đầu ra của bộ sinh; xuất đủ ${M.KIEU_MOI.length}/11 kiểu mới; ` +
      `${M.KIEU_NGUON_CU.length}/5 kiểu nguồn cũ có Supplemented`,
  );
}

function changedFiles(root, from) {
  const tracked = git(["diff", "--name-only", from], root).split("\n");
  const untracked = git(["ls-files", "--others", "--exclude-standard"], root).split("\n");
  return [...new Set([...tracked, ...untracked].filter(Boolean))];
}

function khongCham() {
  const errors = [];
  const from = base();
  const files = changedFiles(ROOT, from);
  const exceptions = [M.NGOAI_LE.file, M.MIGRATION_MOI, M.BAI_DANH_MUC.file];
  for (const f of files)
    if (M.KHONG_CHAM.some((d) => f.startsWith(d)) && !exceptions.includes(f)) errors.push(`tệp chạm: ${f}`);
  const added = onlyAddedLines(from, files, M.NGOAI_LE, /^\+\s+(\w+): "value",$/, "events.ts", errors);
  const names = onlyAddedLines(from, files, M.BAI_DANH_MUC, /^\+\s+"(\w+)",$/, "danh-muc.db.test.ts", errors);
  if (files.includes(M.MIGRATION_MOI) && git(["ls-tree", from, "--", M.MIGRATION_MOI]).trim() !== "")
    errors.push(`migration 033 không phải tệp mới: ${M.MIGRATION_MOI}`);
  done(
    errors,
    `khong-cham: 0 tệp đổi trong ${M.KHONG_CHAM.join(", ")} ngoài ngoại lệ; events.ts chỉ thêm ${added}/${M.NGOAI_LE.keys.length} ` +
      `dòng xếp loại value; danh-muc.db.test.ts chỉ thêm ${names}/${M.BAI_DANH_MUC.keys.length} tên cột; ` +
      `migration 033 là tệp mới; 0 dòng cũ đổi (nền ${from.slice(0, 8)})`,
  );
}

/** Counts the allowed added lines of one excepted file; any removed line or any other added line is an error. */
function onlyAddedLines(from, files, rule, pattern, label, errors) {
  if (!files.includes(rule.file)) return 0;
  let added = 0;
  for (const line of git(["diff", "-U0", from, "--", rule.file]).split("\n")) {
    if (line.startsWith("---") || line.startsWith("+++")) continue;
    if (line.startsWith("-")) errors.push(`${label} đổi dòng cũ: ${line.slice(1).trim()}`);
    if (line.startsWith("+")) {
      const m = pattern.exec(line);
      if (!m || !rule.keys.includes(m[1])) errors.push(`${label} thêm dòng lạ: ${line.slice(1).trim()}`);
      else added += 1;
    }
  }
  return added;
}

function nhanGiu() {
  const errors = [];
  const tmp = mkdtempSync(join(tmpdir(), "nt-f-nhan-"));
  try {
    writeFileSync(join(tmp, "labels.yaml"), git(["show", `${base()}:ontology/labels.yaml`]));
    const old = JSON.parse(execFileSync("python3", ["-c", LOAD, join(tmp, "labels.yaml"), ROOT], { encoding: "utf8" })).concepts;
    const now = labels();
    for (const [code, entry] of Object.entries(old)) {
      if (!now[code]) {
        errors.push(`mục cũ đổi: ${code} bị xoá`);
        continue;
      }
      for (const k of M.KHOA_GIU)
        if (JSON.stringify(entry[k] ?? null) !== JSON.stringify(now[code][k] ?? null)) errors.push(`mục cũ đổi: ${code}.${k}`);
      for (const a of entry.alt ?? []) if (!(now[code].alt ?? []).includes(a)) errors.push(`mục cũ đổi: ${code}.alt bỏ ${a}`);
    }
    const n = Object.keys(old).length;
    const m = Object.keys(now).length - n;
    done(errors, `nhan-giu: ${n}/${n} mục cũ giữ pref, en, reso, own, kind; alt chỉ thêm; ${m} mục mới`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function wiki() {
  const errors = [];
  const dir = join(ROOT, "wiki/entities");
  const page = join(dir, M.TRANG_MOI.file);
  if (!existsSync(page)) errors.push(`thiếu trang: ${M.TRANG_MOI.file}`);
  else {
    const text = readFileSync(page, "utf8");
    if (!/^---\n[\s\S]*?type: entity[\s\S]*?\n---/.test(text)) errors.push(`thiếu mục: ${M.TRANG_MOI.file} front matter`);
    for (const s of M.MUC_TRANG) if (!new RegExp(`^## ${s}$`, "m").test(text)) errors.push(`thiếu mục: ${M.TRANG_MOI.file} ${s}`);
    if (!text.includes(M.TRANG_MOI.entity)) errors.push(`thiếu mục: ${M.TRANG_MOI.file} liên kết thực thể`);
  }
  let pages = 0;
  for (const [file, words] of Object.entries(M.TRANG_SUA)) {
    const text = existsSync(join(dir, file)) ? readFileSync(join(dir, file), "utf8") : "";
    const missing = words.filter((w) => !text.includes(w));
    if (missing.length) errors.push(`thiếu mục: ${file} chưa nói ${missing.join(", ")}`);
    else pages += 1;
  }
  done(
    errors,
    `wiki: ${M.TRANG_MOI.file} có đủ mục bắt buộc của khuôn entity; unit, listing, building, import-run nói ${pages}/4 nhóm thuộc tính mới`,
  );
}

// ---- hai-chieu: a temporary worktree at HEAD plus this tree's uncommitted files; healthy copy green, ten breaks red.
const SUBS = ["on1", "on2", "on3", "day", "kieu-sinh", "khong-cham", "nhan-giu", "wiki"];
const edit = (from, to) => (root, rel) => {
  const p = join(root, rel);
  const text = readFileSync(p, "utf8");
  const next = text.replace(from, to);
  if (next === text) throw new Error(`ca phá không áp được vào ${rel}: ${from}`);
  writeFileSync(p, next);
};
const CA_PHA = [
  { lenh: "on1", tep: "ontology/glossary.md", pha: edit(/^\| `CompanyWorkArea`.*\n/m, ""), ghim: "thiếu glossary: CompanyWorkArea" },
  { lenh: "on2", tep: "ontology/entities/Unit.yaml", pha: edit(/(stories: \{[^}\n]*), reso: Stories/, "$1"), ghim: "reso sai: Unit.stories" },
  {
    lenh: "on3",
    tep: "ontology/entities/Listing.yaml",
    pha: edit(/purchaseContractPrice: \{/, "purchaseContractPrice: { reso: OriginalListPrice,"),
    ghim: "tên RESO cấm: Listing.purchaseContractPrice ← OriginalListPrice",
  },
  { lenh: "day", tep: "ontology/labels.yaml", pha: edit(/(\n {2}Building:\n(?: {4}.*\n)*?) {4}alt: \[Dãy\]\n/, "$1"), ghim: "Building thiếu dãy" },
  { lenh: "khong-cham", tep: "tests/x.test.ts", tao: true, ghim: "tệp chạm: tests/x.test.ts" },
  { lenh: "khong-cham", tep: "db/migrations/099_x.sql", tao: true, ghim: "tệp chạm: db/migrations/099_x.sql" },
  {
    lenh: "khong-cham",
    tep: "tests/db/danh-muc.db.test.ts",
    pha: edit(/^( +)"upi",$/m, '$1"upi_x",'),
    ghim: "danh-muc.db.test.ts đổi dòng cũ",
  },
  { lenh: "nhan-giu", tep: "ontology/labels.yaml", pha: edit(/(\n {2}Unit:\n(?: {4}.*\n)*? {4}pref: )Căn\n/, "$1Căn nhà\n"), ghim: "mục cũ đổi: Unit.pref" },
  { lenh: "wiki", tep: `wiki/entities/${M.TRANG_MOI.file}`, xoa: true, ghim: `thiếu trang: ${M.TRANG_MOI.file}` },
  { lenh: "kieu-sinh", tep: "src/generated/ontology.ts", pha: edit(/^export interface CompanyWorkArea\b/m, "export interface CompanyWorkAreaGone"), ghim: "thiếu kiểu" },
  { lenh: "on2", tep: "ontology/labels.yaml", pha: edit(/\n {2}LowRiseSemiDetached:\n(?: {4}.*\n)*/, "\n"), ghim: "thiếu nhãn: LowRiseType.SemiDetached" },
  {
    lenh: "on2",
    tep: "ontology/entities/Unit.yaml",
    pha: edit(/Shophouse: Townhouse/, "Shophouse: Single Family Residence"),
    ghim: "ghép sai: Shophouse → Single Family Residence",
  },
];

function run(root, sub) {
  const r = spawnSync(process.execPath, [join(root, "_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs"), sub, "--root", root], {
    encoding: "utf8",
    env: { ...process.env, NT_F_BASE: base() },
  });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

function haiChieu() {
  const tmp = mkdtempSync(join(tmpdir(), "nt-f-hai-chieu-"));
  const copy = join(tmp, "kho");
  const errors = [];
  git(["worktree", "add", "--quiet", "--detach", copy, "HEAD"]);
  try {
    for (const f of changedFiles(ROOT, "HEAD")) {
      const src = join(ROOT, f);
      if (!existsSync(src)) {
        if (existsSync(join(copy, f))) unlinkSync(join(copy, f));
        continue;
      }
      mkdirSync(dirname(join(copy, f)), { recursive: true });
      copyFileSync(src, join(copy, f));
    }
    for (const sub of SUBS) {
      const r = run(copy, sub);
      if (r.status !== 0) errors.push(`vật lành đỏ ở ${sub}: ${r.out.trim().split("\n")[0]}`);
    }
    let red = 0;
    for (const ca of CA_PHA) {
      const p = join(copy, ca.tep);
      const before = existsSync(p) ? readFileSync(p) : null;
      if (ca.tao) writeFileSync(p, "export {};\n");
      else if (ca.xoa) unlinkSync(p);
      else ca.pha(copy, ca.tep);
      const r = run(copy, ca.lenh);
      if (r.status === 1 && r.out.includes(ca.ghim)) red += 1;
      else errors.push(`ca phá không đỏ đúng: ${ca.lenh} '${ca.ghim}' (thoát ${r.status}: ${r.out.trim().split("\n")[0]})`);
      if (before === null) unlinkSync(p);
      else writeFileSync(p, before);
    }
    done(errors, `hai-chieu: ${red}/${CA_PHA.length} ca phá đỏ đúng thông điệp ghim; vật lành xanh ở ${SUBS.length}/8 phép đo`);
  } finally {
    git(["worktree", "remove", "--force", copy]);
    rmSync(tmp, { recursive: true, force: true });
  }
}

const TABLE = { on1, on2, on3, day, "kieu-sinh": kieuSinh, "khong-cham": khongCham, "nhan-giu": nhanGiu, wiki, "hai-chieu": haiChieu };
if (!TABLE[CMD]) {
  console.error(`khai-niem: lệnh con là một trong ${Object.keys(TABLE).join(", ")}`);
  process.exit(2);
}
try {
  TABLE[CMD]();
} catch (err) {
  console.log(`${CMD}: lỗi đo: ${err.message}`);
  process.exit(1);
}

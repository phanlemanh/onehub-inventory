#!/usr/bin/env node
// Measures of row DT-4 (khai-niem-dat-duong-dia-chi). One subcommand per eval of evals.yaml; each prints one line and
// exits 0 (green) or 1 (red, every miss named on its own line). Every element comes from ma-tran.mjs. The repository root
// is derived from this file's place (rang/ → ../../..) unless --root names another, which is how hai-chieu measures a copy.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import * as M from "./ma-tran.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const rootAt = argv.indexOf("--root");
const ROOT = rootAt >= 0 ? resolve(argv[rootAt + 1]) : resolve(HERE, "../../..");
const CMD = argv.find((a, i) => !a.startsWith("--") && argv[i - 1] !== "--root");
const SELF = "_acceptance/khai-niem-dat-duong-dia-chi/rang/khai-niem.mjs";

const LOAD =
  "import json,sys;from pathlib import Path;sys.path.insert(0,sys.argv[2]+'/tools');" +
  "from repo_ontology import load_yaml_file;print(json.dumps(load_yaml_file(Path(sys.argv[1]))))";
const yamlAt = (path, root = ROOT) => JSON.parse(execFileSync("python3", ["-c", LOAD, path, root], { encoding: "utf8" }));
const yaml = (rel) => yamlAt(join(ROOT, rel));
const git = (args, root = ROOT) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" });
const base = () => (process.env.DT4_BASE || git(["merge-base", "HEAD", "origin/main"])).trim();
const has = (rel) => existsSync(join(ROOT, rel));
const entity = (name) => (has(`ontology/entities/${name}.yaml`) ? yaml(`ontology/entities/${name}.yaml`) : null);
const labels = () => yaml("ontology/labels.yaml").concepts;
const sameList = (a = [], b = []) => a.length === b.length && a.every((v, i) => v === b[i]);
const sameSet = (a = [], b = []) => a.length === b.length && b.every((v) => a.includes(v));

/** Glossary rows by code: `| `Code` | definition | not to be confused with | display |`. */
function glossary() {
  const rows = new Map();
  const text = readFileSync(join(ROOT, "ontology/glossary.md"), "utf8");
  for (const m of text.matchAll(/^\| `(\w+)` *\|(.*)\|$/gm)) rows.set(m[1], m[2]);
  return rows;
}

/** Prints the pinned messages and sets exit 1, or prints the green line. Never exits, so cleanup still runs. */
function done(errors, line) {
  if (errors.length) {
    for (const e of errors) console.log(e);
    process.exitCode = 1;
    return;
  }
  console.log(line);
}

/** Checks a list of matrix properties on one entity; pushes errors, returns how many are right. */
function checkProps(ent, entName, list, errors) {
  let ok = 0;
  for (const t of list) {
    const spec = ent?.properties?.[t.name];
    const where = `${entName}.${t.name}`;
    if (!spec) {
      errors.push(`thiếu thuộc tính: ${where}`);
      continue;
    }
    const before = errors.length;
    if (spec.required) errors.push(`bắt buộc: ${where}`);
    if ((spec.reso ?? null) !== (t.reso ?? null)) errors.push(`reso sai: ${where} (${spec.reso ?? "không có"})`);
    if (spec.display !== t.display) errors.push(`hiển thị sai: ${where} (${spec.display ?? "không có"})`);
    if (t.values && !sameList(spec.values, M.TAP_GIA_TRI[t.values])) errors.push(`tập giá trị sai: ${where}`);
    if (t.type && (spec.type !== t.type || spec.min !== t.min || spec.max !== t.max))
      errors.push(`${t.name} sai: ${where} (${spec.type} ${spec.min}–${spec.max})`);
    if (errors.length === before) ok += 1;
  }
  return ok;
}

function valueLabels(set, errors) {
  const l = labels();
  let ok = 0;
  for (const [code, [s, value]] of Object.entries(M.NHAN_GIA_TRI)) {
    if (s !== set) continue;
    if (!l[code] || l[code].kind !== "value") errors.push(`thiếu nhãn: ${set}.${value}`);
    else ok += 1;
  }
  return ok;
}

function ruleSays(ent, entName, id, words, errors) {
  const rule = (ent?.rules ?? []).find((r) => r.id === id);
  if (!rule) return errors.push(`thiếu luật: ${entName}.${id}`);
  for (const w of words) if (!String(rule.description ?? "").includes(w)) errors.push(`luật thiếu vế: ${id} chưa nói «${w}»`);
  return rule;
}

function duAnCho() {
  const errors = [];
  const D = M.DU_AN_CHO;
  if (!glossary().has(D.entity)) errors.push(`thiếu glossary: ${D.entity}`);
  const lab = labels()[D.entity];
  if (!lab) errors.push(`thiếu nhãn: ${D.entity}`);
  else if (lab.own !== true) errors.push(`không own: ${D.entity}`);
  const ent = entity(D.entity);
  if (!ent) errors.push(`thiếu thực thể: ${D.entity}`);
  else {
    const p = ent.properties ?? {};
    for (const name of D.required) if (p[name]?.required !== true) errors.push(`${D.entity}.${name} không bắt buộc`);
    for (const name of D.optional) {
      if (!p[name]) errors.push(`thiếu thuộc tính: ${D.entity}.${name}`);
      else if (p[name].required) errors.push(`bắt buộc: ${D.entity}.${name}`);
    }
    const [key, target] = D.ref;
    if (p[key]?.type !== "ref" || p[key]?.target !== target) errors.push(`${D.entity}.${key} không trỏ ${target}`);
    ruleSays(ent, D.entity, D.rule, D.ruleSays, errors);
    if (!JSON.stringify(ent.vong_doi ?? ent.lifecycle ?? {}).includes(D.later)) errors.push(`vòng đời không trỏ ${D.later}`);
  }
  if (git(["diff", "--name-only", base(), "--", D.unchanged]).trim()) errors.push(`tệp đổi: ${D.unchanged}`);
  done(
    errors,
    `du-an-cho: ${D.entity} có ở glossary, nhãn và thực thể, own: true; companyId và name bắt buộc; subdivisionKey trỏ ` +
      `Subdivision, không bắt buộc; luật ${D.rule} nói một cách viết, khớp một lần, chữ sàn ở lại; vòng đời later trỏ ` +
      `${D.later}; PendingUnit.yaml trùng chỗ rời nhánh`,
  );
}

function dat() {
  const errors = [];
  const unit = entity("Unit");
  const ok = checkProps(unit, "Unit", M.DAT, errors);
  const values = valueLabels("LotShape", errors);
  const g = M.GIU_NGUYEN;
  if (unit?.properties?.[g.property]?.reso !== g.reso) errors.push(`${g.entity}.${g.property} thôi mang reso ${g.reso}`);
  const reso = M.DAT.filter((p) => p.reso).map((p) => p.reso);
  done(
    errors,
    `dat: ${ok}/${M.DAT.length} thuộc tính đất trên Unit, đều không bắt buộc; reso đúng ${reso.length}/2 (${reso.join(", ")}), ` +
      `own ${M.DAT.length - reso.length}/3; hiển thị đúng ${ok}/5 (${M.DAT.map((p) => p.display).join(", ")}); ` +
      `nhãn giá trị hình dạng lô ${values}/4; livingArea giữ reso LivingArea`,
  );
}

function duong() {
  const errors = [];
  const okDay = checkProps(entity("Building"), "Building", M.DUONG_DAY, errors);
  const okCan = checkProps(entity("Unit"), "Unit", M.DUONG_CAN, errors);
  const values = valueLabels("RoadFrontageType", errors);
  ruleSays(entity(M.LUAT_DAY.entity), M.LUAT_DAY.entity, M.LUAT_DAY.id, M.LUAT_DAY.says, errors);
  done(
    errors,
    `duong: Building ${okDay}/${M.DUONG_DAY.length}, Unit ${okCan}/${M.DUONG_CAN.length} thuộc tính đường, đều không bắt ` +
      `buộc; streetName mang reso StreetName ở cả hai; hiển thị đúng ${okDay + okCan}/7; openSides là số nguyên 1–3; nhãn ` +
      `giá trị loại đường ${values}/4; luật ${M.LUAT_DAY.id} nói dãy áp cho mọi căn, căn chỉ ghi khi khác`,
  );
}

function diaChi() {
  const errors = [];
  const D = M.DIA_CHI;
  const unit = entity("Unit");
  checkProps(unit, "Unit", [D.property], errors);
  const row = glossary().get(D.term);
  if (row === undefined) errors.push(`thiếu glossary: ${D.term}`);
  else for (const w of D.termSays) if (!row.includes(w)) errors.push(`định nghĩa thiếu: ${D.term} chưa nói «${w}»`);
  const lab = labels()[D.term];
  if (!lab) errors.push(`thiếu nhãn: ${D.term}`);
  else if (lab.reso !== D.term) errors.push(`reso sai: nhãn ${D.term}`);
  for (const p of D.noProperty) if (unit?.properties?.[p]) errors.push(`Unit có thuộc tính địa chỉ: ${p}`);
  const [nameRule, internal] = D.rules;
  ruleSays(unit, "Unit", nameRule, [], errors);
  const rule = ruleSays(unit, "Unit", internal, [], errors);
  if (rule && rule.implemented_in !== D.publicFile) errors.push(`luật ${internal} không trỏ ${D.publicFile}`);
  const src = readFileSync(join(ROOT, D.publicFile), "utf8");
  const list = new RegExp(`${D.publicList} = \\[([^\\]]*)\\]`).exec(src)?.[1];
  if (list === undefined) errors.push(`không đọc được ${D.publicList} của ${D.publicFile}`);
  else if (list.includes(`"${D.property.name}"`)) errors.push(`trang khách cho ${D.property.name} ra`);
  done(
    errors,
    `dia-chi: Unit.streetNumber mang reso StreetNumber, không bắt buộc; ${D.term} ở glossary và nhãn, reso ${D.term}, ` +
      `định nghĩa nói tên gọi và không là khoá; Unit không có thuộc tính địa chỉ lưu riêng; luật ${nameRule} có; luật ` +
      `${internal} trỏ ${D.publicFile} và tệp ấy không cho streetNumber ra`,
  );
}

/** The values a subtype rule names: `propertySubType == "X" or propertySubType == "Y"`. */
const ruleValues = (rule) => [...String(rule ?? "").matchAll(/propertySubType\s*==\s*["']([^"']+)["']/g)].map((m) => m[1]);

function loaiCon() {
  const errors = [];
  const subtypes = entity("Unit")?.subtypes ?? {};
  let ok = 0;
  for (const [name, spec] of Object.entries(M.LOAI_CON)) {
    const s = subtypes[name];
    if (!s) {
      errors.push(`thiếu loại con: ${name}`);
      continue;
    }
    const before = errors.length;
    if (!sameSet(ruleValues(s.rule), spec.values)) errors.push(`luật sai: ${name} (${s.rule ?? "không có"})`);
    if (!sameList(s.fields, M.truongCua(name))) errors.push(`danh sách trường sai: ${name}`);
    if (errors.length === before) ok += 1;
  }
  for (const v of M.GIA_TRI_SUB_TYPE) {
    const owners = Object.entries(subtypes).filter(([, s]) => ruleValues(s?.rule).includes(v));
    if (owners.length === 0) errors.push(`giá trị không thuộc loại nào: ${v}`);
    if (owners.length > 1) errors.push(`giá trị thuộc hai loại: ${v} (${owners.map(([n]) => n).join(", ")})`);
  }
  const ts = readFileSync(join(ROOT, "src/generated/ontology.ts"), "utf8");
  for (const name of Object.keys(M.LOAI_CON))
    if (!new RegExp(`^export function is${name}\\(`, "m").test(ts)) errors.push(`thiếu kiểu: is${name}`);
  const sets = fieldSets();
  for (const name of Object.keys(M.LOAI_CON))
    if (!sameList(sets[name], M.truongCua(name))) errors.push(`UNIT_FIELD_SETS sai: ${name}`);
  done(
    errors,
    `loai-con: ${ok}/3 loại con của Unit có luật và danh sách trường đúng ma trận; ${M.GIA_TRI_SUB_TYPE.length}/4 giá trị ` +
      `propertySubType thuộc đúng một loại; ontology.ts có isApartment, isLowRise, isLand; display.ts có UNIT_FIELD_SETS ` +
      `khớp ba danh sách`,
  );
}

/** UNIT_FIELD_SETS of display.ts: `  Name: ["a", "b"],` per line. */
function fieldSets() {
  const ts = readFileSync(join(ROOT, "src/generated/display.ts"), "utf8");
  const block = /export const UNIT_FIELD_SETS = \{\n([\s\S]*?)\n\}/.exec(ts)?.[1] ?? "";
  const out = {};
  for (const m of block.matchAll(/^ {2}(\w+): (\[.*\]),$/gm)) out[m[1]] = JSON.parse(m[2]);
  return out;
}

function reso() {
  const errors = [];
  const l = labels();
  const g = glossary();
  let resoOk = 0;
  let ownOk = 0;
  for (const c of M.KHAI_NIEM) {
    const lab = l[c.code];
    if (!g.has(c.code)) errors.push(`thiếu glossary: ${c.code}`);
    if (!lab) {
      errors.push(`thiếu nhãn: ${c.code}`);
      continue;
    }
    if (c.reso) lab.reso === c.reso ? (resoOk += 1) : errors.push(`reso sai: nhãn ${c.code} (${lab.reso ?? "không có"})`);
    else lab.own === true && !lab.reso ? (ownOk += 1) : errors.push(`thiếu cả reso lẫn own: nhãn ${c.code}`);
  }
  let valReso = 0;
  let valOwn = 0;
  for (const [code, [, , r]] of Object.entries(M.NHAN_GIA_TRI)) {
    const lab = l[code];
    if (!lab) continue; // dat and duong name a missing value label
    if (r) lab.reso === r ? (valReso += 1) : errors.push(`reso sai: nhãn ${code} (${lab.reso ?? "không có"})`);
    else lab.own === true && !lab.reso ? (valOwn += 1) : errors.push(`thiếu cả reso lẫn own: nhãn ${code}`);
  }
  const codes = [...M.KHAI_NIEM.map((c) => c.code), ...Object.keys(M.NHAN_GIA_TRI)];
  for (const code of codes)
    for (const bad of M.CAM_RESO)
      if (String(l[code]?.reso ?? "").split(".").includes(bad)) errors.push(`tên RESO cấm: nhãn ${code} ← ${bad}`);
  const props = [
    ["Unit", [...M.DAT, ...M.DUONG_CAN, M.DIA_CHI.property]],
    ["Building", M.DUONG_DAY],
  ];
  for (const [entName, list] of props) {
    const p = entity(entName)?.properties ?? {};
    for (const t of list) if (M.CAM_RESO.includes(p[t.name]?.reso)) errors.push(`tên RESO cấm: ${entName}.${t.name} ← ${p[t.name].reso}`);
  }
  const prefs = new Map();
  for (const [code, lab] of Object.entries(l)) prefs.set(lab.pref, [...(prefs.get(lab.pref) ?? []), code]);
  for (const code of codes) {
    const same = prefs.get(l[code]?.pref) ?? [];
    if (l[code] && same.length > 1) errors.push(`nhãn trùng pref: ${code} «${l[code].pref}» (${same.join(", ")})`);
  }
  const wantReso = M.KHAI_NIEM.filter((c) => c.reso).length;
  done(
    errors,
    `reso: 0 khái niệm mới mang tên RESO cấm (${M.CAM_RESO.join(", ")}); reso đúng ${resoOk}/${wantReso} khái niệm và ` +
      `${valReso}/2 nhãn giá trị; own ${ownOk}/${M.KHAI_NIEM.length - wantReso} khái niệm và ${valOwn}/6 nhãn giá trị; 0 nhãn mới trùng pref`,
  );
}

function kieuSinh() {
  const errors = [];
  const checks = [
    ["python3", ["tools/ontology_codegen.py", "--lang", "ts", "--out", "src/generated/ontology.ts", "--check"]],
    ["python3", ["tools/design_codegen.py", "--check"]],
  ];
  for (const [bin, args] of checks) {
    const r = spawnSync(bin, args, { cwd: ROOT, encoding: "utf8" });
    if (r.status !== 0) errors.push(`tệp sinh lệch ontology: ${(r.stdout + r.stderr).trim().split("\n").pop()}`);
  }
  let found = 0;
  for (const [file, names] of Object.entries(M.KIEU_MOI)) {
    const ts = readFileSync(join(ROOT, file), "utf8");
    for (const name of names) {
      if (new RegExp(`^export (?:interface|type|function|const) ${name}\\b`, "m").test(ts)) found += 1;
      else errors.push(`thiếu kiểu: ${name}`);
    }
  }
  const total = Object.values(M.KIEU_MOI).flat().length;
  done(errors, `kieu-sinh: ${M.TEP_SINH.length}/3 tệp sinh trùng đầu ra; xuất đủ ${found}/${total} kiểu mới`);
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
  for (const f of files) {
    if (M.KHONG_CHAM.some((d) => f.startsWith(d)) && !M.NGOAI_LE_TU_DO.includes(f)) errors.push(`tệp chạm: ${f}`);
    if (f.startsWith("db/migrations/") && !M.MIGRATION_MOI.test(f)) errors.push(`tệp chạm: ${f}`);
    if (M.MIGRATION_MOI.test(f) && git(["ls-tree", from, "--", f]).trim()) errors.push(`migration 055 không phải tệp mới: ${f}`);
  }
  for (const f of M.REPO_SETUP) if (files.includes(f)) errors.push(`tệp repo-setup đổi: ${f}`);
  let added = 0;
  if (files.includes(M.BAI_DANH_MUC.file)) {
    for (const line of git(["diff", "-U0", from, "--", M.BAI_DANH_MUC.file]).split("\n")) {
      if (line.startsWith("---") || line.startsWith("+++")) continue;
      if (line.startsWith("-")) errors.push(`danh-muc.db.test.ts đổi dòng cũ: ${line.slice(1).trim()}`);
      if (line.startsWith("+")) {
        const m = /^\+\s+"(\w+)",$/.exec(line);
        if (m && M.BAI_DANH_MUC.keys.includes(m[1])) added += 1;
        else errors.push(`danh-muc.db.test.ts thêm dòng lạ: ${line.slice(1).trim()}`);
      }
    }
    if (added !== M.BAI_DANH_MUC.lines) errors.push(`danh-muc.db.test.ts thêm ${added} tên cột, cần ${M.BAI_DANH_MUC.lines}`);
  }
  const tmp = mkdtempSync(join(tmpdir(), "dt4-nhan-"));
  let kept = 0;
  try {
    writeFileSync(join(tmp, "labels.yaml"), git(["show", `${from}:ontology/labels.yaml`]));
    const old = yamlAt(join(tmp, "labels.yaml")).concepts;
    const now = labels();
    for (const [code, entry] of Object.entries(old)) {
      const before = errors.length;
      if (!now[code]) errors.push(`mục cũ đổi: ${code} bị xoá`);
      else {
        for (const k of M.KHOA_GIU)
          if (JSON.stringify(entry[k] ?? null) !== JSON.stringify(now[code][k] ?? null)) errors.push(`mục cũ đổi: ${code}.${k}`);
        for (const a of entry.alt ?? []) if (!(now[code].alt ?? []).includes(a)) errors.push(`mục cũ đổi: ${code}.alt bỏ ${a}`);
      }
      if (errors.length === before) kept += 1;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  done(
    errors,
    `khong-cham: 0 tệp đổi trong vùng cấm ngoài 4 ngoại lệ có tên; tools/ontology_codegen.py và tools/wiki_lint.py không ` +
      `đổi; tests/db/danh-muc.db.test.ts chỉ thêm đúng ${added} tên cột; mọi mục nhãn cũ giữ nguyên năm khoá ` +
      `(${kept} mục, nền ${from.slice(0, 8)})`,
  );
}

function trang() {
  const errors = [];
  const dir = join(ROOT, "wiki/entities");
  const page = join(dir, M.TRANG_MOI.file);
  if (!existsSync(page)) errors.push(`thiếu trang: ${M.TRANG_MOI.file}`);
  else {
    const text = readFileSync(page, "utf8");
    if (!/^---\n[\s\S]*?type: entity[\s\S]*?\n---/.test(text)) errors.push(`thiếu mục: ${M.TRANG_MOI.file} front matter`);
    for (const s of M.MUC_TRANG) if (!new RegExp(`^## ${s}$`, "m").test(text)) errors.push(`thiếu mục: ${M.TRANG_MOI.file} ${s}`);
    if (!text.includes(`ontology/entities/${M.TRANG_MOI.entity}.yaml`)) errors.push(`thiếu mục: ${M.TRANG_MOI.file} liên kết thực thể`);
  }
  const counts = {};
  for (const [file, words] of Object.entries(M.TRANG_SUA)) {
    const text = existsSync(join(dir, file)) ? readFileSync(join(dir, file), "utf8") : "";
    const missing = words.filter((w) => !text.includes(w));
    for (const w of missing) errors.push(`trang thiếu tên: ${file} chưa nói ${w}`);
    counts[file] = words.length - missing.length;
  }
  const props = M.TRANG_SUA["unit.md"].length - Object.keys(M.LOAI_CON).length;
  done(
    errors,
    `trang: ${M.TRANG_MOI.file} đúng khuôn entity; unit.md nói ${props}/10 thuộc tính mới và 3/3 loại con; building.md ` +
      `nói ${counts["building.md"]}/3`,
  );
}

// ---- hai-chieu: a temporary worktree at HEAD plus this tree's uncommitted files; healthy copy green, nine breaks red.
const SUBS = ["du-an-cho", "dat", "duong", "dia-chi", "loai-con", "reso", "kieu-sinh", "khong-cham", "trang"];
const edit = (from, to) => (root, rel) => {
  const p = join(root, rel);
  const text = readFileSync(p, "utf8");
  const next = text.replace(from, to);
  if (next === text) throw new Error(`ca phá không áp được vào ${rel}: ${from}`);
  writeFileSync(p, next);
};
const CA_PHA = [
  {
    lenh: "du-an-cho",
    tep: "ontology/entities/PendingSubdivision.yaml",
    pha: edit(/(companyId: \{[^}\n]*?), required: true/, "$1"),
    ghim: "PendingSubdivision.companyId không bắt buộc",
  },
  {
    lenh: "dat",
    tep: "ontology/entities/Unit.yaml",
    pha: edit(/(lotSizeArea: \{[^}\n]*?)reso: LotSizeArea/, "$1reso: LivingArea"),
    ghim: "reso sai: Unit.lotSizeArea",
  },
  {
    lenh: "duong",
    tep: "ontology/entities/Unit.yaml",
    pha: edit(/(openSides: \{[^}\n]*?)max: 3/, "$1max: 4"),
    ghim: "openSides sai: Unit.openSides",
  },
  {
    lenh: "dia-chi",
    tep: "ontology/entities/Unit.yaml",
    pha: edit(/\n {2}streetNumber: /, "\n  address: { type: string, display: text }\n  streetNumber: "),
    ghim: "Unit có thuộc tính địa chỉ: address",
  },
  {
    lenh: "loai-con",
    tep: "ontology/entities/Unit.yaml",
    pha: edit(/(rule: ['"]propertySubType == ['"]Unimproved Land['"])/, `$1 or propertySubType == "Condominium"`),
    ghim: "giá trị thuộc hai loại: Condominium",
  },
  {
    lenh: "reso",
    tep: "ontology/labels.yaml",
    pha: edit(/(\n {2}LotWidth:\n {4}kind: field\n) {4}own: true\n/, "$1    reso: FrontageLength\n"),
    ghim: "tên RESO cấm: nhãn LotWidth ← FrontageLength",
  },
  { lenh: "khong-cham", tep: "src/lib/dt4-x.ts", tao: true, ghim: "tệp chạm: src/lib/dt4-x.ts" },
  { lenh: "trang", tep: `wiki/entities/${M.TRANG_MOI.file}`, xoa: true, ghim: `thiếu trang: ${M.TRANG_MOI.file}` },
  {
    lenh: "sinh",
    tep: "ontology/entities/Unit.yaml",
    pha: edit(/(\n {4}LowRise:\n[\s\S]*?fields:\n {8}\[\n)/, `$1          ${M.TRUONG_LA.field},\n`),
    ghim: M.TRUONG_LA.message,
  },
];

function run(root, sub) {
  const r =
    sub === "sinh"
      ? spawnSync("python3", ["tools/design_codegen.py", "--check"], { cwd: root, encoding: "utf8" })
      : spawnSync(process.execPath, [join(root, SELF), sub, "--root", root], {
          encoding: "utf8",
          env: { ...process.env, DT4_BASE: base() },
        });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
}

function haiChieu() {
  const tmp = mkdtempSync(join(tmpdir(), "dt4-hai-chieu-"));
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
    let healthy = 0;
    for (const sub of SUBS) {
      const r = run(copy, sub);
      if (r.status === 0) healthy += 1;
      else errors.push(`vật lành đỏ ở ${sub}: ${r.out.trim().split("\n")[0]}`);
    }
    let red = 0;
    for (const ca of CA_PHA) {
      const p = join(copy, ca.tep);
      const before = existsSync(p) ? readFileSync(p) : null;
      if (ca.tao) {
        mkdirSync(dirname(p), { recursive: true });
        writeFileSync(p, "export {};\n");
      } else if (ca.xoa) unlinkSync(p);
      else ca.pha(copy, ca.tep);
      const r = run(copy, ca.lenh);
      if (r.status !== 0 && r.out.includes(ca.ghim)) red += 1;
      else errors.push(`ca phá không đỏ đúng: ${ca.lenh} '${ca.ghim}' (thoát ${r.status}: ${r.out.trim().split("\n")[0]})`);
      if (before === null) unlinkSync(p);
      else writeFileSync(p, before);
    }
    if (CA_PHA.length !== M.SO_CA_PHA) errors.push(`số ca phá ${CA_PHA.length}, ma trận cần ${M.SO_CA_PHA}`);
    done(
      errors,
      `hai-chieu: ${red}/${M.SO_CA_PHA} phép đo đỏ đúng thông điệp ghim trên bản chép phá đúng một chỗ (E1–E6, E9, E10); ` +
        `vật lành xanh ở ${healthy}/${SUBS.length} phép đo`,
    );
  } finally {
    git(["worktree", "remove", "--force", copy]);
    rmSync(tmp, { recursive: true, force: true });
  }
}

const TABLE = {
  "du-an-cho": duAnCho,
  dat,
  duong,
  "dia-chi": diaChi,
  "loai-con": loaiCon,
  reso,
  "kieu-sinh": kieuSinh,
  "khong-cham": khongCham,
  trang,
  "hai-chieu": haiChieu,
};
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

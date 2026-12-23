#!/usr/bin/env node
// E15 (nhan-can-va-doi-nguoi-giu): chỉ một kỳ vọng cũ đổi theo hợp đồng.
//
// Đọc git diff từ gốc nhánh (merge-base với origin/main, hoặc BASE=<commit>) của mọi tệp tests/** đã có trước hàng này.
// Mỗi dòng đổi được gán cho ca chứa nó: «describe › it», hoặc «describe › (thân)» cho dòng nằm trong describe mà ngoài
// mọi it. Luật:
//   - ca 'dang-ban-chi-nguoi-giu' của tests/e2e-db/bang-hang-that.spec.ts: được đổi (hợp đồng, Hỏi đã duyệt);
//   - ba ca G miễn theo luật 31 (E13 và E15 đã duyệt mâu thuẫn): chỉ đúng các cặp dòng cũ → mới ghi trước dưới đây;
//     ca ấy đổi bất kỳ dòng nào khác thì đỏ;
//   - các ca của sổ đăng ký kho G miễn theo luật 31 và 44 (18/12): đúng các túi dòng bỏ và thêm ghi trước trong
//     mien-so-dang-ky.json (hai hàm của migration 054, ba đường API, hai hàng quyền, số đếm theo main lúc gộp);
//     db/tests/cach-ly.sql cũng được soát, để danh sách hàm đặc quyền chỉ thêm đúng hai hàm ấy;
//   - mọi ca cũ khác: đổi một dòng mã (không tính dòng trống và dòng chú thích) hay bị xoá thì đỏ.
// Đỏ in 'chi-mot-ky-vong: <tệp> › <ca> đổi ngoài hợp đồng'.
//
// Hai đối chứng chạy cùng lượt, trên bản sao ở .acceptance-runs/ (không đụng cây làm việc):
//   - dương: sửa một expect ở tests/e2e-db/so-chu-nha.spec.ts → phải đỏ đúng thông điệp;
//   - âm của danh sách miễn: sửa một dòng khác trong một ca được miễn → phải đỏ;
//   - âm của sổ đăng ký: thêm một hàm thứ ba vào REVIEWED_DEFINERS, thêm một hàm thứ ba vào cach-ly.sql, hay đổi một
//     số đếm khác cặp (dang-nhap 32 → 33), sửa một dòng cũ trong vùng được miễn của bang-quyen-api, hay sửa một expect
//     cũ của nó, hay cho một cửa khác của ca 18c nhận recipient-locked → mỗi bản phải đỏ.
// Đối chứng không đỏ → thoát 2. Lượt thật đỏ → thoát 1. Xanh → thoát 0.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });

/** Ca được đổi tự do theo hợp đồng đã duyệt (Cổng 1). */
const CONTRACT = [{ file: "tests/e2e-db/bang-hang-that.spec.ts", ca: /dang-ban-chi-nguoi-giu/ }];

/** Ba ca G miễn theo dòng (luật 31, 18/12): dòng cũ bỏ đi và dòng mới thêm vào, nguyên văn, ghi trước. */
const EXEMPT = [
  {
    file: "tests/vong-doi-thao-tac.test.ts",
    ca: "bang-da-duyet › (thân)",
    bo: ['      nhan: "hang 18c",', '      doi_nguoi_giu: "hang 18c",'],
    them: ['      nhan: "claimListing",', '      doi_nguoi_giu: "changeListAgent",'],
  },
  {
    file: "tests/vong-doi-thao-tac.test.ts",
    ca: "bang-da-duyet › the seven real gaps of the 14/11 review each point to the row approved for it",
    bo: [
      '    expect(life("Listing").rieng.nhan.hang).toBe("18c");',
      '    expect(life("Listing").rieng.doi_nguoi_giu.hang).toBe("18c");',
    ],
    them: [
      '    expect(life("Listing").rieng.nhan.co).toBe("claimListing");',
      '    expect(life("Listing").rieng.doi_nguoi_giu.co).toBe("changeListAgent");',
    ],
  },
  {
    file: "tests/vai-man-nut-sinh.test.ts",
    ca: "doc-giao-dien-mo-dun › inventory: saved-view buttons, the cell edit (row 4), Nạp tệp (row 11), Thêm căn (VP10-4) and the photo buttons (row 15) found in the code, other listing buttons declared ahead",
    bo: [],
    them: ['      "changeListAgent",', '      "claimListing",'],
  },
];

/** Các ca của sổ đăng ký kho (G 18/12), cùng khuôn với EXEMPT, đọc từ tệp ghi trước. */
const REGISTRY = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), "mien-so-dang-ky.json"), "utf8"),
).muc;
EXEMPT.push(...REGISTRY);

/** Tệp ngoài tests/** mà lượt soát cũng đọc: danh sách hàm đặc quyền của bộ cách ly. */
const WATCH_MORE = ["db/tests/cach-ly.sql"];

// Cases are read from the syntax tree, not from the lines (row 18d, before round 5): a title on the line after
// «test(», or a call that closes on «},» then «);», used to leave the line reader on the wrong case, and every line
// after it was put under a case it does not belong to. A file the TypeScript parser does not take (db/tests/*.sql)
// has no case: every line of it is «(ngoài ca)».
const ts = createRequire(join(ROOT, "package.json"))("typescript");
const MODIFIERS = new Set(["only", "skip", "fixme", "fail", "slow", "serial", "parallel"]);

/** «describe», «test» or null for the callee of a call: describe/it/test, with Playwright's modifiers. */
function kindOf(callee) {
  const names = [];
  let node = callee;
  while (ts.isPropertyAccessExpression(node)) {
    names.unshift(node.name.text);
    node = node.expression;
  }
  if (!ts.isIdentifier(node) || !["describe", "it", "test"].includes(node.text)) return null;
  if (!names.every((n) => MODIFIERS.has(n) || n === "describe")) return null;
  return node.text === "describe" || names.includes("describe") ? "describe" : "test";
}

/** The case of every line (1-based): «describe › it», «describe › (thân)», or "(ngoài ca)". */
export function casesOf(text, file = "x.ts") {
  const count = text.split("\n").length;
  const out = [null, ...Array(count).fill("(ngoài ca)")];
  if (!/\.[cm]?[jt]sx?$/.test(file)) return out;
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const lineOf = (pos) => src.getLineAndCharacterOfPosition(pos).line + 1;
  const visit = (node, describes) => {
    let inner = describes;
    if (ts.isCallExpression(node)) {
      const kind = kindOf(node.expression);
      const title = node.arguments[0];
      if (kind && title && (ts.isStringLiteral(title) || ts.isNoSubstitutionTemplateLiteral(title) || ts.isTemplateExpression(title))) {
        const name = title.getText(src).slice(1, -1);
        const from = lineOf(node.getStart(src));
        const to = lineOf(node.getEnd());
        if (kind === "describe") {
          inner = [...describes, name];
          for (let l = from; l <= to; l++) out[l] = `${inner.join(" › ")} › (thân)`;
        } else for (let l = from; l <= to; l++) out[l] = [...describes, name].join(" › ");
      }
    }
    ts.forEachChild(node, (child) => visit(child, inner));
  };
  visit(src, []);
  return out;
}

const titlesOf = (text, file) =>
  new Set(casesOf(text, file).filter((c) => c && c !== "(ngoài ca)" && !c.endsWith("(thân)")));

const isCode = (line) => {
  const t = line.trim();
  return t !== "" && !t.startsWith("//") && !t.startsWith("*") && !t.startsWith("/*");
};

/** Removed and added lines of a -U0 diff, with their line numbers in the old and the new file. */
export function changedLines(diff) {
  const removed = [];
  const added = [];
  let oldAt = 0;
  let newAt = 0;
  // The «--- a/…» and «+++ b/…» heads come before the first hunk only: inside a hunk a removed «--n;» reads «---n;» and
  // is a line (row 18d, before round 5: it used to be skipped, and the lines after it got the wrong numbers).
  let inHunk = false;
  for (const line of diff.split("\n")) {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunk) {
      oldAt = Number(hunk[1]);
      newAt = Number(hunk[2]);
      inHunk = true;
      continue;
    }
    if (line.startsWith("diff ")) inHunk = false;
    if (!inHunk) continue;
    if (line.startsWith("-")) removed.push({ at: oldAt++, text: line.slice(1) });
    else if (line.startsWith("+")) added.push({ at: newAt++, text: line.slice(1) });
  }
  return { removed, added };
}

const sameBag = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

/** The cases of one file that changed outside the contract and the exemptions. */
export function checkFile(file, oldText, newText, diff) {
  const red = new Set();
  const oldCase = casesOf(oldText, file);
  const newCase = casesOf(newText, file);
  const allowed = (ca) => CONTRACT.some((c) => c.file === file && c.ca.test(ca));
  const newTitles = titlesOf(newText, file);
  for (const ca of titlesOf(oldText, file)) if (!newTitles.has(ca) && !allowed(ca)) red.add(ca);
  const { removed, added } = changedLines(diff);
  const byCase = new Map();
  const note = (ca, side, text) => {
    if (!byCase.has(ca)) byCase.set(ca, { bo: [], them: [] });
    byCase.get(ca)[side].push(text);
  };
  for (const r of removed) note(oldCase[r.at] ?? "(ngoài ca)", "bo", r.text);
  for (const a of added) note(newCase[a.at] ?? "(ngoài ca)", "them", a.text);
  for (const [ca, { bo, them }] of byCase) {
    if (allowed(ca)) continue;
    const exempt = EXEMPT.find((e) => e.file === file && e.ca === ca);
    if (exempt) {
      if (!sameBag(bo, exempt.bo) || !sameBag(them, exempt.them)) red.add(ca);
      continue;
    }
    // A case (or a describe body) that is new in this branch is free; an old one may change only blank and comment
    // lines. Lines outside every case count as old.
    if (ca !== "(ngoài ca)" && !new Set(oldCase).has(ca)) continue;
    if ([...bo, ...them].some(isCode)) red.add(ca);
  }
  return [...red].map((ca) => `chi-mot-ky-vong: ${file} › ${ca} đổi ngoài hợp đồng`);
}

function base() {
  if (process.env.BASE) return process.env.BASE;
  return git("merge-base", "HEAD", "origin/main").trim();
}

/** The real run: every tests/** file that existed at the base and changed since. */
function realRun(at) {
  const existed = new Set(
    git("ls-tree", "-r", "--name-only", at, "--", "tests", ...WATCH_MORE).split("\n"),
  );
  const changed = git("diff", "--name-only", at, "--", "tests", ...WATCH_MORE)
    .split("\n")
    .filter(Boolean);
  const reds = [];
  for (const file of changed) {
    if (!existed.has(file)) continue;
    const oldText = git("show", `${at}:${file}`);
    // A removed file reads as empty: every old case of it is gone.
    const newText = existsSync(join(ROOT, file)) ? readFileSync(join(ROOT, file), "utf8") : "";
    const diff = git("diff", "-U0", at, "--", file);
    reds.push(...checkFile(file, oldText, newText, diff));
  }
  return reds;
}

/** A control: the same check on a copy whose one line is broken, diffed with git --no-index. */
function control(at, file, from, to) {
  const dir = join(ROOT, ".acceptance-runs", "nhan-can-va-doi-nguoi-giu", "chi-mot-ky-vong");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const oldText = git("show", `${at}:${file}`);
  const lines = oldText.split("\n");
  const cases = casesOf(oldText, file);
  // Break a line inside a real case (not a helper outside every case), so the control names a case.
  const index = lines.findIndex((l, i) => from(l) && !/(\(ngoài ca\)|\(thân\))$/.test(cases[i + 1] ?? ""));
  if (index === -1) throw new Error(`đối chứng: không thấy dòng để phá trong ${file}`);
  lines[index] = to(lines[index]);
  const newText = lines.join("\n");
  writeFileSync(join(dir, "cu"), oldText);
  writeFileSync(join(dir, "moi"), newText);
  let diff = "";
  try {
    execFileSync("git", ["diff", "--no-index", "-U0", "cu", "moi"], { cwd: dir, encoding: "utf8" });
  } catch (err) {
    diff = String(err.stdout ?? "");
  }
  return checkFile(file, oldText, newText, diff);
}

/**
 * A control on the branch's own text: the file as it stands now (or, `fromBase`, as it was at the base), changed by
 * `edit`, diffed with the base.
 */
function controlNow(at, file, edit, fromBase = false) {
  const dir = join(ROOT, ".acceptance-runs", "nhan-can-va-doi-nguoi-giu", "chi-mot-ky-vong");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const oldText = git("show", `${at}:${file}`);
  const now = fromBase ? oldText : readFileSync(join(ROOT, file), "utf8");
  const newText = edit(now);
  if (newText === now) throw new Error(`đối chứng: không phá được ${file}`);
  writeFileSync(join(dir, "cu"), oldText);
  writeFileSync(join(dir, "moi"), newText);
  let diff = "";
  try {
    execFileSync("git", ["diff", "--no-index", "-U0", "cu", "moi"], { cwd: dir, encoding: "utf8" });
  } catch (err) {
    diff = String(err.stdout ?? "");
  }
  return checkFile(file, oldText, newText, diff);
}

const at = base();
let exit = 0;

const positive = control(
  at,
  "tests/e2e-db/so-chu-nha.spec.ts",
  (l) => l.includes("expect(") && l.includes("toBeVisible"),
  (l) => l.replace("toBeVisible()", "toBeHidden()"),
);
const positiveOk = positive.some((m) =>
  /^chi-mot-ky-vong: tests\/e2e-db\/so-chu-nha\.spec\.ts › (?!\(ngoài ca\)).+ đổi ngoài hợp đồng$/.test(m),
);
console.log(`đối chứng dương (so-chu-nha): ${positiveOk ? "đỏ đúng" : "KHÔNG đỏ"}`);
for (const m of positive) console.log(`  ${m}`);

const negative = control(
  at,
  "tests/vong-doi-thao-tac.test.ts",
  (l) => l.includes('expect(life("Listing").rieng.sua_ngoai_gia.hang).toBe("3g");'),
  (l) => l.replace('"3g"', '"3h"'),
);
const negativeOk = negative.some((m) => m.includes("the seven real gaps"));
console.log(`đối chứng âm (dòng khác trong ca được miễn): ${negativeOk ? "đỏ đúng" : "KHÔNG đỏ"}`);
for (const m of negative) console.log(`  ${m}`);

const registryControls = [
  {
    name: "hàm thứ ba trong REVIEWED_DEFINERS",
    file: "tests/db/bang-quyen.db.test.ts",
    edit: (t) => t.replace('  "app.change_list_agent",\n];', '  "app.change_list_agent",\n  "app.ham_thu_ba",\n];'),
  },
  {
    name: "hàm thứ ba trong cach-ly.sql",
    file: "db/tests/cach-ly.sql",
    edit: (t) =>
      t.replace(
        "'nhan-can-va-doi-nguoi-giu#d-20261218T133740Z-22');",
        "'nhan-can-va-doi-nguoi-giu#d-20261218T133740Z-22'),\n  ('app.ham_thu_ba', 'quy_hang_identity', 'nhan-can-va-doi-nguoi-giu#d-20261218T133740Z-22');",
      ),
  },
  {
    name: "số đếm khác cặp (dang-nhap 32 → 33)",
    file: "tests/db/dang-nhap.db.test.ts",
    edit: (t) => t.replace("checkIdentityRoleNarrow(w)).toBe(32)", "checkIdentityRoleNarrow(w)).toBe(33)"),
  },
  {
    name: "dòng cũ sửa ngoài cặp trong vùng được miễn (bang-quyen-api, xoá căn version 1 → 2)",
    file: "tests/db/bang-quyen-api.db.test.ts",
    edit: (t) =>
      t.replace(
        '`${ORIGIN}/api/v1/listings/${NO_LISTING}`, "DELETE", { version: 1 }',
        '`${ORIGIN}/api/v1/listings/${NO_LISTING}`, "DELETE", { version: 2 }',
      ),
  },
  {
    name: "expect cũ sửa (bang-quyen-api, r.total)",
    file: "tests/db/bang-quyen-api.db.test.ts",
    edit: (t) => t.replace("expect(r.total).toBe(API_CELLS);", "expect(r.total).toBeGreaterThan(0);"),
  },
  {
    name: "cửa khác của 18c nhận recipient-locked (go-thanh-vien-scene)",
    file: "tests/db/go-thanh-vien-scene.ts",
    edit: (t) =>
      t.replace('    "nạp tệp (người giữ của lần nạp)": {\n', '    "nạp tệp (người giữ của lần nạp)": {\n      refusedAs: "app recipient-locked",\n'),
  },
];
let registryOk = true;
for (const c of registryControls) {
  const reds = controlNow(at, c.file, c.edit);
  const ok = reds.length > 0;
  registryOk &&= ok;
  console.log(`đối chứng âm (${c.name}): ${ok ? "đỏ đúng" : "KHÔNG đỏ"}`);
  for (const m of reds) console.log(`  ${m}`);
}

// The case reader (before round 5, rule 44): a line goes under the case that holds it in the syntax tree. Each control
// must name the case below, word for word.
const mapperControls = [
  {
    name: "tên ca xuống dòng sau «test(»",
    file: "tests/e2e-db/app-shell-verve.spec.ts",
    edit: (t) => t.replace("    const { email, names } = await admin(info, 1);\n    await signIn(page, email, names[0]!);",
      "    const { email, names } = await admin(info, 2);\n    await signIn(page, email, names[0]!);"),
    want: "tests/e2e-db/app-shell-verve.spec.ts › signed in, the account menu shows name and a long email whole, the company, the looks and sign-out",
  },
  {
    name: "dòng thêm vào mã cũ ngoài ca, sau một ca mới có hàm phụ «=> { … };»",
    file: "tests/ci-db-chia-phan.test.ts",
    edit: (t) =>
      t
        .replace('    expect(r.calls).toEqual([]);\n  });\n});\n\nconst BROWSER = [\n',
          '    expect(r.calls).toEqual([]);\n  });\n\n  it("ca-moi", () => {\n    const f = () => {\n      return 1;\n    };\n    expect(f()).toBe(1);\n  });\n});\n\nconst BROWSER = [\n')
        .replace("const BROWSER = [\n", 'const BROWSER = [\n  "dong-them-ngoai-ca",\n'),
    want: "tests/ci-db-chia-phan.test.ts › (ngoài ca)",
  },
];
let mapperOk = true;
for (const c of mapperControls) {
  const reds = controlNow(at, c.file, c.edit, true);
  const ok = reds.includes(`chi-mot-ky-vong: ${c.want} đổi ngoài hợp đồng`);
  mapperOk &&= ok;
  console.log(`đối chứng âm (${c.name}): ${ok ? "đỏ đúng" : "KHÔNG đỏ đúng ca"}`);
  for (const m of reds) console.log(`  ${m}`);
}
// A removed «--n;» reads «---n;» in a hunk: it is a removed line, not a diff head.
const dash = changedLines("--- a/f\n+++ b/f\n@@ -3 +2,0 @@\n---n;\n");
const dashOk = dash.removed.length === 1 && dash.removed[0].text === "--n;" && dash.removed[0].at === 3;
mapperOk &&= dashOk;
console.log(`đối chứng (dòng bỏ bắt đầu bằng «--»): ${dashOk ? "đọc đúng" : "KHÔNG đọc"}`);

if (!positiveOk || !negativeOk || !registryOk || !mapperOk) exit = 2;

const reds = realRun(at);
console.log(`lượt thật từ ${at.slice(0, 9)}: ${reds.length === 0 ? "xanh" : `${reds.length} ca đỏ`}`);
for (const m of reds) console.log(m);
console.log("ghi chú: src/modules/identity/permission-table.test.ts nằm ngoài tests/**, bước soát này không đọc nó.");
if (exit === 0 && reds.length > 0) exit = 1;
process.exit(exit);

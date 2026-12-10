#!/usr/bin/env node
// E7 (AC-6): the three edited test files lose no `expect`, and the two narrow-role tests gain only what route A allows —
// admin_events with SELECT and INSERT, no UPDATE or DELETE, no other table — plus the identity function count that the
// two log functions of migration 032 raise (14 → 16, row 19a Hỏi-8).
//
//   node _acceptance/sua-sau-gop-19a/rang/diff-bai.mjs            → one «diff-bai: <file> đạt» per file, exit 0
//   node _acceptance/sua-sau-gop-19a/rang/diff-bai.mjs --tu-thu <ca>
//       runs the same rules on a broken copy of the diff; each case exits 1 with its message:
//       mat-expect   one `expect` line dropped                 → «diff-bai: mất expect»
//       cap-la       UPDATE added on admin_events              → «diff-bai: ô lạ»
//       bang-la      another table added to the identity list  → «diff-bai: ô lạ»
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const FILES = {
  settings: "tests/e2e-db/mot-cho-cai-dat.spec.ts",
  login: "tests/db/dang-nhap.db.test.ts",
  invite: "tests/db/moi-nguoi.db.test.ts",
};
const ALLOWED = {
  admin_events: ["INSERT", "SELECT"],
  companies: ["SELECT"],
  company_members: ["INSERT", "SELECT", "UPDATE"],
};

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 26 });
const base = git("merge-base", "HEAD", "origin/main").trim();
const at = (rev, f) => {
  try {
    return git("show", `${rev}:${f}`);
  } catch {
    return "";
  }
};
const added = (f) =>
  git("diff", "-U0", base, "--", f)
    .split("\n")
    .filter((l) => l.startsWith("+") && !l.startsWith("+++"))
    .map((l) => l.slice(1));

const expects = (s) => (s.match(/\bexpect\(/g) ?? []).length;

function check(file, before, after, plus) {
  if (expects(after) < expects(before)) return "diff-bai: mất expect";
  for (const line of plus) {
    // An identity grant written as "table:PRIV" (moi-nguoi) or a map entry `table: ["PRIV", …]` (dang-nhap).
    for (const m of line.matchAll(/"([a-z_]+):(SELECT|INSERT|UPDATE|DELETE)"/g)) {
      if (!ALLOWED[m[1]]?.includes(m[2])) return "diff-bai: ô lạ";
    }
    const entry = line.match(/^\s*([a-z_]+): \[([^\]]*)\]/);
    if (entry) {
      const privs = [...entry[2].matchAll(/"([A-Z]+)"/g)].map((x) => x[1]);
      if (!ALLOWED[entry[1]] || privs.some((p) => !ALLOWED[entry[1]].includes(p))) return "diff-bai: ô lạ";
    }
    if (/admin_events/.test(line) && /\b(UPDATE|DELETE)\b/.test(line)) return "diff-bai: ô lạ";
    // The function count may only move to 16: the two log functions of 032.
    const count = line.match(/checkIdentityRoleNarrow\(w\)\)\.toBe\((\d+)\)/);
    if (count && count[1] !== "16") return "diff-bai: ô lạ";
  }
  return null;
}

// The working tree, not HEAD, so the check runs before the commit too.
const real = Object.values(FILES).map((f) => ({ f, before: at(base, f), after: readFileSync(f, "utf8"), plus: added(f) }));

const tuThu = process.argv.indexOf("--tu-thu");
if (tuThu !== -1) {
  const ca = process.argv[tuThu + 1];
  const login = real.find((r) => r.f === FILES.login);
  const invite = real.find((r) => r.f === FILES.invite);
  let broken;
  if (ca === "mat-expect") {
    const lines = login.after.split("\n");
    lines.splice(
      lines.findIndex((l) => /\bexpect\(/.test(l)),
      1,
    );
    broken = { ...login, after: lines.join("\n") };
  } else if (ca === "cap-la") {
    broken = { ...login, plus: [...login.plus, '    admin_events: ["INSERT", "SELECT", "UPDATE"],'] };
  } else if (ca === "bang-la") {
    broken = { ...invite, plus: [...invite.plus, '      "agreements:SELECT",'] };
  } else {
    console.error("diff-bai: --tu-thu cần một ca: mat-expect | cap-la | bang-la");
    process.exit(2);
  }
  const msg = check(broken.f, broken.before, broken.after, broken.plus);
  console.log(msg ?? `diff-bai: ${broken.f} đạt (bản phá ${ca} KHÔNG đỏ)`);
  process.exit(msg ? 1 : 0);
}

let red = false;
for (const r of real) {
  const msg = check(r.f, r.before, r.after, r.plus);
  console.log(msg ? `${msg} — ${r.f}` : `diff-bai: ${r.f} đạt`);
  if (msg) red = true;
}
process.exit(red ? 1 : 0);

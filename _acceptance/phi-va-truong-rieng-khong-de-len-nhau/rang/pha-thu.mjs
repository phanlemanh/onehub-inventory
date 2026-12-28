// The red directions of the record: each one breaks ONE thing in a copy of the code and must turn its measure red with
// the message evals.yaml pins. The repository itself is never changed.
// Usage: node _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/pha-thu.mjs [nhanh|man|E1..E8]
//   nhanh (default): units and database (make db-up DB_LANE=a2 DB_PORT=5584) · man: the browser cases of E7 · an eval: its own
//   ones, as rang/chay.sh runs them after the green side.
// Red is only what a failed assertion says in its own words: the lines of code a runner prints around it hold the pinned
// message as well, and a product that falls over stops at that place too.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

import { assertionsWith, fellOver, misread } from "./sap.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
process.chdir(ROOT);
const group = process.argv[2] ?? "nhanh";
const M = "src/modules/company-config";
const STORE = `${M}/fee-store.ts`;
const FEE_HTTP = `${M}/fee-schedule-http.ts`;
const LAYER = `${M}/store.ts`;
const CELL = `${M}/ui/layer-cell-edit.tsx`;
const DIALOG = `${M}/ui/layer-dialogs.tsx`;
const PART = `${M}/ui/fee-part.tsx`;
const NOTE = `${M}/ui/conflict-note.tsx`;
const START = "db/migrations/024_lich_su_muc_thue_phi.sql";

const db = (name) => ["npx", "vitest", "run", "-c", "vitest.db.config.ts", "tests/db/phi-truong-khong-de.db.test.ts", "-t", name];
const unit = (file) => ["npx", "vitest", "run", `${M}/ui/${file}`, "--coverage.enabled=false", "--maxWorkers=1"];
const man = (name, width = 1440) => ["npx", "playwright", "test", "-c", "playwright.db.config.ts", "tests/e2e-db/phi-truong-khong-de.spec.ts", `--project=${width}`, "-g", name, "--reporter=line"];

const NO_COMPARE = [STORE, "if (feeVersionSeen({ versions }) !== seenVersion) {", "if (seenVersion === -1) {"];
const NO_LIST = [LAYER, "!sameList(now, input.options) && !sameList(now, input.seenOptions)", "input.seenOptions === null"];
const OLD_LIST = [CELL, "body: { name: text } };\n    case \"aliases\"", 'body: { name: text, options: ["Hồ", "Phố"], seenOptions: ["Hồ", "Phố"] } };\n    case "aliases"'];

const REDS = {
  nhanh: [
    ["E1 no compare", [NO_COMPARE], db("phi-ban-cu"), "phi-ban-cu: khoản người trước thêm đã mất"],
    [
      "E1 two reads",
      [[STORE, "return run(scheduleNow);", "return run(async (c) => ({ items: viewOf(await liveRows(c)), versions: await versionsOf(c) }));"]],
      db("phi-doc-mot-ban"),
      "phi-doc-mot-ban: dấu bản không cùng lần lưu với mức",
    ],
    ["E1 the broker fee taken out is not let in again", [[STORE, "      DEFAULT_OWN_ITEM.code,\n      ...current", "      ...current"]], db("giu-ban"), "giu-ban: phí môi giới không vào lại được"],
    [
      "E2 a missing mark goes through",
      [
        [FEE_HTTP, "seenVersion: z.number().int().positive().nullable()", "seenVersion: z.any().optional()"],
        [STORE, "if (feeVersionSeen({ versions }) !== seenVersion) {", "if (seenVersion != null && feeVersionSeen({ versions }) !== seenVersion) {"],
      ],
      db("phi-thieu-dau"),
      "phi-thieu-dau: vẫn ghi",
    ],
    ["E3 a rename with the old list", [OLD_LIST, NO_LIST], db("doi-ten-giu-lua-chon"), "doi-ten-giu-lua-chon: mất lựa chọn"],
    ["E4 a rename with the old list", [OLD_LIST], unit("layer-cell-edit.test.tsx"), "rename sent a stale options list"],
    ["E4 the broker fee sent under another code", [[PART, "return code === DEFAULT_OWN_ITEM.code", "return code === undefined"]], unit("fee-part.test.tsx"), "the broker fee goes in under another code"],
    [
      "E4 the dialog sends the old list with a new name",
      [[DIALOG, "...(sameLines(draft.options, seen.options)\n      ? {}", "...(sameLines(draft.options, seen.options)\n      ? { options: [...seen.options], seenOptions: [...seen.options] }"]],
      unit("layer-screen.test.tsx"),
      "the dialog sent a stale options list",
    ],
    ["E5 no compare", [NO_LIST], db("lua-chon-ban-cu"), "lua-chon-ban-cu: mất lựa chọn người trước thêm"],
    ["E6 the row is not locked", [[LAYER, "retired_at is null for update", "retired_at is null"]], db("cung-luc"), "cung-luc: mất một phần"],
    ["E6 no compare", [NO_COMPARE], db("cung-luc"), "cung-luc: mất một phần"],
    ["E8 the same fees twice", [[STORE, "return draftIsCurrent(draft, current)", "return draft.length < 0"]], db("^fees.*bam-lai"), "bam-lai: bị báo về chính mình"],
    ["E8 the same list twice", [[LAYER, "!sameList(now, input.options) && ", ""]], db("^custom field.*bam-lai"), "bam-lai: bị báo về chính mình"],
    [
      "E8 the start taken before the lock",
      [[START, "new.valid_from := clock_timestamp();", "new.valid_from := now();"]],
      ["npx", "vitest", "run", "-c", "vitest.db.config.ts", "tests/db/lich-su-muc-thue-phi.db.test.ts", "-t", "luu-song-song"],
      "luu-song-song: thu-tu",
    ],
  ],
  man: [
    ["E7 only the general error", [[PART, "if (res.status === 409) {", "if (res.status === 1) {"]], man("fees"), "không nói người khác vừa sửa"],
    ["E7 takes the new version by itself", [[PART, "onChanged={setChanged}", 'onChanged={(now) => {\n                  setChanged(now);\n                  setLoad({ kind: "ready", view: now });\n                }}']], man("fees"), "lưu lại lần hai đã đè"],
    ["E7 sends the code of an item taken out", [[PART, "      : { ...d, source: null, defaults: null };", "      : { ...d, code, source: null, defaults: null };"]], man("fees"), "giữ bản của tôi mà không lưu được"],
    ["E7 the broker fee sent under another code", [[PART, "return code === DEFAULT_OWN_ITEM.code", "return code === undefined"]], man("fees"), "phí môi giới vào lại dưới mã khác"],
    [
      "E7 the note at the foot of the dialog, under the finger",
      [
        [DIALOG, "      {note}\n      <Row", "      <Row"],
        [DIALOG, "    </LayerForm>\n  );\n}\n\n/** A field a spelling can stand for", "      {note}\n    </LayerForm>\n  );\n}\n\n/** A field a spelling can stand for"],
      ],
      man("field", 360),
      "chạm lại đúng chỗ cũ đã chọn thay người",
    ],
    ["E7 a long list grows without a limit", [[DIALOG, 'w-full [&>textarea]:max-h-32', "w-full"]], man("long list", 360), "danh sách dài đẩy «Lưu» ra khỏi màn 360×640"],
    ["E7 the note takes a press meant for the save button", [[NOTE, "if (performance.now() < quietUntil.current) {", "if (quietUntil.current < 0) {"]], man("hurried", 360), "bấm vội đã chọn thay người"],
    ["E7 the note stays under the bar of a phone", [[NOTE, 'note.current?.scrollIntoView?.({ block: "nearest" })', "undefined"]], man("many fees", 360), "câu báo khuất dưới thanh dưới"],
  ],
};
const all = Object.values(REDS).flat();
const chosen = REDS[group] ?? all.filter(([name]) => /^E\d$/.test(group) && name.startsWith(`${group} `));
if (chosen.length === 0) {
  console.error(`no red direction for: ${group}`);
  process.exit(2);
}
/** The part of a run's output that tells its failures: vitest's list of failed tests, or playwright's first failure on. As row ZL-4. */
function failures(out) {
  const plain = stripVTControlCharacters(out);
  const start = plain.search(/^.*⎯ Failed (?:Tests|Suites) |^ +1\) \[/m);
  // Playwright sets a failure in by four spaces, the signs of a difference with it.
  return start < 0 ? "" : plain.slice(start).replace(/^ {4}/gm, "");
}

const wrong = misread();
if (wrong.length > 0) {
  console.error(`DO-HONG: sap.ts no longer tells a refusal from a crash: ${wrong[0]}`);
  process.exit(2);
}

const copy = mkdtempSync(join(tmpdir(), "khong-de-"));
process.on("exit", () => rmSync(copy, { recursive: true, force: true }));
const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1 << 28 })
  .split("\0")
  .filter((f) => /^(src|tests|ontology|design|tools|db|public)\/|^[^/]+$/.test(f) && existsSync(f));
for (const f of files) {
  mkdirSync(dirname(join(copy, f)), { recursive: true });
  cpSync(f, join(copy, f));
}
// Turbopack does not follow a linked node_modules: the browser group clones it (macOS, copy on write).
const modules = realpathSync("node_modules");
if (chosen.some(([, , [, tool]]) => tool === "playwright")) {
  execFileSync("cp", ["-cR", modules, join(copy, "node_modules")]);
  // The browser suite asks git whether a test wrote into a record, so the copy is a repository of its own.
  execFileSync("git", ["init", "-q"], { cwd: copy });
} else symlinkSync(modules, join(copy, "node_modules"));

const env = { ...process.env, NO_COLOR: "1", DATABASE_URL: "", ANTHROPIC_API_KEY: "", DB_LANE: process.env.DB_LANE ?? "a2", DB_PORT: process.env.DB_PORT ?? "5584" };
let bad = 0;
for (const [name, edits, [cmd, ...args], message] of chosen) {
  let ready = true;
  for (const [file, from, to] of edits) {
    const text = readFileSync(join(copy, file), "utf8");
    if (text.split(from).length !== 2) {
      console.log(`HONG · ${name}: the text to break is not in ${file} exactly once`);
      ready = false;
      break;
    }
    writeFileSync(join(copy, file), text.replace(from, () => to));
  }
  if (ready) {
    const r = spawnSync(cmd, args, { cwd: copy, env, encoding: "utf8", maxBuffer: 1 << 28 });
    const out = `${r.stdout}${r.stderr}`;
    const said = assertionsWith(failures(out), message);
    const fell = said.map(fellOver).find(Boolean) ?? /the product fell over: \d+/.exec(out)?.[0];
    ready = r.status !== 0 && said.length > 0 && !fell;
    const why = fell ? `THE PRODUCT FELL OVER: ${fell}` : `exit ${r.status}, no assertion says «${message}»`;
    console.log(ready ? `DO DUNG · ${name} · «${message}»` : `HONG · ${name}: ${why}\n${out.slice(-900)}`);
  }
  if (!ready) bad += 1;
  for (const [file] of edits) cpSync(file, join(copy, file));
}
console.log(`${chosen.length - bad}/${chosen.length} red directions seen`);
process.exit(bad ? 1 : 0);

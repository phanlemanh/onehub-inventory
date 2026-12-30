#!/usr/bin/env node
// Break runs of trang-cu-khong-ghi-nham: `node pha.mjs may-chu | trinh-duyet`, or `vua` to ask only whether each break still fits
// the code. Works on a copy of the tree in the system's temporary folder, removed at the end. Exit 0 only when every break turned
// its check red with every pinned text, said by a failed assertion. Lane Postgres: DB_LANE, DB_PORT.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const I = "src/modules/identity";
const DOOR = `${I}/action-door.ts`;
const COMPARED = '    if (req && writesForAnother(req, ctx)) return "unauthenticated";\n';
const RIGHTS = '    const scope = await requireAction({ pool }, ctx, action);\n    if (scope === null) return "forbidden";\n';
const OWN = '      if (writesForAnother(req, ctx)) return error("unauthenticated");\n';
const BEFORE = "a mark of the company before answered";

const INBOX = "src/modules/messaging/inbox-http.ts";
const doors = ["npx", "vitest", "run", "-c", "vitest.db.config.ts", "tests/db/trang-cu-cua-ghi.db.test.ts"];
const inbox = ["npx", "vitest", "run", "-c", "vitest.db.config.ts", "tests/db/trang-cu-hop-thu.db.test.ts"];
const frame = ["npx", "vitest", "run", "--coverage.enabled=false", "tests/trang-cu-khung.test.tsx", "tests/trang-cu-khung-gan-dau.test.ts"];
const tabs = ["bash", "tests/e2e-ban-dung/chay.sh", "--project=1440", "--retries=0", "-g", "sang sàn khác: gõ sau khi đổi"];
const settings = ["bash", "tests/e2e-ban-dung/chay.sh", "--project=1440", "--retries=0", "-g", "đổi sàn ngay trên trang ở màn cài đặt"];
const ALL_THREE = "TRANG-CU HONG: thêm khách, thêm căn, ngắt Zalo";

/** [which run, what is broken, the texts its red has to say, the edits [file, from, to], the check]. */
const BREAKS = [
  ["may-chu", "the shared door compares nothing", [`POST contacts: ${BEFORE}`, `POST listings: ${BEFORE}`, `POST messaging/channel/disconnect: ${BEFORE}`], [[DOOR, COMPARED, ""]], doors],
  ["may-chu", "the door of members compares nothing", [`PUT members/[id]/roles: ${BEFORE}`], [[`${I}/members-http.ts`, OWN, ""]], doors],
  ["may-chu", "the door of hand-overs compares nothing", [`POST handovers: ${BEFORE}`], [[`${I}/handover-http.ts`, OWN, ""]], doors],
  ["may-chu", "only the company is compared", ["a mark of the person before, same company answered"], [[`${I}/tab-owner.ts`, "drawnFor !== tabOwner(userId, companyId)", 'drawnFor.split(" ")[1] !== tabOwner(userId, companyId).split(" ")[1]']], doors],
  ["may-chu", "the rights are asked first", ["POST messaging/channel/disconnect: expected 403 to be 401"], [[DOOR, COMPARED + RIGHTS, RIGHTS + COMPARED]], doors],
  ["may-chu", "the inbox goes by the ordinary door", ["POST messaging/find: a mark of the company before answered 401, not 409"], [["src/modules/messaging/server.ts", "  door: actionDoorForAnyTab,\n  withCompany,\n  replies: ()", "  door: actionDoor,\n  withCompany,\n  replies: ()"]], inbox],
  ["may-chu", "the inbox compares nothing", [`POST messaging/find: ${BEFORE}`, "POST messaging/conversations/[id]/messages: a refused write changed", "POST messaging/conversations/[id]/unlock: a refused write changed"], [[INBOX, "    return refused(ANOTHER_OWNER);\n", "    void 0;\n"]], inbox],
  ["may-chu", "a frame that knows of nobody sends no mark", ["expected [ null, null ] to deeply equal [ 'nobody', 'nobody' ]"], [[`${I}/tab-calls.ts`, "drawnFor = owner || NOBODYS;", "drawnFor = owner || null;"]], frame],
  ["may-chu", "the frame marks nothing", ["expected [ null, null, null, null ]"], [["src/app/(app)/tab-owner-calls.tsx", "    markWrites();\n", ""]], frame],
  ["may-chu", "a photo goes up without the mark", ["expected {} to deeply equal { 'x-tab-owner': 'person-a company-a' }"], [["src/modules/listings/ui/photos/source.ts", "if (mark !== null) request.setRequestHeader(TAB_OWNER, mark);", ""]], frame],
  ["may-chu", "the layout does not draw the mark", ["marks drawn by the frame: expected [] to deeply equal [ 'u1 san-a' ]"], [["src/app/(app)/layout.tsx", "      <TabOwnerCalls owner={owner} />\n", ""]], frame],
  ["may-chu", "the screens stay for another owner", ["the key over the screens: expected null to be 'u1 san-a'"], [["src/app/(app)/layout.tsx", "<Fragment key={owner}>", "<Fragment>"]], frame],
  ["trinh-duyet", "the shared door compares nothing", [ALL_THREE], [[DOOR, COMPARED, ""]], tabs],
  ["trinh-duyet", "the frame marks nothing", [ALL_THREE], [["src/app/(app)/tab-owner-calls.tsx", "    markWrites();\n", ""]], tabs],
  ["trinh-duyet", "the screens stay for another owner", ["[Tên] Zalo sàn mới"], [["src/app/(app)/layout.tsx", "<Fragment key={owner}>", "<Fragment>"]], settings],
];

/** The file with the break in it; words that stand nowhere, or twice, break nothing and are an error. */
function broken(whole, [file, from, to]) {
  const places = whole.split(from).length - 1;
  if (places !== 1) throw new Error(`the break fits ${places} places of ${file}`);
  return whole.replace(from, () => to);
}

// Each edit is written from the whole file: a second one in the same file would undo the first, and break nothing.
for (const [, name, , edits] of BREAKS)
  if (new Set(edits.map(([file]) => file)).size !== edits.length) throw new Error(`${name}: two edits in one file`);

const which = process.argv[2] ?? "";
if (which === "vua") {
  let bad = 0;
  for (const [, name, , edits] of BREAKS)
    for (const edit of edits)
      try {
        broken(readFileSync(join(ROOT, edit[0]), "utf8"), edit);
      } catch (error) {
        bad += 1;
        console.error(`${name}: ${error.message}`);
      }
  console.log(`${BREAKS.length - bad}/${BREAKS.length} breaks fit the code`);
  process.exit(bad === 0 ? 0 : 1);
}
const breaks = BREAKS.filter(([of]) => of === which);
if (breaks.length === 0) {
  console.error("usage: pha.mjs vua | may-chu | trinh-duyet");
  process.exit(2);
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** The tracked files and the new ones as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "trang-cu-pha-")));
  const files = sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  if (files.status !== 0) throw new Error(files.out);
  for (const rel of files.out.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // Never `.cache`: another run beside this one may be clearing it, and the copy would stop on a file that is gone.
  mkdirSync(join(dir, "node_modules"));
  const packages = readdirSync(join(ROOT, "node_modules")).filter((name) => name !== ".cache");
  const clone = sh("cp", ["-cR", ...packages.map((name) => join(ROOT, "node_modules", name)), join(dir, "node_modules")]);
  if (clone.status !== 0) throw new Error(clone.out);
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  const init = sh("git", ["init", "-q", dir]);
  if (init.status !== 0) throw new Error(init.out);
  return dir;
}

/** What the failed assertions say: vitest's list of failed tests, or playwright's first failure on. */
function failures(out) {
  const start = out.search(/^.*⎯ Failed (?:Tests|Suites) |^ +1\) \[/m);
  return start < 0 ? "" : out.slice(start);
}

let dir;
let ok = true;
try {
  dir = workingCopy();
  const env = { ...process.env, INIT_CWD: dir, PWD: dir, NO_COLOR: "1" };
  for (const [, name, want, edits, [cmd, ...args]] of breaks) {
    const wholes = edits.map((edit) => [join(dir, edit[0]), readFileSync(join(dir, edit[0]), "utf8"), edit]);
    for (const [path, whole, edit] of wholes) writeFileSync(path, broken(whole, edit));
    const r = sh(cmd, args, { cwd: dir, env });
    const said = failures(r.out);
    const missing = want.filter((text) => !said.includes(text));
    if (r.status !== 0 && missing.length === 0) console.log(`${name}: red with «${want.join("», «")}»`);
    else {
      ok = false;
      console.error(`${name}: ${r.status === 0 ? "STAYED GREEN" : `red without «${missing.join("», «")}»`}`);
      console.error(r.out.split("\n").slice(-80).join("\n"));
    }
    for (const [path, whole] of wholes) writeFileSync(path, whole);
  }
} catch (error) {
  ok = false;
  console.error(error instanceof Error ? error.message : String(error));
} finally {
  if (dir) rmSync(dir, { recursive: true, force: true });
}
process.exit(ok ? 0 : 1);

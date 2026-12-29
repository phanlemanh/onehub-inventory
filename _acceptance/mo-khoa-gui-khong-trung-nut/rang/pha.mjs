#!/usr/bin/env node
// The red side of the measures: `node pha.mjs don-vi | khoa-lai | may-chu | trinh-duyet | vua`. Each break changes the product in a copy of the tree, in the
// system's temporary folder, and runs the cases that guard against it. Each of those must turn red with the sentence pinned here, read
// from the error that was thrown and not from the code around it. The working tree is never touched; the copy goes at the end.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const DIALOG = "src/components/candidate/form-dialog.tsx";
const UNLOCK = "src/modules/messaging/ui/inbox/unlock.tsx";
const NOTICE = "src/modules/messaging/ui/inbox/notice.tsx";
const STORE = "src/modules/messaging/conversation-store.ts";
const OVER = "stands where «Mở khoá gửi» stood";
const UNDER = "reaches under «Đóng»";
const PLACE = "never stands where the one that opens stood";
const WRITTEN = "a call nobody made is written down";
const AGAIN = "a late second tap at the place of the first writes nothing";
const CLOSING = "does not come up where «Đóng» stood";

const ROW = '<div className="flex gap-2">';
const BELOW = '"flex max-sm:basis-full"';
const STACKED = [UNLOCK, "        sideBySide\n", ""];
const AT_THE_END = [UNLOCK, BELOW, '"contents"'];
const NO_ROOM = [UNLOCK, 'step.is === "reading" ? "room" : card === null', "card === null"];
const EVERY = [DIALOG, "sideBySide = false,", "sideBySide = true,"];

/**
 * `edits`: file, what stands there, what stands there instead. `red`: the names of the cases that must turn red, by a part of them, how
 * many there are, and the sentence each one says.
 */
const BREAKS = {
  "trinh-duyet": [
    { name: "as row ZL-3 had it: the opener at the end, one button above the other", edits: [STACKED, AT_THE_END], red: [[PLACE, 3, OVER], [AGAIN, 3, WRITTEN]] },
    { name: "one button above the other", edits: [STACKED], red: [[PLACE, 3, OVER]] },
    { name: "the opener stays at the end of its line", edits: [AT_THE_END], red: [[PLACE, 3, OVER]] },
    { name: "the sides are swapped on a phone", edits: [[DIALOG, ROW, '<div className="flex flex-row-reverse gap-2 sm:flex-row">']], red: [[PLACE, 3, OVER], [CLOSING, 4, UNDER]] },
    { name: "no room is kept while the number is read", edits: [NO_ROOM], red: [[CLOSING, 4, UNDER]] },
    { name: "the button that confirms goes left on a wide screen", edits: [[DIALOG, ROW, '<div className="flex flex-row-reverse gap-2 max-sm:flex-row">']], red: [["a wide screen keeps", 4, "left the right side of a wide screen"]] },
    { name: "the opener goes under the sentence on a wide screen too", edits: [[UNLOCK, BELOW, '"flex basis-full"']], red: [["a wide screen keeps", 4, "left the end of its line on a wide screen"]] },
    { name: "the button of every notice goes under its sentence", edits: [[NOTICE, "      {action}\n", '      <span className="basis-full">{action}</span>\n']], red: [["another notice of the inbox keeps", 1, "went under its sentence"]] },
    { name: "both buttons give way alike", edits: [[DIALOG, "flex shrink-99 grow basis-36", "flex grow basis-36"]], red: [[PLACE, 3, "takes two lines"]] },
    { name: "large words may not break over lines", edits: [[DIALOG, "min-w-0 grow basis-36 flex-col *:h-auto *:min-h-8 *:whitespace-normal", "grow basis-36 flex-col"]], red: [["neither button is cut off", 2, "large words push a button out"]] },
    { name: "the opener stands under the words of the sentence, not under its picture", edits: [[UNLOCK, BELOW, '"flex max-sm:basis-full max-sm:ps-6"']], red: [["neither button is cut off", 2, "reaches over the side of «Mở khoá gửi»"]] },
    { name: "every dialog gets the new places", edits: [EVERY], red: [["another dialog on a phone keeps", 1, "the buttons of another dialog changed places"]] },
  ],
  "don-vi": [
    { name: "no room is kept while the number is read", edits: [NO_ROOM], red: [["nothing can be confirmed while the card is on its way", 1, "«Đóng» moves as the number comes"]] },
    { name: "every dialog gets the new places", edits: [EVERY], red: [["a dialog that does not ask for the room keeps the buttons of before", 1, "another dialog lost the place of its buttons"]] },
    { name: "every hidden button keeps its room", edits: [[DIALOG, '!refused && hideSubmit === "room"', "!refused && hideSubmit"]], red: [["a dialog that does not ask for the room keeps the buttons of before", 1, "a room nobody asked for"]] },
    { name: "the room stays though no button will come", edits: [[UNLOCK, '"room" : card === null}', '"room" : card === null && "room"}']], red: [["the card answers", 5, "room kept for a button that will not come"]] },
  ],
  "khoa-lai": [
    { name: "what a colleague did is said only as long as it is so", edits: [[UNLOCK, "  if (open && !offered && !busy && read.is !== \"over\") setStep(over(UNLOCK_COPY.changed));\n  const step = read;", "  const step = offered || busy || read.is === \"over\" ? read : over(UNLOCK_COPY.changed);"]], red: [["locked once more meanwhile", 2, "came up over «Đóng»"]] },
  ],
  // Asks for the Postgres of the lane, as E9 brings it up.
  "may-chu": [
    { name: "the door of a conversation gives the numbers of the owner as well", edits: [[STORE, "    id: talk.id,\n    contactId,\n    name: who.name,\n", "    id: talk.id,\n    contactId,\n    ...{ numbers: contactId ? await readContactPhones(client, contactId) : [] },\n    name: who.name,\n"]], red: [["no door gives a whole number", 1, "inbox.read gave LA a whole number"]] },
    // The case asks whoever keeps the unit first and stops at its first error: this one answers them right, so that the lead is asked too.
    { name: "the door gives them to whoever keeps no unit of the owner", edits: [[STORE, "    id: talk.id,\n    contactId,\n    name: who.name,\n", "    id: talk.id,\n    contactId,\n    ...{ numbers: contactId && (await readMyUnits(client, contactId)).length === 0 ? await readContactPhones(client, contactId) : [] },\n    name: who.name,\n"]], red: [["no door gives a whole number", 1, "inbox.open gave TL a whole number"]] },
  ],
};

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}
function must(cmd, args) {
  const r = sh(cmd, args);
  if (r.status !== 0) throw new Error(`${cmd} ${args[0]}: ${r.out}`);
  return r.out;
}
/** The files with the break in them, by name; an edit that fits nowhere, or in two places, is an error. */
function broken(dir, { name, edits }) {
  const files = new Map();
  for (const [file, from, to] of edits) {
    const text = files.get(file) ?? readFileSync(join(dir, file), "utf8");
    const n = text.split(from).length - 1;
    if (n !== 1) throw new Error(`${name}: «${from.trim()}» stands ${n} times in ${file}, not once`);
    files.set(file, text.replace(from, () => to));
  }
  return files;
}
/** The files as they stand, with the packages cloned in (copy on write, no space taken). */
function workingCopy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "mo-khoa-pha-")));
  const files = must("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"]);
  for (const rel of files.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  const packages = readdirSync(join(ROOT, "node_modules")).filter((name) => name !== ".cache");
  mkdirSync(join(dir, "node_modules"));
  must("cp", ["-cR", ...packages.map((name) => join(ROOT, "node_modules", name)), join(dir, "node_modules")]);
  must("git", ["init", "-q", dir]);
  return dir;
}

/** Every case that ran: its name → whether it is red, and the error that was thrown. */
function run(dir, group, only) {
  const json = join(dir, "ket-qua.json");
  rmSync(json, { force: true });
  const env = { ...process.env, NO_COLOR: "1", DATABASE_URL: "", PLAYWRIGHT_JSON_OUTPUT_NAME: json, INIT_CWD: dir, PWD: dir };
  for (const name of ["E2E_RUN", "E2E_PORT", "MO_KHOA_ANH"]) delete env[name];
  const pattern = only.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const args =
    group === "may-chu"
      ? ["vitest", "run", "-c", "vitest.db.config.ts", "tests/db/giao-cua-tra-loi.db.test.ts", "-t", pattern, "--reporter=json", `--outputFile=${json}`]
      : group !== "trinh-duyet"
      ? ["vitest", "run", "tests/form-dialog.test.tsx", "src/modules/messaging/ui/inbox/unlock.test.tsx", "--coverage.enabled=false", "--maxWorkers=1", "--reporter=json", `--outputFile=${json}`]
      : ["playwright", "test", "tests/e2e/mo-khoa-cho-bam.spec.ts", "--project=360", "--retries=0", "--reporter=json", "-g", pattern];
  const { out } = sh("npx", args, { cwd: dir, env });
  if (!existsSync(json)) throw new Error(`no report: ${out.slice(-1500)}`);
  const got = JSON.parse(readFileSync(json, "utf8"));
  const cases = new Map();
  for (const file of got.testResults ?? [])
    for (const t of file.assertionResults) if (t.status !== "skipped") cases.set(t.title, { red: t.status === "failed", says: (t.failureMessages ?? []).join("\n") });
  const walk = (suite) => {
    for (const s of suite.specs ?? [])
      for (const t of s.tests) {
        const last = t.results.at(-1);
        if (last && last.status !== "skipped") cases.set(s.title, { red: last.status !== "passed", says: (last.errors ?? []).map((e) => e.message).join("\n") });
      }
    for (const inner of suite.suites ?? []) walk(inner);
  };
  for (const s of got.suites ?? []) walk(s);
  return cases;
}
/** What was thrown, before the picture of the code that follows it. */
const thrown = (text) => text.split(/\n\s+at |\n\s*>?\s*\d+ \|/)[0];

const group = process.argv[2];
if (group === "vua") {
  const all = Object.values(BREAKS).flat();
  for (const b of all) broken(ROOT, b);
  console.log(`${all.length} breaks fit the code that runs`);
  process.exit(0);
}
if (!BREAKS[group]) {
  console.error("usage: pha.mjs don-vi | khoa-lai | may-chu | trinh-duyet | vua");
  process.exit(2);
}
let failed = 0;
const say = (good, line) => {
  if (!good) failed += 1;
  console.log(`${good ? "ok  " : "BAD "} ${line}`);
};
const dir = workingCopy();
try {
  for (const b of BREAKS[group]) {
    const files = broken(dir, b);
    const whole = [...files.keys()].map((file) => [file, readFileSync(join(dir, file), "utf8")]);
    for (const [file, text] of files) writeFileSync(join(dir, file), text);
    const cases = run(dir, group, b.red.map(([part]) => part));
    for (const [part, count, want] of b.red) {
      const hit = [...cases].filter(([name]) => name.includes(part));
      say(hit.length === count, `${b.name}: ${hit.length} of ${count} cases ran for «${part}»`);
      for (const [name, c] of hit) {
        const said = thrown(c.says);
        say(c.red && said.includes(want), `${b.name} · ${name}: ${c.red ? "red" : "STAYED GREEN"} — ${said.split("\n")[0].slice(0, 170)}`);
      }
    }
    for (const [file, text] of whole) writeFileSync(join(dir, file), text);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(failed === 0 ? `${group}: ${BREAKS[group].length} breaks, each red with its own sentence` : `${group}: ${failed} wrong`);
process.exit(failed === 0 ? 0 : 1);

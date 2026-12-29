// The red direction of the record mot-hop-doi-nguoi-giu. In a throwaway worktree of HEAD the group runs as it is: the number of
// cases named here, all green. Then once per break: every case the break aims at must turn red at its pinned sentence, and every
// other case that ran with it must stay green. The tree being graded is never touched.
//   node _acceptance/mot-hop-doi-nguoi-giu/rang/pha.mjs <E1|E2>
//   node _acceptance/mot-hop-doi-nguoi-giu/rang/pha.mjs soat   only checks that every break finds its place; runs nothing
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "mot-hop-doi-nguoi-giu";
const STORE = "src/modules/listings/ui/record-parts/box-target.ts";
const COPY = "src/modules/messaging/ui/reply/copy.ts";
const KEEPER = "src/modules/listings/ui/record-parts/keeper-change.tsx";
const BLOCK = "src/modules/messaging/ui/reply/reply-block.tsx";

const GROUPS = {
  E1: {
    files: [
      "tests/mot-hop-doi-nguoi-giu.test.tsx",
      "src/modules/listings/ui/record-parts/keeper-change.test.tsx",
      "tests/goi-y-tra-loi-hop-thu.test.tsx",
      "tests/goi-y-tra-loi-khoi.test.tsx",
    ],
    grep: "the one place that draws the box|the box |changeWords|who sees the box|under a message while a call is open|a unit that was removed has no name",
    cases: 27,
  },
  E2: { spec: `tests/e2e-db/${SLUG}.spec.ts`, grep: ".", cases: 12 },
};

const swap = (from, to) => (text) => {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`«${from.trim().slice(0, 60)}» occurs ${n} times, not once`);
  return text.replace(from, () => to);
};
/** Every place that stands draws the box: the code before this record. */
const everyPlace = swap("() => (drawer === place ? target : null),", "() => target,");
/** The box is opened and no place is told to draw it. */
const noPlace = swap("drawer = [...places.keys()].at(-1);", "drawer = {};");
/** The place that came first has it: the owner's words, under the record. */
const firstPlace = swap("drawer = [...places.keys()].at(-1);", "drawer = [...places.keys()].at(0);");
const sameWords = swap("line.unitCode ? \"Đã ghi cho \" : `Đã ghi cho một ${NOUN} đã xoá`,", '"Đã ghi cho ",');
const deadLink = swap("        {unit ? (\n", "        {unit !== undefined ? (\n");
/** The record tells in its own way, whatever screen stands around it. */
const ownWords = swap("own ?? lastAround() ?? notifyResult", "own ?? notifyResult");
const NAMED = "a unit of the company before is named";
const TWICE = "the box stands more than once";

const LAST = [/is the place that came last/, "the box is drawn more than once, or not at all"];
const STAYS = [/stays where it was opened/, "the box moved to the place that came"];
const KEEPS = [/stays open when a place/, "the box went with a place it was not in"];

const BESIDE = [/while the record beside the conversation draws the box/, "not one box"];

const BREAKS = [
  { for: "E1", name: "mọi nơi cùng vẽ hộp, như trước hàng", file: STORE, edit: everyPlace, red: [LAST, STAYS, KEEPS, [/its record stands there/, "not one box"], BESIDE] },
  { for: "E1", name: "nơi tới trước vẽ hộp", file: STORE, edit: firstPlace,
    red: [LAST, KEEPS, [/goes with its place/, "the box of a record that was left stands in another place"]] },
  { for: "E1", name: "không nơi nào vẽ hộp", file: STORE, edit: noPlace,
    red: [LAST, STAYS, KEEPS, [/while a call is open beside it/, "not one box"], BESIDE, [/the box that changes the keeper/, "no box came up"],
      [/^the box /, "Unable to find an element with the text"]] },
  { for: "E1", name: "căn đã xoá: lời như căn còn đó", file: COPY, edit: sameWords, red: [[/a unit that was removed/, "the removed unit is not said"]] },
  { for: "E1", name: "căn đã xoá: vẫn còn đường dẫn", file: BLOCK, edit: deadLink, red: [[/a unit that was removed/, "a way to a record nobody can open"]] },
  { for: "E1", name: "câu báo của hồ sơ không qua lớp chặn của Hộp thư", file: KEEPER, edit: ownWords, red: [[/draws the box .*in another company by then/, NAMED]] },
  { for: "E2", name: "câu báo của hồ sơ không qua lớp chặn của Hộp thư", file: KEEPER, edit: ownWords, only: "^(hộp thư: sang công ty|bảng hàng 1440)",
    red: [[/^hộp thư: sang công ty/, NAMED]] },
  { for: "E2", name: "mọi nơi cùng vẽ hộp, như trước hàng", file: STORE, edit: everyPlace, only: "^(hộp thư 1440|hộp thư 1024|hộp thư 768|hộp thư: nút dưới tin, khi|bảng hàng 1440|hôm nay 1440)",
    red: [[/^hộp thư (1440|1024|768)/, TWICE], [/^hộp thư: nút dưới tin, khi/, TWICE]] },
  { for: "E2", name: "không nơi nào vẽ hộp", file: STORE, edit: noPlace, only: "^(hộp thư: nút|bảng hàng|hôm nay|dòng đã ghi)",
    red: [[/^(hộp thư: nút|bảng hàng|hôm nay)/, "no box came up"]] },
  { for: "E2", name: "căn đã xoá: vẫn còn đường dẫn", file: BLOCK, edit: deadLink, only: "^(dòng đã ghi|bảng hàng 1440)",
    red: [[/^dòng đã ghi/, "a way to a record nobody can open"]] },
];

const read = (dir, file) => readFileSync(join(dir, file), "utf8");
const which = process.argv[2];
if (which === "soat") {
  for (const b of BREAKS) if (b.edit(read(ROOT, b.file)) === read(ROOT, b.file)) throw new Error(`${b.name}: changes nothing in ${b.file}`);
  console.log(`soat: ${BREAKS.length} phép phá đều tìm thấy chỗ`);
  process.exit(0);
}
const group = GROUPS[which];
if (!group) throw new Error(`unknown group: ${which}`);

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `${which}-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
/** Runs the cases of the group and gives, for each that ran, whether it is red and what it threw. */
function run(log, grep) {
  const json = join(home, `${log}.json`);
  const args = group.spec
    ? ["playwright", "test", "-c", "playwright.db.config.ts", group.spec, "--project=1440", "--workers=1", "--retries=0", "--reporter=json"]
    : ["vitest", "run", ...group.files, "--coverage.enabled=false", "--maxWorkers=2", "-t", group.grep, "--reporter=json", `--outputFile=${json}`];
  const env = { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: json };
  // A browser case is named by its title alone; what stands before it in the search is the file and the size.
  if (group.spec && grep) args.push("-g", grep.replace(/^\^/, ""));
  const r = spawnSync("npx", args, { cwd: tree, env, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  if (!existsSync(json)) throw new Error(`no report: ${join(home, `${log}.log`)}`);
  const report = JSON.parse(readFileSync(json, "utf8"));
  const found = new Map();
  for (const file of report.testResults ?? [])
    for (const t of file.assertionResults ?? [])
      if (["passed", "failed"].includes(t.status)) found.set(t.fullName, { red: t.status === "failed", text: (t.failureMessages ?? []).join("\n") });
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1);
        if (last && last.status !== "skipped")
          found.set(spec.title, { red: last.status !== "passed", text: (last.errors ?? []).map((e) => e.message ?? "").join("\n") });
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of report.suites ?? []) walk(s);
  return found;
}

let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "đạt " : "SAI "} ${line}`);
};
// The sentence is looked for in the message that was thrown, before the picture of the code that follows it.
const thrown = (text) => text.split(/\n\s+at |\n\s+\d+ \|/)[0];
const first = (text) => thrown(text).split("\n")[0].slice(0, 170);

mkdirSync(home, { recursive: true });
git("worktree", "add", "--quiet", "--detach", tree, "HEAD");
let tried = 0;
const mine = BREAKS.filter((b) => b.for === which);
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const held = run("head");
  for (const [name, c] of held) if (c.red) say(false, `${name}: đỏ trên HEAD — ${first(c.text)}`);
  say(held.size === group.cases, `HEAD: ${held.size} ca chạy (cần ${group.cases}), ${[...held.values()].filter((c) => c.red).length} đỏ`);
  for (const [i, b] of (ok ? mine : []).entries()) {
    const was = read(tree, b.file);
    writeFileSync(join(tree, b.file), b.edit(was));
    console.log(`phép ${i + 1} · ${b.name}`);
    tried += 1;
    const got = run(`phep-${i + 1}`, b.only);
    writeFileSync(join(tree, b.file), was);
    for (const [aim] of b.red) say([...got.keys()].some((name) => aim.test(name)), `${aim}: có ca chạy tới`);
    // A control that stays green: a break that takes the whole page down is not one.
    say([...got].some(([name, c]) => !c.red && !b.red.some(([aim]) => aim.test(name))), "có ca đối chứng xanh");
    for (const [name, c] of got) {
      const want = b.red.find(([aim]) => aim.test(name))?.[1];
      if (want === undefined) {
        if (c.red) say(false, `${name}: đỏ, phải xanh — ${first(c.text)}`);
      } else say(c.red && thrown(c.text).includes(want), `${name}: ${c.red ? "đỏ" : "không đỏ, phải đỏ"} — ${first(c.text)}`);
    }
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
say(tried === mine.length, `${tried} phép phá đã chạy`);
console.log(ok ? `${which}: HEAD xanh, ${tried} phép phá đỏ đúng chỗ, đúng lời` : `${which}: KHÔNG đạt`);
process.exit(ok ? 0 : 1);

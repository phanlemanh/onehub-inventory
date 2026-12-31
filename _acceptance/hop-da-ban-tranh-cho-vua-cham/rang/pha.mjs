// The red direction of the record hop-da-ban-tranh-cho-vua-cham. In a throwaway worktree of HEAD the group runs as it is: the number
// of cases named here, all green. Then once per break: every case the break aims at must turn red at its pinned sentence, and every
// other case that ran with it must stay green. The tree being graded is never touched.
//   node _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/pha.mjs <E1|E2>
//   node _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/pha.mjs soat   only checks that every break finds its place; runs nothing
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "hop-da-ban-tranh-cho-vua-cham";
const PLACE = "src/components/candidate/away-from-press.ts";
const BOX = "src/modules/listings/ui/listing-cell-edit.tsx";
const DIALOG = "src/components/candidate/form-dialog.tsx";
const SHEET = "src/modules/listings/ui/record-parts/quick-edit.tsx";
const WIDTHS = ["360", "414", "1024", "1440"];
/** What HEAD runs: the cases that are not skipped. */
const GROUPS = {
  E1: { run: (log) => pages(log, "(phone|grid|box) · ", WIDTHS), cases: 39 },
  E2: { run: (log) => units(log), cases: 10 },
};

const swap = (from, to) => (text) => {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`«${from.trim().slice(0, 60)}» occurs ${n} times, not once`);
  return text.replace(from, () => to);
};
/** The box stands in the middle whatever was pressed: the code before this row. */
const inTheMiddle = swap('      awayFrom={asks.has("withdrawnReason") ? undefined : ask.at}\n', "");
const phoneTellsNothing = swap("statusNow, priceNow, tx), to, ...(at && { at }) });", "statusNow, priceNow, tx), to });");
const gridTellsNothing = swap("onAsk({ row: session.row, to, ...(at && { at }) });", "onAsk({ row: session.row, to });");
const measuredOnce = (text) =>
  swap('window.addEventListener("resize", place);', "")(swap('view?.addEventListener("resize", place);', "")(text));
const noRoomForAFinger = swap("const STRAY_PX = 24;", "const STRAY_PX = 0;");
const noEdge = swap("Math.min(Math.max(by, highest), lowest)", "by");
const keysCount = swap("return press.detail > 0 ?", "return press.detail >= 0 ?");
const panUnseen = swap('view?.addEventListener("scroll", place);', "");
const keyboardUnseen = swap("if (view && view.scale === 1)", "if (view && view.scale === 0)");

const everyBox = swap("{...(awayFrom\n", "{...(true\n");

const UNDER = "nút «Đổi trạng thái» nằm dưới chỗ vừa chạm";
const SOLD_AGAIN = "chạm lại chỗ cũ đã đổi trạng thái";
const NOT_TOLD = "hộp không nhận chỗ vừa chạm";
const CONTROL = "box · control";
const BREAKS = [
  { for: "E1", name: "hộp đứng giữa màn, như trước hàng", file: BOX, edit: inTheMiddle, projects: ["360", "414", "1440"],
    only: `windows 480 to 600|after (1200|3000) ms|a low wide window|${CONTROL}`,
    red: [[/windows 480 to 600|a low wide window/, UNDER], [/after \d+ ms/, SOLD_AGAIN]] },
  { for: "E1", name: "điện thoại không đưa chỗ chạm sang hộp", file: SHEET, edit: phoneTellsNothing, projects: ["360", "1440"],
    only: `windows 480 to 600|phone · .*after 3000 ms|grid · .*after 3000 ms|${CONTROL}`,
    red: [[/windows 480 to 600/, UNDER], [/phone · tapped again/, SOLD_AGAIN]] },
  { for: "E1", name: "không đo lại khi cửa sổ đổi cỡ", file: PLACE, edit: measuredOnce, projects: ["360", "414"],
    only: `stays on the screen|${CONTROL}`, red: [[/stays on the screen/, "hộp tràn khỏi màn"]] },
  { for: "E2", name: "không chừa một đầu ngón tay", file: PLACE, edit: noRoomForAFinger, red: [[/clears the press by a finger/, "còn sát chỗ vừa chạm"]], spills: true },
  { for: "E2", name: "không có giới hạn mép màn", file: PLACE, edit: noEdge, red: [[/clears the press by a finger/, "hộp tràn khỏi màn"]], spills: true },
  { for: "E2", name: "coi phím như lần chạm", file: PLACE, edit: keysCount, red: [[/a key leaves it in the middle/, "mở bằng phím mà hộp dời chỗ"]] },
  { for: "E2", name: "lưới không đưa chỗ bấm sang hộp", file: BOX, edit: gridTellsNothing, red: [[/^told · by the list in a cell .* a key leaves/, NOT_TOLD]] },
  { for: "E2", name: "điện thoại không đưa chỗ chạm sang hộp", file: SHEET, edit: phoneTellsNothing, red: [[/^told · by the sheet on a phone/, NOT_TOLD], [/a phone's keyboard/, NOT_TOLD]] },
  { for: "E2", name: "không đọc vùng bàn phím chừa lại", file: PLACE, edit: keyboardUnseen, red: [[/a phone's keyboard/, "bàn phím che mất hộp"]] },
  { for: "E2", name: "không theo khi vùng nhìn thấy trôi", file: PLACE, edit: panUnseen, red: [[/a phone's keyboard/, "vùng nhìn thấy trôi mà hộp đứng lại"]] },
  { for: "E2", name: "hộp nào cũng nhận luật dời chỗ", file: DIALOG, edit: everyBox, red: [[/by nobody/, "hộp không khai mà đổi chỗ đứng"]], spills: true },
];

const read = (dir, file) => readFileSync(join(dir, file), "utf8");
for (const b of BREAKS) if (b.edit(read(ROOT, b.file)) === read(ROOT, b.file)) throw new Error(`${b.name}: changes nothing in ${b.file}`);
const which = process.argv[2];
if (which === "soat") {
  console.log(`soat: ${BREAKS.length} phép phá đều tìm thấy chỗ`);
  process.exit(0);
}
const group = GROUPS[which];
if (!group) throw new Error(`unknown group: ${which}`);

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `${which}-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");

function report(args, log, env = {}) {
  const r = spawnSync("npx", args, { cwd: tree, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  const json = join(home, `${log}.json`);
  if (!existsSync(json)) throw new Error(`no report: ${join(home, `${log}.log`)}`);
  return JSON.parse(readFileSync(json, "utf8"));
}
/** The message that was thrown, before the picture of the code that follows it. */
const sentence = (text) => text.split(/\n\s+at |\n\s+\d+ \|/)[0];
/** Every unit case: full title → { red, thrown }. */
function units(log) {
  const found = new Map();
  const args = ["vitest", "run", `tests/${SLUG}.test.tsx`, "--coverage.enabled=false", "--reporter=json", `--outputFile=${join(home, `${log}.json`)}`];
  for (const file of report(args, log).testResults ?? [])
    for (const t of file.assertionResults ?? [])
      found.set([...t.ancestorTitles, t.title].join(" "), { red: t.status !== "passed", thrown: (t.failureMessages ?? []).map(sentence) });
  return found;
}
/** Every browser case that ran: "[width] title" → { red, thrown }. */
function pages(log, grep, projects) {
  const args = ["playwright", "test", `tests/e2e/${SLUG}.spec.ts`, ...projects.map((p) => `--project=${p}`), `--workers=${process.env["HDB_WORKERS"] ?? 2}`,
    "--retries=0", "--reporter=json", "-g", grep];
  const found = new Map();
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1);
        if (last && last.status !== "skipped")
          found.set(`[${t.projectName}] ${spec.title}`, { red: last.status !== "passed", thrown: (last.errors ?? []).map((e) => sentence(e.message ?? "")) });
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of report(args, log, { PLAYWRIGHT_JSON_OUTPUT_NAME: join(home, `${log}.json`) }).suites ?? []) walk(s);
  return found;
}

let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "đạt " : "SAI "} ${line}`);
};
const brief = (c) => (c.thrown[0] ?? "").split("\n")[0].slice(0, 170);

mkdirSync(home, { recursive: true });
git("worktree", "add", "--quiet", "--detach", tree, "HEAD");
let tried = 0;
const mine = BREAKS.filter((b) => b.for === which);
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const held = group.run("head");
  for (const [name, c] of held) if (c.red) say(false, `${name}: đỏ trên HEAD — ${brief(c)}`);
  say(held.size === group.cases, `HEAD: ${held.size} ca chạy (cần ${group.cases}), ${[...held.values()].filter((c) => c.red).length} đỏ`);
  for (const [i, b] of (ok ? mine : []).entries()) {
    const was = read(tree, b.file);
    writeFileSync(join(tree, b.file), b.edit(was));
    console.log(`phép ${i + 1} · ${b.name}`);
    tried += 1;
    const got = b.projects ? pages(`phep-${i + 1}`, b.only, b.projects) : units(`phep-${i + 1}`);
    writeFileSync(join(tree, b.file), was);
    for (const [aim] of b.red) say([...got.keys()].some((name) => aim.test(name)), `${aim}: có ca chạy tới`);
    // A control that stays green: a break that takes the whole page down is not one.
    say([...got.values()].some((c) => !c.red), "có ca đối chứng còn xanh");
    for (const [name, c] of got) {
      const want = b.red.find(([aim]) => aim.test(name))?.[1];
      if (want !== undefined) say(c.thrown.some((t) => t.includes(want)), `${name}: ${c.red ? "đỏ" : "không đỏ, phải đỏ"} «${want}» — ${brief(c)}`);
      // The rule of the place is one: a break of it may turn its other cases red too.
      else if (c.red && !b.spills) say(false, `${name}: đỏ, phải xanh — ${brief(c)}`);
    }
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
say(tried === mine.length, `${tried} phép phá đã chạy`);
console.log(ok ? `${which}: HEAD xanh, ${tried} phép phá đỏ đúng chỗ, đúng lời` : `${which}: KHÔNG đạt`);
process.exit(ok ? 0 : 1);

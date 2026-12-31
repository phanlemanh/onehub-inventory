// The red direction of the record hop-thu-canh-ho-so. In a throwaway worktree of HEAD the scenes run as they are: all of them,
// all green. Then once per break: every scene the break aims at must turn red at its pinned sentence, and every other scene that
// ran with it must stay green. The tree being graded is never touched.
//   node _acceptance/hop-thu-canh-ho-so/rang/pha.mjs E1
//   node _acceptance/hop-thu-canh-ho-so/rang/pha.mjs soat   only checks that every break finds its place; runs nothing
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "hop-thu-canh-ho-so";
const SPEC = `tests/e2e-db/${SLUG}.spec.ts`;
const SCENES = 9;
const SCREEN = "src/modules/messaging/ui/inbox/inbox-screen.tsx";
const FRAME = "src/components/candidate/list-record.tsx";
const REPLY = "src/modules/messaging/ui/reply/reply-block.tsx";
const PANE = "src/modules/messaging/ui/inbox/conversation-pane.tsx";

const swap = (from, to) => (text) => {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`«${from.trim().slice(0, 60)}» occurs ${n} times, not once`);
  return text.replace(from, () => to);
};
const listStays = swap('["max-md:hidden", AWAY_BESIDE_RECORD, "start-0"]', '"max-md:hidden"');
const unitsStay = swap("                  AWAY_BESIDE_RECORD,\n", "");
const buttonStays = swap("hidden xl:block xl:in-data-record-beside:hidden", "hidden xl:block");
const stripStays = swap('"xl:hidden" : "xl:in-data-record-beside:hidden"', '"xl:hidden" : undefined');
/** Gone from the page instead of out of sight: what the columns were scrolled to goes with them. */
const gone = swap("md:in-data-record-beside:invisible md:in-data-record-beside:absolute md:in-data-record-beside:inset-y-0", "md:in-data-record-beside:hidden");
/** The frame keeps no room for the record that floats over it. */
const under = swap("mr-(--record-float-clear,0px)", "mr-0");
/** Focus on what is closing counts as somebody's again. */
const tooSoon = swap(' || at.closest("[inert]") !== null', "");

const SAVED = /^lưu cuộc gọi/;
const CLOSED = /^cột căn đã đóng sẵn/;
const CLOSES = /^đóng hồ sơ bằng/;
const COLUMN = "a column stands beside the record";
/** `only` picks what runs: the scene aimed at and one that must not notice. */
const BREAKS = [
  { name: "danh sách cuộc vẫn đứng cạnh hồ sơ", file: SCREEN, edit: listStays, red: [[SAVED, COLUMN], [CLOSED, COLUMN]] },
  { name: "cột căn vẫn đứng cạnh hồ sơ", file: SCREEN, edit: unitsStay, red: [[SAVED, COLUMN], [CLOSED, COLUMN]] },
  { name: "nút cột căn còn đó mà bấm không ra gì", file: PANE, edit: buttonStays, red: [[SAVED, "a button that does nothing"], [CLOSED, "a button that does nothing"]] },
  { name: "dải căn còn đó mà bấm không ra gì", file: PANE, edit: stripStays, red: [[CLOSED, "a strip whose buttons open nothing"]] },
  { name: "hai cột gỡ hẳn thay vì cất", file: SCREEN, edit: gone, red: [[SAVED, "the screen is not as it was"]], only: "lưu cuộc gọi" },
  { name: "cuộc trò chuyện chạy xuống dưới hồ sơ", file: FRAME, edit: under, red: [[SAVED, "the conversation runs on under the record"]], only: "lưu cuộc gọi" },
  { name: "«×» làm rơi con trỏ", file: REPLY, edit: tooSoon, red: [[CLOSES, "the focus is not back on «Sửa»"]], only: "lưu cuộc gọi|đóng hồ sơ bằng" },
];

const read = (dir, file) => readFileSync(join(dir, file), "utf8");
for (const b of BREAKS) if (b.edit(read(ROOT, b.file)) === read(ROOT, b.file)) throw new Error(`${b.name}: changes nothing in ${b.file}`);
const which = process.argv[2];
if (which === "soat") {
  console.log(`soat: ${BREAKS.length} phép phá đều tìm thấy chỗ`);
  process.exit(0);
}
if (which !== "E1") throw new Error(`unknown group: ${which}`);

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `E1-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");

/** Runs the scenes and gives, for each that ran, whether it is red and every sentence it threw. */
function run(log, grep) {
  const json = join(home, `${log}.json`);
  const args = ["playwright", "test", "-c", "playwright.db.config.ts", SPEC, "--project=1440", "--workers=1", "--retries=0", "--reporter=json"];
  if (grep) args.push("-g", grep);
  const r = spawnSync("npx", args, { cwd: tree, env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: json }, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  if (!existsSync(json)) throw new Error(`no report: ${join(home, `${log}.log`)}`);
  const found = new Map();
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1);
        if (last && last.status !== "skipped")
          found.set(spec.title, { red: last.status !== "passed", thrown: (last.errors ?? []).map((e) => sentence(e.message ?? "")) });
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of JSON.parse(readFileSync(json, "utf8")).suites ?? []) walk(s);
  return found;
}
/** The message that was thrown, before the picture of the code that follows it. */
function sentence(text) {
  return text.split(/\n\s+at |\n\s+\d+ \|/)[0];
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
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const held = run("head");
  for (const [name, c] of held) if (c.red) say(false, `${name}: đỏ trên HEAD — ${brief(c)}`);
  say(held.size === SCENES, `HEAD: ${held.size} cảnh chạy (cần ${SCENES}), ${[...held.values()].filter((c) => c.red).length} đỏ`);
  for (const [i, b] of (ok ? BREAKS : []).entries()) {
    const was = read(tree, b.file);
    writeFileSync(join(tree, b.file), b.edit(was));
    console.log(`phép ${i + 1} · ${b.name}`);
    tried += 1;
    const got = run(`phep-${i + 1}`, b.only ?? "lưu cuộc gọi|cột căn đã đóng sẵn");
    writeFileSync(join(tree, b.file), was);
    for (const [aim] of b.red) say([...got.keys()].some((name) => aim.test(name)), `${aim}: có cảnh chạy tới`);
    for (const [name, c] of got) {
      const want = b.red.find(([aim]) => aim.test(name))?.[1];
      if (want === undefined) {
        if (c.red) say(false, `${name}: đỏ, phải xanh — ${brief(c)}`);
      } else say(c.thrown.some((t) => t.includes(want)), `${name}: ${c.red ? "đỏ" : "không đỏ, phải đỏ"} «${want}» — ${brief(c)}`);
    }
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
say(tried === BREAKS.length, `${tried} phép phá đã chạy`);
console.log(ok ? `E1: HEAD xanh, ${tried} phép phá đỏ đúng chỗ, đúng lời` : "E1: KHÔNG đạt");
process.exit(ok ? 0 : 1);

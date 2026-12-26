// The red direction of the record go-chu-khong-chon-nham. In a throwaway worktree of HEAD the cases run as they are (all
// green), then once per break: every case the break aims at must turn red at its pinned sentence, every other case must
// stay green. The first break puts the old lists back, and a real browser and Postgres are asked too. The tree being graded
// is never touched. Exit 0 only when HEAD is green and every break matches.
//   node _acceptance/go-chu-khong-chon-nham/rang/pha.mjs [--chi-don-vi]
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "go-chu-khong-chon-nham";
const KEYS = "src/components/candidate/cell-editor.tsx";
const LISTING = "src/modules/listings/ui/listing-cell-edit.tsx";
const PHONE = "src/modules/listings/ui/record-parts/quick-edit.tsx";
const LAYER = "src/modules/company-config/ui/layer-cell-edit.tsx";
const LISTS = ["the status", "the fee", "a single choice", "yes or no", "a spelling", "the phone's status sheet"];
const CASES = 76;

const WORDS = /words with spaces choose nothing/;
const ALONE = /Space alone, and Enter after letters/;
const KEYLESS = /text that comes by no key/;
const PASTED = "Enter after text that came by paste chose the first row";
const ONCE = /Enter takes the row it stands on/;
const ARROWS = /the arrows go from row to row/;
const AGAIN = /a letter after a move holds/;
const TAB = /Tab is a move/;
const POINTER = /the pointer chooses/;
const MOUSE = /a mouse that lies on a row/;
const LETTER = "letters after a move chose a row";
const HELD_SPACE = "Space chose a row in a list a letter had opened";
const OPENING = /a letter that opened the list holds Space/;
const UP = /the up arrow on the first row is a move/;
const ESCAPE = /Escape closes the list/;
const AWAY = /a press outside closes the list/;
const TYPED = "typing chose a value";
const OPENED = "typing over the cell chose a value";
const SPACE = "a space chose the first row";
const AFTER = "Enter after letters chose the first row";
const HELD = "the held key that opened the list chose the first row";

const listing = (nth) => (text) => {
  const parts = text.split("      {...useChoiceKeys(session)}\n");
  if (parts.length !== 4) throw new Error(`${LISTING}: ${parts.length - 1} lists take the keys, not three`);
  return parts.map((p, i) => (i === 0 ? p : `${i === nth ? "" : "      {...useChoiceKeys(session)}\n"}${p}`)).join("");
};
const swap = (from, to) => (text) => {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`«${from.trim()}» occurs ${n} times, not once`);
  return text.replace(from, () => to);
};
const OLD = [[WORDS, TYPED], [ALONE, SPACE], [ONCE, HELD], [ARROWS, "an arrow would scroll the page"], [AGAIN, LETTER],
  [POINTER, "letters before the pointer chose a value"], [OPENING, HELD_SPACE], [KEYLESS, PASTED], [MOUSE, "the arrows do not walk the list"],
];

const LETTERS = [[/letters with spaces leave the database alone/, "letters typed in the list were saved as a value"]];
const LEFT = [[/a list saves for the row it was opened on/, "a list left open wrote to the row it was opened on"]];
const OVER = [/pressing the cell of another row closes the list and writes nothing/, "the list stayed open over another cell"];

const BREAKS = [
  { name: "danh sách cũ: nút đầu nhận bàn phím, mọi phím của trình duyệt", file: KEYS, browsers: true, base: LETTERS, red: OLD,
    edit: swap("  return {\n    onPaste: text,", "  if (went) return {};\n  return {\n    onPaste: text,") },
  { name: "trạng thái không nối phím", file: LISTING, edit: listing(1), lists: ["the status"], red: OLD },
  { name: "điều kiện phí không nối phím", file: LISTING, edit: listing(2), lists: ["the fee"], red: OLD },
  { name: "chọn một và có hay không không nối phím", file: LISTING, edit: listing(3), lists: ["a single choice", "yes or no"], red: OLD },
  { name: "cách viết khác không nối phím", file: LAYER, edit: swap("          {...keys}\n", ""), lists: ["a spelling"], red: OLD },
  { name: "ngăn trạng thái ở điện thoại không nối phím", file: PHONE, edit: swap("        {...keys}\n", ""), lists: ["the phone's status sheet"], red: OLD },
  { name: "phím cách chọn dòng chưa ai đi tới", file: KEYS, edit: swap("typed.current || !went.current", "typed.current"), red: [[ALONE, SPACE]] },
  { name: "Enter chọn dù đã gõ chữ", file: KEYS, edit: swap("(letters.current || repeat)", "repeat"), red: [[WORDS, "Enter after the letter that opened the list chose the first row"], [ALONE, AFTER], [AGAIN, LETTER], [KEYLESS, PASTED], [MOUSE, "a mouse on a row gave Enter back after letters"]] },
  { name: "Enter còn giữ vẫn chọn", file: KEYS, edit: swap("(letters.current || repeat)", "letters.current"), red: [[ONCE, HELD]] },
  { name: "chữ của bộ gõ không tính là chữ", file: KEYS, edit: swap('["Process", "Dead", "Unidentified"]', "[]"), red: [[ALONE, "Enter after a letter of an input method (Process) chose the first row"]] },
  { name: "chữ đã mở ô không tính là chữ", file: KEYS, edit: (text) => text.split("useRef(initialText !== undefined)").join("useRef(false)"), lists: LISTS.slice(0, 5), red: [[WORDS, "Enter after the letter that opened the list chose the first row"], [OPENING, HELD_SPACE]] },
  { name: "không chặn phím cách lúc nhả", file: KEYS, edit: swap('if (event.key === " " && held(event)) event.preventDefault();', "void event;"), red: [[ALONE, "a space going up would press the first row"]] },
  { name: "mũi tên cuộn trang", file: KEYS, edit: swap("if (step || held(event))", "if (held(event))"), red: [[ARROWS, "an arrow would scroll the page"]] },
  { name: "mũi tên không đi", file: KEYS, edit: swap("rows.length - 1)]?.focus();", "rows.length - 1)];"), red: [[ARROWS, "the arrows do not walk the list"], [MOUSE, "the arrows do not walk the list"]] },
  { name: "Tab không tính là đi", file: KEYS, edit: swap("if (relatedTarget && (inside || target !== rowsOf(currentTarget)[0])) goes();", "void inside;"), red: [[TAB, "Tab went nowhere: Space chose nothing"]] },
  { name: "phím cách chọn lại sau khi gõ rồi đi", file: KEYS, edit: swap("typed.current || !went.current", "letters.current || !went.current"), red: [[AGAIN, "a space after letters chose a row"], [OPENING, HELD_SPACE], [KEYLESS, "a space after text that came by no key chose a row"]] },
  { name: "phím tắt tính là gõ chữ", file: KEYS, edit: swap("event.ctrlKey || event.metaKey || event.altKey", "event.ctrlKey"), red: [[TAB, "a shortcut counted as a letter: Enter chose nothing"]] },
  { name: "đã gõ chữ thì không cú bấm nào chọn nữa, chuột cũng vậy", file: KEYS, edit: swap("    onFocus: ({", "    onClickCapture: (event: FocusEvent<HTMLElement>) => typed.current && event.stopPropagation(),\n    onFocus: ({"), red: [[POINTER, "the pointer chose nothing"], [AGAIN, "Enter after a move chose nothing"], [TAB, "Tab went nowhere: Enter chose nothing"], [OPENING, "Enter after a move chose nothing"], [UP, "the up arrow on the first row did not count as a move"], [KEYLESS, "Enter after a move chose nothing"]] },
  { name: "chữ đã mở ô không giữ phím cách", file: KEYS, edit: swap("const typed = useRef(initialText !== undefined)", "const typed = useRef(false)"), lists: LISTS.slice(0, 5), red: [[OPENING, HELD_SPACE]] },
  { name: "mũi tên lên ở dòng đầu không tính là đi", file: KEYS, edit: swap("?.focus();\n        goes();", "?.focus();"), red: [[UP, "the up arrow on the first row did not count as a move"]] },
  { name: "chỉ nghe phím, chữ dán vào không tính", file: KEYS, pasted: true, red: [[KEYLESS, PASTED]],
    edit: swap("    onPaste: text,\n    onDrop: text,\n    onInput: text,\n    onCompositionStart: text,\n", "") },
  { name: "chỉ nghe phím và dán, chữ tới lối khác không tính", file: KEYS, red: [[KEYLESS, "Enter after text that came by drop chose the first row"]],
    edit: swap("    onDrop: text,\n    onInput: text,\n    onCompositionStart: text,\n", "") },
  { name: "phím ra nhiều ký tự một lúc không tính là chữ", file: KEYS, red: [[ALONE, "Enter after a letter of an input method (a\u0302\u0301) chose the first row"]],
    edit: swap("!NAMED_KEY.test(event.key)", "event.key.length === 1") },
  { name: "rê chuột kéo bàn phím về dòng dưới con trỏ", file: KEYS, red: [[MOUSE, "the mouse took the keyboard to its row"]],
    edit: swap("    onPaste: text,", "    onMouseMove: ({ target }: { target: EventTarget }) => (target as HTMLElement).focus(),\n    onPaste: text,") },
  { name: "danh sách nuốt mất phím Esc", file: KEYS, lists: LISTS.slice(0, 5), red: [[ESCAPE, "Escape left the list open"]],
    edit: swap("      const step = { ArrowDown", '      if (event.key === "Escape") return event.stopPropagation();\n      const step = { ArrowDown') },
  { name: "bấm ra ngoài không đóng danh sách cách viết khác", file: LAYER, base: LEFT, lists: ["a spelling"], red: [[AWAY, "a press outside left the list open"]],
    edit: swap('part === "aliases" ? null : submit', 'part === "aliases" ? () => {} : submit') },
  { name: "bấm ra ngoài không đóng danh sách nào", file: KEYS, base: [OVER, ...LEFT], sample: [OVER], lists: LISTS.slice(0, 5), red: [[AWAY, "a press outside left the list open"]],
    edit: swap("        const save = saveRef.current;\n", '        const save = saveRef.current;\n        if (!save && details.reason !== "escape-key") return;\n') },
];

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `pha-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
function run(args, log, env = {}) {
  const r = spawnSync("npx", args, { cwd: tree, env: { ...process.env, DATABASE_URL: "", ...env }, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
}
const report = (file) => {
  if (!existsSync(file)) throw new Error(`no report ${file}`);
  return JSON.parse(readFileSync(file, "utf8"));
};

/** Every unit case: "<list> · <title>" → { red, text }. */
function units(log) {
  const json = join(home, `${log}.json`);
  run(["vitest", "run", `tests/${SLUG}.test.tsx`, "--coverage.enabled=false", "--reporter=json", `--outputFile=${json}`], log);
  const found = new Map();
  for (const file of report(json).testResults ?? [])
    for (const t of file.assertionResults ?? [])
      found.set(`${t.ancestorTitles.at(-1)} · ${t.title}`, { red: t.status !== "passed", text: (t.failureMessages ?? []).join("\n") });
  return found;
}
/** Every browser case that ran, on the sample company or on Postgres. */
function browser(log, onDb) {
  const json = join(home, `${log}.json`);
  const spec = `${onDb ? "tests/e2e-db" : "tests/e2e"}/${SLUG}.spec.ts`;
  run(["playwright", "test", ...(onDb ? ["-c", "playwright.db.config.ts"] : []), spec, "--project=1440", "--retries=0", "--reporter=json"], log, { PLAYWRIGHT_JSON_OUTPUT_NAME: json });
  const found = new Map();
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1) ?? {};
        if (last.status !== "skipped")
          found.set(spec.title, { red: last.status !== "passed", text: (last.errors ?? []).map((e) => e.message ?? "").join("\n") });
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of report(json).suites ?? []) walk(s);
  return found;
}

let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  if (!good || !line.endsWith("xanh")) console.log(`${good ? "đạt " : "SAI "} ${line}`);
};
// The sentence is looked for in the message that was thrown, before the picture of the code that follows it.
const thrown = (text) => text.split(/\n\s+at |\n\s+\d+ \|/)[0];
const first = (text) => thrown(text).split("\n")[0].slice(0, 160);
function match(got, names, aimOf) {
  for (const name of names) {
    const c = got.get(name);
    const want = aimOf(name);
    if (!c) say(false, `${name}: không chạy tới`);
    else if (want === undefined) say(!c.red, `${name}: ${c.red ? `đỏ, phải xanh — ${first(c.text)}` : "xanh"}`);
    else say(c.red && thrown(c.text).includes(want), `${name}: ${c.red ? "đỏ" : "không đỏ, phải đỏ"} — ${first(c.text)}`);
  }
}

const withBrowsers = !process.argv.includes("--chi-don-vi");
mkdirSync(home, { recursive: true });
git("worktree", "add", "--detach", tree, "HEAD");
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const held = units("head");
  const reds = [...held].filter(([, c]) => c.red);
  say(held.size === CASES && reds.length === 0, `HEAD: ${held.size} ca (cần ${CASES}), ${reds.length} đỏ`);
  for (const [i, b] of ok ? BREAKS.entries() : []) {
    const path = join(tree, b.file);
    const was = readFileSync(path, "utf8");
    writeFileSync(path, b.edit(was));
    console.log(`phép ${i + 1} · ${b.name}`);
    const lists = b.lists ?? LISTS;
    const got = units(`phep-${i + 1}`);
    match(got, held.keys(), (name) => lists.some((l) => name.startsWith(`${l} ·`)) ? b.red.find(([r]) => r.test(name))?.[1] : undefined);
    if ((b.browsers || b.pasted || b.sample) && withBrowsers) {
      const page = browser(`phep-${i + 1}-mau`, false);
      say(page.size === 17, `trình duyệt, dữ liệu mẫu: ${page.size} ca (cần 17)`);
      match(page, page.keys(), (name) => {
        if (b.sample) return b.sample.find(([aim]) => aim.test(name))?.[1];
        if (/words pasted/.test(name)) return "a paste, then Enter, chose the first row";
        if (b.pasted) return undefined;
        if (/opened by typing over/.test(name)) return OPENED;
        if (/words with spaces|the pointer takes any/.test(name)) return TYPED;
        if (/still held/.test(name)) return HELD;
        if (/the arrows go|the wheel over/.test(name)) return "the arrows do not walk the list";
        return undefined;
      });
    }
    if (b.base && withBrowsers) {
      const base = browser(`phep-${i + 1}-csdl`, true);
      say(base.size === 4, `trình duyệt, Postgres: ${base.size} ca (cần 4)`);
      match(base, base.keys(), (name) => b.base.find(([aim]) => aim.test(name))?.[1]);
    }
    writeFileSync(path, was);
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
console.log(ok ? `pha: HEAD xanh, ${BREAKS.length} phép phá đỏ đúng chỗ, đúng lời` : "pha: KHÔNG đạt");
process.exit(ok ? 0 : 1);

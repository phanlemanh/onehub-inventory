// The red direction of the record cham-hai-lan-khong-doi-gia. In a throwaway worktree of HEAD the group runs as it is: the number
// of cases named here, all green. Then once per break: every case the break aims at must turn red at its pinned sentence, and
// every other case that ran with it must stay green. The tree being graded is never touched.
//   node _acceptance/cham-hai-lan-khong-doi-gia/rang/pha-thu.mjs <E1|E2|E3>
//   node _acceptance/cham-hai-lan-khong-doi-gia/rang/pha-thu.mjs soat   only checks that every break finds its place; runs nothing
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const SLUG = "cham-hai-lan-khong-doi-gia";
const CALL = "src/modules/listings/ui/record-parts/call-result.tsx";
const SHEET = "src/modules/listings/ui/record-parts/quick-edit.tsx";
const SOLD = "src/modules/listings/ui/listing-cell-edit.tsx";
const RULES = "src/modules/listings/edit-rules.ts";
const SHARED = "src/components/candidate/second-press.ts";
const NEW = "src/modules/listings/ui/asks-somewhere-new.ts";

/** What HEAD runs: the cases of a group that are not skipped, at the four widths. */
const GROUPS = {
  E1: { grep: "(call|sheet) · ", projects: ["360", "414", "1024", "1440"], cases: 192 },
  E2: { grep: "sold · ", projects: ["360", "414", "1024", "1440"], cases: 58 },
  E3: { unit: true, cases: 25 },
  // The write is held on its way to the server, which only the pages on Postgres can do.
  E7: { spec: "tests/e2e-db/khung-luoi-3.spec.ts", config: "playwright.db.config.ts", grep: "busy (save|answer)", projects: ["1440"], cases: 3 },
};

const swap = (from, to) => (text) => {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`«${from.trim().slice(0, 60)}» occurs ${n} times, not once`);
  return text.replace(from, () => to);
};
const both = (...edits) => (text) => edits.reduce((t, edit) => edit(t), text);
/** The code before this row: the commit it was written on (base.txt). */
const before = (file) => () => execFileSync("git", ["show", `${readFileSync(join(HERE, "base.txt"), "utf8").trim()}:${file}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });

/** The box closes and nobody gives the keys back: the code before this row, on the grid and on a phone. */
const noWayBack = swap("requestAnimationFrame(() => backTo()?.focus())", "void backTo");
/** The box hears a press at once, however soon it comes: before this row, and in round one. */
const hearsAtOnce = swap("      irreversible={edited || needs.length > 0 ? undefined : `${row.id}:${to}`}\n", "");
const callFocus = swap('variant="outline" autoFocus onClick={close}', 'variant="outline" onClick={close}');
const sheetFocus = swap('data-slot="quick-edit-ask-cancel"\n              autoFocus\n', 'data-slot="quick-edit-ask-cancel"\n');
/** The Enter that asks from the price is let through: it lands on the button that took the focus (round one, t2). */
const enterGoesOn = swap("              e.preventDefault();\n              if (!press.key(e)) void save();", "              if (!press.key(e)) void save();");
const CONTROL = "control: confirmed by 1 press$";
const under = (at) => `nằm dưới ngón tay: ${at}, nút xác nhận`;
const WAY_OUT = "tiêu điểm không ở «Thôi»";
const AT_CALL = "Kết quả cuộc gọi";
const AT_SHEET = "Đổi giá";

const BREAKS = [
  { for: "E1", name: "bảng gọi: mã trước hàng", file: CALL, edit: before(CALL), group: "call · from Today", projects: ["360", "1440"],
    only: `pressed twice, 700 ms|opens the question on the way out|(from|on) the button, then again after 700 ms|stands clear|${CONTROL}`,
    red: [[/pressed twice, 700 ms/, `bấm hai lần đã ghi giá: ${AT_CALL}`], [/on the way out/, `${WAY_OUT}: ${AT_CALL}`],
      [/Space on the button/, `phím cách hai lần đã ghi giá: ${AT_CALL}`],
      [/then again after 700 ms/, `Enter hai lần đã ghi giá: ${AT_CALL}`], [/stands clear/, under(AT_CALL)]] },
  { for: "E1", name: "bảng gọi: Enter ở ô giá đi tiếp tới «Thôi»", file: CALL, edit: enterGoesOn, group: "call · ", projects: ["360", "1440"],
    only: `Enter from the price( opens|, held|, then again after (80|200) ms)|${CONTROL}`, red: [[/from the price/, `phím Enter vừa hỏi đã trả lời luôn: ${AT_CALL}`]] },
  // The tap itself is lost while the screen is low: nothing was asked, so nothing written proves nothing (round one, t4).
  { for: "E1", name: "bảng gọi: «Lưu» không nghe chạm khi bàn phím mở", file: CALL,
    edit: swap('<Button className="w-full" type="button" disabled={busy} onClick={() => void save()}>', '<Button className="w-full [@media(max-height:500px)]:pointer-events-none" type="button" disabled={busy} onClick={() => void save()}>'),
    group: "call · ", projects: ["360", "414"], only: `the keyboard goes|${CONTROL}`, red: [[/the keyboard goes/, `lần chạm đầu không mở câu hỏi: ${AT_CALL}`]] },
  { for: "E1", name: "bảng gọi: khối hỏi về mép phải", file: CALL, edit: swap("flex-col-reverse items-start", "flex-col-reverse items-end"),
    group: "call · from Today", projects: ["360", "1440"], only: `stands clear|${CONTROL}`, red: [[/stands clear/, under(AT_CALL)]] },
  { for: "E1", name: "bảng gọi: hai nút xếp ngang, 360", file: CALL, edit: swap("flex-col-reverse items-start", "flex-row items-start"),
    group: "call · from Today", projects: ["360"], only: `stands clear|${CONTROL}`, red: [[/stands clear/, under(AT_CALL)]] },
  { for: "E1", name: "bảng gọi: hai nút xếp ngang, 414", file: CALL, edit: swap("flex-col-reverse items-start", "flex-row items-start"),
    group: "call · from Today", projects: ["414"], only: `a save that fails|${CONTROL}`, red: [[/a save that fails/, "«Thôi» ở dưới chỗ vừa xác nhận"]] },
  { for: "E1", name: "bảng gọi: «Thôi» không nhận tiêu điểm", file: CALL, edit: callFocus, group: "call · from Today", projects: ["360", "1440"],
    only: `on the way out|${CONTROL}`, red: [[/on the way out/, `${WAY_OUT}: ${AT_CALL}`]] },
  // Enter held is stopped by the guard of own-press.ts wherever the focus is: the second press, past its 600 ms, is what tells.
  { for: "E1", name: "bảng gọi: tiêu điểm ở nút xác nhận", file: CALL,
    edit: both(callFocus, swap("disabled={busy} onClick={() => void save(true)}", "disabled={busy} autoFocus onClick={() => void save(true)}")),
    group: "call · from Today", projects: ["360", "1440"], only: `Enter from .*then again after 700 ms|${CONTROL}`,
    red: [[/then again after 700 ms/, `Enter hai lần đã ghi giá: ${AT_CALL}`]] },
  // One word is all this row changed about the question of the price sheet: this is that sheet as it was before the row.
  { for: "E1", name: "«Đổi giá»: hai nút về mép phải, như trước hàng", file: SHEET, edit: swap("flex justify-start gap-2 pt-2", "flex justify-end gap-2 pt-2"), group: "sheet · ", projects: ["360", "414"],
    only: `pressed twice, |tapped twice, |stands clear|${CONTROL}`,
    red: [[/(pressed|tapped) twice/, `bấm hai lần đã ghi giá: ${AT_SHEET}`], [/stands clear/, under(AT_SHEET)]] },
  { for: "E1", name: "«Đổi giá»: «Thôi» không nhận tiêu điểm", file: SHEET, edit: sheetFocus, group: "sheet · ", projects: ["360"],
    only: `on the way out|${CONTROL}`, red: [[/on the way out/, `${WAY_OUT}: ${AT_SHEET}`]] },
  { for: "E1", name: "«Đổi giá»: tiêu điểm ở nút xác nhận", file: SHEET,
    edit: both(sheetFocus, swap('data-slot="quick-edit-ask-confirm"\n', 'data-slot="quick-edit-ask-confirm" autoFocus\n')),
    group: "sheet · ", projects: ["360"], only: `from the button, held|Space on the button|${CONTROL}`,
    red: [[/held/, `giữ phím Enter đã ghi giá: ${AT_SHEET}`], [/Space on the button/, `phím cách hai lần đã ghi giá: ${AT_SHEET}`]] },
  { for: "E1", name: "«Đổi giá»: rời bảng không hỏi", file: SHEET, edit: swap("dirty: text.trim() !== stored && !busy && !refused && !locked", "dirty: false"),
    group: "sheet · ", projects: ["360", "414"], only: `the keyboard goes|${CONTROL}`, red: [[/the keyboard goes/, `chạm rơi ra ngoài đã mất giá: ${AT_SHEET}`]] },
  { for: "E2", name: "«Đã bán»: hộp không mở ở «Thôi»", file: SOLD, edit: swap("      focusCancel\n", ""), group: "sold · ", projects: ["360", "414", "1024", "1440"],
    only: "Enter, then|Enter held|on the way out|control: the button",
    red: [[/Enter, then/, "Enter liền tay đã đổi trạng thái"], [/Enter held/, "giữ phím Enter đã đổi trạng thái"], [/on the way out/, WAY_OUT]] },
  { for: "E2", name: "hộp trạng thái đóng mà không trả tiêu điểm", file: SOLD,
    edit: noWayBack, group: "sold · ", projects: ["360", "414", "1024", "1440"],
    only: "(Enter|Space), then|a withdrawal|control: the button", red: [[/(Enter|Space), then|a withdrawal/, "tiêu điểm không về chỗ vừa mở"]] },
  { for: "E2", name: "hộp trạng thái ở điện thoại trả tiêu điểm về lưới", file: SHEET, edit: swap("          backTo={() => statusTap.current}\n", ""), group: "sold · ", projects: ["360"],
    only: "a withdrawal|control: the button", red: [[/a withdrawal/, "tiêu điểm không về chỗ vừa mở"]] },
  { for: "E2", name: "«Đã bán» ở điện thoại không nghe chạm", file: SHEET, edit: swap("onClick={() => void choose(to)}", 'onClick={() => void (to !== "Closed" && choose(to))}'),
    group: "sold · ", projects: ["360", "414"], only: "tapped twice|a withdrawal", red: [[/tapped twice/, "lần chạm đầu không mở hộp hỏi"]] },
  { for: "E2", name: "hộp «Đã bán» nghe luôn lần bấm vừa mở nó", file: SOLD, edit: hearsAtOnce, group: "sold · ", projects: ["1440"],
    only: "clicked twice on the grid|control: the button", red: [[/clicked twice on the grid/, "bấm hai lần đã đổi trạng thái"]] },
  // On a phone two guards stand here: the shared one, of what a closed sheet uncovers, and that of the box. Both must go.
  { for: "E2", name: "điện thoại màn thấp: bỏ cả hai lớp chặn", file: SOLD, edit: hearsAtOnce, also: [SHARED, swap("  useEffect(listen, []);\n", "")],
    group: "sold · ", projects: ["360", "414"], only: "low screen of|control: the button", red: [[/low screen of/, "chạm hai lần ở màn thấp đã đổi trạng thái"]] },
  { for: "E3", name: "thêm một tệp hỏi lại giá", file: NEW, edit: () => 'export { priceAsksAgain } from "../edit-rules";\n',
    red: [[/is in the list/, `chỗ hỏi lại giá chưa kê: ${NEW}`]] },
  { for: "E3", name: "hộp trạng thái đóng mà không trả tiêu điểm", file: SOLD, edit: noWayBack,
    red: [[/the keys are back/, "tiêu điểm không về chỗ vừa mở"]] },
  { for: "E3", name: "bảng gọi: khối hỏi không có lớp chặn", file: CALL, edit: swap("<div {...press.guard} className={ASK_PLACE}>", "<div className={ASK_PLACE}>"),
    red: [[/the Enter that asked/, "phím Enter vừa hỏi đã bấm «Thôi»"]] },
  { for: "E3", name: "bảng gọi: Enter ở ô giá đi tiếp tới «Thôi»", file: CALL, edit: enterGoesOn,
    red: [[/the Enter that asked from the price/, "phím Enter vừa hỏi đã bấm «Thôi»"]] },
  { for: "E3", name: "bảng gọi: hỏi lại cả giá chốt", file: CALL,
    edit: swap("      input = { ...input, closePrice: read.value, closeDate };", "      if (!confirmed && standing !== undefined && priceAsksAgain(standing, read.value))\n        return { kind: \"ask\", text: C.askAgain(standing, read.value) };\n      input = { ...input, closePrice: read.value, closeDate };"),
    red: [[/saves sold-here at once/, `một lần bấm không phải một lần ghi: ${AT_CALL}`]] },
  { for: "E3", name: "hộp «Đã bán» nghe luôn lần chạm vừa mở nó", file: SOLD, edit: hearsAtOnce,
    red: [[/is not closed by it/, "lần chạm vừa mở hộp đã đổi trạng thái"]] },
  { for: "E3", name: "bảng gọi: chân câu hỏi đi mất khi đang lưu", file: CALL, edit: swap(' || (busy && answered) ? (', " ? ("),
    red: [[/the call panel, and a save that failed/, "nút vừa trả lời biến mất lúc đang lưu: Kết quả cuộc gọi"]] },
  { for: "E3", name: "«Đổi giá»: câu hỏi đi mất khi đang lưu", file: SHEET, edit: swap("    setBusy(true);\n", "    setBusy(true);\n    setAsking(null);\n"),
    red: [[/the price sheet, and a save that failed/, "nút vừa trả lời biến mất lúc đang lưu: Đổi giá"]] },
  { for: "E7", name: "bảng gọi: chân câu hỏi đi mất khi đang lưu", file: CALL, edit: swap(' || (busy && answered) ? (', " ? ("),
    group: "busy (save|answer)", projects: ["1440"], only: "every save button is off|the price sheet keeps",
    red: [[/every save button is off/, "«Đúng, lưu giá này · kết quả cuộc gọi» left the page while saving at 360"]] },
  { for: "E7", name: "«Đổi giá»: câu hỏi đi mất khi đang lưu", file: SHEET, edit: swap("    setBusy(true);\n", "    setBusy(true);\n    setAsking(null);\n"),
    group: "busy (save|answer)", projects: ["1440"], only: "the price sheet keeps|red: the same measure",
    red: [[/the price sheet keeps/, "«Đổi giá · sửa nhanh» left the page while saving"]] },
  { for: "E3", name: "hỏi cả khi giá lệch đúng ngưỡng", file: RULES, edit: swap("/ previous > PRICE_SWING_ASK", "/ previous >= PRICE_SWING_ASK"),
    red: [[/the price sheet saves/, "giá không lệch nhiều mà hỏi lại"], [/the call panel saves \d/, `một lần bấm không phải một lần ghi: ${AT_CALL}`]] },
];

/** One file, or a second one where two guards stand for each other. */
const editsOf = (b) => [[b.file, b.edit], ...(b.also ? [b.also] : [])];
const read = (dir, file) => (existsSync(join(dir, file)) ? readFileSync(join(dir, file), "utf8") : "");
const which = process.argv[2];
if (which === "soat") {
  for (const b of BREAKS)
    for (const [file, edit] of editsOf(b)) {
      const was = read(ROOT, file);
      if (edit(was) === was) throw new Error(`${b.name}: changes nothing in ${file}`);
    }
  console.log(`soat: ${BREAKS.length} phép phá đều tìm thấy chỗ`);
  process.exit(0);
}
const group = GROUPS[which];
if (!group) throw new Error(`unknown group: ${which}`);

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `${which}-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
function run(args, log, env = {}) {
  const r = spawnSync("npx", args, { cwd: tree, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
}
const report = (file) => {
  if (!existsSync(file)) throw new Error(`no report ${file}`);
  return JSON.parse(readFileSync(file, "utf8"));
};
/** Every unit case: title → { red, text }. */
function units(log) {
  const json = join(home, `${log}.json`);
  run(["vitest", "run", `tests/${SLUG}.test.tsx`, "--coverage.enabled=false", "--reporter=json", `--outputFile=${json}`], log);
  const found = new Map();
  for (const file of report(json).testResults ?? [])
    for (const t of file.assertionResults ?? []) found.set(t.title, { red: t.status !== "passed", text: (t.failureMessages ?? []).join("\n") });
  return found;
}
/** Every browser case that ran: "[width] title" → { red, text }. A case inside a group of its own keeps its title. */
function pages(log, grep, projects) {
  const json = join(home, `${log}.json`);
  const from = group.config ? ["-c", group.config, group.spec] : [`tests/e2e/${SLUG}.spec.ts`];
  run(["playwright", "test", ...from, ...projects.map((p) => `--project=${p}`), `--workers=${process.env["CHL_WORKERS"] ?? 2}`,
    "--retries=0", "--reporter=json", "-g", grep], log, { PLAYWRIGHT_JSON_OUTPUT_NAME: json });
  const found = new Map();
  const walk = (suite, above) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1);
        if (!last || last.status === "skipped") continue;
        found.set(`[${t.projectName}] ${above}${spec.title}`, { red: last.status !== "passed", text: (last.errors ?? []).map((e) => e.message ?? "").join("\n") });
      }
    for (const s of suite.suites ?? []) walk(s, s.title === "by finger" ? "by finger · " : above);
  };
  for (const s of report(json).suites ?? []) walk(s, "");
  return found;
}

let ok = true;
const say = (good, line, quiet = false) => {
  if (!good) ok = false;
  if (!good || !quiet) console.log(`${good ? "đạt " : "SAI "} ${line}`);
};
// The sentence is looked for in the message that was thrown, before the picture of the code that follows it.
const thrown = (text) => text.split(/\n\s+at |\n\s+\d+ \|/)[0];
const first = (text) => thrown(text).split("\n")[0].slice(0, 170);

mkdirSync(home, { recursive: true });
git("worktree", "add", "--detach", tree, "HEAD");
let tried = 0;
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const held = group.unit ? units("head") : pages("head", group.grep, group.projects);
  for (const [name, c] of held) if (c.red) say(false, `${name}: đỏ trên HEAD — ${first(c.text)}`);
  say(held.size === group.cases, `HEAD: ${held.size} ca chạy (cần ${group.cases}), ${[...held.values()].filter((c) => c.red).length} đỏ`);
  for (const [i, b] of ok ? BREAKS.filter((x) => x.for === which).entries() : []) {
    const undo = editsOf(b).map(([file, edit]) => {
      const path = join(tree, file);
      const was = existsSync(path) ? readFileSync(path, "utf8") : null;
      const now = edit(was ?? "");
      if (now === was) throw new Error(`${b.name}: changes nothing in ${file}`);
      writeFileSync(path, now);
      return () => (was === null ? rmSync(path) : writeFileSync(path, was));
    });
    console.log(`phép ${i + 1} · ${b.name}`);
    tried += 1;
    const got = group.unit ? units(`phep-${i + 1}`) : pages(`phep-${i + 1}`, `${b.group}.*(${b.only})`, b.projects);
    for (const [aim] of b.red) say([...got.keys()].some((name) => aim.test(name)), `${aim}: có ca chạy tới`, true);
    // A control that stays green: a break that takes the whole page down is not one.
    say([...got.keys()].some((name) => !b.red.some(([aim]) => aim.test(name))), "có ca đối chứng", true);
    for (const [name, c] of got) {
      const want = b.red.find(([aim]) => aim.test(name))?.[1];
      if (want === undefined) say(!c.red, `${name}: ${c.red ? `đỏ, phải xanh — ${first(c.text)}` : "xanh"}`, true);
      else say(c.red && thrown(c.text).includes(want), `${name}: ${c.red ? "đỏ" : "không đỏ, phải đỏ"} — ${first(c.text)}`);
    }
    for (const back of undo) back();
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
say(tried === BREAKS.filter((b) => b.for === which).length, `${tried} phép phá đã chạy`);
console.log(ok ? `${which}: HEAD xanh, ${tried} phép phá đỏ đúng chỗ, đúng lời` : `${which}: KHÔNG đạt`);
process.exit(ok ? 0 : 1);

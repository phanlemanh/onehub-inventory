// E4 of the record ghi-cuoc-goi-hien-ngay (row DT-1): the two-way measure. In a throwaway worktree of HEAD it runs the
// record's two tests (the unit test of the record foot and the browser test at four widths) as they are — every cell
// green — then once per break pair, with the source broken the way the pair names: every cell the pair targets must
// turn red with its pinned sentence, every other cell must stay green. Nothing is written outside
// .acceptance-runs/ghi-cuoc-goi-hien-ngay/; the worktree is removed at the end. Exit 0 only when HEAD is green and every
// pair matches its target exactly.
//
// Usage (from the repository root, through rang/chay.sh): node _acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs
// The lane's Postgres comes from DB_LANE/DB_PORT, as for the browser test.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "ghi-cuoc-goi-hien-ngay";
const RECORD = "src/modules/listings/ui/listing-record.tsx";
const FULL = "src/modules/listings/ui/listing-record-full.tsx";
const FOOT = "src/modules/listings/ui/record-parts/call-footer.tsx";
const GRID_WRITE = "src/modules/listings/ui/use-listing-cell-edit.tsx";
const UNIT_TEST = "tests/ghi-cuoc-goi-hien-ngay.test.tsx";
const SPEC = "tests/e2e-db/ghi-cuoc-goi-hien-ngay.spec.ts";

const PINNED = {
  shown: "nút Ghi cuộc gọi chưa hiện sau khi đưa lên Đang bán",
  version: "lần ghi mang phiên bản cũ",
  label: "nhãn chưa đổi thành Đang bán",
  notKeeper: "người không giữ căn thấy nút gọi",
  noAnswer: "«Không nghe máy» ở 1440 không thêm đúng một dòng cuộc gọi",
};

/** A break: one exact text replaced in one file (it must occur exactly once). */
// `pinned`: the sentence every targeted cell must carry, by cell name (a cell red for another reason does not count).
const PAIRS = [
  {
    n: 1,
    name: "chân hồ sơ đọc căn như trang đọc lúc mở (bỏ useAsLastSaved)",
    edits: [[RECORD, "listing={useAsLastSaved(props.listing)}", "listing={props.listing}"]],
    red: [/^nut-hien:/, /^phien-ban:/, /^khong-nghe-may:/, /^nhan-va-nut:/, /^man:shows the button/],
    pinned: () => PINNED.shown,
  },
  {
    n: "1b",
    name: "chân hồ sơ đọc trạng thái như vừa lưu, phiên bản như trang đọc lúc mở",
    // Both version sources a call write takes: the record foot's listing (the call result panel, narrow work area) and
    // the grid's own count of each row's version (the call mode writes through the grid's lent write, which sends that
    // count, not the listing the record passes it — call-mode.tsx, `api.write`). Without the save moving the count on,
    // the next write carries the version the page read.
    edits: [
      [
        RECORD,
        "listing={useAsLastSaved(props.listing)}",
        "listing={{ ...useAsLastSaved(props.listing), version: props.listing.version }}",
      ],
      [GRID_WRITE, "        versions.set(id, outcome.listing.version);\n", ""],
    ],
    red: [/^phien-ban:/, /^khong-nghe-may:/, /^man:shows the button/],
    pinned: (name) => (name.startsWith("khong-nghe-may:") ? PINNED.noAnswer : PINNED.version),
  },
  {
    n: 3,
    name: "nhãn trạng thái đọc căn như trang đọc lúc mở",
    edits: [[FULL, "standardStatus: savedStatus,", "standardStatus: read.standardStatus,"]],
    red: [/^nhan-va-nut:/],
    pinned: () => PINNED.label,
  },
  {
    n: 4,
    name: "bỏ điều kiện người giữ căn của chân hồ sơ",
    edits: [
      [
        RECORD,
        '(full?.keepers ? full.keepers[view.id] : sampleKeeperOf(view.id))?.kind === "viewer" &&',
        "true &&",
      ],
    ],
    red: [/^khong-giu:/, /^man:shows no button to a list agent who does not keep/],
    pinned: () => PINNED.notKeeper,
  },
];

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();

/** Pair 2 exists only when the row changed the code of its two files: they are put back to the branch base. */
function pairTwo() {
  const base = git("merge-base", "HEAD", "origin/main");
  const changed = git("diff", "--name-only", base, "HEAD", "--", RECORD, FOOT).split("\n").filter(Boolean);
  if (changed.length === 0) return null;
  return { n: 2, name: `hai tệp sửa trả về gốc nhánh ${base.slice(0, 9)}`, base, files: changed, red: null, pinned: () => null };
}

function run(cwd, cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 28 });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** Every cell of one run: name → { red, text }. The unit test's cases are cells «man:<title>». */
function cells(cwd, out) {
  const found = new Map();
  const unit = run(cwd, "npx", ["vitest", "run", UNIT_TEST, "--coverage.enabled=false", "--reporter=json", `--outputFile=${join(out, "man.json")}`]);
  const man = JSON.parse(readFileSync(join(out, "man.json"), "utf8"));
  for (const file of man.testResults ?? [])
    for (const t of file.assertionResults ?? [])
      found.set(`man:${t.title}`, { red: t.status !== "passed", text: (t.failureMessages ?? []).join("\n") });
  const json = join(out, "e2e-db.json");
  const e2e = run(cwd, "npx", ["playwright", "test", "-c", "playwright.db.config.ts", SPEC, "--reporter=json"], {
    PLAYWRIGHT_JSON_OUTPUT_NAME: json,
  });
  writeFileSync(join(out, "run.log"), `${unit.out}\n${e2e.out}`);
  if (!existsSync(json)) throw new Error(`e2e-db gave no report (exit ${e2e.code}); see ${join(out, "run.log")}`);
  const walk = (suite, project) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const result = t.results?.at(-1) ?? {};
        const text = (result.errors ?? []).map((e) => e.message ?? "").join("\n");
        const marks = [...(t.annotations ?? []), ...(result.annotations ?? [])].filter((a) => a.type === "o");
        if (marks.length === 0 && result.status !== "skipped")
          found.set(`${spec.title}@${t.projectName ?? project}`, { red: true, text: text || "no cell reached" });
        for (const a of marks) {
          const [name, verdict] = a.description.split(" ");
          found.set(`${name}@${t.projectName ?? project}`, { red: verdict !== "xanh", text });
        }
      }
    for (const s of suite.suites ?? []) walk(s, project);
  };
  for (const s of JSON.parse(readFileSync(json, "utf8")).suites ?? []) walk(s, "");
  return found;
}

function edit(cwd, [file, from, to]) {
  const path = join(cwd, file);
  const text = readFileSync(path, "utf8");
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${file}: «${from}» occurs ${n} times, not once`);
  writeFileSync(path, text.replace(from, to));
}

/** What is wrong with one pair's run against its target, or nothing. Pair 2 (red: null) targets the cells red. */
function judge(pair, got, held) {
  const problems = [];
  // A cell HEAD had that this run never reached is not green: the test stopped before it.
  for (const key of held.keys())
    if (!got.has(key)) problems.push(`${key}: không chạy tới ô này trong lượt phá`);
  for (const [key, c] of got) {
    const name = key.split("@")[0];
    const targeted = pair.red === null ? c.red : pair.red.some((r) => r.test(name));
    if (targeted && !c.red) problems.push(`${key}: xanh, phải đỏ`);
    if (!targeted && c.red) problems.push(`${key}: đỏ, phải xanh — ${c.text.split("\n")[0]}`);
    const pinned = pair.pinned(name);
    if (targeted && c.red && pinned && !c.text.includes(pinned)) problems.push(`${key}: đỏ mà không mang câu «${pinned}»`);
  }
  return problems;
}

const report = (label, got) => {
  const red = [...got].filter(([, c]) => c.red).map(([k]) => k);
  console.log(`${label}: ${red.length}/${got.size} ô đỏ`);
  for (const k of red) console.log(`  đỏ  ${k}`);
};

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const home = join(ROOT, ".acceptance-runs", SLUG, `hai-chieu-${stamp}`);
const tree = join(home, "cay");
mkdirSync(home, { recursive: true });
git("worktree", "add", "--detach", tree, "HEAD");
let ok = true;
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  mkdirSync(join(home, "head"), { recursive: true });
  const held = cells(tree, join(home, "head"));
  report("held: HEAD", held);
  if (![...held.values()].some((c) => c.red)) console.log("held: HEAD (green)");
  if ([...held.values()].some((c) => c.red)) {
    ok = false;
    console.log("HEAD không xanh: phép đo dừng trước các cặp phá.");
  } else {
    const two = pairTwo();
    if (two === null)
      for (const key of held.keys())
        console.log(`ca ${key} xanh trên gốc nhánh — giữ làm lưới`);
    const pairs = two ? [PAIRS[0], two, ...PAIRS.slice(1)] : PAIRS;
    for (const pair of pairs) {
      const out = join(home, `cap-${pair.n}`);
      mkdirSync(out, { recursive: true });
      if (pair.edits) for (const e of pair.edits) edit(tree, e);
      else execFileSync("git", ["checkout", pair.base, "--", ...pair.files], { cwd: tree });
      const got = cells(tree, out);
      execFileSync("git", ["checkout", "HEAD", "--", "."], { cwd: tree });
      report(`cặp ${pair.n} (${pair.name})`, got);
      const problems = judge(pair, got, held);
      for (const p of problems) console.log(`  SAI ${p}`);
      if (problems.length > 0) ok = false;
    }
  }
} catch (e) {
  ok = false;
  console.error(`hai-chieu: ${e instanceof Error ? e.message : String(e)}`);
} finally {
  git("worktree", "remove", "--force", tree);
}
console.log(ok ? "hai-chieu: đạt" : "hai-chieu: KHÔNG đạt");
process.exit(ok ? 0 : 1);

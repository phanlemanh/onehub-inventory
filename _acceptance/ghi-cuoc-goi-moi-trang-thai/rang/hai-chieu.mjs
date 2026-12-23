// E9 of the record ghi-cuoc-goi-moi-trang-thai (row DT-2): the two-way measure. In a throwaway worktree of HEAD it runs
// the record's four tests (the pure rules, the screen, the database door, the browser at four widths) as they are —
// every cell green — then once per break pair of evals.yaml, with the source broken the way the pair names: every cell
// the pair targets must turn red with its pinned sentence, every other cell must stay green, and a cell HEAD had must
// still be reached. Nothing is written outside .acceptance-runs/ghi-cuoc-goi-moi-trang-thai/; the worktree is removed
// at the end, and the tree being graded is never touched. Exit 0 only when HEAD is green and every pair matches.
//
// Usage (from the repository root, through rang/chay.sh): node _acceptance/ghi-cuoc-goi-moi-trang-thai/rang/hai-chieu.mjs
// [--cap <n>[,<n>]] runs only the pairs named. The lane's Postgres comes from DB_LANE/DB_PORT.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "ghi-cuoc-goi-moi-trang-thai";
const PIN = `${SLUG}: `;
const FOOT = "src/modules/listings/ui/record-parts/call-footer.tsx";
const HTTP = "src/modules/listings/listings-http.ts";
const DOOR = "src/modules/listings/save-door.ts";
const TABLE = "src/modules/listings/owner-call.ts";
const LABELS = "ontology/labels.yaml";
const SUITES = [
  // A vitest path is a substring filter: without the exclude, the rule suite runs the screen file again under its own name.
  {
    group: "luat",
    args: [
      "vitest",
      "run",
      "tests/ghi-cuoc-goi-moi-trang-thai.test.ts",
      "--exclude",
      "tests/ghi-cuoc-goi-moi-trang-thai.test.tsx",
      "--coverage.enabled=false",
    ],
  },
  { group: "man", args: ["vitest", "run", "tests/ghi-cuoc-goi-moi-trang-thai.test.tsx", "--coverage.enabled=false"] },
  {
    group: "db",
    args: ["vitest", "run", "-c", "vitest.db.config.ts", "tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts"],
  },
];
const SPEC = "tests/e2e-db/ghi-cuoc-goi-moi-trang-thai.spec.ts";
const WIDTHS = ["360", "414", "1024", "1440"];
const NOT_ACTIVE = "(Incomplete|Pending|Hold|Closed|Withdrawn)";

/** The sentence a red cell must carry, by the start of its key; null: any red counts. */
const pinnedBy = (rules) => (key) => rules.find(([re]) => re.test(key))?.[1] ?? null;

/**
 * The nine pairs of evals.yaml. `edits`: one exact text replaced in one file (it must occur exactly once); `add`: a file
 * written into the copy; `after`: a command run in the copy once the edits are in. `red`: the cells the pair targets.
 */
const PAIRS = [
  {
    n: 1,
    name: "trả lại điều kiện «Đang bán» ở chân hồ sơ",
    edits: [
      [
        FOOT,
        "if (!callFooterShown(roles, keeper)) return null;",
        'if (!callFooterShown(roles, keeper) || listing.standardStatus !== "Active") return null;',
      ],
    ],
    red: [
      /^man:.*nut-6-trang-thai/,
      new RegExp(`^nut-24-o:${NOT_ACTIVE}:`),
      new RegExp(`^chi-ghi-15-o:${NOT_ACTIVE}:`),
      /^ban-lai-4-o:/,
      /^muc-thieu-1440:/,
      // With no button the result sheet does not open, so it cannot be measured (vua-khung, round 2).
      new RegExp(`^vua-khung:${NOT_ACTIVE}:`),
    ],
    // With no button there is no call: every browser cell on a listing that is not Active names the missing button.
    pinned: pinnedBy([
      [/^man:.*nut-6-trang-thai|^(nut-24-o|chi-ghi-15-o|ban-lai-4-o|muc-thieu-1440):/, `${PIN}không có nút gọi ở trạng thái`],
    ]),
  },
  {
    n: 2,
    name: "trả lại điều kiện «Đang bán» ở cửa máy chủ",
    edits: [
      [
        HTTP,
        "if (!mine || listing.listAgentKey !== door.ctx.userId) return { kind: \"forbidden\" };",
        'if (!mine || listing.listAgentKey !== door.ctx.userId || listing.standardStatus !== "Active") return { kind: "forbidden" };',
      ],
    ],
    red: [
      new RegExp(`^db:doi-can-16-o.* > ${NOT_ACTIVE} · `),
      new RegExp(`^db:chi-ghi-15-o.* > ${NOT_ACTIVE} · `),
      /^db:bo-sung-4-o/,
      new RegExp(`^db:khong-hop-6-o.* > ${NOT_ACTIVE} refuses`),
      /^db:mang-thu-3-o.*(closed|still paused)/,
      new RegExp(`^chi-ghi-15-o:${NOT_ACTIVE}:`),
      /^ban-lai-4-o:/,
      /^muc-thieu-1440:/,
      // The other company's own paused listing refuses the call too: E7's positive control turns red (round 2).
      /^db:ai-ghi-4-o.*another company/,
    ],
    pinned: pinnedBy([
      [/^db:(doi-can|chi-ghi)|^chi-ghi-15-o:|^ban-lai-4-o:du:/, `${PIN}máy chủ từ chối cuộc gọi ở`],
    ]),
  },
  {
    n: 3,
    name: "bỏ kiểm kết quả theo trạng thái ở máy chủ",
    edits: [[DOOR, '  if (!outcomeFits(status, outcome)) return "bad";\n', ""]],
    red: [/^db:khong-hop-6-o/, /^luat:.*outside the row of/],
    pinned: pinnedBy([[/^db:khong-hop-6-o/, `${PIN}máy chủ nhận kết quả không hợp`]]),
  },
  {
    n: 4,
    name: "bỏ readyToList khỏi «Đã đủ thông tin»",
    edits: [[DOOR, "NEEDS_READY.has(change.outcome)", 'change.outcome === "OwnerResumed"']],
    red: [/^db:bo-sung-4-o.*(no legal status: «details|no price: «details)/, /^luat:.*not ready to list/, /^muc-thieu-1440:/],
    pinned: pinnedBy([[/^db:bo-sung-4-o|^muc-thieu-1440:/, `${PIN}căn chưa đủ mà lên Đang bán`]]),
  },
  {
    n: 5,
    name: "nới vai: cửa máy chủ và luật hàng của owner_calls nhận người không giữ căn",
    edits: [[HTTP, "if (!mine || listing.listAgentKey !== door.ctx.userId) return { kind: \"forbidden\" };", "void mine;"]],
    add: [
      [
        "db/migrations/999_hai_chieu_noi_vai.sql",
        "drop policy owner_calls_insert_by_permission on owner_calls;\n" +
          "create policy owner_calls_insert_by_permission on owner_calls as restrictive for insert with check (true);\n",
      ],
    ],
    red: [/^db:ai-ghi-4-o.*(does not keep|team lead|insert under the API role)/],
    pinned: pinnedBy([[/^db:ai-ghi-4-o.*(does not keep|team lead)/, "ghi được cuộc gọi"]]),
  },
  {
    n: 6,
    name: "bỏ readyToList khỏi «Chủ bán lại»",
    edits: [[DOOR, "NEEDS_READY.has(change.outcome)", 'change.outcome === "DetailsCompleted"']],
    red: [/^db:bo-sung-4-o.*paused listing/, /^luat:.*not ready to list/, /^ban-lai-4-o:thieu-phap-ly:/],
    pinned: pinnedBy([
      [/^db:bo-sung-4-o|^ban-lai-4-o:/, `${PIN}căn Tạm ngừng chưa đủ mà lên Đang bán`],
    ]),
  },
  {
    n: 7,
    name: "lối tắt «không đổi căn» chỉ nhận «Không nghe máy»",
    edits: [[HTTP, "RECORD_ONLY_OUTCOMES.has(change.outcome)", 'change.outcome === "NoAnswer"']],
    red: [/^db:chi-ghi-15-o.* · (Talked|StillPaused|WantsToRelist) /, /^chi-ghi-15-o:[A-Za-z]+:(Talked|StillPaused|WantsToRelist):/],
    pinned: pinnedBy([[/^db:chi-ghi-15-o/, `${PIN}kết quả chỉ ghi`]]),
  },
  {
    n: 8,
    name: "bỏ «Chủ tạm ngừng» khỏi dòng Đang bán",
    edits: [
      [
        TABLE,
        '    "SoldElsewhere",\n    "OwnerPaused",\n    "OwnerChangedMind",\n    "Talked",\n    "NoAnswer",\n  ],\n  Pending',
        '    "SoldElsewhere",\n    "OwnerChangedMind",\n    "Talked",\n    "NoAnswer",\n  ],\n  Pending',
      ],
    ],
    red: [
      /^luat:.*outcomes of Active match/,
      /^luat:.*Active · OwnerPaused/,
      /^man:.*danh-sach-6-o/,
      /^db:doi-can-16-o.* > Active · OwnerPaused/,
    ],
    pinned: pinnedBy([[/^luat:.*outcomes of Active|^man:.*danh-sach/, `${PIN}thiếu OwnerPaused ở Active`]]),
  },
  {
    n: 9,
    name: "đổi nhãn một kết quả cũ trong labels.yaml",
    edits: [[LABELS, "    pref: Giữ giá\n", "    pref: Giữ nguyên giá\n"]],
    after: ["make", "-s", "gen"],
    // The screen test pins the words of every outcome too, so it reddens with the old reading.
    red: [/^db:cu-6-o.*keeps the words/, /^man:.*danh-sach-6-o/],
    pinned: pinnedBy([[/^db:cu-6-o/, `${PIN}cuộc gọi cũ PriceKept đọc khác tên`]]),
  },
];

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();

function run(cwd, cmd, args, env = {}) {
  const r = spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 28 });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** Every cell of one run: key → { red, text }. Vitest cases are «<group>:<describe> > <title>», browser cells «<name>:<width>». */
function cells(cwd, out) {
  const found = new Map();
  const logs = [];
  for (const s of SUITES) {
    const file = join(out, `${s.group}.json`);
    const r = run(cwd, "npx", [...s.args, "--reporter=json", `--outputFile=${file}`]);
    logs.push(r.out);
    if (!existsSync(file)) throw new Error(`${s.group} gave no report (exit ${r.code}); see ${join(out, "run.log")}`);
    for (const f of JSON.parse(readFileSync(file, "utf8")).testResults ?? [])
      for (const t of f.assertionResults ?? [])
        found.set(`${s.group}:${[...(t.ancestorTitles ?? []), t.title].join(" > ")}`, {
          red: t.status !== "passed",
          text: (t.failureMessages ?? []).join("\n"),
        });
  }
  const json = join(out, "e2e-db.json");
  const e2e = run(
    cwd,
    "npx",
    ["playwright", "test", "-c", "playwright.db.config.ts", SPEC, ...WIDTHS.map((w) => `--project=${w}`), "--reporter=json"],
    { PLAYWRIGHT_JSON_OUTPUT_NAME: json },
  );
  logs.push(e2e.out);
  writeFileSync(join(out, "run.log"), logs.join("\n"));
  if (!existsSync(json)) throw new Error(`e2e-db gave no report (exit ${e2e.code}); see ${join(out, "run.log")}`);
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const result = t.results?.at(-1) ?? {};
        if (result.status === "skipped") continue;
        const text = (result.errors ?? []).map((e) => e.message ?? "").join("\n");
        const marks = [...(t.annotations ?? []), ...(result.annotations ?? [])].filter((a) => a.type === "o");
        if (marks.length === 0)
          found.set(`${spec.title}:${t.projectName}`, { red: result.status !== "passed", text: text || "no cell reached" });
        for (const a of marks) {
          const [name, verdict] = a.description.split(" ");
          found.set(`${name}:${t.projectName}`, { red: verdict !== "xanh", text });
        }
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of JSON.parse(readFileSync(json, "utf8")).suites ?? []) walk(s);
  return found;
}

function edit(cwd, [file, from, to]) {
  const path = join(cwd, file);
  const text = readFileSync(path, "utf8");
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${file}: «${from.slice(0, 80)}» occurs ${n} times, not once`);
  writeFileSync(path, text.replace(from, to));
}

/** What is wrong with one pair's run against its target, or nothing. */
function judge(pair, got, held) {
  const problems = [];
  for (const key of held.keys()) if (!got.has(key)) problems.push(`${key}: không chạy tới ô này trong lượt phá`);
  for (const [key, c] of got) {
    const targeted = pair.red.some((r) => r.test(key));
    if (targeted && !c.red) problems.push(`${key}: xanh, phải đỏ`);
    if (!targeted && c.red) problems.push(`${key}: đỏ, phải xanh — ${c.text.split("\n")[0]}`);
    const pinned = pair.pinned(key);
    if (targeted && c.red && pinned && !c.text.includes(pinned))
      problems.push(`${key}: đỏ mà không mang câu «${pinned}»`);
  }
  return problems;
}

const report = (label, got) => {
  const red = [...got].filter(([, c]) => c.red).map(([k]) => k);
  console.log(`${label}: ${red.length}/${got.size} ô đỏ`);
  for (const k of red) console.log(`  đỏ  ${k}`);
};

const only = (() => {
  const i = process.argv.indexOf("--cap");
  return i < 0 ? null : new Set(process.argv[i + 1].split(",").map(Number));
})();
/** The graded tree as git sees it: HEAD, and every changed or untracked file with the hash of its bytes. */
const treeState = () =>
  `${git("rev-parse", "HEAD")}\n${git("status", "--porcelain", "--untracked-files=all", "--", ".", ":!.acceptance-runs")}\n${git("diff", "HEAD")}`;
const before = treeState();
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
  if ([...held.values()].some((c) => c.red)) {
    ok = false;
    console.log("HEAD không xanh: phép đo dừng trước các cặp phá.");
  } else {
    console.log("held: HEAD (green)");
    for (const pair of PAIRS.filter((p) => !only || only.has(p.n))) {
      const out = join(home, `cap-${pair.n}`);
      mkdirSync(out, { recursive: true });
      for (const e of pair.edits ?? []) edit(tree, e);
      for (const [file, text] of pair.add ?? []) writeFileSync(join(tree, file), text);
      if (pair.after) execFileSync(pair.after[0], pair.after.slice(1), { cwd: tree, stdio: "pipe" });
      const got = cells(tree, out);
      execFileSync("git", ["checkout", "HEAD", "--", "."], { cwd: tree });
      execFileSync("git", ["clean", "-fdq", "--", "db/migrations"], { cwd: tree });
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
// The tree being graded is never touched: its status is the same before and after.
if (treeState() !== before) {
  ok = false;
  console.log("hai-chieu: cây đang chấm đã đổi trong lúc đo");
}
console.log(ok ? "hai-chieu: đạt" : "hai-chieu: KHÔNG đạt");
process.exit(ok ? 0 : 1);

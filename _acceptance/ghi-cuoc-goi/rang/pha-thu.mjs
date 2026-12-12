#!/usr/bin/env node
// Break pairs of the record ghi-cuoc-goi (row 14a): the table «Cặp phá thử» at the head of evals.yaml (eval E11). Each
// pair replaces one pinned snippet of one file, runs the narrow group of chay.sh that measures it, and asks for a
// non-zero exit with the pinned message in the output; then it puts the file back.
//
// Unlike the hom-nay runner, no break ever touches the tree being graded: the pairs run in a temporary worktree built
// from HEAD at .acceptance-runs/ghi-cuoc-goi/pha-thu-<run>/ (ignored by git), with the main checkout's node_modules
// linked in, and the worktree is removed at the end, however the run ends. The db pairs run on the lane's Postgres
// (DB_LANE/DB_PORT, as chay.sh sets them); their test builds its own database from the worktree's migrations and drops
// it when done. The tree being graded must not change by one byte: `git status --porcelain` is compared before and after.
//
// Usage: node pha-thu.mjs [pair name …]   ·   --doan checks only that every snippet occurs once in HEAD, runs nothing.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const CHAY = "_acceptance/ghi-cuoc-goi/rang/chay.sh";
const RUNS = ".acceptance-runs/ghi-cuoc-goi";

/** The number of pairs evals.yaml pins («Tổng 20 cặp»); the run is red when the list below holds another number. */
export const PAIR_COUNT = 20;

const PIN = "src/components/candidate/record-pin.ts";
const RULES = "src/modules/listings/ui/record-parts/call-mode-rules.ts";
const FEES = "src/modules/company-config/fee-schedule.ts";
const CALC = "src/modules/listings/ui/record-parts/call-calc.tsx";
const MODE = "src/modules/listings/ui/record-parts/call-mode.tsx";
const FOOTER = "src/modules/listings/ui/record-parts/call-footer.tsx";
const HTTP = "src/modules/listings/listings-http.ts";
const CALLS = "src/modules/listings/owner-calls.ts";
const CREATE = "src/modules/listings/create.ts";
const TABLE = "db/migrations/034_cuoc_goi_chu_nha.sql";
const SHARE = "src/lib/share/index.ts";
const LABELS = "src/generated/labels.ts";

/**
 * One pair: file, exact snippet (must occur once), its replacement, optionally a second snippet of the same file
 * (`them`), the group of chay.sh to run, the pinned message.
 */
export const PAIRS = [
  {
    ten: "pha-thu-rong-het-man",
    tep: PIN,
    tu: "Math.min(CALL_MAX_WIDTH, area * PIN_MAX_SHARE, room - CALL_GRID_FLOOR)",
    thanh: "Math.min(area * PIN_MAX_SHARE, room - CALL_GRID_FLOOR)",
    nhom: "luat",
    ghim: "do-rong-15-o: ngăn rộng quá 768",
  },
  {
    ten: "pha-thu-bang-duoi-480",
    tep: PIN,
    tu: "Math.min(CALL_MAX_WIDTH, area * PIN_MAX_SHARE, room - CALL_GRID_FLOOR)",
    thanh: "Math.min(CALL_MAX_WIDTH, area * PIN_MAX_SHARE)",
    nhom: "luat",
    ghim: "do-rong-15-o: bảng còn dưới 480",
  },
  // The day counted as 24 hours of the machine's clock instead of the Vietnam calendar day.
  {
    ten: "pha-thu-ngay-theo-may",
    tep: RULES,
    tu: "confirmedDays: confirmationAge(listing.lastConfirmedAt, now),",
    thanh:
      "confirmedDays: listing.lastConfirmedAt\n" +
      "      ? Math.floor((now.getTime() - Date.parse(listing.lastConfirmedAt)) / 86_400_000)\n" +
      "      : null,",
    nhom: "luat",
    ghim: "dau-ngan-10-o: ngày đếm theo múi giờ của máy",
  },
  // The owner's price rounded down to the million instead of up.
  {
    ten: "pha-thu-tron-xuong",
    tep: FEES,
    tu: "const price = Number(((exact + round - 1n) / round) * round);",
    thanh: "const price = Number((exact / round) * round);",
    nhom: "tinh-gia",
    ghim: "tinh-nguoc-24-o: về tay dưới số đã gõ",
  },
  // A brokerage rate typed for one sum is sent to the server.
  {
    ten: "pha-thu-mo-gioi-luu",
    tep: CALC,
    tu: "onChange={(e) => recalc({ ...calc, broker: e.target.value })}",
    thanh:
      "onChange={(e) => {\n" +
      "              recalc({ ...calc, broker: e.target.value });\n" +
      '              void fetch("/api/v1/fee-schedule", { method: "PUT", body: e.target.value });\n' +
      "            }}",
    nhom: "man",
    ghim: "tinh-gia-khong-ghi: có yêu cầu ghi",
  },
  // The mode's letter keys work inside a text field.
  {
    ten: "pha-thu-chu-trong-o-chu",
    tep: MODE,
    tu: "if (isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;",
    thanh: "if (e.altKey || e.metaKey || e.ctrlKey) return;",
    nhom: "man",
    ghim: "phim-ket-qua-16-o: chữ trong ô chữ chọn kết quả",
  },
  // A number pressed anywhere in the mode answers the first detail.
  {
    ten: "pha-thu-so-ngoai-nhom",
    tep: MODE,
    tu: 'import { CallMissing } from "./call-missing";',
    thanh: 'import { CallMissing, answersOf } from "./call-missing";',
    them: {
      tu: "if (isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;",
      thanh:
        "if (isTyping(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;\n" +
        "    if (/^[1-9]$/.test(e.key)) {\n" +
        '      const pick = answersOf("furnished", w)[Number(e.key) - 1];\n' +
        "      if (pick) change({ answers: { ...draft.answers, furnished: pick.value } });\n" +
        "      return;\n" +
        "    }",
    },
    nhom: "man",
    ghim: "con-thieu-16-o: phím số ngoài nhóm chọn câu trả lời",
  },
  // The call written a second time before the one that closes the save.
  {
    ten: "pha-thu-hai-dong-cuoc-goi",
    tep: HTTP,
    tu: "          // Row 14a: the call last, in the same transaction as the change and its events.\n",
    thanh:
      "          // Row 14a: the call last, in the same transaction as the change and its events.\n" +
      '          if (change.field === "call") await recordOwnerCall(c, id, { outcome: change.outcome, note: null });\n',
    nhom: "db",
    ghim: "luu-mot-lan-24-o: không đúng một dòng cuộc gọi",
  },
  // «No answer» goes down the ordinary save: the listing's version and row change.
  {
    ten: "pha-thu-khong-nghe-doi-can",
    tep: HTTP,
    tu: 'if (change.field === "call" && change.outcome === "NoAnswer") {',
    thanh: 'if (change.field === "call" && change.outcome === "NoAnswer" && false) {',
    nhom: "db",
    ghim: "luu-mot-lan-24-o: không nghe máy đổi căn",
  },
  // The call written before the checks: a save refused afterwards still commits it.
  {
    ten: "pha-thu-tu-choi-con-ghi",
    tep: HTTP,
    tu: '          if (change.field === "call") {\n            const roles = await c.query("select app.member_roles() as roles");\n',
    thanh:
      '          if (change.field === "call") {\n' +
      "            await recordOwnerCall(c, id, { outcome: change.outcome, note: null });\n" +
      '            const roles = await c.query("select app.member_roles() as roles");\n',
    nhom: "db",
    ghim: "tu-choi-khong-ghi: còn dòng sau khi bị từ chối",
  },
  // The table's read rule without the company: every company's calls show.
  {
    ten: "pha-thu-bo-khoa-san",
    tep: TABLE,
    tu: "create policy owner_calls_read on owner_calls for select\n  using (company_id = app.current_company_id());",
    thanh: "create policy owner_calls_read on owner_calls for select\n  using (true);",
    nhom: "db",
    ghim: "cuoc-goi-cach-ly: thấy dòng của sàn khác",
  },
  // The note returned to every reader, whatever their permission on the owner's phone.
  {
    ten: "pha-thu-ghi-chu-ca-san",
    tep: CALLS,
    tu: "then note end as note",
    thanh: "then note else note end as note",
    nhom: "db",
    ghim: "ghi-chu-theo-quyen: người không được xem số chủ nhà đọc được ghi chú",
  },
  // The draft kept in the browser's storage before the save.
  {
    ten: "pha-thu-luu-tren-may",
    tep: MODE,
    tu: "    const out = await write(listing.id, built.change);\n",
    thanh:
      '    window.localStorage.setItem("ghi-cuoc-goi:nhap", JSON.stringify(draft));\n' +
      "    const out = await write(listing.id, built.change);\n",
    nhom: "man",
    ghim: "loi-luu-6-o: có ghi vào bộ nhớ của trình duyệt",
  },
  // «Đã lưu» said before the server answered.
  {
    ten: "pha-thu-bao-da-luu-som",
    tep: MODE,
    tu: "    const out = await write(listing.id, built.change);\n",
    thanh:
      "    notifyResult({ message: M.saved(unitName) });\n" +
      "    const out = await write(listing.id, built.change);\n",
    nhom: "man",
    ghim: "loi-luu-6-o: báo đã lưu khi máy chủ chưa trả",
  },
  // The button without the keeper: every list agent gets it on an Active listing.
  {
    ten: "pha-thu-khong-loc-vai",
    tep: FOOTER,
    tu: 'roles.includes("ListAgent") && keeper?.kind === "viewer" && listing.standardStatus === "Active"',
    thanh: 'roles.includes("ListAgent") && listing.standardStatus === "Active"',
    nhom: "man",
    ghim: "nut-48-o: người không giữ thấy nút",
  },
  // The share door takes the reader of the calls into its own code. (A bare `export *` its code never uses is no
  // path for data, and the walk of ra-ngoai rightly does not follow it.)
  {
    ten: "pha-thu-sharing-doc",
    tep: SHARE,
    tu: "export type ShareOutcome =",
    thanh:
      'import { readOwnerCalls } from "@/modules/listings/owner-calls";\n\n' +
      "export const callsForShare = readOwnerCalls;\n\nexport type ShareOutcome =",
    nhom: "ra-ngoai",
    ghim: "ra-ngoai: thư mục ra ngoài tới được dữ liệu cuộc gọi",
  },
  {
    ten: "pha-thu-ket-qua-671",
    tep: RULES,
    tu: "return panelWidth >= RESULT_ROW_MIN ? 4 : 2;",
    thanh: "return panelWidth >= RESULT_ROW_MIN - 1 ? 4 : 2;",
    nhom: "luat",
    ghim: "ket-qua-tu-672: bốn nút một hàng ở ngăn hẹp hơn 672",
  },
  // One outcome loses its label in the generated labels (the tests read them there).
  {
    ten: "pha-thu-bo-nhan-ket-qua",
    tep: LABELS,
    tu: '  OwnerCallNoAnswer: {"pref": "Không nghe máy"},\n',
    thanh: "",
    nhom: "mo-hinh",
    ghim: "khai-niem-cuoc-goi: thiếu nhãn của kết quả",
  },
  // «No answer» sends the details answered on screen.
  {
    ten: "pha-thu-k-gui-muc",
    tep: RULES,
    tu: '  if (outcome === "NoAnswer") return { ok: true, change: base };\n',
    thanh: "",
    nhom: "man",
    ghim: "k-bo-muc-thong-tin: gửi mục thông tin kèm Không nghe máy",
  },
  // Undoing an import removes a listing someone called the owner about (Hỏi-8).
  {
    ten: "pha-thu-go-nhap-xoa-goi",
    tep: CREATE,
    tu: "\n       and not exists (select from owner_calls o where o.listing_id = l.id)",
    thanh: "",
    nhom: "db",
    ghim: "go-nhap-giu-can-co-cuoc-goi: căn có cuộc gọi bị xoá",
  },
];

/** The text with `tu` replaced by `thanh`; `tu` must occur exactly once. */
function broken(text, { tu, thanh }) {
  const first = text.indexOf(tu);
  const count = first === -1 ? 0 : text.split(tu).length - 1;
  if (count !== 1) throw new Error(`đoạn ghim gặp ${count} lần, cần đúng 1`);
  return text.slice(0, first) + thanh + text.slice(first + tu.length);
}

const git = (cwd, ...args) => spawnSync("git", args, { cwd, encoding: "utf8" });

/** Checks every snippet against HEAD without running anything; the problems, one line each. */
function snippetProblems(list) {
  const out = [];
  for (const p of list) {
    const show = git(ROOT, "show", `HEAD:${p.tep}`);
    if (show.status !== 0) {
      out.push(`${p.ten}: ${p.tep} không có ở HEAD`);
      continue;
    }
    try {
      const once = broken(show.stdout, p);
      if (p.them) broken(once, p.them);
    } catch (e) {
      out.push(`${p.ten}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return out;
}

let child = null;
let tree = null;

/** Removes the temporary worktree; safe to call twice. */
function dropTree() {
  if (!tree) return;
  git(ROOT, "worktree", "remove", "--force", tree);
  if (existsSync(tree)) rmSync(tree, { recursive: true, force: true });
  git(ROOT, "worktree", "prune");
  tree = null;
}

function stop(signal) {
  // The child leads its own process group (detached), so the group goes too.
  if (child?.pid) {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      // already gone
    }
  }
  dropTree();
  console.log(`DO dừng giữa chừng (${signal}) — đã gỡ worktree tạm, cây đang chấm không bị chạm`);
  process.exit(130);
}

/** Runs one group of chay.sh inside the temporary worktree. */
function chay(nhom) {
  return new Promise((done) => {
    let out = "";
    child = spawn("bash", [CHAY, nhom], { cwd: tree, detached: true, env: process.env });
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (status) => {
      child = null;
      done({ status, out });
    });
  });
}

async function run(pair) {
  const path = join(tree, pair.tep);
  const original = readFileSync(path, "utf8");
  try {
    const once = broken(original, pair);
    writeFileSync(path, pair.them ? broken(once, pair.them) : once);
    const r = await chay(pair.nhom);
    if (r.status === 0) return { ok: false, why: "nhóm vẫn xanh trên bản phá" };
    if (!r.out.includes(pair.ghim)) return { ok: false, why: `đỏ nhưng thiếu câu ghim «${pair.ghim}»` };
    return { ok: true };
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message : String(e) };
  } finally {
    writeFileSync(path, original);
  }
}

/** A worktree of HEAD under .acceptance-runs/, with the main checkout's node_modules and the drawn glossary. */
function buildTree() {
  const at = resolve(ROOT, RUNS, `pha-thu-${Date.now()}`);
  mkdirSync(dirname(at), { recursive: true });
  const made = git(ROOT, "worktree", "add", "--detach", at, "HEAD");
  if (made.status !== 0) throw new Error(`không dựng được worktree tạm: ${made.stderr.trim()}`);
  tree = at;
  symlinkSync(join(ROOT, "node_modules"), join(at, "node_modules"), "dir");
  // Drawn files (make derived) are not in git; the model test reads the glossary.
  for (const drawn of ["ontology/glossary.md", "wiki/log.md", "wiki/index.md"])
    if (existsSync(join(ROOT, drawn)) && !existsSync(join(at, drawn)))
      writeFileSync(join(at, drawn), readFileSync(join(ROOT, drawn)));
}

async function main() {
  const args = process.argv.slice(2);
  const onlySnippets = args.includes("--doan");
  const chosen = args.filter((a) => a !== "--doan");
  const list = chosen.length > 0 ? PAIRS.filter((p) => chosen.includes(p.ten)) : PAIRS;
  let red = false;
  if (PAIRS.length !== PAIR_COUNT) {
    console.log(`DO danh sách có ${PAIRS.length} cặp, evals.yaml ghim ${PAIR_COUNT}`);
    red = true;
  }
  const unknown = chosen.filter((n) => !PAIRS.some((p) => p.ten === n));
  if (unknown.length > 0) {
    console.log(`DO không có cặp: ${unknown.join(", ")}`);
    red = true;
  }
  const problems = snippetProblems(list);
  for (const p of problems) console.log(`DO ${p}`);
  if (problems.length > 0 || onlySnippets) {
    if (onlySnippets && problems.length === 0) console.log(`đoạn ghim: ${list.length}/${list.length} gặp đúng một lần ở HEAD`);
    process.exitCode = problems.length > 0 || red ? 1 : 0;
    return;
  }
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(signal, () => stop(signal));
  const before = git(ROOT, "status", "--porcelain").stdout;
  let passed = 0;
  try {
    buildTree();
    for (const pair of list) {
      const r = await run(pair);
      if (r.ok) passed += 1;
      console.log(r.ok ? `đỏ đúng ${pair.ten}` : `DO ${pair.ten} — ${r.why}`);
    }
  } finally {
    dropTree();
  }
  if (git(ROOT, "status", "--porcelain").stdout !== before) {
    console.log("DO cây đang chấm đổi sau khi chạy (git status khác lúc đầu)");
    red = true;
  }
  console.log(`pha-thu: ${passed}/${list.length}`);
  if (red || passed !== list.length) process.exitCode = 1;
}

// Only as the main script: a file that imports this one (a syntax check, a tool) never builds a worktree.
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) await main();

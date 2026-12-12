#!/usr/bin/env node
// Break pairs of the record can-cu-tra-gia (row 14b): the table «Cặp phá thử» at the head of evals.yaml (eval E11). Each
// pair replaces one pinned snippet of one file, runs the narrow group of chay.sh that measures it, and asks for a
// non-zero exit with the pinned message in the output; then it puts the file back.
//
// No break ever touches the tree being graded: the pairs run in a temporary worktree built from HEAD at
// .acceptance-runs/can-cu-tra-gia/pha-thu-<run>/ (ignored by git), with the main checkout's node_modules linked in, and
// the worktree is removed at the end, however the run ends. The db pairs run on the lane's Postgres (DB_LANE/DB_PORT, as
// chay.sh sets them); their test builds its own database from the worktree's migrations and drops it when done, so a
// break in a migration lives only in that database. The tree being graded must not change by one byte:
// `git status --porcelain` is compared before and after. The engine is row 14a's (ghi-cuoc-goi/rang/pha-thu.mjs).
//
// Usage: node pha-thu.mjs [pair name …]   ·   --doan checks only that every snippet occurs once in HEAD, runs nothing.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const CHAY = "_acceptance/can-cu-tra-gia/rang/chay.sh";
const RUNS = ".acceptance-runs/can-cu-tra-gia";

/** The number of pairs evals.yaml pins («Tổng 21 cặp»); the run is red when the list below holds another number. */
export const PAIR_COUNT = 21;

const RULES = "src/modules/listings/comparables.ts";
const COMPARABLES = "src/modules/listings/comparables-read.ts";
const MODE = "src/modules/listings/ui/record-parts/call-mode.tsx";
const MODE_RULES = "src/modules/listings/ui/record-parts/call-mode-rules.ts";
const TAB = "src/modules/listings/ui/record-parts/compare-tab.tsx";
const HISTORY = "src/modules/listings/ui/record-parts/history.tsx";
const HTTP = "src/modules/listings/listings-http.ts";
const WRITE = "src/modules/listings/floor-price-write.ts";
const CREATE = "src/modules/listings/create.ts";
const FLOOR_DOOR = "src/modules/contacts/floor-prices-http.ts";
const TABLE = "db/migrations/036_gia_day_chu_noi.sql";
const SHARE = "src/lib/share/index.ts";
const LABELS = "src/generated/labels.ts";

/**
 * One pair: file, exact snippet (must occur once), its replacement, optionally a second snippet of the same file
 * (`them`), the group of chay.sh to run, the pinned message.
 */
export const PAIRS = [
  // «So giá» put first in the tab row.
  {
    ten: "pha-thu-tab-dau",
    tep: MODE,
    tu: '        <TabsList variant="line">\n',
    thanh:
      '        <TabsList variant="line">\n' +
      "          {comparing ? (\n" +
      '            <TabsTrigger value="compare" data-call-tab="compare">\n' +
      "              {COMPARE_COPY.tab}\n" +
      "            </TabsTrigger>\n" +
      "          ) : null}\n",
    them: {
      tu:
        '          <TabsTrigger value="history">{w("ListingHistory")}</TabsTrigger>\n' +
        "          {comparing ? (\n" +
        '            <TabsTrigger value="compare" data-call-tab="compare">\n' +
        "              {COMPARE_COPY.tab}\n" +
        "            </TabsTrigger>\n" +
        "          ) : null}\n",
      thanh: '          <TabsTrigger value="history">{w("ListingHistory")}</TabsTrigger>\n',
    },
    nhom: "man",
    ghim: "hang-tab-8-o: So giá không đứng cuối",
  },
  // The same building read by its name instead of the catalog's building key.
  {
    ten: "pha-thu-so-theo-ten-toa",
    tep: COMPARABLES,
    tu: "   where cu.building_key = $1`;",
    thanh: "   where cu.building_name = $1`;",
    them: {
      tu: "(await c.query(SAME_BUILDING, [subject.building_key]))",
      thanh: "(await c.query(SAME_BUILDING, [subject.building_name]))",
    },
    nhom: "db",
    ghim: "chon-can-so-30-o: so theo tên toà, không theo khoá toà",
  },
  // A sold unit counted as on offer.
  {
    ten: "pha-thu-lay-da-ban",
    tep: RULES,
    tu: 'new Set(["Active", "Pending"]);',
    thanh: 'new Set(["Active", "Pending", "Closed"]);',
    nhom: "luat",
    ghim: "chon-can-so-30-o: có căn Đã bán trong tập so",
  },
  // The listings of every company read (the row rule of listings and their units gone, in this run's database only).
  {
    ten: "pha-thu-bo-khoa-san-so",
    tep: TABLE,
    tu: "grant select, insert on owner_floor_prices to quy_hang_app;",
    thanh:
      "grant select, insert on owner_floor_prices to quy_hang_app;\n" +
      "alter table listings disable row level security;\n" +
      "alter table listing_units disable row level security;",
    nhom: "db",
    ghim: "chon-can-so-30-o: thấy căn của sàn khác",
  },
  // The middle as the mean instead of the median.
  {
    ten: "pha-thu-giua-trung-binh",
    tep: RULES,
    tu: "const mid = s.length % 2 ? s[h]! : Math.floor((s[h - 1]! + s[h]!) / 2);",
    thanh: "const mid = Math.floor(s.reduce((a, b) => a + b, 0) / s.length);",
    nhom: "luat",
    ghim: "dai-12-o: giữa không phải trung vị",
  },
  // The band on the asking price, fees included or not.
  {
    ten: "pha-thu-so-thang-gia-chao",
    tep: RULES,
    tu: "bandOf(items.map((i) => i.net));",
    thanh: "bandOf(items.map((i) => (i as { listPrice?: number | null }).listPrice ?? null));",
    nhom: "luat",
    ghim: "dai-12-o: dải không tính trên về tay",
  },
  // A rule that proposes a price.
  {
    ten: "pha-thu-goi-y-gia",
    tep: RULES,
    tu: "export interface Band {",
    thanh: "export const suggestedPrice = (b: { mid: number }) => b.mid;\n\nexport interface Band {",
    nhom: "luat",
    ghim: "khong-goi-y: có gợi ý mức giá",
  },
  // The floor door opened on viewListings: every member of the company passes it.
  {
    ten: "pha-thu-gia-day-ca-san",
    tep: FLOOR_DOOR,
    tu: 'const ACTION: ActionName = "viewOwnerPhone";',
    thanh: 'const ACTION: ActionName = "viewListings";',
    nhom: "db",
    ghim: "gia-day-10-o: người không được xem số chủ nhà đọc được giá đáy",
  },
  // The table's narrowing rule by viewOwnerPhone gone (in this run's database only).
  {
    ten: "pha-thu-bo-luat-hang-day",
    tep: TABLE,
    tu:
      "  using (app.allowed('viewOwnerPhone') = 'company'\n" +
      "         or (app.allowed('viewOwnerPhone') = 'own' and app.listing_kept_by_me(listing_id)));",
    thanh: "  using (true);",
    nhom: "db",
    ghim: "gia-day-db: câu đọc thẳng bảng trả giá đáy cho người không có quyền",
  },
  // «Không nghe máy» sends the floor typed before the field was locked.
  {
    ten: "pha-thu-day-khong-nghe",
    tep: MODE_RULES,
    tu: 'if (outcome === "NoAnswer") return { ok: true, change: base };',
    thanh:
      'if (outcome === "NoAnswer") {\n' +
      "    const said = readFloor(draft.floor);\n" +
      "    return { ok: true, change: said?.ok ? { ...base, floorPrice: said.value } : base };\n" +
      "  }",
    nhom: "man",
    ghim: "ghi-gia-day-18-o: ghi giá đáy kèm Không nghe máy",
  },
  // A floor that moves the listing's version on.
  {
    ten: "pha-thu-day-tang-phien-ban",
    tep: HTTP,
    tu:
      "            if (change.floorPrice !== undefined)\n" +
      "              await writeFloorPrice(c, { listingId: id, call, netAmount: change.floorPrice });",
    thanh:
      "            if (change.floorPrice !== undefined) {\n" +
      "              await writeFloorPrice(c, { listingId: id, call, netAmount: change.floorPrice });\n" +
      '              await c.query("update listings set version = version + 1 where id = $1", [id]);\n' +
      "            }",
    nhom: "db",
    ghim: "ghi-gia-day-18-o: giá đáy đổi căn",
  },
  // The stated day taken from the UTC clock instead of the Vietnam calendar.
  {
    ten: "pha-thu-day-ngay-theo-may",
    tep: WRITE,
    tu: "statedOn: vnDay(input.call.calledAt),",
    thanh: "statedOn: new Date(input.call.calledAt).toISOString().slice(0, 10),",
    nhom: "db",
    ghim: "ghi-gia-day-18-o: ngày nói theo múi giờ của máy",
  },
  // A failed floor swallowed: the call commits without it.
  {
    ten: "pha-thu-tu-choi-con-day",
    tep: WRITE,
    tu: "    statedOn: vnDay(input.call.calledAt),\n  });",
    thanh: "    statedOn: vnDay(input.call.calledAt),\n  }).catch(() => undefined);",
    nhom: "db",
    ghim: "tu-choi-khong-ghi-day: còn dòng giá đáy sau khi bị từ chối",
  },
  // The table's company rule gone (in this run's database only).
  {
    ten: "pha-thu-bo-khoa-san-day",
    tep: TABLE,
    tu:
      "create policy owner_floor_prices_read on owner_floor_prices for select\n" +
      "  using (company_id = app.current_company_id());",
    thanh: "create policy owner_floor_prices_read on owner_floor_prices for select\n  using (true);",
    nhom: "db",
    ghim: "gia-day-cach-ly: thấy dòng của sàn khác",
  },
  // The typed floor kept in the browser's storage.
  {
    ten: "pha-thu-day-luu-tren-may",
    tep: MODE,
    tu: "onFloorDraft={(text) => change({ floor: text })}",
    thanh:
      'onFloorDraft={(text) => {\n                localStorage.setItem("goi-gia-day", text);\n' +
      "                change({ floor: text });\n              }}",
    nhom: "man",
    ghim: "khong-luu-tren-may: có ghi vào bộ nhớ của trình duyệt",
  },
  // The share module reaches the floor reader.
  {
    ten: "pha-thu-sharing-doc-day",
    tep: SHARE,
    tu: "export type ShareOutcome = ",
    thanh:
      'import { readFloorPrices } from "@/modules/contacts/server";\n\n' +
      "export const floorReader = readFloorPrices;\n\nexport type ShareOutcome = ",
    nhom: "ra-ngoai",
    ghim: "ra-ngoai: thư mục ra ngoài tới được giá đáy",
  },
  // A failed list hides the floor said, blocking the block beside it.
  {
    ten: "pha-thu-loi-chan-ca-goi",
    tep: TAB,
    tu: 'const floor = floors.state === "ready" ? floors.data.items[0] : undefined;',
    thanh:
      'const floor =\n    floors.state === "ready" && comparables.state !== "error" ? floors.data.items[0] : undefined;',
    nhom: "man",
    ghim: "loi-doc-4-o: một khối lỗi chặn cả trạng thái Gọi",
  },
  // The concept's label gone from the drawn label table.
  {
    ten: "pha-thu-bo-nhan-gia-day",
    tep: LABELS,
    tu: '  OwnerFloorPrice: {"pref": "Giá đáy chủ nói"},\n',
    thanh: "",
    nhom: "mo-hinh",
    ghim: "khai-niem-gia-day: thiếu nhãn của khái niệm",
  },
  // The catalog's bedrooms win over the company's own value.
  {
    ten: "pha-thu-phong-ngu-danh-muc-truoc",
    tep: RULES,
    tu: "  l.ownBedrooms ?? l.catalogBedrooms;",
    thanh: "  l.catalogBedrooms ?? l.ownBedrooms;",
    nhom: "luat",
    ghim: "chon-can-so-30-o: dùng số phòng ngủ danh mục khi sàn đã có giá trị riêng",
  },
  // Removing an import deletes a listing someone called about, and its floors with it.
  {
    ten: "pha-thu-xoa-can-mat-day-ngam",
    tep: CREATE,
    tu: "\n       and not exists (select from owner_calls o where o.listing_id = l.id)",
    thanh: "",
    nhom: "db",
    ghim: "xoa-can-co-gia-day: gỡ lần nhập xoá căn đã có giá đáy",
  },
  // The history imports a part of the So giá tab.
  {
    ten: "pha-thu-day-trong-lich-su",
    tep: HISTORY,
    tu: 'import { Button } from "@/components/ui/button";',
    thanh: 'import { Button } from "@/components/ui/button";\nimport { FloorField } from "./floor-field";',
    nhom: "ra-ngoai",
    ghim: "khong-o-xem: giá đáy hiện ở Lịch sử hay Xem",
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

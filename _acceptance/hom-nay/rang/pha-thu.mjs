#!/usr/bin/env node
// Break tests of the record hom-nay (row 14): the table «Cặp phá thử» at the head of evals.yaml. Each test replaces one
// pinned snippet in one source file of the working copy, runs one group and one case of chay.sh, and asks for a non-zero
// exit with the pinned message in the output; then it puts the file back. A test whose code is not written yet is
// marked `cho` (waiting on a task) and counts as not passed. Usage: node pha-thu.mjs [test name …]
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const CHAY = "_acceptance/hom-nay/rang/chay.sh";
const QUEUE = "src/modules/listings/today-queue.ts";
const READ = "src/modules/listings/today-read.ts";
const PANEL = "src/modules/listings/ui/record-parts/call-result.tsx";
const FAMILY = "design/patterns/trang-chu.md";
const SCREEN = "src/modules/workspace/ui/today-screen.tsx";
const FOOTER = "src/modules/listings/ui/record-parts/call-footer.tsx";
const PHONE = "src/modules/workspace/ui/today-phone.tsx";
const MARKS = "db/migrations/031_dau_mo_so_hom_nay.sql";

/**
 * One break: file, exact snippet (must occur once), its replacement, optionally a second snippet of the same file (`them`),
 * the group and case to run, the pinned message.
 */
const BAI = [
  {
    ten: "pha-thu-bo-xac-nhan",
    tep: QUEUE,
    tu: "[listing.priceSetAt, listing.lastConfirmedAt]",
    thanh: "[listing.priceSetAt]",
    nhom: "luat",
    ca: "luat-vao-46-o",
    ghim: "luat-vao-46-o: giữ giá vẫn trong danh sách",
  },
  {
    ten: "pha-thu-mui-gio-may",
    tep: QUEUE,
    tu: "const VN_OFFSET_MS = 7 * 60 * 60 * 1000;",
    thanh: "const VN_OFFSET_MS = 0;",
    nhom: "luat",
    ca: "luat-vao-46-o",
    ghim: "luat-vao-46-o: ranh giới lịch VN",
  },
  {
    ten: "pha-thu-null-mot-phia",
    tep: QUEUE,
    tu: "if (marks.length === 0) return null;",
    thanh: "if (marks.length < 2) return null;",
    nhom: "luat",
    ca: "luat-vao-46-o",
    ghim: "luat-vao-46-o: một mốc rỗng",
  },
  {
    ten: "pha-thu-luu-so",
    tep: PHONE,
    tu: "  deps.dial(`tel:${phone.replace(/[^\\d+]/g, \"\")}`);",
    thanh:
      '  sessionStorage.setItem("hom-nay:so", phone);\n' +
      "  deps.dial(`tel:${phone.replace(/[^\\d+]/g, \"\")}`);",
    nhom: "unit",
    ca: "goi-luu-phien-chi-id",
    ghim: "goi-luu-phien-chi-id: có số trong phiên",
  },
  {
    ten: "pha-thu-bo-loc-nguoi-giu",
    tep: QUEUE,
    tu: "holders.has(l.listAgentKey)",
    thanh: "true",
    nhom: "db",
    ca: "hom-nay-cach-ly-4-o",
    ghim: "hom-nay-cach-ly-4-o: thấy căn người khác",
  },
  {
    ten: "pha-thu-khong-nghe-may-ghi",
    tep: PANEL,
    tu: "  const noAnswer = () => {\n",
    thanh:
      "  const noAnswer = () => {\n" +
      '    void door.save({ id: listing.id, version: listing.version, change: { field: "ownerConfirmed" }, at: new Date().toISOString() });\n',
    nhom: "unit",
    ca: "khong-nghe-may",
    ghim: "khong-nghe-may: có câu ghi",
  },
  {
    ten: "pha-thu-khe-khong-loc-vai",
    tep: FOOTER,
    tu: 'keeper?.kind === "viewer" && listing.standardStatus',
    thanh: "true && listing.standardStatus",
    nhom: "unit",
    ca: "khe-day-48-o",
    ghim: "khe-day-48-o: người không giữ thấy nút",
  },
  {
    ten: "pha-thu-khe-moi-trang-thai",
    tep: FOOTER,
    tu: '&& listing.standardStatus === "Active"',
    thanh: "&& true",
    nhom: "unit",
    ca: "khe-day-48-o",
    ghim: "khe-day-48-o: căn không Đang bán có nút",
  },
  {
    ten: "pha-thu-vet-nguoi-khac",
    tep: MARKS,
    tu: "     and r.user_id = identity.session_user_id()\n",
    thanh: "",
    nhom: "db",
    ca: "da-mo-so-5-o",
    ghim: "da-mo-so-5-o: vết người khác hiện dấu",
  },
  {
    ten: "pha-thu-vet-utc",
    tep: MARKS,
    tu: "(r.revealed_at at time zone 'Asia/Ho_Chi_Minh')::date = (now() at time zone 'Asia/Ho_Chi_Minh')::date",
    thanh: "(r.revealed_at at time zone 'UTC')::date = (now() at time zone 'UTC')::date",
    nhom: "db",
    ca: "da-mo-so-5-o",
    ghim: "da-mo-so-5-o: ranh giới lịch VN",
  },
  { ten: "pha-thu-hai-dinh-nghia", cho: "Task 8", ghim: "hang-tuoi-khop-khung: lệch số đếm của khung" },
  {
    ten: "pha-thu-pham-vi-tu-trinh-duyet",
    cho: "Task 8",
    ghim: "pham-vi-chi-nguoi-phien: tham số đổi được phạm vi",
  },
  // Two layers keep a company's marks to itself: the function's filter and 022's read policy on the table, which binds
  // the function's owner too. The break takes both away, so the case shows it catches a leak once nothing holds it.
  // G-0912-76 (3): the table given whole to the API role by mistake — the marks are no longer read through the function
  // only, and the isolation suite says so.
  {
    ten: "pha-thu-vet-cap-ca-bang",
    tep: MARKS,
    tu: "revoke create on schema app from quy_hang_identity;\n",
    thanh:
      "revoke create on schema app from quy_hang_identity;\n" +
      "grant select on owner_phone_reveals to quy_hang_app;\n",
    nhom: "cach-ly",
    ca: "dau-mo-so-hom-nay",
    ghim: "HỎNG dau-mo-so-hom-nay: câu chạy được",
  },
  // The function asks the table of permissions like the other privileged functions: without it, one with no viewListings
  // in the company (one who left it) still gets their marks there.
  {
    ten: "pha-thu-vet-khong-hoi-bang",
    tep: MARKS,
    tu: "     and app.allowed('viewListings') is not null\n",
    thanh: "",
    nhom: "cach-ly",
    ca: "dau-mo-so-hom-nay",
    ghim: "HỎNG dau-mo-so-hom-nay: người ngoài sàn A thấy",
  },
  {
    ten: "pha-thu-vet-khong-loc-san",
    tep: MARKS,
    tu: "create function app.my_reveals_today(listing_ids uuid[])",
    thanh:
      "alter policy owner_phone_reveals_read on owner_phone_reveals using (true);\n" +
      "create function app.my_reveals_today(listing_ids uuid[])",
    them: { tu: "   where r.company_id = app.current_company_id()\n     and ", thanh: "   where " },
    nhom: "db",
    ca: "da-mo-so-5-o",
    ghim: "da-mo-so-5-o: vết sàn khác hiện dấu",
  },
  {
    ten: "pha-thu-dau-kem-ten",
    tep: READ,
    tu: "return { queue: todayQueue(current, holders, vnDay(now), { reveals }) };",
    thanh:
      'const owners = (await c.query("select full_name, phone_tail from contacts")).rows;\n' +
      "  return { queue: todayQueue(current, holders, vnDay(now), { reveals }), owners } as TodayData;",
    nhom: "db",
    ca: "dau-khong-mang-so",
    ghim: "dau-khong-mang-so: có tên hay số chủ nhà",
  },
  {
    ten: "pha-thu-khong-dau-chu-thay-dong",
    tep: SCREEN,
    tu: 'data-state="not-list-agent">\n        {header}',
    thanh: 'data-state="not-list-agent">\n        {header}\n        <p data-slot="today-result">x</p>',
    nhom: "e2e",
    ca: "khong-dau-chu-man-3-o",
    ghim: "khong-dau-chu-man-3-o: có dòng kết quả",
  },
  {
    ten: "pha-thu-khai-mot-chieu",
    tep: FAMILY,
    tu: "| Hàng tươi | «Gọi chỉnh giá» |",
    thanh: "| Hàng tươi | «Khác»          |",
    nhom: "unit",
    ca: "sau-ho-trang",
    ghim: "sau-ho-trang: chỉ số không có danh sách",
  },
];

const git = (...args) =>
  spawnSync("git", args, { cwd: ROOT, encoding: "utf8" }).stdout.trim();

/** Replaces the `lan`-th occurrence (1 by default); the snippet must occur exactly that many times or fewer. */
function broken(text, { tu, thanh, lan = 1 }) {
  const at = [];
  for (let i = text.indexOf(tu); i !== -1; i = text.indexOf(tu, i + 1)) at.push(i);
  if (at.length < lan || (lan === 1 && at.length !== 1))
    throw new Error(`đoạn ghim gặp ${at.length} lần, cần ${lan === 1 ? "đúng 1" : `ít nhất ${lan}`}`);
  const i = at[lan - 1];
  return text.slice(0, i) + thanh + text.slice(i + tu.length);
}

function run(bai) {
  if (bai.cho) return { ok: false, why: `chờ ${bai.cho}` };
  const path = join(ROOT, bai.tep);
  const original = readFileSync(path, "utf8");
  let back = false;
  const restore = () => {
    if (!back) writeFileSync(path, original);
    back = true;
  };
  process.once("SIGINT", restore);
  try {
    // `them`: a second snippet of the same file, for a break that must take away two layers at once.
    const once = broken(original, bai);
    writeFileSync(path, bai.them ? broken(once, bai.them) : once);
    const r = spawnSync("bash", [CHAY, bai.nhom, "-t", bai.ca], { cwd: ROOT, encoding: "utf8" });
    const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
    if (r.status === 0) return { ok: false, why: "ca vẫn xanh trên bản phá" };
    if (!out.includes(bai.ghim)) return { ok: false, why: `đỏ nhưng thiếu câu ghim «${bai.ghim}»` };
    return { ok: true };
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message : String(e) };
  } finally {
    restore();
    process.removeListener("SIGINT", restore);
  }
}

const chon = process.argv.slice(2);
const list = chon.length > 0 ? BAI.filter((b) => chon.includes(b.ten)) : BAI;
const before = git("status", "--porcelain");
let passed = 0;
for (const bai of list) {
  const r = run(bai);
  if (r.ok) passed += 1;
  console.log(r.ok ? `ok ${bai.ten}` : `DO ${bai.ten} — ${r.why}`);
}
const after = git("status", "--porcelain");
if (after !== before) {
  console.log("DO cây làm việc đổi sau khi chạy (git status khác lúc đầu)");
  process.exitCode = 1;
}
console.log(`pha-thu: ${passed}/${list.length}`);
if (passed !== list.length) process.exitCode = 1;

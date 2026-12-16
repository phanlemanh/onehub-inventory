#!/usr/bin/env node
// Break pairs of the record sua-go-xoa-du-lieu (row 18b), plan task 11 and the rounds after it. Each pair
// replaces one pinned snippet of one file, runs the group of chay.sh that measures it, and asks for a non-zero exit
// with the pinned test name on a failing line of the output (a line that also holds FAIL, × or ✘ — the verbose
// reporters print passing names too, so a name alone would match a green run); then it puts the file back.
//
// No break ever touches the tree being graded: the pairs run in a temporary worktree built from HEAD at
// .acceptance-runs/sua-go-xoa-du-lieu/pha-thu-<run>/ (ignored by git), with its own copy of the main checkout's
// node_modules (Turbopack refuses a link), and the worktree is removed at the end, however the run ends.
// The db pairs run on the lane's Postgres
// (DB_LANE/DB_PORT, as chay.sh sets them); the database tests build their own database from the worktree's migrations,
// so a break in a migration lives only in that database. The tree being graded must not change by one byte:
// `git status --porcelain` is compared before and after. The engine is row 14b's (can-cu-tra-gia/rang/pha-thu.mjs).
//
// Usage: node pha-thu.mjs [pair name …]   ·   --doan checks only that every snippet occurs once in HEAD, runs nothing.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const CHAY = "_acceptance/sua-go-xoa-du-lieu/rang/chay.sh";
const RUNS = ".acceptance-runs/sua-go-xoa-du-lieu";

/** Seven pairs of plan task 11, six of S4 round 4 (t1, t2, t5, t6, t7), ten of the sweep of `expected` on 15/12 (A1,
 *  A21), four of the handover fix after round 5 (migration 048) and seven of S4 round 6 (t3, t6, t7, and the two red
 *  directions of E1 that had no pair, t11), nine of S4 round 7 (t6, t7, and the two readings of its fix) and seven of S4 round 8 (t1, t6, t8, t9, and three of the sweep of t1 and t6) and seven of S4 round 9 (E7, t1, t5, t7, t8, and two of the review after it) and two of S4 round 10 (t4, t5) and eleven of S4 round 11 (t4, t5, t7); red when the list holds another number.
 *  A pin names one test, never the group's name: a group's name is also on the failing line of its other tests
 *  (S4-r7 t12). */
export const PAIR_COUNT = 70;

const MIGRATION = "db/migrations/044_sua_go_xoa_du_lieu.sql";
const HANDOVER = "db/migrations/048_ban_giao_bo_qua_can_da_xoa.sql";
const ERASE = "src/modules/contacts/erase.ts";
const DIALOG = "src/modules/contacts/ui/erase-dialog.tsx";
const GRID = "src/modules/contacts/ui/contacts-grid.tsx";
const ERASE_STEPS = "src/modules/contacts/ui/erase-steps.ts";
const CONTACTS_HTTP = "src/modules/contacts/contacts-http.ts";
const REMOVE = "src/modules/listings/remove.ts";
const ACTIONS = "ontology/actions.yaml";
const PHOTOS_HTTP = "src/modules/listings/photos-http.ts";
const MORE = "src/modules/listings/ui/record-parts/more.tsx";
const CONTACTS_DOOR = "src/modules/contacts/ui/contacts-door.ts";
const OWNER_PART = "src/modules/contacts/ui/owner-part.tsx";
const DETAILS = "src/modules/listings/ui/listing-details-edit.tsx";
const RECORD_FULL = "src/modules/listings/ui/listing-record-full.tsx";
const MORE_IN_VIEW = "src/modules/listings/ui/record-parts/more-in-view.ts";
/** The table of every way through one request (S4-r11 t5): other tests of E1 go red before it on the same breaks. */
const PATHS =
  "npx vitest run --coverage.enabled=false --reporter=verbose src/modules/contacts/ui/erase-paths.test.tsx";
const MODEL_TEST =
  "npx vitest run --coverage.enabled=false --reporter=verbose tests/sua-go-xoa-du-lieu-mo-hinh.test.ts";
/** The command of E11 and E14 (config:executors.design.khuon), on the base the pull request is compared with. */
const TEMPLATE_CHECK =
  'R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .';

/**
 * One pair: file, exact snippet (must occur once), its replacement, the group of chay.sh to run, the pinned name.
 * `lenh` runs one command in place of the group: the eval's own command when it is not in chay.sh (E11, E14), or the one
 * test of a group whose earlier step would go red first and hide the pinned name (E13: the generated code no longer
 * matches). `dau` is the failure mark to look for beside the pinned name, when it is not a test reporter's.
 */
export const PAIRS = [
  // E3: the merge chain is not walked, so M (merged into L) keeps its name and number.
  {
    ten: "pha-thu-bo-chuoi-gop",
    tep: MIGRATION,
    tu:
      "    select p_id\n" +
      "    union\n" +
      "    select m.id\n" +
      "      from public.contacts m\n" +
      "      join chain on m.merged_into = chain.id\n" +
      "     where m.company_id = v_company\n",
    thanh: "    select p_id\n",
    nhom: "E3",
    ghim: "chuỗi gộp: L và M rỗng trong một giao dịch",
  },
  // E8: the restrictive read rule lets a removed listing through.
  {
    ten: "pha-thu-doc-can-da-xoa",
    tep: MIGRATION,
    tu: "create policy listings_read_not_removed on listings as restrictive for select\n  using (removed_at is null);",
    thanh: "create policy listings_read_not_removed on listings as restrictive for select\n  using (true);",
    nhom: "E8",
    ghim: "vai API đọc listings không thấy X2",
  },
  // E8 (S4-r8 t9): the same break, seen by the two doors by listing id that the table of twelve does not read.
  {
    ten: "pha-thu-can-da-xoa-o-gia-day-va-can-so-sanh",
    tep: MIGRATION,
    tu: "create policy listings_read_not_removed on listings as restrictive for select\n  using (removed_at is null);",
    thanh: "create policy listings_read_not_removed on listings as restrictive for select\n  using (true);",
    nhom: "E8",
    ghim: "hai cửa theo mã căn ngoài bảng 12",
  },
  // E8: the handover tries to move the removed listing again, so the guard of 044 fails the whole handover (round 5).
  {
    ten: "pha-thu-ban-giao-cham-can-da-xoa",
    tep: HANDOVER,
    tu:
      "     where l.company_id = v_company and l.list_agent_user_id = p_from and l.removed_at is null\n" +
      "       and v_lto.user_id is not null\n",
    thanh:
      "     where l.company_id = v_company and l.list_agent_user_id = p_from and v_lto.user_id is not null\n",
    nhom: "E8",
    ghim: "bàn giao bỏ qua căn đã xoá",
  },
  // E8: the handover counts a removed listing, so a person left with nothing but removed ones still needs a receiver.
  {
    ten: "pha-thu-ban-giao-dem-can-da-xoa",
    tep: HANDOVER,
    tu: "   where l.company_id = v_company and l.list_agent_user_id = p_from and l.removed_at is null;\n",
    thanh: "   where l.company_id = v_company and l.list_agent_user_id = p_from;\n",
    nhom: "E8",
    ghim: "bàn giao người chỉ còn căn đã xoá",
  },
  // E8: the undo tries to give back a listing its receiver removed.
  {
    ten: "pha-thu-hoan-tac-cham-can-da-xoa",
    tep: HANDOVER,
    tu: "       and l.list_agent_user_id = v_h.listings_to and l.removed_at is null\n",
    thanh: "       and l.list_agent_user_id = v_h.listings_to\n",
    nhom: "E8",
    ghim: "hoàn tác bàn giao bỏ qua căn người nhận đã xoá",
  },
  // E8: the handover list counts the removed listing.
  {
    ten: "pha-thu-dem-can-da-xoa",
    tep: HANDOVER,
    tu: "                 and l.removed_at is null) as listings,\n",
    thanh: "                 ) as listings,\n",
    nhom: "E8",
    ghim: "danh sách bàn giao không đếm căn đã xoá",
  },
  // E4: a list agent gets the erase cell.
  {
    ten: "pha-thu-dau-chu-xoa-ten-so",
    tep: MIGRATION,
    tu: "  ('eraseContactPersonalData', 'TeamLead', 'company');",
    thanh:
      "  ('eraseContactPersonalData', 'TeamLead', 'company'),\n" +
      "  ('eraseContactPersonalData', 'ListAgent', 'company');",
    nhom: "E4",
    ghim: "LA, BA, CA bị từ chối và không dòng nào đổi",
  },
  // E9: a sold or leased listing can be removed.
  {
    ten: "pha-thu-xoa-can-da-ban",
    tep: MIGRATION,
    tu: "  if v_status = 'Closed' then",
    thanh: "  if false then",
    nhom: "E9",
    ghim: "bảng 8 trạng thái qua lệnh thật",
  },
  // E5: the erase command writes the old name and numbers to the server's log.
  {
    ten: "pha-thu-log-ten-cu",
    tep: ERASE,
    tu: '  const { rows } = await db.query("select code, version from app.erase_contact($1, $2, $3)", [',
    thanh:
      '  const before = await db.query("select full_name, phones from contacts where id = $1", [input.id]);\n' +
      '  console.info("[lien-he] erase", JSON.stringify(before.rows[0] ?? null));\n' +
      '  const { rows } = await db.query("select code, version from app.erase_contact($1, $2, $3)", [',
    nhom: "E5",
    ghim: "dấu vết: câu trả lời và nhật ký không mang tên, số",
  },
  // E1: the dialog drops the reminder about call notes.
  {
    ten: "pha-thu-bo-cau-nhac-ghi-chu",
    tep: DIALOG,
    tu:
      '      <p data-slot="contact-erase-notes" className="text-sm text-muted-foreground">\n' +
      "        {C.erase.notesReminder}\n" +
      "      </p>\n",
    thanh: "",
    nhom: "E1",
    ghim: "that it cannot be undone, and the call-notes reminder",
  },
  // E1 (S4-r6 t11): the contact's row is deleted instead of emptied. The grant lets the delete run, so what goes red is
  // the row that is gone and not a refused command.
  {
    ten: "pha-thu-xoa-han-dong-lien-he",
    tep: MIGRATION,
    tu:
      "  update public.contacts x\n" +
      "     set full_name = null, phones = null, phone_key = null, email = null, notes = null,\n" +
      "         erased_at = now(), erased_by = v_user, erase_requested_on = p_requested_on,\n" +
      "         removed_at = coalesce(x.removed_at, now()), removed_by = coalesce(x.removed_by, v_user),\n" +
      "         version = x.version + 1\n" +
      "    from chain\n",
    thanh: "  delete from public.contacts x\n   using chain\n",
    them: {
      tu: "grant update (full_name, phones, phone_key, email, notes, erased_at,",
      thanh:
        "create policy pha_thu_xoa on contacts for delete to quy_hang_identity using (true);\n" +
        "grant delete on contacts to quy_hang_identity;\n" +
        "grant update (full_name, phones, phone_key, email, notes, erased_at,",
    },
    nhom: "E1",
    ghim: "qua lệnh thật: 200, dòng ở lại rỗng",
  },
  // E1 (S4-r6 t11): the erased contact keeps its numbers; the constraint is loosened too, else it refuses the row first.
  {
    ten: "pha-thu-xoa-ten-con-so",
    tep: MIGRATION,
    tu: "     set full_name = null, phones = null, phone_key = null, email = null, notes = null,\n",
    thanh: "     set full_name = null, phone_key = null, email = null, notes = null,\n",
    them: {
      tu: "full_name is null and phones is null and phone_key is null\n",
      thanh: "full_name is null and phone_key is null\n",
    },
    nhom: "E1",
    ghim: "qua lệnh thật: 200, dòng ở lại rỗng",
  },
  // E1 (S4-r6 t3): no command tells the screen that the person was erased meanwhile.
  {
    ten: "pha-thu-man-giu-nguoi-da-xoa",
    tep: CONTACTS_DOOR,
    tu: 'if (got.kind === "refused" && got.why === "erased") onErased(ids);',
    thanh: "void onErased;",
    nhom: "E1",
    ghim: "takes them off the screen > rename in the cell",
  },
  // E1 (S4-r6 t3): the owner part does not read the owners again after a refusal.
  {
    ten: "pha-thu-dong-chu-nha-giu-ten",
    tep: OWNER_PART,
    tu: '    if (why !== "not-found" && why !== "forbidden") return false;\n',
    thanh: "    if (why) return false;\n",
    nhom: "E1",
    ghim: "reads the owners again, and the line turns to the erased one",
  },
  // E1 (S4-r7 t7): the server does not say who else keeps the number.
  {
    ten: "pha-thu-khong-noi-con-ai-cung-so",
    tep: CONTACTS_HTTP,
    tu: "  if (numbers.length === 0) return { left, more };\n",
    thanh: "  if (numbers) return { left, more };\n",
    nhom: "E1",
    ghim: "còn liên hệ cùng số: xoá liên hệ đang mở trả mọi liên hệ đã gỡ",
  },
  // E1 (S4-r7 t7): looking for the others erases them, because the savepoint is released and not rolled back.
  {
    ten: "pha-thu-hoi-ai-con-thi-xoa-luon",
    tep: CONTACTS_HTTP,
    tu: 'await client.query("rollback to savepoint same_number");',
    thanh: 'await client.query("release savepoint same_number");',
    nhom: "E1",
    ghim: "còn liên hệ cùng số: xoá liên hệ đang mở trả mọi liên hệ đã gỡ",
  },
  // E1 (S4-r7 t7): the look for the others fails half way and the erase is answered as done all the same.
  {
    ten: "pha-thu-loi-giua-chung-van-bao-xong",
    tep: CONTACTS_HTTP,
    tu: "      if (!done.ok)\n        throw new Error(`contacts with the same number: the walk stopped at ${next.id}`);\n",
    thanh: "      if (!done.ok) return { left, more };\n",
    nhom: "E1",
    ghim: "còn liên hệ cùng số: lỗi giữa lúc tra thì không ai bị xoá",
  },
  // E1 (security review of 16/12): two erases at once, of two contacts with one number, wait for each other.
  {
    ten: "pha-thu-hai-lenh-xoa-cung-luc",
    tep: CONTACTS_HTTP,
    tu: "          await eraseInTurn(client);\n",
    thanh: "",
    nhom: "E1",
    ghim: "còn liên hệ cùng số: hai Trưởng nhóm xoá hai liên hệ cùng số một lúc",
  },
  // E1 (S4-r7 t7): the erase writes the typed number to the server's log.
  {
    ten: "pha-thu-so-da-go-vao-nhat-ky",
    tep: CONTACTS_HTTP,
    tu: "        if (typed && !typed.ok) return error(\"bad-request\");\n",
    thanh:
      '        console.info("[lien-he] erase", input.phone ?? "");\n' +
      "        if (typed && !typed.ok) return error(\"bad-request\");\n",
    nhom: "E1",
    ghim: "còn liên hệ cùng số: số đã gõ không vào nhật ký",
  },
  // E1 (S4-r7 t7): the screen says «done» while a contact with the same number stays.
  {
    ten: "pha-thu-man-noi-xong-khi-con-nguoi",
    tep: DIALOG,
    tu: "if (onMore && unfinishedAfter(step, rest)) {",
    thanh: "if (onMore && busy) {",
    nhom: "E1",
    ghim: "an active contact with two removed ones: each is opened in turn",
  },
  // E1 (the supervisor's reading of 16/12): the server stops at its limit and does not say that others stay.
  {
    ten: "pha-thu-cham-tran-khong-noi",
    tep: CONTACTS_HTTP,
    tu: "        more = true;\n",
    thanh: "",
    nhom: "E1",
    ghim: "còn liên hệ cùng số: quá trần, đi từ liên hệ đang mở",
  },
  // E1 (the same): the server says it, and the screen forgets it at the next erase, which cannot look again.
  {
    ten: "pha-thu-man-quen-da-cham-tran",
    tep: "src/modules/contacts/ui/erase-steps.ts",
    tu: "step.more || (rest?.more ?? false)",
    thanh: "(rest?.more ?? false)",
    nhom: "E1",
    ghim: "a server that stopped at its limit: the last one named goes",
  },
  // E1 (S4-r8 t6): a lookup that failed reads as «nobody keeps this number».
  {
    ten: "pha-thu-tra-hong-thanh-khong-co-ai",
    tep: "src/modules/contacts/ui/contacts-grid.tsx",
    tu: '        found.kind === "refused"\n          ? {\n',
    thanh: '        found.kind === "refused" && typed === ""\n          ? {\n',
    nhom: "E1",
    ghim: "còn liên hệ cùng số: a whole number the server could not look up (fault)",
  },
  // E1 (the sweep of S4-r8 t1): the next press erases a save the box never showed.
  {
    ten: "pha-thu-xoa-ban-chua-thay",
    tep: DIALOG,
    tu: "      } else setError(C.erase.unread(by));\n",
    thanh:
      "      } else {\n        if (typeof latest === \"number\") setSeen({ ...seen, version: latest });\n" +
      "        setError(C.erase.unread(by));\n      }\n",
    nhom: "E1",
    ghim: "after a conflict whose save could not be read",
  },
  // E1 (the sweep of S4-r8 t6): an erase whose answer could not be read is told as «nobody is left».
  {
    ten: "pha-thu-tra-loi-xoa-khong-doc-duoc",
    tep: CONTACTS_DOOR,
    tu: '        if (typeof r.body.version !== "number") return { kind: "erased", unread: true };\n',
    thanh: "",
    nhom: "E1",
    ghim: "an answer that could not be read: the erase leaves the numbers unchecked",
  },
  // E6 (the same sweep): a reveal whose answer could not be read opens the owner's edit form without any number.
  {
    ten: "pha-thu-hien-so-khong-doc-duoc",
    tep: "src/modules/contacts/ui/owner-door.tsx",
    tu: '      : { kind: "refused", why: "fault" };\n  return {\n',
    thanh: '      : { kind: "shown", phones: [] };\n  return {\n',
    nhom: "E6",
    ghim: "a reveal whose answer could not be read is a fault",
  },
  // E1 (S4-r7 t6): a contact removed while the dialog was open is said to be saved, not removed.
  {
    ten: "pha-thu-khong-noi-da-go",
    tep: CONTACTS_HTTP,
    tu: "...(gone ? { gone } : {})",
    thanh: "",
    nhom: "E1",
    ghim: "gỡ hay gộp lúc hộp đang mở: 409 nêu người làm",
  },
  // E7 (S4-r6 t7): a removal right after an edit carries the version the page read before it.
  {
    ten: "pha-thu-xoa-mang-phien-ban-cu",
    tep: DETAILS,
    tu: "  if (!saved || listing.version",
    thanh: "  if (listing || !saved || listing.version",
    nhom: "E7",
    ghim: "the removal carries the version",
  },
  // E9 (S4-r6 t6): the record's parts read the holder of the grid row's listing, whichever is in view.
  {
    ten: "pha-thu-phan-ho-so-nguoi-giu-dong-luoi",
    tep: RECORD_FULL,
    tu: "const keeper = keepers ? (keepers[picked.id] ?? null) : rowKeeper;",
    thanh: "const keeper = rowKeeper;",
    nhom: "E9",
    ghim: "the internal photo tab",
  },
  // E9 (S4-r6 t6): the record head's removal keeps the first listing's holder when the body turns to an earlier one.
  {
    ten: "pha-thu-nguoi-giu-lan-chao-truoc",
    tep: MORE_IN_VIEW,
    tu: "    ...(props.keepers ? { keeper: props.keepers[listing.id] ?? null } : {}),\n",
    thanh: "",
    nhom: "E9",
    ghim: "turned to an earlier listing, the removal reads that listing's holder",
  },
  // E10: the dialog opens with focus on the erase button, so Enter on opening erases.
  {
    ten: "pha-thu-tieu-diem-nut-xoa",
    tep: DIALOG,
    tu: "      focusCancel\n",
    thanh: "",
    nhom: "E10",
    ghim: "bốn khổ: the erase dialog, its date error",
  },
  // E3 (S4-r4 t5): the trigger no longer locks an erased contact.
  {
    ten: "pha-thu-bo-khoa-lien-he-da-xoa",
    tep: MIGRATION,
    tu:
      "  if old.erased_at is not null then\n" +
      "    raise exception 'contacts: contact erased, it does not change' using errcode = '42501';\n" +
      "  end if;\n",
    thanh: "",
    nhom: "E3",
    ghim: "khoá sau khi xoá: sửa thẳng bị từ chối",
  },
  // E8 (S4-r4 t5, the same shape): the trigger no longer locks a removed listing.
  {
    ten: "pha-thu-bo-khoa-can-da-xoa",
    tep: MIGRATION,
    tu:
      "  if old.removed_at is not null then\n" +
      "    raise exception 'listings: listing removed, it does not change' using errcode = '42501';\n" +
      "  end if;\n",
    thanh: "",
    nhom: "E8",
    ghim: "căn đã xoá không đổi nữa: sửa thẳng đổi 0 dòng",
  },
  // E5 (S4-r4 t2): an erase leaves the old name in the company's admin log.
  {
    ten: "pha-thu-nhat-ky-quan-tri-mang-ten",
    tep: MIGRATION,
    tu: "-- 9. Bảng quyền (hàng 9a)",
    thanh:
      "create function app.pha_thu_log() returns trigger language plpgsql security definer as $f$\n" +
      "begin\n" +
      "  insert into public.admin_events (company_id, kind, part, change, item)\n" +
      "    values (old.company_id, 'config', 'labels', 'edit', old.full_name);\n" +
      "  return null;\n" +
      "end $f$;\n" +
      "create trigger pha_thu_log after update on contacts for each row\n" +
      "  when (old.erased_at is null and new.erased_at is not null) execute function app.pha_thu_log();\n" +
      "-- 9. Bảng quyền (hàng 9a)",
    nhom: "E5",
    ghim: "dấu vết: đủ ai",
  },
  // E12 (S4-r4 t1, t6): another company's contact answers «forbidden», which says that it exists.
  {
    ten: "pha-thu-san-khac-lien-he-403",
    tep: CONTACTS_HTTP,
    tu: '  "not-found": 404,\n',
    thanh: '  "not-found": 403,\n',
    nhom: "E12",
    ghim: "liên hệ: sàn B gọi …/erase với mã của A → 404",
  },
  // E12 (S4-r4 t6): the same for another company's listing.
  {
    ten: "pha-thu-san-khac-can-403",
    tep: REMOVE,
    tu: '  "not-found": 404,\n',
    thanh: '  "not-found": 403,\n',
    nhom: "E12",
    ghim: "căn: sàn B gọi DELETE với mã của A → 404",
  },
  // E1 (S4-r4 t7): the 409 names the member in charge instead of the last saver.
  // The unit test has no member in charge and stays green, so only the case on the database can tell the two apart.
  {
    ten: "pha-thu-409-neu-nguoi-phu-trach",
    tep: CONTACTS_HTTP,
    tu: "c.merged_into is not null as merged, c.updated_by, c.created_by",
    thanh: "c.merged_into is not null as merged, c.owner_member as updated_by, c.created_by",
    nhom: "E1",
    ghim: "bản cũ: 409 conflict nêu người lưu",
  },
  // E8 (sweep A1): the number of a removed unit's owner stays readable for the person who kept the unit.
  {
    ten: "pha-thu-nguoi-giu-cu-con-thay-so",
    tep: MIGRATION,
    tu: "          and l.removed_at is null and (v_view = 'company' or l.list_agent_user_id = v_user)) then",
    thanh: "          and (v_view = 'company' or l.list_agent_user_id = v_user)) then",
    nhom: "E8",
    ghim: "người từng giữ căn không còn đọc được số chủ nhà",
  },
  // E2 «owner row lost on erase»: the erase takes the person's owner rows with it.
  {
    ten: "pha-thu-xoa-dong-chu-nha",
    tep: MIGRATION,
    tu: "  return query select 'ok'::text, v_version + 1;\nend $$;\n",
    thanh:
      "  delete from public.listing_owners o where o.contact_id = p_id and o.company_id = v_company;\n" +
      "  return query select 'ok'::text, v_version + 1;\nend $$;\n" +
      "grant delete on listing_owners to quy_hang_identity;\n" +
      "create policy pha_thu_owners on listing_owners for delete using (true);\n",
    nhom: "E2",
    ghim: "mọi dòng lịch sử của X và L giữ người và lúc",
  },
  // E6 «stale owner edit overwrote»: the owner edit saves without saying which version the person saw.
  {
    ten: "pha-thu-sua-chu-nha-khong-lan-sua",
    tep: "src/modules/contacts/ui/owner-door.tsx",
    tu: 'json("PATCH", { ...input, version })',
    thanh: 'json("PATCH", { ...input })',
    nhom: "E6",
    lenh:
      "npx playwright test -c playwright.db.config.ts tests/e2e-db/sua-go-xoa-du-lieu.spec.ts --project=1440 " +
      '--grep "sửa chủ nhà: P edits L"',
    ghim: "sửa chủ nhà: P edits L from X's record",
  },
  // E6 (S4-r8 t1): the edit takes the colleague's version unasked, so a second «Lưu» overwrites their save.
  {
    ten: "pha-thu-luu-lan-hai-ghi-de",
    tep: OWNER_PART,
    tu: "      setConflict({ by: got.by, version: got.version });\n",
    thanh: "      setConflict({ by: got.by, version: got.version });\n      setEdit({ ...edit, version: got.version });\n",
    nhom: "E6",
    ghim: "after a conflict «Lưu» sends the old version again until",
  },
  // E7 «listing row deleted»: the unit is deleted outright.
  {
    ten: "pha-thu-xoa-han-can",
    tep: MIGRATION,
    tu:
      "  update public.listings l\n" +
      "     set removed_at = now(), removed_by = v_user, version = l.version + 1, updated_at = now()\n" +
      "   where l.id = p_id and l.company_id = v_company;\n",
    thanh:
      "  delete from public.listing_units u where u.listing_id = p_id;\n" +
      "  delete from public.listings l where l.id = p_id and l.company_id = v_company;\n",
    them: {
      tu: "grant update (removed_at, removed_by, version, updated_at) on listings to quy_hang_identity;\n",
      thanh:
        "grant update (removed_at, removed_by, version, updated_at) on listings to quy_hang_identity;\n" +
        "grant delete on listings, listing_units to quy_hang_identity;\n",
    },
    nhom: "E7",
    ghim: "qua lệnh thật: 204, dòng ở lại",
  },
  // E7 «removed listing keeps the unit slot»: the place of the unit stays taken.
  {
    ten: "pha-thu-quen-dong-cho-can",
    tep: MIGRATION,
    tu: "  update public.listing_units u set open = false where u.listing_id = p_id and u.company_id = v_company and u.open;\n",
    thanh: "",
    nhom: "E7",
    ghim: "qua lệnh thật: 204, dòng ở lại",
  },
  // E9 «BuyerAgent removes a listing».
  {
    ten: "pha-thu-dau-khach-xoa-can",
    tep: MIGRATION,
    tu: "  ('removeListing', 'TeamLead', 'company'),\n",
    thanh:
      "  ('removeListing', 'TeamLead', 'company'),\n" +
      "  ('removeListing', 'BuyerAgent', 'company'),\n",
    nhom: "E9",
    ghim: "ma trận 5 người × 3 căn × 2 lớp",
  },
  // E9 (S4-r8 t8): the trigger no longer names the unit, so the sender hears a server error.
  {
    ten: "pha-thu-link-khong-neu-can-vua-xoa",
    tep: "db/migrations/045_tra_lien_he_da_go.sql",
    tu: "using errcode = '23503', detail = new.listing_id::text;",
    thanh: "using errcode = '23503', detail = 'listing ' || new.listing_id::text;",
    nhom: "E9",
    ghim: "gửi và xoá cùng lúc qua lệnh gửi thật",
  },
  // E9 «shared listing removed»: a unit in a sent link can be removed.
  {
    ten: "pha-thu-xoa-can-da-gui",
    tep: MIGRATION,
    tu: "  if exists (select from public.share_link_listing s where s.listing_id = p_id and s.company_id = v_company) then",
    thanh: "  if false then",
    nhom: "E9",
    ghim: "bảng 8 trạng thái qua lệnh thật",
  },
  // E13 «removeListing not live».
  {
    ten: "pha-thu-xoa-can-con-du-kien",
    tep: ACTIONS,
    tu:
      "    description: Remove a listing from the list; who removed it and when is kept (own scope is the unit one keeps).\n" +
      "    entity: Listing\n    kind: delete\n    status: live\n",
    thanh:
      "    description: Remove a listing from the list; who removed it and when is kept (own scope is the unit one keeps).\n" +
      "    entity: Listing\n    kind: delete\n    status: planned\n",
    nhom: "E13",
    lenh: MODEL_TEST,
    ghim: "removeListing is live with its two doors",
  },
  // E7 (S4-r9): the page is not read again after a removal, so the removed unit stays on the grid until a reload.
  {
    ten: "pha-thu-can-vua-xoa-con-tren-luoi",
    tep: MORE,
    tu: "          deps.close();\n          deps.refresh();\n",
    thanh: "          deps.close();\n",
    nhom: "E7",
    lenh:
      "npx playwright test -c playwright.db.config.ts tests/e2e-db/sua-go-xoa-du-lieu.spec.ts --project=1440 " +
      '--grep "xoá căn: P removes X2"',
    ghim: "xoá căn: P removes X2 from its record head",
  },
  // E8 (S4-r9 t8): the door by the photo's own id no longer asks for a listing the caller can read.
  {
    ten: "pha-thu-anh-cua-can-da-xoa",
    tep: PHOTOS_HTTP,
    tu: "       from listing_photos p join listings l on l.id = p.listing_id\n      where p.id = $1`,",
    thanh: "       from listing_photos p left join listings l on l.id = p.listing_id\n      where p.id = $1`,",
    nhom: "E8",
    ghim: "bảng 12 bên đọc: không bên nào còn trả X2",
  },
  // E6 (S4-r9 t1): a conflict without a version puts «not a number» in the edit, which no later save can send.
  {
    ten: "pha-thu-xung-dot-khong-co-phien-ban",
    tep: "src/modules/contacts/ui/owner-door.tsx",
    tu: '          if (typeof version !== "number") return { kind: "refused", why: "fault" };\n',
    thanh: "",
    them: { tu: 'why: "conflict", by, version };', thanh: 'why: "conflict", by, version: Number(version) };' },
    nhom: "E6",
    ghim: "a conflict that could not be read keeps the box",
  },
  // E1 (S4-r9 t5): an erase answered «erased already» says nothing of the numbers its lost answer was about.
  {
    ten: "pha-thu-da-xoa-tu-truoc-khong-nhac",
    tep: "src/modules/contacts/ui/contacts-grid.tsx",
    tu: "            const heard = heardAlready(erasing, requestedOn);\n",
    thanh: "            const heard = { ...erasing, requestedOn };\n",
    nhom: "E1",
    lenh:
      "npx vitest run --coverage.enabled=false --reporter=verbose src/modules/contacts/ui/erase-item.test.tsx " +
      '-t "còn liên hệ cùng số"',
    ghim: "an erase whose answer was lost, pressed again",
  },
  // E1 (S4-r10 t4): the day sent with an erase answered «erased already» is not handed on, so the next box opens today.
  {
    ten: "pha-thu-ngay-nhan-mat-khi-da-xoa-tu-truoc",
    tep: DIALOG,
    tu: "onAlready(day);",
    thanh: "onAlready(today);",
    nhom: "E1",
    ghim: "the day changed in a box whose person was gone already goes on to the next contact",
  },
  // E1 (S4-r11 t4): leaving the erase box drops a changed day without a word.
  {
    ten: "pha-thu-bo-ngay-khong-hoi",
    tep: DIALOG,
    tu: "      focusCancel\n",
    thanh: "      focusCancel\n      askBeforeDiscard={false}\n",
    nhom: "E1",
    ghim: "a day changed and not sent",
  },
  // E1 (S4-r11 t5, the table of ways): the filter that led to a person hides those the erase left.
  {
    ten: "pha-thu-dong-con-lai-bi-o-loc-giau",
    tep: "src/components/candidate/data-region.tsx",
    tu: "      ...rows.filter((row) => row.muted),\n",
    thanh: "      ...filterRows(rows.filter((row) => row.muted), columns, filters),\n",
    nhom: "E1",
    lenh: "npx vitest run --coverage.enabled=false --reporter=verbose tests/data-region-muted.test.tsx",
    ghim: "a muted row stands above the list, past every filter and sort",
  },
  // E1 (S4-r11 t5): what an erase left leaves the grid with the next number typed.
  {
    ten: "pha-thu-dong-con-lai-roi-bang-khi-go-so",
    tep: ERASE_STEPS,
    tu: "  const left = removed.filter((g) => !g.found);\n",
    thanh: "  const left = removed.filter((g) => !g.found && !found);\n",
    nhom: "E1",
    ghim: "what an erase left stays when another number is typed",
  },
  // E1 (S4-r11 t5): the number already in the box is not looked up again, so the grid beside it reads as «nobody».
  {
    ten: "pha-thu-khong-tra-lai-so-trong-o",
    tep: GRID,
    tu: "    if (read.ok) ask(asked.current, read.digits);\n    return read.ok;\n",
    thanh: "    return read.ok;\n",
    nhom: "E1",
    lenh: PATHS,
    ghim: "gõ số ra người đang dùng · không đọc được · đi tiếp",
  },
  // E1 (S4-r11 t5): stopping and opening again forgets the numbers nobody looked up.
  {
    ten: "pha-thu-mo-lai-quen-so-chua-tra",
    tep: ERASE_STEPS,
    tu: "    ...(step.unchecked > 0 ? { unchecked: step.unchecked } : {}),\n",
    thanh: "",
    nhom: "E1",
    ghim: "stopped and opened again, the numbers nobody looked up are still said",
  },
  // E1 (S4-r11 t5): the first of several numbers typed one by one says «done» for all of them.
  {
    ten: "pha-thu-so-con-no-bi-quen",
    tep: GRID,
    tu: "    owed.current = true;\n",
    thanh: "",
    nhom: "E1",
    lenh: PATHS,
    ghim: "số của người khác gõ chen giữa không làm màn báo xong",
  },
  // E1 (S4-r11, the review of the fix): an answer of an older lookup is drawn over the newer one.
  {
    ten: "pha-thu-lan-tra-cu-ve-sau",
    tep: GRID,
    tu: "      if (turn.current !== mine) return;\n",
    thanh: "      if (asked.current !== typed) return;\n",
    nhom: "E1",
    lenh: PATHS,
    ghim: "câu trả lời của lần tra cũ về sau lần tra mới thì bỏ",
  },
  // E1 (S4-r11 t5): the box closed on a contact a colleague just removed says nothing, and the contact is nowhere.
  {
    ten: "pha-thu-vua-bi-go-khong-chi-cach-tim",
    tep: GRID,
    tu: "if (!drawn && !askAgain()) notifyResult({ message: C.erase.leftList });",
    thanh: "void drawn;",
    nhom: "E1",
    lenh: PATHS,
    ghim: "đồng nghiệp vừa gỡ liên hệ khi hộp đang mở",
  },
  // E1 (S4-r11 t5): a command about someone else takes the open request with it.
  {
    ten: "pha-thu-lenh-khac-cuon-dong-con-lai",
    tep: GRID,
    tu: "        setContacts(lent.rows());\n        notifyResult({ message: C.erase.already(w.erase) });\n",
    thanh:
      "        setRemoved([]);\n        setContacts(lent.rows());\n        notifyResult({ message: C.erase.already(w.erase) });\n",
    nhom: "E1",
    ghim: "rows an erase left to do stay when another command hears",
  },
  // E1 (S4-r11 t7): the typed number is kept in the browser, by the lookup and by the erase.
  {
    ten: "pha-thu-tra-so-giu-lai-o-may",
    tep: CONTACTS_DOOR,
    tu: "    async lookup(digits) {\n      const r = await send(",
    thanh: '    async lookup(digits) {\n      globalThis.localStorage.setItem("so", digits);\n      const r = await send(',
    nhom: "E1",
    ghim: "whole number: the lookup posts the number in the body",
  },
  {
    ten: "pha-thu-xoa-giu-so-o-may",
    tep: CONTACTS_DOOR,
    tu: "    async erase(id, version, requestedOn, phone) {\n      const r = await command(",
    thanh:
      "    async erase(id, version, requestedOn, phone) {\n" +
      '      if (phone) globalThis.sessionStorage.setItem("so", phone);\n      const r = await command(',
    nhom: "E1",
    ghim: "erased with the typed number: it is in the body alone",
  },
  // E5 (S4-r10 t5): the command writes the whole numbers it just read to the server's log.
  {
    ten: "pha-thu-log-so-day-du",
    tep: CONTACTS_HTTP,
    tu: "          const merged = await mergedInto(client, id);\n",
    thanh:
      '          console.info("[lien-he] erase", JSON.stringify(numbers));\n' +
      "          const merged = await mergedInto(client, id);\n",
    nhom: "E5",
    ghim: "dấu vết: câu trả lời và nhật ký không mang tên, số",
  },
  // E1 (review after S4-r9): a contact merged into the one in the box adds numbers the box does not tell of.
  {
    ten: "pha-thu-hop-khong-noi-may-so",
    tep: DIALOG,
    tu: "seen.phoneCount > 1",
    thanh: "seen.phoneCount > 9",
    nhom: "E1",
    ghim: "after a conflict that added numbers (a merge)",
  },
  // E1 (review after S4-r9): a removed contact's unread answer counts as one number, the one already looked up.
  {
    ten: "pha-thu-khong-doc-duoc-dem-thieu-so",
    tep: "src/modules/contacts/ui/erase-steps.ts",
    tu: "answer.unread ? unreadOf(step) : ",
    thanh: "",
    nhom: "E1",
    ghim: "an unread answer about a removed contact with three numbers",
  },
  // E1 (S4-r9 t7): a number only a merged contact still keeps is emptied without a word.
  {
    ten: "pha-thu-so-chi-con-o-lien-he-da-gop",
    tep: CONTACTS_HTTP,
    tu: " + uncheckedOf(merged, tails)",
    thanh: " + 0 * uncheckedOf(merged, tails)",
    nhom: "E1",
    ghim: "số chỉ còn ở liên hệ đã gộp thì máy chủ nói chưa tra",
  },
  // E11: a part of the unit record opens a Dialog of its own, which the record's template forbids.
  {
    ten: "pha-thu-khuon-ho-so-can",
    tep: MORE,
    tu: "\nexport ",
    lanDau: true,
    thanh: '\nimport { Dialog } from "@/components/ui/dialog";\nexport const PhaThu = () => <Dialog />;\nexport ',
    nhom: "E11",
    lenh: TEMPLATE_CHECK,
    ghim: "record-parts/more.tsx · Dialog · nhóm ho-so-can",
    dau: "lệch:",
  },
  // E14: the contacts grid draws a bare table, which the grid's template forbids.
  {
    ten: "pha-thu-khuon-luoi",
    tep: "src/modules/contacts/ui/contacts-grid.tsx",
    tu: "\nexport ",
    lanDau: true,
    thanh: '\nimport { Table } from "@/components/ui/table";\nexport const PhaThu = () => <Table />;\nexport ',
    nhom: "E14",
    lenh: TEMPLATE_CHECK,
    ghim: "contacts-grid.tsx · Table · nhóm luoi",
    dau: "lệch:",
  },
];
/** The text with `tu` replaced by `thanh`; `tu` must occur exactly once (`lanDau`: at least once, the first is taken). */
function broken(text, { tu, thanh, lanDau }) {
  const first = text.indexOf(tu);
  if (lanDau && first !== -1) return text.slice(0, first) + thanh + text.slice(first + tu.length);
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

/** Runs one group of chay.sh, or the pair's own command, inside the temporary worktree. */
function chay({ nhom, lenh }) {
  return new Promise((done) => {
    let out = "";
    child = spawn("bash", lenh ? ["-c", lenh] : [CHAY, nhom], { cwd: tree, detached: true, env: process.env });
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (status) => {
      child = null;
      // A reporter that prints in colour puts codes inside a test's name, and no pin with « > » matches then.
      done({ status, out: stripVTControlCharacters(out) });
    });
  });
}

/** Whether a failing line of the output names the pinned test: the name and a failure mark on one line. */
function failedOn(out, { ghim, dau }) {
  return out
    .split("\n")
    .some((line) => line.includes(ghim) && (dau ? line.includes(dau) : /FAIL|×|✘/.test(line)));
}

async function run(pair) {
  const path = join(tree, pair.tep);
  const original = readFileSync(path, "utf8");
  try {
    const once = broken(original, pair);
    writeFileSync(path, pair.them ? broken(once, pair.them) : once);
    const r = await chay(pair);
    if (r.status === 0) return { ok: false, why: "nhóm vẫn xanh trên bản phá" };
    if (!failedOn(r.out, pair)) {
      // The lines that did fail, so the reader sees where the break was caught instead of guessing.
      const red = r.out.split("\n").filter((line) => /FAIL|×|✘|Error: /.test(line));
      const seen = (red.length > 0 ? red : r.out.trimEnd().split("\n").slice(-5)).slice(0, 8).join("\n    ");
      return { ok: false, why: `đỏ nhưng không có dòng hỏng mang «${pair.ghim}»; đỏ ở:\n    ${seen}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message : String(e) };
  } finally {
    writeFileSync(path, original);
  }
}

/** A worktree of HEAD under .acceptance-runs/, with a copy of the main checkout's node_modules and the drawn glossary. */
function buildTree() {
  const at = resolve(ROOT, RUNS, `pha-thu-${Date.now()}`);
  mkdirSync(dirname(at), { recursive: true });
  const made = git(ROOT, "worktree", "add", "--detach", at, "HEAD");
  if (made.status !== 0) throw new Error(`không dựng được worktree tạm: ${made.stderr.trim()}`);
  tree = at;
  // A copy, not a link: Turbopack refuses a linked node_modules, so a browser pair went red because no server started
  // and not because of the break. On macOS the copy is a clone, which takes no space.
  const copied = spawnSync(
    "cp",
    [process.platform === "darwin" ? "-cR" : "-R", realpathSync(join(ROOT, "node_modules")), join(at, "node_modules")],
    { encoding: "utf8" },
  );
  if (copied.status !== 0) throw new Error(`không sao được node_modules: ${copied.stderr.trim()}`);
  // Drawn files (make derived) are not in git; the model and ontology tests read the glossary.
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
    console.log(`DO danh sách có ${PAIRS.length} cặp, PAIR_COUNT ghim ${PAIR_COUNT}`);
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

# Xoá dữ liệu không sót (hàng 18e) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Khi Trưởng nhóm xoá tên và số của một người theo yêu cầu, máy chủ đánh dấu ngay trong lần xoá mọi liên hệ đã gỡ còn mang một số của người ấy (so số đủ, kể cả số ở dòng đã gộp), và lưới Liên hệ đọc các dòng mang dấu từ máy chủ — nên câu trả lời mất, «Thôi», Esc hay tải lại trang đều không làm mất lời nhắc, và hai số trùng ba chữ số cuối không còn bị đếm là một.

**Architecture:** Migration `049` thêm cột `contacts.erase_due_on date`, hàm đặc quyền `app.removed_contacts_for_phone(text) returns setof uuid` (thay `app.removed_contact_for_phone` của 045, bị gỡ) và `app.mark_same_number_for_erase(uuid, text, date) returns setof uuid`, thay thân `app.erase_contact` để làm rỗng cả dấu, và mở rộng hai trigger chặn sửa. Trong `contacts-http.ts`, lần xoá gọi hàm đánh dấu trước `app.erase_contact` (trong một savepoint lùi khi xoá không ok); câu trả lời xoá và `GET /api/v1/contacts` cùng đọc «dòng đến hạn» qua một hàm `dueOf`. Lưới vẽ dòng đến hạn bằng dòng mờ và dòng nhắc sẵn có của 18b, và đọc lại từ máy chủ mỗi khi câu trả lời xoá không chắc. Vòng savepoint `sameNumberLeft`, `erase-chain.ts` (`mergedInto`, `uncheckedOf`) và trường `unchecked` bị gỡ.

**Tech Stack:** PostgreSQL (migration SQL, plpgsql security definer), TypeScript/Node 24, Next.js 16 route handlers, React 19, Vitest (jsdom + `vitest.db.config.ts`), Playwright (`playwright.db.config.ts`), axe.

**Spec:** `_acceptance/xoa-du-lieu-khong-sot/contract.md` (approved, scope truth), `_acceptance/xoa-du-lieu-khong-sot/design.md`, `_acceptance/xoa-du-lieu-khong-sot/evals.yaml` (E1–E11, kể cả các câu «Siết theo gap-probe» nằm trong `expected` của E9), `_acceptance/xoa-du-lieu-khong-sot/decisions.jsonl` (dòng gate1 `d-20261217T020756Z-18`), `_acceptance/xoa-du-lieu-khong-sot/rang/chay.sh`.

## Global Constraints

- Migration number **049**, one new file `db/migrations/049_xoa_du_lieu_khong_sot.sql`; committed migrations (044, 045) are never edited. Follow `.claude/skills/new-migration/SKILL.md`: first line says what and why; safe to run twice (`create or replace` / `drop function if exists` / `add column if not exists`); least-privilege grants; an isolation case in `db/tests/cach-ly.sql`.
- Both new functions follow the five rules of 045: company from the session (`app.current_company_id()`), `set search_path = pg_catalog, pg_temp` with `public.`-qualified tables, owner `quy_hang_identity`, `revoke all … from public` + `grant execute … to quy_hang_app` + revoke from `anon`, `authenticated`, `service_role`, no dynamic SQL; refuse with `errcode = '42501'` unless `app.allowed('eraseContactPersonalData') = 'company'`. They return ids only — never a name or a number.
- Identity role reads only `id, company_id, phones, removed_at, erased_at, merged_into, erase_due_on` of `contacts`; it updates `erase_due_on` (column grant).
- Gate 1 answers (`d-20261217T020756Z-18`): no «Không phải người này» action (the mark stays until the row is erased); the reminder is dim rows at the top of the Contacts grid plus one line, **team lead only**; the mark carries the request date, two requests keep the **earlier** date, and the follow-up erase dialog **defaults its day to the mark's date**.
- The 50 cap of 18b stays: at most 50 due rows in any answer, `more` when there are others.
- No copy of company data in the browser: nothing of the Contacts screen in `localStorage` / `sessionStorage`.
- Labels from `ontology/labels.yaml` via `LABELS` / `label()`; no new label is needed (copy lives in `contacts-copy.ts`, built from existing labels). Sample data only: `[Tên] Chủ 01`, `0900 000 011`, `0900 000 012`; the deliberate off-pattern fake `0900 001 011` (contract Notes) is allowed only in this row's tests.
- Lane I for every DB/e2e command: `DB_LANE=i DB_PORT=5591`. Unit tests: `npx vitest run <files>`. Before every commit: full `make test` (owner's rule). Never `git add -A`; add the files named.
- Code, tests, commit messages in English (Conventional Commits); wiki text in Vietnamese.

## Zone and the files that need the supervisor

In zone: `db/migrations/049_*`, `tests/db/xoa-du-lieu-khong-sot*`, `db/tests/cach-ly.sql` and `db/scripts/cach-ly*` (append only), `tests/db/bang-quyen.db.test.ts`, `tests/db/dang-nhap.db.test.ts`, `ontology/actions.yaml` (erase lines), `ontology/entities/Contact.yaml`, `src/generated/**` (only via `make gen`), `wiki/entities/contact*`, `src/modules/contacts/**`, `src/app/api/v1/contacts/**`, `_acceptance/xoa-du-lieu-khong-sot/**`, `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`, `tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts`, append-only `ontology/labels.yaml`, `design/screens/**`.

Needed and out of zone — ask before the owning task starts:

- **CẦN GIÁM SÁT THÊM VÙNG: `db/tests/cach-ly.sql`** — beyond appending: case 45 (`lien-he-da-go`) calls the dropped 045 function and must be rewritten on `app.removed_contacts_for_phone`, and the `ham_cho_phep` row of `app.removed_contact_for_phone` (line ~769) must be replaced by the two new rows (the suite fails `ham-dac-quyen-trong-danh-sach` when a listed function is gone). Task 2.
- **CẦN GIÁM SÁT THÊM VÙNG: `db/scripts/cach-ly.sh`** — beyond appending: the header counts («47 cases», «65 ca đạt») go up by one. Task 2.
- **CẦN GIÁM SÁT THÊM VÙNG: `db/tests/pha-thu/lien-he-da-go-moi-khong-dieu-kien-san.sql`** — new break file for the pinned `HỎNG lien-he-da-go-moi` (E5). Task 2.
- **CẦN GIÁM SÁT THÊM VÙNG: `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`** — pins the erase action's db doors with the 045 function (line ~55). Task 2.
- **CẦN GIÁM SÁT THÊM VÙNG: `tests/db/sua-go-xoa-du-lieu.db.test.ts`** — `expectNarrowDefiner("app.removed_contact_for_phone(text)")` (line ~597), and the `unchecked` cases (lines ~1681–1784, ~1975, ~2072) plus its imports of `restOf` / `unfinishedAfter` describe the behaviour this row replaces. Each is rewritten to the stronger new promise (every same-number contact marked and named), never deleted. Tasks 2 and 3.
- **CẦN GIÁM SÁT THÊM VÙNG: `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`** — calls `CONTACTS_COPY.erase.unfinished({…, unchecked})` (lines ~710, ~767). Task 4.
- **CẦN GIÁM SÁT THÊM VÙNG: `src/app/(app)/contacts/page.tsx`** — one prop, `due={read.list.due}` on `LiveContactsScreen`, so the first paint after a reload carries the due rows. Fallback if refused: the grid calls `door.refresh()` once on mount when the viewer holds the erase cell (one extra GET per team-lead page load). Task 4.

## Review Focus

1. **Erase refused after marks were set** (conflict, erased, not-found): the marks must roll back — a team lead who lost a version race must not leave strangers marked. Test pinned in Task 3 («dấu lùi khi xoá bị từ chối»).
2. **A due row opened in a dialog that was open before it was marked** (version unchanged by the mark): erase succeeds, no 409. Task 1 `mark keeps version`, Task 4 unit.
3. **Two requests marking the same person on different days**: the earlier date wins; the reminder line names the earliest date of all due rows. Task 1 («ngày sớm hơn»).
4. **The person erased is itself a removed contact reached by a typed number** (no own number readable by the API): the typed number plus its own full numbers (read inside the function) are compared, and it never marks itself or its own merge chain. Task 1.
5. **More than 50 due rows**: answer and grid say «hơn 50», and erasing the shown ones brings the next ones from the server without typing. Task 3 (`more`) and Task 4 (refresh after each erase).

---

### Task 1: Migration 049 — the column, the two functions, the guards

**phục vụ E1 (db), E4 (db), E5 (db), E6 (db), E7 (db), E8 (db 42501)** · `independent: true`

**Files:**

- Create: `db/migrations/049_xoa_du_lieu_khong_sot.sql`
- Create: `tests/db/xoa-du-lieu-khong-sot.db.test.ts` (SQL-level describes only in this task)

**Interfaces:**

- Produces (SQL):
  - `contacts.erase_due_on date null`
  - `app.removed_contacts_for_phone(phone text) returns setof uuid` — removed, not erased, `merged_into is null`, same company, `phone = any(string_to_array(phones, ', '))`; `^[0-9]{10}$` else empty; order `removed_at desc, id`.
  - `app.mark_same_number_for_erase(contact uuid, phone text, requested_on date) returns setof uuid` — numbers = full numbers of `contact` and of every row in its `merged_into` chain (recursive, same company) ∪ `{phone}` when it matches `^[0-9]{10}$`; candidates = removed, not erased, `merged_into is null` contacts of the company that are not `contact` and not in its chain, whose own numbers **or the numbers of any row merged into them (their chain)** meet that set; sets `erase_due_on = least(coalesce(erase_due_on, requested_on), requested_on)`; returns the ids marked. `requested_on` null or after today (Asia/Ho_Chi_Minh) → 42501-free refusal: returns nothing.
  - `app.erase_contact` (044 signature unchanged): same body plus `erase_due_on = null` in the chain update.
  - `app.contact_change_guard`: new first-match branch after the erased check — when the only column that differs is `erase_due_on`: refuse `42501` `'contacts: only app.mark_same_number_for_erase marks a contact'` unless `current_user = 'quy_hang_identity'`; else `return new` with **no** version bump and no `updated_at`/`updated_by` change. Any other change that touches `erase_due_on` from the API role → same 42501.
  - `app.contact_erase_insert_guard`: `new.erase_due_on is not null` joins the refused marks.
- Drops: `app.removed_contact_for_phone(text)` (`drop function if exists`).

- [ ] **Step 1: Write the failing SQL-level cases** in `tests/db/xoa-du-lieu-khong-sot.db.test.ts`, on `world()` from `./bang-quyen-world` like `tests/db/sua-go-xoa-du-lieu.db.test.ts`, with one fixture function `scene(w)` written as the owner: L («[Tên] Chủ 01», `0900000011, 0900000012`, in charge P); M («[Tên] Chủ 02») merged into L keeping `0900001011`; R1 (`0900000011`, removed today), R4 (`0900000011`, removed 2 days ago), R2 (`0900000012`), R3 (`0900001011`); RB in company B with `0900000011`; R5 removed with no number of its own and a row R5m merged into it keeping `0900000012`; X removed with `0900000022` and R6 removed with `0900000911` (controls: never marked; R6 shares only the last three digits). Calls run through `withCompany` under the API role as T unless named.

```ts
describe("mọi liên hệ đã gỡ của một số", () => {
  it("T gets R1 and R4, not RB; ids only", async () => {
    const ids = await asT("select id from app.removed_contacts_for_phone('0900000011') as id");
    expect(ids.sort(), "R4 missing").toEqual([R1, R4].sort());
    expect(await resultColumns("app.removed_contacts_for_phone(text)")).toEqual(["uuid"]);
  });
  it("P, K, S → 42501; B's team lead gets nothing of A", …); // pg error code '42501'
});
describe("trùng ba số cuối", () => {
  it("marking L marks R1, R2, R3, R4 and R5, nobody else", async () => {
    const marked = await asT("select * from app.mark_same_number_for_erase($1, null, $2)", [L, YESTERDAY]);
    expect(marked, "R3 not reminded").toContain(R3);
    expect(new Set(marked)).toEqual(new Set([R1, R2, R3, R4, R5]));
    expect(await dueOn(X)).toBeNull();
    expect(await dueOn(R6), "R3 counted with R1").toBeNull();
  });
  it("R1 and R3 share the last three digits and are two people", …); // both ids present: 'R3 counted with R1'
});
describe("dấu: ngày, lần sửa, ai đặt", () => {
  it("ngày sớm hơn: a second mark with a later day keeps the earlier one", …);
  it("mark keeps version: R1's version and updated_at are unchanged", …); // message 'mark keeps version'
  it("erase_due_on cleared: app.erase_contact on R1 empties its mark", …); // message 'erase_due_on cleared'
  it("the API role cannot set erase_due_on: update and insert → 42501", …);
  it("never marks the contact itself or its own merge chain", …); // L removed + typed 0900000011
});
```

- [ ] **Step 2: Run, expect FAIL** — `DB_LANE=i DB_PORT=5591 npx vitest run -c vitest.db.config.ts tests/db/xoa-du-lieu-khong-sot.db.test.ts` → fails with `function app.removed_contacts_for_phone(unknown) does not exist`.

- [ ] **Step 3: Write `049_xoa_du_lieu_khong_sot.sql`** in this order: column (`add column if not exists`); guards (`create or replace` of the two trigger functions with the branches above — copy the 044 body of `contact_change_guard` verbatim and add only the new branch); `app.erase_contact` (`create or replace`, 044 body + `erase_due_on = null`); the two functions; grants exactly as 045 §1 (`grant create on schema app` → `alter function … owner to quy_hang_identity` → `revoke create`), `grant select (erase_due_on) on contacts to quy_hang_identity`, `grant update (erase_due_on) on contacts to quy_hang_identity`, `grant select (erase_due_on) on contacts to quy_hang_app` (the API reads it for the grid; it never writes it); revoke from the three Supabase roles; `drop function if exists app.removed_contact_for_phone(text)`. Header comment in Vietnamese like 045, naming hàng 18e, SP-1 and G-1712-3.

- [ ] **Step 4: Run, expect PASS** — same command (lane I database up via `DB_LANE=i DB_PORT=5591 make db-up`); also check the migration applies twice: `DB_LANE=i DB_PORT=5591 bash db/scripts/cach-ly.sh 2>&1 | grep ap-hai-lan` → `ok ap-hai-lan` (the rest of the suite is fixed in Task 2).

- [ ] **Step 5: Break each new measure on a copy, in the same file** (`describe("bản phá thử")`, each break applied as the owner inside `begin … rollback` with `create or replace function` then `alter function … owner to quy_hang_identity`, and the check above re-run expecting the pinned message):
  - `limit 1` added to `removed_contacts_for_phone` → `R4 missing`.
  - mark function without the `merged_into` chain of L → `R3 not reminded`.
  - mark function comparing `right(number, 3)` → `R3 counted with R1` (the break also marks R6, whose number only shares the tail `011`; the exact-set assertion of «trùng ba số cuối» carries that message).
  - guard branch bumping `version` → `mark keeps version`.
  - `erase_contact` without `erase_due_on = null` → `erase_due_on cleared`.
  - mark called _after_ `erase_contact` in a scripted transaction → `R3 not marked`.

- [ ] **Step 6: `make test`, commit**

```bash
git add db/migrations/049_xoa_du_lieu_khong_sot.sql tests/db/xoa-du-lieu-khong-sot.db.test.ts
git commit -m "feat(contacts): mark removed contacts of the same number before an erase (migration 049)"
```

Do not push until Task 2 is committed: 049 drops the 045 function the isolation and permission suites still name.

---

### Task 2: Isolation suite, permission table, data model

**phục vụ E5 (cach-ly, bang-quyen), E7 (make ontology, mo-hinh)** · `independent: false` (needs Task 1)

**Files:**

- Modify: `db/tests/cach-ly.sql` (case 45 rewritten, list rows — CẦN GIÁM SÁT; case 47 appended)
- Modify: `db/scripts/cach-ly.sh` (append `lien-he-da-go-moi` to `CA_SQL`; append break case `pha-thu-lien-he-da-go-moi` to `CA_LENH` with its `pha_thu_tep` / `pha_thu_ghim` arms; header counts — CẦN GIÁM SÁT)
- Create: `db/tests/pha-thu/lien-he-da-go-moi-khong-dieu-kien-san.sql` (CẦN GIÁM SÁT)
- Modify: `tests/db/bang-quyen.db.test.ts`, `tests/db/dang-nhap.db.test.ts`
- Modify: `ontology/actions.yaml` (~line 728), `ontology/entities/Contact.yaml`; regenerate `src/generated/**` with `make gen`
- Create: `tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts`
- Modify: `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts` (~55), `tests/db/sua-go-xoa-du-lieu.db.test.ts` (~597) — CẦN GIÁM SÁT

**Interfaces:**

- Consumes: the SQL of Task 1.
- Produces: `eraseContactPersonalData.doors.db = ["function app.erase_contact(uuid, integer, date)", "function app.removed_contacts_for_phone(text)", "function app.mark_same_number_for_erase(uuid, text, date)"]`; `Contact.eraseDueOn: { type: date, display: none, description: "…" }`; rule `erase-marks-same-number` (`implemented_in: db/migrations/049_xoa_du_lieu_khong_sot.sql`).

- [ ] **Step 1: Failing model test** `tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts`, parsing YAML like `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`:

```ts
it("eraseDueOn: Contact.yaml has eraseDueOn of type date, display none", () => {
  expect(entity("Contact").properties.eraseDueOn).toMatchObject({ type: "date", display: "none" });
});
it("eraseDueOn: the erase action names the two 049 functions and no longer the 045 one", …);
it("eraseDueOn: the rule erase-marks-same-number points at migration 049", …);
```

Run `npx vitest run tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts` → FAIL.

- [ ] **Step 2: Ontology** — edit `Contact.yaml` (property under the 18b trace with a `# Row 18e` comment; rule text: before a contact's personal data is emptied, every removed, not erased contact of the company still keeping one of its full numbers — its own or a merged row's — is marked due with the request day; the mark is a date only and clears when that row is erased); edit `actions.yaml` doors (comment: hàng 18e, 049 replaces 045). Run `make gen`, then `make ontology` → green; model test → PASS. Update `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts` to the three doors.

- [ ] **Step 3: Permission table** in `tests/db/bang-quyen.db.test.ts`: replace the `case "function app.removed_contact_for_phone(text)"` with two cases built the same way (`ownerFree(w, who, door, …)` seeding a removed `[Tên] Chủ 68` with `0900000068`; the mark case seeds a contact `0900000069` and a removed one with the same number, runs `app.mark_same_number_for_erase($1, null, current_date - 1)` inside a rolled-back try and throws unless the removed id is returned). `DB_CELLS = 520` (comment: `row 18e: − 4 (045) + 8 (2 functions × 4 roles)`); `REVIEWED_DEFINERS` swaps the 045 name for the two new ones (comment naming `xoa-du-lieu-khong-sot#d-20261217T020756Z-18`); `expect(r.scanned).toBe(29)` with the comment extended. In `tests/db/dang-nhap.db.test.ts`: `checkIdentityRoleNarrow` → `28`, comment extended. In `tests/db/sua-go-xoa-du-lieu.db.test.ts` the narrow-definer case points at `app.removed_contacts_for_phone(text)` and a sibling for `app.mark_same_number_for_erase(uuid, text, date)`. These counts are re-checked on the tree that contains `origin/main` before the PR (contract Notes).

- [ ] **Step 4: Isolation suite** — rewrite case 45 `lien-he-da-go` with the same five assertions on `exists (select from app.removed_contacts_for_phone(…))`; replace the list row; append case 47 `lien-he-da-go-moi`: A's team lead removes Chủ 03 and Chủ 04 with the same number and gets both (positive control, `HỎNG lien-he-da-go-moi: đối chứng …`), P may not call either function (`phai_loi … 'eraseContactPersonalData does not allow this'`), B's team lead with A's number gets nothing from `removed_contacts_for_phone` and marks nothing of A with `mark_same_number_for_erase` on a B contact keeping that number (`HỎNG lien-he-da-go-moi: sàn B …`), and `update contacts set erase_due_on = …` under the API role fails. Ends `raise notice 'ok lien-he-da-go-moi — …'`. Break file: `create or replace` of `app.removed_contacts_for_phone` without `c.company_id = v_company` (owner kept) → pinned line `HỎNG lien-he-da-go-moi`. A function missing from the list is already held by the existing break files `ham-dac-quyen-public` / `ham-trigger-dac-quyen` (pinned `HỎNG ham-dac-quyen-trong-danh-sach`), which E5 cites.

- [ ] **Step 5: Run** — `DB_LANE=i DB_PORT=5591 bash db/scripts/cach-ly.sh` → last line `cach-ly: 66 ca đạt, …` with `ok lien-he-da-go`, `ok lien-he-da-go-moi`, `ok pha-thu-lien-he-da-go-moi`; `DB_LANE=i DB_PORT=5591 npx vitest run -c vitest.db.config.ts tests/db/bang-quyen.db.test.ts tests/db/dang-nhap.db.test.ts tests/db/cach-ly.db.test.ts` → PASS.

- [ ] **Step 6: `make test`, commit**

```bash
git add db/tests/cach-ly.sql db/scripts/cach-ly.sh db/tests/pha-thu/lien-he-da-go-moi-khong-dieu-kien-san.sql \
  tests/db/bang-quyen.db.test.ts tests/db/dang-nhap.db.test.ts tests/db/sua-go-xoa-du-lieu.db.test.ts \
  ontology/actions.yaml ontology/entities/Contact.yaml src/generated tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts \
  tests/sua-go-xoa-du-lieu-mo-hinh.test.ts
git commit -m "test(contacts): isolation and permission cases for the two 049 functions; Contact.eraseDueOn"
```

---

### Task 3: Server — the erase marks, the grid reads due rows, the lookup answers everyone

**phục vụ E1, E2, E4, E5 (lookup), E6, E7, E8** · `independent: false` (needs Task 1)

**Files:**

- Modify: `src/modules/contacts/contacts-http.ts`, `src/modules/contacts/contacts.ts`
- Delete: `src/modules/contacts/erase-chain.ts`, `src/modules/contacts/erase-chain.test.ts`
- Modify: `src/modules/contacts/contacts-http.test.ts`
- Modify: `tests/db/xoa-du-lieu-khong-sot.db.test.ts` (handler-level describes)
- Modify: `tests/db/sua-go-xoa-du-lieu.db.test.ts` — the `unchecked` cases (CẦN GIÁM SÁT), rewritten as below

**Interfaces:**

- Produces (types in `contacts.ts`):
  - `ContactListItem.eraseDueOn?: string` (YYYY-MM-DD; present on due rows only)
  - `interface ContactDue { rows: ContactListItem[]; more: boolean; since: string }` — rows ordered `erase_due_on, removed_at desc, id`, at most 50; `since` = earliest `erase_due_on` of all due rows
  - `ContactList.due?: ContactDue` — only when `app.allowed('eraseContactPersonalData') = 'company'` and at least one due row
- Produces (`contacts-http.ts`): `async function dueOf(client: DbClient, me: string): Promise<ContactDue | null>`; `async function removedAllFor(client, me, digits): Promise<{ rows: ContactListItem[]; more: boolean } | null>` (replaces `removedFor`, calls `app.removed_contacts_for_phone`, cap 50).
- HTTP answers:
  - `GET /api/v1/contacts` → `ContactList` (+ `due`).
  - `POST /api/v1/contacts/lookup` → `{ id }` | `{ id: null, removed: ContactListItem[], more?: true }` | `{ id: null }`.
  - `POST /api/v1/contacts/[id]/erase` → `{ version, left?: ContactListItem[], more?: true }`, where `left`/`more` are `dueOf` read after the erase; never `unchecked`.

- [ ] **Step 1: Failing unit cases** in `contacts-http.test.ts` (fake client by query regex, as the file does now):

```ts
it("dòng đến hạn: a team lead's GET carries due rows, earliest day, 50 then more", …);
it("ai thấy dòng đến hạn: without the company erase cell the due query is never asked and no due field", …);
it("trùng ba số cuối: the erase answer has no unchecked field, left is what the due read returned", …);
it("trùng ba số cuối: mark_same_number_for_erase runs before app.erase_contact, inside savepoint erase_marks", …);
it("dấu lùi khi xoá bị từ chối: a conflict rolls back to savepoint erase_marks", …);
it("tra số đã gỡ: lookup returns every removed contact of the number", …); // message 'lookup returns every removed contact'
```

Run `npx vitest run src/modules/contacts/contacts-http.test.ts` → FAIL.

- [ ] **Step 2: Implement** — in `erase`: `eraseInTurn` → `heldRow` → `savepoint erase_marks` → `select app.mark_same_number_for_erase($1, $2, $3)` (typed digits or null) → `eraseContact`; not ok → `rollback to savepoint erase_marks` then the existing conflict path; ok → `dueOf`. Remove `sameNumberLeft`, the `own`/`numbers`/`merged`/`tails` reads, the `mergedInto`/`uncheckedOf` import, `SAME_NUMBER_MAX` stays (50) and is used by `dueOf` and `removedAllFor`. `contactListOf` adds `due` via `dueOf` when the cell is `company`. `dueOf` reads `${ROW_SELECT}, c.erase_due_on … where c.removed_at is not null and c.erased_at is null and c.erase_due_on is not null` plus one `count(*)`, `min(erase_due_on)`. `itemOf` copies `erase_due_on` to `eraseDueOn` when not null. Lookup uses `removedAllFor`. Delete `erase-chain.ts` and its test. Unit → PASS.

- [ ] **Step 3: Failing handler-level DB cases** in `tests/db/xoa-du-lieu-khong-sot.db.test.ts`, calling `createContactsHandlers` over `withCompany` like the 18b db test, on the Task 1 scene:

```ts
describe("câu trả lời bị mất", () => {
  it("T erases L with requestedOn = yesterday and drops the answer: L empty, R1–R4 due yesterday, nobody else", …);
});
describe("dòng đến hạn", () => {
  it("GET as T returns R1–R4 (and R5) with since = yesterday; 51 due rows → 50 and more", …);
});
describe("trùng ba số cuối", () => {
  it("erase L answers left = R1, R2, R3, R4, R5 and no unchecked", …);
});
describe("mọi liên hệ đã gỡ của một số", () => {
  it("lookup 0900000011 as T answers removed = [R1, R4]; a number of one person answers one; P gets 403 on nothing more", …);
});
describe("xoá hết người được nhắc", () => {
  it("erasing R1…R5 one by one: each GET has one due row fewer, then no due field", …); // 'erase_due_on cleared'
  it("mark keeps version: an erase of R1 with the version read before L's erase succeeds", …);
});
describe("ai thấy dòng đến hạn", () => {
  it("GET as P and K holds no id, name or tail of R1–R5; S is 403; T has them (control)", …); // 'ListAgent sees due rows'
});
describe("dấu không mang dữ liệu", () => {
  it("before the erase the scan finds the names and the nine-digit tails; after, nowhere", …);
  it("every table with company_id is in SCAN_TABLES", …); // 'table not in the scan list'
});
```

The scan (`scanFor(owner, needles)`): `SCAN_TABLES` is a pinned list; it is compared with `information_schema.columns where column_name = 'company_id'` over the app schemas — a table not in the list fails `table not in the scan list`. For each table, `select row_to_json(t) from <table> t` as the owner; each JSON **value** separately stripped of non-digits (and the text itself for the two names), searching `900000011`, `900000012`, `900001011`; per table it also asserts rows read = `count(*)` (the table was really read). Before the erase the pinned positive count in `contacts` is asserted exactly; after it every count is 0 and `erase_due_on` is `date` in `information_schema.columns`. Breaks: plant `0900000011` into `owner_calls.note` of the copy after the erase → `erased number found in another table`; a mark function that also writes the compared numbers into a real `contacts_erase_scratch` table created as the owner → `erased number survives`. Rewrite the 18b `unchecked` cases of `tests/db/sua-go-xoa-du-lieu.db.test.ts` so the same scenes assert that the contact keeping the number only on the merged row is named in `left` (stronger than «chưa tra»).

- [ ] **Step 4: Run** — `DB_LANE=i DB_PORT=5591 npx vitest run -c vitest.db.config.ts tests/db/xoa-du-lieu-khong-sot.db.test.ts tests/db/sua-go-xoa-du-lieu.db.test.ts` → PASS; `grep -rnE "uncheckedOf|mergedInto|savepoint same_number" src/modules/contacts` → only UI hits left for Task 4.

- [ ] **Step 5: `make test`, commit**

```bash
git add src/modules/contacts/contacts-http.ts src/modules/contacts/contacts.ts src/modules/contacts/contacts-http.test.ts \
  src/modules/contacts/erase-chain.ts src/modules/contacts/erase-chain.test.ts \
  tests/db/xoa-du-lieu-khong-sot.db.test.ts tests/db/sua-go-xoa-du-lieu.db.test.ts
git commit -m "feat(contacts): the erase answer and the grid read due rows from the server"
```

---

### Task 4: Screen — due rows on the grid, reread after an uncertain answer

**phục vụ E1, E2, E4 (no «chưa tra»), E6, E8 (UI)** · `independent: false` (needs Task 3)

**Files:**

- Modify: `src/modules/contacts/ui/contacts-door.ts`, `erase-steps.ts`, `contacts-copy.ts`, `contacts-grid.tsx`, `erase-dialog.tsx` (day default only if `step.requestedOn` is not already set from the row)
- Modify: `src/modules/contacts/ui/contacts-door.test.ts`, `erase-item.test.tsx`, `erase-dialog.test.tsx`
- Modify: `src/app/(app)/contacts/page.tsx` (CẦN GIÁM SÁT, one prop) and `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts` (CẦN GIÁM SÁT, copy calls)

**Interfaces:**

- Consumes: `ContactDue`, `ContactListItem.eraseDueOn`, the lookup and erase answers of Task 3.
- Produces:
  - `ContactsDoor.refresh(): Promise<{ ok: true; due: ContactDue | null } | { ok: false }>` — GETs `/api/v1/contacts`, replaces held rows by `contacts`, returns `due`. The sample door implements it from its own rows (no due).
  - `ContactLookup` removed case → `{ kind: "removed"; rows: ContactRow[]; more: boolean }`.
  - `ContactErased` loses `unchecked`; keeps `left`, `more`, `unread`.
  - `erase-steps.ts`: `EraseRest = { requestedOn; left; more }`; `RemovedRows` drops `unchecked`, adds `due?: true`; `EraseStep` drops `unchecked`, `owed`; `Unfinished = { left: number; more: boolean; since?: string }`; `firstStep(row, removed)` sets `requestedOn = row.eraseDueOn` when present; `heardAlready(step, requestedOn)` no longer counts numbers.
  - `ContactsGrid` / `LiveContactsScreen` prop `due?: ContactDue` → initial `RemovedRows` `{ rows, due: true, more }`.
  - `CONTACTS_COPY.erase.unfinished({ left, more, since }: Unfinished)` → «Còn {hơn }N {contact} đã gỡ mang cùng số với yêu cầu xoá ngày dd/MM, chưa xoá. {Các dòng ấy|Dòng ấy} ở đầu danh sách; mở «…» để xoá tiếp.» (final words fixed here, design §UX); the `owed` sentence and «Còn N số của người này chưa tra.» are deleted.

- [ ] **Step 1: Failing unit cases**

```ts
// contacts-door.test.ts
it("câu trả lời bị mất: an erase whose fetch rejects answers fault, and refresh() reads due rows from GET", …);
it("whole number of removed contacts: the lookup answers every row", …);
it("nothing of the screen in localStorage or sessionStorage after refresh", …);
// erase-item.test.tsx (grid over a stand-in door)
it("câu trả lời bị mất: erase fails, «Thôi» → R1–R4 dim at the top with one line naming 4 and the day; no done", …); // 'R1 not drawn after Thôi'
it("câu trả lời bị mất: the same with Esc", …);
it("xoá hết người được nhắc: the line counts down by one per erase; done once, after the last", …); // 'done while someone is due'
it("xoá hết người được nhắc: a due row's dialog opens with its mark's day", …);
it("ai thấy dòng đến hạn: a list agent's grid draws no dim row from a due field", …);
```

Run `npx vitest run src/modules/contacts/ui/contacts-door.test.ts src/modules/contacts/ui/erase-item.test.tsx src/modules/contacts/ui/erase-dialog.test.tsx` → FAIL.

- [ ] **Step 2: Implement.** Grid rules: after an erase answered `unread`, `refused: fault`, or `erased` already, and on every close of the dialog (Thôi/Esc) while the request is unfinished, call `door.refresh()` and replace the `due` group with what it returns (keeping a `found` group untouched); after each successful erase the answer's `left`/`more` replace the `due` group. The done notice (`C.erase.done`) fires only when the answer or the refresh has no due row; otherwise `unfinished` with `since` = earliest `eraseDueOn` of the rows. On refresh failure keep the rows already drawn and say `C.erase.unfinished` from them. Only roles holding the erase cell draw a `due` group (the server already sends none to others). Pass `due` from `page.tsx`. Update the 18b e2e spec's copy calls to the new `unfinished` shape (same scenes; its «chưa tra» expectations become «the contact is drawn»).

- [ ] **Step 3: Run** — the three unit files → PASS; `grep -rnE "uncheckedOf|mergedInto|savepoint same_number|số của người này chưa tra" src/modules/contacts` → nothing; `make typecheck` → green.

- [ ] **Step 4: Break on a copy** (in `erase-item.test.tsx`, a door wrapper whose `refresh` returns the old in-memory group) → `R1 not drawn after Thôi`; a grid patch reporting done when `left.length > 0` is held by `done while someone is due` (the assertion message is what the case checks).

- [ ] **Step 5: `make test`, commit**

```bash
git add src/modules/contacts/ui src/app/\(app\)/contacts/page.tsx tests/e2e-db/sua-go-xoa-du-lieu.spec.ts
git commit -m "feat(contacts): due rows stay on the team lead's grid after a lost answer, Thôi or reload"
```

---

### Task 5: The table of every way through one request — 112 cells

**phục vụ E3** · `independent: false` (needs Task 4)

**Files:**

- Modify: `src/modules/contacts/ui/erase-paths.test.tsx`

**Interfaces:**

- Consumes: `ContactDue`, `door.refresh`, `LiveContactsScreen`/`ContactsGrid` `due` prop of Task 4.

- [ ] **Step 1: Change the table first (it fails):**
  - Header: delete «Reloading the page is not a cell…»; say the reload is a cell: the grid is drawn again from the stand-in's `GET`, as the page does.
  - `ANSWERS` adds `"câu trả lời bị mất": { answer: "lost", others: 2, limit: 50 }` (server erases and marks, `fetch` rejects). `ENDINGS = ["đi tiếp", "Thôi", "Esc", "tải lại trang"]`.
  - Stand-in server follows Task 3: erase marks every removed person keeping a number of the target or of the typed number (full numbers), answers `left` = all marked and not erased (cap `limit`, `more`); `GET` returns `{ contacts, due }`; lookup returns every removed person of the number. `unchecked` is gone.
  - `"tải lại trang"`: `cleanup()`, then `drawCell` again with `due` from the stand-in's `GET` and a fresh door.
  - `impossible` becomes a pinned `IMPOSSIBLE: Record<string, string>` keyed `"<way> · <said> · <ending>"`, each with its reason:
    - 8 cells «bị từ chối vì bản mới» × {gõ số ra người đã gỡ, hộp kế của cùng yêu cầu} × 4 endings — reason kept from 18b;
    - 8 cells «xoá xong hết người» × 4 ways × {Thôi, Esc} — «no box opens after the last one, so there is nothing to stop»;
    - total **16 impossible, 96 running, 112 cells**. «xoá xong hết người · tải lại trang» runs (the reload must show no dim row and no line).
  - `it("the table is whole: 112 cells, 16 of them cannot happen", …)` asserts `cells.length === 112`, `running.length === 96`, and every key of `IMPOSSIBLE` is a real cell with a non-empty reason, else `impossible cell without a reason`.

- [ ] **Step 2: Run** `npx vitest run src/modules/contacts/ui/erase-paths.test.tsx` → the new cells fail until the stand-in and `tải lại trang` are in; then PASS for all 96 + the existing side cases (rewritten where they asserted «chưa tra»; the «số của người khác gõ chen giữa» case keeps its promise: no done while N3's holder is due).

- [ ] **Step 3: Break on a copy** — a door whose `refresh` returns nothing while the stand-in still holds due people, run on «gõ số ra người đang dùng · câu trả lời bị mất · tải lại trang» → red with `someone is left, not drawn, and no line says what to do`; an `IMPOSSIBLE` entry with `""` → `impossible cell without a reason`. Both as `it(…)` cases expecting the failure message (`await expect(runCell(…)).rejects.toThrow(…)`).

- [ ] **Step 4: Run** `bash _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh E3` → exit 0. `make test`, commit:

```bash
git add src/modules/contacts/ui/erase-paths.test.tsx
git commit -m "test(contacts): every way through one erase request includes a lost answer and a reload"
```

---

### Task 6: Browser tests on the lane — lost answer, reload, last one, roles, two sizes

**phục vụ E1, E2, E6, E8, E9, E10, E11** · `independent: false` (needs Task 4)

**Files:**

- Create: `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`
- Modify (append only, if the screen ledger lists states): `design/screens/contacts.yaml` — the state «dòng đến hạn» (dim rows + one line, team lead)

**Interfaces:**

- Consumes: the seeding helpers of `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts` (copy the scene builder, do not import across spec files), the Task 1 scene with four real sessions (T, P, K, S).

- [ ] **Step 1: Write the spec** with these test titles (the `--grep` strings of `chay.sh`):
  - `câu trả lời bị mất · Thôi` — `page.route("**/api/v1/contacts/*/erase", r => r.fetch().then(() => r.abort()))`; press, «Thôi»; expect R1–R4 dim at the top and one line with «4» and the day as dd/MM; no `Đã xoá … theo yêu cầu.`; at 1440. Failure message `R1 not drawn after Thôi`.
  - `tải lại trang` — same cut, `page.reload()`; due rows and line still there; `localStorage`/`sessionStorage` hold no key of the Contacts screen. Message `due rows gone after reload`.
  - `xoá hết người được nhắc` — erase each dim row from «…»; line count −1 each time; done exactly once after the last; reload shows none.
  - `ai thấy dòng đến hạn` — four sessions; only T sees dim rows and the line; P, K see neither; S sees «Không đủ quyền». Message `ListAgent sees due rows`.
  - `hai khổ · axe` — state «dòng đến hạn sau tải lại» at 360 and 1440, light and dark: axe has no `critical`/`serious`; no element of the line wider than the scroll frame.
  - `ảnh cổng` — saves `E9U-dong-den-han-{360,1440}.png`, `E9U-dong-den-han-toi-{360,1440}.png`, `E9U-khong-dong-den-han-1440.png` into `$SHOTS_DIR`, and writes `$SHOTS_DIR/buoc.log` with one line per step: the cut of the erase answer (URL, time) and the `page.reload()` before each frame (gap-probe P2-5).

- [ ] **Step 2: Run** — `DB_LANE=i DB_PORT=5591 npx playwright test -c playwright.db.config.ts tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts` → PASS. Then `bash _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh E1`, `E2`, `E6`, `E8`, `E10` → each exit 0; E11's khuôn step prints no `lệch:` line for `contacts-grid.tsx`.

- [ ] **Step 3: Break on a copy** — in the spec, `test.fail` twin of `tải lại trang` where the route also blocks the `GET` refresh and the page is served the pre-erase list (simulating a grid that reads `left` from memory only) → must fail with `due rows gone after reload`; E10's break (fixed text colour) is checked by running axe on a locally injected style `color: #888` on the line → `color-contrast`.

- [ ] **Step 4: `make test`, commit**

```bash
git add tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts design/screens/contacts.yaml
git commit -m "test(contacts): browser cases for due rows after a lost answer and a reload"
```

---

### Task 7: Wiki, log, final check

**phục vụ E7 (make ontology), all (make check)** · `independent: false` (last)

**Files:**

- Modify: `wiki/entities/contact.md`
- Create (by `make log`): one file in `wiki/log/`

- [ ] **Step 1:** `wiki/entities/contact.md` — section hàng 18e in Vietnamese: dấu «đến hạn xoá» (`eraseDueOn`, chỉ một ngày), hai hàm của `db/migrations/049_xoa_du_lieu_khong_sot.sql`, hàm 045 đã gỡ, dòng đến hạn trên lưới chỉ Trưởng nhóm thấy, ngày của lần xoá nốt lấy từ dấu; links to code paths only, the 045 line updated to say it was replaced.
- [ ] **Step 2:** `make log m="hàng 18e xoa-du-lieu-khong-sot: dấu đến hạn trên liên hệ đã gỡ cùng số, lưới đọc lại từ máy chủ — migration 049"`.
- [ ] **Step 3:** `DB_LANE=i DB_PORT=5591 make check` → green; `for e in E1 E2 E3 E4 E5 E6 E7 E8 E10; do bash _acceptance/xoa-du-lieu-khong-sot/rang/chay.sh $e || exit 1; done` → exit 0.
- [ ] **Step 4:** `make test`, commit:

```bash
git add wiki/entities/contact.md wiki/log
git commit -m "docs(wiki): row 18e — due marks on removed contacts of the same number"
```

PR description (Vietnamese) names: đổi mô hình dữ liệu (`Contact.eraseDueOn`, cột `contacts.erase_due_on`), SP-1 (hai hàm đặc quyền mới, 045 gỡ), `DB_CELLS` 520 / 29 hàm / 28 hàm vai danh tính rechecked on the tree containing main, and every out-of-zone file the supervisor granted.

## Order

1 → 2 → 3 → 4 → (5 ∥ 6) → 7. Task 1 is the only task that can start alone; 5 and 6 both need 4 and may run side by side (different files; 6 needs the lane's database, 5 does not).

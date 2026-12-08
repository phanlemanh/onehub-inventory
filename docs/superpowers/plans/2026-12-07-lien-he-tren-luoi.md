# Liên hệ trên Lưới (row 13a) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ, Đầu khách and Trưởng nhóm open `/contacts` and see the company's contacts on the Grid; they add, edit,
remove and (Trưởng nhóm) merge contacts by the permission table, and the full number reaches only the people allowed to
see it.

**Architecture:** One new migration (028) widens `contacts` and hides `phones`/`phone_key` from the API role; full
numbers leave the data layer only through the privileged function `app.contact_phones`. A new HTTP handler file in the
contacts module serves seven commands under `/api/v1/contacts`, on the identity module's shared door and `withCompany`,
like `owners-http.ts`. The existing sample screen (`ContactsGrid`, `sampleContactsDoor`) gets an HTTP door and a real
route `src/app/(app)/contacts/page.tsx` that picks the database or the sample `MAU` like the listings board.

**Tech Stack:** PostgreSQL 16 (RLS, forced), Next.js 16 route handlers, zod, React 19, Vitest (unit + `vitest.db.config.ts`),
Playwright (`playwright.config.ts`, `playwright.db.config.ts`).

**Spec:** `_acceptance/lien-he-tren-luoi/design.md` (approved 2026-12-07 with `contract.md`, `evals.yaml`; decisions in
`decisions.jsonl` d-25, d-31, d-32). Grading commands: `_acceptance/lien-he-tren-luoi/rang/chay.sh E<n>`.

## Global Constraints

- Migration number `028`, file `db/migrations/028_lien_he_tren_luoi.sql`, made with `/new-migration`; `022` is never edited.
- Permission cells (Hỏi-6 of 9e): viewContacts/createContact = ListAgent, BuyerAgent, TeamLead `company`;
  updateContact/removeContact = ListAgent `own`, BuyerAgent `own`, TeamLead `company`; mergeContacts = TeamLead `company`;
  CompanyAdmin none. `eraseContactPersonalData` stays `planned`.
- «Của mình» = `owner_member` equals the session user; `owner_member` defaults to `created_by`; only `updateContact`
  `company` may change it; `created_by` never changes.
- Numbers: rule of `src/modules/contacts/phone.ts` (`readPhone`), stored `0` + 9 digits joined by `", "`, 1–5 numbers;
  `phone_tail` = last three digits of `phone_key`. Name 1–100 chars; email ≤ 254; notes ≤ 1000; lead source one of the six
  codes of `LEAD_SOURCES` in `src/modules/contacts/contacts.ts`, or empty.
- Full number never in a URL, `localStorage`, `sessionStorage` or a server log; logs carry action, user, contact id,
  outcome only (`[lien-he] <action> user=<id> contact=<id> result=<outcome>`).
- Hỏi-2 guard: a contact that is the owner of a listing whose viewer may not see owner numbers → its `owner_member`
  without `viewOwnerPhone` loses «Hiện số» and phone/name editing; only people allowed `viewOwnerPhone` on that listing
  and TeamLead keep them.
- Hỏi-4: DELETE of a contact still owner of a listing → 409 `still-owner` with the unit count.
- Lookup: 30 calls per user per minute, the 31st → 429 `rate-limited`; lookup writes no reveal mark.
- All user-facing words from `ontology/labels.yaml` (add-only) via `src/generated/labels.ts`; the module gets labels from
  the page. `src/generated/` only from `make gen`.
- Zone: `src/modules/contacts/**`, `src/app/(app)/contacts/**`, `src/app/api/v1/contacts/**`, migration 028, the five
  contact lines of `ontology/actions.yaml`, `ontology/entities/Contact*`, the contacts line of `design/screens.yaml`,
  the proto files. `src/app/(app)/nav.ts` only through the batch request P-3. No real personal data (`[Tên]`,
  `0900 000 0xx`, `example.com`).
- Run the full `make test` before every commit that touches `src/` or `tests/`; DB tests with `DB_LANE=p DB_PORT=5573`.

## Review Focus

1. **Two numbers of one person in one edit** — a PATCH whose second number belongs to another active contact must 409
   `number-taken` even though the unique index covers only `phone_key`. Test in Task 3 («sửa: số thứ hai trùng»).
2. **Merge while one side was just edited** — merge carries `version` of the kept contact; a stale `version` → 409
   `conflict`, nothing moves. Test in Task 4.
3. **Removed contact's number recorded again** — after removing L, adding a contact (or recording an owner) with L's
   number creates a new contact, and lookup does not return L. Test in Task 1 and Task 3.
4. **Lookup with formatted input** — `+84 900 000 031`, `0900.000.031`, `0900-000-031` all reach the same contact; a
   9-digit input is a tail filter, never a lookup. Test in Task 3 and Task 6.
5. **Owner member who loses the right to see a number** (Hỏi-2 guard) — after an Đầu chủ records K's buyer contact as
   an owner, K's PATCH with `phones` and K's reveal both 403, while K still sees the row with three digits. Test in
   Task 1 (db) and Task 3 (http).

---

### Task 1: Migration 028 and its isolation cases

`independent: false` (every later task reads its columns) · serves E2, E5, E6, E7, E8, E10 (db parts)

**Files:**

- Create: `db/migrations/028_lien_he_tren_luoi.sql`
- Create: `tests/db/lien-he.db.test.ts`
- Modify: `tests/db/cach-ly.db.test.ts` (cases for `contact_phone_reveals`, new `contacts` columns and policies)
- Modify: `db/scripts/cach-ly.sh` (break-test: drop the company condition of `contact_phone_reveals_read`, expect a red
  case naming the table)

**Interfaces:**

- Produces (SQL): columns `contacts.version int not null default 1`, `updated_at`, `updated_by`, `removed_at`,
  `removed_by` (pair check), `merged_into uuid` (FK `(merged_into, company_id)`; non-null ⇒ `removed_at` non-null),
  `phone_tail text generated always as (right(phone_key, 3)) stored`, `owner_member uuid not null` (backfill
  `created_by`; FK to a member of the same company as the members table allows), `email text` (≤ 254),
  `lead_source text` (in the six codes), `notes text` (≤ 1000).
- Unique index `contacts_one_number_one_contact` on `(company_id, phone_key) where removed_at is null` (drop the old
  constraint of the same name first).
- `app.contact_phones(contact uuid) returns text[]` — security definer owned by `quy_hang_identity` (same ritual as
  `app.contact_for_phone` in 022 §8); returns the numbers when the caller has `updateContact` on it (own via
  `owner_member`, or company) and the Hỏi-2 guard does not hold, or the caller may read the owner number of an active
  listing linked to it (`app.allowed('viewOwnerPhone')` company, or own via `app.listing_kept_by_me`); otherwise empty
  array. Same company only.
- `app.contact_editable_phone(contact uuid) returns boolean` — the same rule without the listing branch, used by the
  update policy and the GET flags.
- Table `contact_phone_reveals (id, company_id, contact_id, user_id, revealed_at)`; API role insert only; insert policy
  requires `user_id` = session user and `array_length(app.contact_phones(contact_id),1) > 0`.
- `app.contact_for_phone(phone text)` replaced (`create or replace`, same owner): searches every number of active
  contacts (`phones` split by `', '`), follows `merged_into`; allowed when `viewContacts` or `addListingOwner`.
- Policies on `contacts`: read when `viewContacts` is not null OR the row-13 read rule; insert when `createContact` or
  `addListingOwner`, `created_by` = `owner_member` = session user; update when `removed_at is null` and `updateContact`
  (own: `owner_member` = session user); with check: `owner_member` unchanged unless `updateContact` = company, phones or
  name changed only when `app.contact_editable_phone(id)`, removal sets `removed_by` = session user and needs
  `removeContact`; merge (setting `merged_into`) needs `mergeContacts`.
- Trigger `contacts_guard` (before update): `id`, `company_id`, `created_by`, `created_at` never change; a removed row
  never changes; `version` must equal `old.version + 1`; sets `updated_at = now()`, `updated_by` = session user.
- Grants: API role `select` on every `contacts` column except `phones`, `phone_key`; `insert`, `update` on contacts;
  `insert` on `contact_phone_reveals`; `execute` on the two new functions. Revoke all from `anon`, `authenticated`,
  `service_role`. Permission rows for the five actions (cells above).

- [ ] **Step 1: Write the failing db tests** in `tests/db/lien-he.db.test.ts`, describe blocks named by the grep keys of
      `chay.sh`: «danh sách» (12 contacts, one removed, one merged → API role reads 10; `phones`/`phone_key` select → 42501),
      «hiện số» (P and TeamLead get numbers from `app.contact_phones`, Q and K get `{}`; R keeping listing X gets numbers;
      Hỏi-2 guard contact M → K gets `{}`; reveal insert by Q → 42501), «thêm» (insert with `created_by` ≠ session → 42501;
      removed contact's number inserts again), «sửa» (stale `version` rejected; ListAgent changing `owner_member` → 42501;
      `created_by` change → 42501), «xoá» (own removal sets pair; other's → 0 rows), «gộp» (merge by ListAgent → 42501;
      `contact_for_phone` of B's number returns A), «ai làm được gì» (CompanyAdmin reads 0 rows), «tra số» (lookup by second
      number and `+84` form normalised by caller finds the contact, removed contact not found), «sàn khác» / «vai công khai»
      (company B reads 0 rows, `app.contact_phones(A's id)` empty; `anon` has no privilege).
- [ ] **Step 2: Run, expect FAIL** — `DB_LANE=p DB_PORT=5573 npx vitest run -c vitest.db.config.ts tests/db/lien-he.db.test.ts`
      → fails on missing columns.
- [ ] **Step 3: Write `028_lien_he_tren_luoi.sql`** with `/new-migration`, Vietnamese header comment in the style of 022
      naming row 13a, G-0712-5, Hỏi-1 D, Hỏi-2 R1 with guard, Hỏi-4 C.
- [ ] **Step 4: Add isolation cases** to `tests/db/cach-ly.db.test.ts` and the break-test to `db/scripts/cach-ly.sh`.
- [ ] **Step 5: Run, expect PASS** — `make db-up DB_LANE=p` then `bash _acceptance/lien-he-tren-luoi/rang/chay.sh E8`
      (cach-ly script + cases) and the db file above.
- [ ] **Step 6: Commit** `feat(contacts): migration 028 — contact lifecycle columns, hidden numbers, reveal marks`.

### Task 2: Row 13 owners read numbers through `app.contact_phones`

`independent: false` (needs Task 1) · serves E10 (`so-chu-nha.db.test.ts` stays green), E2

**Files:**

- Modify: `src/modules/contacts/owners-http.ts` (list and add read `phone_tail` instead of `phone_key`; reveal reads
  `app.contact_phones($1)`; add path: one number → `app.contact_for_phone` then insert sets `owner_member`)
- Modify: `src/modules/contacts/owners-http.test.ts` (SQL expectations)

**Interfaces:**

- Consumes: Task 1 columns and functions. Produces: nothing new; `OwnersHandlers` unchanged.

- [ ] **Step 1:** Change the fake-client expectations in `owners-http.test.ts` to the new SQL; run `npx vitest run
src/modules/contacts/owners-http.test.ts` → FAIL.
- [ ] **Step 2:** Edit `owners-http.ts`; the reveal keeps its 403 when `app.contact_phones` returns an empty array.
- [ ] **Step 3:** Run the unit file → PASS; `DB_LANE=p DB_PORT=5573 npx vitest run -c vitest.db.config.ts
tests/db/so-chu-nha.db.test.ts` → PASS (same results as before 028).
- [ ] **Step 4: Commit** `refactor(contacts): owner numbers through app.contact_phones`.

### Task 3: Contacts HTTP handlers — list, lookup, create, update, reveal, remove

`independent: false` (needs Task 1 SQL names) · serves E1, E2, E3, E4, E5, E12 (unit parts), E7

**Files:**

- Create: `src/modules/contacts/contacts-http.ts`, `src/modules/contacts/contacts-http.test.ts`
- Create: `src/modules/contacts/lookup-limit.ts` (+ test inside `contacts-http.test.ts`)
- Modify: `src/modules/contacts/server.ts` (export `contactsHandlers()`), `src/modules/contacts/contacts.ts` (wire types
  `ContactListItem`, `ContactsErrorCode`)
- Create: `src/app/api/v1/contacts/route.ts` (GET, POST), `src/app/api/v1/contacts/lookup/route.ts` (POST),
  `src/app/api/v1/contacts/[id]/route.ts` (PATCH, DELETE), `src/app/api/v1/contacts/[id]/reveal/route.ts` (POST),
  `src/app/api/v1/contacts/[id]/merge/route.ts` (POST) — one line each, like `listings/[id]/owners/route.ts`.

**Interfaces:**

- Consumes: `OwnersDeps`-shaped deps `{ door, withCompany }` from identity; `contactInputProblems`, `readPhone`,
  `phoneDigits`, `LEAD_SOURCES` from the module.
- Produces:
  - `createContactsHandlers(deps: ContactsDeps & { now?: () => number }): ContactsHandlers`
  - `interface ContactsHandlers { list(req): Promise<Response>; lookup(req); create(req); update(req, id); reveal(req, id);
remove(req, id); merge(req, id) }`
  - `ContactsErrorCode = DoorError | "not-found" | "bad-request" | "invalid" | "number-taken" | "conflict" |
"still-owner" | "rate-limited"` → 404/400/400/409/409/409/429.
  - `ContactListItem = { id, fullName, contactTypes, phoneTail, createdBy, ownerMember, email, leadSource, notes,
createdAt, mine, canReveal, canEdit, version, ownerOf: number }`.
  - `createLookupLimit(perMinute = 30, now = Date.now): (userId: string) => boolean` — sliding one-minute window per
    user, in memory.

- [ ] **Step 1: Write failing tests** in `contacts-http.test.ts` with a fake `withCompany` client, names carrying the grep
      keys: «danh sách: one GET returns active contacts with three digits only», «hiện số: reveal returns numbers and inserts
      one mark in the same transaction», «hiện số: empty contact_phones → 403», «thêm: 201 with normalised numbers»,
      «thêm: invalid email → 400 invalid with field», «thêm: number of an active contact → 409 number-taken with id and
      name», «sửa: no phones in body leaves numbers», «sửa: stale version → 409 conflict with current row and editor name»,
      «sửa: số thứ hai trùng → 409 number-taken», «sửa: ownerMember from own-scope → 403», «xoá: 204», «xoá: owner of 2
      listings → 409 still-owner {units: 2}», «tra số: returns id only, never a number», «tra số: 31st call in a minute →
      429», «tra số: 9 digits → 400 bad-request», «ai làm được gì: door refuses → 403 and no query runs», and a log check
      that no line contains a 10-digit run.
- [ ] **Step 2: Run** `npx vitest run src/modules/contacts/contacts-http.test.ts` → FAIL (module missing).
- [ ] **Step 3: Implement** the handlers (merge returns 501 until Task 4); `unique_violation` on
      `contacts_one_number_one_contact` and the explicit every-number check both map to `number-taken`; `updated_by` name
      read through the identity members door (`sessionMemberName`).
- [ ] **Step 4: Run** the unit file → PASS; `bash _acceptance/lien-he-tren-luoi/rang/chay.sh` cases are not yet runnable
      (e2e missing) — run only the vitest parts.
- [ ] **Step 5: Commit** `feat(contacts): /api/v1/contacts — list, lookup, add, edit, reveal, remove`.

### Task 4: Merge two contacts

`independent: false` (extends Task 3's file) · serves E6

**Files:**

- Modify: `src/modules/contacts/contacts-http.ts` (`merge`), `src/modules/contacts/contacts-http.test.ts`
- Modify: `tests/db/lien-he.db.test.ts` («gộp» through the handler against the db)

**Interfaces:**

- Consumes: Task 3 `ContactsHandlers.merge(req, id)`; body `{ from: uuid, version: int }` (strict zod).
- Produces: 200 with the kept `ContactListItem`.

- [ ] **Step 1: Failing tests** «gộp: B into A keeps A's name and owner member, A's email/source unless empty, notes A
      then B, numbers A then B's new ones, union of types», «gộp: B's owner links removed (merger, now) and re-linked to A
      except listings A already owns», «gộp: B gets merged_into=A and removed pair», «gộp: self, removed or other-company →
      404/400 and no row changes», «gộp: stale version → 409 conflict».
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** in one `withCompany` transaction, rows locked `for update` in id
      order. **Step 4: Run** unit + `npx vitest run -c vitest.db.config.ts tests/db/lien-he.db.test.ts -t "gộp"` → PASS.
- [ ] **Step 5: Commit** `feat(contacts): merge two records of one person`.

### Task 5: Model, permission table and screen registry

`independent: true` (only files outside code paths of Tasks 1–4; runs alongside them) · serves E10, E7 (generated
role × screen × button table)

**Files:**

- Modify: `ontology/actions.yaml` (five contact actions `planned` → `live`, `doors.api` the seven routes,
  `doors.db` the tables and functions of 028; cells unchanged)
- Modify: `ontology/entities/Contact.yaml` (properties `phoneTail`, `version`, `removedAt`, `removedBy`, `mergedInto`,
  `email` reso Email, `leadSource` reso LeadSource with the six values, `notes` reso Notes; `ownerMemberKey` described
  as the member in charge; rules «gỡ giữ dòng», «gộp trỏ liên hệ giữ lại», `one-number-one-contact` → «among active
  contacts», `implemented_in` the migration and `contacts-http.ts`)
- Create: `ontology/entities/ContactPhoneReveal.yaml` (via `/ontology-add`), `wiki/entities/contact-phone-reveal.md`
- Modify: `design/screens.yaml` (contacts `built`), `design/structure.yaml` (five Liên hệ × việc lines per Hỏi-3)
- Create: `tests/lien-he-mo-hinh.test.ts`
- Generated: `make gen` output only.

- [ ] **Step 1:** Write `tests/lien-he-mo-hinh.test.ts`: five actions live with api and db doors; erase still planned;
      Contact has the eight properties and six lead sources; `ContactPhoneReveal` exists; contacts screen `built`.
      Run `npx vitest run tests/lien-he-mo-hinh.test.ts` → FAIL.
- [ ] **Step 2:** Edit the YAML, run `make gen` and `make ontology`.
- [ ] **Step 3:** `bash _acceptance/lien-he-tren-luoi/rang/chay.sh E10` → PASS (needs Task 1 for the db halves).
- [ ] **Step 4: Commit** `feat(ontology): contacts go live — actions, Contact properties, ContactPhoneReveal`.

### Task 6: HTTP door for the browser and the whole-number filter

`independent: false` (needs Task 3's wire types) · serves E2, E3, E4, E5, E6, E12 (ui unit parts)

**Files:**

- Modify: `src/modules/contacts/ui/contacts-door.ts` (add `httpContactsDoor(fetcher = fetch): ContactsDoor` beside
  `sampleContactsDoor`; add `lookup(phone): Promise<{ id: string | null } | ContactWriteError>` to `ContactsDoor` and to
  the sample door)
- Modify: `src/modules/contacts/ui/contacts-grid.tsx` (Số filter: a value `readPhone` accepts → one `lookup`, keep that
  row, show the typed text in its cell; shorter → tail filter as now; empty result → «Không có liên hệ nào khớp lọc.»)
- Modify: `tests/contacts-screen-ui.test.tsx` («whole number» cases), `src/modules/contacts/ui/index.ts`

**Interfaces:**

- Consumes: `/api/v1/contacts*` from Task 3/4, `ContactListItem`.
- Produces: `httpContactsDoor` for Task 7.

- [ ] **Step 1:** Failing tests in `tests/contacts-screen-ui.test.tsx`: «whole number: typing 0900 000 031 calls lookup
      once and keeps one row showing the typed text», «whole number: +84 form calls lookup», «whole number: 031 filters by
      tail with no lookup», «whole number: unknown number shows the no-match line»; and a door test that the typed number is
      never written to `location`, `localStorage`, `sessionStorage`.
- [ ] **Step 2:** Run `npx vitest run tests/contacts-screen-ui.test.tsx -t "whole number"` → FAIL; implement; → PASS.
- [ ] **Step 3: Commit** `feat(contacts): browser door over /api/v1/contacts and whole-number lookup in the filter`.

### Task 7: The real `/contacts` route and the App Shell second column

`independent: false` (needs Task 6) · serves E1, E7, E9

**Files:**

- Create: `src/app/(app)/contacts/page.tsx` (server component: `databaseConfigured()` → `httpContactsDoor`, else the
  sample `MAU` with `?role=` on the sample company only; reads `?loai=` and `?them=1`; forbidden state for roles without
  `viewContacts`; labels from `src/generated/labels.ts` passed into `ContactsGrid`)
- Create: `src/app/(app)/contacts/contacts-client.tsx` if the page needs a client boundary
- Modify: `src/app/(app)/nav.ts` — **only** with the reply to batch request P-3 (`tra-loi/P-3.json`); without it the
  task ships the second column and leaves the sidebar line to lane I, said in the PR.
- Modify: `tests/contacts-screen.test.ts` (route reads `loai`, breadcrumb «Liên hệ › Người mua»)

- [ ] **Step 1:** Failing tests in `tests/contacts-screen.test.ts`: `?loai=Buyer` filters the Loại column and yields the
      breadcrumb; CompanyAdmin gets the forbidden state with no rows and no count. Run → FAIL.
- [ ] **Step 2:** Implement the page; check P-3 reply first.
- [ ] **Step 3:** Run the unit tests → PASS; start the `web-p` preview (port 3495, temporary `.claude/launch.json`
      entry, restored with `git checkout -- .claude/launch.json`) and look at 360 and 1440 light/dark.
- [ ] **Step 4: Commit** `feat(contacts): /contacts on the Grid with the contact-type column`.

### Task 8: Browser tests — sample and database

`independent: false` (needs Task 7) · serves E1–E7, E9, E12 (browser parts)

**Files:**

- Create: `tests/e2e/lien-he.spec.ts` (sample company): titles carry the grep keys «danh sách», «hiện số», «thêm»,
  «sửa», «xoá», «gộp», «bốn khổ» (360, 414, 1024, 1440 light/dark, the state table), «axe»
- Create: `tests/e2e-db/lien-he.spec.ts` (real database): «danh sách» (exactly one GET), «hiện số» (one POST reveal, mark
  row, `tel:` link, re-open masks), «sửa» (conflict message with «Giữ bản của tôi», «Dùng bản mới»), «gộp», «ai làm
  được gì», «tra số» (one POST lookup, no reveal mark)

- [ ] **Step 1:** Write the specs; run single files only, `--workers=2` (lane B holds the s4 lock):
      `npx playwright test tests/e2e/lien-he.spec.ts --workers=2` and
      `npx playwright test -c playwright.db.config.ts tests/e2e-db/lien-he.spec.ts --workers=2` → PASS.
- [ ] **Step 2:** `python3 tools/proof_gate/check.py --root .` → no line for `src/app/(app)/contacts/**`.
- [ ] **Step 3: Commit** `test(contacts): browser cases for the contacts screen, sample and database`.

### Task 9: Close the row — docs, main, full check

`independent: false` (last) · serves E10, E11

**Files:**

- Modify: `_acceptance/lien-he-tren-luoi/design.md` behaviour line «Số cần 10 chữ số, bắt đầu bằng 0 hoặc +84.»
- Modify: `wiki/entities/contact.md`; `make log m="row 13a contacts on the Grid — PR #221"`; decision page only if the
  in-memory lookup limit needs one (see ledger line of S2).
- Merge `origin/main` (17 commits ahead) into the branch; resolve; re-run `make gen`.

- [ ] **Step 1:** Edits above; `make check` → green (e2e red that predates the row, if still there, is named in the PR,
      not fixed here).
- [ ] **Step 2:** Run each `chay.sh` case E1–E12 once (`E9` after the s4 lock frees, single files only).
- [ ] **Step 3:** Contract `status: implemented`; push; commit `docs(contacts): row 13a wiki and log`.

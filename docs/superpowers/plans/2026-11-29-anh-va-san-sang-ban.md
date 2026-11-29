# Ảnh và Sẵn sàng bán (hàng 15) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A company's unit carries its own photos in two drawers (Gửi được, Nội bộ) with one cover, and a listing goes to
Đang bán only when `readyToList` says the four conditions are there — the same rule at every write door.

**Architecture:** Two stages. **Stage A (no screen)** — concept, migration 024 (`unit_photos`, `unit_photo_files`, one DB
function for who sees Nội bộ), a byte store with two adapters (bytes in Postgres for dev, CI and grading; Supabase Storage
for the real environments), photo routes under `/api/v1`, the pure rules (`readyToList`, cover, file sniffing), the
readiness check at every write door, the customer-page door `publicPhotosOf`, isolation and SP-4 tests. **Stage B
(screen)** — fill the slots of the approved unit record template (VP10 slice 2): `record-photos` (cover and strip),
`record-photo-manager` (the «Hình ảnh» section), the `record-ready` button description and the «Còn thiếu» list inside
the completeness part, the phone card cover, the grid's `not-ready` message.

**Tech Stack:** TypeScript, Next.js 16 route handlers, Postgres (RLS, `withCompany`), Supabase Storage (S3 API),
Vitest (+ `vitest.db.config.ts`), Playwright, ReUI (`c-file-upload-3` look A, Frame, Dialog, DropdownMenu).

**Spec:** `docs/superpowers/specs/2026-11-29-anh-va-san-sang-ban-design.md` · contract
`_acceptance/anh-va-san-sang-ban/contract.md` (approved by Manh Phan 2026-11-29, all nine recommendations) · evals
`_acceptance/anh-va-san-sang-ban/evals.yaml` · decision page `wiki/decisions/0059-anh-va-san-sang-ban.md` (number from G).

## Global Constraints

- **Stage A starts only after PR #137 (row 3h) is on `main`** and `main` is merged into this branch; then re-read
  `save-door.ts`, `listings-http.ts`, `create.ts`, `edit-rules.ts`, `record.ts`, `imports/mark.ts` — 3h changed them.
  Never stack on an unmerged branch.
- **Stage B starts only after G reports VP10 slice 2 (`khung-luoi-va-ngan-chi-tiet-2`, lane K) is on `main`** and `main`
  is merged here. Stage B writes only the slot files that name row 15 under `src/modules/listings/ui/record-parts/`
  (`photos.tsx`, `photo-manager.tsx`, the `record-ready` description) and never the frame files
  (`listing-record-full.tsx`, `listing-record.tsx`, `order.ts`) — the template check (its AC-11) goes red otherwise.
- Migration number **024**, file `db/migrations/024_anh_cua_can.sql` (3h holds 020–021, 3c 022, 19b 023). A committed
  migration is never edited.
- Every query through `withCompany`; role `quy_hang_app` owns neither new table; RLS enabled and forced on both.
- One rule, one place: `readyToList` lives only in `src/modules/listings/index.ts`; the Nội bộ rule lives only in the DB
  function `app.can_see_unit_internal`, and its TypeScript twin exists only to hide buttons — both are tested against the
  same case table `src/modules/listings/photos/bang-quyen-anh.json` (the table holds expected answers; neither side reads
  it at run time).
- The storage key: only `src/modules/listings/photos/storage-supabase.ts` reads it. The machine never creates, holds,
  types or prints a key; the owner runs `make dat-khoa` (Hỏi-1). Without the key the real environment answers
  «Kho ảnh chưa sẵn sàng» for photos and everything else runs.
- Labels from `ontology/labels.yaml` through `label()`; no hard-coded words in `src/`.
- Heavy commands `nice -n 19`, one at a time; DB tests `DB_LANE=n DB_PORT=5563`; dev server `PORT=3485`; grading slot
  through `xin s4`, released right after.
- No real personal data: `[Tên]`, `0900 000 0xx`.

## Stage A — no screen

### Task 0: Screen proof file (done before Gate 1.5, G-2911-90)

`_acceptance/anh-va-san-sang-ban/chung-minh-man.md` with the sections the proof gate requires from `approved`, copied
from the Scope Gate card; `python3 tools/proof_gate/check.py --root .` green. Sections due at `implemented` are B4.

### Task A0: Start line

**Files:** none (merge only).

- [ ] Step 1: G has reported #137 merged. `git fetch origin main && git merge origin/main`; resolve only in row-15 files.
- [ ] Step 2: re-read the six files listed under Global Constraints; note in the progress note any signature that moved.
- [ ] Step 3: the shared run of lane K is already cited in `duong-nen-dan.md` (G-2911-74). The branch's own baseline:
      run the kit's command once — `node <feature-loop>/scripts/duong-nen.mjs --root . --slug anh-va-san-sang-ban` (about
      15 minutes on an idle machine) — after the owner approves this plan and G says the machine is free; it writes
      `duong-nen.md`, which the Gate 2 card reads. Never write `duong-nen.md` by hand (G-2911-76).

`independent: false`.

### Task A1: Concept, migration 024 and isolation

**Files:**

- Create: `ontology/entities/UnitPhoto.yaml`, `db/migrations/024_anh_cua_can.sql`, `wiki/entities/unit-photo.md`,
  `src/modules/listings/photos/bang-quyen-anh.json`, `tests/db/anh-can-quyen.db.test.ts`,
  `db/tests/pha-thu/anh-khong-ep-rls.sql`, `_acceptance/anh-va-san-sang-ban/rang/chay.sh`
- Modify: `ontology/actions.yaml` (`viewUnitPhotos` scope company for the four roles; `viewInternalPhotos`,
  `manageUnitPhotos` scope `{ ListAgent: own, TeamLead: company }`), `ontology/labels.yaml` (UnitPhoto, PhotoDrawer
  Sendable «Gửi được» / Internal «Nội bộ», «Ảnh bìa», error words for `not-ready` and the file refusals),
  `ontology/glossary/UnitPhoto.md` (via `python3 tools/ledgers.py add-term`, noting the deliberate gap from RESO
  `Media`→`Property`, as Quỹ hàng ADR-0014), `architecture/modules.yaml` (listings owns `UnitPhoto`; a database-level dependency line: listings puts a trigger on
  company-config's `company_pending_units`, so the boundary check and readers see it — G-2911-61 (1a)), `db/tests/cach-ly.sql`
  (expected policies for both tables); then `make gen`.

**Interfaces:** `unit_photos(id uuid, company_id uuid, upi text → catalog_units(upi) null, pending_unit_id uuid →
company_pending_units(id) null, check exactly one of the two, drawer text check in ('Sendable','Internal'), seq bigint,
is_cover boolean, mime text, width int, height int, bytes int, uploaded_by uuid, uploaded_at timestamptz, removed_by uuid
null, removed_at timestamptz null)`; unique partial index «one cover per unit» where `is_cover and removed_at is null`;
`unit_photo_files(photo_id, company_id, size text check in ('original','thumb'), data bytea)` (dev/CI store);
`app.can_see_unit_internal(company_id, upi, pending_unit_id) returns boolean` — true for TeamLead of the company, or for
the person who is ListAgent of the latest open listing on that unit and still holds the ListAgent role; read policy on
both tables = same company and (`drawer = 'Sendable'` and `app.allowed('viewUnitPhotos')` or
`app.can_see_unit_internal(...)`); write grants only through `manageUnitPhotos`. Trigger «photos follow the match»: when
`company_pending_units.matched_at` turns not null, the unit's photos move to `upi` in the same transaction, appended after
the target's photos, the target keeps its cover (spec §1) — defined in 024 on the listings side so no company-config code
changes (a call from company-config into listings would close a dependency loop). The trigger function runs with the
caller's rights — never `SECURITY DEFINER` — so row level security still decides which photos it can move. Undoing an
import after a match does not move photos back: once matched they are the catalog unit's photos.

Serves: E6 (AC-5 case table, DB side), E7 (AC-6 isolation). `independent: false`.

- [ ] Step 1: write the case table `bang-quyen-anh.json` first: five roles × six actions × four holding states (held,
      not held, latest listing closed, holder just changed) with the expected answer per cell; `tests/db/anh-can-quyen.db.test.ts`
      reads it, builds the world from `tests/db/bang-quyen-world.ts`, and for each cell calls the API door and reads the
      table directly as the app role; `expect(cells).toHaveLength(<rows in json>)`; message `anh-can-quyen: <cell>`.
- [ ] Step 2: isolation cases in the same file: company Y reads, inserts, removes, sets cover on X's photos and bytes →
      0 rows or refusal, for both tables; company Y matching its own pending unit moves none of company X's photos, with
      the break pair «trigger as `SECURITY DEFINER`» → «anh-can-quyen: khớp của sàn Y dời ảnh sàn X»; match cases in the
      case table: target unit already has a cover (keeps it), target over 30 (all kept), match then import undo (photos
      stay on the catalog unit).
- [ ] Step 3: `rang/chay.sh` with groups `nen`, `db`, `cach-ly`, `unit`, `e2e`, `axe`, all with `DB_LANE=n DB_PORT=5563`;
      run `db` → FAIL (no table).
- [ ] Step 4: `/ontology-add` for `UnitPhoto` and the three actions, then `/new-migration` writes 024; `make gen`.
- [ ] Step 5: run `db` and `cach-ly` → PASS; break pairs: drop `force row level security` → «anh-can-quyen: sàn Y đọc
      được»; make the function return true → «anh-can-quyen: Đầu khách thấy Nội bộ».
- [ ] Step 6: commit `feat(anh-va-san-sang-ban): unit photos tables, internal-drawer rule and isolation cases`.

### Task A2: Pure rules

**Files:**

- Create: `src/modules/listings/photos/rules.ts` (`sniffImage(bytes) → 'jpeg'|'png'|'webp'|null`, `nextCover(photos,
removedId)`, `drawerFull(photos, drawer)` at 30), `src/modules/listings/photos/can-see-internal.ts` (TS twin),
  `tests/san-sang-ban.test.ts`, `tests/anh-can-tep.test.ts`, `tests/anh-can-quyen.test.ts`
- Modify: `src/modules/listings/index.ts` (export `readyToList(listing) → { ready, missing: ReadyPart[] }` with the four
  parts `ListPrice`, `FeeInclusion`, `LegalStatus` (non-empty text), `OccupantType`; export the photo rules and types)

Serves: E9 (AC-8, 16 combinations), E3 (AC-2 file matrix), E6 (AC-5, TS twin on the same case table).
`independent: true` (after A1's generated types).

- [ ] Step 1: `tests/san-sang-ban.test.ts` — all 16 present/absent combinations written out, `toHaveLength(16)`; a
      blank-string legal status counts as missing.
- [ ] Step 2: `tests/anh-can-tep.test.ts` — PDF renamed `.jpg`, HEIC, 0 bytes, oversize after shrink, the 31st photo of a
      drawer, and good JPEG/PNG/WebP; each refusal names the file and the reason word from the module copy.
- [ ] Step 3: `tests/anh-can-quyen.test.ts` reads `bang-quyen-anh.json` and checks the TS twin on every cell.
- [ ] Step 4: implement; all three PASS; break pair: drop `OccupantType` from `readyToList` → «san-sang-ban: thiếu Tình
      trạng sử dụng mà vẫn đủ».
- [ ] Step 5: commit `feat(anh-va-san-sang-ban): readiness rule and photo rules`.

### Task A3: Readiness at every write door

**Files** (re-read on `main` f74843ab after #137):

- Modify: `src/modules/listings/save-door.ts` — `applyChange` is the pure function the PATCH handler, the sample door and
  the grid editors already share; it gains one check: when the result is Active (a move into Active, or any edit of an
  Active listing), `readyToList(result)` must be ready, else `{ ok: false, why: { rule: "not-ready", missing } }` — a new
  member of `Invalid`. The PATCH handler (`listings-http.ts`) already answers `invalid` with `why`, so the API says
  `not-ready` with the list and writes nothing; no second check in the handler. `statusNeeds` (close price, close date,
  withdrawn reason carried in the change) stays as it is: it asks for values sent with a closing move, not for the
  listing's own values.
- Modify: `src/modules/listings/paste-rules.ts` — a pasted Đang bán cell runs the same `applyChange` path or, where it
  only checks `canMove` and `statusNeeds`, adds `readyToList` on the row's listing.
- Modify: `src/modules/imports/mark.ts` — a file row asking for Đang bán that is not ready stays Chưa đủ để rao with the
  needs-person mark (the path row 11 has for a step that may not go, next to `canMove` at the status cell).
- Modify: `src/modules/listings/messages.ts` and `ontology/labels.yaml` — the `not-ready` words.
- Create: `tests/db/san-sang-ban-cua.db.test.ts`

Serves: E11 (AC-9). `independent: false` (needs A2).

- [ ] Step 1: write the test first — for every source status the status table lets into Active (Chưa đủ để rao, Tạm
      giữ, …), × four doors (PATCH, grid status editor through the same PATCH, paste into the status column, file import) × ready / each one condition
      missing; plus Active listing with one condition cleared → `not-ready`, listing unchanged; ready listings go in exactly
      as before this row.
- [ ] Step 2: implement; PASS; break pair: bypass the check in the import path → «san-sang-ban-cua: nhập tệp cho vào
      Đang bán khi thiếu».
- [ ] Step 3: read-only count on staging for the Gate 2 card: listings already Active that would fail `readyToList` (not
      moved back — spec §7).
- [ ] Step 4: commit `feat(anh-va-san-sang-ban): one readiness rule at every door into Đang bán`.

### Task A4: Byte store and photo routes

**Files:**

- Create: `src/modules/listings/photos/store.ts` (interface `PhotoStore { put, remove, signedUrl }`),
  `src/modules/listings/photos/storage-db.ts` (bytes in `unit_photo_files`), `src/modules/listings/photos/storage-supabase.ts`
  (bucket `unit-photos`, path `<company_id>/<photo_id>/<original|thumb>`, signed GET 60 s; the only file that reads the
  key), `src/modules/listings/photos/photos-http.ts`, routes `src/app/api/v1/listings/[id]/photos/route.ts` (GET list,
  POST one photo) and `src/app/api/v1/listings/[id]/photos/[photoId]/route.ts` (PATCH cover or drawer, DELETE),
  `src/app/api/v1/listings/[id]/photos/[photoId]/file/route.ts` (GET `?size=thumb|original`: bytes from the DB store, or a
  302 to a signed URL; Nội bộ answers `Cache-Control: private, no-store`), `tests/db/anh-can.db.test.ts`,
  `tests/anh-can-kho.test.ts`
- Modify: `src/modules/listings/server.ts` (export the photo doors), `.env.example` (the store variables, names only),
  `tools/` key scan if it needs the new file name

The route takes the listing id because that is what the record holds; the server resolves the listing's unit (`upi` or
pending unit) and acts on the unit's photos. A listing id of another company answers 404 with the same body as an id that
does not exist.

Isolation of the bytes (G-2911-61 (4)): the file path is never taken from the request — it is built from the photo row
read through `withCompany`, so row level security has already decided the row is visible; the browser gets either the
bytes from our own route or a signed link the server issued for 60 seconds; the store key never leaves the server and
never reaches the browser. A person of company Y asking for a photo id of company X gets 404; a Nội bộ answer carries
`Cache-Control: private, no-store` and its signed link is not cached. Upload, cover choice and order run in one transaction holding a lock on the
unit, so three photos at once into an empty unit give exactly one cover and no repeated order. Removing deletes both
byte copies and keeps the row with `removed_by`, `removed_at`; every later read, including an old signed link through
the file route, gives 404.

Serves: E1 (AC-1), E4 (AC-3), E5 (AC-4), E6 (AC-5 API side), E7 (AC-6: 60 s link, no-store), E14 (AC-4: fake store
records the calls — remove deletes both copies, expired link, missing key → «Kho ảnh chưa sẵn sàng»). `independent: false` (needs A1, A2).

- [ ] Step 1: tests first — `anh-can.db.test.ts`: three uploads (JPEG, PNG, WebP) land in the right drawer and unit in
      order with original and thumb; cover rules (first Sendable is cover, set cover, remove cover → next Sendable, empty →
      no cover, Internal never cover); drawer move with and without the confirm flag (moving to Sendable requires
      `confirmPublish: true`, else 400 and nothing changes); remove → bytes gone, row marked, 404 everywhere; parallel three
      uploads → one cover; pending unit matched → photos follow (the [CE chưa kiểm chứng] case of the contract); a listing
      id of company Y → 404 with the same body as a missing id; a photo id of company X asked by company Y (list, file,
      PATCH, DELETE) → 404; Nội bộ file answer has `private, no-store`.
- [ ] Step 2: `anh-can-kho.test.ts` with the recording fake for the Supabase adapter.
- [ ] Step 3: implement; PASS; break pairs: skip the lock → «anh-can: hai ảnh bìa»; remove without deleting thumb →
      «anh-can-kho: còn bản nhẹ».
- [ ] Step 4: history hook — see «Photo events and row 3c» below.
- [ ] Step 5: commit `feat(anh-va-san-sang-ban): photo store, upload, cover, move and remove doors`.

### Task A5: Customer-page door (SP-4)

**Files:**

- Create: `tests/db/anh-can-cua-ra.db.test.ts`
- Modify: `src/modules/listings/server.ts` (`publicPhotosOf(companyId, unit) → { url, width, height }[]`, Sendable only,
  cover first, built from the redaction rule: the query selects only the Sendable drawer and returns no uploader, drawer
  or note field)

Serves: E8 (AC-7). `independent: true` (after A4).

- [ ] Step 1: test — unit with photos in both drawers; the function returns only Sendable, cover first, and the result
      has exactly the keys `url`, `width`, `height`; break pair: let the query read both drawers → «anh-can-cua-ra: ảnh Nội bộ
      ra trang khách (SP-4)».
- [ ] Step 2: implement; PASS; commit `feat(anh-va-san-sang-ban): customer-page photo door with the SP-4 test`.

### Task A6: Trial of the real store on staging (operations)

**Files:** `docs/van-hanh/anh-can.md` (new step in the runbook), `_acceptance/anh-va-san-sang-ban/contract.md` Notes
(the result line).

The real store is measured by no CI job: CI only has the recording fake. So, after the owner has created the private
bucket `unit-photos` and the storage key on the **staging** Supabase project and set it with `make dat-khoa` (the machine
never creates, holds, types or prints the key):

- [ ] Step 1: write the runbook step: what the owner does (bucket, key, `make dat-khoa`, on staging then production) and
      what the machine then runs.
- [ ] Step 2: on staging, through the app: upload one placeholder photo → read it (thumb and original, signed link answers
      within 60 s and fails after) → remove it (both files gone, link 404). Record the result line in the contract Notes
      and on the Gate 2 card.

The row can merge before the bucket exists: then the photo section on the real environments says «Kho ảnh chưa sẵn
sàng» and everything else runs. This trial is not a precondition of the merge; it is run when the owner has set the key.

### Task A7: Wiki and stage-A check

**Files:** `wiki/decisions/0059-anh-va-san-sang-ban.md` (byte store choice, unit-owned photos, readiness rule at every
door, photo events, the database-level dependency of the match trigger), `wiki/entities/unit-photo.md`,
`wiki/entities/listing.md` (readiness), one `make log` entry.

- [ ] Step 1: write the pages in the formats of `ontology/page-types.yaml`; `make check` green (`nice -n 19`).
- [ ] Step 2: commit `docs(anh-va-san-sang-ban): decision 0059 and entity notes`. Stage A stops here until G reports VP10
      slice 2 on `main`.

## Photo events and row 3c

Row 3c (`lich-su-cua-can`, migration 022) keeps the listing history: `eventsOf` (pure, `index.ts`) and
`recordListingEvents` (server, `record-events.ts`) are the only place events are built and written; its plan reserves a
sixth kind `PhotosChanged` for this row. Row 15 never inserts into `listing_events` itself.

- **3c on `main` when Task A4 runs:** add `PhotosChanged` to `ListingEvent.kind` in `ontology/` (`make gen`), widen the
  `kind` check in migration 024 (no edit to 022), add one label, build the draft in the photo write path, and call
  `recordListingEvents` inside the same `withCompany` callback as the photo change. The event goes on the open listing of
  the unit (the latest listing if none is open). It records only what anyone who can see the listing may see: photos
  added to or removed from Gửi được, cover changed, a photo moved into or out of Gửi được — with counts, never file names.
  Changes that stay inside Nội bộ are not recorded, so the history never tells a Đầu khách that internal papers exist.
- **3c not yet on `main` when Task A4 runs:** the photo write path builds its drafts with one pure function
  `photoEventDrafts(change)` (tested now) and passes them to one call site `afterPhotoChange(tx, drafts)` that does nothing
  yet. Whichever of the two rows lands second does the join in one small commit: the `PhotosChanged` kind, a migration that
  widens the check (number from G at that moment), the label, and the call site body replaced by `recordListingEvents`.
  G orders it; no second insert path is ever written.

## Stage B — screen (after VP10 slice 2 is on `main`)

### Task B0: Start line

- [ ] Step 1: G has reported VP10 slice 2 merged; merge `origin/main`; read `design/patterns/ho-so-can.md`,
      `record-parts/order.ts`, `RecordPartProps`, `RECORD_SECTION_HEADER`; check that the slot names are still
      `record-photos`, `record-photo-manager`, `record-ready`, `listing-completeness`.
- [ ] Step 2: blocks — reuse in this order: the template's parts, `candidate`, ReUI. Phone card and lightbox use store
      blocks; a new block is asked of G first (G-2911-39). The upload bar (look A, `c-file-upload-3`) and the photo strip are
      this row's blocks: add their `design/intake.yaml` lines (`ho_so: anh-va-san-sang-ban`). The prototype's hand-drawn
      frames (dashed drop zone, warning border, `bg-muted` tile) do not go into real code.

### Task B1: Cover and strip at the head of the record

**Files:** `src/modules/listings/ui/record-parts/photos.tsx` (slot `record-photos`), a client shrink helper
`src/modules/listings/ui/photo-shrink.ts` (long edge ≤ 2048 px, one request ≤ 4 MB, thumb 480 px), the phone card cover
in the record's phone card part if the template exposes it as a slot (else ask G).

The 0-photo state is a low «Chưa có ảnh» row (with «Tải ảnh» only for people who may upload) that does not push the
summary down; with photos: cover plus a strip that scrolls inside the record (the 360 px fix of the prototype); «Xem ảnh
lớn» opens the viewer with ← → Esc and swipe, focus returns to the photo opened.

Serves: E2 (AC-1 browser), E12 and E13 (AC-10). `independent: true` (with B2, B3).

### Task B2: «Hình ảnh» section

**Files:** `src/modules/listings/ui/record-parts/photo-manager.tsx` (slot `record-photo-manager`, after «Lần chào đang
mở», before «Các lần chào của căn»), `src/modules/listings/ui/photos-copy.ts` (the words now in the prototype's
`photos-copy.ts`, as labels where they name a concept).

Two drawers for those who may see Nội bộ, one for the others; the one-line upload bar (look A) with an outline «Tải ảnh»
— the only «Tải ảnh» in the section once photos exist (the doubled button of the prototype is gone); drag, drop, paste,
pick, camera; per-file «đang tải» then «đã lưu» or «không lưu — lý do»; tile menu: set cover, move drawer (to Gửi được
asks «Ảnh này sẽ gửi được cho khách»), remove (asks, says the photo is deleted for good); 30-per-drawer message.
The two confirms go through `useChange` (remove: `reversible: false`; into Gửi được: `leavesCompany: true`), never a
`Dialog` in a screen file (tests/behavior-guard.test.ts; the prototype broke this and was taken out after the baseline of
29/11). The full-screen viewer of B1 likewise needs a shared piece outside the screen files, found or added through the
reuse order, before B1. When `storeReady` is false the section says «Kho ảnh chưa sẵn sàng» and shows no upload
control (G-2911-128 (3)), with a browser case for it.

Serves: E2 (AC-1), E12 and E13 (AC-10). `independent: true`.

### Task B3: «Sẵn sàng bán» and «Còn thiếu»

**Files:** the `record-ready` slot file (returns a description — words, icon, `activateListing`, handler, busy — never a
button; the shared header draws it as an outline button), the `listing-completeness` part (the «Còn thiếu» list comes from
`readyToList(...).missing`, each item jumps to its field; leaving for another unit clears it),
`src/modules/listings/ui/listing-cell-edit.tsx` or its hook (the grid status cell shows the `not-ready` list it receives).

Serves: E10 (AC-8 browser), E11 (AC-9 grid side). `independent: true`.

### Task B4: Browser tests, proof and states

**Files:** `tests/e2e-db/anh-can.spec.ts`, `tests/e2e-db/san-sang-ban.spec.ts`, `tests/e2e/anh-can-axe.spec.ts`,
`design/screens/inventory.yaml` (states `ST-inventory-photos-*`, `ST-inventory-ready-*`),
`_acceptance/anh-va-san-sang-ban/chung-minh-man.md` (from Quỹ hàng, lineage, ReUI candidates).

- [ ] Step 1: specs at 360, 768, 1280, 1440, light and dark; units with 0, 1 and 6 photos; no horizontal page scroll at 360.
- [ ] Step 2: `make e2e` once (`nice -n 19`); `make check` green; commit.

Then S4 through `xin s4`, Gate 2 (Cổng Bằng chứng), PR into `main`.

## Review Focus

1. **Photos follow the match by trigger.** The trigger lives in 024 (listings side) and fires on
   `company_pending_units.matched_at`; the alternative is a listings server call from the company-config match path, which
   would close a module dependency loop. Accepted by G (G-2911-61) with three conditions now in Task A1.
2. **What the history records about photos.** Only Gửi được changes, never Nội bộ-only changes — or the history would leak
   that internal papers exist to people who may not see them. Accepted by G (G-2911-61).
3. **Route shape.** Photos belong to the unit but the routes hang under `/api/v1/listings/[id]/photos`, because the record
   and the grid only know the listing id. A unit-level route would need a unit id the client does not have today. Accepted by G (G-2911-61), with the
   «another company's listing id → 404, same body» case.
4. **Remove is final.** Removing a photo deletes both files and cannot be undone; only who removed it and when is kept.
   The owner approved this at the Scope Gate as Hỏi-7 («Gỡ ảnh là xoá hẳn ảnh; chỉ giữ dấu vết ai gỡ, lúc nào»).
5. **Already-Active listings that fail the rule** are counted, not moved back (spec §7) — the count goes on the Gate 2 card.

## Later

- Row 18b (personal-data deletion requests): the Nội bộ drawer may hold papers with personal data (red books, contracts,
  owner papers), so a deletion request must also cover Nội bộ photos of the units concerned. This row keeps the SP-4 case:
  no Nội bộ photo ever leaves through the customer-page door.

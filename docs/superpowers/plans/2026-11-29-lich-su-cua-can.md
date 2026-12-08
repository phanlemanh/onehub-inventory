# Lịch sử của căn (3c) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An append-only, company-isolated log of listing events (created, price, status, details, owner confirmed), written
in the same transaction as each change and shown as the «Lịch sử» section of the unit record.

**Architecture:** New table `listing_events` (migration 022) beside `listings`; one pure function `eventsOf` decides which
events a change makes, one server function `recordListingEvents` writes them; the two existing write paths
(`createListings`, the PATCH handler) call it. A GET route reads the unit's events; a client section renders them with the
ReUI Timeline (look A, `c-timeline-4`).

**Tech Stack:** TypeScript, Next.js 16 route handlers, Postgres (RLS, `withCompany`), Vitest (+ `vitest.db.config.ts`),
Playwright, ReUI `@reui/timeline`.

**Spec:** `docs/superpowers/specs/2026-11-29-lich-su-cua-can-design.md` · contract `_acceptance/lich-su-cua-can/contract.md`
(approved 2026-11-29) · evals `_acceptance/lich-su-cua-can/evals.yaml`.

## Global Constraints

- Start only after PR #137 (row 3h) is on `main` and `main` is merged into this branch; then re-read `save-door.ts`,
  `listings-http.ts`, `create.ts`, `unit-attributes.ts` — 3h changed them.
- Migration number **022**, file `db/migrations/022_lich_su_tin_rao.sql`. Touch nothing on `listings` (no column, trigger
  or policy) — row 19b owns `listings.price_set_at` (G-2911-18).
- Every query through `withCompany`; role `quy_hang_app` must not own `listing_events`; RLS enabled and forced.
- Event `kind` values exactly: `Created`, `PriceChanged`, `StatusChanged`, `DetailsChanged`, `OwnerConfirmed`.
- Allow-list, not deny-list: `eventsOf` stores old → new only for fields named in `VALUE_FIELDS` (listPrice,
  feeInclusion, standardStatus, closePrice, closeDate, withdrawnReason, furnished, occupantType, custom fields of kind
  number/date/choice/yes-no, the five 3h attributes and their sources, the unit code `unit` — Gate 1.5 point d). Every other field — free text (legalStatus,
  financing, custom text), and any field a later row adds (owner book, contacts, photos) — is stored as
  `{ changed: true }` by default. A case fails when the generated `Listing` type has a property not classified in
  `FIELD_CLASS` (value · name-only · not-an-event).
- No person name or phone in an event or in the GET body. GET body `{ events, startedOn, truncated }`; each event's keys
  exactly `{kind, change, actorRoles, isMe, occurredAt, listingNumber}`; never cut silently (`truncated`).
- Labels from `ontology/labels.yaml` only (`make check` fails on a hard-coded label).
- DB tests: `DB_LANE=c DB_PORT=5572`. Heavy commands under `nice -n 19`, one at a time; take `s4` through the batch CLI.
- Fixtures: `[Tên]`, `0900 000 0xx`.

## Where each event is written (one rule, one place)

| Event                                             | Decided by                                         | Written by                                  | Called from                                                                                                 |
| ------------------------------------------------- | -------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `Created`                                         | `createdEvent(l, source)` in `events.ts`           | `recordListingEvents` in `record-events.ts` | `createListings` (`create.ts`) — the only place a listing is inserted                                       |
| `PriceChanged`, `StatusChanged`, `DetailsChanged` | `eventsOf(before, after, change)` in `events.ts`   | `recordListingEvents`                       | PATCH handler `change` in `listings-http.ts`, after `update listings` succeeds, same `withCompany` callback |
| `OwnerConfirmed`                                  | `eventsOf` for `change.field === "ownerConfirmed"` | `recordListingEvents`                       | same PATCH handler                                                                                          |

Nothing else inserts into `listing_events`: Task 2's `xep-loai-du-truong` counts the properties of the generated `Listing` type against `FIELD_CLASS` and fails
«xep-loai-du-truong: chưa xếp <field>» for any unclassified one; `mot-cho-ten-viec` scans `src/` for the kind strings and for
`insert into listing_events` outside `record-events.ts`.

**Not recorded** (contract «Out of scope»): opening or viewing the record, copy link, «Hỏi đầu chủ», «Báo sai thông tin»,
saved views, refused or no-op writes, photos (until row 15 adds them), owner contacts (rows 18/18b), list agent; free text
values (field name only); the one-time re-read of older imports (`setFileValues` in `create.ts`, called by
`rereadImportValues` in `imports/reread.ts`, row 3h) — it fills values the file already carried when the listing was made,
runs as the importer with no person acting, keeps `version`, and reads only imports made before row 3h, all older than
the log (their history starts with «Việc trước ngày … chưa được ghi»). Task 2 pins it: case `doc-lai-khong-ghi` runs
`setFileValues` to `"set"` and asserts zero new events.

**Found when #137 merged (main f74843ab, 29/11), approved at Gate 1.5 point (d) «nhận ở hàng này»:** «Gắn sang căn
khác» shipped in row 3h, not row 12 — `PATCH` with `change.field "unit"` (`UnitMoveChange` in `save-door.ts`, `moveUnit`
in `listings-http.ts`). It is recorded here as `DetailsChanged` with key `unit` (`{from, to}` of the catalog unit code
`upi`, not personal data, so `unit` is in `VALUE_FIELDS`) in the same PATCH callback, after `moveUnit` and the
`update listings` succeed — the 17th write path: `eventsOf-ma-tran` is 34 rows, `duong-ghi-102-o` is 102 cells. Row 12
adds only the button.

**Extension points for later rows** (3c is planned to merge before rows 12 and 15, G-2911-35):

- Row 12 «Thêm căn»: creating a listing by hand goes through `createListings` and gets `Created` with
  `change.source = "Typed"` (import passes `"File"` and the import run id) — `createdEvent(l, source)` takes the source
  now so row 12 adds no rule.
- Row 15 «Ảnh»: photo events need a sixth kind (`PhotosChanged`): row 15 adds the value to `ListingEvent.kind` in
  `ontology/`, a migration that widens the `kind` check, a branch in `eventsOf` or a draft built by its own write path, and
  one label — and calls `recordListingEvents`, never a second insert.

## Review Focus

1. A paste of 40 cells then «Hoàn tác» — 80 events; the section must stay readable (newest first, phone shows 3). Test
   `paste-undo-80` in Task 3 (GET returns 80, order newest first).
2. Two people saving the same listing at once — the 409 loser must write no event. Covered by `duong-ghi-102-o` (409 row).
3. Import undo of a listing that has only its `Created` event — the cascade must not be blocked by the append-only
   trigger. Test `hoan-tac-nhap-xoa-day-chuyen` in Task 1.
4. A unit with a pending unit code (no catalog unit) — history is that listing's events only. Test `chua-gan-can` in Task 3.
5. A role change after the event — the line keeps the role at the time. Test `vai-luc-lam` in Task 2.

---

### Task 0: Timeline block (G-2911-39, G-2911-42)

The shared unit record layout moved to row VP10 slice 2 `khung-luoi-va-ngan-chi-tiet-2` (owner: «Chuẩn hoá đi trước»);
this row's draft (`design/patterns/ho-so-can.md` and `proto/ho-so-bon-hang.html` at commit 4c6653a7) is its input, and
the pattern file is not part of this PR. 3c still owns the ReUI timeline: at Task 4 run `npx shadcn@latest add
@reui/timeline` once and add `design/intake/dong-thoi-gian.yaml` (`ten: Timeline`, `nguon: c-timeline-4`, `ho_so:
lich-su-cua-can`, `duyet: 2026-11-29`); row 19b reuses it.

**Order (G-2911-42):** Tasks 1–3 (no screen) start when #137 is on `main`; Task 4 waits for VP10 slice 2 on `main` and
plugs into its `listing-history` slot and its section-header button slot.

### Task 1: Concept, migration and isolation

**Files:**

- Create: `ontology/entities/ListingEvent.yaml`, `db/migrations/022_lich_su_tin_rao.sql`, `wiki/entities/listing-event.md`,
  `db/tests/pha-thu/lich-su-cap-update.sql`, `db/tests/pha-thu/lich-su-khong-ep-rls.sql`, `tests/db/lich-su-cua-can.db.test.ts`,
  `_acceptance/lich-su-cua-can/rang/chay.sh`
- Modify: `ontology/labels.yaml` (ListingEvent + five kinds + «Xem cả {n} việc», «Thu gọn», three state lines, «Việc trước
  ngày {d} chưa được ghi», «Đã xác nhận với chủ nhà», «Lần chào {n}»), `ontology/glossary/ListingEvent.md` (via
  `python3 tools/ledgers.py add-term`), `db/tests/cach-ly.sql` (expected policies for `listing_events`), `db/scripts/cach-ly.sh`
  if it lists tables; then `make gen`.

**Interfaces:** Produces table `listing_events(company_id uuid, id uuid, listing_id uuid → listings(id) on delete cascade,
seq bigint identity, kind text check in five values, change jsonb not null default '{}', actor_user_id uuid not null,
actor_roles text[] not null, occurred_at timestamptz not null default now())`; policies `listing_events_read`
(`company_id = app.company_id() and app.allowed('viewListings')`) and `listing_events_insert` (`with check` same company,
`actor_user_id = app.user_id()`, listing of the same company); grants `select, insert` only; trigger
`listing_events_append_only` refuses update always and delete unless `pg_trigger_depth() > 1` (cascade). Generated type
`ListingEvent` in `src/generated/ontology`.

Serves: E1, E1b, E11. `independent: false` (everything builds on it).

- [ ] Step 1: write `tests/db/lich-su-cua-can.db.test.ts` case `cach-ly-12-o` — table of 12 cells (2 companies × read,
      insert, update, delete; insert as another user; owner update; owner delete; cascade) with `expect(cells).toHaveLength(12)`;
      each cell asserts rows/refusal with message `cach-ly-12-o: <cell>`; case `hoan-tac-nhap-xoa-day-chuyen` (undo removes the
      listing and its event; a changed listing stays with its events).
- [ ] Step 2: `rang/chay.sh` with groups `db` (`DB_LANE=c DB_PORT=5572 npx vitest run -c vitest.db.config.ts
tests/db/lich-su-cua-can.db.test.ts`), `cach-ly` (`DB_LANE=c DB_PORT=5572 bash db/scripts/cach-ly.sh`), `unit`, `e2e-db`;
      run `db` → FAIL (no table).
- [ ] Step 3: `/ontology-add` for `ListingEvent`, then `/new-migration` writes 022; `make gen`.
- [ ] Step 4: run `db` and `cach-ly` → PASS; break pairs: grant update → «cach-ly-12-o: sửa được»; drop `force row level
security` → «cach-ly-12-o: sàn B đọc được».
- [ ] Step 5: commit `feat(lich-su-cua-can): listing events table, concept and isolation cases`.

### Task 2: One rule for events, written in the same transaction

**Files:**

- Create: `src/modules/listings/events.ts` (pure), `src/modules/listings/events.test.ts`,
  `src/modules/listings/record-events.ts` (server)
- Modify: `src/modules/listings/index.ts` (exports `eventsOf`, `createdEvent`, `FIELD_CLASS`, types), `server.ts` (exports
  `recordListingEvents`) — rows 12 and 15 call these doors, never copy the rule, `save-door.ts` (`ListingChange` gains
  `{ field: "ownerConfirmed" }`; `applyChange` stamps `lastConfirmedAt` and version only), `listings-http.ts` (after the
  `update listings` succeeds, inside the same `withCompany` callback: `recordListingEvents`), `create.ts` (one `Created`
  per inserted listing), imports' `writeBatch` call site passes the actor.

**Interfaces:**

- `eventsOf(before: Listing, after: Listing, change: ListingChange, ctx?: EventsContext): ListingEventDraft[]` — `ctx` carries the kinds of the company's fields (`customKinds`, from the route) and the unit codes of a move (`unit`);
  `ListingEventDraft = { kind: ListingEventKind; change: Record<string, { from: unknown; to: unknown } | { changed: true }> }`.
  PriceChanged keys `listPrice`, `feeInclusion`; StatusChanged keys `standardStatus` (+ `closePrice`, `closeDate`,
  `withdrawnReason` when entering); DetailsChanged one key per changed field (3h attributes carry `{from, to, sourceFrom,
sourceTo}`; free-text fields `{ changed: true }`); no-op → `[]`.
- `recordListingEvents(c: Queryable, listingId: string, drafts: ListingEventDraft[]): Promise<void>` — reads roles with
  `select app.member_roles()` once, inserts with `actor_user_id = app.user_id()`.
- `createdEvent(source: { kind: "File"; importRunId: string } | { kind: "Typed" }): ListingEventDraft` (the listing adds nothing to the event).

Serves: E2, E3, E3u, E4, E5, E6. `independent: false`.

- [ ] Step 1: `events.test.ts` case `eventsOf-ma-tran` — the 17 write paths named in `evals.yaml` × changed/unchanged =
      34 rows, `expect(rows).toHaveLength(34)`, each with message `eventsOf-ma-tran: thiếu <path>`; `mot-cho-ten-viec` scans
      `src/` for the five kind strings outside `events.ts`/generated code.
- [ ] Step 2: DB cases `duong-ghi-102-o` (17 paths × saved/403/409/400/rolled back/no-op = 102, constant pinned; saved row
      asserts kind and from→to; others assert zero new events), `nhap-tao-n-viec`, `xac-nhan-4-vai`, `vai-luc-lam` (role
      changed after the event, the event keeps the old role) → FAIL.
- [ ] Step 3: implement; run `unit` and `db` → PASS. Break pairs: write the event after commit → «duong-ghi-102-o: 409 ghi 1
      việc»; drop `from` → «duong-ghi-102-o: giá thiếu cũ»; drop one field from the comparison → «eventsOf-ma-tran: thiếu <path>».
- [ ] Step 4: commit `feat(lich-su-cua-can): record listing events with every change`.

### Task 3: Read route

**Files:** Create `src/app/api/v1/listings/[id]/events/route.ts`, `src/modules/listings/events-http.ts` (+ test cases in the
DB test file). Modify `server.ts` exports; `ontology/actions.yaml` `viewListings.doors.api` gains the GET.

**Interfaces:** `GET /api/v1/listings/{id}/events` → `200 { events: EventView[]; startedOn: string | null; truncated: boolean }`,
`EventView = { kind; change; actorRoles: string[]; isMe: boolean; occurredAt: string; listingNumber: number }` — events of
every listing of the unit holding `{id}` (pending unit: that listing only), newest first, max 500 — when more exist, `truncated: true` (never cut silently); `startedOn` = day the
log began when the oldest listing predates it, else null. Other company or unknown id → 404 with the same body.

Serves: E10, E7 (data). `independent: false`.

- [ ] Step 1: cases `cua-doc-3-ca`, `khoa-tra-ve` (key set exact), `phap-ly-co-ten-khong-ra` (legal status typed with
      «[Tên]» and «0900 000 0xx»: neither string in body nor in `listing_events`), `trang-khach-khong-viec` (share payload of
      `src/modules/sharing` has no event), `paste-undo-80`, `chua-gan-can`, `cat-501` (501 events → 500 returned, `truncated: true`) → FAIL.
- [ ] Step 2: implement; PASS; break pair: add a name to the view → «khoa-tra-ve: thừa khoá».
- [ ] Step 3: commit `feat(lich-su-cua-can): read a unit's history`.

### Task 4: «Lịch sử» section and the confirm button

**Files:** Create `src/modules/listings/ui/listing-history.tsx`, `src/modules/listings/ui/history-copy.ts`,
`tests/lich-su-cua-can.test.tsx`, `tests/e2e-db/lich-su-cua-can.spec.ts`; add `src/components/reui/timeline` with
`npx shadcn@latest add @reui/timeline` (skill `reui`, then `inventory-ui`). Modify `listing-record-full.tsx` (last section;
confirm button in the current-listing section header through `PermittedAction` with `updateListing`), `ui/index.tsx`.

**Interfaces:** `ListingHistory({ listingId: string; labels: HistoryLabels; compact: boolean })` — fetches the route after
the record shows; states `loading | offline | failed | ready`; `compact` (under 768 px) shows 3 and «Xem cả {n} việc» ⇄
«Thu gọn». Line: icon per kind (look A), title, detail «cũ → mới», «Bạn» or first role in order ListAgent, TeamLead,
BuyerAgent, CompanyAdmin, `dd/mm/yyyy hh:mm`, «Lần chào {n}» when the unit has more than one listing; when `truncated`, a last line «Chỉ hiện 500 việc gần nhất».

Serves: E6u, E7, E7e, E7-ui, E8, E9. `independent: false`.

- [ ] Step 1: component cases `dong-nam-loai`, `ban-hay-vai`, `moi-truoc`, `gop-theo-can-nhan-lan-chao`, `gon-ba-viec`
      (2, 3, 4 events, constant 3), `xem-ca-thu-gon`, `bon-trang-thai` (constant 4; «Hỏi đầu chủ» still clickable in each),
      `co-truoc-so`, `bao-da-cat`, `nut-xac-nhan-theo-vai`, `xac-nhan-bao-da-ghi` → FAIL.
- [ ] Step 2: implement; `unit` PASS; then `e2e-db` (`doi-gia-hien-lich-su`, `axe-sang-toi`) at four widths → PASS.
- [ ] Step 3: commit `feat(lich-su-cua-can): history section and owner confirmation on the unit record`.

### Task 5: Wiki and check (decision page 0057)

**Files:** `wiki/entities/listing.md` (link to the log), `wiki/decisions/0057-lich-su-tin-rao.md` (append-only log beside
state, no event sourcing; number 0057 from G), `make log m="…"`.

Serves: E11. `independent: true` (docs only).

- [ ] Step 1: `make check` under `nice -n 19` → green.
- [ ] Step 2: commit `docs(lich-su-cua-can): wiki entry and decision`.

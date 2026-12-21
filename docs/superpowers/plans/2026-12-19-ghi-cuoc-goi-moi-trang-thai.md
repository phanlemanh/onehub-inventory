# Ghi cuộc gọi ở mọi trạng thái (DT-2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A list agent who keeps a listing saves a call to the owner in any of the six statuses, and sees only the
outcomes that fit that status, including the ways back to Active.

**Architecture:** One table, `OUTCOMES_BY_STATUS` in `src/modules/listings/owner-call.ts`, read by the screen (call mode
and the record's result sheet), the server's write door and the save door. The server drops its «Active only» check and
refuses an outcome outside the table before writing anything. The database only widens the outcome list (migration 056);
role and keeper checks stay as they are.

**Tech Stack:** TypeScript, Next.js 16, React 19, Postgres (RLS), Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-18-ghi-cuoc-goi-moi-trang-thai-design.md`, contract
`_acceptance/ghi-cuoc-goi-moi-trang-thai/contract.md` (approved 19/12, Hỏi-1…Hỏi-4 as recommended), evals
`_acceptance/ghi-cuoc-goi-moi-trang-thai/evals.yaml`.

## Global Constraints

- Code starts once Gate 1.5 is approved, on `main` as it stands. Merge order is DT-7 → DT-8 → DT-2 (supervisor, 19/12):
  before merging, merge `main` in and resolve the overlaps in `save-door.ts`, `listings-http.ts` (DT-8) and
  `call-mode.tsx`, `call-mode-rules.ts` (DT-7: keep its `unit` prop and `callHead(listing, now, unit)`). Row 18d merges
  `ontology/labels.yaml` first: after merging `main`, run `make gen` again.
- Migration file: `db/migrations/056_cuoc_goi_moi_trang_thai.sql`; decision page: `wiki/decisions/0087-ket-qua-cuoc-goi-theo-trang-thai.md`.
- Outcome codes (English): `Talked`, `OwnerPaused`, `DetailsCompleted`, `DepositFell`, `OwnerResumed`, `StillPaused`,
  `OwnerChangedMind`, `WantsToRelist`.
- Labels (Hỏi-1, ≤ 17 characters, `ontology/labels.yaml`): Đã nói chuyện · Chủ tạm ngừng · Đã đủ thông tin · Cọc bể, bán
  lại (lease: Cọc bể, thuê lại) · Chủ bán lại (lease: Chủ cho thuê lại) · Vẫn ngừng · Chủ muốn bán lại (lease: Chủ muốn
  cho thuê). `OwnerChangedMind` reads the existing `WithdrawnOwnerChangedMind` («Chủ đổi ý»).
- Record-only outcomes (`Talked`, `NoAnswer`, `StillPaused`, `WantsToRelist`) carry a note only: no details, no price, no
  floor (Hỏi-4). Listing, version and confirmation stay.
- `WantsToRelist` only records (Hỏi-2). The record's result sheet at 360, 414, 1024 writes one call row per outcome,
  `NoAnswer` included; Today keeps row 14's behaviour (Hỏi-3).
- Tests copy the contract's table as literals; they never import `OUTCOMES_BY_STATUS`.
- Old tests of row 14a are rewritten, never deleted; every changed line goes in
  `_acceptance/ghi-cuoc-goi-moi-trang-thai/doi-bai-cu.tsv` (file, cell, reason); the `it()`/`test()` count per file does
  not drop.
- No real personal data in fixtures (`[Tên]`, `0900 000 0xx`). Heavy runs (DB, e2e) go to the mini.

## The table (contract, Context) — order is the order on screen: changes first, then record-only

| Status       | Outcomes                                                                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Incomplete` | DetailsCompleted→Active · OwnerPaused→Hold · OwnerChangedMind→Withdrawn · Talked · NoAnswer                                                                  |
| `Active`     | PriceLowered · PriceKept · Deposited→Pending · SoldHere→Closed · SoldElsewhere→Withdrawn · OwnerPaused→Hold · OwnerChangedMind→Withdrawn · Talked · NoAnswer |
| `Pending`    | SoldHere→Closed · DepositFell→Active · SoldElsewhere→Withdrawn · OwnerChangedMind→Withdrawn · Talked · NoAnswer                                              |
| `Hold`       | OwnerResumed→Active · OwnerChangedMind→Withdrawn · Talked · NoAnswer · StillPaused                                                                           |
| `Closed`     | Talked · NoAnswer · WantsToRelist                                                                                                                            |
| `Withdrawn`  | Talked · NoAnswer · WantsToRelist                                                                                                                            |

Keys: an Active listing keeps H·G·B·K on row 1 and 1–3 inside B; its row 2 (Chủ tạm ngừng, Chủ đổi ý, Đã nói chuyện) takes
keys 4, 5, 6 so they never clash with B's 1–3. Every other status has one row, keys 1…n in table order.

## Review Focus

1. The listing changed on another device while call mode is open (status moved) → the server refuses the outcome as not
   fitting; call mode shows the refusal, keeps the note and answers typed, and offers the new status's outcomes after a
   reload of the listing. Test in Task 6 (`call-refused-keeps-draft`).
2. A lease listing → the three lease labels read «thuê», on both call mode and result sheet. Test in Task 6
   (`lease-labels`).
3. `DetailsCompleted` on a listing with no unit number → refused `not-ready` naming `unitNumber`; the call cannot carry a
   unit number (Gate 1.5 question Hỏi-1.5). Test in Task 5 (`bo-sung` cell «thiếu số căn»).
4. A record-only outcome sent with `floorPrice` or `details` straight to `/api/v1` → refused, nothing written. Covered by
   E4 `mang-thu-3-o`; Task 5 adds `Vẫn ngừng` + details on Hold.
5. `OwnerResumed` / `DetailsCompleted` sent with a stale version → `conflict`, nothing written, like every save. Test in
   Task 5 (`conflict-no-write`).

---

### Task 1: Ontology, labels, generated types

**Files:**

- Modify: `ontology/entities/OwnerCall.yaml` (outcome values + 8; fix rule `keeper-only`; add rule `outcome-by-status`
  `implemented_in: src/modules/listings/owner-call.ts`)
- Modify: `ontology/labels.yaml` (seven `OwnerCall<Code>` labels from Global Constraints, `lease:` where given)
- Modify: `ontology/glossary.md` fragment only if `make ontology` asks; regenerate `src/generated/*` with `make gen`
- Test: `tests/language.test.ts` (existing; must stay green)

**Interfaces:**

- Produces: `OwnerCallOutcome` union with 14 members; `ConceptCode` gains `OwnerCallTalked`, `OwnerCallOwnerPaused`,
  `OwnerCallDetailsCompleted`, `OwnerCallDepositFell`, `OwnerCallOwnerResumed`, `OwnerCallStillPaused`,
  `OwnerCallWantsToRelist`.

- [ ] **Step 1:** edit the two YAML files; run `make gen`. Expected: `src/generated/ontology.ts` lists 14 outcomes.
- [ ] **Step 2:** `make ontology && npx vitest run tests/language.test.ts`. Expected: 0 errors, language test green.
- [ ] **Step 3:** commit `feat(ontology): owner call outcomes for every listing status`.

### Task 2: Migration 056 and isolation cases

**Files:**

- Create: `db/migrations/056_cuoc_goi_moi_trang_thai.sql` (Vietnamese header: what and why, cites decision 0087)
- Modify: `db/tests/cach-ly.sql` (one case per new code), `db/scripts/cach-ly.sh` (`CA_SQL` += `ghi-cuoc-goi-<code>` ×8)

**Interfaces:** Produces the widened check `owner_calls.outcome in (…14…)`; role, keeper and RLS policies unchanged.

- [ ] **Step 1: failing cases** — in `cach-ly.sql`, for each new code, A's keeper inserts a call with that outcome (ok)
      and B's member cannot read it; print `ok ghi-cuoc-goi-<code>`. Run `make db-up …` then `bash db/scripts/cach-ly.sh` on
      the mini. Expected: FAIL (check constraint rejects the code).
- [ ] **Step 2:** migration: drop and re-add the outcome check with 14 codes, safe to run twice (`if exists`).
- [ ] **Step 3:** rerun. Expected: every `CA_SQL` line prints `ok` exactly once (E10).
- [ ] **Step 4:** commit `feat(db): owner calls take the outcomes of every status`.

### Task 3: `OUTCOMES_BY_STATUS` and the rule test (E2L)

**Files:**

- Modify: `src/modules/listings/owner-call.ts`
- Create: `tests/ghi-cuoc-goi-moi-trang-thai.test.ts`

**Interfaces:**

- Produces (all in `owner-call.ts`, browser-safe):
  - `OUTCOMES_BY_STATUS: Readonly<Record<ListingStandardStatus, readonly OwnerCallOutcome[]>>` (the table, in order)
  - `RECORD_ONLY_OUTCOMES: ReadonlySet<OwnerCallOutcome>` = Talked, NoAnswer, StillPaused, WantsToRelist
  - `OUTCOME_TARGET: Readonly<Partial<Record<OwnerCallOutcome, ListingStandardStatus>>>` (Deposited→Pending, SoldHere→Closed,
    SoldElsewhere→Withdrawn, OwnerChangedMind→Withdrawn, OwnerPaused→Hold, DetailsCompleted→Active, DepositFell→Active,
    OwnerResumed→Active)
  - `NEEDS_READY: ReadonlySet<OwnerCallOutcome>` = DetailsCompleted, OwnerResumed
  - `outcomeFits(status: ListingStandardStatus, outcome: OwnerCallOutcome): boolean`
  - `outcomeLabelCode` gains `OwnerChangedMind → "WithdrawnOwnerChangedMind"`
  - `OWNER_CALL_OUTCOMES` = all 14, model order

- [ ] **Step 1: failing tests** (contract table as literals):
  - `the table of each status matches the contract, in order` — six `expect(OUTCOMES_BY_STATUS[s]).toEqual([...])`.
  - `each change outcome is one real step of STATUS_NEXT` — for every (s, o) with `OUTCOME_TARGET[o]`, `canMove(s, target)`;
    message `"<o> targets <x>, contract says <y>"`.
  - `each STATUS_NEXT step has at least one outcome`.
  - `record-only outcomes carry no details, price or floor` — `callParts` (Task 4) returns `"bad"` for each with
    `details`, `listPrice`, `floorPrice`.
- [ ] **Step 2:** `npx vitest run tests/ghi-cuoc-goi-moi-trang-thai.test.ts` → FAIL (names missing).
- [ ] **Step 3:** implement the exports above.
- [ ] **Step 4:** rerun → PASS except the `callParts` case (lands in Task 4).
- [ ] **Step 5:** commit `feat(listings): outcomes of a call by listing status`.

### Task 4: Save door — what each outcome writes

**Files:**

- Modify: `src/modules/listings/save-door.ts` (`callPart` → `callParts`, `applyCall`, `sampleSaveDoor`)
- Modify: `src/modules/listings/events.ts` (`OwnerResumed` adds `OwnerConfirmed`, as `PriceKept`)
- Test: `tests/ghi-cuoc-goi-moi-trang-thai.test.ts`

**Interfaces:**

- Consumes: Task 3 exports.
- Produces: `callParts(change: CallChange, status: ListingStandardStatus): ListingChange[] | "bad"` — `[]` for record-only;
  details first, then `listPrice` (allowed for `PriceLowered` and `DetailsCompleted`), then the status move; `"bad"` when
  the outcome does not fit `status`, or carries what it does not take. `OwnerChangedMind` →
  `{ field: "standardStatus", standardStatus: "Withdrawn", withdrawnReason: "owner_changed_mind" }`. `CallChange` keeps
  its shape. `Invalid` gains nothing: misfit and bad carry → `{ rule: "call" }`; readiness → `{ rule: "not-ready", missing }`.
- `applyCall(listing, change, at)` runs `readyToList` on the listing after details and price when `NEEDS_READY.has(outcome)`,
  before the status move.

- [ ] **Step 1: failing tests** — `callParts` per pair: each of the 16 change pairs gives the target status; each of the 15
      record-only pairs gives `[]`; `DetailsCompleted` with `listPrice` gives `[listPrice, status]`; `Hạ giá` on Closed gives
      `"bad"`. `applyCall` on an Incomplete listing missing `legalStatus` gives `not-ready ["legalStatus"]`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS; `node tools/typecheck_own.mjs` clean.
- [ ] **Step 5:** commit `feat(listings): a call changes the listing by its status`.

### Task 5: Server write door and the DB test (E3, E4, E5, E7, E8)

**Files:**

- Modify: `src/modules/listings/listings-http.ts`
- Create: `tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts`

**Interfaces:** Consumes Tasks 3–4. Server order for `change.field === "call"`: role ListAgent and keeper (else
`forbidden`, unchanged) → `outcomeFits(listing.standardStatus, outcome)` (else `invalid {rule:"call"}`, before any write)
→ `applyChange` → for `NEEDS_READY`, `readyToList({ ...next, unitNumber: await unitNumberOf(c, row) })` (else `not-ready`)
→ record-only outcomes take the call-only path that `NoAnswer` takes today (no update, no events) → else update, events,
call row. The `floor-with-no-answer` error stays for `NoAnswer`; other record-only outcomes with a floor are `invalid call`.

- [ ] **Step 1: failing tests**, cell names as in evals.yaml: `doi-can-16-o` (one per change pair: status, version + 1,
      one `StatusChanged`, `OwnerConfirmed` for PriceKept and OwnerResumed, one call row, `owner_changed_mind` reason),
      `chi-ghi-15-o` (one call row; version, status, `last_confirmed_at` unchanged), `khong-hop-6-o`, `mang-thu-3-o` (+ `Vẫn
ngừng` with details on Hold), `bo-sung-4-o` (+ «thiếu số căn» → `not-ready ["unitNumber"]`), `ai-ghi-4-o` (ListAgent
      not keeping, TeamLead, other company on Hold and Closed; direct INSERT as app role refused), `cu-6-o` (six old outcomes
      inserted before 056 read back with the same label and note rules), `conflict-no-write`.
- [ ] **Step 2:** run on the mini: `npx vitest run -c vitest.db.config.ts tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts`
      → FAIL («máy chủ từ chối cuộc gọi ở <x>»).
- [ ] **Step 3:** implement the server order above.
- [ ] **Step 4:** rerun → PASS.
- [ ] **Step 5:** commit `feat(listings): the write door takes a call in every status`.

### Task 6: Screen — footer, call mode, result sheet (E2)

**Files:**

- Modify: `record-parts/call-footer.tsx` (`callFooterShown(roles, keeper)` — status argument dropped)
- Modify: `record-parts/call-mode-rules.ts` — add `callOptions(status, transaction): CallOption[]` with
  `interface CallOption { outcome: OwnerCallOutcome; key: string; row: 1 | 2 }`; `outcomeOf` reads an outcome picked on
  row 2 as itself; `buildCall` sends `listPrice` with `DetailsCompleted` when typed; record-only outcomes send note only
- Modify: `record-parts/call-mode.tsx`, `record-parts/call-mode-copy.ts` (row 2 and one-row layout from `callOptions`;
  `not-ready` refusal names the missing parts like the move-to-Active button)
- Modify: `record-parts/call-result.tsx`, `call-copy.ts`, `call-rules.ts` — new prop `writes: "call" | "change"`; the
  record passes `"call"` (one call row per outcome via the call door, choices from `callOptions`), Today passes `"change"`
  and keeps row 14's four choices
- Modify: `src/modules/workspace/ui/call-session.ts` only to pass `writes: "change"`
- Create: `tests/ghi-cuoc-goi-moi-trang-thai.test.tsx`

- [ ] **Step 1: failing tests** — `danh-sach-6-o` (call mode and result sheet list the contract's outcomes per status, in
      order, same labels; Active keeps H, G, B, K), `nut-6-trang-thai`, `call-refused-keeps-draft`, `lease-labels`,
      `muc-thieu-hien` (not-ready names `Pháp lý`).
- [ ] **Step 2:** run → FAIL. **Step 3:** implement. **Step 4:** run → PASS; typecheck clean.
- [ ] **Step 5:** commit `feat(listings): call mode and result sheet follow the listing status`.

### Task 7: Old tests of row 14a (E11)

**Files:** `tests/ghi-cuoc-goi-mo-hinh.test.ts`, `tests/ghi-cuoc-goi-man.test.tsx`, `tests/db/ghi-cuoc-goi.db.test.ts`,
`tests/db/can-cu-tra-gia.db.test.ts`; create `_acceptance/ghi-cuoc-goi-moi-trang-thai/doi-bai-cu.tsv` and
`_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/bai-cu.mjs`.

- [ ] **Step 1:** `bai-cu.mjs`: diff the four files against `origin/main`; every `+`/`−` line must have a tsv row; `it(`
      and `test(` counts must not drop; red message `bai-cu: cell count dropped in <file>`.
- [ ] **Step 2:** rewrite the pinned cells (`nut-48-o`, `api-khong-giu-can-403`, `khai-niem-cuoc-goi`, `ghi-gia-day-18-o`,
      PART/EVENTS constants) to the new table; one tsv row each.
- [ ] **Step 3:** run the four files (DB ones on the mini) and `bai-cu.mjs` → PASS.
- [ ] **Step 4:** commit `test(listings): row 14a tests pin the table of every status`.

### Task 8: Browser test at four widths (E1, E6)

**Files:** create `tests/e2e-db/ghi-cuoc-goi-moi-trang-thai.spec.ts`.

- [ ] **Step 1:** cells `nut-24-o` (6 statuses × 360, 414, 1024, 1440), `chi-ghi-15-o` (call mode at 1440, result sheet at
      360), `ban-lai-4-o` (Hold ready → Active, `last_confirmed_at` within 5 s, one `OwnerConfirmed`, button still visible
      without `page.reload()`; Hold missing legal → not-ready), `muc-thieu-1440`.
- [ ] **Step 2:** run on the mini at the four widths → PASS. **Step 3:** commit `test(e2e): calls in every status`.

### Task 9: Measure tooling (chay.sh, two-way pairs E9)

**Files:** create `_acceptance/ghi-cuoc-goi-moi-trang-thai/rang/chay.sh` (groups `luat`, `man`, `db`, `e2e-db`, `bai-cu`,
`hai-chieu`; a group that runs no case exits 3) and `rang/hai-chieu.mjs` (temporary worktree; the nine red pairs of
evals.yaml, each turning red exactly its cells with its pinned message; green tree unchanged byte for byte).

- [ ] **Step 1:** write both; run `hai-chieu` on the mini → `held: HEAD (green)` and nine pairs red as pinned.
- [ ] **Step 2:** commit `test(acceptance): DT-2 measures and two-way pairs`.

### Task 10: Design notes and wiki (E1K)

**Files:** `design/patterns/ho-so-can.md`, `design/behaviors.md` (row 2 of call mode, keys 4–6 on Active, one row
elsewhere); `wiki/entities/owner-call.md`; `wiki/decisions/0087-ket-qua-cuoc-goi-theo-trang-thai.md`; `make log`.

- [ ] **Step 1:** write them; run the khuon check (`config:executors.design.khuon`) → no «lệch:».
- [ ] **Step 2:** `make check` on the mini → green. **Step 3:** commit `docs: calls in every status`.

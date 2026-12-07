# Plain-word filters (VP11-3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the inventory grid, the active filters read in plain words in a «Đang lọc» strip with «Xoá tất cả», filtered column headers carry a mark, every filter lives in the address, number filters read «từ … đến …» with a unit (rent in millions), every filter box has one height, and the no-match sentence names the active filters.

**Architecture:** Two new pure modules hold the rules: `filter-words.ts` (one filter → words, shared by strip, phone chips and no-match sentence) and `filter-address.ts` (filters ↔ address, the six-class reader). `DataRegion` draws the strip, header mark and no-match words from them; `InventoryGrid` reads `filter=` with its own columns and writes the address through a hook that replaces the address in place, like `use-geo-place.ts` does for `place=`. A status entry of the second column is taken in place by the existing `setPick` slot of `use-geo-place.ts`.

**Tech Stack:** TypeScript, React 19, Next.js 16, TanStack table state inside ReUI DataGrid, Vitest, Playwright (`playwright.config.ts` on the sample company, `playwright.db.config.ts` on lane Postgres `DB_LANE=u DB_PORT=5587`).

**Spec:** `_acceptance/chuan-hoa-he-design-3/contract.md` (AC-1…AC-10, OOS-1…7), `design.md` (tables «Lời của một bộ lọc», «Đường dẫn»), `evals.yaml` (E1…E13, the exact cases and red directions). Executors read all three.

## Global Constraints

- Words a user sees come from `src/components/candidate/grid-copy.ts` (`GRID_COPY`) or `ontology/labels.yaml`; never a literal in a component.
- Never edit `src/components/ui/**`, `src/components/reui/**`, `src/generated/**`, `ontology/**`, `tools/**`, `db/migrations/**`, `package-lock.json`.
- In `src/modules/listings/ui/inventory-grid.tsx` and `src/app/(app)/inventory/page.tsx` change only filter lines; keep every line PRs #187, #204, #208 added.
- `data-region.tsx`: keep lane A's export line (PR #207) if it appears after a merge of main.
- Keep `data-slot="clear-filters"` only on the no-match block's «Xoá lọc»; keep `data-slot="phone-filter-chips"` and the accessible name «Bỏ lọc <cột>».
- No person name in the address: a `person` column filter is never written (L1).
- Address writes use `window.history.replaceState` only (history length unchanged).
- A control is at least 24 px high; touch targets 44 px below 768 px.
- Every new measurement ships its red twin on the same fixture with the pinned message written in `evals.yaml` (MEASURE-BIRTH clause); e2e red twins use `suaTrang` from `tests/e2e/sua-trang.ts`.
- Signed records whose tests change get one ledger line «sửa sau ký» each (`_acceptance/<record>/decisions.jsonl`, type `fix`, stage `S3`), never a weakened or deleted case.
- No real personal data: `[Tên]`, `0900 000 0xx`.
- Commits: Conventional Commits, English, no Co-Authored-By trailer (repo rule).

## Review Focus

1. A text filter whose value contains `:` or `&` or Vietnamese marks round-trips through the address unchanged → pinned in Task 2 round-trip table.
2. The address opened from ⌘K (`unit=`) and then left untouched keeps `unit=` (no write on opening) → Task 4 unit test «no write until a filter changes».
3. «Xoá tất cả» on a grid whose only filter is the picked place leaves no strip button that does nothing → Task 3: strip shows «Xoá tất cả» only when a clearable filter exists.
4. A rent-only region with «<=30» says «đến 30 triệu», a mixed one «đến 30 tỷ (tin thuê: triệu)» → Task 1 table.
5. Typing fast in a filter box never loses focus because the address is replaced (no re-key of `DataRegion`) → Task 4 e2e types «<=5» key by key and checks focus stays in the box.

---

### Task 1: Filter words, rent units, clear-all rule (pure)

**Files:**

- Create: `src/components/candidate/filter-words.ts`
- Modify: `src/components/candidate/grid-view.ts` (`columnMatches`, new `RENT_FILTER_UNIT`, new `clearedFilters`)
- Modify: `src/components/candidate/grid-copy.ts` (words below)
- Test: `tests/loc-loi-thuong.test.ts` (describe blocks `filterWords`, `money by transaction`, `clearedFilters`)

**Interfaces:**

- Produces:
  - `export type MoneyDeals = "sale" | "lease" | "both"`
  - `export function moneyDealsOf(rows: readonly ViewRow[]): MoneyDeals` (no lease row → "sale"; only lease → "lease"; else "both")
  - `export function filterWords(column: TypedColumn, filter: ColumnFilter, context: { options?: readonly FilterOption[]; deals?: MoneyDeals }): string` — the words after «<Tên cột>: »
  - `export function chipText(column: TypedColumn, words: string): string` → `${column.header}: ${words}`
  - `export const RENT_FILTER_UNIT = 1_000_000` in grid-view.ts
  - `export function clearedFilters(filters: ColumnFilters, columns: readonly TypedColumn[]): ColumnFilters` in grid-view.ts — keeps only list filters on text columns (picked places), returns a new object.

- [ ] **Step 1: Write the failing tests** — `filterWords`: a written table (≥ 24 rows, the count asserted equal to the table length) of `(kind, filter, deals?) → words` covering every row of design.md «Lời của một bộ lọc»: text `park` → `chứa “park”`; status one value → its option label; select two values → `A hoặc B`; boolean; money `2-5`, `2..5`, `2 đến 5` → `từ 2 đến 5 tỷ`; `<=5` `đến 5 tỷ`, `<5` `dưới 5 tỷ`, `>=5` `từ 5 tỷ`, `>5` `trên 5 tỷ`, `5` and `=5` `bằng 5 tỷ`, `!=5` `khác 5 tỷ`; `2,5` → `bằng 2,5 tỷ`; `>1 và <3` → `trên 1 tỷ và dưới 3 tỷ`; `1 hoặc 3` → `bằng 1 tỷ hoặc bằng 3 tỷ`; area `>70` → `trên 70 m²`; count `3` → `bằng 3`; date `>14` → `hơn 14 ngày trước`, `<=7` → `trong 7 ngày qua`, `2-5` → `từ 2 đến 5 ngày trước`; list on a text column `["Park 1","Park 2"]` → `Park 1 hoặc Park 2`; unread `5 tỷ` → `chưa đọc được “5 tỷ”`; money with deals lease `<=30` → `đến 30 triệu`; both → `đến 30 tỷ (tin thuê: triệu)`. A second assertion walks every `DisplayKind` of `src/generated/display.ts` and fails with `no words case for kind <kind>` when the table has no row of that kind (person and phone read as text). Each number row also checks `parseNumberRule` agrees: «từ 2 đến 5» accepts 2 and 5, refuses 1.99 and 5.01. Row failure message: `<kind> «<filter>»: got «<got>», wanted «<want>»`.
      `money by transaction`: `filterRows` with `<=30` on `Listing.listPrice` keeps sale 30e9 and 25e9, drops sale 30.1e9, keeps lease 30e6 and 25e6, drops lease 31e6; `25-30` keeps both ends for both deals.
      `clearedFilters`: drops text, number, values and status filters, keeps a list on `Listing.buildingName`, does not mutate its input (`Object.freeze` input).
- [ ] **Step 2: Run** `npx vitest run tests/loc-loi-thuong.test.ts --coverage.enabled=false` — FAIL (module missing).
- [ ] **Step 3: Implement.** Words in `GRID_COPY.filterWords` (contains, or, and, from-to, upTo, under, from, over, equal, notEqual, daysOver, daysWithin, daysBetween, unread, units {billion "tỷ", million "triệu", m2 "m²"}, leaseNote "(tin thuê: triệu)"). Read rules with the same grammar as `parseNumberRule` (split «hoặc» then «và», range, compare); numbers shown with a decimal comma. Unit after each clause; the lease note once at the end when deals = both. `columnMatches`: money divides by `RENT_FILTER_UNIT` when `row.transaction === "lease"`, else `MONEY_FILTER_UNIT`.
- [ ] **Step 4: Run** the same command — PASS; then `npx vitest run tests/grid-sheet.test.tsx tests/khong-dau.test.ts --coverage.enabled=false` still PASS.
- [ ] **Step 5: Commit** `feat(grid): filter words, rent compared in millions, clear-all rule`.

### Task 2: Filter address (pure)

**Files:**

- Create: `src/modules/listings/ui/filter-address.ts`
- Modify: `src/modules/listings/ui/query-words.ts` (add `filter: "filter"` and `status: "status"` to `QUERY_WORD`)
- Test: `tests/loc-loi-thuong.test.ts` (describe `filter address`, `never in the address`)

**Interfaces:**

- Consumes: `ColumnFilters`, `filterModeFor`, `STATUS_ORDER`, `filterIsEmpty` (grid-view), `TypedColumn` (column-kind), `inventoryFiltersFrom` (inventory-rows).
- Produces:
  - `export const SEARCH_WORDS = [QUERY_WORD.unit, QUERY_WORD.building, QUERY_WORD.subdivision] as const`
  - `export function writeFilterAddress(current: URLSearchParams, filters: ColumnFilters, columns: readonly TypedColumn[]): URLSearchParams` — new params: every other word kept; `status`, `filter` and the three search words removed then written from `filters`: status column → `status=A,B` in `STATUS_ORDER`; values columns → one `filter=<field>:<value>` per value; text/number string → one `filter=<field>:<text as typed>`; list on a text column (place) → nothing; `person` kind → nothing; empty → nothing. When `current` has `view`, returns `current` unchanged.
  - `export interface AddressRead { filters: ColumnFilters; dropped: number }`
  - `export function readFilterAddress(values: readonly string[], columns: readonly TypedColumn[]): AddressRead` — classes of design.md «Đường dẫn»: unknown field → dropped+1; field not in `columns` → dropped+1; no colon → dropped+1; empty value → skipped, not counted; unread number rule → placed as typed; repeated values on a values column → array; person column → skipped. Never throws.
- [ ] **Step 1: Write the failing tests.** Round-trip table on real columns from `inventoryColumns(headers, [], fees, details)`: text with marks and `:` (`Park: Đông & Tây`), `<=5`, `2-5`, two statuses (order follows `STATUS_ORDER` whatever the input order), two select values, boolean; place list not written; empty filters write nothing. «Keep or leave» table for every key of `QUERY_WORD`, count asserted equal to `Object.keys(QUERY_WORD).length`: record, place, role, sample, columns, mark, permission, view kept; unit, building, subdivision gone; filter and status rewritten; with `view` present nothing written. Field pin table: the 8 `INVENTORY_FIELDS`, the fee field(s) and detail fields, each «ghi»/«không ghi», row count equals the columns `inventoryColumns` returns with fees and details on. `5 tỷ` round-trips as typed. Never-in-the-address: a `customColumn({code:"agent",header:"Người",kind:"person"})` filtered `[Tên]` plus a price filter → output has the price only and contains neither `[Tên]` nor `encodeURIComponent("[Tên]")`; a kind table over every `DisplayKind` where only `person` is «không ghi» (missing kind → red). Six-class matrix (exactly 6 rows, asserted): writer writes? reader applies? counted? — unknown field; column in sender's columns not in reader's (`Unit.floor` with/without `moreAttributes`); no colon; empty value; unread rule; `status=Bogus` via `inventoryFiltersFrom`. Red messages per evals.yaml E7/E8.
- [ ] **Step 2: Run** `npx vitest run tests/loc-loi-thuong.test.ts -t "address" --coverage.enabled=false` — FAIL.
- [ ] **Step 3: Implement** both functions; split a `filter=` value at its first colon.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(inventory): filters to and from the address`.

### Task 3: Strip, header mark, one height, clear all (grid)

**Files:**

- Create: `src/components/candidate/filter-strip.tsx`
- Modify: `src/components/candidate/data-region.tsx` (strip under the toolbar, header mark, toolbar «Xoá lọc» removed, `clearAll` via `clearedFilters`, new prop `unappliedFromAddress`)
- Modify: `src/components/candidate/column-filter-cell.tsx` (values cell same 28 px height: `[&_button]:h-7`)
- Modify: `src/components/candidate/grid-copy.ts` (`filtering: "Đang lọc:"`, `clearAll: "Xoá tất cả"`, `filteredMark: "đang lọc"`, `unapplied: (n) => \`${n} bộ lọc trong đường dẫn không áp được ở đây\``, `removeUnapplied`)
- Test: `tests/e2e/loc-loi-thuong.spec.ts` (AC-1, AC-4, AC-5, AC-6 blocks), signed tests that named the toolbar button

**Interfaces:**

- Consumes: Task 1 `filterWords`, `chipText`, `moneyDealsOf`, `clearedFilters`.
- Produces:
  - `export interface StripChip { field: string; text: string; removeLabel: string; onRemove: () => void }`
  - `export function FilterStrip(props: { chips: readonly StripChip[]; onClearAll?: () => void; note?: { text: string; onRemove: () => void } }): ReactNode` — `data-slot="filter-strip"`, starts «Đang lọc:», chips in column order, wraps, «Xoá tất cả» ghost button last only when `onClearAll`; nothing when no chip and no note. Removing a chip focuses the next chip's button, else calls back so the region focuses that column's filter box.
  - DataRegion prop `unappliedFromAddress?: { count: number; onRemove: () => void }`
- [ ] **Step 1: Write the failing e2e** in `tests/e2e/loc-loi-thuong.spec.ts` on the sample grid: «AC-1 · filter strip in plain words» (360, 1024, 1440 × 3 steps = 9, counted; chip text compared with `filterWords` imported from the repo; axe on the strip at 1440 light and dark), «AC-4 · clear all» (1024, 1440), «AC-5 · header mark» (2 widths × 3 ways = 6, counted; mark `data-slot="filter-mark"` ≥ 6 px box, visible, header accessible name contains «đang lọc»), «AC-6 · one height» (768, 1024, 1440, and 360 inside the «Lọc» sheet; ≤ 1 px spread; at least one text, number, values box; total equals visible columns). Each with the red twins and pinned messages of evals.yaml E1, E4, E5, E6.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/loc-loi-thuong.spec.ts -g "AC-(1|4|5|6) · " --reporter=list` — FAIL.
- [ ] **Step 3: Implement.** Strip under the toolbar inside the region (desktop) when the grid shows; the header mark is a lucide `ListFilterIcon` (Hỏi-1, ledger d-20261206T204656Z-34) `size-3 text-primary` with `<span className="sr-only">đang lọc</span>` after the title in the header cell; `clearAll = () => setColumnFilters(state of clearedFilters(filters, columns))`; with no row matching the strip shows chips only (no `onClearAll`). Keep the header renderer memo stable: read the active set through a ref or a stable context so typing does not redraw the header cells.
- [ ] **Step 4: Run** the e2e command — PASS; run `npx playwright test tests/e2e/sheet.spec.ts tests/e2e/grid.spec.ts --reporter=list` and update only cases that pressed the toolbar «Xoá lọc» (now «Xoá tất cả» of the strip); one «sửa sau ký» ledger line per signed record touched.
- [ ] **Step 5: Commit** `feat(grid): «Đang lọc» strip, header mark, one filter height, clear all keeps the place`.

### Task 4: No-match sentence and phone chips

**Files:**

- Modify: `src/components/candidate/region-state.tsx` (`RegionNoMatch({ onClear, filters }: { onClear: () => void; filters?: readonly string[] })`)
- Modify: `src/components/candidate/grid-copy.ts` (`noMatch.naming: (words: string) => \`Đang lọc: ${words}. Bạn bỏ bớt một bộ lọc hoặc bấm «Xoá lọc».\``)
- Modify: `src/components/candidate/phone-list.tsx` (chip row = `FilterStrip` with the same chips; prop `chips: readonly StripChip[]` replaces `activeFields`)
- Modify: `src/components/candidate/data-region.tsx` (pass chip texts to both no-match blocks and chips to the phone list)
- Test: `tests/e2e/loc-loi-thuong.spec.ts` («AC-9 · no match names the filters»), `tests/the-dien-thoai.test.tsx`, `tests/e2e/nut-cho-ban-do.ts`
- [ ] **Step 1: Write the failing e2e** «AC-9 · no match names the filters» at 360, 1024, 1440 with red twins of E9.
- [ ] **Step 2: Run** `npx playwright test tests/e2e/loc-loi-thuong.spec.ts -g "AC-9 · " --reporter=list` — FAIL.
- [ ] **Step 3: Implement**; the sentence joins chip texts with «; ».
- [ ] **Step 4: Run** it and `npx vitest run tests/the-dien-thoai.test.tsx --coverage.enabled=false`; update phone-chip expectations to the new words only (ledger line «sửa sau ký» for 2b).
- [ ] **Step 5: Commit** `feat(grid): the no-match sentence and phone chips read the filters in words`.

### Task 5: Filters in the address, status entry in place

**Files:**

- Create: `src/modules/listings/ui/use-filter-address.ts`
- Modify: `src/modules/listings/ui/inventory-grid.tsx` (prop `addressFilters?: readonly string[]`; read with `readFilterAddress(addressFilters, columns)` once; merge over `filters` when no saved view is open; pass `unappliedFromAddress`; call the hook)
- Modify: `src/app/(app)/inventory/page.tsx` (pass `addressFilters={openView || missing ? [] : ([] as string[]).concat(query[QUERY_WORD.filter] ?? [])}`; nothing else)
- Modify: `src/modules/listings/ui/use-geo-place.ts` (`setPick`: a same-path href whose only filter word is `status=` replaces the status filter of the current view and returns true)
- Test: `tests/loc-loi-thuong.test.ts` (hook-free rule `shouldWrite`), `tests/e2e/loc-loi-thuong.spec.ts` (AC-3, AC-7, AC-8), `tests/e2e-db/loc-loi-thuong.spec.ts` (AC-4, AC-7, AC-10)

**Interfaces:**

- Consumes: Task 2 `writeFilterAddress`, `readFilterAddress`; Task 3 `unappliedFromAddress`.
- Produces: `export function useFilterAddress({ columns, view, active }: { columns: readonly TypedColumn[]; view: GridView | null; active: boolean }): void` — remembers the filters of the first reported view; writes with `replaceState` only once the filters differ from that first view (so a ⌘K address stays until a filter changes); `active` false (saved view open) writes nothing.
- [ ] **Step 1: Write the failing tests:** e2e «AC-7 · filters live in the address», «AC-7 · the search words leave at the first write» (two cases from a real ⌘K pick), «AC-7 · a rule not read yet survives a reload», «AC-8 · a filter that cannot apply» (two cases, the second with `columns=five`), «AC-3 · rent filters in millions» (`?sample=edge`, BIEN-03); e2e-db «AC-4 · clear all keeps the place», «AC-7 · a saved view keeps its own address», «AC-10 · a status entry changes only its column». Red twins of E3, E4, E7, E8, E10.
- [ ] **Step 2: Run** `bash _acceptance/chuan-hoa-he-design-3/rang/chay.sh E7` (needs `make db-up DB_LANE=u DB_PORT=5587`) — FAIL.
- [ ] **Step 3: Implement** as the interfaces say.
- [ ] **Step 4: Run** `chay.sh` E3, E4, E7, E8, E10 — PASS; `npx playwright test tests/e2e/loi-vao-ho-so.spec.ts tests/e2e/sheet.spec.ts --reporter=list` and `DB_LANE=u DB_PORT=5587 npx playwright test -c playwright.db.config.ts tests/e2e-db/bang-hang-that.spec.ts tests/e2e-db/dia-ly.spec.ts --reporter=list` still PASS (update a case only where the address now also carries `filter=`; «sửa sau ký» line).
- [ ] **Step 5: Commit** `feat(inventory): every filter in the address; a status entry changes only its column`.

### Task 6: Ledgers, docs and the round's close

**Files:**

- Modify: `design/screens/inventory.yaml` (add `- dang-loc`, `- loc-khong-ap-duoc` under `states:` after `ho-so-bo-thay-doi` — ledger d-…-33)
- Modify: `design/states.md` (no-match row names the filters; filtering strip), `design/behaviors.md` (filter lines only), `design/intake.yaml` (one line `FilterStrip`, composed from Badge and Button, `ho_so: chuan-hoa-he-design-3`)
- Modify: `_acceptance/chuan-hoa-he-design-3/chung-minh-man.md` (blocks and states for the new states)
- Wiki: `make log m="…"`, `wiki/decisions/NNNN-loc-vao-duong-dan.md`
- [ ] **Step 1:** `make design-components`, then `python3 tools/proof_gate/check.py --root .` — green.
- [ ] **Step 2:** design floor block of the loop (`design-floor-s3.mjs --slug chuan-hoa-he-design-3`).
- [ ] **Step 3:** `make check` — green; `make e2e` for the touched specs.
- [ ] **Step 4:** contract `status: implemented`; commit `docs(acceptance): chuan-hoa-he-design-3 implemented`.

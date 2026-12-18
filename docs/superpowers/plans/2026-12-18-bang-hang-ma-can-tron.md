# Bảng hàng — mã căn trọn (BH-2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every unit on Bảng hàng shows its full stored code in the Căn column, and typing that code (or the bare number, or any active code, written with any dash or spacing) in the column filter, ⌘K and old links finds exactly that unit.

**Architecture:** The catalog module picks the code a company sees for each unit (its newest active company code, else the earliest active original code without the project prefix, else the stored unit number) and returns it with every active code of the unit. `readInventory` puts the chosen code in `Listing.unitNumber` (RESO UnitNumber takes the whole code — owner, 18/12) and carries the bare number and the active codes on the unit read. The grid rows keep two hidden keys for search; pure functions in `inventory-rows.ts` compare codes with one normaliser and decide when the building beside a code is a repeat.

**Tech Stack:** TypeScript, Next.js 16, React 19, Vitest, Playwright, Postgres (RLS through `withCompany`).

**Spec:** `_acceptance/bang-hang-ma-can-tron/design.md`, `contract.md` (approved 18/12), `evals.yaml`, `decisions.jsonl`.

## Global Constraints

- No migration, no ontology change (owner 18/12: the code travels in `Listing.unitNumber`).
- The shown code is a stored code, never composed from building and number (decision d-…-24).
- Display order of codes: newest active company code → earliest active original code (project prefix `<project>/` dropped) → stored unit number. Retired codes neither show nor find.
- Typed codes compare after `foldText`, trimming, `–`/`—` → `-`, no spaces around `-`; a digits-only typed text also matches the bare number with leading zeros dropped («501» = «0501»). Dots are kept.
- Column filter on Căn stays «contains» on the folded text (Hỏi-3).
- Building beside a code is dropped only when the shown code starts with the building's code or name, folded.
- Căn column width follows the longest shown code, capped at 14 ch; longer codes cut with «…» and read whole on hover and in the record title.
- Low-rise search suggestions carry the project name, apartments the building and project.
- Every read stays inside `withCompany`; no new `Pool`/`Client` (SP-1). 5,000 listings keep the row-10 time bound.
- Labels only from `ontology/labels.yaml`; test data uses `[Tên]` and `0900 000 0xx`.

## Review Focus

1. A unit with two active company codes: two loads must show the same one — pinned in Task 4 (E10 «nhieu ma»).
2. A code pasted from a sheet with «–» and spaces («S1.01 – 0501») — pinned in Task 1.
3. Two low-rise units «LK01-04» in two projects: ⌘K must show two distinguishable suggestions — Task 1.
4. A company code that does not start with the building («A-0501» in S1.01): card keeps the building — Task 2.
5. Company B must never see or find company A's code — Task 4 (E2).

## Boundary requests (before Tasks 4–6)

- `src/modules/catalog/read-units.ts` — phiếu #351 (Mac Studio). Task 4 waits on it.
- `src/modules/listings/ui/listing-record.tsx`, `listing-record-full.tsx` — phiếu #352. Task 5 waits on it.
- `src/modules/listings/inventory-data.ts` (type of the unit read) — ask G to add to BH-2's boundary.

---

### Task 1: One code normaliser for find, suggestions and filter

**Files:** Modify `src/modules/listings/ui/inventory-rows.ts` (`codeKey`, `findByCode`, `searchSuggestions`); Modify `src/components/candidate/grid-view.ts` (`columnMatches` text branch, behind a column flag); Test `tests/bang-hang-ma-can-tron.test.ts` («cach viet», «ma tron» find/suggest cases).
**Evals:** E3, E10. **Independent:** yes.

**Interfaces — Produces:**

- `export function unitCodeKey(text: string): string` (inventory-rows): fold + trim + dash variants to `-` + drop spaces around `-`.
- `export const UNIT_CODES_KEY = "unit.codes"` and `UNIT_BARE_KEY = "unit.bare"`: hidden GridRow keys (string[] of active codes; bare number string).
- `findByCode(rows, typed)`: a row matches when `unitCodeKey` of the shown code or any `UNIT_CODES_KEY` entry equals the typed key, or the typed text is digits only and equals `UNIT_BARE_KEY` with leading zeros dropped.
- `SearchSuggestion` gains `project?: string`; low-rise suggestions (row `Listing.propertySubType` low-rise, `isLowRiseType` from catalog) set `project` and leave `buildings` empty.
- `TypedColumn` gains `match?: "code"`; when set, the text branch of `columnMatches` compares `unitCodeKey` values with `includes`.

- [ ] Step 1: tests — `findByCode(rows,"S1.01 – 0501")` → mot; `"501"` → nhieu (three …0501 rows); `"S1.03-0501"` → mot (row shown «A-0501»); retired code absent from `UNIT_CODES_KEY` → khong; two «LK01-04» rows of two projects → `searchSuggestions` returns two entries whose `project` differ; Căn filter `"s1.01 –0501"` keeps the S1.01-0501 row only; filter `"01"` keeps LK01-01, LK02-01, S1.01-0501 (Hỏi-3).
- [ ] Step 2: run `npx vitest run tests/bang-hang-ma-can-tron.test.ts` → FAIL (unitCodeKey undefined).
- [ ] Step 3: implement as Interfaces says; set `match: "code"` on the Căn column in `inventoryColumns`.
- [ ] Step 4: same command → PASS; `npx vitest run tests/inventory.test.tsx tests/loi-vao-ho-so.test.tsx` → PASS (only cases added).
- [ ] Step 5: commit `feat(listings): find a unit by any active code, any dash or spacing`.

### Task 2: Building beside a code, only when not a repeat

**Files:** Modify `src/modules/listings/ui/inventory-rows.ts`; Test `tests/bang-hang-ma-can-tron.test.ts` («khong lap toa»).
**Evals:** E4. **Independent:** yes.

**Produces:** `export function placeBesideCode(code: string, building: string, place: string): string` — returns `place` alone when `unitCodeKey(code)` starts with `unitCodeKey(building)` (or the building's code: the part of `building` after a leading «Toà »/«[MAU] Toà »… is not parsed; compare against the building text and against its last whitespace-separated word), else `[building, place]` joined by « · », skipping empties.

- [ ] Step 1: table test, seven rows from evals E4 (LK01-01/LK01 → place; matched pending as catalog; «LK09-03»/«lk09» → place; «S1.01-0501»/«Sapphire 1» → «Sapphire 1 · place»; no building → place; «A-0501»/«S1.01» → «S1.01 · place»; «1009»/«A1.01» → «A1.01 · place»), message 'building dropped from code without building'.
- [ ] Step 2–4: fail, implement, pass.
- [ ] Step 5: commit `feat(listings): drop the building beside a code only when the code says it`.

### Task 3: Căn column width up to 14 ch

**Files:** Modify `src/components/candidate/data-region.tsx` (first text column width); Test `tests/bang-hang-ma-can-tron.test.ts` (width function), e2e in Task 6.
**Evals:** E6. **Independent:** yes.

**Produces:** `export function codeColumnCh(codes: readonly string[]): number` = clamp(longest length + opener room, existing text minimum, 14 + opener room). Record before/after measurement at 1440 in the task's commit message (G-1812-38).

- [ ] Step 1: tests — `codeColumnCh(["0501"])` equals today's text minimum; `["S1.01-0501"]` → 10 + room; a 26-char code → 14 + room.
- [ ] Step 2–4: fail, implement, pass; cell keeps `truncate` and `title` with the whole code.
- [ ] Step 5: commit `feat(grid): size the unit column to its longest code, capped at 14 ch`.

### Task 4: Catalog picks the shown code; readInventory carries it (waits on #351)

**Files:** Modify `src/modules/catalog/read-units.ts` (#351); Modify `src/modules/listings/inventory-read.ts`; Modify `src/modules/listings/inventory-data.ts` (boundary request); Modify `src/modules/listings/ui/inventory-rows.ts` (`inventoryRows` fills `UNIT_CODES_KEY`, `UNIT_BARE_KEY`); Test `tests/db/bang-hang-ma-can-tron.db.test.ts` («ma tron», «mot kieu», «cach ly», «nhieu ma»).
**Evals:** E1, E2, E10. **Independent:** no (needs Task 1 keys).

**Produces:** `CatalogUnitRead` gains `unitCode?: string` (shown code per the order) and `unitCodes: string[]` (every active company and original code, prefix dropped). Company codes are read through the caller's `withCompany` client, so RLS keeps them to that company. `readInventory`: catalog listing → `unitNumber = unit.unitCode ?? unit.unitNumber`, bare = catalog `unitNumber`; matched pending → the matched unit's `unitCode`; waiting pending → its raw code, bare from `readLowRiseCode`/`readUnitCode` when they read it.

- [ ] Step 1: DB tests on lane Q (`DATABASE_URL= DB_LANE=q DB_PORT=5597`), data built with the real writers (`addCompanyUnitCode`, `retireCompanyUnitCode`, sample load): the six-row outcome table of E1, «mot kieu», isolation of E2, «nhieu ma» of E10 (two loads equal, message 'unit code not stable'), A-0501 carries «S1.03-0501» ('catalog code not carried').
- [ ] Step 2: run `bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1` → FAIL with 'catalog unit shows bare number'; save to `evidence/do-truoc-khi-sua.txt`.
- [ ] Step 3: implement; keep the union-all inner-join read (no outer join on aliases in READ_LISTINGS — codes come from the catalog read by key).
- [ ] Step 4: `chay.sh E1`, `E2`, `E10` → PASS; `npx vitest run tests/db/bang-hang-that.db.test.ts` on lane Q → PASS (5,000-row bound).
- [ ] Step 5: commit `feat(listings): show each unit's stored code on Bảng hàng`.

### Task 5: Card and record title call placeBesideCode (waits on #352)

**Files:** Modify `src/modules/listings/ui/listing-record.tsx` (`place`, title), `listing-record-full.tsx` (`unitName`); Test `tests/bang-hang-ma-can-tron.test.ts` (jsdom render of one row).
**Evals:** E4, E5. **Independent:** no (Task 2).

- [ ] Step 1: render test — LK01-01 row: card place has no «LK01», title is «LK01-01»; message 'building repeats code'.
- [ ] Step 2–4: fail, replace the two joins with `placeBesideCode`, pass.
- [ ] Step 5: commit `feat(listings): no repeated building on the phone card and record title`.

### Task 6: Browser proof and screenshots

**Files:** Create `tests/e2e-db/bang-hang-ma-can-tron.spec.ts`; evidence PNGs under `_acceptance/bang-hang-ma-can-tron/evidence/`.
**Evals:** E5, E6, E7, E9, AC-9. **Independent:** no (Tasks 1–5).

- [ ] Step 1: spec per E5 and E6 expected text (projects 360 and 1440), including the 26-char pending code at the end of the data, scrolled into view.
- [ ] Step 2: `bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E5` and `E6` → PASS; on main (stash-free: run against `origin/main` worktree) E5 → 'grid shows bare number'.
- [ ] Step 3: `chay.sh anh` → `ma-tron-1440-sang.png`, `ma-tron-360-toi.png`, `ma-tron-ho-so-1440.png`.
- [ ] Step 4: `make check` → green; commit `test(e2e): full unit code on Bảng hàng at 360 and 1440`.

## Self-review

- Spec coverage: AC-1/2/3 → Task 4; AC-4/5 → Task 1; AC-6 → Tasks 2, 5; AC-7 → Task 3; AC-8 → Task 4; AC-9 → Task 6; AC-10 → Tasks 1, 4.
- Fallbacks if #351/#352 are refused: Task 4 → catalog units keep the bare number (AC-1 catalog part, AC-2, AC-3 become named limits); Task 5 → AC-6 becomes a named limit.

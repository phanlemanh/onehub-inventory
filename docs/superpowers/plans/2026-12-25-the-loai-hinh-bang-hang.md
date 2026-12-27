# BHH2 Type Tabs on the Inventory — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A listing agent presses «Nhà phố» at the head of the inventory's toolbar and sees only townhouses, without the columns a townhouse does not have.

**Architecture:** The tabs are the column filter of «Loại hình» seen another way: no second state, no new word in the address. A pure file decides which tab is lit, the counts, and which columns are off; the grid component keeps the column choices; the shared region gives one door that changes a filter and the hidden columns in place, after an open cell editor has saved.

**Tech Stack:** React 19, Next.js 16, Tailwind 4 container queries, Base UI Tabs and Menu, Vitest, Playwright.

**Spec:** `_acceptance/the-loai-hinh-bang-hang/design.md` · `contract.md` · `evals.yaml` · `rang/cau-doi.json`, same folder.

## Global Constraints

- Built on `03a43d565` (NQ-B r5). Nothing is graded or pushed before #438 is in `main`.
- Only the 24 areas of the row in `hang-viec.json`. Not touched: `page.tsx`, `use-geo-place.ts`, `filter-address.ts`, `saved-view.ts`, `status-menu.tsx`, `status-strip.tsx`, `record-panel.tsx`, `late-answer.ts`, `add-row.tsx`, `listing-record-*`, `record-parts/**`, `ontology/`, `db/`, and row NQ-C's files.
- Free room at the left of the toolbar: ≥ 576 px four tabs with counts; ≥ 408 px four tabs; ≥ 240 px one button; narrower, the type control gives way and its chip comes back. Below 768 px always one button.
- Type names come from the column's own `valueLabels`; numbers through `formatCount`. A tab with 0 units is not disabled.
- Everything of the type control is in one element `data-slot="type-scope"`; no `role="group"` in the toolbar; the left box keeps `mr-auto`.
- Old tests change only by the exact lines of `rang/cau-doi.json`.
- Every case also runs a broken copy and reads the message quoted under «Chiều đỏ».

## Review Focus

1. A slow save: a valid price is typed in a cell and a tab is pressed at once. The editor closes at the save, not at the answer, so the table follows the press; a refused save still names its unit. (Task 3)
2. A person at «Nhà phố» presses the status button, which rebuilds the region: tab, columns and both sets of choices stay. (Task 3)
3. «Tất cả hàng» pressed while a place is picked: the region opens with the old arrangement's hidden columns today; it must open with the first ones. (Task 3)
4. Focus is on the type chip and the chip is removed while its column is hidden: focus lands on a filter control, not on the page. (Task 2)
5. Two layouts are drawn until the browser knows its width: both show the same tab, and neither writes twice. (Task 4)

## Decisions made while planning

- **The door is a ref** (`toolbarFilter.door`), not a function given to the drawn node: the grid component needs it too, to give the columns back when the type filter goes to none from a chip or «Xoá tất cả».
- **What the person hides is read from what the region reports**, so «Hiển thị» needs no change: a report whose hidden set differs from the expected one is a choice of the person at the tab whose columns are on.
- **`applied` is kept apart from the lit tab.** Ticking the column's own filter list lights a tab without changing columns, so the two differ until the next press.
- **`Tất cả` is a word of this control**, kept in `type-scope.ts`; it names no business concept.

---

### Task 1: The rule

**Files:** Create `src/modules/listings/ui/type-scope.ts`, `tests/the-loai-hinh-bang-hang.test.ts`. Modify `src/modules/listings/ui/inventory-rows.ts` (sample rows).

**Produces:**

```ts
export const TYPE_FIELD: FieldKey; // "Unit.propertySubType"
export const EVERY_TYPE: string; // «Tất cả»
export const TYPE_TABS: readonly (ListingPropertySubType | null)[]; // null, Condominium, Townhouse, Single Family Residence
export type LitType = ListingPropertySubType | null | "several";
export function litType(filters: ColumnFilters): LitType;
export function tabOf(filters: ColumnFilters): ListingPropertySubType | null; // one of the three, else null
export function filtersWithType(
  filters: ColumnFilters,
  type: ListingPropertySubType | null,
): ColumnFilters;
export function countByType(rows, columns, filters): Map<ListingPropertySubType | null, number>;
export function hiddenByTab(tab, columns, fields?: typeof fieldsFor): readonly FieldKey[];
export interface ColumnChoices {
  readonly applied: ListingPropertySubType | null;
  readonly person: readonly FieldKey[];
  readonly reopened: Readonly<Record<string, readonly FieldKey[]>>;
}
export function openingChoices(hidden, tab, columns): ColumnChoices; // a saved view wins
export function freshChoices(hidden, tab): ColumnChoices; // no view: the tab hides
export function hiddenNow(choices, columns): readonly FieldKey[];
export function choicesAfter(choices, hidden, columns): ColumnChoices; // same object when nothing changed
```

- [ ] Tests first: the tab sets for A, N, B, D, C and the five low-rise names; eight combinations of place × status × filter where the tab's count equals its rows; the two column sets of design §4 (person hides at one tab, reopens at another, saved view read back to exactly its hidden set); floor added to the low-rise field set shows it. Broken copies give the messages of E1, E1c, E1d.
- [ ] Red, then the code, then green: `npx vitest run tests/the-loai-hinh-bang-hang.test.ts --coverage.enabled=false --maxWorkers=1`.
- [ ] `?sample=types` adds townhouses, villas, land and units without a type, two of them in a place the sample company has; `edge` and the 60 rows stay.

### Task 2: The region's door

**Files:** Modify `src/components/candidate/data-region.tsx`. Test: `tests/the-loai-hinh-bang-hang.test.tsx`.

**Produces:**

```ts
export interface RegionDoor {
  /** One column's filter and the hidden columns, in place, once an open cell editor has saved; an editor that still asks: nothing. */
  narrow(change: { field: FieldKey; value: ColumnFilter | undefined; hidden: readonly FieldKey[]; onDone?: () => void }): void;
  /** The hidden columns alone. */
  hide(hidden: readonly FieldKey[]): void;
}
toolbarFilter?: { node: ReactNode; told?: FieldKey | readonly FieldKey[]; door?: Ref<RegionDoor> };
```

- [ ] Tests first: `narrow` keeps the region's element, the sort and the grouping; an open editor that asks stops it; an editor that saved lets it through; two told fields leave the strip.
- [ ] The left box is `@container/lead mr-auto min-w-0 flex-1` when a screen gives `toolbarFilter`, else as it was; removing a chip whose column is hidden puts the focus on the first filter control.

### Task 3: The grid keeps the choices

**Files:** Modify `src/modules/listings/ui/inventory-grid.tsx`. Test: `tests/the-loai-hinh-bang-hang.test.tsx`.

- [ ] Tests first, on the drawn grid: the 6 × 8 matrix of E1b with its count printed; the headers of the four tabs (E1c); the walk of E1d with «Tất cả hàng», with and without a place; the two saved views of E1e.
- [ ] `choices` starts from the saved view or from the address, and starts again when the open view or `place.reopened` changes, and when the listing entry leaves a place; a type filter gone to none gives the columns back through `door.hide`.

### Task 4: The control

**Files:** Create `src/modules/listings/ui/type-tabs.tsx`. Test: same file as Task 3.

**Produces:** `TypeScope({ lit, counts, words, concept, onPick, onRoom })`, `onRoom(shown: boolean)`.

- [ ] Four `TabsTrigger` in a `TabsList` named by the column's header, and one button shaped as `StatusMenu`; CSS shows one of them. A press on the lit tab also applies.
- [ ] A `ResizeObserver` on the left box says when the control gives way; focus inside it goes to the visible form, else to the type chip, else to the status button.

### Task 5: Browser tests and old tests

**Files:** Create `tests/e2e/the-loai-hinh-bang-hang.spec.ts`, `tests/e2e/the-loai-hinh-bang-hang-buoc.ts`, `tests/e2e-db/the-loai-hinh-bang-hang.spec.ts`, `_acceptance/the-loai-hinh-bang-hang/rang/{ky-vong-cu.mjs,goc.txt}`. Modify the seven places and two lists of `rang/cau-doi.json`.

- [ ] E2 (41 cases), E2b, E2c, E2d on the sample company; E3, E3b, E3c, E3d (33 + 2 cases) on the lane's Postgres; `anh` for the pictures.
- [ ] `node …/ky-vong-cu.mjs --red`, then without the flag; then the seven old files of E4 and the two of E4b.

### Task 6: Ledgers and review

**Files:** Modify `design/behaviors.md` (the words of design §6), `design/decisions.yaml`, `design/release-notes.md`, `design/screens/inventory.yaml`, `_acceptance/the-loai-hinh-bang-hang/chung-minh-man.md`; `make log` for this row and for #443.

- [ ] Light checks: `node tools/typecheck_own.mjs`, ESLint and Prettier on the changed files, `make ontology`, `python3 tools/proof_gate/check.py --root .`, `tests/mot-khoi-mot-kieu`.
- [ ] One fresh reviewer over the whole branch; one fix pass; commit. Baseline, `s4-args` dry run, grading and push wait for #438.

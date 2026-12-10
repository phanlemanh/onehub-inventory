# Second column lists places only (IA-3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The inventory's second column lists only places; status becomes a chip strip above the grid; saved views move
to a «Góc nhìn» toolbar button; the fold handle works like the Verve template (28 × 48, instant hint, the whole edge
folds, drag to resize, width and fold kept across reloads).

**Architecture:** `nav.ts` stops adding the status group and the saved-views group to the inventory entry. The grid owns
the status chips (`status-strip.tsx`) and the views button (`views-button.tsx`); both read and write the grid's one
status filter through `useGeoPlace`, the hook that already takes a status in place. The fold handle and the resize edge
stay in `app-shell/second-column.tsx`; the width lives in a second cookie read on the server like the fold cookie.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, shadcn on Base UI (`Button`, `Tooltip`, `DropdownMenu`,
`Resizable`), Vitest, Playwright.

**Spec:** `_acceptance/cot-thu-hai-chi-noi-chon/design.md` (contract `contract.md`, evals `evals.yaml`).

## Global Constraints

- Words on screen come from `ontology/labels.yaml` or `FRAME_COPY`; no label hard-coded in `src/`.
- Status order everywhere is `STATUS_ORDER`; chips carry no counts; column entries carry no counts.
- Width bounds 192–320 px, default 224 px, arrow keys step 16 px; hit area of the fold 28 × 48; hint within 150 ms.
- Fold cookie `app_shell_cot2` unchanged; width cookie `app_shell_cot2_rong` (Hỏi-2), read on the server.
- Phone: chips one horizontally scrolling row, touch height ≥ 44 px (`design/intake/vung-cham-44.yaml`).
- `src/components/candidate/data-region.tsx` is outside the row's area: touch it only after the supervisor's word
  (rule 31). Lane A (#235) and #238 also edit `inventory-grid.tsx`: change only what IA-3 needs there.
- Old tests of 2a, 2c, 2d and the App Shell keep their number of cases and `expect(` calls (E9).

## Review Focus

1. A status chip pressed while a saved view is open must keep the view open (`?view=` stays): today `useGeoPlace` is
   inactive while a view is open — Task 3 test «chip keeps the open view».
2. Several statuses chosen in the column filter: no chip lit, and pressing a chip replaces them with one — Task 3.
3. A press on the edge that turns into a drag must resize, not fold; a press without movement folds — Task 5.
4. A width cookie outside 192–320 or not a number falls back to 224 — Task 5 unit test.
5. Folded column then reload with a width cookie: stays folded, opens at the remembered width — Task 5.

---

### Task 1: AC-8 red reproduction (done)

**Files:** `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`, `_acceptance/cot-thu-hai-chi-noi-chon/rang/ac8-do.{sha,txt}`.
Serves E8. `independent: false` (first). Red on main: 4 failed (L1, L2 at 1024 and 1440), commit b7d133ce.

### Task 2: Second column lists places only

**Files:** Modify `src/app/(app)/nav.ts`, `src/app/(app)/layout.tsx`, `src/components/templates/frame-copy.ts`
(drop `byStatus` once unused). Test `tests/cot-thu-hai-chi-noi-chon.test.tsx` («places only»), moved assertions in
`tests/app-shell.test.tsx`, `tests/app-shell-status-shortcuts.test.tsx`, `tests/dia-ly.test.tsx`.
Serves E1, E9. `independent: true`.

**Interfaces:** `navFor({ geography }): NavItem[]` — the `savedViews` option goes; the inventory entry's sections are
«Tất cả hàng» then `geography`.

- [ ] Write «places only» unit tests: the inventory sections hold no status link (`?status=`) and no `?view=` link;
      every entry has no digits; `navFor({ geography: [g] })` appends exactly `g`.
- [ ] Run `npx vitest run tests/cot-thu-hai-chi-noi-chon.test.tsx -t "places only"` → FAIL.
- [ ] Remove the «Theo trạng thái» section from `NAV` and the saved-views option from `navFor`/`layout.tsx`.
- [ ] Move the 2a sidebar-order assertions to the chip strip's order (Task 3) and the 2c column assertions to the
      views button (Task 4) — same count of cases and `expect(`.
- [ ] Run the unit file → PASS; commit.

### Task 3: Status chip strip above the grid

**Files:** Create `src/modules/listings/ui/status-strip.tsx`; modify `use-geo-place.ts`, `inventory-grid.tsx`,
`ui/index.tsx` export. Test: unit «status strip», e2e `AC-2 · `, `AC-3 · `, `AC-4 · `.
Serves E2, E3, E4. `independent: false` (needs the supervisor's word on the strip slot).

**Interfaces:**

- `StatusStrip({ lit, onPick, labels }: { lit: string | null | "several"; onPick: (status: string | null) => void;
labels: { all: string; status: (s: string) => string } })` — one `Button` per chip, `aria-pressed`,
  `data-slot="status-strip"` on the group, `data-status` on each chip.
- `useGeoPlace(...)` returns also `pickStatus(status: string | null): void` and works while a view is open for the
  status filter only (Review Focus 1).
- `litStatus(filters: ColumnFilters): string | null | "several"`.

- [ ] Unit tests: order = «Tất cả hàng» + `STATUS_ORDER`; labels from `label("Status<s>")`; `litStatus` for none, one,
      several; no digits in chip names.
- [ ] e2e: AC-2 press a chip keeps place, query, other filter, open view; AC-3 chip ↔ column filter ↔ «Đang lọc» agree,
      reload and copied link light the same chip, Tab/Enter/Space; AC-4 at 360/414 one scrolling row, chip height ≥ 44,
      no page overflow.
- [ ] Implement; placement per the supervisor's answer (a `lead` slot in `DataRegion`, or the toolbar `action`).
- [ ] Run unit + `bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh E2|E3|E4` single files → PASS; commit.

### Task 4: «Góc nhìn» toolbar button

**Files:** Create `src/modules/listings/ui/views-button.tsx`; modify `inventory-grid.tsx` (toolbar `action`),
`saved-view-copy.ts` (button label). Tests: `tests/second-column-views.test.tsx` «views button»,
`tests/e2e-db/goc-nhin.spec.ts` (measures the button, same cases).
Serves E5. `independent: true`.

**Interfaces:** `ViewsButton({ views, open, changed, labels }: { views: readonly SavedView[] | "unreadable";
open: SavedView | null; changed: boolean; labels: SavedViewLabels })` — `DropdownMenu` trigger reads
«Góc nhìn» or «Góc nhìn: <tên>» cut at 24 characters (Hỏi-1); items link to `savedViewHref(id)`, open item
`aria-current`, «đã đổi» badge when `changed`; each item's «…» is the existing `SavedViewMenu`; empty and unreadable
sentences from `savedViewCopy`.

- [ ] Re-aim 2c unit tests at the button (list, lit, changed badge, rename, remove, empty, unreadable) → FAIL.
- [ ] Implement; keep `SaveViewButtons` where it is.
- [ ] Re-aim `goc-nhin.spec.ts` at the button; run under lane U database → PASS; commit.

### Task 5: Fold handle and resize edge like Verve

**Files:** Modify `src/components/templates/app-shell/second-column.tsx`, `column-cookie.ts`, `app-shell.tsx`,
`src/app/(app)/layout.tsx`. Tests: e2e `AC-6 · `, `AC-7 · `, `AC-8 · `, existing fold tests of
`tests/e2e/app-shell.spec.ts`; unit `columnWidthFromCookie`.
Serves E6, E7, E8. `independent: true`.

**Interfaces:** `COLUMN_WIDTH_COOKIE = "app_shell_cot2_rong"`, `columnWidthFromCookie(v?: string): number` (224 when
absent or out of 192–320), `SecondColumn({ initialWidth })`.

- [ ] Try `Resizable` first (decision 0031): column and content as two panels of one horizontal group, the column
      panel collapsible with px sizes. Measure: the column stays sticky under the top bar and other screens still
      scroll. If panels break sticky or scrolling, fall back to a `role="separator"` edge with pointer and arrow keys,
      record a `fix` line in the ledger naming the broken measurement.
- [ ] The whole edge is one control: a press without movement folds, a drag resizes; the fold `Button` is 28 × 48 on the
      edge at the column's vertical middle; the hover frame is the button itself (L2).
- [ ] `Tooltip` with no delay replaces `title`.
- [ ] e2e AC-6 (geometry ±2 px, hint in 150 ms, reload keeps fold), AC-7 (drag and arrows clamp, reload keeps width),
      AC-8 now green → commit.

### Task 6: Proof and closing

**Files:** `_acceptance/cot-thu-hai-chi-noi-chon/chung-minh-man.md`, `design/screens/inventory.yaml`,
`design/behaviors.md` (second column and fold lines), wiki log.
Serves E9, E10, E11, E12. `independent: false` (last).

- [ ] Axe test for the inventory in light and dark still covers the screen.
- [ ] `make check` and `make e2e` only under the s4 lock, after main holds #238 and #235.

# VP11-2 · Click selects, the record opens from a real link, the panel follows the row — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the inventory grid a click selects a cell; the record opens from the unit code (a real link) or from a
button in the row-number cell; an open record follows the selected row, its row is tinted and the selection follows
«Sau»/«Trước»; the panel opens, closes and switches with short motion; the company layer edits four text cells in
place; member roles are neutral; the pencil's hint shows on hover.

**Architecture:** Everything for the grid lives in the shared candidates `data-region.tsx` and `record-panel.tsx`, so
every grid with a record gets it. The pure rules (the link's address, whether the panel follows a selection) are small
exported functions with unit tests; the rest is measured in the browser. The company layer reuses the region's in-cell
editing (`RegionCellEdit` + `CellEditor`) with its own editor file; no new library.

**Tech Stack:** Next.js 16, React 19, Base UI (`Button`, `Tooltip`), ReUI data grid, tw-animate-css (`animate-in`),
Vitest, Playwright (`playwright.config.ts` without a database, `playwright.db.config.ts` with the lane's Postgres).

**Spec:** `_acceptance/chuan-hoa-he-design-2/design.md` (approved scope: `contract.md`, measures: `evals.yaml`,
command per eval: `rang/chay.sh`). Owner's answers at the scope gate (05/12): Hỏi-1 — following replaces the address in
place, «Sau»/«Trước» keep one history step each; Hỏi-2 — the row-number button is a panel-open icon named
«Mở hồ sơ (phím cách)».

## Global Constraints

- Never edit `src/components/ui/**` or `src/components/reui/**`; never edit `governance/`.
- Grid words live in `src/components/candidate/grid-copy.ts` (`GRID_COPY`); screen words come from `label()` /
  `ontology/labels.yaml`. New grid words: `openRecord: "Mở hồ sơ (phím cách)"`.
- Motion: only `duration-150` and `duration-200`, curve `ease-[cubic-bezier(0.22,1,0.36,1)]`, only opacity and
  translate; no `transition-all`, no `ease-in`/`ease-out` (lint `onehub-ui/no-banned-motion`); reduced motion drops the
  slide.
- Controls are at least 24 px high (`size-6` minimum).
- Edit in the cell from 768 px only; below that «…» → «Sửa».
- No real personal data in tests: `[Tên]`, `0900 000 0xx`.
- Database lane for `e2e-db`: `DB_LANE=vp112 DB_PORT=5591` (`make db-up` first); never port 3470 (another session).
- Before every commit that touches `src/` or `tests/`: the full `make test`. Before saying done: `make check`.
- Commits: Conventional Commits, English, ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- **Fast walking.** Arrow-down held over many rows while the panel is open: the body must end on the last row and never
  flash an earlier one (a late render of a row passed by). Pinned in Task 3 (E5 «quick» case).
- **Back after following.** Back once closes the record and keeps every other address parameter (Hỏi-1). Pinned in
  Task 3 (E5 «back» case).
- **Typing lost on the keyboard path.** A dirty record must ask «Bỏ thay đổi?» when an arrow key, not only a click,
  moves the selection to another row, in edit and in draft. Pinned in Task 3 (E6 matrix).
- **A range with Shift.** Shift+arrow grows a range while the anchor stays; the panel follows the anchor (the vendor's
  `focused` cell), so growing a range never moves the panel. This narrows design §4 («theo đầu di động»): Task 3 writes
  one `fix` line in the decision ledger and amends design §4.
- **Links in existing tests.** The unit code turns from a `<button>` to an `<a>`: 26 specs use `data-record-open`; any
  that looks the code up by role `button` breaks. Task 1 runs every one of them.

---

### Task 0: Before pictures

**Files:** Create `_acceptance/chuan-hoa-he-design-2/evidence/truoc/*.png` (by script, not committed by hand)

- [ ] **Step 1:** On the current main build (preview server `NEXT_DIST_DIR=.next/vp112`, port 3491, no database; the
      lane's database for the company layer and members), capture the eight frames E14 names into `evidence/truoc/`:
      `bang-hang-ro-dong-1440.png`, `bang-hang-ngan-theo-dong-1440.png`, `bang-hang-ghim-1440.png`,
      `bang-hang-toi-1024.png`, `tuy-chinh-sua-o-1440.png`, `thanh-vien-1440-sang.png`, `thanh-vien-1440-toi.png`,
      `goi-y-but-chi-1440.png`. The capture script lives in the scratchpad, not in the repository.
- [ ] **Step 2:** Commit `docs(acceptance): before frames for row VP11-2`.

**Serves:** E14. `independent: false` (must run before any code change).

### Task 1: The unit code is a real link

**Files:**

- Modify: `src/components/candidate/record-panel.tsx` (add `recordHref` next to `draftHref`, ~line 86)
- Modify: `src/components/candidate/data-region.tsx:958-979` (unit code)
- Modify: `src/components/candidate/phone-list.tsx:192-205` (card `href`)
- Test: `tests/chuan-hoa-mo-can.test.tsx` (new), `tests/e2e/chuan-hoa-mo-can.spec.ts` (new)

**Interfaces:**

- Produces: `export function recordHref(pathname: string, search: string, id: string): string` — the page's other
  parameters kept, `record` set or replaced, `them` dropped, `id` encoded by `URLSearchParams`.

- [ ] **Step 1: Unit test** `describe("recordHref")`: `recordHref("/inventory", "?status=Active&place=p1", "can-2")`
      → `"/inventory?status=Active&place=p1&record=can-2"`; an existing `record=a` becomes `record=b` in place; `them=1`
      is dropped; id `"a b&c"` → `record=a+b%26c`. Run `npx vitest run tests/chuan-hoa-mo-can.test.tsx -t recordHref` → FAIL.
- [ ] **Step 2:** Implement `recordHref`; the test passes.
- [ ] **Step 3: e2e `AC-2 · unit code is a real link`** at 1440, two cases entered by the product's own paths: (a) the
      status shortcut «Đang bán» then a place in the second column; (b) a building searched in the top bar. Each reads
      `page.url()` before the click and expects the code's `href` = that address with `record=<id>`; a plain click opens the
      panel with `context.pages().length` unchanged; `Control`/`Meta`-click and a middle click each open exactly one new page
      whose URL carries the same parameters and `record`, the old page has no panel and the same URL; Tab never stops on the
      code; ArrowRight on it moves the selected cell to the next column. Count the cases: exactly 2 entries. Red paths, each
      with its pinned message: an `href` with `record` only → `link drops the page address: status`; `preventDefault` with a
      modifier → `modified click did not open a new page`; a `<button>` → `unit code is not a link`.
- [ ] **Step 3b: e2e `AC-1 · one click selects`** at 1024 and 1440: 3 cells (Toà, Giá chào, 0606's locked Giá chào)
      × 2 panel states (closed; open on that very row) = 12 entries, counted: after one click the cell has
      `data-cell-focused`, the URL is unchanged, a closed panel stays closed, an open one stays on its row. Red: a plain
      cell that opens → `a click on a plain cell opened the record`; a count other than 12 → `measured 11 of 12 cases`.
      (Today's behaviour already passes; the test pins it.)
- [ ] **Step 4:** Render the code with Base UI `Button` `render={<a href={recordHref(...)} />}` and `nativeButton={false}`,
      keeping `variant="link"`, `data-record-open`, `data-cell-interactive`, `tabIndex={-1}` and the key hand-over. `onClick`:
      a plain left click (`button === 0`, no `metaKey`/`ctrlKey`/`shiftKey`/`altKey`) → `preventDefault()` and open; anything
      else → let the browser go. The href reads `window.location` at render (client component; `useSearchParams` re-renders
      on change). The phone card's `href` becomes `recordHref(...)` too.
- [ ] **Step 5:** Run E2 (`bash _acceptance/chuan-hoa-he-design-2/rang/chay.sh E2`) → PASS; then every spec that uses
      `data-record-open` (`grep -rl data-record-open tests`) and fix any that looked the code up as a button — the locator
      only, never what it asserts.
- [ ] **Step 6:** `make test`, commit `feat(grid): the unit code opens the record as a real link`.

**Serves:** E1, E2. `independent: false` (same files as Tasks 2–4).

### Task 2: The open button in the row-number cell

**Files:** Modify `src/components/candidate/data-region.tsx:869-894`, `src/components/candidate/grid-copy.ts`;
Test `tests/e2e/chuan-hoa-mo-can.spec.ts`

**Interfaces:** Consumes `openRef` (data-region). Produces `GRID_COPY.openRecord`; the button carries
`data-slot="row-open"` and `data-row-open={id}`.

- [ ] **Step 1: e2e `AC-3 · open button in the row number`** at 1024 and 1440: before hovering, row 1202's row-number
      cell shows its number and `[data-row-open]` has computed opacity 0; hovering 1202's Toà cell makes its button visible
      (opacity 1), height ≥ 24, `aria-label` = «Mở hồ sơ (phím cách)», and after the hint delay a `role=tooltip` with the same
      words; no other row's button is visible; clicking opens the panel on 1202 (`data-record-id`); with
      `hasTouch`/`pointer: coarse` emulated the button is visible on the selected row only. Red: no button →
      `no open button in the row number of 1202`; visible on every row → `open button shown on a row not hovered`.
- [ ] **Step 2:** In the row-number cell, keep the number span and add a ghost `Button` `size="icon-xs"`-or-larger to
      24 px (`size-6`), icon `PanelRightOpenIcon`, wrapped in the kit `Tooltip`; hidden with `opacity-0` and shown by
      `in-[tr:hover]:opacity-100` and `pointer-coarse:in-[tr:has([data-cell-focused])]:opacity-100`; the number hides when the
      button shows. `tabIndex={-1}` (the grid owns keys; the space key already opens). Click → `openRef.current?.(id)`.
- [ ] **Step 3:** Run E3 and E4 (`rang/chay.sh E3`, `bash _acceptance/may-giu-nut/rang/chay.sh E3`) → PASS.
- [ ] **Step 4:** `make test`, commit `feat(grid): an open button in the row-number cell on hover`.

**Serves:** E3, E4. `independent: false`.

### Task 3: The panel follows the selected row; the open row is tinted

**Files:**

- Create: `src/components/candidate/record-follow.ts`
- Modify: `src/components/candidate/record-panel.tsx` (`useRecordAddress.navigate`), `data-region.tsx` (`AddressedPanel`,
  `onSelection`, row-number marker, region classes)
- Test: `tests/chuan-hoa-mo-can.test.tsx`, `tests/e2e/chuan-hoa-mo-can.spec.ts`

**Interfaces:**

- Produces: `export function followTarget(openId: string | null, selectedRowId: string | null, isGroupRow: boolean, ids: readonly string[]): string | null`
  — the id to follow to, or null (panel closed, same row, a group row, an id not shown, nothing selected).
- Produces: `useRecordAddress().navigate(id: string | null, how?: { replace?: boolean })` — `replace` writes with
  `history.replaceState`, otherwise `pushState` as today.
- `AddressedPanel` gains `onOpen: (openId: string | null) => void`, so the region knows the open id (the controlled
  `record.address.openId` otherwise).

- [ ] **Step 1: Unit tests** `describe("followTarget")`: another plain row → its id; same row → null; group row → null;
      panel closed → null; an id not in `ids` → null. FAIL, then implement, PASS.
- [ ] **Step 2: e2e `AC-4 · panel follows the selected row`** — written matrix: float at 1024, float at 1440, pinned at
      1440 × click on another row's Toà cell, ArrowDown, Tab across the last column = 9 switching cases, each:
      `[data-slot=record-panel]` `data-record-id` is the new row, `page.url()` has `record=<new>`, and `history.length`
      did not grow (Hỏi-1); plus 3 staying cases (another cell of the same row, a group row with «Nhóm theo» on, the open
      row's cell after «Sau»); plus quick (three ArrowDown presses without waiting: the panel title ends on the third row and a
      `MutationObserver` on the title sees no other code for 1 s after); plus back (open X by its code, follow to Y then Z,
      `page.goBack()`: no panel, no `record` in the URL, the other parameters kept) — exactly 14 entries. Red messages:
      `panel stayed on 0905 after selecting 1202 (float, click)`, `panel followed a group row`,
      `panel showed 1101 after settling on 1303`, `back reopened 1101 instead of closing`.
- [ ] **Step 3: e2e `AC-5 · unsaved typing asks before following`** — 2 states (record edit: open 0905, «Sửa», type;
      draft: «Thêm căn», type a code) × 2 paths (click 1202's Toà cell; click the open row's Toà cell then ArrowDown) = 4,
      each: «Bỏ thay đổi?» with «Bỏ thay đổi» and «Ở lại»; «Ở lại» keeps the panel and the typed text; again then «Bỏ thay
      đổi» → panel on the new row, nothing saved (`window.__sampleSaves` unchanged). Red messages:
      `followed without asking, typing lost (edit, click)`, `followed without asking, typing lost (draft, arrow)`.
- [ ] **Step 4: e2e `AC-6 · open row is tinted and the selection follows`** at 1024 and 1440: open 0905 → exactly one
      `tr:has([data-record-open-row])`, its cell background differs from a plain row's and its first cell shows a 2 px
      primary left edge; select 0905's Giá chào then «Sau» → the tint and `td[data-cell-focused]` (Giá chào) are on the next
      row; scrolled so the next row is out of view, «Sau» brings its box inside the grid's scroll box; «Trước» the reverse;
      Esc → no tinted row. Red: `no tinted row while the record is open`, `selected cell stayed on 0905 after Sau`,
      `next row outside the viewport`.
- [ ] **Step 5: Implement.**
  - `navigate(id, { replace })` in `useRecordAddress`; following uses `replace: true`, «Sau»/«Trước», the code and the
    button keep `pushState`.
  - `onSelection`: after storing the snapshot, `const to = followTarget(openId, snapshot.focused?.rowId ?? null, …)`;
    when `to` → the guarded navigate (`AddressedPanel`'s guard, so a dirty record asks) with `replace: true`. The draft
    counts as open for following: a selection while drafting goes through the same guard.
  - Body key: the record body is keyed by the open id, so a late render of a passed row is dropped.
  - Tint: the row-number cell of the open row renders `data-record-open-row`; the region's class list gets
    `[&_tr:has([data-record-open-row])>td]:bg-[color-mix(in_oklab,var(--primary)_10%,var(--background))]` (opaque, so
    pinned cells still cover what scrolls under them) and an inset 2 px primary shadow on the first cell.
  - Selection follows the panel: when the open id changes and the selected row is not it, `table.setFocusedCell(openId,
column)` with the selected column (or the first field when that column is hidden), then scroll the row into the grid's
    view; this does not move DOM focus off «Sau».
- [ ] **Step 6:** Run E5, E6, E7 → PASS; then `tests/e2e/sua-ca-ho-so.spec.ts`, `tests/e2e/ho-so-can.spec.ts`,
      `tests/e2e/khuon-tao-moi.spec.ts` (they walk and leave records) → PASS.
- [ ] **Step 7:** Ledger `fix` line for the Shift-range narrowing (Review Focus) and amend design §4 in the same commit.
      `make test`, commit `feat(grid): the open record follows the selected row and its row is tinted`.

**Serves:** E5, E6, E7. `independent: false`.

### Task 4: Motion of the panel

**Files:** Modify `src/components/candidate/record-panel.tsx` (`RecordColumn`, phone `Dialog.Popup`); Test
`tests/e2e/chuan-hoa-mo-can.spec.ts`

**Interfaces:** None outward; `RecordColumn` keeps the last view for 150 ms after closing (`leaving` state) so it can
fade out, then returns null; focus still goes back to the row at the close itself.

- [ ] **Step 1: e2e `AC-7 · motion`** reading `element.getAnimations()` and computed styles right after each action, 6
      cases: open at 1440 (one animation, 200 ms, `cubic-bezier(0.22, 1, 0.36, 1)`, opacity from 0, translateX 8 px); close
      (150 ms, opacity to 0, panel gone after); «Sau» (frame not animated, body 150 ms translateY from +8 px); «Trước» (body
      from −8 px); reduced motion (`page.emulateMedia({ reducedMotion: "reduce" })`) open and switch: no animation with a
      translate; 360 phone record: opacity animation, no translate. Exactly 6 entries. Red: `no animation on open`,
      `open lasted 300 ms, want 200`, `reduced motion still slides`.
- [ ] **Step 2:** Classes: the aside `animate-in fade-in-0 slide-in-from-right-2 duration-200
ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:slide-in-from-right-0`; leaving `animate-out fade-out-0 duration-150
fill-mode-forwards pointer-events-none`; the keyed body `animate-in fade-in-0 duration-150 slide-in-from-bottom-2` (walking
      down) or `slide-in-from-top-2` (walking up; direction from the index of the previous id), `motion-reduce:animate-none`;
      pinned: the column's width is set at once, only the aside's content fades and slides; phone `Dialog.Popup`:
      `data-open:animate-in data-open:fade-in-0 data-open:duration-200 data-closed:animate-out data-closed:fade-out-0
data-closed:duration-150`.
- [ ] **Step 3:** E8 → PASS; frames for E9: `evidence/chuyen-dong/` (`mo-0/1/2.png`, `sau-0/1/2.png`,
      `mo-360-0/1.png`) and `evidence/pha/mo-khong-chuyen-dong-1.png` (same frame with the motion classes removed in the page).
- [ ] **Step 4:** `make test`, commit `feat(record): the panel fades and slides on open, close and switch`.

**Serves:** E8, E9. `independent: false`.

### Task 5: The pencil's hint shows

**Files:** Modify `src/components/candidate/typed-cell.tsx:92-101`; Modify `tests/e2e/chuan-hoa-sua-o.spec.ts:201-289`
(signed record `chuan-hoa-he-design`: it reads `title`); Test `tests/e2e/chuan-hoa-mo-can.spec.ts`

**Interfaces:** None outward.

- [ ] **Step 1: e2e `AC-10 · pencil hint shows`** at 1024 and 1440: ListAgent (`?role=ListAgent`) hovers 1202's Giá chào
      and waits past the hint delay → a visible `role=tooltip` reading «Bấm Enter để đổi ô này», its box ≤ 16 px from the
      pencil's; 0606's Giá chào (locked: «Đã bán — giữ nguyên như lúc bán») → no visible pencil, no tooltip; the sample's
      default role (no `?role=`, may not edit) on 1202's Giá chào → no pencil, no tooltip. Exactly 6 entries. Red:
      `no visible hint after hover (inventory)`, `hint shown on a locked cell`, `hint shown to a role that cannot edit`.
- [ ] **Step 2:** Replace the `title` on the `pointer-events-none` span: the cell's value area is the kit `Tooltip`'s
      trigger (`render` on the existing span, no new focus stop) when `pencil === "shown"`, content `GRID_COPY.editHint`,
      side `top`, aligned to the end so it sits by the pencil. No tooltip for `"room"` or no pencil.
- [ ] **Step 3:** Change only the locator of `chuan-hoa-sua-o.spec.ts` pencil-title cases to read the tooltip (what they
      assert stays); one «sửa sau ký» line in `_acceptance/chuan-hoa-he-design/` per the kit's rule.
- [ ] **Step 4:** `vt` + `pw` for the AC-10 inventory side → PASS; `make test`; commit
      `fix(grid): the pencil's hint shows on hover`.

**Serves:** E13 (inventory side). `independent: true` (only `typed-cell.tsx` and its specs).

### Task 6: The company layer edits in the cell

**Files:**

- Create: `src/modules/company-config/ui/layer-cell-edit.tsx`, `src/modules/company-config/ui/layer-cell-edit.test.tsx`
- Modify: `src/modules/company-config/ui/layer-screen.tsx` (pass `cellEdit`)
- Test: `tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts` (new)

**Interfaces:**

- Produces: `export const LAYER_CELL_FIELD: Record<GridPart, FieldKey | null>` — labels `CompanyLabel.label`, fields
  `CustomField.name`, aliases `CompanyValueAlias.value`, templates `ImportTemplate.name`, pending-units `null`.
- Produces: `export function layerCellRequest(part: GridPart, row: GridRow, value: string, layer: CompanyLayer): { path: string; body: Record<string, unknown> } | null`
  — `labels/<id>` `{ label }`; `fields/<code>` `{ name, options }` (options kept for a single choice field);
  `aliases/<id>` `{ value }`; `templates/<id>` `{ name }`; null for an empty trimmed value or pending units.
- Produces: `export function useLayerCellEdit(part: GridPart, layer: CompanyLayer | null, done: (message: string) => void): RegionCellEdit | undefined`
  — `action: "editCompanyLayer"`, one field per part, `render` draws a text input (or, for aliases, the field's values
  as a listbox) inside the region's `CellEditor`; Enter and click-away save through `send(path, "PATCH", body)`; on
  success `session.close()` then `done(...)`; on refusal the editor stays with the server's sentence under the cell
  (`role="alert"`); Esc closes without a write. Undefined below 768 px.
- Consumes: `send`, `LAYER_API` from `./layer-dialogs`; `RegionCellEdit`, `useSaveOnAway` from candidates.

- [ ] **Step 1: Unit tests** (`layer-cell-edit.test.tsx`): each part names exactly its one field, pending-units none;
      `layerCellRequest` gives the four paths and bodies above with `PATCH`; a single choice field keeps its `options`; an
      empty value gives null; a refused save shows the server's sentence in the editor. Red cases in the same file:
      `single select field lost its options`, `pending units are editable`. FAIL, then implement, PASS (E11).
- [ ] **Step 2: e2e-db `AC-8 · company layer edits in the cell`** (lane Postgres, CompanyAdmin, 1440): for each of the four
      cells select, Enter, change, Enter → saved notice; reload → the new value (read from the server); Esc on one → old value
      after reload; click-away on one → saved like Enter; a field name taken by another field → editor stays, the server's
      sentence under the cell, nothing saved; a viewer role (BuyerAgent) → no pencil, Enter opens nothing; «…» → «Sửa» of a
      field still opens the dialog with its choices. Red: `value gone after reload: CustomField.name`,
      `viewer opened an editor`.
- [ ] **Step 3: e2e-db `AC-10 · pencil hint in the company layer`**: CompanyAdmin hovers a field name → tooltip with the
      same words ≤ 16 px from the pencil; BuyerAgent on the same cell → no pencil, no tooltip. Exactly 2 entries. Red:
      `no visible hint after hover (company layer)`.
- [ ] **Step 4:** Wire `cellEdit={useLayerCellEdit(part, layer, done)}` in `layer-screen.tsx` — the only change there,
      to keep clear of VP13's edits in the same folder.
- [ ] **Step 5:** E10, E11, E13 → PASS; `tests/e2e-db/lop-rieng.spec.ts` → PASS (it edits through the dialog);
      `make test`; commit `feat(company-config): the company layer edits its text cells in place`.

**Serves:** E10, E11, E13 (company-layer side). `independent: true`.

### Task 7: Neutral member roles

**Files:** Modify `src/modules/identity/ui/members-list.tsx:50-54`; Modify `tests/e2e-db/thanh-vien.spec.ts:178` (signed
record `thanh-vien-chon-tu-reui`); Test `tests/e2e-db/chuan-hoa-vai.spec.ts` (new)

- [ ] **Step 1: e2e-db `AC-9 · neutral roles`** at 1440, light and dark, members page with all four roles: every role badge
      has the same text and background colour (ΔE2000 ≤ 2 between roles), text chroma ≤ 8, and ΔE2000 ≥ 12 from `--primary`
      and from each of the six status badges' text colours; exactly 4 roles × 2 themes. Red: `role badge carries the
primary colour`, `no role badge found`.
- [ ] **Step 2:** `variant="primary-light"` → `variant="secondary"`.
- [ ] **Step 3:** Update the colour expectation at `thanh-vien.spec.ts:178`; one «sửa sau ký» line in
      `_acceptance/thanh-vien-chon-tu-reui/`.
- [ ] **Step 4:** E12 → PASS; `make test`; commit `fix(identity): member roles show in the neutral badge`.

**Serves:** E12. `independent: true`.

### Task 8: Ledgers, wiki, after pictures

**Files:** Modify `design/behaviors.md` (open from the code and the row-number button, follow, tint, motion), the grid
and record pattern pages under `design/patterns/` where they describe opening; `wiki/` log through `make log`;
`_acceptance/chuan-hoa-he-design-2/evidence/sau/*.png`.

- [ ] **Step 1:** Behaviour rows and pattern lines, each pointing to the code paths; `make derived`, `make ontology`.
- [ ] **Step 2:** After frames: the same eight frames as Task 0 into `evidence/sau/`.
- [ ] **Step 3:** `make log m="VP11-2: click selects, the record opens from a real link or the row-number button and follows the row; company layer edits in place; neutral roles; pencil hint — PR #<n>, after #181"`.
- [ ] **Step 4:** Design floor (`design-floor-s3.mjs`), `make check` green, contract `status: implemented`, commit.

**Serves:** E9, E14. `independent: false` (last).

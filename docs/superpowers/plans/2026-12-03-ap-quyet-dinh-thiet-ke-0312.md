# Áp tám quyết định thiết kế 03/12 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The screens that exist today follow the eight design decisions the owner answered on 03/12, plus icon sizes
and the phone toolbar, each held by a test; the design ledger stops saying "not yet applied".

**Architecture:** Each decision lands in the one shared place that owns it (`form-dialog`, `DataRegion`/`RowActions`,
App Shell, `phone-list`, `globals.css`, `ontology/labels.yaml`), so every screen gets it at once. Tests are the ones the
record's `evals.yaml` names; `rang/chay.sh <E-id>` runs each.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, shadcn on Base UI, ReUI, Vitest + Testing Library, Playwright
(`playwright.config.ts` four widths; `playwright.db.config.ts` on the lane Postgres `DB_LANE=sheet DB_PORT=5590`).

**Spec:** `docs/superpowers/specs/2026-12-03-ap-quyet-dinh-thiet-ke-0312-design.md`; contract and evals in
`_acceptance/ap-quyet-dinh-thiet-ke-0312/`.

## Global Constraints

- Owner's answers at Gate 1 (ledger lines `d-20261203T030508Z-31..33`, `decided_by: Manh Phan`):
  - Hỏi-1 bottom bar: Hôm nay, Bảng hàng, Đã gửi, Tài khoản (Tài khoản opens the account menu); Thành viên, Tuỳ chỉnh
    của sàn, Nạp tệp only in the top-bar menu; entries filtered by the role through `visibleNav`; at most 5 entries.
  - Hỏi-2: icons are 14 px or 16 px; the one exception is the 13 px sort arrow in `[data-slot=data-grid-column-header]`
    of the ReUI grid, kept as ReUI installs it.
  - Hỏi-3: opener «Thêm …», commit «Lưu …»: «Thêm nhãn riêng»/«Lưu nhãn», «Thêm trường riêng»/«Lưu trường», «Thêm cách
    viết»/«Lưu cách viết», «Thêm góc nhìn»/«Lưu góc nhìn».
- Light status colours: success `#028858`, warning `#be5a02`; dark block of `globals.css` unchanged.
- Never edit `src/components/ui/**` or `src/components/reui/**`. Never hard-code a label: add it to
  `ontology/labels.yaml`, run `make gen`, use `label()`.
- A submit button is `disabled` only while sending (`busy`, `saving`, `writing`). Pressing it while something is missing
  sends nothing and shows a `role="alert"` line under the missing place; focus goes to the first missing field.
- Fee «Lưu» with nothing changed says exactly «Chưa có gì thay đổi để lưu».
- Phone means under 768 px. Bottom bar 56 px high, each entry ≥ 44 × 44 px, current entry `aria-current="page"`.
- Every new measure ships with its red direction on the same fixture and a pinned message (the eval's "Chiều đỏ").
- Before every commit: `make check` green (full `make test` inside it). No real personal data: `[Tên]`, `0900 000 0xx`.

## Review Focus

1. A dialog opened with prefilled values (edit) and closed unchanged must not ask «Bỏ thay đổi?» — test in Task 3.
2. Typing then deleting back to the opening value closes without asking — test in Task 3 (E4 matrix cell).
3. Double-pressing a submit while sending sends once — Task 2 asserts the button is disabled while sending.
4. Removing a row when the server refuses (error) keeps focus on the row's «…» and does not jump — test in Task 5.
5. On phone, the account menu opened from the bottom bar's «Tài khoản» closes with Esc and returns focus to it — test
   in Task 6.

---

### Task 1: Status colours (AC-1) — independent: true

**Files:**

- Modify: `src/styles/onehub.css` (add `--onehub-green-600: #028858`, `--onehub-orange-700: #be5a02` if absent),
  `src/app/globals.css` (`:root` `--success`, `--warning` only), `design/tokens.json` (via `make design-tokens`)
- Test: `tests/ap-0312/mau-trang-thai.test.ts`

**Interfaces:** Produces `resolveCssColor(css: string, block: ":root" | ".dark", name: string): string` and
`contrastRatio(a: string, b: string): number` exported from the test's own helper file `tests/ap-0312/css-color.ts`.

- [ ] Step 1: Write the test: 4-cell matrix (light/dark × success/warning); light = `#028858`/`#be5a02`, dark = values
      at commit `efb887f5` read with `git show efb887f5:src/app/globals.css`; both light colours ≥ 4.5 on `--background`;
      `design/tokens.json` holds both new hex; `expect(cells).toHaveLength(4)`. Red cases on the same functions with the
      pinned messages of E1.
- [ ] Step 2: `bash _acceptance/ap-quyet-dinh-thiet-ke-0312/rang/chay.sh E1` → FAIL `light success is #10a46c, want #028858`.
- [ ] Step 3: Change the two variables, run `make design-tokens`.
- [ ] Step 4: `chay.sh E1` → PASS (includes `make -s design-assembly`).
- [ ] Step 5: `make check`; commit `feat(design): darken the light success and warning colours to reach 4.5:1`.

Serves E1, E11 (frame of the badges).

### Task 2: Submit buttons never disabled for missing input, agent picker in the body (AC-2, AC-5) — independent: false (shares `form-dialog`, `import-wizard`, `fee-part`, labels)

**Files:**

- Modify: `src/components/candidate/form-dialog.tsx`, `src/components/candidate/paste-preview.tsx`,
  `src/app/login/login-form.tsx`, `src/modules/imports/ui/import-wizard.tsx` (lines ~594 «Tiếp», ~628 «Áp»),
  `src/modules/company-config/ui/fee-part.tsx` (`SaveFeeButton`), `ontology/labels.yaml`
- Test: `tests/ap-0312/nut-gui.test.tsx`; add case «nut tiep khong khoa» to `tests/e2e-db/nhap-excel.spec.ts`

**Interfaces:** Produces in `form-dialog.tsx`: `FormDialog` keeps prop `canSubmit` but uses it only to decide whether
pressing submit sends; new optional prop `missing?: () => { field?: string; message: string }[]` returns what is
missing; `FormDialog` renders each message as `role="alert"` under its field (`aria-describedby`) after the first press
and focuses the first `[name=field]`. Labels: `LoginCodeIncomplete`, `ImportChooseFile`, `ImportChooseAgent`,
`FeeNothingToSave` («Chưa có gì thay đổi để lưu»), `PasteNothingToApply`.

- [ ] Step 1: Write `nut-gui.test.tsx`: (a) code scan of the 6 anchored buttons, each `disabled=` expression reads only
      busy-type names, `expect(found).toHaveLength(6)`; (b) 5 missing + 5 complete cases with Testing Library: send spy
      called 0 / 1 times, alert text from `label()`, focus target, disabled while sending. Red cases of E2.
- [ ] Step 2: `chay.sh E2` → FAIL `form-dialog submit disabled by input, not by busy`.
- [ ] Step 3: Change the six buttons per Interfaces; labels + `make gen`.
- [ ] Step 4: Write E3 case «nut tiep khong khoa» (1024, 1440; listing count via API before/after equal).
- [ ] Step 5: `chay.sh E2`, `chay.sh E3` → PASS; `make check`; commit `feat(forms): keep submit buttons pressable and say what is missing`.
- [ ] Step 6 (AC-5, same file): write E7 case «nguoi giu trong than» in `tests/e2e-db/nhap-excel.spec.ts` (TeamLead: the
      agent picker is inside `[data-slot=frame-panel]`, not `[data-slot=frame-panel-footer]`; label bottom ≤ field top;
      footer holds only buttons; ListAgent sees no picker). `chay.sh E7` → FAIL `agent picker sits in the footer`.
- [ ] Step 7: Move the picker block of `import-wizard.tsx` into the preview step body, label above the field
      (`form-field-layout`), the missing-agent alert of Step 3 under it. `chay.sh E7` and `chay.sh E3` → PASS; `make check`;
      commit `feat(imports): put the agent picker in the preview step body`.

Serves E2, E3, E7, E15.

### Task 3: «Bỏ thay đổi?» before closing a typed dialog (AC-3) — independent: false (after Task 2, same file)

**Files:**

- Modify: `src/components/candidate/form-dialog.tsx`, `ontology/labels.yaml` (`DiscardChangesTitle` «Bỏ thay đổi?»,
  `DiscardChanges` «Bỏ thay đổi», `StayInDialog` «Ở lại»)
- Test: `tests/ap-0312/bo-thay-doi.test.tsx`; case «bo thay doi» in new `tests/e2e-db/ap-0312.spec.ts`

**Interfaces:** `FormDialog` snapshots the form values on open (`FormData` of its `<form>` → `Map<string,string>`,
selects included); `isDirty(): boolean` compares current to snapshot. `onOpenChange(false)` from Esc, ×, or outside
press opens `AlertDialog` (from `@/components/ui/alert-dialog`) when dirty; «Ở lại» autofocused and returns focus to
the last field; «Bỏ thay đổi» destructive, closes both. Grid cell editors are untouched.

- [ ] Step 1: Write the 6-cell matrix (3 ways × typed/untouched) + "typed then restored" + Review Focus 1 (edit dialog
      opened prefilled, closed unchanged → no ask). Red cases of E4.
- [ ] Step 2: `chay.sh E4` → FAIL `typed input lost on Esc without asking`.
- [ ] Step 3: Implement per Interfaces.
- [ ] Step 4: Write E18 «bo thay doi» (1024, company-layer add label, API shows no new label after discard).
- [ ] Step 5: `chay.sh E4`, `chay.sh E18` → PASS; `tests/form-dialog.test.tsx` and `tests/e2e/sua-tren-o.spec.ts`
      still green; `make check`; commit `feat(forms): ask before discarding typed input`.

Serves E4, E18, E11 (frame).

### Task 4: Opener and commit words (AC-4, Hỏi-3) — independent: false (labels)

**Files:**

- Modify: `ontology/labels.yaml` (commit labels «Lưu nhãn», «Lưu trường», «Lưu cách viết»; opener of save view
  «Thêm góc nhìn» with commit «Lưu góc nhìn»), `src/modules/company-config/ui/layer-dialogs.tsx`,
  `src/modules/company-config/ui/copy.ts`, `src/modules/listings/ui/save-view-buttons.tsx`
- Test: `tests/ap-0312/dong-tu-nut.test.tsx`

**Interfaces:** The test reads the Hỏi-3 answer from `_acceptance/ap-quyet-dinh-thiet-ke-0312/decisions.jsonl`: the line
with `stage: "gate1"`, `answers: "Hỏi-3"`, `decided_by` set; parses the four «…»/«…» pairs from its `decision`.

- [ ] Step 1: Write the test: render the 4 dialogs, read trigger and submit text from the DOM, compare with the parsed
      answer, first words differ in all 4, `toHaveLength(4)`, write `.acceptance-runs/ap-quyet-dinh-thiet-ke-0312/chu-nut-dom.json`.
      Red cases of E5.
- [ ] Step 2: `chay.sh E5` → FAIL `opener and commit share «Thêm» in AddCompanyLabel`.
- [ ] Step 3: Change labels, `make gen`, wire the commit labels in the dialogs.
- [ ] Step 4: `chay.sh E5` → PASS; `make check`; commit `feat(copy): give opener and commit buttons different verbs`.

Serves E5, E6 (four screenshots in `evidence/sau/nut-*.png`, taken in Task 9).

### Task 5: Focus after removing a row (AC-6) — independent: false (fee-part after Task 2)

**Files:**

- Modify: `src/components/candidate/row-actions.tsx` (the shared «…» remove path) and/or
  `src/components/candidate/data-region.tsx`, `src/modules/company-config/ui/fee-part.tsx`,
  `src/modules/listings/ui/saved-view-menu.tsx`
- Test: `tests/ap-0312/tieu-diem-sau-go.test.tsx`; case «tieu diem sau go» in `tests/e2e-db/ap-0312.spec.ts`

**Interfaces:** New `src/components/candidate/focus-after-remove.ts`:
`rememberFocus(container: HTMLElement, rowKey: string): FocusMemo` (row index + `data-col` of the active cell) and
`restoreFocus(container: HTMLElement, memo: FocusMemo, heading: HTMLElement | null): void` — called after the list has
re-rendered (next row same `data-col`; last → previous row; none → region heading). On a refused remove, focus stays.

- [ ] Step 1: Write the 9-cell matrix (3 lists × middle/last/only) + Review Focus 4 (refused remove). Red case of E8.
- [ ] Step 2: `chay.sh E8` → FAIL `focus fell to body after removing the middle row of DataRegion`.
- [ ] Step 3: Implement and call from the three lists.
- [ ] Step 4: Write E17 (1024, 1440, CompanyAdmin, three labels made through `/api/v1`, wait for the remove response and
      the reload, 6 cells).
- [ ] Step 5: `chay.sh E8`, `chay.sh E17` → PASS; `make check`; commit `feat(lists): keep focus in the list after removing a row`.

Serves E8, E17.

### Task 6: Phone bottom bar and × on the phone sheet (AC-7, AC-8) — independent: false (labels)

**Files:**

- Create: `src/components/templates/app-shell/bottom-bar.tsx`
- Modify: `src/components/templates/app-shell.tsx` (mount under 768 px; bottom padding of the content; × in
  `SidebarHeader` with `md:hidden`, accessible name «Đóng»), `src/components/templates/nav-items.ts`,
  `src/components/candidate/record-panel.tsx` (signal that a record is open full screen), `ontology/labels.yaml`
- Test: `tests/e2e/thanh-duoi.spec.ts` (cases «thanh duoi», «x tren tam»)

**Interfaces:** `bottomBarItems(items: NavItem[], roles: Role[], permitted: Set<string>): NavItem[]` in `nav-items.ts`
— `visibleNav(...)` then keep only Today, Inventory, Sent, in that order (max 5 with Tài khoản). `<BottomBar />` renders
`<nav aria-label=…>` with those links (icon + short name, `aria-current="page"` via `isCurrent`) and a «Tài khoản»
button opening the existing account menu (`nav-menu.tsx`). Hidden when the record panel is full screen on phone
(`data-record-full` on `<body>` set by `RecordPanel`) and inside `HiddenInFocus`. The new file gets its row in the
block table of `design/component-registry.json` flow (rule 1q) — run `make design-components`.

- [ ] Step 1: Write «thanh duoi» per E9: 360 and 768, the hand-written role matrix from Hỏi-1 (four roles + a role that
      opens only Bảng hàng), bottom edge ≤ 1 px from viewport, ≥ 44 px, open/close record hides/shows, last card not
      covered, none at 768, axe light and dark; Review Focus 5. Write «x tren tam» per E10. Red cases of E9/E10.
- [ ] Step 2: `chay.sh E9`, `chay.sh E10` → FAIL.
- [ ] Step 3: Implement per Interfaces.
- [ ] Step 4: `chay.sh E9`, `chay.sh E10` → PASS; `make e2e` green at four widths; `make check`; commit
      `feat(app-shell): add the phone bottom bar and a close button on the phone sheet`.

Serves E9, E10, E11 (frames incl. the red frame `evidence/pha/thanh-duoi-che-ho-so-360.png`).

### Task 7: Icon sizes (AC-10, Hỏi-2) — independent: false (design ledger)

**Files:**

- Modify: any `src/**/*.tsx` outside vendor folders drawing an icon at a size other than 14/16 px; `design/decisions.yaml`
  (new row `icon-sizes`: 14 px and 16 px, exception = the 13 px sort arrow of the ReUI grid column header, note citing
  the owner's answer `d-20261203T030508Z-32`)
- Test: `tests/e2e/co-bieu-tuong.spec.ts`

- [ ] Step 1: Write the spec per E19 (1440, Bảng hàng with record 0905 open and hover on Giá chào; every visible
      `svg.lucide` height 14 or 16 ± 0.5 except inside `[data-slot=data-grid-column-header]`; prints count, needs > 150;
      ledger row present). Red case of E19.
- [ ] Step 2: `chay.sh E19` → FAIL on any off-size icon or missing row.
- [ ] Step 3: Fix the off-size icons; add the ledger row.
- [ ] Step 4: `chay.sh E19` → PASS; `make check`; commit `feat(design): hold icons at 14 and 16 px`.

Serves E19.

### Task 8: Phone toolbar buttons match (AC-11) — independent: true

**Files:**

- Modify: `src/components/candidate/phone-list.tsx` (provide `PhoneToolbarContext` = true inside
  `[data-slot=phone-actions]`, add `data-slot="phone-toolbar"` on the row), `src/modules/listings/ui/save-view-buttons.tsx`
  (read the context: secondary buttons `variant="ghost" size="lg"` like «Lọc»; «Lưu thay đổi» stays default/primary)
- Test: `tests/e2e/hang-cong-cu-dien-thoai.spec.ts`

- [ ] Step 1: Write the spec per E20 (360 light and dark, 2 states, 3 and 5 buttons, 44 px, same font-size,
      transparent border and background for non-primary, primary background = `--primary`, no frame touching the row's
      bottom line). Red case of E20.
- [ ] Step 2: `chay.sh E20` → FAIL `Lưu góc nhìn is outlined while Lọc is not`.
- [ ] Step 3: Implement.
- [ ] Step 4: `chay.sh E20` → PASS; `make check`; commit `fix(listings): match the save view button to the phone toolbar`.

Serves E20.

### Task 9: Ledger, behaviours, evidence frames (AC-9) — independent: false (last)

**Files:**

- Modify: `design/decisions.yaml` (the 8 rows: replace "not yet applied" by the test that holds each — Task 1..6
  files), `design/behaviors.md` (row `mobile-navigation`: the bottom bar), `DESIGN.md` if drawn from them
- Create: `_acceptance/ap-quyet-dinh-thiet-ke-0312/evidence/sau/*.png`, `evidence/truoc/*.png`,
  `evidence/pha/thanh-duoi-che-ho-so-360.png`, `evidence/sau/nut-*.png` (4 dialogs)

- [ ] Step 1: `chay.sh E12` → FAIL `color-roles-status still says not yet applied`.
- [ ] Step 2: Update the 8 notes and `behaviors.md`; `make derived` if a drawn file changes.
- [ ] Step 3: `chay.sh E12` → PASS.
- [ ] Step 4: Capture before frames from `main` and after frames from the branch at 360 and 1440 (dev server 3491,
      scratchpad `cap.mjs`); the red frame with the bar forced visible over the full-screen record.
- [ ] Step 5: Run the design floor end of S3 (`design-floor-s3.mjs --slug ap-quyet-dinh-thiet-ke-0312`), `make check`,
      `make e2e`; commit `docs(design): mark the eight decisions applied, each with the test that holds it`.

Serves E12, E13, E14, E15, E16, E6 and E11 frames.

## Order

1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9. Tasks 1 and 8 touch no file of the others and may run in parallel with them.

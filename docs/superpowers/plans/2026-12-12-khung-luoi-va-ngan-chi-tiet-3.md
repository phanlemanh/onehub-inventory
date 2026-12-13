# VP10-3 grid frame, phone card, busy saves and listings — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (feature-loop S3 runs it in the main loop, in order). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build what the owner approved for row VP10-3 — D1 (one frame, toolbar order, count once, taller grid), D2 (own
12 px scroll track and right-edge fade), D4 (phone card without the grey tile), (e) busy save buttons, Hỏi-8 (Căn always
pinned), Hỏi-9 (phone save-view row), «Các lần chào» one line from 360 — with the scope-gate answers Hỏi-1 (a), Hỏi-3 (a),
Hỏi-4 (a).

**Architecture:** D1, D2 and Hỏi-8 change the shared grid template `DataRegion` once, so every grid screen (Bảng hàng, Đã
gửi, Liên hệ) follows; nothing in `src/components/ui` or `src/components/reui` is edited. D4 and Hỏi-9 change the phone
card and phone list; (e) changes the words and the `disabled` state of eight save buttons. The clickable build of the scope
gate (`src/app/(app)/proto/khung-luoi-va-ngan-chi-tiet-3/proto.css`) is the visual reference: its rules move into the real
components and the proto keeps only its panel.

**Tech Stack:** Next.js 16, React 19, Tailwind 4, shadcn on Base UI, ReUI data grid (TanStack Table), Vitest, Playwright.

**Spec:** `_acceptance/khung-luoi-va-ngan-chi-tiet-3/contract.md` (approved 2026-12-12), `evals.yaml`, `design.md`,
`design-pass.md`.

## Global Constraints

- Never edit `src/components/ui/**` or `src/components/reui/**`.
- Never touch `call-mode-rules.ts`, `compare-tab.tsx`, `floor-field.tsx`, `design/screens/*.yaml`, `.env*`.
- `src/app/globals.css`: add only, never change an existing token value; a touch gets one `decisions.jsonl` line.
- Words from `label()` / the module's copy file; no hex, no off-scale arbitrary value (`shadcn/no-arbitrary-values`,
  `onehub-ui/no-off-scale-spacing`).
- Busy words are exactly «Đang lưu…» (one-character ellipsis U+2026).
- Test titles carry the eval prefixes `chay.sh` greps: «AC-1 · », «AC-2 · », «AC-3 · », «AC-4 · », «AC-6 · », «AC-8 · » in
  `tests/e2e/khung-luoi-3.spec.ts`; «AC-5 · », «AC-7 · » in `tests/e2e-db/khung-luoi-3.spec.ts`; «busy words», «behaviors
  rows» in `tests/khung-luoi-3.test.tsx`. Each matrix is written out and the test asserts its own case count.
- Every new measure is born red then green on the same fixture (MEASURE-BIRTH-CLAUSE): the run log of each task records
  the break-test.
- Browser runs (`make e2e`, Playwright) and full `make check` only after the batch supervisor says «máy rảnh».

## Review Focus

1. Grouped view («Nhóm theo Toà» on): the new frame, track and fade still hold — AC-3 case added on a grouped grid.
2. Record panel floating or pinned: toolbar keeps its order icon-only and full screen stays rightmost — AC-2 matrix has it.
3. Full screen: footer count once and the grid reaches 16 px from the bottom — AC-1 adds a full-screen case at 1440.
4. A save that fails: the button returns to its words and is enabled again — AC-5 error leg per button.
5. Keyboard: the icon-only full-screen button keeps focus after toggling and shows its hint on focus — AC-2 step.

---

### Task 1: D1 — one frame, no visible title, count once, toolbar order, taller grid

**Files:**

- Modify: `src/components/candidate/data-region.tsx` (frame block near the end of `DataRegion`, `sheetTools`,
  `REGION_HEIGHTS`), `src/components/candidate/region-header.tsx`
- Test: `tests/e2e/khung-luoi-3.spec.ts` («AC-1 · one frame», «AC-2 · toolbar order»)

**Interfaces:**

- Produces: `RegionTitle` renders `<h2 className="sr-only">`; `[data-slot=data-region]` gets `aria-labelledby` its title.
  `RegionToolbar` gains `trailing?: ReactNode` rendered after `action`; desktop passes `showCount={false}`.
  Toolbar DOM order: `group-toggle`, `columns-toggle`, `region-action` (`ml-auto`), `full-screen-toggle`.

- [ ] Write «AC-1 · one frame» (24 cases: inventory, sent, contacts × 360, 414, 1024, 1440 × light, dark; no visible
      heading in the region, exactly one sr-only heading naming it; one element of the region draws the frame border;
      count once — footer at ≥1024, phone toolbar at 360/414; at 1024×768 and 1440×900 region bottom 16 px ±1 from the viewport
      bottom and scroll area ≥ main + 32 px, main's heights pinned as constants measured on `f1a80b3e`) and
      «AC-2 · toolbar order» (12 cases as E2 says; full screen icon-only, accessible name and tooltip «Toàn màn hình», after
      click «Thoát toàn màn hình»).
- [ ] Run: `bash _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh E1` and `… E2` — expect FAIL (two frames, count
      twice, full screen first).
- [ ] Implement: drop `Frame`/`FrameHeader` around the desktop body, keep one bordered panel (`FramePanel` look) holding
      toolbar, grid and footer; `RegionTitle` sr-only; full-screen button moves to `trailing`, label span `sr-only` always,
      wrapped in the store `Tooltip`; `--region-height` and `--region-full-height` grow by the removed header and frame
      (proto measured +4.3125rem at 1440); `showCount={false}` on desktop.
- [ ] Run E1, E2 — PASS; break-test: restore the second frame in a copy → E1 red with «one frame» message.
- [ ] Commit `feat(grid): one frame and toolbar order of row VP10-3 (D1)`.

### Task 2: D2 — own scroll track and right-edge fade

**Files:**

- Modify: `src/components/candidate/data-region.tsx` (wrapper around `DataGridScrollArea`); `src/app/globals.css` only if a
  utility is missing (add only)
- Test: `tests/e2e/khung-luoi-3.spec.ts` («AC-3 · scroll track»)

**Interfaces:**

- Produces: `[data-slot=data-region-scroll-fade]` (`pointer-events-none`, `aria-hidden`), shown while
  `scrollLeft + clientWidth < scrollWidth - 1`; viewport gets bottom padding equal to the track.

- [ ] Write «AC-3 · scroll track» (36 cases + one grouped case: track 12 px ±1, last row bottom ≤ track top, fade present
      and not hit-testable; scrolled to end → no fade; all columns fit → no track, no fade).
- [ ] Run E3 — FAIL.
- [ ] Implement: set `--data-grid-scrollbar-size: 0.75rem` on the wrapper, viewport `pb-3`, track `bg-muted`; fade is an
      absolutely placed `bg-linear-to-l from-background` strip `w-10`, visibility from a scroll listener on the viewport.
- [ ] Run E3 — PASS; break-test: remove the viewport padding → «track covers the last row» red.
- [ ] Commit `feat(grid): scroll track and edge fade of row VP10-3 (D2)`.

### Task 3: Hỏi-8 — Căn always pinned

**Files:**

- Modify: `src/components/candidate/data-region.tsx` (header renderer of the first field)
- Test: `tests/e2e/khung-luoi-3.spec.ts` («AC-6 · Căn stays pinned»)

**Interfaces:**

- Produces: `pinLocked(column)` in `data-region.tsx`: a cached `Proxy` of the TanStack column whose `getCanPin()` returns
  false, passed to `DataGridColumnHeader` for the first field only — the vendor menu loses its pin items and «Bỏ ghim»
  while the table (which reads the real column) keeps the sticky pin.

- [ ] Write «AC-6 · Căn stays pinned» (8 cases: 360, 414, 1024, 1440 × panel closed, pinned; Căn header `data-pinned=start`
      right after row number; its menu has no «Ghim bên trái»/«Ghim bên phải»; Toà's menu has «Ghim bên trái» ticked and
      unpins).
- [ ] Run E7 — FAIL.
- [ ] Implement `pinLocked`, cache in a `WeakMap` so the header keeps one object per column.
- [ ] Run E7 — PASS; break-test: pass the real column → red «Căn menu offers pinning».
- [ ] Commit `feat(grid): Căn column always pinned (Hỏi-8)`.

### Task 4: D4 — phone card without the grey tile

**Files:**

- Modify: `src/modules/listings/ui/listing-record.tsx` (`ListingCard`), `src/components/candidate/phone-list.tsx` (pick
  box), `src/modules/listings/ui/inventory-grid.tsx` only if the card's props change
- Test: `tests/e2e/khung-luoi-3.spec.ts` («AC-4 · phone card»)

**Interfaces:**

- Produces: card without photo has no `[data-slot=building-tile]`; line 1 = unit code, status chip, price (`ml-auto`,
  right-aligned); line 2 = «<toà> · <dự án>» one line `truncate`; with row picking, a 44×44 `phone-card-select` holding only
  the tick at top-left (Hỏi-1 (a)); a card with a photo keeps its photo as the pick box.

- [ ] Write «AC-4 · phone card» (6 cases: 320, 360, 414 × light, dark, ≥5 cards, plus `?sample=edge` photo card and the
      BuyerAgent pick case).
- [ ] Run E4 — FAIL.
- [ ] Implement from `proto.css` D4 and Hỏi-1 (a) rules, in Tailwind classes on the card.
- [ ] Run E4 — PASS; break-test: put the tile back → «still shows the building tile».
- [ ] Commit `feat(listings): phone card of row VP10-3 (D4)`.

### Task 5: Hỏi-9 — the phone's save-view row

**Files:**

- Modify: `src/components/candidate/phone-list.tsx`, `src/modules/listings/ui/save-view-buttons.tsx`
- Test: `tests/e2e-db/khung-luoi-3.spec.ts` («AC-7 · two save buttons row»)

**Interfaces:**

- Produces: `[data-slot=save-view-row]` under the phone toolbar, only while an open view has unsaved changes, holding
  «Lưu thay đổi» then «Lưu thành mới», each `min-h-11 min-w-11`; the toolbar keeps «Thêm góc nhìn» otherwise.

- [ ] Write «AC-7 · two save buttons row» (6 cases: 360, 414 × filter, sort, hide column).
- [ ] Run E8 — FAIL.
- [ ] Implement: `SaveViewButtons` gets a `place: "toolbar" | "row"` prop; the phone list renders the row slot.
- [ ] Run E8 — PASS; break-test: render the two buttons in the toolbar → red.
- [ ] Commit `feat(listings): phone save-view row (Hỏi-9)`.

### Task 6: (e) — busy save buttons

**Files:**

- Modify: `src/modules/listings/ui/record-copy.ts` (`detailsBusy`), `record-parts/call-copy.ts` (`busy`),
  `record-parts/call-result.tsx`, `record-parts/quick-edit.tsx`, `listing-cell-edit.tsx`, `report-unit-error.tsx`,
  `src/app/(app)/settings/members/copy.ts`, `src/modules/company-config/ui/copy.ts`
- Test: `tests/khung-luoi-3.test.tsx` («busy words»), `tests/e2e-db/khung-luoi-3.spec.ts` («AC-5 · busy save»)

**Interfaces:**

- Produces: every save button: `disabled` and «Đang lưu…» while its write is pending; one write per press.

- [ ] Write «busy words» (scan > 100 files under `src/` minus ui/reui: no «Đang lưu» without «…», no «Đang lưu...», no
      «Đang đổi» on a save button) and «AC-5 · busy save» (14 buttons × 1440, 360, a held write via route interception, then
      success and error legs).
- [ ] Run E6, E5 — FAIL.
- [ ] Implement the eight fixes from the design table.
- [ ] Run E6, E5 — PASS; break-test: drop «…» from one copy → «busy words» red naming the file.
- [ ] Commit `fix(listings): busy words and state of every save button (e)`.

### Task 7: «Các lần chào» one line from 360

**Files:**

- Modify: `src/modules/listings/ui/listing-record-full.tsx`
- Test: `tests/e2e/khung-luoi-3.spec.ts` («AC-8 · listings one line»)

- [ ] Write «AC-8 · listings one line» (10 cases: 320, 360, 414, 1024, 1440 × light, dark on the three-listing record of
      `?sample=edge`; from 360 one line each; at 320 two equal lines, heights within 1 px).
- [ ] Run E9 — FAIL at 414.
- [ ] Implement: one-line row from `min-[22.5rem]:` with `truncate` on the price · date part; two-line grid below.
- [ ] Run E9 — PASS; break-test: force wrap → «is one line at 414» red.
- [ ] Commit `feat(listings): listings one line from 360`.

### Task 8: behaviors ledger and the button keeper

**Files:**

- Modify: `design/behaviors.md` («Mười luật nút»: (e), Hỏi-8, Hỏi-9 «đã dựng ở lát 3»; one D1/D2/D4 row dated 2026-11-27
  with the owner's words), proto folder (drop the CSS intent layer now in the real code)
- Test: `tests/khung-luoi-3.test.tsx` («behaviors rows»), `tests/e2e/may-giu-nut.spec.ts` (unchanged, must stay green)

- [ ] Write «behaviors rows»; run E10 — FAIL.
- [ ] Edit `design/behaviors.md`; run E10 — PASS (keeper green with no new `nut_ngoai_le` for inventory).
- [ ] Commit `docs(design): button rules built in row VP10-3`.

All tasks touch shared files (`data-region.tsx`, `phone-list.tsx`, the three test files): `independent: false`, run in
order.

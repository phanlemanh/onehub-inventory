# One toolbar for every grid (BH-7): plan

> Runs task by task in the lane's main session (superpowers:executing-plans); every task leans on the one before it.

**Goal:** every grid of the app has the same one-line toolbar, filters left and «Hiển thị» then full screen right, and every grid's
columns can be dragged.

**Architecture:** the shared frame `DataRegion` loses its second toolbar layout, so each grid follows without its own code. Each grid
then names itself (`resizeName`) to turn on the column edges BH-5 built. A unit test reads `src/` and goes red for a grid left out.

**Spec:** `_acceptance/luoi-mot-kieu-dong-cong-cu/` (`contract.md`, `design.md`, `evals.yaml`), signed 2026-12-19, T2.

**Starts when:** the supervisor says BH-5 (#378) is in `main`. Read for this plan: BH-5 at `08ecd129`, `main` at `b09b79fc`.

## Global constraints

- Words come from `GRID_COPY` and `ontology/labels.yaml`; nothing in `src/components/ui` or `src/components/reui` is edited.
- The phone's Bảng hàng (cards) stays as it is. No grid's rows area gets lower; no page scrolls one pixel more.
- No old test is deleted or loosened: `expect(` per changed file stays or grows. Red directions pin their message.
- Screen tests that measure widths also run on Chromium Linux before the push (shared notes, `H-bai-do-be-rong-tren-chromium-linux.md`).
- Each code commit: `/verify`, then the whole `make test`. Browser, database and full-suite runs hold `duong-nen`.

## Màn cùng khối (from the signed contract, with the file each one lives in)

| Grid                                                              | Address            | File                                             | Change                                                        |
| ----------------------------------------------------------------- | ------------------ | ------------------------------------------------ | ------------------------------------------------------------- |
| Bảng hàng                                                         | `/inventory`       | `src/modules/listings/ui/inventory-grid.tsx`     | «Thêm căn» in full screen; edges already on (`inventory`)     |
| Bảng hàng, phone                                                  | `/inventory`       | `src/components/candidate/phone-list.tsx`        | none: cards have no columns                                   |
| Liên hệ                                                           | `/contacts`        | `src/modules/contacts/ui/contacts-grid.tsx`      | toolbar, no icon on the main button (both places), `contacts` |
| Đã gửi                                                            | `/sent`            | `src/modules/sharing/ui/sent-grid.tsx`           | toolbar, «Gửi căn» at `sm` and in full screen, `sent`         |
| Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Mẫu nhập | `/settings/<part>` | `src/modules/company-config/ui/layer-screen.tsx` | toolbar, `layer-<part>`                                       |
| Waiting frame of Nạp tệp                                          | `/nhap-tep`        | `src/modules/imports/ui/import-wizard.tsx`       | none: it has no rows, so no toolbar                           |

Five more uses stand under `src/app/(app)/proto/`: test pages, not grids of the product. The check leaves that folder out, as BH-5's does.

## Review focus

1. A column dragged in Nhãn riêng, then Trường riêng opened: its columns stand as before. One component draws all five parts, so this is
   where a shared name would leak (Task 3).
2. Full screen on Đã gửi as a role that may not send: no «Gửi căn» in either place (Task 2).
3. A filter that leaves no row: «Hiển thị» stays, so a hidden column can come back (Task 1).
4. Keyboard users of the seven grids meet one more Tab stop per column; the tests that count presses on them still reach the body (Task 3).
5. Two columns dragged, then rows grouped: the table still fits when there is room (Task 6).

### Task 0: Base

- [ ] Merge `origin/main` (never rebase). In `data-region.tsx` and `display-menu.tsx` take main's side: the draft commits `afe48540`,
      `1bb9c11d`, `a008e098` were for pictures and are written again below.
- [ ] Run the baseline `duong-nen.mjs --slug luoi-mot-kieu-dong-cong-cu` in the background, and take the «before» pictures of E11 on main.
- [ ] Scan again for the old buttons and for the tests of each screen (the two lists at the end of this plan are from `b09b79fc`).
- [ ] Commit the merge.

### Task 1: One layout in the frame

**Files:** modify `src/components/candidate/data-region.tsx`, `display-menu.tsx`, `region-header.tsx`, `grid-copy.ts`; create
`tests/luoi-mot-kieu.test.tsx`; change `tests/display-menu.test.tsx`, `grid-sheet.test.tsx`, `grid-saved-view.test.tsx`, `grid.test.tsx`,
`thue-phi-cot-an.test.tsx`, `behavior.test.tsx`. **Serves:** E2, E8 (b, c), E9.

**Produces:** `DisplayMenu` takes `besideViews: boolean` next to BH-5's `resetWidths`; `RegionToolbar` no longer takes `tools` or
`trailing`; `GRID_COPY.sheet.columns` is gone.

- [ ] Write E8 part (c): render `DataRegion` four ways (with and without `toolbarFilter`, with and without `groupBy`), read the slots of
      `region-toolbar` in order, and want `display-menu`, `full-screen-toggle` last in all four. Red today:
      `layout differs without a left filter`.
- [ ] Write E8 part (b): no file outside `src/components/reui` imports `DataGridColumnVisibility`, sets `columns-toggle`, or has a button
      named «Cột»; only `data-region.tsx` places `DisplayMenu`. Red today: `separate column button in data-region.tsx`.
- [ ] Always draw the one-line toolbar: `toolbarFilter?.node` in an `mr-auto` box, the head action, the group (views, «Hiển thị»), full
      screen. Drop `sheetTools`, `FLOAT_LABEL` and the second branch. Keep BH-5's `resetWidths` on `DisplayMenu` for every grid.
- [ ] «Hiển thị» loses its words only beside an open record, or in a narrow box when `besideViews`. Wrap the group in
      `TouchTarget spill` (44 px on a phone).
- [ ] Give every grid the top line: `-mt-px border-t` without the `toolbarFilter` condition. The negative margin keeps the rows area.
- [ ] Change the six old tests as the table in `design.md` says. `behavior.test.tsx` looks for the action in its new place, and its break
      case must go red again. Add the case «a filter that leaves no row keeps «Hiển thị»».
- [ ] `make test`, `/verify`, commit.

### Task 2: The main button, one look and two places

**Files:** `src/modules/contacts/ui/contacts-grid.tsx`, `src/app/(app)/sent/page.tsx`, `src/modules/sharing/ui/sent-grid.tsx`,
`src/app/(app)/inventory/page.tsx`, `src/modules/listings/ui/inventory-grid.tsx`. **Serves:** E5, E6.

**Produces:** `SentGrid` and `InventoryGrid` take `headAction?: ReactNode` and hand it to `DataRegion`, as Liên hệ and Cài đặt do.

- [ ] Write `tests/e2e/luoi-mot-kieu.spec.ts` «AC-6 · record and full screen» on `/inventory`, `/contacts`, `/sent` at 1024 and 1440. The
      settings part runs in the e2e-db file (Task 4). Red today: `/inventory: no head action in full screen`.
- [ ] Drop the plus icon of `CreateContactButton` (head and empty state); «Gửi căn» gets `size="sm"`.
- [ ] Build the head button once in each page and pass the same node to the page head and to the grid, so one condition (role,
      `canSend`, import or add) decides both. Bảng hàng passes `InventoryHeadAction`.
- [ ] Run the spec, `make test`, `/verify`, commit.

### Task 3: Edges on the seven grids

**Files:** `contacts-grid.tsx`, `sent-grid.tsx`, `layer-screen.tsx`; `tests/luoi-mot-kieu.test.tsx`; `tests/e2e/bang-hang-keo-gian-cot.spec.ts`.
**Serves:** E8 (a), E10.

- [ ] Write E8 part (a): every file in `src/` (tests and `proto/` left out) that draws `<DataRegion` is declared in one list, with its
      address and its name, or the reason it has no rows. Settings parts come from `LAYER_PARTS`. Pinned: `grid not declared: <file>`,
      `grid cannot resize: <grid>`, `resize name used twice: <name>`, `no grid found in src`.
- [ ] Add `resizeName="contacts"`, `resizeName="sent"` and ``resizeName={`layer-${part}`}``. BH-5's reader accepts this template form.
- [ ] BH-5's case «no edge on a phone, nor on a table that names none» walks `/sent` and `/contacts` and goes red, as `design.md`
      foretold. Keep its phone half and the «kept for another table moves nothing» half; move «names none has no edge» to
      `tests/column-resize-shared.test.tsx`, which already draws such a table. The number of `expect(` does not drop.
- [ ] Walk the Tab tests that stand on these screens (last list, «Tab»). Where one counts presses, add one per shown column and want every
      edge met, as BH-5 did in `sheet.spec.ts`.
- [ ] `make test`, `/verify`, commit.

### Task 4: Proof in the browser

**Files:** create `tests/e2e-db/luoi-mot-kieu.spec.ts`, `_acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh`. **Serves:** E1–E5, E7, E10, E11.

- [ ] One list of grids, the one E8 compares with the code. The spec seeds a row for each and fails when a grid has none.
- [ ] Write the cases AC-1, AC-2, AC-3, AC-4, AC-5, AC-7, AC-10 with the pinned messages of `evals.yaml`, and the settings half of AC-6.
- [ ] **Widths with nothing dragged (AC-10) are not written into the test as pixels.** A grid character is 9.00 px on Linux and 8.93 on
      macOS, so such numbers hold on one machine only. `chay.sh E10` measures main and the branch in one run, as BH-5's E7 does
      (`BH5_GHI`, `BH5_MAIN`). Heights (AC-4) do not follow the font and stay pinned. This changes how E10 is measured, not what it
      asks: correct `evals.yaml` before the first grading round, with a ledger line for the Evidence gate card.
- [ ] Run on this machine, then on Chromium Linux. Take the «after» pictures of E11. Commit.

### Task 5: The written rules and the old words

**Files:** `design/behaviors.md`, `design/screens.yaml`, `design/decisions.yaml`, `wiki/decisions/0024-*.md`, `docs/van-hanh/dua-ban-len.md`,
`tests/e2e/khung-luoi-3.spec.ts`, `lien-he.spec.ts`, `loc-loi-thuong.spec.ts`, `ho-so-can.spec.ts`,
`bang-hang-mot-dong-cong-cu.spec.ts`. **Serves:** E9.

- [ ] Put the principle and the three rewritten lines in `design/behaviors.md`, word for word from `design.md`. «Bề rộng cột» drops BH-5's
      «only Bảng hàng».
- [ ] `khung-luoi-3`: one order for the three screens; its 467 and 614 px floors stay. `lien-he`: «Cột» leaves the list of controls under
      44 px, and the reader learns the spilled target; red when the target is taken away.
- [ ] Write `chay.sh E9` with its exemption list; an exemption that matches no line is red too.
- [ ] `make log`, the wiki page, `make check`, commit.

### Task 6: A table that outgrows the grid after grouping. Needs the owner's word first.

**Not in the signed scope** (OOS-6 leaves the shared drag to BH-5). BH-5's fourth round sends it here as Ngoài-2, «mở hợp đồng mới», and
Ngoài-3 to Ngoài-6, four loose checks. The owner answers them when signing BH-5. If the answer is «mở hợp đồng mới», this row gets AC-11 and
E13 and the owner approves that one addition; otherwise this task is dropped.

**What happens** (run again on a copy of `column-sizes.ts` at `08ecd129`): drag two columns so that the table fills the grid, then
group by Toà. Toà's own width grows by 4 characters (36 px in normal rows) for the open-close button. `asLeft` still draws the undragged
columns at the widths they had when the edge was let go, so the table is 44 px too wide in a 1,300 px grid with room to spare.
`asLeft` starts afresh only when the table comes out too narrow, never when it comes out too wide.

**Fix:** `src/components/candidate/column-sizes.ts` only.

- `takeEdge` also keeps the key `=>` with the value 1 when the table already outgrew the grid as the edge was let go.
- `asLeft`, when the table is more than 0.5 px too wide and `=>` is not kept, takes the excess out of the undragged scrolling columns, in
  proportion to what each stands over its own width, and never under that width.

Tried on the copy with 672 pairs of drags in four grid widths: 174 layouts overflowed after grouping before, 69 after. In those 69 the
columns do not fit at their own widths either, so scrolling is right. BH-5's 31 tests of the rule stay green. Ungrouping gives the
earlier widths back, because nothing kept is changed.

- [ ] `tests/column-resize.test.ts`: «grouping takes its room from the undragged columns». Columns 40, 120, 90, 160, 90, 110, 110, 140 px, the
      first three frozen, each at least the smaller of its width and 70 px, in 1,300 px; `area` −40, then `code` −40; Toà 90 → 126. Want a total of 1,300 and `area`, `code` unchanged.
      Red today: `the table runs 44 px past the grid`.
- [ ] `tests/column-resize-invariant.test.ts`: the walk also grows an automatic width after the drags. Rule: the table is wider than the
      grid only when no undragged scrolling column stands over its own width, or it was wider before.
- [ ] Make the change. `checkStored` in BH-5's browser test accepts `=>` as a name; it still refuses any other name that is no column.
- [ ] Browser case on `/inventory` at 1440 with columns hidden until they fit: drag two, tick «Nhóm theo Toà», no sideways scroll.
- [ ] Tighten the four checks: the edge test of a column pinned right names the edges it did not measure; `checkTook` and `walkAll(plain)`
      ask for their own message; «reads nobody's widths» gets a table that does read them and goes red.
- [ ] `make test`, `/verify`, commit.

### Task 7: Before the push

- [ ] `make check`, `npm run build`, then both lists below on this machine and the marked ones on Chromium Linux.
- [ ] Stale-record check over every record the branch carries. Ask the supervisor for the grading turn.

## Old tests to run, by screen

**L** = measures boxes, so it also runs on Chromium Linux. Numbers in brackets are the box readings found in the file.

| Screen                          | `tests/e2e`                                                                                                                                                                                                                                                    | `tests/e2e-db`                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Liên hệ                         | **L** `khung-luoi-3` (65), `lien-he` (15), `sua-go-xoa-du-lieu` (13), `so-chu-nha` (10); `nut-do-du-tuong-phan`                                                                                                                                                | **L** `bang-hang-cot-trai-gap` (13), `khung-luoi-3` (13), `dong-hop-xoa` (5), `sua-go-xoa-du-lieu` (5), `xoa-du-lieu-khong-sot` (3), `cot-trai-mot-kieu` (2), `lien-he` (1); `so-chu-nha` |
| Đã gửi                          | **L** `khung-luoi-3` (65), `sheet` (41), `app-shell` (24), `khung-luoi-nut` (15), `luoi-cao-het-man` (9), `ghim-ngan` (8), `screens/open-cell-truncate` (8), `gui-link` (5), `frame` (2), `chuan-hoa-sua-o` (2); `screens/sent`, `vung-yen`, `vung-da-hydrate` | **L** `mot-cho-cai-dat` (3); `gui-link`                                                                                                                                                   |
| Cài đặt, five parts             | none by name                                                                                                                                                                                                                                                   | **L** `khuon-tao-moi` (4), `vp13` (4), `mot-cho-cai-dat` (3), `lop-rieng` (1); `chuan-hoa-ghi-mot-lan`                                                                                    |
| Bảng hàng                       | **L** `bang-hang-mot-dong-cong-cu`, `bang-hang-keo-gian-cot`, `screens/inventory-width`, `ho-so-can`, `loc-loi-thuong`, `the-dien-thoai`                                                                                                                       | the 22 files of `e2e-db-bang-hang.sh` in the shared notes; **L** at 1440 and 1024                                                                                                         |
| Every screen, from the register | `screens/screens`, `may-giu-nut`, `bo-nut`                                                                                                                                                                                                                     | `screens`, `vai-man`, `may-giu-nut`                                                                                                                                                       |

**Tab** (a new stop per column may reach them): `tests/e2e` `sheet`, `app-shell`, `frame`, `chuan-hoa-sua-o`; `tests/e2e-db`
`bang-hang-cot-trai-gap`, `vp13`.

## Who else is in these files

#362 (NT-C2) changes `layer-screen.tsx` and its test, #377 (DT-5) the same test: whichever is in `main` first, the other takes it in. #378 is the base. No other
open pull request touches the frame (read 2026-12-20).

**Roll back:** revert the code commits. Widths kept in a browser under the seven new names are then read by nobody.

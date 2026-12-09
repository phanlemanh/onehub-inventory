# Thêm căn trên Bảng hàng (hàng 12b) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ thêm căn trên Bảng hàng như Sheet ở máy tính: gõ mã vào dòng trống cuối bảng rồi Enter, hoặc dán khối dòng qua bước xem trước của Nạp tệp; kèm hai lỗi của hàng 12 (giá cũ quay lại, gợi ý trùng căn).

**Architecture:** `DataRegion` nhận một khe `addRow` vẽ sau mọi nhóm toà, ngoài phần ảo hoá. Mô-đun listings cấp component `AddRow` (gõ, gợi ý, Enter qua `POST /api/v1/listings`). Mô-đun imports cấp `PasteAddDialog` (xem trước, áp, hoàn tác qua các route Nạp tệp có sẵn). Trang `inventory/page.tsx` nối hai bên qua cửa công khai; listings không import imports, `architecture/modules.yaml` không đổi.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Vitest (đơn vị và `vitest.db.config.ts`), Playwright (`playwright.db.config.ts`), Postgres dãy A (`DB_LANE=a DB_PORT=5583`).

**Spec:** `docs/superpowers/specs/2026-12-08-them-can-tren-luoi-design.md`; hợp đồng `_acceptance/them-can-tren-luoi/contract.md`; phép đo `_acceptance/them-can-tren-luoi/evals.yaml`; sổ `_acceptance/them-can-tren-luoi/decisions.jsonl` (Hỏi-1…Hỏi-6 đã duyệt theo khuyến nghị, dòng -34).

## Global Constraints

- Chỉ chạm tệp trong vùng của hàng (`hang-viec.json` → `ranh_gioi` của `them-can-tren-luoi`); tệp ngoài vùng → hỏi giám sát trước (luật 31).
- `src/modules/listings/ui/use-listing-cell-edit.tsx` và `inventory-grid.tsx` chỉ sửa sau khi #232 vào main và nhánh đã lấy main; `src/app/(app)/inventory/page.tsx` chỉ sau #208, chỉ thêm đoạn nối khe.
- `src/components/candidate/record-panel.tsx`: chỉ thêm dòng.
- Không chạm `ontology/`, `db/`, `architecture/modules.yaml`, `src/components/ui`, `src/components/reui`, `src/app/api/v1/imports/**` (hạng T2).
- Nhãn chỉ qua `label()`; câu mới vào tệp copy của mô-đun; tên trong chú thích dùng tên mã (`ImportScreen`), không nhãn tiếng Việt (bài `language`).
- Thông báo kết quả qua `notifyResult`; không import `sonner` ở màn (bài `behavior-guard`).
- Thêm căn bằng Enter gửi `{unit:{upi}}` hoặc `{unit:{pendingUnitId}}`, không bao giờ `{unit:{code}}`.
- Dán: khối có tab hay xuống dòng → xem trước, kể cả một dòng; một mã đơn lẻ → điền ô như gõ. Trần 5000 dòng (`ROW_LIMIT`), ghi theo gói 200 (`BATCH_ROWS`); vượt trần → xem trước báo số dòng vượt.
- Dòng trống chỉ khi vai có `createListing` và khổ ≥ 768 px (`(min-width: 768px)`); Trưởng nhóm: Enter luôn mở bản nháp.
- Ghép cột dán theo cột lưới đang hiện, bắt đầu ở cột mã (Hỏi-5): `Listing.unitNumber` → mã; `Listing.standardStatus`, `Listing.listPrice`, cột riêng → ghi; `Listing.buildingName`, `Listing.subdivisionName`, `Unit.livingArea`, `Unit.bedroomsTotal`, `Listing.lastConfirmedAt` → bỏ, xem trước nêu cột bị bỏ cùng chữ đã dán vào nó.
- Mã lạ khi dán → «sẽ tạo căn chờ» như Nạp tệp (Hỏi-6), không luật mới.
- Mỗi phép đo mới có cặp hai chiều trên cùng dữ liệu thử: đối chứng dương xanh, ca phá đỏ với câu ghim của `evals.yaml`.
- Bài DB và e2e chạy dưới khoá `s4` của đợt, `DB_LANE=a DB_PORT=5583`, `E2E_PORT=3483`.

## Review Focus

1. Khối dán từ Sheet kết thúc bằng xuống dòng (CRLF) → dòng rỗng cuối không thành dòng «chặn»; ô có tab hay xuống dòng trong ngoặc kép → tách như `parseDataGridClipboardText`. Test ở Task 3 (`pasteBlockOf`).
2. Enter hai lần liền → đúng một `POST` (khoá khi đang gửi). Test ở Task 6.
3. Enter khi kết quả tìm còn của mã cũ (gõ nhanh) → chỉ dùng kết quả của đúng chữ đang gõ; chưa có kết quả thì coi như chưa khớp, mở bản nháp. Test ở Task 6.
4. Mã gõ có khoảng trắng đầu cuối hay khác hoa thường → tra như ô tìm mã của hàng 12 (cùng `draft-search`), không lệch. Test ở Task 6.
5. Bảng hàng đang lọc mà căn vừa thêm bị lọc ẩn → thông báo «đã thêm, đang bị lọc ẩn», không im lặng (AC-11c). Test ở Task 6 và E17.

---

> Thứ tự chạy: tuần tự 1 → 6 ngay; 7 và 9 chờ #232/#208; 8 sau 7; 10 cuối. Các task chung `tests/them-can-tren-luoi*.test.ts` nên không tách worktree song song.

### Task 1: Giá xoá trống khi «Lấy lại thông tin» không quay lại (AC-10)

`independent: false` (chung tệp test với Task 2–5) · phục vụ E13 · verify: `npx vitest run tests/them-can-tren-luoi.test.ts -t "requestOf" --coverage.enabled=false` rồi `bash _acceptance/them-can-tren-luoi/rang/chay.sh E13` (dưới khoá `s4`)

**Files:**

- Modify: `src/modules/listings/ui/record-parts/draft-submit.ts:29` (`requestOf`)
- Modify: `src/modules/listings/add-listing.ts` (đọc `listPrice` có mặt hay vắng), `src/modules/listings/create.ts:196-210` (`createListingFrom`)
- Create: `tests/them-can-tren-luoi.test.ts`, `tests/db/them-can-tren-luoi.db.test.ts` (khối `lay lai gia`), `_acceptance/them-can-tren-luoi/rang/chay.sh`

**Interfaces:**

- Produces: `requestOf(s, typed)` khi `reuse` bật luôn có khoá `listPrice` (chuỗi, có thể `""`); `NewListing` thêm `priceGiven: boolean`; `chay.sh <E>` theo khuôn `_acceptance/them-can/rang/chay.sh` (`need`, `unit`, `db`, `e2e`, khoá `/tmp/onehub-them-can-tren-luoi-khoa-$PORT`).

- [ ] **Step 1:** Viết `chay.sh` chép khuôn của `them-can`, đổi tên tệp test và khoá; ca `E1, E3, E7, E13` → `db`, ca `E2, E4–E6, E8–E12, E17, E16-chup` → `e2e`, mỗi ca một `-t`/`-g` bằng đúng tên khối trong `evals.yaml`.
- [ ] **Step 2:** Test đơn vị `requestOf`: `reuse` bật, ô giá trống → `body.listPrice === ""`; `reuse` tắt, ô giá trống → không có khoá `listPrice`.
- [ ] **Step 3:** Test DB `lay lai gia` (khuôn `tests/db/them-can.db.test.ts`: `world`, `asPerson`, `createAddListingHandlers`): căn có lần chào cũ giá `4650000000` đã đóng; thân lấy từ `requestOf` với reuse bật, giá trống → `list_price` null; giá giữ `4650000000` → `list_price = 4650000000`; ca phá A: ép `priceGiven=false` → `expect(...).toBe(null)` với thông điệp `cleared price came back: 4650000000`; ca phá B: `requestOf` bỏ khoá khi trống → cùng câu.
- [ ] **Step 4:** Chạy, thấy đỏ ở cả hai.
- [ ] **Step 5:** `requestOf`: khi `chosen?.previous` và reuse bật thì luôn gửi `listPrice: typed.listPrice ?? ""`. `add-listing.ts`: `priceGiven = body.listPrice !== undefined`; `""` → giá null. `create.ts`: `coalesce` chỉ khi `!priceGiven` (thêm tham số SQL, không đổi câu SQL khi vắng).
- [ ] **Step 6:** Chạy lại xanh; chạy `tests/db/them-can.db.test.ts` để chắc hàng 12 không đổi.
- [ ] **Step 7:** Commit `fix(listings): a price cleared on a reused offer stays empty`.

### Task 2: Gợi ý gần đúng trả mỗi căn một lần (AC-2)

`independent: false` (chung tệp test DB) · phục vụ E3 · verify: `bash _acceptance/them-can-tren-luoi/rang/chay.sh E3`

**Files:**

- Modify: `src/modules/company-config/store.ts:445` (`nearInCompany`)
- Test: `tests/db/them-can-tren-luoi.db.test.ts` (khối `goi y moi can mot lan`)

**Interfaces:**

- Produces: `nearInCompany(run, code): Promise<NearCode[]>` — mỗi cặp `(kind, id)` đúng một lần, giữ mã gần nhất.

- [ ] **Step 1:** Test DB qua `createUnitSearchHandlers`: sàn A có mã riêng `12A-05` cho căn danh mục ghi `12A.05`; `GET /api/v1/catalog/units?code=12A05X` → tập upi bằng danh sách upi (không trùng), căn ấy có mặt; mã ở ba toà → ba upi khác nhau, không căn nào chọn sẵn; đối chứng dương: mã đúng → đúng căn ấy; ca phá: bỏ gộp → thông điệp `unit <upi> returned 2 times`.
- [ ] **Step 2:** Chạy, đỏ.
- [ ] **Step 3:** `nearInCompany`: thay `select distinct kind, id, code` bằng gộp theo `(kind, id)` giữ một `code` (mã có khoảng cách gần nhất với chữ gõ; hoà thì mã riêng của sàn trước mã gốc).
- [ ] **Step 4:** Chạy xanh; chạy `tests/db/them-can.db.test.ts` khối tìm mã.
- [ ] **Step 5:** Commit `fix(company-config): near codes list each unit once`.

### Task 3: Bước xem trước dán thêm căn của Nạp tệp (AC-5, AC-6, AC-8, AC-11d)

`independent: false` (chung tệp test) · phục vụ E7, E8 (một phần), E9 (phần ghép cột), E11 (ô chọn Đầu chủ), E17d, E15 · verify: `npx vitest run tests/them-can-tren-luoi.test.ts -t "paste add" --coverage.enabled=false` rồi `bash _acceptance/them-can-tren-luoi/rang/chay.sh E7`

**Files:**

- Create: `src/modules/imports/ui/paste-add-plan.ts` (thuần), `src/modules/imports/ui/paste-add-dialog.tsx`
- Modify: `src/modules/imports/ui/index.ts` (xuất `PasteAddDialog`, kiểu `PasteColumn`), `src/modules/imports/ui/copy.ts` (câu mới)
- Test: `tests/them-can-tren-luoi.test.ts` (khối `paste add`), `tests/db/them-can-tren-luoi.db.test.ts` (khối `xem truoc dan`)

**Interfaces:**

- Consumes: `markTable`, `Choices` (`mark.ts:89`), `Target` (`targets.ts:30`), routes `POST /api/v1/imports/preview`, `POST /api/v1/imports`, `/[id]/batches`, `/[id]/undo`, `GET /api/v1/imports/list-agents`; `ROW_LIMIT`, `BATCH_ROWS`.
- Produces:
  - `type PasteColumn = { field: string; header: string; custom?: string }` — cột lưới đang hiện, từ cột mã trở đi.
  - `pasteBlockOf(text: string): string[][]` — tách như `parseDataGridClipboardText`, bỏ dòng rỗng cuối.
  - `isBlock(text: string): boolean` — có tab hay xuống dòng (sau khi bỏ một xuống dòng cuối).
  - `pasteTable(columns: readonly PasteColumn[], block: readonly string[][]): { headers: string[]; rows: string[][]; choices: Choices; skipped: { header: string; samples: string[] }[]; over: number }` — `choices.columns[i]` ghim đích theo cột (mã → `{standard:"Unit.unitNumber"}`, tình trạng, giá → `standard`, cột riêng → `{custom}`, năm cột bị bỏ → `{skip:true}`); cắt ở `ROW_LIMIT`, `over` = số dòng vượt.
  - `PasteAddDialog(props: { open: boolean; columns: readonly PasteColumn[]; block: readonly string[][]; pickAgent: boolean; onApplied: (importId: string, count: number) => void; onClose: () => void })`.

- [ ] **Step 1:** Test đơn vị `pasteBlockOf`/`isBlock`: `"A1\tx\r\nA2\tx\r\n"` → 2 dòng; `"A1\n"` → khối; `"A1"` → không khối; ô ngoặc kép có tab giữ nguyên.
- [ ] **Step 2:** Test đơn vị `pasteTable` với bảng viết trước 9 cột (8 cột `INVENTORY_FIELDS` theo thứ tự mặc định + một cột riêng kiểu chữ): đích từng cột đúng bảng của E9; `skipped` có đủ 5 cột kèm chữ đã dán; đổi chỗ giá lên trước tình trạng → giá vẫn `Listing.listPrice`; ca phá: ghép theo vị trí cố định → thông điệp `pasted column <tiêu đề> wrote <trường>`; 5005 dòng → `rows.length = 5000`, `over = 5`; ca phá: cắt không báo → `rows over the limit dropped silently`.
- [ ] **Step 3:** Test DB `xem truoc dan`: khối 7 dòng của E7 qua `pasteTable` rồi route handler thật `/api/v1/imports/preview` → 2 sẽ thêm, 1 sẽ tạo căn chờ, 4 chặn, nhãn và lý do từng dòng đúng bảng viết trước; đọc lại: số tin rao, căn chờ, lượt nạp không đổi; ca phá: đếm mã lạ vào «sẽ thêm» → `unknown code row not marked as a new pending unit`. Khối `vai khong quyen` (E1): `POST /api/v1/listings` với upi một căn mẫu và `POST /api/v1/imports` với một dòng mã, bằng Đầu khách rồi Quản trị sàn → 403 cả bốn, số tin rao và lượt nạp không đổi; đối chứng dương bằng Đầu chủ → 201 và 201; ca phá: bỏ kiểm cửa ở một handler → `role BuyerAgent wrote through <cửa>`.
- [ ] **Step 4:** Chạy, đỏ.
- [ ] **Step 5:** Viết `paste-add-plan.ts`; viết `PasteAddDialog` ghép các phần xem trước có sẵn của `ImportWizard` (đánh dấu dòng, đếm, ô chọn Đầu chủ `#chon-dau-chu` khi `pickAgent`, `ApplyBatches`, `UndoImport`) trong `Dialog`; phần vượt trần và cột bị bỏ là hai dòng câu đầu hộp; chưa ghi gì trước Áp; Áp xong gọi `onApplied`, thông báo qua `notifyResult` có Hoàn tác.
- [ ] **Step 6:** Chạy xanh; `npx eslint src/modules/imports/ui`; `make typecheck`.
- [ ] **Step 7:** Commit `feat(imports): paste-add preview dialog for the inventory add row`.

### Task 4: Khe dòng thêm của DataRegion (AC-1, AC-11a)

`independent: false` (chung tệp test) · phục vụ E2, E17a, E14 · verify: `npx vitest run src/components/candidate tests/them-can-tren-luoi.test.ts -t "add row slot" --coverage.enabled=false`

**Files:**

- Modify: `src/components/candidate/data-region.tsx` (props, vẽ khe)
- Test: `tests/them-can-tren-luoi.test.ts` (khối `add row slot`, render bằng Testing Library như các bài của `candidate`)

**Interfaces:**

- Produces: prop `addRow?: (ctx: AddRowContext) => ReactNode`, `type AddRowContext = { shownIds: ReadonlySet<string>; visibleFields: readonly FieldKey[] }` (xuất từ `data-region.tsx`); khe vẽ trong `<div data-slot="grid-add-row">` sau bảng ảo, ở trạng thái `ready`, `empty`, `no-results`; không vẽ ở `loading`, `error`, danh sách thẻ.

- [ ] **Step 1:** Test: có `addRow` và `status` `ready`/`empty`/`no-results` → đúng một `[data-slot=grid-add-row]`, sau dòng cuối của nhóm toà cuối; `loading`/`error` → 0; `ctx.visibleFields` theo thứ tự cột đang hiện (ẩn một cột → mất khỏi danh sách); `ctx.shownIds` = id các dòng sau lọc; ca phá: vẽ khe ở `loading` → `add row shown while loading`.
- [ ] **Step 2:** Chạy, đỏ.
- [ ] **Step 3:** Thêm prop; tính `shownIds` từ dòng đã `filterRows`, `visibleFields` từ thứ tự cột hiện (cùng nguồn với `getStart/Center/EndVisibleLeafColumns`); vẽ khe dưới `DataGridTableVirtual` và dưới câu trống/không kết quả.
- [ ] **Step 4:** Chạy xanh; chạy bài có sẵn của `data-region` (`npx vitest run src/components/candidate`).
- [ ] **Step 5:** Commit `feat(candidate): add-row slot under the grid groups`.

### Task 5: Bản nháp hàng 12 nhận mã điền sẵn (AC-4, AC-8)

`independent: false` (chung tệp test) · phục vụ E6, E11 · verify: `npx vitest run tests/them-can-tren-luoi.test.ts -t "draft seed" --coverage.enabled=false`

**Files:**

- Modify: `src/components/candidate/record-panel.tsx:97` (chỉ thêm dòng), `src/modules/listings/ui/record-parts/draft-unit.tsx`, `draft-unit-code.tsx`
- Test: `tests/them-can-tren-luoi.test.ts` (khối `draft seed`)

**Interfaces:**

- Produces: `draftHref(pathname: string, search: string, seed?: string): string` — có `seed` thì đặt `ma=<seed>` (`DRAFT_SEED_PARAM = "ma"`); `DraftUnit` đọc `ma` khi mở và điền `UnitCodeField`, rồi tìm như người vừa gõ (không tự chọn khi nhiều căn).

- [ ] **Step 1:** Test: `draftHref("/inventory", "?loc=1", "12A-05")` có `them=1` và `ma=12A-05`; không `seed` → không có `ma`; render `DraftUnit` với `ma` → ô mã có đúng chữ, không gợi ý nào chọn sẵn khi mã ở ba toà.
- [ ] **Step 2:** Chạy, đỏ. **Step 3:** Làm. **Step 4:** Chạy xanh + `npx vitest run src/modules/listings`.
- [ ] **Step 5:** Commit `feat(listings): the add draft takes a seeded unit code`.

### Task 6: Component dòng trống AddRow (AC-2, AC-3, AC-4, AC-11b, AC-11c)

`independent: false` (cần Task 4, Task 5) · phục vụ E4, E5, E6, E17a–c, E16 · verify: `npx vitest run tests/them-can-tren-luoi.test.ts -t "add row" --coverage.enabled=false`

**Files:**

- Create: `src/modules/listings/ui/add-row.tsx`, `src/modules/listings/ui/add-row-state.ts` (thuần), `src/modules/listings/ui/add-row-copy.ts`
- Modify: `src/modules/listings/ui/index.ts` (xuất `AddRow`) — tệp ngoài vùng: hỏi giám sát trước khi sửa
- Test: `tests/them-can-tren-luoi.test.ts` (khối `add row`)

**Interfaces:**

- Consumes: `AddRowContext` (Task 4), `draftHref(..., seed)` (Task 5), `draft-search.ts` (fetch 250 ms), `suggestionGroups`, `soleUnit` (`draft-suggest.ts`).
- Produces:
  - `nextOnEnter(s: AddRowInput): AddRowStep` với `AddRowInput = { typed: string; result: UnitSearch | null; resultFor: string; picked: FoundUnit | null; draftOnly: boolean; busy: boolean }` và `AddRowStep = { kind: "post"; unit: { upi: string } | { pendingUnitId: string } } | { kind: "draft"; seed: string } | { kind: "wait" }`.
  - `AddRow(props: { ctx: AddRowContext; draftOnly: boolean; onAdded: (listingId: string) => void; onPasteBlock: (block: string[][]) => void })`.

- [ ] **Step 1:** Test thuần `nextOnEnter`: đúng một căn → `post` với `upi` (không `code`); căn chờ → `pendingUnitId`; không khớp / nhiều toà chưa chọn / `draftOnly` → `draft` với chữ đã gõ; `busy` → `wait`; `resultFor !== typed.trim()` → `draft`; ca phá: trả `{code}` → `add row posted a bare code`.
- [ ] **Step 2:** Test render: Enter hai lần liền → một lời gọi `fetch` POST; 409 có `listingId` → câu `ADD_ROW_COPY.alreadyListed` + liên kết hồ sơ; lỗi mạng → câu lỗi, ô giữ chữ (ca phá: xoá ô → `typed code lost after a failed add`); thêm xong mà id không thuộc `ctx.shownIds` sau lần làm mới → `notifyResult` với `ADD_ROW_COPY.addedHidden(n)`; dán chữ có tab/xuống dòng → `onPasteBlock` (không đổi ô); dán một mã → ô có đúng mã.
- [ ] **Step 3:** Chạy, đỏ.
- [ ] **Step 4:** Làm: một ô `Input` mang chữ mờ `ADD_ROW_COPY.placeholder` («Gõ mã căn hoặc dán nhiều dòng»), danh sách gợi ý dùng lại phần hiển thị nhóm của `UnitCodeField`, mũi tên đi trong gợi ý, Esc đóng gợi ý rồi xoá ô; sau thêm: xoá ô, giữ focus; mọi câu ở `add-row-copy.ts`, nhãn qua `label()`.
- [ ] **Step 5:** Chạy xanh; `npx eslint src/modules/listings/ui`; `make typecheck`.
- [ ] **Step 6:** Commit `feat(listings): add row that adds a unit on Enter`.

### Task 7: Nối dòng trống và dán vào Bảng hàng (AC-1, AC-7, AC-8, AC-9)

`independent: false` · CHẶN tới khi #232 và #208 vào main và nhánh đã lấy main · phục vụ E2, E8, E9, E10, E11, E12 · verify: `make typecheck && npx vitest run tests/behavior-guard.test.ts tests/language.test.ts --coverage.enabled=false`

**Files:**

- Modify: `src/modules/listings/ui/inventory-grid.tsx` (prop `addRow?` chuyển thẳng xuống `DataRegion`), `src/modules/listings/ui/use-listing-cell-edit.tsx` (câu đếm tràn có lời chỉ khi vai thêm được), `src/modules/listings/ui/listing-paste.ts` (tham số `canAdd`), `src/components/candidate/paste-copy.ts` (thêm `beyondRowsToAddRow`), `src/app/(app)/inventory/page.tsx` (chỉ đoạn nối)
- Test: `tests/them-can-tren-luoi.test.ts` (khối `overflow hint`)

**Interfaces:**

- Consumes: `AddRow` (Task 6), `PasteAddDialog`, `PasteColumn` (Task 3), `AddRowContext` (Task 4).
- Produces: `PASTE_COPY.beyondRowsToAddRow(count)` = «N dòng thừa dưới đáy bảng — dán vào dòng trống cuối bảng để thêm căn»; trang truyền `addRow` chỉ khi vai có `createListing`; `draftOnly` = vai Trưởng nhóm; `onPasteBlock` mở `PasteAddDialog` với `columns` dựng từ `ctx.visibleFields` cắt từ `Listing.unitNumber` trở đi và `pickAgent` = Trưởng nhóm; `onApplied`/`onAdded` làm mới vùng (`router.refresh()`).

- [ ] **Step 1:** Test `overflow hint`: `planPaste(..., canAdd=true)` tràn 2 dòng → câu `beyondRowsToAddRow(2)`; `canAdd=false` → câu cũ; ca phá: phần tràn vào xem trước thêm căn → `overflow rows offered as new units`.
- [ ] **Step 2:** Chạy, đỏ. **Step 3:** Làm. **Step 4:** Chạy xanh + bài `behavior-guard`, `language`, `boundaries` (`make lint`).
- [ ] **Step 5:** Commit `feat(inventory): wire the add row and paste-add preview`.

### Task 8: Phép đo trình duyệt và ảnh trạng thái (E2, E4–E6, E8–E12, E16, E17)

`independent: false` (sau Task 7) · verify: `bash _acceptance/them-can-tren-luoi/rang/chay.sh <E>` từng ca, dưới khoá `s4`

**Files:**

- Create: `tests/e2e-db/them-can-tren-luoi.spec.ts` (dùng `makeWorld`, `signedIn`, `openInventory`, `regionReady` của `them-can-san`/`phone-list`)

- [ ] **Step 1:** Viết từng ca theo đúng tên và khẳng định của `evals.yaml` (`dong trong theo vai`, `goi y o dong trong`, `enter them can`, `khong tao lang le`, `dan vao dong trong`, `ap huy hoan tac`, `cot dan`, `dan tran va vai khong quyen`, `truong nhom`, `dien thoai`, `nhanh bien`), mỗi ca có ca phá với câu ghim của eval; ca `E16-chup` chụp 14 ảnh `evidence/ui/them-can-tren-luoi-<trạng thái>-<khổ>.png`.
- [ ] **Step 2:** Xin `s4`, chạy từng ca, nhả khoá; đỏ thì sửa vật (không sửa kỳ vọng).
- [ ] **Step 3:** Commit `test(them-can-tren-luoi): browser measures and state captures`.

### Task 9: Ảnh đi theo tin khi gắn sang căn khác (việc giám sát duyệt 20:40Z)

`independent: true` · CHẶN tới khi #208 vào main và nhánh đã lấy main · verify: `npx vitest run tests/them-can-canh-noi.test.ts --coverage.enabled=false` và `npx vitest run -c vitest.db.config.ts tests/db/them-can-anh-theo-tin.db.test.ts`

**Files:**

- Modify: `tests/them-can-canh-noi.test.ts` (ca dò hàng 15: `unit_photos` → `listing_photos`, chuyển sang «đã trả»; sửa chú thích đầu tệp)
- Create: `tests/db/them-can-anh-theo-tin.db.test.ts`

- [ ] **Step 1:** Sửa ca dò; chứng bằng phá thử: bỏ ca đo thì ca «đã trả» đỏ; ghi vào thân commit.
- [ ] **Step 2:** Bài DB: tin có hai ảnh, gắn sang căn khác qua route handler thật → đọc lại theo `listing_id` vẫn hai ảnh, hồ sơ căn mới thấy chúng; ca phá: lọc ảnh theo upi cũ → đỏ. Đỏ trên mã thật → lỗi sản phẩm: dừng, báo giám sát.
- [ ] **Step 3:** Commit `test(them-can): photos follow the listing when it moves to another unit`.

### Task 10: Khép S3

`independent: false` · verify: `make check`

- [ ] **Step 1:** `make check` xanh (kể cả `boundaries`, `language`, `behavior-guard`, `design-assembly`).
- [ ] **Step 2:** Sàn thiết kế: khối `DESIGN-FLOOR-S3` của feature-loop.
- [ ] **Step 3:** Hợp đồng `status: implemented`; vào S4.

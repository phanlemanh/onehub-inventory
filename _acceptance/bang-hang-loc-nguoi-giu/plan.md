# Bảng hàng lọc theo người giữ (BH-6) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.
> Steps use checkbox (`- [ ]`) syntax for tracking. Mỗi task: bài đỏ trước, chạy thấy đỏ, mã, chạy thấy xanh, một commit.

**Goal:** Bảng hàng có cột «Đầu chủ» đứng ngay sau Về tay (chủ kho đổi ngày 20/12, sổ dòng 14; các bước dưới viết theo chỗ cũ, ngay sau Trạng thái). Ô ghi tên người giữ, hay «Chưa ai giữ». Lọc của cột là
danh sách để chọn, và địa chỉ trang chỉ mang mã mờ, không mang tên.

**Architecture:** Một cột tính sẵn ngoài tám cột đã duyệt, khoá `Listing.listAgentKey`, kiểu `select`, chỉ đọc. Giá trị ô
là mã mờ (mã người dùng, hay `nobody`), còn chữ hiện đến từ một bảng nhãn theo giá trị (`valueLabels`) mà cột mang theo.
Thành phần lưới chung đọc `valueLabels` khi cột có nó, và y như cũ khi cột không có (AC-10). Không đổi lối đọc, không
migration, không cửa ghi.

**Tech Stack:** Next.js 16, React 19, Vitest (jsdom), Playwright.

**Spec:** `design.md` · `contract.md` (AC-1…AC-10) · `evals.yaml` (E1–E11), cùng thư mục.

## Điều kiện trước (chờ G)

- Hợp đồng đòi 18d đã gộp: nhãn `NoListAgent` và cửa nhận/đổi người giữ (AC-7, ca `sau-khi-nhan` của E4) chỉ có trên nhánh
  18d. Gốc nhánh do G chọn: (a) gộp nhánh 18d vào nhánh này rồi dựng, hay (b) dựng trên main và để phần dùng `NoListAgent`
  và AC-7 sau khi 18d gộp. Task 1–6 không phụ thuộc lựa chọn ấy, trừ chỗ đọc nhãn `NoListAgent` (Task 2).
- Vùng tệp: chỉ các tệp G đăng ký cho hàng (luật 31). Bốn tệp `src/components/candidate/*` cần G cho phép riêng.

## Global Constraints

- Nhãn từ `label()` của `ontology/labels.yaml`: tiêu đề cột `label("ListAgent")` («Đầu chủ», Hỏi-1 a), giá trị trống
  `label("NoListAgent")`. Không viết cứng nhãn trong `src/`.
- Tên người không bao giờ lên địa chỉ trang (L1). Mã lạ trên địa chỉ → `dropped`, chip «không áp được» không hiện mã (L2).
- Bài ghim tám cột `tests/inventory.test.tsx:201` không đổi. Kỳ vọng cũ chỉ đổi đúng các dòng ở Notes của hợp đồng.
- Thay đổi ở `src/components/candidate/` chỉ có hiệu lực khi cột khai `valueLabels` (AC-10).
- Kiểm nhẹ: `node tools/typecheck_own.mjs`, vitest đúng tệp của task. Không chạy trọn `make e2e` hay bộ DB trên Studio khi
  dãy khác giữ s4.

## Một chỗ thiết kế chưa nói: kiểu khoá của cột

`Listing.listAgentKey` khai `display: none` trong `ontology/entities/Listing.yaml`, nên không có trong `FIELD_DISPLAY` và
không phải `StandardFieldKey`; `typedColumn` không dựng được cột này. Hai lối:

1. **Khuyến nghị:** trong `column-kind.ts` thêm `valueColumn({ field, header, kind, valueLabels })` cho một cột mà màn tự
   tính, cùng luật canh lề và bề rộng như `customColumn`; `FieldKey` nhận thêm kiểu `ScreenFieldKey` mà màn khai (một hằng ở
   `inventory-rows.ts`: `KEEPER_FIELD = "Listing.listAgentKey"`). Không chạm ontology.
2. Đổi `display: none` thành `display: select` trong ontology rồi `make gen`. Giá: đổi nghĩa ontology (ngoài vùng, cần nêu
   trong PR), và mọi màn đọc `FIELD_DISPLAY` thấy một trường hiển thị mới.

Lối 1 nằm trong vùng đã xin. Ghi một dòng sổ `approach` S2 khi bắt đầu Task 1.

---

### Task 1: Cột mang nhãn theo giá trị (thành phần lưới chung)

**Files:** `src/components/candidate/column-kind.ts`, `grid-view.ts`, `filter-words.ts` · Test:
`tests/bang-hang-loc-nguoi-giu.test.ts` (ca `luoi-khac-giu-nguyen`, E11)

- [ ] Bài E11 trước: chụp trên đỉnh main lúc mở hàng (bảng ghi trước trong tệp bài) `cellText`, `filterOptions` và thứ
  tự, `widthCh`, chữ chip, chuỗi `filter=` của ba lưới không khai `valueLabels`: cột cũ của Bảng hàng, lưới Liên hệ, một
  cột trường riêng kiểu chọn. Thêm ca dùng `valueColumn` (chưa có) → đỏ vì thiếu hàm.
- [ ] `TypedColumn` nhận `valueLabels?: Readonly<Record<string, string>>`. `valueColumn` dựng cột kiểu cho trước.
- [ ] `cellText` của lưới: cột có `valueLabels` → nhãn của giá trị (giá trị không có nhãn → chính giá trị). Chip của
  `filter-words.ts` đi cùng lối.
- [ ] Cột có `valueLabels` vừa chữ theo nhãn như cột kiểu người (`fittedWidthCh`, `fullWidthCh`). Cột không có thì y như
  cũ.
- [ ] Xanh, commit `feat(grid): a column can show its values by label`.

### Task 2: Ô và cột người giữ của Bảng hàng

**Files:** `src/modules/listings/ui/inventory-rows.ts`, `src/modules/listings/inventory-data.ts`,
`src/app/(app)/inventory-view.ts`, `src/app/(app)/inventory/page.tsx` · Test: `tests/bang-hang-loc-nguoi-giu.test.ts` (ca
`o-nguoi-giu`, E1)

- [ ] Bài E1 trước: `inventoryRows` trên ba tin (người khác, người xem, chưa ai giữ) cho mã người giữ, mã người xem,
  `nobody`. Bảng nhãn cho tên người giữ, tên người xem, `label("NoListAgent")`. `inventoryColumns` đặt cột ngay sau
  `Listing.standardStatus`. Tám tiêu đề cũ giữ tên và thứ tự. Không khoá `custom.*` mới.
- [ ] `inventoryRows`: ô `Listing.listAgentKey` = `listAgentKey ?? "nobody"`.
- [ ] `inventoryColumns` nhận tiêu đề và bảng nhãn qua một tham số riêng (không vào `InventoryHeaders`, vì `listingView`
  dựng lại cột của thân hồ sơ từ đó). Có tham số → chèn `valueColumn` sau Trạng thái.
- [ ] Bảng nhãn: dựng một lần ở trang từ `listAgentFullName` của các tin hiện tại (`keepersLabels`, `inventory-data.ts`),
  cộng `nobody → label("NoListAgent")`. Người xem thấy chính tên mình, như mọi người khác thấy.
- [ ] Xanh, commit `feat(inventory): a column shows who keeps each unit`.

### Task 3: Bảng mẫu có mã người giữ

**Files:** `src/modules/listings/sample.ts` · Test: `tests/bang-hang-loc-nguoi-giu.test.ts`

- [ ] Bài trước: mỗi người giữ mẫu và người xem mẫu có mã mờ cố định; cột và lọc trên bảng mẫu cho cùng tập như dữ liệu
  thật.
- [ ] `sampleKeeperOf` trả kèm mã cố định. Xanh, commit.

### Task 4: Lọc chọn giá trị và địa chỉ

**Files:** `src/modules/listings/ui/filter-address.ts`, `src/modules/listings/ui/use-filter-address.ts`,
`src/components/candidate/data-region.tsx` · Test: `tests/bang-hang-loc-nguoi-giu.test.ts` (ca `dia-chi-quay-vong`,
`dia-chi-khong-mang-ten`, E3), `tests/bang-hang-loc-nguoi-giu.test.tsx` (ca `loc-mot-gia-tri`, `loc-ket-hop`, E2)

- [ ] Bài E3 trước: ghi rồi đọc lại địa chỉ cho một người, hai người, «Chưa ai giữ». Mã không khớp ai trên bảng → đếm vào
  `dropped`, chip «không áp được» không hiện mã. Quét mọi kiểu cột của bộ ghi: không giá trị `filter=` nào chứa tên người.
  Đối chứng: không địa chỉ nào chứa tên P hay Q.
- [ ] Bài E2 trước (jsdom, bảng sáu căn viết trước): danh sách giá trị có «Chưa ai giữ», tên P, tên Q, mỗi tên một lần.
  Chọn «Chưa ai giữ» → {X, V}, dải ghi 2. Thêm Trạng thái Đang bán → {X}. Chọn P và Q → căn của cả hai. Bỏ chọn → như cũ.
- [ ] `filterOptions` (data-region.tsx): nhãn lấy từ `valueLabels` khi có; ô `nobody` là một giá trị thật nên không bị bỏ.
- [ ] Đọc địa chỉ: cột có `valueLabels` mà giá trị không có trong bảng nhãn của bảng đang có → `drop`.
- [ ] Xanh, commit `feat(inventory): filter the units by who keeps them`.

### Task 5: Thẻ căn trên điện thoại (Hỏi-3 a)

**Files:** `src/modules/listings/ui/listing-record.tsx`, `src/modules/listings/ui/inventory-grid.tsx` · Test:
`tests/bang-hang-loc-nguoi-giu.test.tsx`

- [ ] Bài trước: thẻ trong lưới có dòng «Đầu chủ · <tên hay «Chưa ai giữ»>» dưới bộ ba `CARD_FACTS`; đầu hồ sơ không có
  dòng ấy.
- [ ] Thêm dòng ở thẻ trong lưới. Xanh, commit.

### Task 6: Dán nhiều dòng và kỳ vọng cũ

**Files:** `tests/loc-loi-thuong.test.ts`, `tests/e2e-db/them-can-tren-luoi.spec.ts` (chỉ các dòng ở Notes) · mã
`add-row-paste.ts` không đổi

- [ ] Bài AC-9: cột người giữ là cột chỉ đọc; giá trị dán vào chỗ ấy bị bỏ, hộp xem trước nói bỏ cột ấy, như cột thực nhận.
- [ ] Đổi kỳ vọng cũ đúng các dòng ở Notes (FIELD_PIN có thêm một cột; CODE_TO_PRICE: Trạng thái giờ có cột Đầu chủ đứng
  sau). Ghi từng dòng đổi vào Notes khi soát.
- [x] Commit `test(inventory): old expectations meet the keeper column`.

Đã soát (S3, 20/12) — không dòng `expect` nào đổi, chỉ dữ liệu dựng và một bước thao tác:
- `tests/loc-loi-thuong.test.ts`: `FULL_COLUMNS` dựng với cột người giữ như màn thật; `FIELD_PIN` thêm
  `Listing.listAgentKey: ghi` (bằng số cột của danh sách đầy đủ, như Notes `:451`, `:633`).
- `tests/e2e-db/them-can-tren-luoi.spec.ts`: `CODE_TO_PRICE` thêm `Listing.listAgentKey` sau Trạng thái (Notes
  `:191–199`); ca «cot dan» ẩn cả cột người giữ cùng cột Trạng thái, để Giá vẫn vào chỗ ô Trạng thái (Notes `:620–660`).
- `tests/e2e/chuan-hoa-mau.spec.ts:338`: không đổi — ô người giữ không có ô nhập nào (`use-listing-cell-edit.ts` không nhận
  trường ấy), nên ma trận khoá không chạm.

### Task 7: Bài trình duyệt và bộ chấm

**Files:** `tests/e2e/bang-hang-loc-nguoi-giu.spec.ts` (E6), `tests/e2e-db/bang-hang-loc-nguoi-giu.spec.ts` (E4, E5),
`design/screens/inventory.yaml` (trạng thái `loc-nguoi-giu`), `_acceptance/bang-hang-loc-nguoi-giu/rang/` (chay.sh,
dem-ca, chi-mot-ky-vong, dựng như 18d)

- [ ] E6: bốn khổ × sáng/tối trên bảng mẫu; không cuộn ngang ngoài lưới; thẻ điện thoại theo Hỏi-3; axe sáng/tối.
- [ ] E4: tải lại và chép địa chỉ sang trang của T giữ nguyên lọc; `page.url()` không chứa tên. Ca `sau-khi-nhan` cần 18d
  (AC-7).
- [ ] E5: bốn vai cùng tập, sàn khác không thấy, trang khách không có tên người giữ.
- [ ] `rang/chay.sh` E1…E11 với bộ đếm ca theo tên (bài học vòng 1 của 18d: mỗi tên trong bộ lọc phải có ca đạt; E11 của
  18d thiếu lớp này).
- [ ] Commit.

### Task 8: Kiểm trước S4

- [ ] `make check` và build trên Mini M6 (không trên Studio khi dãy khác giữ s4), E7 trọn e2e không DB, E1–E11 đúng đỉnh,
  ghi `thu-truoc-s4.md` như 18d. Contract `status: implemented`.

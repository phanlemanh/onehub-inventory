# Thiết kế nháp · bang-hang-loc-nguoi-giu (BH-6)

Nháp ngoài hồ sơ, dãy U, 18/12, trên origin/main fe0605834. Bản này đã sửa theo lượt phản biện ngày 18/12, chép vào `gap-probe.md` ngày 20/12 cùng phần đối chiếu từng mục và một lượt phản biện thứ hai. Đọc cùng
`contract.md` và `evals.yaml` cùng thư mục. Hàng mở sau khi 18d gộp.

## 1. Việc của người dùng

Đầu chủ mở Bảng hàng để tìm căn chưa ai giữ mà nhận (18d). Trưởng nhóm tìm căn của một người để chia lại. Hôm nay phải mở
từng hồ sơ mới biết ai giữ. Sau hàng này, một cột cho thấy người giữ từng căn, và lọc của cột ấy cho ra ngay tập căn cần.

## 2. Chỗ đặt trong mã

Cột người giữ là một cột tính sẵn, đứng ngoài tám cột đã duyệt, theo tiền lệ của cột tổ hợp (NT-G) và cột thực nhận
(hàng 19).

| Phần | Tệp | Việc |
| --- | --- | --- |
| Khoá cột | `src/modules/listings/ui/inventory-rows.ts` | khoá `Listing.listAgentKey` (tên RESO), không dùng `custom.*` (chỗ của trường riêng của sàn, `inventory-rows.ts:72–77`, `store.ts:267`). `inventoryColumns` chèn cột ngay sau cột Về tay `custom.netToSeller` (chủ kho đổi ngày 20/12, sổ dòng 14), kiểu `select`, chỉ đọc |
| Giá trị ô | `inventory-rows.ts` (`inventoryRows`) | mã mờ (L1): `listAgentKey`, hay `nobody` khi chưa ai giữ |
| Chữ của ô | `src/app/(app)/inventory-view.ts` (`rowsOf`), `inventory-data.ts` | bảng mã → tên lấy từ `listAgentFullName` của tin; «Chưa ai giữ» từ `label("NoListAgent")` |
| Bảng mẫu | `src/modules/listings/sample.ts` | `sampleKeeperOf` hôm nay chỉ cho tên. Thêm mã mờ cố định cho từng người giữ mẫu và cho người xem mẫu, để cột và lọc chạy được trên bảng mẫu |
| Nhãn từng giá trị | `src/components/candidate/column-kind.ts`, `grid-view.ts`, `data-region.tsx` | `TypedColumn` nhận thêm `valueLabels?: Record<string, string>`; `cellText`, danh sách lọc, chip và lối sắp đọc nhãn khi có. Cột có `valueLabels` vừa chữ như cột kiểu người (`CONTENT_WIDTH_KINDS`, `column-kind.ts:41`) |
| Tiêu đề | `src/app/(app)/inventory/page.tsx` | tiêu đề cột theo Hỏi-1, truyền riêng, không đưa vào `InventoryHeaders`: `listingView` dựng lại cột của thân hồ sơ dự phòng từ `InventoryHeaders` (`listing-record.tsx:91`, `:294`) |
| Địa chỉ | `src/modules/listings/ui/filter-address.ts`, `filter-words.ts` | `filter=Listing.listAgentKey:<mã>` đi qua lối chung (`filter-address.ts:79–86`). Thêm: mã không khớp ai trên bảng thì đếm vào `dropped` (L2), chip không bao giờ hiện mã |
| Thẻ điện thoại | `src/modules/listings/ui/listing-record.tsx` | Hỏi-3 (a): một dòng người giữ dưới bộ ba `CARD_FACTS` (`:46–50`), chỉ ở thẻ trong lưới, không ở đầu hồ sơ |
| Dán nhiều dòng | `src/modules/listings/ui/add-row-paste.ts` (không đổi mã) | cột người giữ là cột không phải trường của sàn, nên hộp xem trước bỏ nó theo tên như cột thực nhận (`add-row-paste.ts:40`) |

Không đổi lối đọc. `inventory-read.ts` đã trả `listAgentKey` và `listAgentFullName`, và tệp ấy là của BH-2. Không migration,
không cửa ghi mới.

## 3. Giá trị và chữ của ô

| Người giữ của căn | Giá trị ô (mã mờ) | Chữ hiện |
| --- | --- | --- |
| người khác | mã người dùng | `listAgentFullName` |
| chính người xem | mã người dùng | `listAgentFullName` (cùng chữ như mọi người khác thấy) |
| chưa ai giữ | `nobody` | `label("NoListAgent")` |

Mã người dùng không đọc ra người nếu không có danh sách thành viên của sàn. Đó là «mã mờ» của L1.

## 4. Trạng thái (design/states.md)

| Trạng thái | Cột người giữ |
| --- | --- |
| Chờ tải, Lỗi, Một phần hỏng | như mọi cột của lưới |
| Trống | không áp: bảng trống không có giá trị nào để lọc |
| Không có dòng nào khớp | lọc người giữ cùng lọc khác cho ra 0 dòng → câu chung của lưới, nút bỏ lọc |
| Chữ dài | cột vừa chữ như cột kiểu người; không cắt tên |
| Không đủ quyền | không áp: mọi vai xem Bảng hàng ở phạm vi sàn (migration 013), cùng tập căn, cùng chữ |
| Xung đột khi lưu, Phiên hết hạn, Mất mạng khi lưu | không áp: cột chỉ đọc |
| Link hết hạn | không áp: chỉ có ở trang khách |
| Mã trên địa chỉ không khớp ai | chip «không áp được» (L2), bảng không trống im lặng |

## 5. Hành vi (design/behaviors.md)

Lọc chọn giá trị, chip «Đang lọc» và chip «không áp được» là của lưới. Hàng này không thêm hành vi mới. Tên cột và nhãn
«Chưa ai giữ» đến từ `ontology/labels.yaml`.

## 6. Vùng tệp (khai theo tên tệp, luật 28)

- `src/modules/listings/ui/inventory-rows.ts`
- `src/modules/listings/ui/inventory-grid.tsx`
- `src/modules/listings/ui/listing-record.tsx` (thẻ điện thoại; 18d cũng chạm, nên hàng này mở sau 18d)
- `src/modules/listings/ui/filter-address.ts`, `src/modules/listings/ui/filter-words.ts`
- `src/modules/listings/sample.ts`, `src/modules/listings/inventory-data.ts`
- `src/app/(app)/inventory/page.tsx`, `src/app/(app)/inventory-view.ts`
- `src/components/candidate/column-kind.ts`, `src/components/candidate/grid-view.ts`,
  `src/components/candidate/data-region.tsx` (thành phần chung; cần G cho phép theo luật 31)
- `ontology/labels.yaml` (chỉ khi Hỏi-1 chọn (b))
- `design/screens/inventory.yaml` (trạng thái `loc-nguoi-giu`)
- bài mới: `tests/bang-hang-loc-nguoi-giu.test.ts`, `tests/bang-hang-loc-nguoi-giu.test.tsx`,
  `tests/e2e-db/bang-hang-loc-nguoi-giu.spec.ts`, `tests/e2e/bang-hang-loc-nguoi-giu.spec.ts`
- bài cũ đổi kỳ vọng (Notes của hợp đồng)

## 7. Lựa chọn máy đã quyết (thành dòng sổ S1 khi hàng mở)

1. Mã mờ trên địa chỉ, không tên. Theo mục tiêu đã khai: L1 của `_acceptance/chuan-hoa-he-design-3/design.md:18`,
   «Lọc theo người dùng mã mờ, không dùng tên»; cột người đầu tiên mang mã mờ của nó (`:86`).
2. Mã không khớp → chip «không áp được». Theo mục tiêu đã khai: L2 cùng tệp.
3. Cột tính sẵn ngoài `INVENTORY_FIELDS`. Theo mục tiêu đã khai: bài ghim tám cột đã duyệt, `tests/inventory.test.tsx:201`.
4. Kiểu `select` với nhãn từng giá trị. Một lối ra sống: chỉ cột `select`, `status`, `boolean` lọc được bằng chọn giá trị
   (`grid-view.ts:30`), và L1 cấm đưa tên lên địa chỉ.
5. «Chưa ai giữ» là một giá trị thật của ô. Một lối ra sống: danh sách lọc bỏ qua ô trống (`data-region.tsx:861`).
6. Khoá `Listing.listAgentKey`. Một lối ra sống: `custom.*` đụng trường riêng của sàn.
7. Không đổi lối đọc (BH-2 giữ `inventory-read.ts`).

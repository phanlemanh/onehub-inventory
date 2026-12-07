# Thiết kế — sua-nhanh-tren-dien-thoai (hàng 3d: sửa nhanh giá và trạng thái trên điện thoại)

## Nguồn — câu giao và lời chủ kho

- Câu giao của hàng 3d (giám sát giao, 2026-12-07): «Hàng 4 chỉ sửa trên ô của Bảng hàng, mà trên điện thoại Bảng hàng là
  danh sách thẻ (hàng 2b), không có ô để sửa; Quỹ hàng cho chạm khối giá và huy hiệu trạng thái trong hồ sơ để mở ngăn
  sửa từ đáy màn. Luật sửa đã có ở hàng 4, hàng này chỉ thêm lối sửa thứ hai».
- Cổng Đáng 2026-11-12 (chủ kho): «Build cả năm hàng». Ngưỡng sống ở `opportunity.md`.
- Sổ đã ký của hàng 4: `sua-tren-o#d-20261113T025247Z-7` — «Điện thoại (dưới 768 px) không mở sửa trên ô; sửa nhanh trên
  điện thoại là hàng 3d, dùng lại cùng luật».
- Khuôn hồ sơ căn (`design/patterns/ho-so-can.md`): phần 2 «Tóm tắt» có khe `record-quick-edit` của hàng 3d; «điện thoại:
  đổi giá, đổi trạng thái theo luật sửa trên ô»; «không thêm nút chính, không thêm phần, không đổi thứ tự… cách chạm và
  hộp sửa do hàng 3d quyết ở Cổng Phạm vi của nó».
- Quỹ hàng (kho `onehub-quy-hang`, `docs/product/tham-chieu.md:139`): «điện thoại dùng nút kết quả gọi và màn sửa nhanh». Trang tri thức
  `docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md`: giá đổi quá 20% hỏi lại với cũ → mới; Đã bán hỏi giá chốt và
  ngày; trạng thái chỉ cho bước hợp lệ.

## Hôm nay và sau vòng

| | Hôm nay (main `b5afa603`) | Sau vòng |
|---|---|---|
| Bảng hàng 360/414 | danh sách thẻ; chạm thẻ mở hồ sơ toàn màn | như cũ |
| Hồ sơ, phần Tóm tắt, dưới 768 | giá và huy hiệu trạng thái là chữ đọc; muốn đổi phải ra máy tính | Đầu chủ được sửa: chạm khối giá mở ngăn đáy «Đổi giá»; chạm huy hiệu mở ngăn đáy «Đổi trạng thái» |
| Hồ sơ từ 768 | giá và huy hiệu là chữ đọc; sửa ở ô của lưới (hàng 4) | như cũ — không lối sửa thứ hai trên máy tính |
| Luật | `edit-rules.ts` (một nguồn) | vẫn một nguồn; khe 3d chỉ gọi hàm của nó |
| Câu chữ | `cell-edit-copy.ts` | vẫn một nguồn; khe 3d đọc cùng bảng câu |
| Thẻ trên danh sách sau khi lưu | — | đọc giá và trạng thái mới, không tải lại |

## Một nguồn luật — khe 3d gọi gì

| Việc | Hàm của hàng 4 (`src/modules/listings/edit-rules.ts`) | Câu (`cell-edit-copy.ts`) |
|---|---|---|
| Đọc chữ giá người gõ | `readPrice` | `readAs`, `notUnderstood`, `hint` |
| Hỏi lại khi giá đổi nhiều | `priceAsksAgain(prev, next)` (ngưỡng `PRICE_SWING_ASK`) | `ask`, `askFromTo` |
| Khoá giá căn Đã bán | `priceLocked` | `lockedClosed` |
| Các nấc đi tới | `nextStatuses`, `canMove` | `moveTitle` |
| Nấc cuối | `statusLocked` | `lockedFinal`, `final` |
| Nấc đòi thêm | `statusNeeds` → `StatusNeedsDialog` của hàng 4 | `missing`, `reason` |
| Lưu và hoàn tác | `DetailsEditContext.write` + `runDoorChange(undo)` | `done`, `undone`, `saveFailed`, `undoFailed` |

Khe 3d không chứa số 0,2, không bảng nấc trạng thái và không câu lỗi viết tay: bài E6 đọc mã nguồn của khe và đỏ khi
thấy chúng.

## Chỗ chạm (năm tệp chung — mở sau khi #204, #207, #208 vào main)

Quyết định giám sát U-5 (11:25Z, chờ chủ kho chuẩn y): vùng hàng nới bảy tệp. Ba tệp gốc của hàng và hai tệp kiểm thử
sửa ngay ở S3; năm tệp chung chỉ sửa khi giám sát nhắn «mở tệp chung 3d»:

| Tệp | Đổi gì (vài dòng, luật 25) | Vì sao không làm trong khe |
|---|---|---|
| `listing-record-full.tsx` | khối giá và huy hiệu ở phần Tóm tắt nhận một lối chạm từ khe 3d (hook `useQuickEditTap`) | khung vẽ hai khối ấy trước khe; khe vẽ sau, không bọc được |
| `listing-details-edit.tsx` | thêm đọc lại trạng thái đã lưu (`useListingStatus`), như `useListingPrice` đã có | hồ sơ hôm nay không đọc lại trạng thái sau khi lưu |
| `use-listing-cell-edit.tsx` | `writeListing` vá giá và trạng thái vào dòng của danh sách thẻ | thẻ điện thoại hôm nay không nhận giá trị mới |
| `record-showcase.tsx` | khe 3d ở trang thử thôi là phần đứng thay | trang thử `/proto/ho-so-can` |
| `design/screens/inventory.yaml` | thêm ba trạng thái của màn (`sua-nhanh-gia`, `sua-nhanh-trang-thai`, `sua-nhanh-loi`) | bảng trạng thái của màn |

Lối khác (không chạm tệp chung): khe 3d vẽ hai nút viền «Đổi giá» và «Đổi trạng thái» cuối phần Tóm tắt, và tải lại
hồ sơ sau khi lưu. Lối này lệch lời Cổng Đáng («chạm khối giá và huy hiệu») và không cho thẻ danh sách đọc giá trị mới
khi chưa tải lại — nêu ở Hỏi-1 để chủ kho chọn.

## Đặc tả UX

### 1. Luồng

- Suôn sẻ (giá): Bảng hàng 360 → chạm thẻ căn → hồ sơ → chạm khối giá «3,2 tỷ» → ngăn đáy «Đổi giá» trượt lên, ô giá có
  sẵn giá đúng tới đồng, dòng «Hiểu là: 3.200.000.000 ₫ (3,2 tỷ)» → gõ «3,3 tỷ» → «Lưu» → ngăn đóng, khối giá đọc «3,3 tỷ», thông báo «Đã lưu»
  có «Hoàn tác» → đóng hồ sơ → thẻ căn đọc «3,3 tỷ».
- Suôn sẻ (trạng thái): chạm huy hiệu «Đang bán» → ngăn đáy «Đổi trạng thái» với đúng các nấc đi tới được (Đang giao dịch,
  Đã bán, Tạm ngừng, Ngừng hẳn) → chọn «Tạm ngừng» → lưu ngay, huy hiệu đọc «Tạm ngừng», thông báo có «Hoàn tác».
- Biên: giá đổi quá 20% → ngăn hiện khối hỏi lại «3,2 tỷ → 5 tỷ», «Lưu» / «Thôi»; chọn «Đã bán» → hộp của hàng 4
  hỏi giá chốt và ngày bán; «Ngừng hẳn» → hộp hỏi lý do; căn Đã bán: chạm khối giá mở ngăn chỉ có câu lý do khoá; căn ở
  nấc cuối: chạm huy hiệu mở ngăn chỉ có câu «nấc cuối»; Đầu khách (BuyerAgent) không thấy «Đang bán» trong danh sách nấc.
- Lỗi & quay lại: mất mạng, căn vừa bị người khác đổi, bị từ chối, phiên hết hạn, máy chủ lỗi → ngăn giữ chữ đã gõ, câu lỗi
  của hàng 4, thử lại được; «Hoàn tác» lỗi → câu `undoFailed`; vuốt xuống hay «Thôi» → ngăn đóng, không lưu gì.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem, lọc và sửa nhanh hàng của sàn trên lưới | thanh bên, cột thứ hai, ⌘K, đường dẫn được gửi / ngăn hồ sơ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | như hôm nay | chờ |
| ST-inventory-empty | inventory | như hôm nay | Thêm căn / Nạp tệp |
| ST-inventory-error | inventory | như hôm nay | Thử lại |
| ST-inventory-no-results | inventory | như hôm nay | «Xoá lọc» |
| ST-inventory-ho-so-dang-tai | inventory | như hôm nay | — |
| ST-inventory-ho-so-khong-quyen | inventory | dưới 768: khối giá và huy hiệu là chữ đọc, không là nút | — |
| ST-inventory-ho-so-khoa | inventory | dưới 768: căn Đã bán — chạm khối giá mở ngăn chỉ có câu lý do khoá; nấc cuối — chạm huy hiệu mở ngăn chỉ có câu nấc cuối | đóng ngăn |
| ST-inventory-sua-nhanh-gia | inventory | ngăn đáy «Đổi giá»: ô giá có sẵn giá, dòng «Hiểu là …», «Lưu», «Thôi»; giá đổi quá 20%: khối hỏi lại cũ → mới | Lưu / Thôi / sửa ô |
| ST-inventory-sua-nhanh-trang-thai | inventory | ngăn đáy «Đổi trạng thái»: danh sách nấc đi tới được, nấc hiện tại không nằm trong danh sách | chọn nấc / Thôi |
| ST-inventory-sua-nhanh-loi | inventory | ngăn giữ chữ đã gõ, câu lỗi của hàng 4 dưới ô | thử lại / Thôi |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Chỉ dưới 768 px. Từ 768 khối giá và huy hiệu giữ chữ đọc như hôm nay (sửa ở ô của lưới).
- Khối giá và huy hiệu là nút khi người xem có quyền `updateListing` qua bộ nút theo quyền của hàng 9e; tên đọc «Đổi giá
  3,2 tỷ», «Đổi trạng thái Đang bán»; vùng chạm cao ít nhất 44 px; một dấu bút chì nhỏ cạnh chữ nói «chạm để
  sửa». Không quyền: không nút, không dấu.
- Ngăn là `Sheet side="bottom"` của kho (đang dùng cho ngăn «Lọc» của danh sách thẻ); chuyển động của bộ kit, không thêm
  chuyển động riêng. Mở ngăn: tiêu điểm vào ô giá (giá) hay nấc đầu (trạng thái); đóng: tiêu điểm về khối vừa chạm.
- Chọn một nấc không đòi thêm: lưu ngay (như ô của hàng 4). Nấc đòi thêm: theo Hỏi-2 — khuyến nghị ngăn đóng, hộp
  `StatusNeedsDialog` của hàng 4 mở giữa màn như ở lưới; lối khác: các trường ấy hiện trong ngăn.
- Không chữ mới: tên đọc của hai nút là `CELL_EDIT_COPY.changePrice` / `changeStatus` nối với giá hay nhãn đang hiện;
  tiêu đề ngăn, «Thôi», câu lỗi, câu khoá đều là câu có sẵn của hàng 4 và bảng nhãn. Chữ nào thiếu thì báo giám sát.
- Đóng ngăn bằng «Thôi», Esc hay chạm nền: không lưu gì. `Sheet` của kho không có cử chỉ vuốt.
- «Đang bán» chỉ có trong danh sách khi vai có `activateListing` (như ô của hàng 4).
- Sau khi lưu: thông báo của hàng 4 với «Hoàn tác»; hồ sơ và thẻ danh sách đọc giá trị mới.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `Sheet` (`components/ui/sheet.tsx`) | dùng | ngăn đáy của kho, đã dùng ở ngăn «Lọc» của danh sách thẻ |
| `StatusNeedsDialog` | dùng | hộp hỏi giá chốt, ngày bán, lý do của hàng 4 — một nhu cầu, một lời giải |
| `RecordQuickEdit` | mở rộng | khe 3d có sẵn trong khuôn hồ sơ, hôm nay trả rỗng |
| `Button`, `Input`, `Field` | dùng | phần của bộ kit |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), nhóm khuôn `ho-so-can` (`design/patterns/ho-so-can.md`). Căn cứ: hồ sơ căn
đã dựng theo khuôn ấy; vòng này điền khe `record-quick-edit` của phần Tóm tắt, không thêm phần, không thêm nút chính.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách, Trưởng nhóm |
| Việc chính | Đầu chủ đổi giá, đổi trạng thái của căn ngay khi chủ nhà báo, lúc đang ngoài đường |
| Tần suất | mỗi ngày vài lần |
| Số bản ghi | một căn mỗi lần |
| Thiết bị | điện thoại |

## Luật sản phẩm chạm tới

Không chạm SP-1 (ghi qua cửa lưu có sẵn của hàng 4, `withCompany`), SP-3 (không gửi gì ra ngoài), SP-4 (không đụng trang
khách).

## Ngoài vòng này

- Sửa phí, trường khác của căn trên điện thoại: hộp «Sửa» của hồ sơ (hàng 3g) đã có.
- Sửa nhiều căn một lúc trên điện thoại.
- Sửa nhanh từ thẻ của danh sách (không mở hồ sơ).

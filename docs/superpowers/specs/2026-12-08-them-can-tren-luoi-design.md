# Thêm căn trên Bảng hàng (hàng 12b) — thiết kế

Hồ sơ: `_acceptance/them-can-tren-luoi/` (hợp đồng, evals, sổ quyết định). Ô cơ hội đã quyết «build» ngày 06/12/2026.

## Vấn đề

Đầu chủ quen Sheet: thêm căn là gõ một dòng mới hay dán một khối dòng. Hàng 12 cho thêm từng căn qua hộp «Thêm căn»;
hàng 5 cho dán lên ô có sẵn nhưng phần tràn dưới đáy chỉ được đếm. Hàng 12b mở hai lối kiểu Sheet trên Bảng hàng ở
máy tính, mà không viết thêm luật tra mã hay cửa ghi nào.

## Cách làm

**Dòng trống cuối bảng.** `DataRegion` (`src/components/candidate/data-region.tsx`) nhận một khe «dòng thêm» tuỳ
chọn, vẽ sau nhóm toà cuối, ngoài phần ảo hoá của các nhóm. Bảng hàng chỉ truyền khe khi người có quyền `createListing`
và khổ từ 768 px (`useListingCellEdit` đã đọc khổ). Ô mã của dòng dùng lại ô tìm mã của hàng 12: gọi
`GET /api/v1/catalog/units?code=`, nhóm gợi ý bằng `suggestionGroups`, chỉ tự chọn khi `soleUnit` trả đúng một căn.

**Enter.** Đúng một căn → `POST /api/v1/listings` với `{upi}` hoặc `{pendingUnitId}` (không bao giờ `{code}`); thành
công thì làm mới vùng, xoá ô, giữ focus ở ô mã. 409 (căn đã có tin mở) → câu trong dòng trống kèm liên kết mở hồ sơ tin
ấy. Không khớp hay nhiều căn chưa chọn → mở bản nháp hàng 12 với mã điền sẵn: thêm tham số hạt giống vào
`draftHref` (`record-panel.tsx`) và đọc nó ở `draft-unit.tsx` khi bản nháp mở. Trưởng nhóm luôn đi bản nháp (chọn Đầu
chủ ở đó).

**Dán vào dòng trống.** `onPasteCapture` của `DataRegion` đã biết khối dán; khi ô đích là ô mã của dòng trống, khối
không đi `planPaste` của hàng 5 mà đi khe «dán thêm» do trang Bảng hàng truyền vào. Trang `src/app/(app)/inventory/page.tsx`
nối khe ấy với giao diện xem trước của mô-đun Nạp tệp (`src/modules/imports`): tiêu đề cột lấy từ các cột lưới bắt đầu ở
cột mã, khối dán là các dòng; `POST /api/v1/imports/preview` → `markTable` đánh dấu từng dòng theo đúng luật Nạp tệp
(theo Hỏi-6): mã không có trong danh mục hiện là «sẽ tạo căn chờ», đếm riêng, không luật mới; áp → `POST /api/v1/imports` + `/batches`; hoàn tác → `/undo`. Bảng hàng
không import Nạp tệp, nên `architecture/modules.yaml` không đổi.

**Dán tràn từ dòng có sẵn.** Giữ hàng 5; câu đếm `PASTE_COPY.beyondRows` thêm lời chỉ dán vào dòng trống (chỉ với vai
có quyền thêm).

**Hai lỗi của hàng 12.** AC-5: `requestOf` (`draft-submit.ts`) gửi giá trống rõ ràng khi có «Lấy lại», máy chủ không
`coalesce` giá cũ khi giá được nói là trống (`create.ts`, `add-listing.ts`). AC-11: `nearInCompany`
(`company-config/store.ts`) gộp kết quả theo căn, giữ mã gần nhất.

Câu hỏi cho chủ kho: Hỏi-1 lối điện thoại, Hỏi-2 dán tràn, Hỏi-3 vế bấm mục thiếu của AC-13 hàng 12 — xem sổ quyết định.

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng (máy tính) → ô mã dòng trống → gõ mã, chọn gợi ý → Enter → dòng mới trong nhóm toà, con trỏ về ô
  mã dòng trống (điểm ra: vẫn ở Bảng hàng, gõ tiếp). Dán: dán khối vào ô mã dòng trống → hộp xem trước → áp → các dòng
  mới trên Bảng hàng, thông báo có nút hoàn tác.
- Biên: vai không quyền thêm không có dòng trống; khổ dưới 768 px không có dòng trống (dùng nút «Thêm căn»); Bảng
  hàng trống vẫn có dòng trống cho vai có quyền; lọc đang bật thì dòng mới có thể không hiện — thông báo nói đã thêm và
  bị lọc ẩn.
- Lỗi & quay lại: mã không có hay nhiều toà chưa chọn → bản nháp hàng 12 với mã điền sẵn, đóng bản nháp về dòng trống;
  căn đã có tin → câu trong dòng trống, liên kết mở hồ sơ; lỗi mạng khi Enter → câu lỗi trong dòng trống, mã giữ
  nguyên để Enter lại; xem trước lỗi máy chủ → hộp hiện câu lỗi và Thử lại như Nạp tệp.

### 2. Kiểm kê màn

| Màn                   | MỘT việc của màn                                    | Vào từ / ra tới                        |
| --------------------- | --------------------------------------------------- | -------------------------------------- |
| Inventory (inventory) | xem và sửa hàng như Sheet, nay thêm căn ở dòng cuối | thanh điều hướng / hồ sơ căn, bản nháp |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn       | Hiển thị gì                                                                                                                             | Người làm gì tiếp            |
| -------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| ST-inventory-loading       | inventory | khung lưới đang tải; dòng trống chưa hiện tới khi vùng sẵn sàng                                                                         | chờ                          |
| ST-inventory-empty         | inventory | Bảng hàng trống: câu trống như cũ và dòng trống vẫn ở dưới cho vai có quyền                                                             | gõ mã hay dán vào dòng trống |
| ST-inventory-error         | inventory | lỗi tải vùng như cũ; không có dòng trống khi vùng lỗi                                                                                   | Tải lại                      |
| ST-inventory-no-results    | inventory | lọc không ra dòng nào: câu không kết quả như cũ, dòng trống vẫn ở dưới; thêm xong mà bị lọc ẩn thì thông báo nói đã thêm và đang bị lọc | xoá lọc hay gõ tiếp          |
| ST-inventory-dong-trong    | inventory | dòng cuối, ô mã trống với chữ mờ «Gõ mã căn hoặc dán nhiều dòng»                                                                        | bấm vào ô mã, gõ hay dán     |
| ST-inventory-dang-go       | inventory | danh sách gợi ý dưới ô mã, đang tìm thì một dòng «Đang tìm…»                                                                            | chọn gợi ý hay Enter         |
| ST-inventory-nhieu-toa     | inventory | mỗi toà một dòng gợi ý, không dòng nào chọn sẵn                                                                                         | chọn một toà                 |
| ST-inventory-vua-them      | inventory | dòng mới trong nhóm toà, nháy nền một lần; dòng trống trống lại                                                                         | gõ mã kế                     |
| ST-inventory-khong-co      | inventory | bản nháp hàng 12 mở trong ngăn hồ sơ, ô mã có chữ đã gõ                                                                                 | điền bản nháp hay đóng       |
| ST-inventory-da-co-tin     | inventory | câu «Căn này đã có trên Bảng hàng» + liên kết «Mở hồ sơ» trong dòng trống                                                               | mở hồ sơ hay gõ mã khác      |
| ST-inventory-xem-truoc-dan | inventory | hộp xem trước: số dòng sẽ thêm, số dòng sẽ tạo căn chờ, số dòng chặn, từng dòng chặn kèm lý do                                          | Áp hay Huỷ                   |
| ST-inventory-da-ap         | inventory | các dòng mới trên Bảng hàng, thông báo «Đã thêm N căn» với Hoàn tác                                                                     | tiếp tục hay hoàn tác        |
| ST-inventory-tran-day      | inventory | xem trước hàng 5 với câu «N dòng thừa dưới đáy bảng — dán vào dòng trống cuối bảng để thêm căn»                                         | áp phần sửa ô                |
| ST-inventory-loi           | inventory | câu lỗi trong dòng trống, mã giữ nguyên                                                                                                 | Enter lại                    |
| ST-inventory-dien-thoai    | inventory | danh sách thẻ, không dòng trống; nút «Thêm căn» ở đầu                                                                                   | bấm «Thêm căn»               |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Enter ở ô mã dòng trống: thêm (một căn) hay mở bản nháp (không có, nhiều toà, Trưởng nhóm); mũi tên lên/xuống đi trong
  gợi ý; Esc đóng gợi ý rồi xoá ô; Tab rời dòng trống như rời một ô.
- Dán vào ô mã dòng trống: khối có tab hay xuống dòng luôn qua xem trước, kể cả một dòng; một mã đơn lẻ điền vào ô như gõ; tối đa 5000 dòng như Nạp tệp (ghi theo gói 200), quá thì xem
  trước báo phần vượt.
- Khổ từ 768 px mới có dòng trống; dưới đó lưới là danh sách thẻ.
- Dòng trống không vào sắp xếp, lọc hay nhóm; luôn ở cuối.

### 5. Xuất xứ component

| Component                             | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                     |
| ------------------------------------- | --------------------------------- | --------------------------------------------------- |
| DataRegion                            | mở rộng                           | thêm khe dòng thêm và khe dán thêm; lưới vẫn là một |
| ô tìm mã + gợi ý của bản nháp hàng 12 | dùng                              | cùng luật tra mã, cùng nhóm gợi ý                   |
| bản nháp hàng 12 (ngăn hồ sơ)         | mở rộng                           | nhận mã điền sẵn                                    |
| bước Xem trước của Nạp tệp            | ghép                              | cùng đánh dấu dòng và ô chọn Đầu chủ, đặt trong hộp |
| PastePreview của hàng 5               | dùng                              | dán tràn từ dòng có sẵn giữ như cũ                  |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: luồng hiển nhiên — Bảng hàng đã là danh sách với ngăn hồ sơ (`design/patterns/luoi.md`); 12b chỉ thêm một dòng
vào danh sách và dùng ngăn chi tiết cho bản nháp, không tra mẫu.

### 7. Thẻ việc

| Trường     | Giá trị                                                    |
| ---------- | ---------------------------------------------------------- |
| Ai dùng    | Đầu chủ (và Trưởng nhóm)                                   |
| Việc chính | đưa căn mình giữ vào Bảng hàng nhanh như gõ một dòng Sheet |
| Tần suất   | mỗi ngày nhiều lần                                         |
| Số bản ghi | hàng trăm trở lên                                          |
| Thiết bị   | máy tính                                                   |

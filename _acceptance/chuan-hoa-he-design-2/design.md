# VP11-2 · Bấm ô là chọn ô, mở hồ sơ bằng liên kết, ngăn đi theo dòng — thiết kế

Hàng lộ trình VP11-2 (`docs/plan/lo-trinh.json`), lát 2 của «Chuẩn hoá hệ design». Lát 1 (`chuan-hoa-he-design`) đã gộp;
mục «Cắt lát» của nó giao lát này: «mã căn là liên kết thật, nút mở ở ô số thứ tự, ngăn đi theo dòng đang chọn, Tuỳ chỉnh
sửa trong ô, vai Thành viên trung tính». Ngày 04/12 chủ kho chọn trên ảnh màn thật (trang «Bảng hàng mở căn»): **«Chọn ô
(lối A)»** — bấm một lần lên ô là chọn ô; khi ngăn đang mở, bấm ô của dòng khác thì ngăn chuyển sang căn ấy; cùng trang,
chuyển động lối A (chủ kho không gạt, rồi «Duyệt cả theo khuyên»). Audit lượt hai 04/12 thêm: chữ gợi ý của bút chì không
bao giờ hiện. Lối C (bấm đâu cũng mở) đã loại vì đi ngược luật sửa nhanh trên ô (17/11, 27/11).

Người dùng: Đầu chủ trên máy tính (Bảng hàng, mỗi ngày nhiều lần, hàng trăm căn); Quản trị sàn ở Tuỳ chỉnh của sàn và
Thành viên. Hạng T3: chạm `src/modules/identity/ui`.

## Hôm nay → sau, từng điểm

| Điều đã duyệt | Hôm nay (đo 04/12 và đọc mã) | Sau | Chỗ làm |
| --- | --- | --- | --- |
| Bấm một lần lên ô là chọn ô | đã đúng: chỉ chữ mã căn mở, phần còn lại chọn ô | giữ; bài mới đỏ khi một cú bấm lên ô khác mở hồ sơ | — |
| Mã căn là liên kết thật | `<button>` kiểu chữ: ⌘/Ctrl-bấm, bấm giữa không mở thẻ mới | thẻ `<a href>` mang địa chỉ hiện tại cộng `record=<mã>` (giữ các tham số đã có của trang); bấm thường mở ngăn tại chỗ như hôm nay; ⌘/Ctrl/Shift-bấm, bấm giữa để trình duyệt mở thẻ mới; vẫn không là chỗ dừng Tab, phím vẫn giao cho lưới | `data-region.tsx`, một hàm `recordHref` ở `record-panel.tsx` dùng chung với thẻ điện thoại (hôm nay thẻ mất lọc khi mở thẻ mới) |
| Nút mở ở ô số thứ tự khi rê | ô chỉ có số | rê lên dòng thì số nhường chỗ cho nút hình «mở hồ sơ» cao 24 px, có tên đọc và chữ gợi ý (Hỏi-2); máy không rê được: nút hiện trên dòng đang chọn (K7 lát 1); bấm nút mở đúng dòng | `data-region.tsx` (cột `row-number`) |
| Ngăn đi theo dòng đang chọn | ngăn đứng ở căn cũ khi chọn ô dòng khác | ngăn đang mở (nổi hay ghim) thì chọn một ô của dòng khác — bấm, mũi tên, Tab — đưa ngăn sang căn ấy; cùng dòng, dòng nhóm, ô hàng đầu: không đổi; ngăn có chữ đang gõ dở thì hỏi «Bỏ thay đổi?» như mọi lần rời (khuôn hồ sơ căn); địa chỉ theo Hỏi-1 | `data-region.tsx` (`onSelection`), `record-panel.tsx` |
| Dòng đang mở được tô, ô chọn đi theo | không tô; «Sau» đổi ngăn, ô chọn ở căn cũ | dòng có ngăn mở mang nền chính 10 % và vạch 2 px màu chính ở mép trái (như khung ảnh lối A); «Sau», «Trước» đưa ô chọn sang dòng mới, cùng cột (không còn cột ấy thì cột mã căn), lưới cuộn tới khi dòng ở ngoài vùng nhìn; đóng ngăn thì hết tô | `data-region.tsx`, `record-panel.tsx` |
| Chuyển động khi mở, đóng, đổi căn | 0 ms: ngăn hiện trong một khung hình, đóng là biến mất | mở: mờ dần + trượt 8 px từ phải, 200 ms, `cubic-bezier(0.22,1,0.36,1)`; đóng: mờ đi 150 ms; đổi căn: khung ngăn đứng yên, thân ngăn hiện dần 150 ms dịch 8 px theo hướng đi (xuống: từ dưới lên; lên: từ trên xuống); người tắt chuyển động: chỉ mờ (mở, đóng) hoặc đổi ngay (đổi căn); điện thoại: hồ sơ toàn màn chỉ mờ, không trượt; ghim: cột hiện ngay (bề rộng không được chuyển động), nội dung mờ + trượt như ngăn nổi | `record-panel.tsx`, lớp `animate-in` có sẵn của kho (không thư viện mới) |
| Tuỳ chỉnh sửa ngay trong ô | mọi sửa qua hộp từ «…» | bốn ô sửa trên ô bằng luật sửa trên ô (Enter, F2, gõ, bấm đúp; Enter ghi, bấm ra ngoài ghi, Esc huỷ; lỗi máy chủ báo ngay dưới ô): chữ của Nhãn riêng, tên Trường riêng, giá trị của Cách viết khác (chọn trong danh sách), tên Mẫu nhập; cùng cửa ghi `PATCH /api/v1/company-layer/…` như hộp; danh sách lựa chọn của Trường riêng vẫn sửa qua «…» → «Sửa» (kiểu danh sách không thuộc kiểu sửa trên ô); «…» giữ «Sửa» vì điện thoại không sửa trên ô | `src/modules/company-config/ui/layer-screen.tsx`, tệp mới `layer-cell-edit.tsx` |
| Vai Thành viên trung tính | mọi vai `primary-light` (màu thương hiệu) | nhãn `outline` (viền trung tính của bộ kit; `secondary` của bộ màu này là xanh — S3: sổ quyết định, dòng «approach» về nhãn vai) | `src/modules/identity/ui/members-list.tsx` |
| Chữ gợi ý cạnh bút chì | `title` trên bút chì `pointer-events-none`: không bao giờ hiện | rê lên ô sửa được thì chữ gợi ý «Bấm Enter để đổi ô này» hiện cạnh bút chì sau độ trễ gợi ý của kho; ô khoá, ô không quyền không bút chì, không chữ | `typed-cell.tsx` |

Các tệp `src/components/ui`, `src/components/reui` không đổi. Không đổi luật phím (Enter sửa, phím cách mở) của lát 1.

## Hỏi chủ kho ở Cổng Phạm vi

- **Hỏi-1 — địa chỉ khi ngăn đi theo dòng.** Đi theo dòng bằng bấm hay mũi tên có thể qua hàng chục căn liền. Khuyên:
  **thay địa chỉ tại chỗ** — mỗi căn vẫn có địa chỉ riêng (chép, gửi được), nhưng «Lùi» của trình duyệt đóng hồ sơ (về
  Bảng hàng) thay vì đi lùi qua từng căn đã lướt. «Sau», «Trước» giữ như hôm nay (mỗi lần một bước lịch sử). Lối khác:
  mỗi căn một bước lịch sử — «Lùi» đi qua từng căn, lướt 20 dòng thì phải lùi 20 lần mới về Bảng hàng.
- **Hỏi-2 — chữ của nút mở ở ô số thứ tự.** Khuyên: hình mở ngăn, chữ gợi ý và tên đọc **«Mở hồ sơ (phím cách)»** như
  khung ảnh lối A 04/12. Lối khác: «Mở <mã căn>» — rõ căn nào nhưng không dạy phím cách.

## Máy đã quyết (căn cứ ở `decisions.jsonl`)

Liên kết giữ những gì đã ở địa chỉ trang (lối tắt trạng thái, góc nhìn, nơi chốn, từ tìm — lọc cột thuộc VP11-3); ngăn theo mọi cách chọn ô, ở cả nổi và ghim; tô dòng và ô theo; số đo chuyển động; ghim không chuyển
động bề rộng (ReUI chỉ cho chuyển động vị trí và độ mờ); bốn ô Tuỳ chỉnh và «Sửa» giữ cho điện thoại; vai `outline`;
chữ gợi ý theo bút chì. Bỏ nghi thức bản mẫu trước cổng: chủ kho đã chọn trên ảnh màn thật 04/12; Cổng Bằng chứng có
ảnh và chuỗi 2–3 khung trên bản dựng.

## Thứ tự với các hàng đang chạy

VP10-4 (#181) và VP12 (#180) đã gộp: dựng trên main sau hai PR ấy. VP13 có thể đang sửa
`src/modules/company-config/ui/**` (trạng thái trống, Thuế phí) và `src/modules/identity/ui/**` (hộp Mời người): phần của
hàng này ở hai vùng ấy chỉ là sửa trong ô của Tuỳ chỉnh và màu vai; VP13 gộp trước thì lấy main mới và gỡ xung đột theo
nghĩa của cả hai hàng. Máy giữ nút của VP12 xanh với nút mở ở ô số thứ tự. VP11-3 (lọc) dựng trên hàng này.

Hồ sơ đã ký có bài đổi kỳ vọng (S3 xác định danh sách thật, mỗi hồ sơ một dòng «sửa sau ký» và ghim lại một làn trước khi
gộp): `chuan-hoa-he-design` (bài bút chì đọc `title`), có thể `lop-rieng-cua-san` (bài sửa qua hộp), `thanh-vien-chon-tu-reui`
(nhãn vai).

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → rê lên dòng 1202, nút mở hiện ở ô số thứ tự → bấm → ngăn mờ dần trượt vào, dòng 1202 tô → bấm ô
  Toà dòng 1101 → thân ngăn hiện dần căn 1101, dòng 1101 tô, ô Toà 1101 là ô chọn → «Sau» → căn kế, ô chọn và tô đi theo,
  lưới cuộn tới → Esc → ngăn mờ đi, tiêu điểm về ô mã căn của căn đang mở (điểm ra: Bảng hàng, ô chọn ở dòng cuối cùng xem).
- Biên: ⌘-bấm mã căn → thẻ mới mở đúng căn với cùng địa chỉ trang, thẻ cũ không đổi; dòng nhóm (Nhóm theo) không đưa ngăn đi; người
  tắt chuyển động → mở và đổi căn không trượt; Tuỳ chỉnh với vai không có quyền sửa → không bút chì, ô không mở sửa.
- Lỗi & quay lại: ngăn có chữ gõ dở, bấm ô dòng khác → hỏi «Bỏ thay đổi?»; «Ở lại» giữ ngăn và dòng tô ở căn cũ (ô chọn ở
  ô vừa bấm); Tuỳ chỉnh: máy chủ từ chối (tên trùng, mất mạng) → khung sửa ở lại, câu lỗi ngay dưới ô, Esc huỷ.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem, chọn, sửa căn trên lưới và mở hồ sơ căn cạnh lưới | thanh bên, liên kết `?record=` / ngăn hồ sơ, thẻ mới |
| CompanyLayer (company-layer) | Quản trị sàn sửa từng mục Tuỳ chỉnh của sàn ngay trên dòng | thanh bên, cột thứ hai / cùng màn |
| Member (members) | Quản trị sàn xem ai trong sàn với vai gì | thanh bên / hộp Mời người, Đổi vai |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung chờ của lưới như hôm nay; nút mở và tô dòng chưa có | chờ / Huỷ |
| ST-inventory-empty | inventory | trạng thái trống của lưới như hôm nay, không cột số thứ tự | Thêm căn / Nạp tệp |
| ST-inventory-error | inventory | lỗi của lưới như hôm nay; ngăn không mở | Thử lại |
| ST-inventory-no-results | inventory | không dòng khớp lọc; ngăn đang mở giữ căn đang xem, không dòng tô | Xoá lọc |
| ST-inventory-ho-so-dang-tai | inventory | thân ngăn đang tải của căn mới; dòng mới đã tô, ô chọn đã sang | chờ |
| ST-inventory-ho-so-khe-rong | inventory | như hôm nay | — |
| ST-inventory-ho-so-khe-da-dien | inventory | như hôm nay | — |
| ST-inventory-ho-so-loi | inventory | lỗi tải của căn mới trong thân ngăn; dòng vẫn tô | Thử lại / chọn dòng khác |
| ST-inventory-ho-so-khong-quyen | inventory | như hôm nay | — |
| ST-inventory-ho-so-khoa | inventory | như hôm nay | — |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory | như hôm nay; mở chỉ mờ | — |
| ST-inventory-ho-so-ban-nhap | inventory | bản nháp: bấm ô dòng khác hỏi «Bỏ thay đổi?» khi đã gõ, không thì mở căn ấy | Bỏ thay đổi / Ở lại |
| ST-inventory-ho-so-bo-ban-nhap | inventory | như hôm nay | — |
| ST-inventory-ho-so-dang-sua | inventory | đang sửa hồ sơ, bấm ô dòng khác → «Bỏ thay đổi?» | Bỏ thay đổi / Ở lại |
| ST-inventory-ho-so-sua-loi | inventory | như hôm nay | — |
| ST-inventory-ho-so-bo-thay-doi | inventory | hộp «Bỏ thay đổi?»; «Ở lại» giữ ngăn và tô ở căn cũ | Bỏ thay đổi / Ở lại |
| ST-company-layer-loading | company-layer | như hôm nay | chờ |
| ST-company-layer-empty | company-layer | như hôm nay (VP13 sửa lời mời) | nút đầu màn |
| ST-company-layer-error | company-layer | như hôm nay | Thử lại |
| ST-company-layer-no-results | company-layer | như hôm nay | Xoá lọc |
| ST-company-layer-dang-sua-o | company-layer | khung sửa trên ô, đọc lại chữ; danh sách chọn cho Cách viết khác | Enter / bấm ra ngoài ghi, Esc huỷ |
| ST-company-layer-sua-o-loi | company-layer | khung ở lại, câu lỗi của máy chủ dưới ô | sửa chữ / Esc |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bấm ô: chọn ô. Bấm chữ mã căn hay nút ở ô số thứ tự: mở ngăn. ⌘/Ctrl/Shift-bấm, bấm giữa chữ mã căn: thẻ mới.
- Ngăn mở: đổi dòng chọn (bấm, mũi tên, Home/End, PageUp/Down) → ngăn đi theo; Tab đi dọc dòng nên không đổi dòng;
  Shift mở rộng vùng thì ô gốc của vùng đứng yên và ngăn ở với ô gốc (S3: sổ quyết định, dòng «fix» về vùng Shift).
- Chuyển động chỉ dùng 150 và 200 ms, đường cong ReUI, chỉ vị trí và độ mờ; `prefers-reduced-motion` bỏ phần trượt.
- Sửa trên ô từ 768 px; dưới 768 «…» → «Sửa».

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `DataRegion` + `RecordPanel` (candidate) | mở rộng | nút mở, tô dòng, đi theo dòng, chuyển động là luật của mọi lưới có hồ sơ |
| `CellEditor` + `RegionCellEdit` (candidate) | dùng | Tuỳ chỉnh dùng đúng khuôn sửa trên ô của Bảng hàng |
| `Tooltip` (ui) | dùng | chữ gợi ý của bút chì và nút mở |
| `Badge` (reui) `outline` | dùng | vai trung tính |
| `animate-in` (tw-animate-css, đã cài) | dùng | không thêm thư viện chuyển động |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: khuôn «luoi» và «ho-so-can» của bản đồ khuôn kho đã là danh sách cạnh hồ sơ; khối lưới-bảng-tính có ngăn chi tiết
của ReUI Pro (đã thử 04/12) chọn ô khi bấm và mở chi tiết bằng nút khi rê — đúng lối A. Không cần tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ (Bảng hàng); Quản trị sàn (Tuỳ chỉnh, Thành viên) |
| Việc chính | Lướt nhiều căn, xem hồ sơ từng căn và sửa nhanh trên ô mà không mất chỗ |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | máy tính (điện thoại: thẻ và hồ sơ toàn màn) |
<!-- UX-SPEC-TEMPLATE>>> -->

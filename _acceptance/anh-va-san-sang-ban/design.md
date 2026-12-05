# Ảnh của căn và Sẵn sàng bán — thiết kế (hàng 15, T3)

Hàng 15 của lộ trình (`docs/plan/lo-trinh.json`, mã phạm vi G4, G5): đầu chủ tải ảnh lên hồ sơ căn, đổi ảnh bìa, gỡ ảnh, và
bấm «Sẵn sàng bán» để căn lên Đang bán khi đủ điều kiện. Chỉ căn Sẵn sàng bán mới được gửi cho khách (hàng 16), nên hàng này
đứng đầu chuỗi dài nhất của lộ trình: 15 → 16 → 17 → 18.

## Căn cứ đã chốt (không hỏi lại)

- Chỗ của hàng trong hồ sơ căn là khe khuôn đã chừa ở VP10-2 (`design/patterns/ho-so-can.md`, chủ kho duyệt 29/11): phần 1
  ảnh bìa và dải ảnh (`record-photos`), phần 7 «Hình ảnh» hai ngăn Gửi được và Nội bộ (`record-photo-manager`), nút
  `record-ready` ở đầu phần 4 — nút viền, không phải nút chính (sổ `khung-luoi-va-ngan-chi-tiet-2#d-20261129T061438Z-4`).
  Điện thoại: ảnh đầu hồ sơ tràn hết bề ngang; máy tính nằm trong lề của thân.
- Quỹ hàng đã dựng ảnh ba ngăn (ADR-0014, hàng 18 và `va-anh-ban-that`), luật «Sẵn sàng bán» một chạm (Tham chiếu luật 17,
  `packages/core/src/listing/status.ts` ở commit `1729b11f`): máy kiểm mã căn, giá, pháp lý, hiện trạng; ngày 06/11
  chủ kho chốt thiếu ảnh thật không chặn lên Đang bán (chưa dựng ở Quỹ hàng). Hàng này mang sang phần dùng được, ghi nguồn.
- Bài học Quỹ hàng: ảnh trên 4,5 MB bị nền chạy Vercel chặn; sửa, xoá ảnh lỗi mà không báo (`va-anh-ban-that`).
- Pháp lý và hiện trạng đã điền được ở hồ sơ (hàng 3g, «Sửa» của VP10-4); hàng này chỉ đọc hai trường ấy.
- Luật sản phẩm: SP-1 (tệp là dữ liệu của sàn, cách ly như dòng), SP-4 (phần nội bộ không ra trang khách — dữ liệu ảnh công
  khai dựng từ luật ẩn). Không bản sao trên máy (AGENTS.md: ngoại tuyến sau MVP).

## Người dùng thấy gì

### Ảnh đầu hồ sơ (phần 1)

Ba ứng viên ReUI, ảnh trên màn thật ở bốn khổ, Hỏi-1:

| Lối | Theo | Dáng |
| --- | --- | --- |
| A (khuyên) | `product-detail-5` — khối đã làm thân điện thoại của hồ sơ căn | Ảnh lớn 4:3, số «1/8» ở góc; dải ảnh nhỏ ngay dưới, bấm ảnh nhỏ đổi ảnh lớn; điện thoại vuốt ngang dải |
| B | `c-carousel-10` | Ảnh 16:9, ảnh nhỏ nổi trên mép dưới ảnh lớn; thấp hơn A |
| C | `c-attachment-3` | Chỉ một dải ảnh vuông, ảnh bìa đầu dải có nhãn «Bìa»; thấp nhất, không ảnh lớn |

Khuyên A: hồ sơ «đọc từ trên xuống: thấy căn (ảnh)» (triết lý khuôn), A là chính khối đã chọn cho thân điện thoại nên hồ sơ
một dáng; B che một phần ảnh bằng ảnh nhỏ; C bỏ mất ảnh lớn — đúng thứ đầu khách cần nhìn. Căn chưa có ảnh: phần 1 không để
dấu (luật khe rỗng), phần 7 mời thêm ảnh.

### Phần «Hình ảnh» (phần 7)

- Tên phần «Hình ảnh», bên phải một nút viền «Thêm ảnh» (người được thêm). Hai thẻ «Gửi được n» và «Nội bộ n».
- Lưới ảnh vuông ba cột (theo `c-sortable-7`, không kéo xếp). Ảnh bìa có nhãn «Bìa» và luôn đứng đầu; còn lại theo lúc thêm,
  cũ trước (Hỏi-4).
- Mỗi ảnh một «…» (tên đọc «Việc với ảnh n»): «Đặt làm ảnh bìa» (chỉ ngăn Gửi được), «Chuyển sang Nội bộ» / «Chuyển sang Gửi
  được», «Xoá ảnh» (cuối, chữ đỏ). Gỡ là đảo được nên làm ngay, không hộp xác nhận: ảnh rời lưới, thông báo nổi «Đã xoá ảnh» có
  «Hoàn tác» (luật «Lưu» của `design/behaviors.md`; Hỏi-8).
- Thêm ảnh: «Thêm ảnh» mở bộ chọn tệp của máy (điện thoại: Chụp ảnh · Thư viện · Tệp, do máy vẽ), chọn nhiều; máy tính còn
  kéo thả vào phần và dán (⌘V, Ctrl+V). Ảnh vào ngăn đang mở. Mỗi ảnh đang tải là một ô chờ có tên tệp và thanh tiến độ; lỗi một ảnh là
  ô đỏ nói lý do và nút «Bỏ», không chặn ảnh khác. Mạng hay máy chủ lỗi giữa chừng → ô đỏ «Chưa tải lên được — thử lại» có
  «Thử lại» và «Bỏ»; lần hỏng không để lại dòng hay byte nào (bản lớn và bản nhỏ ghi cùng một lần, hỏng thì bỏ cả hai). Ảnh đầu tiên vào ngăn Gửi được thành ảnh bìa.
- Ngăn Nội bộ với người không được xem: thẻ có khoá, không số đếm, nội dung «Chỉ người giữ căn và trưởng nhóm xem».
- Lỗi đổi bìa, chuyển ngăn, gỡ: một thông báo nổi nói việc nào không thành («Không đặt được ảnh bìa — thử lại»…), ảnh về
  trạng thái máy chủ (bài học `va-anh-ban-that` AC-5).

### «Sẵn sàng bán» (đầu phần 4)

- Hỏi-9 (khuyên B, hình 7): «Sẵn sàng bán» là nhãn trạng thái, không phải nút — chữ ấy gọi tên một trạng thái nên trái luật
  H1 «nút = động từ + danh từ». Khi lần chào Chưa đủ để rao hay Tạm ngừng, mọi vai thấy ở cuối phần 4 một nhãn: «Sẵn sàng
  bán» (xanh, dấu tích) khi đủ điều kiện (Hỏi-2), hoặc «Chưa sẵn sàng bán» kèm «thiếu pháp lý, hiện trạng» đúng điều thiếu
  theo thứ tự. Cho thuê: «Sẵn sàng cho thuê».
- Nút viền «Đưa lên Đang bán» (cho thuê theo nhãn Đang bán của bên cho thuê) cạnh nhãn, chỉ khi đủ điều kiện và người có
  `activateListing` (căn mình giữ hay chưa ai giữ; trưởng nhóm mọi căn). Chưa đủ thì không có nút — nhãn đã nói thiếu gì,
  «Còn thiếu» của phần 4 (hàng 3b) vẫn chỉ chỗ điền.
- Bấm: máy chủ kiểm lại điều kiện. Đủ → lần chào thành Đang bán, nhãn và nút rời phần 4. Dữ liệu vừa đổi ở chỗ khác mà nay
  thiếu → thông báo nổi «Chưa lên Đang bán được» kèm «Còn thiếu: …», không đổi gì, nhãn vẽ lại.
- Nhãn: `ReadyToList` nay là kiểu hành động; hàng này đổi thành nhãn trạng thái (đủ / chưa đủ) và thêm nhãn hành động «Đưa
  lên Đang bán» qua `/ontology-add` ở S3. Lối A (giữ nút «Sẵn sàng bán») thì không đổi nhãn.
- Một luật một chỗ: hàm thuần `readyToList` trong mô-đun listings; nút và máy chủ (cửa ghi của nút) dùng nó; hàng 16 dùng nó
  khi chọn căn gửi khách (Hỏi-3).

## Giới hạn (Hỏi-6)

| Giới hạn | Giá trị khuyên | Vì sao |
| --- | --- | --- |
| Loại tệp | JPEG, PNG, WebP. Ảnh HEIC của iPhone: bộ chọn ảnh của iPhone tự đổi sang JPEG; HEIC kéo từ máy Mac bị từ chối với câu «Ảnh HEIC chưa đọc được — xuất sang JPEG rồi thêm lại» | Trình duyệt ngoài Safari không đọc được HEIC để thu nhỏ và bỏ thông tin ẩn |
| Cỡ tệp trên máy | ≤ 20 MB mỗi ảnh | Ảnh điện thoại thường 2–8 MB; trần chặn tệp lạ |
| Cỡ lưu | Trình duyệt thu về cạnh dài 2560 px (WebP, vắng thì JPEG, chất lượng 0,85) và bản nhỏ 480 px; máy chủ nhận ≤ 4 MB mỗi bản | Dưới trần 4,5 MB của Vercel nên ảnh đi qua `/api/v1` như mọi lần ghi; đủ nét cho trang khách |
| Bản gốc | Không giữ | Vẽ lại trên canvas làm rơi mọi thông tin ẩn, kể cả vị trí chụp; máy chủ vẫn tự gỡ khối thông tin ẩn còn sót. Lối khác còn sống: giữ bản gốc, tải thành nhiều phần dưới 4,5 MB qua `/api/v1` — giá: kho lớn gấp 3–5 lần, thêm bước ghép phần và bộ gỡ vị trí trên bản gốc; không đảo được về sau cho ảnh đã tải mà không giữ |
| Số ảnh | 30 ảnh Gửi được và 20 ảnh Nội bộ mỗi lần chào; một lần chọn tối đa 20 | Đủ cho một căn; chặn tải nhầm cả thư viện |

## Mô hình dữ liệu

- Thực thể mới `ListingPhoto` theo RESO `Media` (MediaKey, Order, PreferredPhotoYN, MimeType, ImageWidth, ImageHeight;
  ngăn ánh xạ `Permission`: Gửi được ↔ Public, Nội bộ ↔ Private). Ảnh **thuộc lần chào** (`listingId`) — RESO gắn Media vào
  Property, tức lần chào (Hỏi-5). Bảng `listing_photos` có `company_id`, luật theo dòng bật và ép; ngăn Nội bộ đọc thêm điều
  kiện người giữ căn hoặc trưởng nhóm. Ảnh nội bộ không là ảnh bìa; mỗi lần chào một ảnh bìa còn hiệu lực.
- Gỡ: dòng ảnh giữ dấu đã gỡ (ai, lúc nào); «Hoàn tác» bỏ dấu ấy. Byte giữ 30 ngày để hoàn tác và cứu ảnh gỡ nhầm, rồi
  xoá hẳn cả hai bản; trong 30 ngày ấy đường đọc byte của ảnh đã gỡ vẫn trả không tìm thấy (Hỏi-8). Cách dọn byte quá hạn
  quyết ở Gate 1.5 cùng chỗ lưu.
- Hai hành động mới trong `ontology/actions.yaml`: `manageListingPhotos` (thêm, đổi bìa, chuyển ngăn, gỡ — ListAgent own,
  TeamLead company) và `viewInternalPhotos` (ListAgent own, TeamLead company). Xem ngăn Gửi được theo `viewListings` (Hỏi-7).
- Nơi giữ byte: quyết ở Gate 1.5 kèm giá, trang quyết định riêng. Hướng đang nghĩ: kho tệp riêng tư của Supabase sau một
  giao diện `PhotoStore`, đường đối tượng `<company_id>/<photo_id>/<full|thumb>`, máy chủ trả byte qua một đường `/api/v1` kèm `no-store`, không link ký (sổ S2, trang 0064); máy dev, CI và lượt
  chấm dùng bản Postgres của cùng giao diện (bảng byte có cùng luật theo dòng) — chạy được không cần khoá.
- Dữ liệu ảnh công khai (hàng 17 dùng): hàm `publicPhotos` chỉ trả ảnh Gửi được còn hiệu lực, bìa trước, mỗi ảnh chỉ thứ tự,
  rộng, cao — không mã người thêm, không ngày, không ngăn, không mã nội bộ nào (SP-4).

- Bộ nhớ trên máy: byte ảnh của cả hai ngăn trả `Cache-Control: private, no-store` — trình duyệt không ghi ảnh vào bộ nhớ
  đệm trên đĩa (AGENTS: không bản sao dữ liệu sàn trên máy cho tới khi có ngoại tuyến). Giá: mỗi lần mở hồ sơ tải lại ảnh;
  ảnh đã thu về 2560 px và bản nhỏ 480 px nên nhẹ. Không danh sách hay mã ảnh nào ghi vào localStorage, sessionStorage,
  IndexedDB hay Cache Storage.

## Ngoài phạm vi

- Đổi thứ tự ảnh bằng kéo (Hỏi-4) · che vùng ảnh · ảnh tự có từ mã căn (danh mục chưa mang ảnh).
- Gửi link (16), trang khách hiện ảnh (17), xem trước link trên Zalo (K7).
- Chụp ảnh khi mất mạng, ảnh chờ trên máy — ngoại tuyến sau MVP.
- Số ảnh tối thiểu theo sàn ở Cài đặt sàn; mang ảnh sang lần chào mới của cùng căn («Lấy lại thông tin lần chào trước», 12).
- Chặn mọi đường lên Đang bán ở Bảng hàng và nhập tệp (Hỏi-3).

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Bảng hàng → bấm căn → hồ sơ căn → «Thêm ảnh» → chọn ảnh → ô chờ → ảnh vào ngăn, ảnh đầu thành bìa → nhãn «Sẵn sàng
  bán» → «Đưa lên Đang bán» → Đang bán (điểm ra: hồ sơ căn, trạng thái «Đang bán»).
- Biên: căn chưa có ảnh (phần 1 không dấu, phần 7 mời); người không được thêm (không «Thêm ảnh», không «…»); ngăn Nội bộ bị
  khoá; đủ 30 ảnh (thêm bị từ chối với câu nói trần).
- Lỗi & quay lại: tệp sai loại hay quá cỡ → ô đỏ nói lý do, «Bỏ»; mất mạng hay máy chủ lỗi khi tải → ô đỏ «Chưa tải lên được —
  thử lại»; đổi bìa, chuyển ngăn, xoá lỗi → thông báo nổi, ảnh về trạng thái máy chủ; chưa đủ điều kiện →
  nhãn «Chưa sẵn sàng bán» liệt điều thiếu, không có nút, «Còn thiếu» chỉ chỗ điền; máy chủ từ chối lúc bấm → thông báo nổi.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inventory | Đọc và làm việc với một căn trong hồ sơ căn: thêm, xem, đổi bìa, xoá ảnh; đưa căn lên Đang bán | Bảng hàng / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-ho-so-anh-dang-tai | inventory | Phần 1 không dấu tới khi có danh sách; phần 7 khung lưới chờ ba ô | Chờ |
| ST-inventory-ho-so-anh-trong | inventory | Phần 1 không dấu; phần 7 «Chưa có ảnh gửi được cho khách», «Ảnh ở ngăn này mới ra trang khách.», máy tính thêm «Kéo ảnh vào đây, hoặc dán bằng ⌘V (Ctrl+V trên Windows)» | «Thêm ảnh» |
| ST-inventory-ho-so-anh-co-anh | inventory | Phần 1 theo lối chọn ở Hỏi-1; phần 7 lưới ba cột, «Bìa» ở ảnh đầu | Xem, «…», «Thêm ảnh» |
| ST-inventory-ho-so-anh-dang-gui | inventory | Ô chờ: tên tệp, thanh tiến độ | Chờ |
| ST-inventory-ho-so-anh-loi-tep | inventory | Ô đỏ: lý do (loại, cỡ, số), tên tệp, «Bỏ» | «Bỏ», chọn ảnh khác |
| ST-inventory-ho-so-anh-loi-gui | inventory | Ô đỏ «Chưa tải lên được — thử lại», «Thử lại», «Bỏ» | Thử lại |
| ST-inventory-ho-so-anh-loi-viec | inventory | Thông báo nổi «Không … được — thử lại»; ảnh về trạng thái máy chủ | Làm lại |
| ST-inventory-ho-so-anh-khong-quyen | inventory | Lưới chỉ xem, không «Thêm ảnh», không «…» | Xem |
| ST-inventory-ho-so-anh-noi-bo-khoa | inventory | Thẻ «Nội bộ» có khoá, không số; «Chỉ người giữ căn và trưởng nhóm xem» | Xem Gửi được |
| ST-inventory-ho-so-anh-go | inventory | Ảnh rời lưới; thông báo nổi «Đã xoá ảnh» · «Hoàn tác» | Hoàn tác hoặc để vậy |
| ST-inventory-ho-so-san-sang-thieu | inventory | Nhãn «Chưa sẵn sàng bán» · «thiếu …», không có nút; máy chủ từ chối lúc bấm → thông báo nổi «Chưa lên Đang bán được» · «Còn thiếu: …» | Điền qua «Còn thiếu» |
| ST-inventory-ho-so-san-sang-du | inventory | Nhãn «Sẵn sàng bán»; người có quyền thấy nút «Đưa lên Đang bán» | «Đưa lên Đang bán» |
| ST-inventory-ho-so-san-sang-xong | inventory | Trạng thái «Đang bán», nhãn và nút rời phần 4 | Gửi khách (hàng 16) |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Nút đầu phần 28 px từ 768 px, 44 px dưới 768 px; «…» trên ảnh 32 px, 44 px dưới 768 px.
- Tiêu điểm: gỡ xong tiêu điểm về ảnh kế (hay «Thêm ảnh» khi hết); thêm xong tiêu điểm giữ ở «Thêm ảnh».
- Dán ⌘V chỉ khi con trỏ không ở ô nhập chữ; kéo thả chỉ trên phần «Hình ảnh».
- Số: «1/8», «Gửi được 8».

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Section (khung hồ sơ) | dùng | đầu phần chung, luật 44/28 px |
| Tabs (shadcn, cài bằng CLI) | dùng | hai ngăn |
| DropdownMenu, Button, Progress, Badge | dùng | «…», nút, tiến độ, «Bìa» |
| Ảnh đầu hồ sơ (theo `product-detail-5`) | ghép | ảnh lớn + dải ảnh nhỏ từ thành phần sẵn có |
| Lưới ảnh (theo `c-sortable-7`) | ghép | lưới vuông, bỏ kéo xếp |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hàng điền khe của khuôn `ho-so-can` (ngăn chi tiết cạnh Bảng hàng); chỗ phần đã duyệt ở VP10-2 — luồng hiển nhiên,
không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ giữ căn, Trưởng nhóm; Đầu khách xem |
| Việc chính | Đưa ảnh của căn vào hồ sơ và đưa căn lên Đang bán khi đủ điều kiện |
| Tần suất | mỗi ngày |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Ứng viên ReUI

- Ảnh đầu hồ sơ: `product-detail-5` (khuyên), `c-carousel-10`, `c-attachment-3` — ảnh cùng căn, cùng dữ liệu ở 360, 414,
  1024, 1440 trong `figures/`.
- Lưới ảnh: `c-sortable-7` (Frame + lưới). Vùng thả: ghép từ thành phần sẵn có — `c-file-upload-10` dùng khung riêng, trái luật
  một họ khung trong hồ sơ.

## Vùng tệp

Khe của hàng: `record-parts/photos.tsx`, `record-parts/photo-manager.tsx`, `record-parts/ready.tsx`; mã riêng dưới
`src/modules/listings/ui/photos/`; luật thuần `src/modules/listings/photos.ts`, `src/modules/listings/ready.ts`; cửa máy chủ
`src/app/api/v1/listings/[id]/photos/**`, `src/app/api/v1/listing-photos/**`; migration mới; ca trong bộ kiểm cách ly. Không
sửa khung hồ sơ, Bảng hàng, phần «Chủ nhà». Tệp dùng chung cần chạm: `ontology/` (thực thể, nhãn, hành động),
`architecture/modules.yaml` nếu cần, trang thử `/proto/ho-so-can` (đứng thay của hàng 15 thay bằng phần thật với ảnh mẫu).

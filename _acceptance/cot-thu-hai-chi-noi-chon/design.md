# Thiết kế — cột thứ hai chỉ nơi chốn (IA-3)

Hàng IA-3 của lộ trình. Chủ kho chọn lối B ở Cổng Đáng 2026-12-06: cột thứ hai của Bảng hàng chỉ liệt kê nơi chốn;
trạng thái lên một dải thẻ ngay trên bảng; góc nhìn đã lưu vào nút «Góc nhìn» trên thanh công cụ; nút gập cột làm như
mẫu Verve, vì «tôi thấy inventory đang lỗi». Hàng này lật chỗ hiện của 2c (lưu, mở lại, đổi tên, xoá giữ nguyên), dời
sáu lối tắt trạng thái của 2a lên trên bảng, giữ cây địa lý của 2d.

## Hôm nay (main 870dec6d)

- `src/app/(app)/nav.ts` dựng mục Bảng hàng: «Tất cả hàng», rồi nhóm «Theo trạng thái» sáu lối tắt; `navFor` nối thêm các
  nhóm dự án (`geoSections`) và nhóm «Góc nhìn của tôi» (`savedViewsSection`). Ở 1440 × 900 danh sách cao hơn khung và
  có bốn kiểu mục (đo của phiên IA).
- Lối tắt trạng thái được lưới nhận tại chỗ (`use-geo-place.ts`) và chỉ thay bộ lọc cột Trạng thái
  (`chuan-hoa-he-design-3#d-20261206T155417Z-19`); bộ lọc ấy ghi về `status=` trên đường dẫn (`filter-address.ts`).
- Nút gập (`app-shell/second-column.tsx`): `Button size="icon-sm"` 28 × 28, cố định giữa cửa sổ, chữ nhắc bằng `title`
  (trình duyệt trễ), bề rộng cố định `w-56`; trạng thái gập nhớ bằng cookie `app_shell_cot2`.

## Sẽ làm

1. **Cột thứ hai của Bảng hàng chỉ nơi chốn.** Bỏ nhóm «Theo trạng thái» khỏi `NAV` và bỏ `savedViewsSection` khỏi
   `navFor`. Cột còn «Tất cả hàng», rồi mỗi dự án một nhóm với các toà (2d giữ nguyên, kể cả chọn tại chỗ và giữ bộ lọc
   khác). Một kiểu mục, không số. Ngăn điện thoại cùng các mục.
2. **Dải thẻ trạng thái ngay trên bảng.** Một hàng thẻ «Tất cả hàng» rồi sáu trạng thái theo `STATUS_ORDER`, nhãn từ
   bảng nhãn, không số. Thẻ sáng theo bộ lọc cột Trạng thái: không lọc → «Tất cả hàng»; đúng một trạng thái → thẻ đó;
   nhiều trạng thái (chọn ở ô lọc cột) → không thẻ nào sáng, dải «Đang lọc» nói rõ. Bấm một thẻ thay bộ lọc cột Trạng thái
   bằng đúng trạng thái đó, tại chỗ, giữ nơi đang chọn, ô gõ, bộ lọc khác, sắp xếp, nhóm và góc nhìn đang mở; «Tất cả hàng»
   chỉ bỏ bộ lọc Trạng thái. Một trạng thái lọc duy nhất: dải thẻ, ô lọc cột và «Đang lọc» đọc và ghi cùng một bộ lọc
   của lưới, đường dẫn mở lại đúng thẻ. Thẻ là nút có `aria-pressed`, đi bằng Tab. Trên điện thoại dải nằm trên danh sách
   thẻ căn, một hàng cuộn ngang, vùng chạm 44 px.
3. **Nút «Góc nhìn» trên thanh công cụ.** Thay chỗ của nhóm «Góc nhìn của tôi»: một nút mở trình đơn liệt các góc nhìn
   đã lưu của người dùng; góc nhìn đang mở sáng và mang dấu «đã đổi» khi bố cục khác bản lưu; chọn một mục mở nó
   (`?view=`); mỗi mục có «…» đổi tên, xoá bằng hộp tên và lời xác nhận của 2c; chưa có góc nhìn thì trình đơn có câu trống
   của 2c. Nút «Lưu góc nhìn» và hai nút lưu thay đổi của 2c ở nguyên chỗ. Trên điện thoại nút ở thanh công cụ của danh
   sách thẻ. Hỏi-1: nút đọc «Góc nhìn» kèm tên góc nhìn đang mở.
4. **Nút gập như Verve.** Nút nằm trên mép phải của cột, giữa chiều cao của cột, vùng bấm 28 × 48; đưa chuột hay đưa tiêu
   điểm thì chữ nhắc «Gập cột thứ hai» / «Mở cột thứ hai» hiện ngay (`Tooltip` của kho, không trễ; bỏ `title`). Mép cột
   kéo được để đổi bề rộng trong khoảng 192–320 px (mặc định 224), bằng `Resizable` của kho như quyết định 0031 dặn;
   phím mũi tên trên mép cũng đổi bề rộng. Bấm (không kéo) ở bất kỳ đâu trên mép cũng gập như Verve, khung sáng trùng
   hộp nút (sửa L1, L2 ở dưới). Trạng thái gập nhớ qua tải lại như hôm nay. Hỏi-2: bề rộng kéo cũng nhớ qua
   tải lại.
5. **Lỗi chủ kho thấy.** Đã tái hiện bằng cách đo bản chạy của main (mục «Lỗi đã tái hiện» dưới); bài đỏ trên main
   trước khi sửa. Chưa có bản bấm thử của thiết kế mới (Hỏi-4).
6. **Bài cũ đổi chỗ đo, không bỏ.** Bài của 2a (`tests/app-shell-status-shortcuts.test.tsx`) đo dải thẻ; bài của 2c
   (`tests/second-column-views.test.tsx`, `tests/e2e-db/goc-nhin.spec.ts`) đo nút «Góc nhìn»; bài của 2d và App Shell
   (`tests/dia-ly.test.tsx`, `tests/e2e/app-shell.spec.ts`, `tests/e2e-db/dia-ly.spec.ts`) đổi chỗ chúng giả định có mục
   trạng thái hay góc nhìn trong cột. Mỗi bài đổi giữ số điều nó khẳng định.

## Sẽ KHÔNG làm

- Cột thứ hai của Danh bạ (nhóm «Theo loại») và của Đã gửi: luật «cột chỉ nơi chốn» áp cả ứng dụng, nhưng hàng này chỉ
  nhận Bảng hàng; Danh bạ thành một hàng sau.
- Đếm số trên thẻ trạng thái hay trên mục cột (luật «không số» của 2c, 2d).
- Đổi cách lưu, mở lại, đổi tên, xoá góc nhìn (2c giữ nguyên), hay chia sẻ góc nhìn cho người khác.
- Thẻ chọn nhiều trạng thái một lúc: dải thẻ là lối tắt một trạng thái; chọn nhiều vẫn ở ô lọc cột.
- Đổi thanh bên (rail) của App Shell hay cách cột vào ngăn trên điện thoại.

## Lỗi đã tái hiện

Đo trên bản chạy của main 870dec6d (dữ liệu mẫu, 1024 × 768 và 1440 × 900, tối), 2026-12-08:

- **L1 — mép sáng mà bấm không ăn.** Rê chuột ở bất kỳ đâu dọc mép cột (dải 12 px cao 836 px), mép đổi màu và nút hiện
  khung như một chỗ bấm được; bấm vào mép ngoài ô 28 × 28 của nút thì không gì xảy ra (`data-state` vẫn `open`, con trỏ
  `auto`). Mẫu Verve: cả mép là một nút, bấm đâu trên mép cũng gập.
- **L2 — khung sáng lệch khỏi nút.** Khung hiện khi rê chuột cao 31,5 px trong khi nút cao 28 px: dải thừa 3,5 px phía
  trên, mũi tên nằm lệch xuống trong khung.
- **L3 — không chữ nhắc.** Nút chỉ có `title`; rê chuột 2 giây không có phần tử chữ nhắc nào (`[role=tooltip]` đếm 0).

L3 đã là AC-6. AC-8 là L1 và L2: bài đỏ trên main trước khi sửa. Hỏi-3 xin chủ kho xác nhận đây là lỗi anh thấy.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: mở Bảng hàng → cột thứ hai chọn một dự án hay toà → dải thẻ chọn «Đang bán» → lưới còn căn đang bán của toà
  ấy, «Đang lọc» đọc «Trạng thái: Đang bán» (điểm ra: mở một căn, hay mở «Góc nhìn» lưu bố cục).
- Góc nhìn: thanh công cụ «Góc nhìn» → chọn một góc nhìn → lưới mở bố cục ấy, mục sáng trong trình đơn; đổi bố cục → dấu
  «đã đổi», «Lưu thay đổi» / «Lưu thành góc nhìn mới».
- Biên: lọc nhiều trạng thái ở ô lọc cột → không thẻ nào sáng; chưa có góc nhìn → trình đơn có câu trống; cột gập → lưới
  rộng ra, nút gập ở mép trái vùng làm việc.
- Lỗi & quay lại: tải góc nhìn lỗi → câu «không đọc được» của 2c trong trình đơn, lưới vẫn dùng được; «Tất cả hàng» ở
  dải thẻ bỏ lọc trạng thái, «Tất cả hàng» ở cột bỏ nơi chốn.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inventory | Tìm và lọc căn của sàn theo nơi chốn và trạng thái | Thanh bên «Bảng hàng» / hồ sơ một căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Khung xương của lưới; dải thẻ và cột hiện ngay (dựng ở máy chủ) | Chờ |
| ST-inventory-empty | inventory | Lưới trống với câu trống của sàn; dải thẻ vẫn bấm được | Bỏ lọc bằng «Tất cả hàng» hay «Xoá tất cả» |
| ST-inventory-filtered-empty | inventory | Không căn nào khớp lọc; thẻ đang sáng giữ nguyên | Bấm «Tất cả hàng» ở dải thẻ |
| ST-inventory-error | inventory | Câu lỗi của lưới với nút tải lại | Tải lại |
| ST-inventory-views-empty | inventory | Trình đơn «Góc nhìn» có câu «chưa có góc nhìn» của 2c | «Lưu góc nhìn» |
| ST-inventory-views-unreadable | inventory | Trình đơn «Góc nhìn» có câu không đọc được của 2c | Thử lại sau; lưới vẫn dùng |
| ST-inventory-column-folded | inventory | Cột gập, lưới rộng hết; nút gập ở mép | Bấm nút gập để mở |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Dải thẻ: một nút mỗi thẻ, `aria-pressed`; Tab đi qua từng thẻ; Enter/Space bấm. Dưới 768 px một hàng cuộn ngang, vùng
  chạm 44 px; từ 768 cỡ nút của kho.
- Nút gập: Enter/Space gập/mở; chữ nhắc hiện khi tiêu điểm hay đưa chuột, không trễ; mép kéo có vai `separator`, phím
  mũi tên đổi bề rộng 16 px mỗi lần, kẹp 192–320 px.
- Trình đơn «Góc nhìn»: phím mũi tên đi trong trình đơn, Esc đóng và trả tiêu điểm về nút.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Dải thẻ trạng thái | ghép (`Button` của kho trong một nhóm) | Nút có `aria-pressed` làm được việc lọc một chạm; quyết định 0023 không cho xuống bậc ReUI |
| Nút «Góc nhìn» | ghép (`DropdownMenu` của kho + `SavedViewMenu`, `ViewNameDialog` của 2c) | Trình đơn của nhà cung cấp, mục giữ hành vi 2c |
| Nút gập | mở rộng (`Button`, `Tooltip` của kho) | Đổi cỡ vùng bấm, chữ nhắc không trễ |
| Mép kéo | dùng (`Resizable` của kho) | Quyết định 0031: mọi chỗ kéo đổi rộng dùng lại Resizable |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Bảng hàng là màn mẫu của nhóm khuôn `luoi` (`design/patterns/luoi.md`): lưới với hồ sơ mở bên; hàng này chỉ dời
lối lọc trong cùng khuôn, không đổi khuôn — luồng hiển nhiên, không tra mẫu ngoài. Đối chiếu mẫu Verve CRM của ReUI cho
nút gập (wiki/decisions/0050-app-shell-theo-verve.md).

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách, Trưởng nhóm |
| Việc chính | Tìm căn theo khu và trạng thái để chào khách hay cập nhật |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Câu hỏi cho chủ kho (Cổng Phạm vi)

- **Hỏi-1** — Khi đang mở một góc nhìn, nút đọc «Góc nhìn: <tên>» (khuyến nghị: người thấy ngay mình đang xem gì, vì góc
  nhìn rời cột thì không còn mục sáng ở cột) hay luôn chỉ «Góc nhìn». Giá: một dòng mã, đảo được.
- **Hỏi-2** — Bề rộng cột sau khi kéo nhớ qua tải lại (khuyến nghị: cookie như trạng thái gập) hay về 224 px mỗi lần tải.
  Giá: một cookie, đảo được.
- **Hỏi-3** — Lỗi nút gập anh thấy có phải L1 (mép sáng mà bấm không ăn) hay L2 (khung sáng lệch khỏi nút) không
  (khuyến nghị: coi L1 và L2 là lỗi ấy, viết bài đỏ cho cả hai). Nếu là lỗi khác, anh tả một câu; máy tái hiện và thêm vào
  AC-8 trước S3.
- **Hỏi-4** — Duyệt dáng ở Cổng Phạm vi bằng chữ cộng ảnh hôm nay và mẫu Verve (khuyến nghị: dải thẻ, trình đơn, chữ nhắc
  là thành phần có sẵn của kho; dáng sai thì sửa ở S3 hay Cổng Bằng chứng), hay máy dựng trước một bản bấm thử cho riêng
  cột và nút gập (`nav.ts`, `app-shell/**`, ngoài vùng của dãy A) rồi mới trình. Giá lối hai: thêm một lượt dựng và một
  lượt người xem trước S3; dải thẻ và nút «Góc nhìn» vẫn duyệt bằng chữ vì thanh công cụ của lưới đang trong vùng dãy A.

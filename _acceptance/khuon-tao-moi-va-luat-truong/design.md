# Khuôn tạo mới và luật trường (VP10-4) — thiết kế

Hàng lộ trình VP10-4, lát chuẩn hoá thứ tư của họ VP10. Mở rộng ngày 04/12/2026 thành «tạo và sửa một căn cùng một khuôn».

## Căn cứ đã chốt (không hỏi lại)

- 29/11, phiên tư vấn «tạo mới»: lối A — tạo trong ngăn hồ sơ ở dạng bản nháp (G-2911-108); «Nhận» bản rà khuôn bản nháp
  và mười luật trường T1–T10, T5 đã sửa (G-2911-112). Nguồn: `TV-tao-moi-ra-soat-khuon-va-truong-2026-11-29.md` ở thư mục
  ghi chú của đợt (mục 1c, 1d, 2c, 4, 5).
- 04/12, phiên Hồ sơ căn (https://claude.ai/artifact/6MXhUFmhWipH2M3BKhhwSv): «Chọn lối A» — một «Sửa» cho cả hồ sơ, sửa
  ngay trong ngăn, một «Lưu» ở đáy; thay Hỏi-10 của hàng 3h (27/11). Trạng thái giữ lối chạm nhãn (hàng 3d).
- 04/12, phiên Bảng hàng mở căn (https://claude.ai/artifact/FQpYBiTVGQtcdJ2UcZWSVq): đầu Bảng hàng chỉ một nút chính
  «Thêm căn» ở mọi khổ; «Nạp tệp» vào Tuỳ chỉnh của sàn ngay trên «Mẫu nhập», theo quyền nạp tệp; giữ lời mời nạp tệp khi
  Bảng hàng trống. Bấm ô vẫn là chọn ô (không thuộc hàng này, VP11-2).
- 04/12, «Duyệt cả theo khuyên»: gom các quyết định còn chờ (PR #178).

## Cách làm

### 1. Bản nháp là một trạng thái của khuôn hồ sơ căn

`RecordPanel` và khung hồ sơ (`listing-record.tsx`, `listing-record-full.tsx`) nhận thêm trạng thái `draft`. Ở trạng thái
ấy:

- Đầu ngăn: «Căn mới» kèm nhãn «Bản nháp»; chỉ còn Đóng (không Chép đường dẫn, Ghim, Trước, Sau, «…»).
- Phần 2 (tóm tắt) giữ nguyên dáng: trạng thái «Chưa đủ để rao» bên trái, giá bên phải, dòng «dự án · loại hình» khi đã
  chọn căn (luật «Thân hồ sơ căn»).
- Phần 5 «Căn» và phần 6 «Lần chào đang mở» hiện dòng có ô thay dòng chữ; phần 8 «Các lần chào» có khe mới
  `record-reuse` («Lấy lại thông tin lần chào trước»); các phần còn lại rỗng theo luật khe rỗng.
- Đáy: đúng một nút, do khe đáy của bản nháp trao («Lưu căn»).

Nội dung của bản nháp (ô mã căn và gợi ý, đầu chủ, giá chào, lấy lại lần trước, cửa lưu) là của hàng 12: khung khai bốn
khe nháp, mỗi khe một tệp dưới `record-parts/` (`draft-unit.tsx`, `draft-offer.tsx`, `reuse.tsx`, `draft-save.tsx`), tệp
rỗng cho tới khi hàng 12 điền. Trang thử `/proto/ho-so-can` điền phần đứng thay vào cả bốn khe (lối VP10-2 đã có), để
bài đo và Cổng Phạm vi thấy bản nháp đầy đủ.

Đóng bản nháp: chưa gõ gì thì đóng ngay; đã gõ thì hộp xác nhận ngắn «Bỏ bản nháp này?» với «Bỏ bản nháp» và «Ở lại».
Esc như Đóng. Điện thoại: phủ toàn màn, thanh dưới ẩn (luật «Điều hướng điện thoại»).

### 2. «Thêm căn» ở đầu Bảng hàng

Một nút chính «Thêm căn» ở góc phải đầu màn, qua `PermittedAction action="createListing"` (Đầu chủ — của mình, Trưởng
nhóm — cả sàn); cùng chỗ, cùng chữ ở 360, 414, 1024, 1440; ở 360 đầu màn một hàng. Bấm thì mở ngăn ở trạng thái bản nháp,
địa chỉ `?them=1` (mở hồ sơ có địa chỉ riêng). Toàn màn hình: đầu màn ẩn thì nút không nhân đôi.

Nút chỉ hiện khi khe lưu của bản nháp đã có người điền (hàng 12) — một «Lưu căn» không lưu được là đường cụt; trang thử
thấy đủ nút nhờ phần đứng thay. Trong lúc chờ (Hỏi-2, khuyên): đầu Bảng hàng thật giữ «Nạp tệp» như nay; một hàm chọn nút
đầu màn đổi «Nạp tệp» thành «Thêm căn» khi khe lưu có phần, nên đầu màn không bao giờ trống, không bao giờ có cả hai.

### 3. Một «Sửa» cho cả hồ sơ

- Một nút viền «Sửa» ở đầu thân hồ sơ (ảnh lối A, khung 1), qua `PermittedAction action="updateListing"`. Căn hay lần
  chào khoá (Đã bán, Ngừng hẳn): không có nút, thay bằng một dòng lý do (luật nút dùng chung, cấm biến mất im lặng).
- Bấm «Sửa»: ngăn vào trạng thái `editing`. Giá chào (phần 2), năm thuộc tính căn (phần 5: diện tích, tầng, phòng ngủ,
  hướng, loại hình) và bốn chi tiết lần chào (phần 6: pháp lý, nội thất, tài chính, hiện trạng) thành ô tại chỗ, nhãn giữ
  cột như khi đọc; Toà, Dự án, Loại căn vẫn là chữ đọc. Đáy ngăn: «Thôi» (nút viền) và «Lưu» (nút chính).
- Hộp «Sửa» giữa màn của phần Căn (3h) và phần Lần chào (3g) bỏ; «Còn thiếu: …» nay vào trạng thái sửa và đưa tiêu điểm tới
  ô thiếu. Dấu «khác Danh bạ» và «Lấy lại theo Danh bạ» của 3h đi theo từng ô thuộc tính.
- «Lưu» gửi mọi phần đã đổi trong MỘT lần ghi: một loại thay đổi mới `record` gồm các phần (giá, thuộc tính, chi tiết),
  máy chủ áp lần lượt bằng chính luật từng phần (`applyChange`) trong một giao dịch, một phiên bản; một phần sai thì không
  phần nào ghi. Lỗi một ô hiện ngay dưới ô (T8), chữ đã gõ giữ nguyên; lưu xong thì về dạng đọc, toast có «Hoàn tác» lùi cả
  lần lưu bằng một lần ghi ngược.
- Rời khi còn ô đã đổi (Đóng, Esc, Trước, Sau, mở căn khác, «Thôi»): hộp «Bỏ thay đổi?» với «Bỏ thay đổi» và «Ở lại».
  Không đổi gì thì rời ngay.
- Trạng thái không sửa ở đây (chạm nhãn, hàng 3d).

### 4. Luật trường T1–T10

Mục «Trường» mới trong `design/behaviors.md`, mười luật theo bản đã «Nhận» ngày 29/11 (T5 bản sửa): nhãn theo khung (ngăn:
nhãn trái thẳng cột hồ sơ đọc, 96 px dưới 768, 112 px từ 768; hộp: nhãn trên), bề rộng ô bằng cột giá trị, một chiều cao ô
(44 px dưới 768), trường chỉ đọc hiện như chữ đọc, ô có gợi ý trông như ô nhập và danh sách là lớp nổi bám ô, thứ tự theo
khuôn, «không bắt buộc» bằng dòng mô tả không đánh sao, lỗi ngay dưới ô thẳng cột giá trị, 360 giữ nhãn trái, số viết theo
vi-VN. Mỗi luật có một ca đo trên màn đã vẽ (bản nháp ở trang thử và trạng thái sửa ở bản thật), đỏ khi phá.

Một thành phần chung `RecordField` (`src/components/candidate/record-field.tsx`) vẽ một dòng nhãn–giá trị cho cả ba dạng
(đọc, nháp, sửa) trên `Field orientation="horizontal"` của shadcn, để luật T1–T3, T8, T9 nằm ở một chỗ.

### 5. Ô có gợi ý

Kho nhập một khối: ReUI Autocomplete (`src/components/reui/autocomplete.tsx`, cài bằng CLI, ghi sổ `design/intake`), dùng
cho ô mã căn của bản nháp (phần đứng thay ở trang thử; hàng 12 nối dữ liệu). Combobox là lối kia (Hỏi-1).

### 6. «Nạp tệp» về Tuỳ chỉnh của sàn

- Bỏ mục «Nạp tệp» khỏi dải biểu tượng (và trình đơn điện thoại, vốn đọc cùng danh sách); ở đầu Bảng hàng nó nhường chỗ cho «Thêm căn» theo mục 2 (Hỏi-2).
- Cột thứ hai của Tuỳ chỉnh của sàn có mục «Nạp tệp» ngay trên «Mẫu nhập», trỏ `/nhap-tep` (địa chỉ giữ nguyên). Mục mang
  thao tác `importListings`: vai không nạp được (Quản trị sàn, Đầu khách) không thấy mục. `NavLink` nhận khoá `action` và
  cột thứ hai lọc theo bảng quyền như dải biểu tượng.
- Mở `/nhap-tep` thì dải biểu tượng sáng ở Tuỳ chỉnh của sàn, cột thứ hai sáng ở «Nạp tệp»; màn từ chối vai không có quyền
  như nay (luật vào màn đọc thao tác của mục).
- Bảng hàng trống giữ lời mời «Có sẵn bảng trong Excel hay Google Sheet? Nạp tệp».

## Ngoài phạm vi

- Nội dung các khe nháp và cửa thêm căn (hàng 12); thêm trên lưới (12b); «Thêm căn khác» trong «…» (hàng 12).
- Đổi trạng thái trong hồ sơ (hàng 3d). Bấm ô và chuyển động ngăn (VP11-2). Một chỗ cài đặt cho mọi thứ (IA-1).
- Bản điện thoại của luồng nhiều bước «Nạp tệp» (một cuộn, nút chính dính đáy): không nằm trong câu giao hay điều kiện xong
  của VP10-4, và vùng tệp `src/modules/imports/ui/**` đang thuộc hai hàng 11a, 11b chạy song song — sổ `descope`, đề nghị
  thành hàng riêng sau 11a, 11b.
- Sửa trường riêng của sàn trong hồ sơ: giữ ô của Bảng hàng như nay.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ (tạo): Bảng hàng → «Thêm căn» → ngăn «Căn mới · Bản nháp» → gõ mã căn, chọn gợi ý, giá → «Lưu căn» → ngăn thành
  hồ sơ của căn vừa thêm (nội dung lưu: hàng 12).
- Suôn sẻ (sửa): hồ sơ căn → «Sửa» → đổi giá, thuộc tính, chi tiết ngay trong ngăn → «Lưu» → dạng đọc với giá trị mới, toast
  «Đã lưu» có «Hoàn tác».
- Biên: vai không có quyền thêm không thấy «Thêm căn»; vai không có quyền sửa không thấy «Sửa»; căn đã bán thấy dòng lý do
  thay nút; vai không nạp được không thấy mục «Nạp tệp».
- Lỗi & quay lại: một ô sai → lỗi dưới ô, không gì được ghi, sửa rồi «Lưu» lại; mất mạng hay phiên hết hạn → dòng lỗi ngay
  trên nút đáy (T8), chữ giữ nguyên; rời khi còn thay đổi → «Bỏ thay đổi?» / «Bỏ bản nháp này?», «Ở lại» quay về đúng ô.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Xem và giữ hàng của sàn; thêm và sửa một căn trong ngăn hồ sơ | Dải biểu tượng, thanh dưới / ngăn hồ sơ, Nạp tệp (lời mời khi trống) |
| CompanyLayer (company-layer) | Đặt các phần riêng của sàn, kể cả cửa vào Nạp tệp | Dải biểu tượng / từng phần, Nạp tệp |
| ImportScreen (nhap-tep) | Nạp một bảng tính thành các căn của sàn | Tuỳ chỉnh của sàn, lời mời ở Bảng hàng trống / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Khung lưới tải như nay; «Thêm căn» đã có ở đầu màn | Chờ |
| ST-inventory-empty | inventory | Lời mời «Có sẵn bảng trong Excel hay Google Sheet? Nạp tệp» giữ nguyên; «Thêm căn» ở đầu màn | Nạp tệp hoặc thêm căn |
| ST-inventory-error | inventory | Băng lỗi như nay | Tải lại |
| ST-inventory-no-results | inventory | Như nay | Bỏ lọc |
| ST-inventory-ho-so-dang-tai | inventory | Như nay | Chờ |
| ST-inventory-ho-so-khe-rong | inventory | Hồ sơ như bản trước, trừ một «Sửa» ở đầu thân thay hai «Sửa» đầu phần | Đọc, «Sửa» |
| ST-inventory-ho-so-khe-da-dien | inventory | Như nay ở trang thử | Đọc |
| ST-inventory-ho-so-loi | inventory | Như nay | Thử lại |
| ST-inventory-ho-so-khong-quyen | inventory | Không có «Sửa» | Đọc |
| ST-inventory-ho-so-khoa | inventory | Dòng lý do «Căn đã bán, không sửa» thay «Sửa» | Đọc |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory | Phần Căn còn một nút («Báo sai thông tin») nên giữ cạnh tên | Báo sai |
| ST-inventory-ho-so-ban-nhap | inventory | Đầu «Căn mới» + nhãn «Bản nháp», chỉ Đóng; tóm tắt; dòng có ô ở phần Căn và Lần chào; một nút đáy | Gõ, «Lưu căn», Đóng |
| ST-inventory-ho-so-bo-ban-nhap | inventory | Hộp «Bỏ bản nháp này?» — «Bỏ bản nháp», «Ở lại» | Bỏ hoặc ở lại |
| ST-inventory-ho-so-dang-sua | inventory | Ô tại chỗ cho giá, năm thuộc tính, bốn chi tiết; Toà, Dự án, Loại căn chữ đọc; đáy «Thôi», «Lưu» | Gõ, «Lưu», «Thôi» |
| ST-inventory-ho-so-sua-loi | inventory | Lỗi dưới ô sai, chữ giữ nguyên; lỗi cả lần lưu ngay trên nút đáy | Sửa ô, «Lưu» lại |
| ST-inventory-ho-so-bo-thay-doi | inventory | Hộp «Bỏ thay đổi?» — «Bỏ thay đổi», «Ở lại» | Bỏ hoặc ở lại |
| ST-company-layer-loading | company-layer | Như nay | Chờ |
| ST-company-layer-empty | company-layer | Như nay; cột thứ hai có «Nạp tệp» trên «Mẫu nhập» với vai nạp được | Mở một phần |
| ST-company-layer-error | company-layer | Như nay | Thử lại |
| ST-company-layer-no-results | company-layer | Như nay | Bỏ lọc |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mười luật trường T1–T10 (mục «Trường» của `design/behaviors.md`).
- Tiêu điểm: vào «Sửa» thì tiêu điểm vào ô đầu tiên (giá chào); «Còn thiếu: <dòng>» đưa tiêu điểm tới ô ấy; mở bản nháp thì
  tiêu điểm vào ô mã căn; «Ở lại» trả tiêu điểm về ô trước khi rời; lưu xong tiêu điểm về «Sửa».
- Enter trong ô của ngăn không gửi (nhiều ô, một «Lưu»); Ctrl/Cmd+Enter là «Lưu»; Esc như Đóng (hỏi nếu còn thay đổi).
- Từ 768 px nút cao 28 px, ô cao 36 px; dưới 768 px nút và ô cao 44 px, «Lưu» rộng ở đáy, «Thôi» cạnh.
- Số: «110,4 m²», «4,65 tỷ» (vi-VN).

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| RecordPanel (candidate) | mở rộng | thêm trạng thái bản nháp và thanh đáy hai nút khi sửa, giữ một khung ngăn |
| RecordField (candidate) | tạo | một dòng nhãn–giá trị cho đọc, nháp, sửa trên Field ngang của shadcn — chỗ duy nhất của T1–T3, T8, T9 |
| Field, Input, Select, Badge, Button (ui) | dùng | khối shadcn sẵn có |
| Autocomplete (reui) | dùng | ô có gợi ý của T5, cài bằng CLI |
| ConfirmDialog sẵn có (X1) | dùng | «Bỏ bản nháp này?», «Bỏ thay đổi?» |
| PermittedAction (identity/ui) | dùng | «Thêm căn», «Sửa» theo bảng quyền |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: Bảng hàng là danh sách, hồ sơ căn là ngăn chi tiết (khuôn `ho-so-can`, quyết định 0024); tạo và sửa ở chính ngăn chi
tiết theo lối A chủ kho chọn 29/11 và 04/12; mẫu ReUI Verve CRM và Task Spreadsheet có «+ New» ở góc phải đầu màn mở ngăn
phải — luồng hiển nhiên, không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Trưởng nhóm |
| Việc chính | Thêm một căn mới và sửa thông tin của một căn ngay trong ngăn hồ sơ |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Ứng viên ReUI

- Ô có gợi ý: ReUI Autocomplete (khuyên) và Combobox của shadcn/Base UI — ảnh so cùng chỗ, cùng dữ liệu ở 1440 và 360 (phiên
  hàng 12, 29/11).
- Sửa trong ngăn: `solution-crm-4` (gốc của hồ sơ, ô chọn ngay trong ngăn), `form-6` (phần có «Sửa», đọc/sửa) — đã nêu ở trang
  Hồ sơ căn 04/12.
- Nút thêm ở đầu màn: Task Spreadsheet của ReUI Pro («+ New Task» góc phải đầu màn).

## Vùng tệp thêm so với hàng

Lối lưu một lần cần hai tệp của mô-đun listings ngoài vùng khai của hàng: `src/modules/listings/save-door.ts` (loại thay đổi
`record`) và `src/modules/listings/listings-http.ts` (áp trong một giao dịch); mục «Nạp tệp» theo quyền cần
`src/components/templates/nav-items.ts` và cột thứ hai `src/components/templates/app-shell/second-column.tsx`; nhãn mới ở
`ontology/labels.yaml` (đổi nghĩa nghiệp vụ, nêu ở PR). Không chạm `src/modules/imports/ui/**`.

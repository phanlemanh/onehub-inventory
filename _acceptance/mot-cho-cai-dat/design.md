# Một chỗ cho mọi cài đặt — thiết kế (hàng IA-1)

Ngày 2026-12-07 · dãy I, đợt macbook · hạng T3 (chạm `ontology/labels.yaml`) · đứng trên 1y, 7e, VP10-4.

## Vấn đề

Hôm nay dải biểu tượng có sáu mục cho Quản trị sàn: ba màn làm việc (Hôm nay, Bảng hàng, Đã gửi) và hai màn quản trị
(Thành viên, Tuỳ chỉnh của sàn); «Nạp tệp» đã vào cột thứ hai của Tuỳ chỉnh của sàn ở VP10-4. Cài đặt của người (Giao
diện) chỉ nằm trong menu tài khoản. Chủ kho 2026-12-04: «gom setting về một nơi, bao gồm cá nhân và workspace», duyệt lối A
của trang Kiến trúc thông tin («Duyệt cả theo khuyên»).

## Lối đã chọn (lối A, đã duyệt)

- Dải biểu tượng: Hôm nay, Bảng hàng, Đã gửi, rồi **Cài đặt** ở cuối dải (biểu tượng bánh răng). Không khoá số mục: hàng 13a thêm Liên hệ trước Cài đặt (G-0712-15).
- Cột thứ hai của Cài đặt có hai nhóm, một kiểu mục, không số:
  - nhóm đầu **Cá nhân**: Giao diện (trang mới; Hồ sơ và Các sàn của tôi thuộc IA-2);
  - nhóm sau **Sàn**: Thành viên, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Nạp tệp, Mẫu nhập, Thuế phí.
- Mỗi mục hiện theo quyền của chính nó: Thành viên theo `listMembers` (Quản trị sàn), Nạp tệp theo `importListings` (Đầu
  chủ, Trưởng nhóm), sáu phần của Tuỳ chỉnh của sàn theo `readCompanyLayer` (mọi vai). Nhóm không còn mục nào thì không vẽ.
- Một gốc địa chỉ `/settings`: `/settings/appearance`, `/settings/members`, `/settings/<phần>` (labels, fields, aliases,
  pending-units, templates, fee-schedule). Mở `/settings` thì sang Giao diện. Nạp tệp giữ `/nhap-tep` (VP10-4 đã ký «đường
  dẫn của màn nạp tệp giữ nguyên»), vẫn sáng mục Cài đặt.
- Địa chỉ cũ chuyển tiếp vĩnh viễn (308): `/members` → `/settings/members`; `/company-layer` và `/company-layer?part=<phần>`
  → `/settings/<phần>`; phần lạ → Nhãn riêng như màn cũ mở.
- Menu tài khoản thêm mục «Cài đặt» dẫn vào nhóm của người (`/settings/appearance`), giữ hàng Giao diện và Đăng xuất. Trên
  điện thoại menu ở cuối thanh đáy cũng có mục ấy.
- Điện thoại (360, 414): thanh đáy giữ Hôm nay, Bảng hàng, Đã gửi, Tài khoản (Hỏi-1 của ap-0312); Cài đặt vào qua ngăn ☰
  như mọi mục dải khác, ngăn hiện cả hai nhóm.
- Tên mục chung lấy từ bảng nhãn: thêm khái niệm `Settings` «Cài đặt» (en Settings) — đổi nghĩa nghiệp vụ, nêu ở PR.
  «Tuỳ chỉnh của sàn» không còn là tiêu đề màn (xem dưới); không dùng «Cài đặt sàn».

Chủ kho đổi cách đặt tên ở lần trình Cổng Phạm vi đầu (2026-12-07, «Đồng ý» gói bốn điểm), ghi thành luật ở
[`design/ia.md`](../../design/ia.md):

- Đầu nhóm là chữ cố định của bảng nhãn, **Cá nhân** (`PersonalSettings`) và **Sàn** (`Company`), không phải tên người hay
  tên sàn (T-2): tên đổi theo người đăng nhập thì người dùng không biết nhóm ấy chứa gì, tên dài phải cắt.
- Đầu trang mọi chỗ dưới `/settings` đọc «Cài đặt › ‹tên mục vừa bấm›»; thẻ trình duyệt mang tên mục (T-3). Nạp tệp là
  Luồng nhiều bước nên giữ đầu trang của nó.
- Chỗ là **Giao diện** (`Appearance`), hàng chọn sáng, tối, theo thiết bị là **Chế độ màu** (`ColorMode`), cả ở trang và
  menu tài khoản (T-4).
- Giữ lựa chọn ở cả menu tài khoản (đổi nhanh) và trang (C-8); hai nơi dùng chung một lựa chọn.

Giữ nguyên: khuôn App Shell của 1y (dải gập, menu tài khoản đáy dải), lối A của 7e (mỗi phần một bảng riêng), hành vi mọi
màn đã có. Lật hai điều ghi 2026-11-17 ở 1y: P3 (nhóm có tiêu đề ở cột thứ hai) và phần «không lấy hồ sơ» của A4; và vì
Thành viên nay là một chỗ của Cài đặt, màn Thành viên có cột thứ hai (VP13 Hỏi-1 nói màn ấy không bị đòi cột thứ hai khi nó
còn là mục dải riêng).

## Luật sản phẩm

Không luật nào bị chạm: hàng chỉ đổi chỗ vào và địa chỉ, không thêm truy vấn (SP-1), không gửi gì (SP-3), không chạm trang
khách (SP-4). Màn Thành viên và Tuỳ chỉnh của sàn giữ đúng cửa quyền phía máy chủ của chúng.

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: dải biểu tượng → bấm Cài đặt → mở Giao diện, cột thứ hai hiện nhóm «Cá nhân» và nhóm «Sàn» → bấm một mục của
  nhóm «Sàn» → màn của mục ấy mở ở địa chỉ riêng, mục sáng (điểm ra: bất kỳ màn làm việc nào trên dải).
- Lối tắt: menu tài khoản → «Cài đặt» → Giao diện.
- Biên: Đầu khách không thấy Thành viên và Nạp tệp; người chỉ có vai không mục nào của nhóm sàn thì nhóm ấy không vẽ (hôm
  nay không vai nào như vậy vì mọi vai đọc được Tuỳ chỉnh của sàn).
- Lỗi & quay lại: gõ địa chỉ một mục mình không có quyền → «Không đủ quyền» của màn ấy (như hôm nay), dải và cột vẫn còn;
  `/settings/<chữ lạ>` → trang «Không thấy trang»; liên kết cũ đã gửi → chuyển tiếp tới địa chỉ mới; chưa đăng nhập → đăng
  nhập rồi về đúng địa chỉ mới.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| appearance (mới) | Chọn giao diện sáng, tối hay theo thiết bị | mục Cài đặt, menu tài khoản / mọi màn |
| members | Xem và mời thành viên của sàn (giữ nguyên) | nhóm «Sàn», `/members` cũ / mọi màn |
| company-layer | Xem và sửa một phần của Tuỳ chỉnh của sàn (giữ nguyên) | nhóm «Sàn», `/company-layer` cũ / mọi màn |
| nhap-tep | Nạp tệp (giữ nguyên, địa chỉ giữ nguyên) | nhóm «Sàn», Bảng hàng trống / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-appearance-ready | appearance | Đầu trang «Cài đặt › Giao diện» (sổ màn khai «Cài đặt», chỗ theo mục vừa bấm), thẻ trình duyệt «Giao diện»; một hàng «Chế độ màu» kèm câu «Chọn sáng, tối hay theo thiết bị. Lựa chọn lưu trên máy này.» và ba nút Sáng, Tối, Theo thiết bị, nút đang chọn đậm | bấm một lựa chọn |
| ST-appearance-pre-hydrate | appearance | Ba nút, chưa nút nào đậm (máy chủ không biết lựa chọn trên máy) | chờ trang sống |
| ST-appearance-signed-out | appearance | Chuyển tới đăng nhập, sau đó về `/settings/appearance` | đăng nhập |
| ST-settings-column | mọi màn của Cài đặt | Cột thứ hai: nhóm «Cá nhân» (Giao diện), nhóm «Sàn» (các mục theo quyền); đầu trang «Cài đặt › ‹mục›», mục đang mở sáng | bấm mục khác |
| ST-settings-forbidden | members, company-layer | «Không đủ quyền» như hôm nay, cột thứ hai vẫn còn | chọn mục khác |
| ST-settings-not-found | `/settings/<lạ>` | Trang «Không thấy trang» | về Hôm nay |
<!-- UX-STATE-TABLE>>> -->

Các trạng thái của Thành viên, Tuỳ chỉnh của sàn và Nạp tệp giữ nguyên như hàng 9b, 7e, 19, 11 đã đo.

### 4. Hành vi

- Ba lựa chọn giao diện là một nhóm `radiogroup`, mỗi nút `radio` có `aria-checked`; chọn thì đổi ngay, giữ qua tải lại
  (cùng kho của menu tài khoản, `next-themes`).
- Mục đang mở trong cột thứ hai sáng theo địa chỉ; mở `/nhap-tep` thì mục Cài đặt trên dải và mục Nạp tệp cùng sáng.
- Chuyển tiếp địa chỉ cũ là 308 (trình duyệt và máy tìm kiếm nhớ), không giữ tham số `?part=`.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| App Shell (dải, cột thứ hai, ngăn, thanh đáy) | dùng | Khuôn 1y; nhóm có tiêu đề đã có sẵn trong `NavSection.title` |
| Cột thứ hai — bỏ nhóm rỗng | mở rộng | Nhóm sàn không vẽ khi vai không có mục nào |
| Hàng Giao diện (`Item` + `ButtonGroup` của kho) | ghép | Hàng cài đặt kiểu Verve (khối `profile-9` của ReUI dựng từ cùng hai thứ) |
| Menu tài khoản — mục «Cài đặt» | mở rộng | Mục liên kết thường của `DropdownMenuItem` |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: (ii) chủ kho đã chọn lối A trên trang Kiến trúc thông tin, so với trang Settings của mẫu Verve CRM (ReUI): cột thứ
hai là danh sách chỗ, khung phải là chi tiết của chỗ đang mở; không tra thêm.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Nhân viên sàn (mọi vai); phần sàn chủ yếu Quản trị sàn |
| Việc chính | Tìm và mở một cài đặt của mình hay của sàn |
| Tần suất | hiếm |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |

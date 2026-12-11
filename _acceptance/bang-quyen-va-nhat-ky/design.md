# Thiết kế — Bảng quyền và nhật ký quản trị (hàng 19a)

Ngày: 2026-12-09 · Hạng: T3 · Dãy I · Mã phạm vi: N10 · Căn cứ: quyết định 0016, ô cơ hội đã ký «build» 08/12.

## Vấn đề

Chủ sàn trao vai cho người, đặt cấu hình, và giao cho đội quyền mở số chủ nhà, số khách. Hôm nay chủ sàn không thấy được
vai nào làm được gì, và không tra được ai đã đổi vai, ai đã đổi cấu hình, ai đã mở số. Quyết định 0016 đặt hàng 19a là
điều kiện trước khi chuyển dữ liệu thật của sàn. Ở Quỹ hàng, mỗi lần đổi cấu hình là một sự kiện chỉ thêm ghi người và vai
(hàng 82 của Quỹ hàng); Quỹ hàng chưa có trang quyền.

Hiện trạng ở kho này (đã soát mã):

- Bảng quyền là `ontology/actions.yaml`, sinh sang `src/generated/ontology.ts`; API và cơ sở dữ liệu cùng đọc
  (`src/modules/identity/permissions.ts`, `app.permissions`). 45 thao tác, 43 đang sống (main 701f309); trang so theo tập thao tác sống, không ghim số.
- Đổi vai và mời người đi qua `app.member_set_roles`, `app.member_invite`: chỉ ghi đè cột `roles`, không để dấu ai đổi.
- Lớp riêng của sàn (nhãn, trường, cách gọi giá trị, khuôn nhập) không ghi người đổi. Thuế phí có lịch sử mức kèm người
  đổi (`company_fee_schedule_versions`, migration 024).
- Mở số để dấu ở `owner_phone_reveals` (hồ sơ căn) và `contact_phone_reveals` (màn Liên hệ), không cột nào giữ số hay tên;
  vai API chỉ được thêm, không vai nào đọc.

## Hướng đã chọn

Một hàng, hai trang trong nhóm của sàn ở Cài đặt, một migration `032` (giám sát duyệt I-0912-1, phiếu #255).

### Trang «Bảng quyền»

- Dựng thẳng từ bảng quyền sinh: mỗi thao tác đang sống một dòng, nhóm theo thứ mà thao tác làm việc (Thành viên, Hàng,
  Liên hệ…), bốn cột vai; ô ghi «Toàn sàn», «Của tôi» hay để trống (không được). Ô tính bằng đúng hàm API dùng
  (`allowedScope` trên một vai), nên trang không có bản chép nào của ma trận.
- Tên của từng thao tác lấy từ `ontology/labels.yaml` (loại `action`); bài kiểm đỏ, nêu tên thao tác, khi một thao tác sống
  chưa có nhãn — hàng sau thêm thao tác mà quên tên thì không qua được.
- Chỉ thao tác sống; hai thao tác nháp chưa hiện (chưa có cửa, chưa là luật đang áp).
- Trang chỉ đọc: không nút, không công tắc. Sàn không tự vẽ ma trận (0016, «Không chọn»).
- Ai mở được: Hỏi-1 (khuyên chỉ Quản trị sàn, thao tác mới `viewPermissionTable`).

### Nhật ký quản trị

- Bảng mới `admin_events` (thực thể mới `AdminEvent`, mô-đun `identity`): sàn, lúc, người làm, vai của người làm lúc ấy,
  loại việc, và đối tượng bằng mã — không cột nào giữ số điện thoại hay tên.
- Bốn loại việc: mời người, đổi vai (vai trước → vai sau), đổi cấu hình (phần nào: Thuế phí, nhãn, trường, cách gọi, khuôn
  nhập; việc gì: thêm, sửa, ngừng dùng; mã của mục), mở số (chỗ mở: hồ sơ căn kèm mã căn, hay màn Liên hệ).
- Ghi bằng trigger của cơ sở dữ liệu trên `company_members`, các bảng lớp riêng, `company_fee_schedule_versions` và hai
  bảng dấu mở số, trong cùng giao dịch với việc được ghi; hàm trigger chạy quyền chủ bảng, vai API không có quyền ghi,
  sửa hay xoá `admin_events`. Đổi hỏng thì không có dòng nhật ký.
- Ghi bù lúc chạy migration: mọi dấu mở số đã có (đã có người, lúc). Thuế phí đã có lịch sử phiên bản riêng nên không chép
  (sổ d-16). Đổi vai và lớp riêng trước migration không có dấu nào để ghi bù — giới hạn đã biết.
- Đọc: cách ly theo sàn, luật thu hẹp theo bảng quyền (`viewAdminLog`); cửa API `GET /api/v1/admin-log` (mới nhất trước,
  lọc theo loại, trang 50 dòng). Tên người làm và người bị đổi vai đọc lúc xem từ danh sách người của sàn.
- Ai đọc: Hỏi-2 (khuyên chỉ Quản trị sàn). Dòng mở số ghi gì: Hỏi-3 (khuyên không hiện tên liên hệ).

### Không làm

- Sửa, xoá, xuất tệp nhật ký; hạn giữ nhật ký; lọc theo người hay theo ngày (lọc theo loại là đủ cho vài chục dòng mỗi tuần
  của một sàn MVP).
- Nhật ký cho thoả thuận kết nối, mã căn riêng của sàn, căn chờ khớp, góc nhìn, tin rao, nhập tệp.
- Sàn tự chỉnh ma trận quyền; vai riêng.
- Trang quyền cho thao tác nháp.

## Ba luật sản phẩm

- SP-1 (cách ly): `admin_events` có `company_id`, RLS cưỡng bức, một ca trong bộ cách ly; đọc qua `withCompany`. Không
  chạm dấu hiệu của luật (không Pool riêng, không tắt RLS).
- SP-3 (người bấm gửi): không chạm.
- SP-4 (nội bộ không ra trang khách): hai trang nằm trong Cài đặt của nhân viên; không chạm `src/app/s/**`.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Cài đặt › nhóm của sàn › «Bảng quyền» → đọc bảng theo nhóm → mở «Nhật ký quản trị» → chọn loại việc →
  đọc dòng mới nhất trước → «Xem thêm» (điểm ra: mục khác của Cài đặt).
- Biên: sàn mới chưa có việc nào trong nhật ký; lọc theo loại không ra dòng nào; người làm hay người bị đổi vai đã rời
  sàn — tên hiện theo lời chủ kho ở Hỏi-6 (lối khuyên: tên trong hồ sơ người của identity, còn sau khi rời sàn).
- Lỗi & quay lại: tải nhật ký hỏng → lời báo lỗi của kho với «Thử lại»; người không có quyền → «Không đủ quyền», mục không
  hiện ở cột thứ hai.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| roles | Đọc vai nào làm được gì trong sàn | Cài đặt, nhóm của sàn / mục khác của Cài đặt |
| admin-log | Tra ai đã đổi vai, đổi cấu hình, mở số | Cài đặt, nhóm của sàn / mục khác của Cài đặt |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-roles-ready | roles | Bảng theo nhóm, bốn cột vai, ô «Toàn sàn» / «Của tôi» / trống | Đọc; mở Nhật ký |
| ST-roles-forbidden | roles | «Không đủ quyền» của kho | Về trang đầu |
| ST-roles-loading | roles | Không có lúc chờ dữ liệu: trang dựng từ bảng quyền trong mã; chuyển trang chậm thì khung chờ chung của Cài đặt | Chờ |
| ST-roles-empty | roles | Không xảy ra: luôn có thao tác đang chạy; bảng trống là lỗi, E2 đỏ | Không áp dụng |
| ST-roles-error | roles | Trang lỗi chung của App Shell (trang không đọc cơ sở dữ liệu, chỉ lỗi dựng tới đây) | Tải lại trang |
| ST-roles-no-results | roles | Không áp dụng: trang không có ô tìm hay bộ lọc | Không áp dụng |
| ST-admin-log-ready | admin-log | Dòng mới nhất trước: lúc, người làm, việc, đối tượng | Lọc theo loại, xem thêm |
| ST-admin-log-loading | admin-log | Lần đầu: khung chờ của kho. Bấm «Xem thêm»: nút thành «Đang tải thêm…», dòng đã có giữ nguyên | Chờ |
| ST-admin-log-empty | admin-log | «Chưa có việc nào được ghi.» | Không gì (không nút) |
| ST-admin-log-no-results | admin-log | Lọc một loại không có dòng: «Chưa có việc nào thuộc loại này.», nút «Tất cả» vẫn ở trên | Bấm «Tất cả» để bỏ lọc |
| ST-admin-log-error | admin-log | Lời báo lỗi của kho kèm «Thử lại» | Thử lại |
| ST-admin-log-forbidden | admin-log | «Không đủ quyền» của kho | Về trang đầu |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Nhật ký: 50 dòng mỗi lần, «Xem thêm» nạp 50 dòng kế theo lúc; lọc loại giữ trên địa chỉ (`?loai=`), mở lại địa chỉ ra
  đúng bộ lọc.
- Lúc ghi theo giờ Việt Nam, dạng ngày giờ của kho (`design/behaviors.md`).
- Bảng quyền lối A, B: trên điện thoại chữ cuối hàng xuống dưới tên thao tác (khuôn hàng cài đặt). Lối C: bảng cuộn ngang
  trong khung, cột tên thao tác đứng yên.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Lối của trang bảng quyền | chọn ở Cổng Phạm vi (Hỏi-4) | A (khuyên): `SettingsGroup` + `SettingsRow` + `SettingsValue` theo nhóm thực thể · B: như A, thêm `Tabs` bốn vai · C: ma trận theo `settings-11`, họ mới |
| Lối của nhật ký | chọn ở Cổng Phạm vi (Hỏi-4) | A (khuyên): `SettingsGroup` + `SettingsRow` theo ngày · B: `FramedList` (họ của màn Thành viên) · C: bảng bốn cột theo `solution-dev-ops-2`, họ mới |
| `PageState` | dùng | trạng thái không quyền, lỗi của kho |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: trung-tâm-toả-nhánh (hub-and-spoke)
Căn cứ: hai trang là hai mục của cột thứ hai trong Cài đặt (luật IA-1 của kho, `design/ia.md`); không tra mẫu ngoài vì chỗ
đặt đã do luật kho quyết, chỉ dáng trong trang là câu cho chủ kho (Hỏi-4).

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Quản trị sàn |
| Việc chính | Kiểm vai nào làm được gì và tra ai đã đổi vai, đổi cấu hình, mở số |
| Tần suất | mỗi tuần |
| Số bản ghi | vài chục (bảng quyền ~45 dòng; nhật ký vài chục dòng mỗi tuần) |
| Thiết bị | máy tính |
<!-- UX-SPEC-TEMPLATE>>> -->

## Dữ liệu (migration 032)

- `admin_events(id bigint identity, company_id uuid not null, at timestamptz not null default now(), actor uuid (trống khi phiên không có người),
  actor_roles text[] (trống cùng actor), kind text check in (member-invited, member-roles, config, phone-reveal),
  subject_user uuid, roles_before text[], roles_after text[], part text check in (fees, labels, fields, aliases,
  templates), change text check in (add, edit, retire, set), item text check độ dài ≤ 80 và khuôn mã,
  reveal_from text check in (unit-record, contacts), listing_id uuid, contact_id uuid)`; các check gắn cột với loại.
- RLS bật và cưỡng bức; luật theo sàn; luật thu hẹp `app.allowed('viewAdminLog') is not null` cho select; vai API chỉ
  `select`, không `insert/update/delete`.
- Trigger `after insert or update of roles on company_members`, `after insert or update` trên năm bảng cấu hình,
  `after insert` trên `company_fee_schedule_versions` có `valid_from`, `after insert` trên hai bảng dấu mở số; một hàm
  ghi `security definer` đọc `app.user_id`; phiên không có người (dựng sàn bằng công cụ vận hành) vẫn ghi dòng, người làm
  trống, trang đọc là «Hệ thống».
- Hai dòng `app.permissions` cho `viewPermissionTable`, `viewAdminLog` theo ô chủ kho chọn.

## Rủi ro

- Trigger trên bảng của mô-đun khác (cấu hình sàn, liên hệ): chỉ thêm trigger trong migration của hàng này, không sửa tệp
  mã của hai mô-đun ấy; hàng 19b của Mac Studio đã vào main (024).
- `ontology/actions.yaml`, `design/structure.yaml`, `architecture/modules.yaml` có hàng 14 của Mac Studio cùng chạm: chỉ thêm
  dòng, bên vào sau lấy main và giữ hai phía.

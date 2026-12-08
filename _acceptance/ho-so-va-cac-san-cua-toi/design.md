# Hồ sơ và các sàn của tôi — thiết kế (hàng IA-2)

Hàng IA-2 của lộ trình, phần cá nhân của lối A trên trang Kiến trúc thông tin (chủ kho duyệt 2026-12-04, «Duyệt cả theo
khuyên»). Hàng IA-1 đã dựng mục Cài đặt cuối dải biểu tượng, hai nhóm «Cá nhân» và «Sàn»; nhóm «Cá nhân» hôm nay chỉ có
Giao diện, và IA-1 để lại cho hàng này: «Hồ sơ, Các sàn của tôi và đổi sàn trong nhóm tên người để lại cho IA-2; Thông
báo sau MVP» (`_acceptance/mot-cho-cai-dat/decisions.jsonl`, d-20261207T024216Z-11).

## Vấn đề

Nhân viên sàn không có chỗ nào xem mình đăng nhập bằng tên và email nào ngoài menu tài khoản, và không có chỗ nào thấy hết
các sàn mình thuộc. Đổi sàn chỉ có ở thanh trên và trong menu tài khoản, và chỉ hiện khi thuộc từ hai sàn: người thuộc một
sàn không biết mình thuộc sàn nào ngoài tên sàn trên thanh trên.

## Lối khuyên

Nhóm «Cá nhân» của cột thứ hai có ba chỗ theo thứ tự của lối A: **Hồ sơ của tôi**, **Giao diện**, **Các sàn của tôi**. Mỗi chỗ một
địa chỉ dưới `/settings` (luật C-5 của `design/ia.md`):

- **Hồ sơ của tôi** (`/settings/profile`): hai hàng cài đặt chỉ xem — «Tên» và «Email» — đọc từ phiên đăng nhập. Không sửa được
  ở hàng này (sửa tên là việc của Quản trị sàn ở Thành viên).
- **Các sàn của tôi** (`/settings/companies`): mỗi sàn mình thuộc một hàng cài đặt, theo thứ tự phiên trả về. Sàn đang làm
  mang huy hiệu «Đang làm»; mỗi sàn khác có nút «Đổi sang» ở cuối hàng. Bấm nút thì phiên chuyển sang sàn ấy qua đúng
  một cửa đổi sàn đang có (`useSwitchCompany`, cửa `PUT /api/v1/auth/session/company`), màn tải lại tại chỗ: huy hiệu
  sang hàng mới, tên sàn trên thanh trên đổi, dải và cột thứ hai vẽ lại theo vai của người ở sàn mới. Người thuộc một sàn
  thấy đúng một hàng, có huy hiệu, không có nút. Chuyển hỏng thì hàng giữ nguyên và hiện một dòng báo dưới danh sách.
- **Giao diện** giữ nguyên.

Tên chỗ là «Hồ sơ của tôi», không phải «Hồ sơ» trơn (Hỏi-3): trong sản phẩm «hồ sơ» đã là hồ sơ của một căn (họ trang
Hồ sơ, luật C-7 của `design/ia.md`; ngăn hồ sơ căn), và bài kiểm chữ của kho bắt ngay khi «Hồ sơ» thành nhãn (câu của
trang mẫu quyền «Hồ sơ của bản mẫu…» đọc thành nhãn gõ cứng). «Hồ sơ của tôi» cùng dáng với «Các sàn của tôi», 13 ký tự.

Gốc `/settings` và mục «Cài đặt» của menu tài khoản mở chỗ đầu của nhóm «Cá nhân» (`routes.ts`: «The settings entry's
root: it opens the first place of the person's group»). Hồ sơ của tôi đứng đầu nên hai lối ấy nay mở Hồ sơ của tôi (Hỏi-1).

Hai chỗ mới và Giao diện là ba trang cùng dáng «hàng cài đặt»: tiêu đề và câu mô tả bên trái, giá trị hay điều khiển ở cuối
hàng. Theo luật 32 của đợt (chủ kho 07/12: «Để tới trang thứ hai»), hàng này tách dáng ấy thành khối dùng chung
`src/components/candidate/settings-row.tsx` (dựng từ `Item` của kho, dáng khối ReUI `settings-3`) và ghi họ «trang cài
đặt» vào sổ màn; Giao diện chuyển sang khối ấy, người nhìn không thấy khác.

Không đổi cơ sở dữ liệu: tên, email, sàn đang làm và danh sách sàn đã có trong phiên (`currentSession`). Vai ở sàn mới là
vai phiên đọc lại sau khi chuyển (`memberRoles` theo sàn của phiên) — hàng này không viết luật quyền mới.

## Lối khác đã cân

- **Một trang gộp** «Hồ sơ của tôi» chứa cả tên, email và danh sách sàn; nhóm «Cá nhân» chỉ còn Hồ sơ của tôi, Giao diện. Ít chỗ hơn
  nhưng lệch lối A chủ kho đã duyệt ngày 04/12 (ba chỗ, «Duyệt cả theo khuyên») và trộn hai việc (xem mình là ai · đổi
  sàn) trên một trang. Không trình: lối A đã chốt.
- **Chọn sàn bằng nhóm chọn một** (như ba nút Giao diện): bấm một sàn là chuyển ngay. Đổi sàn làm tải lại toàn bộ dữ
  liệu, một cú bấm nhầm trên danh sách đổi luôn sàn đang làm; nút «Đổi sang» riêng từng hàng nói rõ hành động. Trình
  bằng ảnh ở Hỏi-2 (máy khuyên nút riêng từng hàng).
- **Hiện vai ở mỗi sàn**: phiên chỉ đọc vai ở sàn đang làm; vai ở sàn khác cần một truy vấn mới qua cửa của `identity`.
  Để sau (Ngoài phạm vi).

## Luật sản phẩm

Đã đọc ba luật (SP-1, SP-3, SP-4). Hàng này không chạm luật nào: không truy vấn mới vào bảng của sàn (danh sách sàn đi qua
hàm của phiên như hôm nay), không gửi gì, không chạm trang khách.

## Đặc tả UX

### 1. Luồng

- Suôn sẻ (người thuộc hai sàn): dải biểu tượng → Cài đặt → mở Hồ sơ của tôi (tên, email) → bấm «Các sàn của tôi» → thấy hai
  hàng, sàn đang làm có «Đang làm» → bấm «Đổi sang» ở hàng kia → màn tải lại, «Đang làm» sang hàng ấy, thanh trên mang
  tên sàn mới, dải và cột thứ hai theo vai ở sàn mới (điểm ra: bất kỳ màn nào).
- Lối tắt: menu tài khoản → «Cài đặt» → Hồ sơ của tôi.
- Biên: người thuộc một sàn → một hàng, có «Đang làm», không nút. Người chưa chọn sàn (phiên không có sàn) → mọi hàng có
  «Đổi sang», không hàng nào «Đang làm». Người không thuộc sàn nào → câu «Bạn chưa thuộc sàn nào. Nhờ quản trị sàn mời bạn.» (cùng lối ra như trang đăng nhập).
- Lỗi & quay lại: chuyển không được → hàng giữ nguyên, một dòng báo nói chuyện gì xảy ra, vì sao và làm gì tiếp
  (`design/language.md` §5), theo bốn lý do cửa đổi sàn trả về: máy chủ lỗi (thử lại sau ít phút), không còn thuộc sàn ấy
  (tải lại trang), phiên hết (đăng nhập lại), mất mạng (có mạng lại thì bấm lại); chưa đăng nhập → đăng nhập rồi về đúng
  địa chỉ.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| profile (mới) | Xem mình đăng nhập bằng tên và email nào | mục Cài đặt, menu tài khoản / mọi màn |
| my-companies (mới) | Thấy các sàn mình thuộc và chuyển sang sàn khác | nhóm «Cá nhân» / mọi màn |
| appearance | Chọn giao diện sáng, tối hay theo thiết bị (giữ nguyên) | nhóm «Cá nhân» / mọi màn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-profile-ready | profile | Đầu trang «Cài đặt › Hồ sơ của tôi», thẻ trình duyệt «Hồ sơ của tôi»; hàng «Tên» với tên của người, hàng «Email» với email đăng nhập | đọc, mở chỗ khác |
| ST-profile-signed-out | profile | Chuyển tới đăng nhập, sau đó về `/settings/profile` | đăng nhập |
| ST-my-companies-many | my-companies | Đầu trang «Cài đặt › Các sàn của tôi»; mỗi sàn một hàng; sàn đang làm có «Đang làm», sàn khác có nút «Đổi sang» | bấm «Đổi sang» |
| ST-my-companies-one | my-companies | Một hàng, có «Đang làm», không nút | đọc |
| ST-my-companies-none-chosen | my-companies | Mọi hàng có «Đổi sang», không hàng nào «Đang làm» | chọn một sàn |
| ST-my-companies-empty | my-companies | Câu «Bạn chưa thuộc sàn nào. Nhờ quản trị sàn mời bạn.» | nhờ quản trị sàn mời |
| ST-my-companies-switching | my-companies | Nút «Đổi sang» của mọi hàng tắt trong lúc chuyển | chờ |
| ST-my-companies-switch-failed | my-companies | Hàng giữ nguyên, dòng báo «Chưa đổi được sàn — <vì sao>. <làm gì tiếp>» theo một trong bốn lý do | thử lại, tải lại, đăng nhập lại |
| ST-my-companies-signed-out | my-companies | Chuyển tới đăng nhập, sau đó về `/settings/companies` | đăng nhập |
<!-- UX-STATE-TABLE>>> -->

Trạng thái của Giao diện giữ nguyên như hàng IA-1 đã đo.

### 4. Hành vi

- Hàng cài đặt chỉ xem không có điều khiển, giá trị là chữ thường (chọn và chép được), dài thì xuống dòng không cắt.
- Nút «Đổi sang» mang tên sàn trong tên truy cập («Đổi sang [Sàn …]») để trình đọc màn phân biệt các hàng.
- Sau khi chuyển, màn ở lại `/settings/companies` (cùng cách menu tài khoản và thanh trên đang làm: tải lại tại chỗ).
- Thứ tự sàn là thứ tự phiên trả về, giống danh sách đổi sàn ở thanh trên và menu tài khoản.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| App Shell, cột thứ hai, nhóm «Cá nhân» | dùng | Khuôn IA-1; thêm hai mục vào nhóm |
| Hàng cài đặt (`settings-row`) | tạo (tách từ Giao diện) | Luật 32: khối dùng chung khi có trang cài đặt thứ hai; dáng ReUI `settings-3` dựng từ `Item` |
| Huy hiệu «Đang làm» | dùng | `Badge` biến thể `-light` của ReUI cho trạng thái |
| Nút «Đổi sang» | dùng | `Button` viền cỡ nhỏ, dáng nút ở cuối hàng của ReUI `list-8` |
| Cửa đổi sàn | dùng | `useSwitchCompany` — một cửa của thanh trên và menu tài khoản; thêm trả về kết cục (được, hay hỏng vì lý do nào) |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), như IA-1
Căn cứ: (ii) lối A chủ kho đã chọn trên trang Kiến trúc thông tin: nhóm cá nhân của cột thứ hai liệt kê Hồ sơ của tôi, Giao diện,
Các sàn của tôi; khung phải là chi tiết của chỗ đang mở. Mẫu Verve CRM (ReUI) đặt hồ sơ cá nhân ở menu tài khoản; lối A
gom về một chỗ cài đặt.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Nhân viên sàn (mọi vai) |
| Việc chính | Xem mình là ai, mình thuộc sàn nào, và chuyển sàn |
| Tần suất | hiếm (chuyển sàn: vài lần một ngày với người thuộc nhiều sàn) |
| Số bản ghi | 1–5 sàn |
| Thiết bị | cả hai |

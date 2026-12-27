# Thiết kế: dọn «một khối, một kiểu» (NQ-C)

## Còn đúng hôm nay không

Kiểm bằng mã ở `09a07a378`, ngày 24/12/2026.

| Mục | Nguồn | Còn đúng | Chỗ trong mã | Về |
|---|---|---|---|---|
| 3. Mục đang chọn tô đậm như nút lưu | báo cáo | còn, 4 tệp, 7 chỗ | `record-parts/call-mode.tsx:433`, `:488`; `call-result.tsx` (3 chỗ); `call-missing.tsx:122`; `listing-cell-edit.tsx:718` | AC-1 |
| 4. Nút đầu màn khác cỡ | báo cáo, BH-7, NQ-B | còn ở hai màn; bốn màn bảng đã đúng | `member-dialogs.tsx:163`, `fee-part.tsx` | AC-2 |
| 5. Đáy bản nháp Liên hệ | báo cáo | còn | `contacts-grid.tsx` (`SaveFoot`) | NQ-F |
| 6. Chỗ lưu chủ nhà | báo cáo | còn | `owner-part.tsx` | NQ-F |
| 7. Trang Cài đặt hẹp | báo cáo | còn, sáu trang | `src/app/(app)/settings/*/page.tsx` | AC-3 |
| 9. Số điện thoại | báo cáo | còn | `contacts-grid.tsx:825` | NQ-F |
| 10. Dòng nhãn và giá trị ở Đã gửi | báo cáo | còn | `sent-record.tsx` | AC-4 |
| 11. Màn trống Đã gửi | báo cáo, BH-7 | còn | `sent-grid.tsx:88` | AC-4 |
| Nhỏ a. Nhật ký lỗi không có «Thử lại» | báo cáo | còn | `admin-log/page.tsx:65` | AC-10 |
| Nhỏ b. Khung chờ sai bố cục | báo cáo | còn | `members-screen.tsx:126`, `fee-part.tsx:206` | AC-10 |
| Nhỏ c. Hộp «Đổi vai» không có tên người | báo cáo | còn | `member-dialogs.tsx:281` | AC-11 |
| Nhỏ d. Nhãn đang chờ thiếu «…» | báo cáo | còn ba | `members/copy.ts:15`, `login/copy.ts:11`, `:15` | AC-9 |
| Nhỏ e. Tình trạng ở Căn chờ khớp là chữ trơn | báo cáo | còn | `layer-screen.tsx:151` | AC-5 |
| Nhỏ f. «…» của Thuế phí tự dựng | báo cáo | còn | `fee-part.tsx` | AC-11 |
| Căn chờ khớp thiếu nút lọc nhanh | BH-7 | còn thiếu | `layer-screen.tsx` | AC-5 |
| Gọi hỏi khi mới chọn | NQ-A, NQ-B | còn | `call-mode.tsx:212` | AC-6 |
| Bản nháp căn hỏi sai lúc | NQ-B | còn | `listing-record-draft.tsx`, `draft-open-unit.tsx` | AC-7 |
| Ba chỗ ngày tự ghép | NQ-B | còn | `identity/admin-log.ts:140`, `contacts-copy.ts:62`, `import-wizard.tsx:1092` | AC-8 |
| Bàn phím phần Chủ nhà | NQ-B | còn | `owner-part.tsx`; ký ở `so-chu-nha/design.md:120` | NQ-F |
| «cột thứ hai» trong câu xoá góc nhìn | giao việc | còn | `saved-view-copy.ts:53` | AC-9 |
| «gõ cách viết đúng» ở câu chỉ có nút | giao việc | còn | `imports/ui/copy.ts:55`, `value-questions.tsx:533` | AC-9 |

## Cách làm

1. **Khối chọn một.** Thêm `ChoiceButton` ở `src/components/candidate/`: nút viền; đang chọn thì nền nhạt và ✓. ✓ có vì nền nhạt
   một mình khó thấy, và câu trả lời ở Nạp tệp đã ký đúng kiểu ấy. Khối chỉ lo hình; phím, vai ARIA và cách bỏ chọn vẫn ở nơi gọi. ✓
   chỉ vẽ khi chọn, nên phải giữ chỗ hay kiểm không làm nhảy hàng ở nhóm bốn cột, cả ở 360. Bốn tệp tô đậm và hai nơi đã nhạt (bao phí, Nạp tệp) cùng đổi sang khối này.
2. **Nút đầu màn.** `size="sm"` ở hai màn.
3. **Trang Cài đặt.** Bỏ `mx-auto max-w-3xl px-4` ở sáu trang, theo các trang bảng.
4. **Đã gửi.** Hồ sơ dùng `RecordField` ở chế độ đọc. Màn trống dùng câu có liên kết như Bảng hàng. Ở sàn thật ai xem được Đã gửi cũng
   gửi được; vai xem mà không gửi chỉ có ở sàn mẫu và không thấy câu ấy.
5. **Căn chờ khớp.** Rút phần chung của `status-menu.tsx` lên khối dùng chung, nhận danh sách trạng thái và chữ từ ngoài; Bảng hàng gọi
   lại với đúng dữ liệu cũ. Nhãn màu theo mã trạng thái, không theo chữ hiện ra.
6. **Trạng thái Gọi.** Bỏ `picked !== null` khỏi điều kiện đã nhập. NQ-B phải vào trước: nó đưa giá chốt và ngày chốt vào điều kiện ấy.
7. **Bản nháp căn.** «Đã gõ» tính từ chữ đang có trong ô, không từ việc đã từng gõ. «Mở hồ sơ» hỏi khi có thứ khác ngoài mã căn.
8. **Ngày.** Dùng `formatDate` của `src/lib/format`. Nạp tệp trả giờ theo kiểu của cơ sở dữ liệu, có trình duyệt không
   đọc được; cửa đọc danh sách lần nạp đổi sang chuỗi chuẩn trước. Gỡ năm dòng nợ trong tệp khai của NQ-B cùng lượt.
9. **Chữ.** Câu xoá: «mất khỏi danh sách góc nhìn». Cột chỉ có nút: câu «Chọn…» theo cách trả lời của câu hỏi, không theo tên cột.
10. **Chờ và lỗi.** `FramedList` đã có khung chờ; hai màn dùng nó, giữ câu dẫn của Thuế phí lúc chờ để khung không dời. «Thử lại» của Nhật ký tải lại trang máy chủ.
11. **Thuế phí, Đổi vai.** Menu dùng `RowActions`. Ba mục cùng một quyền nên khối cần khoá riêng cho từng mục; giữ tên mục cũ,
   chỗ con trỏ trở về và vùng chạm 44 trên điện thoại. Tên hộp: «Đổi vai · [Tên]».

Bản dựng tạm cho ảnh «sau» ở `ban-mau/`; không phải mã sản phẩm.

## Thứ tự và đo lại

| Hàng đang mở | Chồng ở | Thứ tự đề nghị |
|---|---|---|
| NQ-B | `call-mode.tsx`, `listing-record-draft.tsx`, `draft-open-unit.tsx`, tệp khai nợ | trước NQ-C, bắt buộc |
| 3i (PR 427) | `listing-cell-edit.tsx`, `typed-cell.tsx`, `design/behaviors.md` | trước NQ-C |
| ZL-2 (PR 430) | không chồng tệp màn của NQ-C | không ràng buộc |
| ZL-4 (PR 431) | `owner-part.tsx`, `contacts-grid.tsx`: chỉ chồng phần chuyển sang NQ-F | NQ-C không phải đợi; NQ-F sau ZL-4 |
| PR 304 | `design/decisions.yaml` | ai sau thì lấy bản chính về |
| PR 386 | `docs/plan/lo-trinh.json` | như trên |

ZL-4 đã duyệt với điều kiện phần Chủ nhà và màn Liên hệ khi chưa nối Zalo «giống từng điểm ảnh với bản trước hàng này». Làm bốn mục
kia trước hay song song là đổi mốc so ảnh của ZL-4 và sửa cùng hai tệp hai lần.

**Số hồ sơ đã ký phải đo lại.** Lưới trước gộp chỉ bắt đo lại hồ sơ có tệp nằm trong thay đổi của PR. Hàng này không sửa tệp nào trong thư mục
của hồ sơ cũ và để bài mới ở tệp riêng, nên con số là 0. Tính theo vùng tệp thì khoảng 162 trong 244 hồ sơ có bằng chứng cũ đi,
vì chúng cùng trỏ các tệp màn chung; chia nhỏ hàng không giảm đáng kể. Hai cách giữ số thấp: gộp một lần, và không gộp khi
hàng khác đang chấm. Hồ sơ đang chấm dở mà NQ-C vào trước thì hồ sơ ấy phải ghim lại.

## Bài cũ đổi theo

Chỉ đổi điều bài đòi, không bớt ca. Danh sách chốt sau khi có đường nền.

- `tests/sent-page.test.tsx`, `tests/sent.test.tsx`, `tests/e2e/gui-link.spec.ts`: nút ở màn trống thành liên kết trong câu.
- `tests/e2e/screens/sent.spec.ts`: đọc dòng nhãn và giá trị theo khối của hồ sơ.
- `tests/may-giu-nut-ten-ba-cham.test.tsx`: đọc mã để tìm chữ gợi ý của «…» Thuế phí.
- `tests/e2e-db/members.spec.ts`, `thanh-vien.spec.ts`: khung chờ chung thành khung của danh sách.
- `tests/dang-nhap-giu-loi.test.ts`: hai nhãn có «…».
- `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`: chỉ những ca có câu hỏi chỉ trả lời bằng nút.
- `tests/ap-0312/tieu-diem-sau-go.test.tsx`, `tests/e2e-db/thue-phi.spec.ts`, `lich-su-muc-thue-phi.spec.ts`: chỗ bấm «…» của Thuế phí.
- Bài của trạng thái Gọi có ca chọn rồi rời: từ hỏi sang đi thẳng.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: mở màn → chọn một mục → thấy mục ấy nhạt và có ✓ → nút lưu là nút đậm duy nhất.
- Biên: chọn rồi đổi ý → rời ngay, không hỏi.
- Lỗi & quay lại: Nhật ký tải lỗi → «Thử lại».

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Ghi kết quả gọi và thêm căn | dòng của lưới / về lưới |
| Settings (members) | Xem và đổi vai người trong sàn | cột thứ hai / ở lại |
| Settings (company-layer) | Xem căn chờ khớp và khoản thuế phí | cột thứ hai / ở lại |
| Sent (sent) | Đọc một link đã gửi | thanh trái / Bảng hàng khi chưa có link |
| Settings (admin-log) | Đọc việc đã làm trong sàn | cột thứ hai / ở lại |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-ho-so-ban-nhap | inventory | như hôm nay; xoá hết chữ thì tính là chưa gõ | gõ, lưu, hay đóng |
| ST-inventory-ho-so-bo-ban-nhap | inventory | «Bỏ thay đổi?» khi còn chữ, kể cả bấm «Mở hồ sơ» | «Ở lại» hay «Bỏ thay đổi» |
| ST-inventory-loading | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-empty | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-error | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-no-results | inventory | không đổi trong hàng này | như hôm nay |
| ST-members-loading | members | khung danh sách với các dòng chờ, sau một giây | chờ |
| ST-members-empty | members | không đổi trong hàng này | như hôm nay |
| ST-members-error | members | không đổi trong hàng này | như hôm nay |
| ST-members-no-results | members | không đổi trong hàng này | như hôm nay |
| ST-company-layer-loading | company-layer | Thuế phí: khung danh sách với các dòng chờ; phần khác không đổi | chờ |
| ST-company-layer-empty | company-layer | không đổi trong hàng này | như hôm nay |
| ST-company-layer-error | company-layer | không đổi trong hàng này | như hôm nay |
| ST-company-layer-no-results | company-layer | lọc «Tình trạng» mà không có căn nào | bỏ lọc |
| ST-sent-loading | sent | không đổi trong hàng này | như hôm nay |
| ST-sent-empty | sent | câu giải thích, có liên kết «Bảng hàng» | sang Bảng hàng |
| ST-sent-error | sent | không đổi trong hàng này | như hôm nay |
| ST-sent-no-results | sent | không đổi trong hàng này | như hôm nay |
| ST-admin-log-loading | admin-log | không đổi trong hàng này | như hôm nay |
| ST-admin-log-empty | admin-log | không đổi trong hàng này | như hôm nay |
| ST-admin-log-error | admin-log | câu lỗi và «Thử lại» | «Thử lại» |
| ST-admin-log-no-results | admin-log | không đổi trong hàng này | như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Phím H, G, B, K, các phím số và Alt+số giữ nguyên; bấm lại là bỏ chọn ở nơi vốn cho bỏ.
- Người dùng máy đọc màn hình nghe «đã chọn» từ trạng thái nút, không từ ✓.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Khối chọn một | mở rộng | nâng nút trả lời của Nạp tệp lên dùng chung |
| Nút lọc nhanh theo trạng thái | mở rộng | rút từ Bảng hàng |
| Dòng nhãn và giá trị, danh sách khung, hành động dòng | dùng | khối đã có |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: các màn giữ bố cục đang có; hàng chỉ đưa chỗ lệch về khối chung.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Ghi kết quả gọi, đọc và lọc mà không phải học lại kiểu nút ở mỗi màn |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

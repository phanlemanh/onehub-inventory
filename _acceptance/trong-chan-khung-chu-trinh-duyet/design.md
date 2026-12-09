---
slug: trong-chan-khung-chu-trinh-duyet
row: VP13
date: 2026-12-05
---

# VP13 — danh sách trống, chân khung, ô chọn tệp và câu lỗi nói đúng lời sản phẩm

## Bối cảnh

Audit sổ thiết kế ngày 04/12 (trang «Lệch hệ design 04/12») thấy tám chỗ màn thật lệch sổ mà chưa hàng nào sửa. Chủ kho
mở hàng này ngày 04/12 («Mở hàng mới», «Ghi vào hai hàng», «Duyệt cả theo khuyên») và trả «làm» ở Cổng Đáng ngày 05/12.
VP12 (#180) và VP10-4 (#181) đã gộp. Phần Nạp tệp chờ 11b (#184) gộp rồi mới viết mã.

Ảnh «trước» trên màn thật, app riêng của dãy ở cổng 3493 với dữ liệu mẫu: `figures/truoc/`.

## Tám chỗ sửa và cách sửa

| # | Lệch (mã sổ) | Màn | Gốc lỗi | Cách sửa |
|---|---|---|---|---|
| 1 | Trống mời «Tải lại» (empty-state-actions) | Tuỳ chỉnh của sàn, năm phần dạng lưới | `layer-screen.tsx` truyền nút «Tải lại» làm `emptyAction` cho mọi phần | Bỏ `emptyAction`. Câu trống nói vì sao trống và mục mới đến từ đâu: nút thêm ở đầu màn, hoặc khi nhập bảng hàng (bảng câu dưới). «Thử lại» chỉ còn ở trạng thái lỗi. |
| 2 | «Lưu» sang trái ở 360 (commit-place-by-container) | Thuế phí | Chân `FramedList` dùng `flex-wrap justify-between`, nên nút xuống dòng thì đứng đầu dòng | Khối nút của chân khung tự đẩy sang phải (`ms-auto`) ở mọi khổ, cho mọi khung dùng `FramedList` |
| 3 | Lỗi hiện trước khi gửi (errors-after-input) | Thuế phí | `shown = problems` tính lại mỗi lần vẽ | Chỉ hiện lỗi sau lần bấm «Lưu» đầu. Từ đó lỗi theo ô, sửa xong thì mất. Câu lỗi có `id`, ô trỏ tới nó bằng `aria-describedby`. |
| 4 | «Choose File · No file chosen» (labels) | Nạp tệp | `<Input type="file">` của shadcn hiện nguyên | Ô tệp ẩn khỏi mắt (`sr-only`), vẫn đọc được và vẫn nhận phím. Vùng kéo thả là chữ của sản phẩm; đã chọn tệp thì hiện tên tệp. Viết sau khi 11b gộp. |
| 5 | Ô Email trống báo «chưa đúng khuôn» (error-copy) | Thành viên · hộp mời | Một câu cho cả trống và sai khuôn | Ô trống: «Chưa gõ email. Gõ email người này dùng để đăng nhập.» Sai khuôn: giữ câu cũ. Câu lỗi gắn vào ô. |
| 6 | Nút gửi «Mời» trùng chữ đầu với «Mời người» (button-verbs-by-task) | Thành viên · hộp mời | `inviteSubmit: "Mời"` viết cứng | Thêm nhãn `SendInvite` = «Gửi lời mời» vào `ontology/labels.yaml`. Nút mở giữ «Mời người». Bỏ dòng lệch của máy giữ nút. |
| 7 | «Notifications alt+T» (labels) | Mọi màn có thông báo | Sonner tự đặt tên vùng | Truyền `customAriaLabel={label("Notifications")}`, nhãn mới «Thông báo». Phím Alt+T vẫn chạy. |
| 8 | Nút thanh trên và đầu màn 28–32 px trên điện thoại (luật 44 px, VP12) | App Shell, đầu màn | Nút giữ cỡ của nhà cung cấp, không có vùng chạm | Dưới 768 px bọc nút trình đơn, nút tìm và nút đầu màn trong `TouchTarget` (44 × 44, nút giữ dáng). Bỏ sáu dòng lệch VP13 của máy giữ nút. |

### Câu trống của năm phần (AC-1, so nguyên văn)

Tiêu đề chung «Chưa có dữ liệu ở đây» giữ nguyên. Câu dưới tiêu đề theo phần và theo quyền. «Vai thêm được» là vai có
quyền `addCompanyLayer` (Đầu chủ, Trưởng nhóm, Quản trị sàn), đúng những vai thấy nút ở đầu màn. Không câu nào gọi tên
màn Nạp tệp, vì Quản trị sàn không nạp được tệp. Câu chỉ nói mục sinh ra khi nhập bảng hàng.

| Phần | Vai thêm được | Vai khác |
|---|---|---|
| Nhãn riêng | Chưa đặt chữ riêng nào. Bấm «Thêm nhãn riêng» ở đầu màn để đặt. Chữ riêng cũng sinh ra khi nhập bảng hàng. | Chưa đặt chữ riêng nào. Chữ riêng sinh ra khi người có quyền đặt, hoặc khi nhập bảng hàng. |
| Trường riêng | Chưa có cột riêng nào. Bấm «Thêm trường riêng» ở đầu màn để thêm. Cột riêng cũng sinh ra khi nhập bảng hàng. | Chưa có cột riêng nào. Cột riêng sinh ra khi người có quyền thêm, hoặc khi nhập bảng hàng. |
| Từ điển giá trị | Chưa có cặp chữ nào. Bấm «Thêm cách viết» ở đầu màn để thêm. Các cặp chữ cũng sinh ra khi nhập bảng hàng. | Chưa có cặp chữ nào. Các cặp chữ sinh ra khi người có quyền thêm, hoặc khi nhập bảng hàng. |
| Căn chờ khớp | Không có căn nào chờ khớp với danh mục. Căn chờ khớp sinh ra khi nhập bảng hàng có căn danh mục chưa có. | như cột trái |
| Mẫu nhập | Chưa có mẫu nào. Mẫu sinh ra sau lần nhập bảng hàng đầu tiên. (giữ nguyên) | như cột trái |

Tên nút trong câu lấy từ `ontology/labels.yaml` (AddCompanyLabel, AddCustomField, AddValueAlias), không viết cứng.
Câu ghi chốt ở lối A của Hỏi-4 (vùng trống không nút). Lối B thêm một nút cùng việc vào vùng, câu bỏ vế «Bấm … ở đầu màn».

Câu chủ kho chọn ở Cổng Phạm vi bằng ảnh (Hỏi-3 là danh sách chữ mới, ở sổ quyết định):

- **Hỏi-1 · Cột thứ hai khi màn không có mục con** (Hôm nay, Thành viên). Lối A, máy khuyên: màn một trang không có cột
  thứ hai, nội dung rộng ra. Đây là luật IA-3 chủ kho đã duyệt: cột thứ hai chỉ liệt kê nơi chốn. Lối B: giữ cột 224 px
  với câu «Màn này chưa có mục con.» như nay. Ảnh: `figures/truoc/thanh-vien-1440.png` (B) cạnh
  `figures/loi-a/thanh-vien-1440.png` (A).
- **Hỏi-2 · «Không tìm thấy trang»**. Lối A, máy khuyên: địa chỉ lạ hiện trang ấy trong App Shell, có dải biểu tượng, thanh
  trên và ô tìm, như trang IA toàn ứng dụng khuyên. Lối B: giữ trang trơn ngoài App Shell như nay. Giá của A:
  - Trang trả mã 200, không phải 404, vì nhóm màn có `loading.tsx`.
  - Người chưa đăng nhập cũng thấy khung, như mọi màn trong khung hôm nay.
  - Khi trang khách `/s/**` được dựng, nó phải có trang không tìm thấy riêng, để khung nội bộ không lọt ra trang khách
    (luật 3).

  Ảnh: `figures/truoc/khong-tim-thay-1440.png` (B) cạnh `figures/loi-a/khong-tim-thay-1440.png` (A).
- **Hỏi-4 · Nút trong vùng trống** (Tuỳ chỉnh của sàn). Lối A, máy khuyên: vùng trống không có nút nào, câu gọi tên nút
  thêm ở đầu màn, nút chỉ có một chỗ. Lối B: thêm vào vùng trống một nút cùng việc với nút đầu màn. Sổ thiết kế chỉ cho
  nút «khi người làm đầy danh sách được ngay ở đó» và để người xét câu trống, nên chỗ này là của chủ kho. Đảo rẻ.

## Thứ tự viết mã

1. Ngay: chỗ sửa 1, 3, 5, 6, 7, Hỏi-2 (Tuỳ chỉnh của sàn, Thuế phí, Thành viên, gốc ứng dụng).
2. Ngay, chạm `src/components/candidate/**` và `src/components/templates/**` (#181 đã gộp): chỗ sửa 2, 8, Hỏi-1. VP11-2
   đang làm ở `candidate/**` và `listings/ui/**`. Hàng này không chạm `listings/ui/**`: nút tìm bọc vùng chạm ở App Shell.
   `framed-list.tsx` chỉ đổi một dòng. Trước khi đẩy thì lấy main mới.
3. Sau khi 11b (#184) gộp: chỗ sửa 4.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Quản trị sàn mở một phần của Tuỳ chỉnh của sàn đang trống → đọc vì sao trống và bấm nút thêm ở đầu màn → hộp
  thêm (điểm ra: dòng mới trong danh sách).
- Biên: phần không thêm tay được (Căn chờ khớp, Mẫu nhập) nói mục sinh ra khi nhập bảng hàng, không có nút. Vai không được thêm thì
  đọc câu, không thấy nút đầu màn.
- Lỗi & quay lại: tải danh sách hỏng → trạng thái lỗi với «Thử lại». Thuế phí bấm «Lưu» khi còn ô sai → câu lỗi dưới ô,
  tiêu điểm về ô sai đầu tiên. Hộp mời bấm «Gửi lời mời» khi Email trống → «Chưa gõ email…» dưới ô.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| CompanyLayer (company-layer) | Quản trị sàn xem và thêm phần riêng của sàn | Dải biểu tượng / cột thứ hai các phần |
| ImportScreen (nhap-tep) | Đầu chủ đưa tệp hàng vào Bảng hàng | Cột thứ hai của Tuỳ chỉnh của sàn / Bảng hàng |
| Member (members) | Quản trị sàn xem ai trong sàn và mời người mới | Dải biểu tượng / hộp mời |
| Today (today) | Màn đầu khi vào sàn | Đăng nhập / mọi màn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-company-layer-loading | company-layer | Khung xương của vùng dữ liệu | Chờ |
| ST-company-layer-empty | company-layer | «Chưa có dữ liệu ở đây» + câu của phần: vì sao trống, gọi tên nút «Thêm …» ở đầu màn cho vai thêm được, hoặc nói mục sinh ra khi nhập bảng hàng; theo Hỏi-4 (khuyên: không nút) | Bấm nút thêm ở đầu màn, hoặc nhập bảng hàng |
| ST-company-layer-error | company-layer | Câu lỗi + «Thử lại» | Bấm «Thử lại» |
| ST-company-layer-no-results | company-layer | Câu không có dòng khớp + «Xoá lọc» | Bấm «Xoá lọc» |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Thuế phí: lỗi theo luật errors-after-input. Trước lần «Lưu» đầu không ô nào đỏ, không câu lỗi. Bấm «Lưu» khi còn ô sai
  thì câu lỗi hiện dưới dòng, ô mang `aria-invalid` và trỏ câu bằng `aria-describedby`, tiêu điểm về ô sai đầu tiên. Sau
  đó lỗi tính lại theo từng lần gõ.
- Hộp mời: gửi khi Email trống thì dưới ô hiện «Chưa gõ email. Gõ email người này dùng để đăng nhập.». Sai khuôn thì hiện
  «Email chưa đúng khuôn, ví dụ ten@congty.vn.». Câu gắn vào ô bằng `aria-describedby`.
- Nạp tệp: vùng kéo thả chỉ có chữ của sản phẩm, không chữ nào của trình duyệt.
- Dưới 768 px: nút trình đơn, nút tìm, nút đầu màn có vùng chạm 44 × 44. Tiêu điểm và tên đọc vẫn ở nút.
- Ô tệp: Tab tới vùng kéo thả, Enter hay Space mở hộp chọn tệp của hệ thống.
- Chân khung: nút ở cuối, bên phải, ở mọi khổ. Lời ghi chú bên trái xuống dòng trước.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| FramedList | mở rộng | Chân khung đẩy nút sang phải; câu ghi chú của dòng nhận `id` |
| RegionEmpty / DataRegion | dùng | Đã có `emptyWhy`, chỉ bỏ `emptyAction` ở Tuỳ chỉnh của sàn |
| TouchTarget | dùng | Vỏ 44 px có sẵn từ hàng 2b |
| Toaster (Sonner) | dùng | Truyền `customAriaLabel`, không sửa tệp nhà cung cấp |
| SecondColumn | mở rộng | Lối A của Hỏi-1: không vẽ khi màn không có mục con |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hàng không đổi khuôn IA nào, chỉ sửa trạng thái và chữ trên các màn đã có. App Shell đã theo khuôn này (dải
biểu tượng, cột nơi chốn, vùng màn). Hỏi-1 theo luật IA-3 chủ kho đã duyệt: cột thứ hai chỉ liệt kê nơi chốn.
### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Quản trị sàn (Tuỳ chỉnh của sàn, Thành viên), Đầu chủ (Nạp tệp) |
| Việc chính | Xem và thêm phần riêng của sàn, mời người, nạp tệp hàng |
| Tần suất | mỗi tuần |
| Số bản ghi | vài chục |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Không làm

- Chữ gợi ý của bút chì trên Bảng hàng (edit-in-cell): VP11-2.
- Bản điện thoại một cuộn của Nạp tệp: VP10-4 và hàng 16.
- Nhãn vai tô xanh: VP11-2.
- Gom cài đặt vào một mục: IA-1.
- Đổi tiêu đề chung «Chưa có dữ liệu ở đây» của vùng trống: chỉ đổi câu dưới tiêu đề.

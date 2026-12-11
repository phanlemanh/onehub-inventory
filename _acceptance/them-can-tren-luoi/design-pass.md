---
slug: them-can-tren-luoi
at: 2026-12-07T20:21:57Z
route: http://127.0.0.1:3483/proto/them-can-tren-luoi
material: real-components
context: static-frame
context_scenes: []
reaction: nac-2 (goi-anh-kem-ban-bam)
options:
divergence: skipped — bề mặt đi theo khuôn có sẵn (lưới Bảng hàng, ô gợi ý mã của hàng 12, xem trước của Nạp tệp và hàng 5); câu còn mở là phạm vi (Hỏi-1…Hỏi-6), không phải hướng thị giác
ds_skill: inventory-ui
states: [loading, empty, error, no-results, dong-trong, dang-go, nhieu-toa, vua-them, khong-co, da-co-tin, xem-truoc-dan, da-ap, tran-day, loi, dien-thoai]
breakpoints: [desktop-1440, mobile-360]
themes: [light]
patched: 5
deferred: 13
---
# design-pass — them-can-tren-luoi

Bản bấm được: `/proto/them-can-tren-luoi` (máy dev, cổng 3483). Thanh «Bản mẫu 12b» nổi ở đáy màn chọn trạng thái
(`?state=`, 15 trạng thái của bảng «Đặc tả UX») và vai (`?vai=dau-chu|truong-nhom|dau-khach`); nút «Dán khối mẫu» mở
hộp xem trước với một khối Sheet mẫu cho người duyệt không có Sheet trong tay. Dữ liệu mẫu, không gọi máy chủ, không
ghi gì.

Bấm được thật: gõ mã vào dòng trống (gợi ý hiện sau «Đang tìm…»), Enter thêm một căn vào nhóm toà của nó, Enter với mã
có ở nhiều toà hay mã lạ mở bản nháp trong ngăn hồ sơ, Enter với căn đã có tin hiện câu «đã có» và «Mở hồ sơ», dán vào
ô mã mở hộp xem trước, Áp thêm dòng và hiện thông báo có Hoàn tác, Hoàn tác gỡ các dòng ấy. Trưởng nhóm: Enter luôn mở
bản nháp, hộp xem trước có ô chọn Đầu chủ. Đầu khách: không dòng trống, không nút «Thêm căn».

Vật liệu: `DataRegion`, `PageHeader`, ngăn hồ sơ (`record.draft`), `PastePreview`, `FormDialog`, ReUI `Autocomplete`,
`Badge`, `TypedCell`, `RecordField` là component thật của kho. Dòng trống và bản nháp là đồ vẽ tạm trong tệp bản mẫu
(xem Nhóm 2): `DataRegion` chưa có khe dòng thêm, và bản nháp thật của hàng 12 gọi máy chủ.

Nấc ngữ cảnh: kho chưa khai `design_pass.host_embed`, nên không có đường nhúng rẻ vào trang Bảng hàng thật. Bản mẫu
chạy trong App Shell thật (thanh bên, thanh trên, đầu trang), với lưới, đầu trang và ngăn hồ sơ đặt như trang Bảng hàng;
trang Bảng hàng thật và dữ liệu thật không chạy. Vì vậy khai `static-frame` — cờ vàng cho thẻ Cổng 1.

Nấc phản ứng khuyên: nac-2 — luồng nhiều bước (Enter → dòng mới; dán → xem trước → áp → hoàn tác) cần bấm, ảnh tĩnh
không đủ. Chưa cần ngồi cùng.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| loading | desktop-1440 | light | evidence/design-pass/loading-1440.png |
| empty | desktop-1440 | light | evidence/design-pass/empty-1440.png |
| error | desktop-1440 | light | evidence/design-pass/error-1440.png |
| no-results | desktop-1440 | light | evidence/design-pass/no-results-1440.png |
| dong-trong | desktop-1440 | light | evidence/design-pass/dong-trong-1440.png |
| dang-go | desktop-1440 | light | evidence/design-pass/dang-go-1440.png |
| nhieu-toa | desktop-1440 | light | evidence/design-pass/nhieu-toa-1440.png |
| vua-them | desktop-1440 | light | evidence/design-pass/vua-them-1440.png |
| khong-co | desktop-1440 | light | evidence/design-pass/khong-co-1440.png |
| da-co-tin | desktop-1440 | light | evidence/design-pass/da-co-tin-1440.png |
| xem-truoc-dan | desktop-1440 | light | evidence/design-pass/xem-truoc-dan-1440.png |
| da-ap | desktop-1440 | light | evidence/design-pass/da-ap-1440.png |
| tran-day | desktop-1440 | light | evidence/design-pass/tran-day-1440.png |
| loi | desktop-1440 | light | evidence/design-pass/loi-1440.png |
| dien-thoai | mobile-360 | light | evidence/design-pass/dien-thoai-360.png |
| xem-truoc-dan (Trưởng nhóm) | desktop-1440 | light | evidence/design-pass/xem-truoc-dan-truong-nhom-1440.png |
| dong-trong (Đầu khách) | desktop-1440 | light | evidence/design-pass/dong-trong-dau-khach-1440.png |

Tên tệp theo khuôn người gọi giao (`<state>-<width>.png`), không theo `<state>--<breakpoint>` của skill.

## Cảnh ngữ-cảnh

- Không cần cảnh riêng: nấc `static-frame` — mọi ảnh đã chụp trong App Shell thật, đầu trang «Bảng hàng» với nút
  «Thêm căn» ở đúng chỗ của trang thật.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Ô mã của dòng trống chiếm bề rộng hai cột đóng băng (Căn + Toà): một mình cột Căn (~145 px) cắt mất chữ mờ «Gõ mã căn
  hoặc dán nhiều dòng».
- Dòng trống lấy đúng chiều cao dòng của lưới theo mật độ đang chọn; trước đó thấp hơn các dòng trên và bị chân vùng
  cắt nửa dưới.
- Dấu «vừa thêm»: huy hiệu chữ đè lên chữ trạng thái và cắt mã căn; đổi thành chấm token `success` sau mã, chữ «Vừa
  thêm» cho trình đọc màn hình — đứng tạm cho «nháy nền một lần».
- Bảng trong hộp xem trước: bỏ hậu tố «(theo danh mục)» bị cắt ở tiêu đề cột; cột lấy từ danh mục để chữ mờ, mỗi cột
  một câu báo bên trên (theo AC-6 / Hỏi-5).
- Đề xuất đã vẽ, chờ gật: sau Enter, dòng trống nói «Đã thêm S1.02-0805» (vùng `aria-live`), vì dòng mới về nhóm toà
  của nó, có khi ở xa phía trên khung đang xem, nên «nháy nền» một mình có thể không ai thấy.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- `DataRegion` chưa có khe dòng thêm: bản mẫu chèn dòng vào thân cuộn từ ngoài và đo tiêu đề cột để thẳng hàng; S3
  phải mở rộng `DataRegion` (thiết kế §5 đã ghi «mở rộng»), kể cả lúc vùng trống (không có tiêu đề cột để thẳng hàng).
- `DataRegion` không có kiểu tô nền một dòng nên «nháy nền một lần» chưa vẽ được: cần một trạng thái dòng mới của lưới,
  hoặc chủ kho nhận chấm như bản mẫu.
- `FormDialog` hẹp (~384 px): bảng xem trước sáu cột chỉ hiện Căn và Toà; Trạng thái và Giá chào — hai cột thật sự
  được ghi — nằm ngoài khung, phải cuộn ngang. Đề xuất: hộp rộng hơn, hoặc bảng xem trước bỏ hẳn các cột không ghi.
- Ba câu báo cột bỏ qua (Toà, Dự án, Diện tích) chiếm ~6 dòng trên đầu danh sách; đề xuất gộp một câu — AC-6 đang nói
  «mỗi cột một câu báo», chủ kho chọn.
- Ghép cột theo thứ tự lưới: một khối Sheet thường gặp «mã, giá» sẽ đặt giá vào cột Toà và bị bỏ qua; Đầu chủ phải
  chèn cột trống cho Toà và Dự án trong Sheet. Cần câu báo nói rõ chữ nào đang rơi vào cột bị bỏ, hay một cách ghép cột
  khác — đụng Hỏi-5.
- Dán một mã đơn lẻ (chép từ tin nhắn) vào ô mã cũng mở hộp xem trước, vì thiết kế §4 nói «luôn qua xem trước, kể cả
  một dòng»; đề xuất: chữ không có tab hay xuống dòng thì điền vào ô như gõ.
- Danh sách gợi ý luôn mở lên trên, phủ các dòng cuối, vì dòng trống luôn nằm ở đáy khung cuộn; chấp nhận được, ghi để
  biết.
- Ô mã của dòng trống dùng ô nhập có viền của ReUI Autocomplete: dễ thấy chỗ gõ, nhưng lệch nhịp ô phẳng của Sheet;
  làm phẳng là việc của component, không sửa ở bản mẫu.
- Căn đã có tin: chỉ có câu và liên kết «Mở hồ sơ», dòng có sẵn của căn ấy trên lưới không được chọn hay tô; đề xuất
  chọn ô của dòng ấy khi bấm.
- Dán tràn (hàng 5): câu đếm ghi «1 ô bị bỏ» cho 3 dòng thừa, vì `PastePreview` đếm dòng thừa như một ô; đề xuất đếm
  theo dòng.
- Bản nháp trong ảnh `khong-co` là đồ vẽ tạm (ô mã, câu «Danh mục chưa có căn…», «Tạo căn tay», nút «Thêm căn»), không
  phải bản nháp thật của hàng 12 (`draft-unit-code.tsx` gọi máy chủ); hình thật sẽ theo hàng 12.
- Kho chưa khai `design_pass.host_embed` (cờ vàng Cổng 1); `design_pass.proto_route` trỏ cổng 3470 trong khi phiên này
  chạy 3483 theo lệnh người gọi.
- Chưa chụp nền tối: kho có token tối nhưng người gọi chỉ giao khổ 1440 và 360 nền sáng. Thanh chọn trạng thái của bản
  mẫu che một phần chân vùng; nút «N» của Next dev che góc thông báo — chỉ có ở bản mẫu và máy dev.

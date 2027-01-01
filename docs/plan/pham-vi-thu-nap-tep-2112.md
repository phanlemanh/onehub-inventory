# Bản phạm vi đợt thu-nap-tep-2112: gói bảy việc sau buổi chủ kho thử Nạp tệp

Sáng 21/12/2026 chủ kho tự đi năm bước Nạp tệp trên bản main 847db93a, rồi chốt gói bảy đề xuất của phiên chạy thử: «Chốt
cả gói». Sau đó chủ kho gõ «Yêu cầu GS cắt lượt và đồng bộ cùng với Mac Studio». Nguồn: trang đợt dưới đây, trỏ bản trích
nhật ký phiên chạy thử.

Mọi mã là việc phát triển; không có việc vận hành nào. Dáng cắt là làn vá: năm việc giao diện mỗi việc một bước của luồng,
chạy song song, chỉ đứng trên các hàng đã có thật sự cần. Ba việc gốc dữ liệu nối nhau: bộ dò số điện thoại trong ô đứng
trước hàng cho AI đọc chữ tự do. Câu «chỉ che từng mẩu cá nhân thay vì cả ô» KHÔNG nằm trong lời chốt; nó là câu dữ liệu cá
nhân của chủ kho ở Cổng Phạm vi của hàng AT.

<!-- <<<PHAM-VI-MA -->

```
dot: thu-nap-tep-2112
dang: lan-va
nguon: wiki/dot/thu-nap-tep-2112.md#1322d0bd54f08b88e5d5553b69fb6c890a6c6ee3

- `XN1` — màn Xong tóm tắt theo điều người quan tâm (đã thêm N căn, M căn chờ khớp, K trường riêng mới, nhãn đã đổi); danh sách chi tiết gập lại
- `XN2` — hành động chính của màn Xong là «Mở Bảng hàng», mở Bảng hàng lọc theo lần nạp vừa xong; Bảng hàng có bộ lọc theo lần nạp
- `XN3` — «Hoàn tác lần nạp» là việc phụ, qua hộp xác nhận X1 nói số căn sẽ gỡ
- `XN4` — hoàn tác được từ dòng của lần nạp trong «Lần nạp tệp gần đây», cùng hộp xác nhận
- `GK1` — bước Ghép cột có khối «Sàn sẽ thay đổi» luôn mở: trường riêng mới trên trần 20, nhãn của sàn sẽ đổi
- `GK2` — ô «Gọi cột này là … trên bảng» không tích sẵn
- `GK3` — quay lại bước Ghép cột không gọi AI lại cho cùng tệp và cùng lựa chọn
- `GV1` — bước Giá trị và mã có tiêu đề và số đếm; câu gom theo cột, xếp theo số ô bị ảnh hưởng
- `GV2` — câu đã trả lời ở lại dạng thu gọn và đổi được; thẻ dưới không trượt vào chỗ con trỏ
- `GV3` — «Giữ chữ gốc cho cả cột», một câu cho cả cột về cách viết số, ô gõ thật khi máy mời gõ cách viết đúng
- `GV4` — nút «Tiếp» không mang số lệch với số câu còn lại
- `XT1` — bước Xem trước đếm theo căn: sẽ thêm, thành căn chờ khớp, cần xem
- `XT2` — Đầu chủ là ô bắt buộc, chặn trước khi Áp chứ không báo sau khi bấm
- `XT3` — cột của bảng xem trước mang tên sản phẩm; cột bị bỏ ghi «Không nhập», không ghi «Giữ nguyên»
- `CF1` — bước Chọn tệp có nút «Chọn tệp»; chọn xong ô thả thu thành một dòng tên tệp kèm «Đổi tệp»
- `CF2` — xem nhanh mười dòng đầu dạng bảng, cột thẳng
- `CF3` — ô lỗi của bảng tính và tiêu đề hỏng được giải thích ngay tại bước Chọn tệp
- `SD1` — ô mang số điện thoại được dò và hỏi người, không vào tin như chữ thường (AC-5 tách khỏi NT-C ngày 18/12)
- `SD2` — keptCell và markValue đọc cùng một cách (lỗi HIGH t3 của vòng 3 NT-C)
- `SD3` — chữ trên màn theo labels.yaml (Hàng, không «Tin»)
- `SD4` — ô số lớn như 2147483647 ở trường số phòng không bị hỏi nhầm là số điện thoại
- `LT1` — Nạp tệp nhận loại thấp tầng bằng chữ môi giới (Liền kề, Shophouse…) và đưa về loại chuẩn
- `LT2` — vị trí lô, đất, đường, giá gốc hợp đồng của tệp vào trường chuẩn theo bộ trường của loại hình, không thành trường riêng
- `LT3` — cột «dãy» vào đúng cấp dãy; gỡ quyết định tạm «dãy thành trường riêng» và rào chặn đề xuất Toà cho cột dãy; «dãy» vào từ điển tên cột
- `LT4` — câu hỏi giá trị dùng chữ môi giới khi đã biết loại hình
- `AT1` — AI đọc ghi chú và cột chữ tự do để đề xuất trường chuẩn (pháp lý, tài chính), mang dấu «máy đoán», người xác nhận
- `AT2` — phần cá nhân trong ô chữ vẫn không ra khỏi sàn; cách che do chủ kho chốt ở Cổng Phạm vi
```

<!-- PHAM-VI-MA>>> -->

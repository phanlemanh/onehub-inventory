# Issue #325: Lỗi: nút «Ghi cuộc gọi» không hiện ngay sau khi đưa căn lên «Đang bán»

Chép nguyên văn từ <https://github.com/phanlemanh/onehub-inventory/issues/325>, tạo lúc 2026-12-15T10:52:21Z (giờ UTC), chép ngày 17/12/2026.

---

**Thấy gì:** Đầu chủ mở hồ sơ căn mình giữ, bấm «Đưa lên Đang bán». Căn lưu thành «Đang bán», lưới và nhãn trạng thái đổi, nhưng nút «Ghi cuộc gọi» ở chân hồ sơ không hiện cho tới khi tải lại trang.

**Gốc:** chân hồ sơ đọc trạng thái căn từ bản tải lúc mở trang (`data.listings` ở `src/modules/listings/ui/listing-record.tsx:394`), không theo trạng thái đang thấy trên màn. `RecordCallFooter` xét `standardStatus === "Active"` trên bản cũ ấy nên không vẽ nút.

**Tái hiện:** 15/12 trên bản chạy thử với dữ liệu mẫu (`make db-sample`), tài khoản `dev@example.test`, căn 1604 · S1.01.

**Thấy thêm một lần, chưa tái hiện lại:** ở căn vừa tạo bằng «Thêm căn» (111 · S09), ngay sau khi bấm thì cả nhãn trạng thái cũng chưa đổi, dù cơ sở dữ liệu đã là «Đang bán».

**Sửa đúng:** chân hồ sơ lấy trạng thái và phiên bản của căn từ dữ liệu đang sống trên màn; thêm bài kiểm cho đúng tình huống: đưa lên «Đang bán» rồi thấy nút ngay, không tải lại.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

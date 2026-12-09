# Bản phạm vi đợt nen: các hàng phát sinh chủ kho giữ

Đợt điều phối «nen» đóng ngày 02/12/2026. Ở thẻ đóng đợt chủ kho trả lời, nguyên văn: «giữ: cả 14; lớp phủ ưu tiên: không
ghi; duyệt đóng đợt nen: duyệt». Mười bốn hàng phát sinh trong đợt được ghi vào lộ trình; bốn lần đổi thứ tự ưu tiên không
ghi.

Sáu trong mười bốn hàng đã có trên lộ trình từ trước, mang `dot` của đợt MVP 1, nên bản này không cấp mã mới cho chúng và
không ghi lại hàng: `app-shell-chon-tu-reui` (1o), `thang-chon-khoi-vao-cong` (1n), `thu-moi-dia-chi-tu-cau-hinh` (9d),
`cach-ly-truoc-du-lieu-that` (7a), `bo-kiem-chung-khi-dang-nhap` (1r), `tin-rao-giu-gia-tri-rieng` (3h).

Tám hàng còn lại mang mã dưới đây. Mọi mã là việc phát triển; các hàng chạy song song nên dáng cắt là làn vá.

<!-- <<<PHAM-VI-MA -->

```
dot: nen
dang: lan-va
nguon: wiki/dot/nen.md#62f3436c865d314a74eb1b137f40c1cf5f5789dd

- `P1` — App Shell và đầu trang theo mẫu Verve: dải gập trên mép cột thứ hai, ô tìm giữa thanh trên, menu tài khoản có chọn giao diện, đầu trang một hàng mảnh
- `P2` — khung lưới và ngăn chi tiết: ngăn nổi từ dưới thanh trên tới đáy, lưới khít màn, đầu ngăn một dòng, nút đúng chỗ và đủ cỡ ngón tay
- `P3` — chuẩn hoá hệ design lát 1: sáu màu trạng thái không trùng nhau ở sáng và tối, sửa nhanh trên ô bằng Enter
- `P4` — migration chạy được bằng vai chủ không phải siêu vai trên Supabase
- `P5` — make dat-khoa hiện câu hỏi khoá trên dòng riêng
- `P6` — bước đưa bản lên không đặt lại mật khẩu vai đăng nhập khi vai đã đăng nhập được
- `P7` — vệ sinh bài đo lát 1: bớt ba phép nặng chạy lại trong làn ghim, khai vùng tệp cho hồ sơ đã ký
- `P8` — vệ sinh bài đo lát 2: luật chấm vào kho, sửa bài đo hỏng âm thầm theo bảng cả lớp
```

<!-- PHAM-VI-MA>>> -->

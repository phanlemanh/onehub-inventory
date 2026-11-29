# Bước đưa bản không đặt lại mật khẩu vai đăng nhập khi mật khẩu đã khớp

Hàng `vai-dang-nhap-khong-dat-lai`, dãy D, G-2811-124. Chủ kho giao tại phiên D ngày 28/11/2026: «Sửa ở đây».

## Vấn đề

Ngày 28/11, lần đưa bản `81bc090c` lên bản thật dừng ở `kiem-nhanh` hai lần liền:
`sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)`. Tên miền không đổi, nên người dùng không bị ảnh hưởng. Chi
tiết ở [trang sự cố](../../../wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md).

Nhật ký Supabase của bản thật cho thấy, ở mỗi lần chạy, `alter role quy_hang_login password` rồi khoảng 40 giây sau
`password authentication failed for user "quy_hang_login"`. Bước `vai-dang-nhap` đặt lại mật khẩu ở mọi lần đưa bản,
cả khi mật khẩu không đổi. Mỗi lần đặt, Postgres lưu dạng băm SCRAM với muối mới. Bộ gom kết nối Supavisor của bản thật
giữ dạng băm cũ một lúc, nên lần nối đầu của bản mới bị từ chối. Ngày 29/11 bản thử gặp đúng lỗi ấy ở bước `cach-ly`,
chạy ngay sau `vai-dang-nhap`: bản thử cũng đi qua bộ gom.

## Cách làm

Hai thay đổi trong `tools/deploy/len-ban.mjs`:

1. **Thử đăng nhập trước khi đặt.** Bước `vai-dang-nhap` thử đăng nhập bằng chuỗi nối của ứng dụng (vai
   `quy_hang_login`, `LOGIN_DB_PASSWORD`), với chính thư viện `pg` ứng dụng dùng. Vào được thì không đặt lại, dạng băm
   giữ nguyên. Không vào được (lần đầu, vừa xoay mật khẩu, hay lỗi bất kỳ) thì đặt như trước, rồi CHỜ tới khi vai đăng
   nhập được (cùng trần với điểm 2) mới cho bước kế chạy; quá trần thì đỏ ở `vai-dang-nhap`. Mật khẩu chỉ đi qua biến
   môi trường, không nằm trên dòng lệnh. Bài kiểm có máy giả thay thư viện bằng một lệnh (`LOGIN_CHECK_CMD`), như cách
   kho đã thay bước kiểm cách ly (`CACH_LY_CMD`); bài trên Postgres thật (`tests/db/vai-dang-nhap-thu.db.test.ts`) chứng
   chính đường `pg`. Nhật ký lỗi in một dòng `vai-dang-nhap giữ mật khẩu …` hay `vai-dang-nhap đặt mật khẩu …`, để lượt
   đưa bản kế tiếp chứng được cách sửa trên bộ gom thật.
2. **Đọc lại sức khoẻ bản mới khi chỉ vai chưa nối.** `kiem-nhanh` trên địa chỉ bản mới đọc lại tối đa 16 lần, cách
   nhau 15 giây (khoảng bốn phút; bản cũ nối lại được sau khoảng 3 phút hôm 28/11), khi lý do là `sức khoẻ ok khác true`
   với vai khác `dat`, hay `vai nối chưa đạt`. Lý do khác (commit khác, env khác, lối thử còn mở, `ok: false` mà vai đã
   nối, sức khoẻ không trả lời) vẫn đỏ ngay ở lần đầu. Tên miền chưa đổi trong lúc chờ. `kiem-nhanh-ten-mien` và lệnh lùi
   bản không đổi.

Thứ tự bước không đổi: `migration`, `bien`, `vai-dang-nhap`, rồi `dung` (luật của hàng `bien-do-sau-xoay-mat-khau`).

## Đặc tả UX

Không chạm màn nào (dòng `descope` trong sổ quyết định). Người đọc đầu ra là người vận hành `make deploy`. Các dòng bước
và mã thoát giữ nguyên. Sổ tay `docs/van-hanh/dua-ban-len.md` nói lệnh đã đọc lại khoảng bốn phút, dặn đợi năm phút rồi
mới chạy lại, vẫn đỏ thì xoay mật khẩu một lần — mật khẩu đổi thì bộ gom phải đọc lại.

## Không làm

- Đọc nhật ký phía Vercel để chứng nguyên nhân: cần khoá của chủ kho; nhật ký cơ sở dữ liệu đã đủ cho cách sửa.
- Đổi cách xoay mật khẩu (`make dat-khoa`) hay thứ tự bước.
- Đọc lại ở `kiem-nhanh-ten-mien` sau khi gắn tên miền: lúc ấy bản mới đã nối được ở bước trước.

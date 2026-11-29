---
type: incident
title: Bản thật từ chối vai đăng nhập ngay sau khi đặt lại mật khẩu
links:
  [
    tools/deploy/len-ban.mjs,
    tools/deploy/deploy.test.ts,
    docs/van-hanh/dua-ban-len.md,
    wiki/decisions/0047-mot-lenh-dat-khoa.md,
  ]
sources:
  [
    https://github.com/phanlemanh/onehub-inventory/actions/runs/46148231117,
    https://github.com/phanlemanh/onehub-inventory/actions/runs/46259947010,
  ]
---

# Bản thật từ chối vai đăng nhập ngay sau khi đặt lại mật khẩu

## Symptoms

Ngày 28/11/2026, lần đưa bản `81bc090c` (hàng 11 «Nhập Excel xem trước») lên bản thật dừng ở bước `kiem-nhanh` hai lần
liền, với dòng `sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)`. Tên miền không đổi: bản thật vẫn chạy
`b9fcdd11` và khoẻ. Bảy migration 015–020 đã áp vào bản thật ở lần chạy đầu. Bản thử chạy đúng commit ấy thì xanh.

Nhật ký Supabase của bản thật ghi, ở mỗi lần chạy: `alter role quy_hang_login password …`, rồi khoảng 40 giây sau
`password authentication failed for user "quy_hang_login"`, đúng lúc bản mới đọc sức khoẻ. Vài phút sau, bản cũ mở
một kết nối mới qua bộ gom kết nối (Supavisor, chế độ session) thì vẫn qua.

Ngày 29/11, lần đưa `f74843ab` lên bản thử dừng ở bước `cach-ly`, chạy ngay sau `vai-dang-nhap`: psql nối bằng vai
đăng nhập qua bộ gom bị từ chối `password authentication failed for user "quy_hang_login"`. Bản thử cũng đi qua bộ gom;
bản thử vẫn chạy `81bc090c` và khoẻ.

## Root cause

Bước `vai-dang-nhap` đặt lại mật khẩu của vai `quy_hang_login` ở mọi lần đưa bản, cả khi mật khẩu không đổi. Mỗi lần
như thế, dạng băm SCRAM được lưu với một muối mới. Bộ gom kết nối của bản thật còn giữ dạng băm cũ một lúc, nên lần nối
đầu của bản mới, ngay sau lệnh đặt lại, bị Postgres từ chối. Đây là giả thuyết khớp với nhật ký cơ sở dữ liệu; nhật ký
phía Vercel chưa đọc được, vì cần khoá của chủ kho.

Lần đưa bản thật đầu tiên (`b9fcdd11`, sáng cùng ngày) không gặp lỗi này, vì vai vừa được tạo và bộ gom chưa giữ dạng
băm nào.

## Fix

- `vai-dang-nhap` thử đăng nhập bằng chính chuỗi nối của ứng dụng trước. Đăng nhập được thì không đặt lại mật khẩu, nên
  dạng băm không đổi. Mật khẩu vừa xoay thì chưa đăng nhập được, nên vẫn được đặt như trước
  (`tools/deploy/len-ban.mjs`, `loginRoleSignsIn`). Khi phải đặt, bước chờ tới khi vai đăng nhập được (cùng trần) rồi
  mới cho bước kế chạy, nên bước `cach-ly` không gặp lời từ chối và lời từ chối không dẫn tới đặt lại lần nữa
  (`waitLoginSignsIn`); quá trần thì đỏ ở `vai-dang-nhap`.
- `kiem-nhanh` trên địa chỉ bản mới đọc lại sức khoẻ, tối đa 16 lần cách nhau 15 giây (khoảng bốn phút; bản cũ nối lại được sau khoảng 3 phút), khi lý do duy nhất là vai chưa nối
  được. Lý do khác (commit khác, env khác, lối thử còn mở, `ok: false` mà vai đã nối, cửa cách ly từ chối vai, không đọc được cấu hình, sức khoẻ không trả lời) vẫn đỏ ngay:
  chỉ «vai: không nối được cơ sở dữ liệu» được đọc lại. Tên miền chưa đổi trong lúc chờ
  (`kiemNhanhBanMoi`; `KIEM_NHANH_LAN`, `KIEM_NHANH_CHO_MS`).
- Nhật ký đưa bản in một dòng cho biết bước giữ hay đặt mật khẩu (`vai-dang-nhap giữ mật khẩu` / `vai-dang-nhap đặt
mật khẩu`), để lần đưa bản thật kế tiếp chứng được cách sửa.
- Bài kiểm ở `tools/deploy/deploy.test.ts` (khối «vai đăng nhập không đặt lại …»): đặt lại mã cũ thì 13 trên 17 bài
  đỏ (bốn bài còn lại canh việc không đọc lại với lý do khác, nên xanh cả trên mã cũ).
- 29/11/2026: lượt Deploy 46259947010 đưa `cbd19b5a` lên bản thử rồi bản thật; cả hai in «vai-dang-nhap giữ mật
  khẩu — vai đã đăng nhập được», `kiem-nhanh` đạt ngay lần đầu. Bản thật áp hai migration `020_tin_rao_gia_tri_rieng`
  và `021_doc_lai_mot_lan`.

## Lessons

- Một bước «đặt cho chắc» mà đổi trạng thái thật (ở đây là muối của dạng băm) thì không vô hại khi chạy lại; chỉ đặt khi
  giá trị hiện có không đúng.
- Lỗi không chỉ ở một bước: mọi bước nối bằng vai ngay sau lệnh đặt đều có thể gặp. Chờ tại chính bước gây ra trạng
  thái, không rải lần thử lại ở từng bước sau.

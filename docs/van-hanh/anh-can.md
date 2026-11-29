# Kho ảnh của căn

Ảnh căn (hàng 15) giữ ở kho ảnh riêng tư `unit-photos` của Supabase Storage, trên chính hai dự án Supabase đang có
(`onehub-inventory-thu`, `onehub-inventory`). Máy dev, CI và lượt chấm giữ byte ảnh trong cơ sở dữ liệu nên không cần kho
này. Bản thật chưa có kho hay chưa có khoá thì mục «Hình ảnh» báo «Kho ảnh chưa sẵn sàng»; mọi phần khác của hồ sơ căn
chạy bình thường. Mục lục: [README.md](README.md). Quyết định: [0059](../../wiki/decisions/0059-anh-va-san-sang-ban.md).

## Việc của chủ kho

Làm trên bản thử trước, kiểm xong mới tới bản thật. Máy không tạo, không cầm, không gõ khoá.

1. Supabase › dự án › Storage › New bucket: tên `unit-photos`, **Public bucket tắt**.
2. Supabase › Project Settings › Storage › S3 Connection: bật S3 protocol, chép Endpoint và Region (hai giá trị này không
   phải bí mật). Tạo một Access key mới (S3 Access Keys › New access key); khoá này chỉ chạm Storage.
3. Đặt bốn giá trị `PHOTO_S3_ENDPOINT`, `PHOTO_S3_REGION`, `PHOTO_S3_ACCESS_KEY_ID`, `PHOTO_S3_SECRET_ACCESS_KEY` vào môi
   trường GitHub của bản ấy bằng `make dat-khoa ENV=staging` (rồi `ENV=production`).

Lệnh `make dat-khoa`, lệnh đưa bản lên và quy trình Deploy hôm nay chưa biết bốn biến này. Dạy chúng là một PR riêng có
đổi tệp quy trình trong `.github/workflows/`, nên chủ kho là người gộp. Máy mở PR ấy khi chủ kho sẵn sàng tạo kho; hàng
15 gộp được trước đó.

## Việc của máy sau khi có khoá

1. Đưa bản lên bản thử như thường (`docs/van-hanh/dua-ban-len.md`).
2. Lượt thử thật trên bản thử, qua ứng dụng, với một ảnh giữ chỗ (khối màu, không ảnh người thật):
   - tải ảnh lên một căn mẫu ở ngăn Gửi được: đáp 201;
   - đọc bản nhẹ và bản gốc: đáp 302 tới một link ký; link mở được trong 60 giây và hỏng sau đó;
   - gỡ ảnh: hai tệp biến khỏi kho, link cũ đáp 404, hồ sơ không còn ảnh.
3. Ghi một dòng kết quả vào mục Notes của `_acceptance/anh-va-san-sang-ban/contract.md` và lên thẻ Cổng Bằng chứng.

## Khi có sự cố

- Mục ảnh báo «Kho ảnh chưa sẵn sàng» trên bản thật: một trong bốn biến chưa đặt, hay bản đang chạy cũ hơn lần đặt khoá.
  Đưa lại bản.
- Khoá có thể đã lộ: tạo khoá mới ở S3 Access Keys, đặt bằng `make dat-khoa`, đưa lại bản, rồi xoá khoá cũ — như
  [xoay-khoa.md](xoay-khoa.md).
- Gỡ ảnh báo lỗi: kho không xoá được một bản thì việc gỡ không được ghi, ảnh vẫn hiện; thử lại sau, không có thùng rác.

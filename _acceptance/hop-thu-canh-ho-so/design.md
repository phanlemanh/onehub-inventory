# Thiết kế: cất hai cột của Hộp thư khi hồ sơ đứng cạnh

## Cách làm

1. **Cất, không gỡ** (`inbox-screen.tsx`). Khi `<html>` mang dấu `data-record-beside`, danh sách cuộc và cột căn thành vô hình và ra khỏi dòng bố cục, nhưng giữ nguyên kích thước. Vì thế
   chỗ đang cuộn còn nguyên, mà mắt, phím Tab và trình đọc không tới được.
2. **Dấu có sẵn.** Khung hồ sơ đã đặt dấu ấy lúc hồ sơ đứng cạnh, nên Hộp thư không cần biết ai mở hay đóng hồ sơ.
3. **Không để lại nút chết** (`conversation-pane.tsx`). Nút bật cột căn và, từ 1280, dải căn đều mở cột đang cất, nên ẩn cùng lúc. Hẹp hơn 1280 dải ấy mở ngăn riêng, nên giữ.
4. **Không chọn** hạ bề rộng hồ sơ ở khung chung: Bảng hàng và Hôm nay dùng cùng con số ấy. **Không chọn** chỉ cất cột căn: ở 1024 không khá hơn, ở 1440 tin vẫn bị đẩy khỏi màn.

## Đặc tả UX

Không màn, chữ, nút hay trạng thái mới. Bản đồ khuôn `design/patterns/hop-thu.md` thêm một câu về bố cục này.

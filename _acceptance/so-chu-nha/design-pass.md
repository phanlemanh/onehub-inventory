---
slug: so-chu-nha
at: 2026-12-05T07:10:00Z
route: http://localhost:3470/inventory?role=<vai>&record=<mã lần chào> (bản chạy thử dữ liệu mẫu, 05/12)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/r1-*, anh/r2-1-mot-cham-*, anh/ghi-a-*, anh/ghi-b-*
divergence: closed
ds_skill: inventory-ui
states: [co-chu-nha-che, menu-mo, so-hien, chua-ghi, dang-ghi, ghi-loi, ghi-xong, hop-go, vai-khong-thay]
breakpoints: [mobile-360, mobile-414, desktop-1024, desktop-1440]
themes: [light, dark]
patched: 3
deferred: 0
---
# design-pass — so-chu-nha

Phần «Chủ nhà của căn» dựng thật trên Bảng hàng (dữ liệu mẫu, không cơ sở dữ liệu), mở bằng cửa mẫu theo đúng luật của máy
chủ (một số một liên hệ, gỡ giữ liên hệ). Vai giả bằng `?role=`; Đầu chủ giữ căn 0902 · S1.03 (hai chủ nhà mẫu). Lối R1 và
lối A là mã thật; lối R2 và lối B dựng tạm trên chính trang đang chạy (chèn nút bằng kịch bản chụp, không vào mã) để so cùng
chỗ, cùng dữ liệu.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| co-chu-nha-che (R1 khung 1) | 360, 414, 1024, 1440 | light | anh/r1-1-che-360.jpg, -414, -1024, -1440 |
| co-chu-nha-che | 1440 | dark | anh/r1-1-che-1440-toi.jpg |
| menu-mo (R1 khung 2) | 360, 1440 | light | anh/r1-2-menu-360.jpg, anh/r1-2-menu-1440.jpg |
| so-hien (R1 khung 3) | 360, 1440 | light | anh/r1-3-hien-360.jpg, anh/r1-3-hien-1440.jpg |
| R2 một chạm (dựng tạm) | 360, 1440 | light | anh/r2-1-mot-cham-360.jpg, anh/r2-1-mot-cham-1440.jpg |
| dang-ghi lối A | 360, 1440 | light | anh/ghi-a-360.jpg, anh/ghi-a-1440.jpg |
| dang-ghi lối B (dựng tạm) | 360, 1440 | light | anh/ghi-b-360.jpg, anh/ghi-b-1440.jpg |
| ghi-loi | 360, 1440 | light | anh/ghi-loi-360.jpg, anh/ghi-loi-1440.jpg |
| ghi-xong | 360, 1440 | light | anh/ghi-xong-360.jpg, anh/ghi-xong-1440.jpg |
| hop-go | 360, 1440 | light | anh/go-1-menu-*.jpg, anh/go-2-hoi-*.jpg |
| vai-khong-thay (5 người cạnh nhau) | 1440 | light | anh/vai-nam-nguoi-1440.jpg, anh/vai-*-1440.jpg |

## Findings

- Sửa ngay (patched 1): huy hiệu của máy chạy thử che «…» của dòng thứ hai ở 360 — ẩn khi chụp; không thuộc sản phẩm.
- Sửa ngay (patched 2): câu của hộp gỡ nhắc tên hai lần — rút còn «Căn này thôi ghi <tên> là chủ nhà; liên hệ của người
  này vẫn còn.»
- Sửa ngay (patched 3): nhãn «Số điện thoại» là chữ chung đang có ở ba màn mẫu khác — đổi tên trường thành «Số chủ nhà», đi
  cặp với «Tên chủ nhà».
- Hộp gỡ dùng hộp xác nhận chung của kho: tiêu đề «Bạn chắc muốn gỡ khỏi căn?», nút xác nhận là nút chính (xanh), không đỏ —
  đúng lời giải của kho cho mọi việc không đảo được; hàng này không đổi.
- Ở 360, số đã hiện xuống dòng dưới tên (dòng hẹp); «…» vẫn đứng cuối dòng, cao 44 px.
- Năm vai khớp Hỏi-1: Đầu chủ căn mình và Trưởng nhóm thấy phần; Đầu chủ căn người khác, Đầu khách, Quản trị sàn không có
  vạch, không tiêu đề.

## Nấc

context: host-embedded (ảnh chụp trên App Shell thật). reaction: nac-1 — ảnh gửi kèm trang thẻ Cổng Phạm vi.

---
slug: gui-link
at: 2026-12-08T03:40:00Z
route: /send?state=<trạng thái> và /send?empty=1 (bản phát triển, sàn mẫu, không cơ sở dữ liệu); lối B và C dựng trên /inventory?record=<id> và /inventory của sàn mẫu
material: real-components
context: host-embedded
context_scenes: [loi-b-ho-so-can, loi-c-bang-hang]
reaction: nac-1 (anh-gui-kem-the)
options: ba lối vào (A màn Gửi riêng · B nút trong hồ sơ căn · C chọn nhiều dòng trên Bảng hàng) và ba ứng viên ReUI (wishlist-1 · dialog-6 · profile-6)
divergence: none
ds_skill: inventory-ui
states: [selecting, limit, creating, create-error, created, copied, cancelled, empty]
breakpoints: [phone-360, phone-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 4
deferred: 2
---
# design-pass — gui-link

Màn Gửi là bản bấm được, dựng từ khối của kho (Checkbox, Input, Textarea, Label, Button, PageHeader) theo cách xếp của ReUI
`wishlist-1`. Màn chạy trên sàn mẫu: nút «Tạo link» gọi một hàm giả, chờ 0,4 giây rồi trả link mẫu `/s/MAU…`. Cửa ghi thật,
bảng quyền và Đã gửi đọc dữ liệu thật đều làm sau Cổng Phạm vi.

Ảnh lối B và C là ảnh dựng: nút và thanh có viền cam đứt nét được chèn vào màn thật của sàn mẫu để chủ kho thấy chỗ đặt. Mã
chưa có hai lối này.

## Ma trận capture

| Trạng thái | 360 | 414 | 1024 | 1440 |
|---|---|---|---|---|
| selecting (chưa chọn) | figures/send-selecting-360.png | figures/send-selecting-414.png | figures/send-selecting-1024.png | figures/send-selecting-1440.png |
| created (đã có link, nút «Gửi») | figures/send-created-360.png | figures/send-created-414.png | figures/send-created-1024.png | figures/send-created-1440.png |
| created, tối | figures/send-created-dark-360.png | | | figures/send-created-dark-1440.png |
| limit (đủ 30 căn) | figures/send-limit-360.png | | | figures/send-limit-1440.png |
| creating | figures/send-creating-360.png | | | figures/send-creating-1440.png |
| create-error | figures/send-create-error-360.png | | | figures/send-create-error-1440.png |
| copied (máy không có bảng chia sẻ) | figures/send-copied-360.png | | | figures/send-copied-1440.png |
| cancelled («Gửi lại») | figures/send-cancelled-360.png | | | figures/send-cancelled-1440.png |
| empty (không căn nào gửi được) | figures/send-empty-360.png | | | figures/send-empty-1440.png |
| Đã gửi hôm nay (mẫu) | figures/sent-today-360.png | | | figures/sent-today-1440.png |
| Lối B (dựng) | figures/loi-b-ho-so-can-360.png | | | figures/loi-b-ho-so-can-1440.png |
| Lối C (dựng) | figures/loi-c-bang-hang-360.png | | | figures/loi-c-bang-hang-1440.png |

Trạng thái đủ 30 căn ở bản phát triển chép lặp dòng của sàn mẫu, vì sàn mẫu chỉ có 16 căn đủ điều kiện gửi.

## Findings

- Đã sửa: thanh đáy bị thanh điều hướng của App Shell che trên điện thoại. Thanh nay dính đáy, đặt trên khoảng 4 rem mà App
  Shell chừa cho thanh điều hướng (`BottomBarRoom`).
- Đã sửa: ô «Gửi cho ai» nằm dưới cả danh sách căn nên bị đẩy khuất khi chọn nhiều. Ô nay ở đầu màn, như ô «Đến» của thư.
- Đã sửa: dòng phụ mỗi căn viết cứng «PN». Nay dùng luật `unitKind` của listings, nên một luật nằm một chỗ.
- Đã sửa: tiêu đề màn viết cứng. Nay lấy từ tệp câu chữ, ghép với nhãn «căn» từ `label()`.
- Để S3: màn «Không đủ quyền», «Đang tải» và «Lỗi tải» chưa có ở bản mẫu, vì cần cửa đọc thật. AC-7 đo các trạng thái này ở
  bản dựng.
- Để S3: Đã gửi chưa có nút «Gửi căn» ở đầu màn. Nút này có ở bản dựng nếu chủ kho chọn lối A.

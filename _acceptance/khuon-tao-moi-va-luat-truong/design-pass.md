---
slug: khuon-tao-moi-va-luat-truong
at: 2026-12-04T11:05:00Z
route: http://127.0.0.1:3470/inventory (bản chạy thử dữ liệu mẫu, 04/12) · /proto/them-can (nhánh hàng 12, 29/11)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: https://claude.ai/artifact/6MXhUFmhWipH2M3BKhhwSv · https://claude.ai/artifact/FQpYBiTVGQtcdJ2UcZWSVq
divergence: closed
ds_skill: inventory-ui
states: [ho-so-doc, loi-a-doc, loi-a-sua, loi-a-sua-360, loi-b, loi-c, nap-a-bang-hang, nap-a-tuy-chinh, nap-b-nut-tach, ban-nhap, goi-y-autocomplete, goi-y-combobox]
breakpoints: [mobile-360, mobile-414, desktop-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---
# design-pass — khuon-tao-moi-va-luat-truong

Bước thiết kế trên bản bấm được đã chạy ở ba phiên phân tích ngày 04/12 và phiên hàng 12 ngày 29/11, trên Bảng hàng thật
(dữ liệu mẫu) ở bốn khổ, sáng và tối; ảnh các lối dựng tạm trên chính trang đang chạy, chủ kho chọn trên ảnh đặt cạnh nhau.
Lượt này không dựng lại: mọi lối của hàng đã có lời chủ kho, trừ Hỏi-1 (ô có gợi ý) — hai bản đã có ảnh cùng chỗ, cùng dữ
liệu.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| ho-so-doc (hai «Sửa», hôm nay) | 1024 | light | trang Hồ sơ căn · anh/ngan-ho-so-1024-sang.jpg |
| loi-a-doc | 1024 | light | trang Hồ sơ căn · anh/ngan-loi-a-doc-1024.jpg |
| loi-a-sua | 1024 | light | trang Hồ sơ căn · anh/ngan-loi-a-sua-1024.jpg |
| loi-a-sua | 360 | light | trang Hồ sơ căn · anh/loi-a-sua-360.jpg |
| loi-b, loi-c | 1024 | light | trang Hồ sơ căn · anh/ngan-loi-b-1024.jpg, anh/ngan-loi-c-1024.jpg |
| nap-a-bang-hang | 1440, 360 | light | trang Bảng hàng mở căn · anh/nap-a-bang-hang-1440.jpg, anh/nap-a-bang-hang-360.jpg |
| nap-a-tuy-chinh | 1440 | light | trang Bảng hàng mở căn · anh/nap-a-tuy-chinh-1440.jpg |
| nap-b-nut-tach | 1440 | light | trang Bảng hàng mở căn · anh/nap-b-nut-tach-1440.jpg |
| ban-nhap | 1440 | light | trang Bảng hàng mở căn · anh/vp10-4-ban-nhap-dien-1440.png |
| goi-y-autocomplete | 1440, 360 | light | figures/tao-moi-a-goi-y-autocomplete-1440.png, -360.png |
| goi-y-combobox | 1440, 360 | light | figures/tao-moi-a-goi-y-combobox-1440.png, -360.png |

## Findings

- Lối A của sửa và của «Thêm căn»/«Nạp tệp» đã chọn (04/12); bản nháp lối A đã «Nhận» (29/11).
- Ảnh bản nháp 29/11 còn chữ «Thêm căn» ở nút đáy; luật 03/12 đổi thành «Lưu căn» — bản dựng theo luật mới.
- Ảnh gợi ý 29/11 dùng mã căn S1.05-1260 gần đúng S1.05-1206: hai khối trông gần như nhau, khác ở mũi tên của Combobox.

## Nấc

context: host-embedded (ảnh chụp trên App Shell thật). reaction: nac-1 — ảnh gửi kèm trang thẻ Cổng Phạm vi.

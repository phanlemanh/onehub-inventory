---
slug: them-can
at: 2026-11-29T04:10:00Z
route: /proto/them-can?state=<trạng thái>&role=lead (bản phát triển, dữ liệu danh mục mẫu, không cơ sở dữ liệu)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options: một lối — hộp biểu mẫu của kho (bậc 1 của quyết định 0023), không có ứng viên ReUI để bày
divergence: none
ds_skill: inventory-ui
states: [mot-can, nhieu-can, da-co-tin, khong-thay, gan-dung, lan-truoc, can-tay, loi, can-mang, lead]
breakpoints: [desktop-1440, phone-360]
themes: [light]
patched: 2
deferred: 1
---
# design-pass — them-can

Hộp «Thêm căn» dựng từ các khối của kho (FormDialog, Command, Input, Label, Button) trên danh mục mẫu. Bản mẫu không chạm
mã Bảng hàng thật: hộp thật vào `src/modules/listings/ui` sau khi 3h gộp. «Gắn sang căn khác» dùng cùng khối ô tìm — bản
mẫu không vẽ lại.

## Ma trận capture

| Trạng thái | 1440 | 360 |
|---|---|---|
| mot-can | figures/them-can-mot-can-1440.png | figures/them-can-mot-can-360.png |
| nhieu-can | figures/them-can-nhieu-can-1440.png | figures/them-can-nhieu-can-360.png |
| da-co-tin | figures/them-can-da-co-tin-1440.png | figures/them-can-da-co-tin-360.png |
| khong-thay | figures/them-can-khong-thay-1440.png | figures/them-can-khong-thay-360.png |
| gan-dung (Có phải căn này?, thêm 29/11) | figures/them-can-gan-dung-1440.png | figures/them-can-gan-dung-360.png |
| lan-truoc (lấy lại lần chào trước, thêm 29/11) | figures/them-can-lan-truoc-1440.png | figures/them-can-lan-truoc-360.png |
| can-tay | figures/them-can-can-tay-1440.png | figures/them-can-can-tay-360.png |
| loi | figures/them-can-loi-1440.png | figures/them-can-loi-360.png |
| can-mang | figures/them-can-can-mang-1440.png | figures/them-can-can-mang-360.png |
| lead (Trưởng nhóm chọn Đầu chủ) | figures/them-can-lead-1440.png | figures/them-can-lead-360.png |

## Findings

- Đã sửa: nút mở hộp dùng đúng cách gọi của FormDialog; mã căn không xuống dòng trong danh sách kết quả.
- Để S3: ô chọn Đầu chủ của Trưởng nhóm ở bản mẫu là ô chọn thô; bản dựng dùng `ask-list-agent.tsx` của hàng 11.

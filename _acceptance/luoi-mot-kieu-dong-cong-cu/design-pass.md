---
slug: luoi-mot-kieu-dong-cong-cu
at: 2026-12-19T15:02:00Z
route: /inventory, /contacts, /sent, /settings/labels, /settings/fields, /settings/aliases, /settings/pending-units, /settings/templates
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/luoi-mot-kieu-dong-cong-cu/figures/dong-cong-cu-1440.jpg
divergence: none
ds_skill: inventory-ui
states: [truoc, mo-trang, hien-thi-mo, ho-so-mo, dien-thoai, dien-thoai-hien-thi-mo]
breakpoints: [mobile-360, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 2
deferred: 1
---
# design-pass — luoi-mot-kieu-dong-cong-cu

Bản bấm được là mã thật trong nhánh tại máy (commit `afe48540`, `1bb9c11d`, `a008e098`), chạy trên sàn mẫu có dữ liệu mẫu. Chưa chạy
bộ bài.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| truoc, mo-trang | desktop-1440 | light | figures/dong-cong-cu-1440.jpg (tám bảng, hai cột) |
| truoc, dien-thoai | mobile-360 | light | figures/dien-thoai-360.jpg (tám bảng, hai hàng) |
| hien-thi-mo, ho-so-mo | desktop-1440 | light | figures/menu-ho-so-toi.jpg |
| mo-trang | desktop-1440 | dark | figures/menu-ho-so-toi.jpg |
| dien-thoai-hien-thi-mo | mobile-360 | light | evidence/design-pass/sau-contacts-360-mo.jpg |
| mo-trang | tablet-1024 | light | evidence/design-pass/tam-bang-1024.jpg |

## Số đo trên bản nháp

- 1440: «Hiển thị» cách mép phải 36 px ở cả tám bảng; «Toàn màn hình» sát mép. 1024: cũng 36 px ở cả tám.
- 360: bảy bảng có nút rộng 87 px, còn chữ, sát mép phải, vùng bấm 44 px.
- Đã gửi khi hồ sơ mở: một dòng cao 28 px, nút dừng trước ngăn.

## Cảnh ngữ-cảnh

- Khung thật: dòng công cụ nằm trong bảng, trong App Shell (host-embedded), không cần cảnh rời.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token

- Trên điện thoại «Hiển thị» từng chỉ còn biểu tượng và cao 28 px: đã sửa ở bản nháp (chữ giữ, vùng bấm 44 px).
- «Gửi căn» to hơn bảy nút cùng chỗ: đã sửa ở bản nháp.

### Nhóm 2 — đòi-đổi-DS/component (để S3)

- Chưa chụp toàn màn hình ở Liên hệ và Đã gửi: S3 đo ở E6.

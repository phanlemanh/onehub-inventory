---
slug: mot-cho-cai-dat
at: 2026-12-07T04:20:00Z
route: http://127.0.0.1:<cổng e2e-db>/settings/appearance (bản thật sau đăng nhập, DB dãy i cổng 5592)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ghim — ảnh trên thẻ Cổng Phạm vi, chủ kho phản ứng lúc rảnh)
options: https://claude.ai/artifact/GJALkFWNHP4zYgMmuq6mBZ
divergence: skipped — chủ kho đã chọn lối A trên trang Kiến trúc thông tin 2026-12-04 («Duyệt cả theo khuyên»)
ds_skill: inventory-ui
states: [day-bieu-tuong, cai-dat-quan-tri, cai-dat-dau-khach, menu-tai-khoan, giao-dien]
breakpoints: [360, 414, 1024, 1440]
themes: [light, dark]
patched: 2
deferred: 0
---
# design-pass — mot-cho-cai-dat

Ảnh chụp bằng `tests/e2e-db/mot-cho-cai-dat.spec.ts` (biến `MOT_CHO_ANH`) trên App Shell thật, người thật của từng vai
tạo trong DB dãy; sáng tối theo giao diện thiết bị. Trạng thái: dải biểu tượng (Hôm nay), Cài đặt của Quản trị sàn, Cài
đặt của Đầu khách (Nhãn riêng), menu tài khoản mở, trang Giao diện sau khi chọn «Theo thiết bị».

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| day-bieu-tuong | 360 | light | evidence/design-pass/day-bieu-tuong--360--light.png |
| day-bieu-tuong | 360 | dark | evidence/design-pass/day-bieu-tuong--360--dark.png |
| day-bieu-tuong | 414 | light | evidence/design-pass/day-bieu-tuong--414--light.png |
| day-bieu-tuong | 414 | dark | evidence/design-pass/day-bieu-tuong--414--dark.png |
| day-bieu-tuong | 1024 | light | evidence/design-pass/day-bieu-tuong--1024--light.png |
| day-bieu-tuong | 1024 | dark | evidence/design-pass/day-bieu-tuong--1024--dark.png |
| day-bieu-tuong | 1440 | light | evidence/design-pass/day-bieu-tuong--1440--light.png |
| day-bieu-tuong | 1440 | dark | evidence/design-pass/day-bieu-tuong--1440--dark.png |
| cai-dat-quan-tri | 360 | light | evidence/design-pass/cai-dat-quan-tri--360--light.png |
| cai-dat-quan-tri | 360 | dark | evidence/design-pass/cai-dat-quan-tri--360--dark.png |
| cai-dat-quan-tri | 414 | light | evidence/design-pass/cai-dat-quan-tri--414--light.png |
| cai-dat-quan-tri | 414 | dark | evidence/design-pass/cai-dat-quan-tri--414--dark.png |
| cai-dat-quan-tri | 1024 | light | evidence/design-pass/cai-dat-quan-tri--1024--light.png |
| cai-dat-quan-tri | 1024 | dark | evidence/design-pass/cai-dat-quan-tri--1024--dark.png |
| cai-dat-quan-tri | 1440 | light | evidence/design-pass/cai-dat-quan-tri--1440--light.png |
| cai-dat-quan-tri | 1440 | dark | evidence/design-pass/cai-dat-quan-tri--1440--dark.png |
| cai-dat-dau-khach | 360 | light | evidence/design-pass/cai-dat-dau-khach--360--light.png |
| cai-dat-dau-khach | 360 | dark | evidence/design-pass/cai-dat-dau-khach--360--dark.png |
| cai-dat-dau-khach | 414 | light | evidence/design-pass/cai-dat-dau-khach--414--light.png |
| cai-dat-dau-khach | 414 | dark | evidence/design-pass/cai-dat-dau-khach--414--dark.png |
| cai-dat-dau-khach | 1024 | light | evidence/design-pass/cai-dat-dau-khach--1024--light.png |
| cai-dat-dau-khach | 1024 | dark | evidence/design-pass/cai-dat-dau-khach--1024--dark.png |
| cai-dat-dau-khach | 1440 | light | evidence/design-pass/cai-dat-dau-khach--1440--light.png |
| cai-dat-dau-khach | 1440 | dark | evidence/design-pass/cai-dat-dau-khach--1440--dark.png |
| menu-tai-khoan | 360 | light | evidence/design-pass/menu-tai-khoan--360--light.png |
| menu-tai-khoan | 360 | dark | evidence/design-pass/menu-tai-khoan--360--dark.png |
| menu-tai-khoan | 414 | light | evidence/design-pass/menu-tai-khoan--414--light.png |
| menu-tai-khoan | 414 | dark | evidence/design-pass/menu-tai-khoan--414--dark.png |
| menu-tai-khoan | 1024 | light | evidence/design-pass/menu-tai-khoan--1024--light.png |
| menu-tai-khoan | 1024 | dark | evidence/design-pass/menu-tai-khoan--1024--dark.png |
| menu-tai-khoan | 1440 | light | evidence/design-pass/menu-tai-khoan--1440--light.png |
| menu-tai-khoan | 1440 | dark | evidence/design-pass/menu-tai-khoan--1440--dark.png |
| giao-dien | 360 | light | evidence/design-pass/giao-dien--360--light.png |
| giao-dien | 360 | dark | evidence/design-pass/giao-dien--360--dark.png |
| giao-dien | 414 | light | evidence/design-pass/giao-dien--414--light.png |
| giao-dien | 414 | dark | evidence/design-pass/giao-dien--414--dark.png |
| giao-dien | 1024 | light | evidence/design-pass/giao-dien--1024--light.png |
| giao-dien | 1024 | dark | evidence/design-pass/giao-dien--1024--dark.png |
| giao-dien | 1440 | light | evidence/design-pass/giao-dien--1440--light.png |
| giao-dien | 1440 | dark | evidence/design-pass/giao-dien--1440--dark.png |

## Cảnh ngữ-cảnh

- Không cần: vật nhúng trong host thật (App Shell), ảnh đã là ngữ cảnh.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Trang Giao diện: đầu trang đổi thành «Cài đặt», hết lặp chữ với hàng «Giao diện» bên dưới.
- Trang Giao diện ở 414: ba nút chiếm chỗ, câu mô tả bị cắt «Chọn sáng, tố…»; nay phần chữ giữ bề rộng tối thiểu, thiếu chỗ thì ba nút xuống dòng dưới chữ như ở 360.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không còn: chữ «Giao diện» lặp ở đầu trang và ở hàng đã gỡ — đầu trang nay là «Cài đặt» (tên mục trong sổ màn, bộ khuôn e2e đòi đầu trang đúng tên ấy), hàng bên trong giữ «Giao diện».

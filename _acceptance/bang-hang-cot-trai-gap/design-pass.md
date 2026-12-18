---
slug: bang-hang-cot-trai-gap
at: 2026-12-18T01:10:00Z
route: /inventory (sàn mẫu của máy phát triển, Playwright, 1440 × 900 và 360 × 800)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/bang-hang-cot-trai-gap/figures/hoi-1-B-A.jpg
divergence: opened
ds_skill: repo-tokens
states: [mo-trang-khong-noi, mo-phan-khu, duong-dan-day, loi-B-mo-trang, loi-B-duong-dan-day, keo-vach, ngan-dien-thoai]
breakpoints: [mobile-360, desktop-1440]
themes: [light]
patched: 2
deferred: 1
---
# design-pass — bang-hang-cot-trai-gap

Bản bấm được là mã thật của hàng trong worktree (chưa commit lúc chụp), dựng trên cột trái đang chạy, không bản mẫu rời.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| mo-trang-khong-noi (lối A) | desktop-1440 | light | evidence/design-pass/1-A-mo-trang-1440.png |
| mo-phan-khu (lối A) | desktop-1440 | light | evidence/design-pass/2-A-mo-phan-khu-1440.png |
| duong-dan-day (lối A) | desktop-1440 | light | evidence/design-pass/3-A-duong-dan-day-1440.png |
| loi-B-duong-dan-day | desktop-1440 | light | evidence/design-pass/4-B-duong-dan-day-1440.png |
| loi-B-mo-trang | desktop-1440 | light | evidence/design-pass/5-B-mo-trang-1440.png |
| keo-vach (224 → 284 px, cột vẫn mở) | desktop-1440 | light | evidence/design-pass/6-keo-vach-1440.png |
| ngan-dien-thoai | mobile-360 | light | evidence/design-pass/7-dien-thoai-360.png |

## Cảnh ngữ-cảnh

- Khung thật: cột nằm trong App Shell của Bảng hàng, cạnh lưới (host-embedded), không cần cảnh rời.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Mũi tên dùng nút ghost của kho thì hiện ô xám khi mở (aria-expanded) — đổi sang nút hành động sẵn có của sidebar, không nền.
- Tên dự án dài chạy dưới mũi tên — chừa chỗ cuối dòng cho mũi tên.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Mũi tên của dự án (nút hành động nhóm) và của phân khu (nút hành động mục) lệch nhau chừng 20 px theo chiều ngang vì hai nút của sidebar có lề phải khác nhau; để BH-3 (kiểu cột trái chung) xếp thẳng một lề.

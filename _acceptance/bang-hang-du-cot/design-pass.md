---
slug: bang-hang-du-cot
at: 2026-12-23T13:50:00Z
route: http://127.0.0.1:3492/inventory?role=ListAgent&columns=type-near
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: _acceptance/bang-hang-du-cot/cong-pham-vi.html
divergence: opened
ds_skill: inventory-ui
states: [loi-a-dau, loi-a-gap, loi-a-cuon, loi-b-dau, loi-b-gap, loi-b-cuon, dan-dien-tich, dan-tang-huong, tang-khoang, tang-danh-sach, the]
breakpoints: [mobile-360, mobile-414, desktop-1024, desktop-1440]
themes: [light, dark]
patched: 2
deferred: 5
---
# design-pass — bang-hang-du-cot

Bản bấm được là Bảng hàng thật trong App Shell thật, máy dev dãy B cổng 3492, dữ liệu mẫu 60 căn. `?columns=type-near` là lối B
(khuyên), `type-first` là lối A, `floor-range` và `floor-list` là hai lối lọc Tầng. Bốn căn mẫu được đổi loại hình để thấy ô
Tầng trống. Chụp bằng Playwright.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| loi-a-dau | 1440 | light | evidence/design-pass/loi-a-dau--1440--sang.png |
| loi-a-gap | 1440 | light | evidence/design-pass/loi-a-gap--1440--sang.png |
| loi-a-cuon | 1440 | light | evidence/design-pass/loi-a-cuon--1440--sang.png |
| loi-a-cuon | 1440 | dark | evidence/design-pass/loi-a-cuon--1440--toi.png |
| loi-a-cuon | 1024 | light | evidence/design-pass/loi-a-cuon--1024--sang.png |
| loi-b-dau | 1440 | light | evidence/design-pass/loi-b-dau--1440--sang.png |
| loi-b-gap | 1440 | light | evidence/design-pass/loi-b-gap--1440--sang.png |
| loi-b-cuon | 1440 | light | evidence/design-pass/loi-b-cuon--1440--sang.png |
| loi-b-cuon | 1440 | dark | evidence/design-pass/loi-b-cuon--1440--toi.png |
| loi-b-cuon | 1024 | light | evidence/design-pass/loi-b-cuon--1024--sang.png |
| dan-dien-tich | 1440 | light | evidence/design-pass/dan-dien-tich--1440--sang.png |
| dan-tang-huong | 1440 | light | evidence/design-pass/dan-tang-huong--1440--sang.png |
| tang-khoang | 1440 | light | evidence/design-pass/tang-khoang--1440--sang.png |
| tang-danh-sach | 1440 | light | evidence/design-pass/tang-danh-sach--1440--sang.png |
| the | 360 | light | evidence/design-pass/the--360--sang.png |
| the | 414 | light | evidence/design-pass/the--414--sang.png |

## Findings

1. Đã sửa ở bản thử: ô Tầng của nhà phố, biệt thự, đất và căn chưa rõ loại để trống, không mang chấm.
2. Đã đổi lời khuyên Hỏi-1: Loại hình đứng đầu nhóm thì đẩy Diện tích ra khỏi màn đầu khi gập cột trái (1440).
3. Để bước dựng: ba cột mới rộng 174 px, thừa so với chữ; dấu chấm của Tầng đứng xa chữ.
4. Để bước dựng: ô khoảng của bản thử hiện tầng 8A thành 8 và canh phải; bản dựng giữ nguyên chữ.
5. Để bước dựng: danh sách tầng của bản thử xếp 8A trước 8.
6. Để bước dựng: câu lý do khi bấm ô Tầng trống, và dán vào ba cột, chưa có ở bản thử.
7. Để bước dựng: sửa Loại hình trên ô thì ô Tầng đổi ngay — bản thử chưa thử.

Về tay nằm trọn trong màn đầu ở 1440, cột trái mở (mép phải 933 trên 1069 px) lẫn gập (933 trên 1294 px). Trang không cuộn
ngang ở mọi khổ đã đo; hai khổ điện thoại không có lưới nên không đo cột.

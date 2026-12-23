---
slug: ma-can-khong-co-day
at: 2026-12-22T06:30:00Z
route: /inventory (sàn mẫu của máy phát triển, Playwright, 1440 × 900)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/ma-can-khong-co-day/figures/hoi-1-cho-dung.jpg
divergence: none
ds_skill: repo-tokens
states: [cay-loi-a, cay-loi-b, nhom-loi-a, nhom-loi-b, ho-so]
breakpoints: [desktop-1440]
themes: [light]
patched: 1
deferred: 3
---
# design-pass — ma-can-khong-co-day

Bản dựng là mã nháp trên Bảng hàng thật của nhánh, không commit; tệp vá ở
`.acceptance-runs/ma-can-khong-co-day/ban-dung-anh.patch`. Dữ liệu mang nhãn [MAU], hai lối của mỗi câu dùng cùng dữ liệu.
Không cài khối ReUI nào: hàng này không thêm màn.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| cay-loi-a | desktop-1440 | light | evidence/design-pass/A-cay.jpg |
| cay-loi-b | desktop-1440 | light | evidence/design-pass/B-cay.jpg |
| nhom-loi-a | desktop-1440 | light | evidence/design-pass/A-nhom.jpg |
| nhom-loi-b | desktop-1440 | light | evidence/design-pass/N-nhom.jpg |
| ho-so | desktop-1440 | light | evidence/design-pass/A-ho-so.jpg |

Ảnh ghép hai lối: `figures/hoi-1-cho-dung.jpg` (Hỏi-1), `figures/hoi-3-nhom-theo-toa.jpg` (Hỏi-3).

## Findings

### Nhóm 1 — vá được trong từ vựng token

- Tên phân khu bị cắt ở cột Toà. Đã đưa tên sang cột kế, cùng số dòng; ghi vào thiết kế mục 5.

### Nhóm 2 — để bước dựng

- Lối B: cây nhận dãy bằng dự án và tên dãy, nên hai dãy mặc định trùng tên bị gộp vào một phân khu. Chọn lối B thì phải chữa.
- Tên dài vẫn có thể bị cắt ở cột kế (thấy ở «[MAU] Vườn Xanh», một phần do nhãn [MAU]). Bước dựng đo với tên thật dài nhất.
- Chưa chụp điện thoại và giao diện tối: E9, E10 đo.

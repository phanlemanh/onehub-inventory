---
slug: ghep-cot-noi-ro-ly-do-chan
at: 2026-12-13T01:14:15Z
route: http://localhost:3481/proto/ghep-cot-noi-ro-ly-do-chan (tạm, dãy P; máy chủ giả dùng đúng hàm ghép cột của máy chủ)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: evidence/cong-pham-vi/hoi-1-1440-sang.png · evidence/cong-pham-vi/hoi-2-1440-sang.png · evidence/cong-pham-vi/hoi-3-1440-sang.png
divergence: closed
ds_skill: inventory-ui
states: [doi-cot, ba-cot-trung-ten, cot-chu-nha, du-20-truong, ap-bi-chan]
breakpoints: [1024, 1440]
themes: [light, dark]
patched: 1
deferred: 0
---
# design-pass — ghep-cot-noi-ro-ly-do-chan

Màn Nạp tệp thật, khung App Shell thật; chỉ máy chủ là giả, và nó trả bảng do chính hàm ghép cột của máy chủ tính. Tệp mẫu
một sheet sáu dòng: «Giá chào», «Giá gốc» và ba cột «Lưu ý». Người nạp lấy giá từ «Giá gốc» rồi bấm «Giữ làm trường riêng».

## Ma trận capture

| state | breakpoint | theme | file (evidence/cong-pham-vi/) |
|---|---|---|---|
| Hỏi-1: đổi cột, ba cột trùng tên (hỏi · máy đặt) | 1440, 1024 | light, dark | hoi-1-1440-sang.png · hoi-1-1024-toi.png |
| Hỏi-2: dòng gập cột chủ nhà (chữ cũ · chữ mới) | 1440, 1024 | light, dark | hoi-2-1440-sang.png · hoi-2-1024-toi.png |
| Hỏi-3: sàn đủ 20 trường riêng (bỏ cột · thêm giữ chữ gốc) | 1440, 1024 | light, dark | hoi-3-1440-sang.png · hoi-3-1024-toi.png |
| bấm Áp khi còn cột bị chặn | 1440 | light | ap-bi-chan-1440-sang.png |

## Findings

- Lối A: sau khi bấm «Giữ làm trường riêng» ở một cột «Lưu ý», câu hỏi chuyển sang cột «Lưu ý» khác — đúng lỗi Ngoài-3.
- Ở 1024 dòng gập dài nhất («0 cột giữ… · 3 cột vượt trần…») làm trang tràn ngang; bản nháp chỉ giữ câu «vượt trần» trên dòng ấy (patched 1).
- Lối «chữ cũ» của Hỏi-2 và lối «Giữ chữ gốc» của Hỏi-3 là chữ và nút vẽ thêm lên màn thật, chưa có mã.
- Lối A và B của Hỏi-1 cùng một khối, chỉ khác tên cột do máy tự đặt hay do người bấm: đổi qua lại rẻ.

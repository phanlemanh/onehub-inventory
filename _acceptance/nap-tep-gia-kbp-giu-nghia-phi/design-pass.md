---
slug: nap-tep-gia-kbp-giu-nghia-phi
at: 2027-01-02T01:19:08Z
route: /nhap-tep
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh gửi kèm thẻ Cổng Phạm vi)
options: figures/o-dat-ten-cot-gia.png
divergence: skipped — màn đi theo khuôn có sẵn; chỗ chưa ngã là mặc định của một ô, nằm ở Hỏi-1
ds_skill: inventory-ui
states: [hom-nay-ghep-cot, hom-nay-bang-hang, sau-sua-ghep-cot, sau-sua-bang-hang]
breakpoints: [desktop-1440]
themes: [light]
patched: 1
deferred: 0
---
# design-pass — nap-tep-gia-kbp-giu-nghia-phi

Chụp trên màn thật của `914a5cf93`, Postgres thật, dữ liệu mẫu. Cùng một chuỗi ba tệp, năm căn mỗi tệp, người nạp không bấm gì: «Giá KBP», «Giá KBP», «Giá BP». Lượt đầu chạy mã hôm nay, lượt sau chạy bản vá nháp. Bản vá ấy không nằm trong mã của nhánh.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| hom-nay-ghep-cot | desktop-1440 | light | evidence/design-pass/hom-nay-ghep-cot.png |
| hom-nay-bang-hang | desktop-1440 | light | evidence/design-pass/hom-nay-bang-hang.png |
| sau-sua-ghep-cot | desktop-1440 | light | evidence/design-pass/sau-sua-ghep-cot.png |
| sau-sua-bang-hang | desktop-1440 | light | evidence/design-pass/sau-sua-bang-hang.png |

Màn nạp tệp dưới 1024 chỉ có câu dùng máy tính nên không chụp khổ hẹp. Nền tối được chụp ở lượt chấm (E7).

## Cảnh ngữ-cảnh

- Không cần: ảnh chụp trong màn thật, có thanh điều hướng và đủ năm bước.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Ô «Gọi cột này là «Giá KBP» trên bảng» đánh dấu sẵn — bản nháp để trống.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có.

---
slug: them-can-theo-vi-tri
at: 2026-12-22T01:53:00Z
route: /proto/them-can-theo-vi-tri?loi=a|b|c&them=1
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: figures/hoi-1-ba-loi.png
divergence: closed
ds_skill: inventory-ui
states: [tim, di-trong-danh-sach, ba-o, nhieu-du-an, trong-danh-muc, can-moi, co-nguoi-giu]
breakpoints: [mobile-360, desktop-1440]
themes: [light]
patched: 3
deferred: 1
---
# design-pass — them-can-theo-vi-tri

Ba lối dựng trên Bảng hàng thật, ngay trong bản nháp «Căn mới», với khối gợi ý và dòng trường đang có của kho. Dữ liệu mẫu, không gọi
máy chủ, không lưu gì. Chụp bằng `phac/chup.mjs`.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| Lối A: tìm; đi trong danh sách | 1440, 360 | light | phac/a-1-tim.png, a-2-di-trong-danh-sach.png, a-dien-thoai.png |
| Lối B: ba ô; chọn toà | 1440, 360 | light | phac/b-1-ba-o.png, b-2-chon-toa.png, b-dien-thoai.png |
| Lối C: tìm | 1440, 360 | light | phac/c-1-tim.png, c-dien-thoai.png |
| Lối C: mã ở nhiều dự án | 1440 | light | phac/c-2-ma-nhieu-du-an.png |
| Lối C: căn trong danh mục | 1440 | light | phac/c-3-trong-danh-muc.png |
| Lối C: chỉ vị trí; căn mới | 1440, 360 | light | phac/c-4-chi-vi-tri.png, c-5-can-moi.png, c-dien-thoai-can-moi.png |
| Lối C: có người giữ | 1440 | light | phac/c-6-co-nguoi-giu.png |

## Findings

- Đã sửa: nhóm căn dài đẩy dự án và toà xuống dưới chỗ cuộn. Nay dự án và toà đứng trên.
- Đã sửa: lối A đóng danh sách sau mỗi bước, người dùng phải bấm lại.
- Đã sửa: ô Căn khoá tới khi có toà, nên căn không thuộc toà nào không tạo được. Nay chỉ cần có dự án.
- Để lại cho lúc thi công: ở 360 px, tên dự án dài bị cắt trong ô; dòng Vị trí ngay dưới vẫn hiện đủ. Nền tối chưa chụp ở bản mẫu, phép đo E12 chụp.

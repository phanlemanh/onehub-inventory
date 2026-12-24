---
slug: danh-muc-du-an-vnre
at: 2026-12-22T05:53:59Z
route: _acceptance/danh-muc-du-an-vnre/phac/mau.html?loi=a|b
material: standalone-html
context: standalone
context_scenes: [phac/a-1-danh-sach.png, phac/b-1-danh-sach.png]
reaction: nac-1 (anh-gui-kem-trang)
options: figures/hoi-2-hai-loi.png
divergence: closed
ds_skill: inventory-ui
states: [danh-sach, hop-noi, da-noi, go-noi]
breakpoints: [mobile-360, desktop-1100]
themes: [light]
patched: 2
deferred: 3
---
# design-pass — danh-muc-du-an-vnre

Bản bấm được là một tệp HTML đứng riêng, mở thẳng bằng trình duyệt: dữ liệu mẫu, không gọi máy chủ, không lưu. Nó vẽ lại cột trái, lưới
và hộp của Cài đặt, không dùng khối thật của kho, vì mã sản phẩm chưa được mở trước hai cổng. Chụp bằng `phac/chup.mjs`.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| Lối A: danh sách; hộp nối; đã nối; hỏi gỡ | 1100 | light | phac/a-1-danh-sach.png, a-2-hop-noi.png, a-3-da-noi.png, a-4-go-noi.png |
| Lối A: đã nối; hộp nối | 360 | light | phac/a-dien-thoai.png, a-dien-thoai-hop.png |
| Lối B: danh sách; đã nối | 1100 | light | phac/b-1-danh-sach.png, b-2-da-noi.png |

## Findings

- Đã sửa: hộp nối mở ra là có sẵn các dự án gần tên, không phải gõ lại; không dự án nào được chọn sẵn.
- Đã sửa: bấm lưu khi chưa chọn thì có câu lỗi ở ô.
- Để lại cho lúc thi công: nền tối, khung thật của Cài đặt và ô bộ lọc của lưới chưa có trong bản mẫu; phép đo E16 chụp trên bản thật.

---
slug: the-can-va-anh-chu-gui
at: 2026-12-24T14:07:43Z
route: bản mẫu dựng từ mã Hộp thư ZL-2 (fa2b81ded), một tệp HTML tĩnh; mã cất ở ban-mau/ (dữ liệu bịa, không nối Zalo)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/the-chu-soan.jpg · anh/the-anh-soan.jpg · anh/anh-nhom.jpg · anh/anh-chon.jpg · anh/xoa-A.jpg · anh/xoa-B.jpg
divergence: open — chờ chủ kho chọn ở Cổng Phạm vi
ds_skill: inventory-ui
states: [the-soan, the-da-di, kem-can-menu, nhom-anh, danh-dau, nhieu-can, anh-lon, da-them, mot-phan-loi, xoa]
breakpoints: [mobile-360, desktop-1280]
themes: [light, dark]
patched: 4
deferred: 19
---
# design-pass — the-can-va-anh-chu-gui

Khung là màn Hộp thư thật; thẻ, nhóm ảnh và phần ảnh của hộp xoá là phần vẽ thêm bằng khối có sẵn trong kho. Ảnh trong tin là tranh vẽ.

Đã sửa sau khi tự xem: tên và câu của hộp xoá theo đúng hộp thật ở màn Liên hệ; chữ nội thất theo bộ chữ của sản phẩm; menu «Kèm căn» khớp cột căn; ảnh cắt sát vùng cần so để đọc được chữ.

Chưa vẽ: 414 và 1024, 19 trạng thái còn lại của bảng trong `design.md` (chủ yếu là câu báo). Làm khi dựng, E9 đo đủ 29.
Hộp xoá được chụp trên nền Hộp thư rồi cắt riêng hộp; lệnh thật nằm ở màn Liên hệ.

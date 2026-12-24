---
slug: so-co-zalo-va-ket-ban
at: 2026-12-24T02:58:00Z
route: bản mẫu đã cất ở ban-mau/ (chạy ở /inventory với dữ liệu mẫu ngày 24/12, không nối Zalo)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/co-1-1440.jpg · anh/tu-1-1440.jpg · anh/da-moi-1-1440.jpg · anh/qua-han-1-1440.jpg · anh/moi-1-1440.jpg · anh/trong-1-1440.jpg
divergence: open — chờ chủ kho ở Hỏi-1, Hỏi-2, Hỏi-3
ds_skill: inventory-ui
states: [zalo-chua-noi, zalo-san-sang, zalo-dang-xem, zalo-co, zalo-la-ban, zalo-ho-moi, zalo-lien-he-khac, zalo-khong-thay, zalo-loi, zalo-soan-moi, zalo-da-moi, zalo-moi-khong-di, zalo-het-luot, zalo-chua-ro]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 5
deferred: 2
---
# design-pass — so-co-zalo-va-ket-ban

Bản bấm được nằm trong phần «Chủ nhà» của hồ sơ căn thật: `/inventory?role=ListAgent&record=…&zalo=…`. Tham số ở dòng đầu của
`ban-mau/zalo-proto.tsx.txt`; phần sửa `owner-part.tsx` ở `ban-mau/owner-part.patch.txt`; lệnh chụp ở `ban-mau/chup.mjs.txt`. Mã bản mẫu
không nằm trong mã chạy.

## Ma trận capture

77 ảnh ở `anh/`: mười tám cảnh ở 1440 và 360; «có Zalo», «mời», «đã mời» thêm nền tối; «mời», «không thấy» thêm 414 và 1024. Không
trang nào cuộn ngang, không lỗi trên trang. Chưa chụp «Đang gửi…», và chưa chạy bộ quét trợ năng: hai việc ấy thuộc E10.

## Findings

- Nút «Xem trên Zalo» và khối kết quả dính vào ô số (đã sửa).
- Dòng chú thích và số đếm dính vào ô lời chào (đã sửa).
- Dòng «Đã mời» nằm gần chủ nhà dưới hơn chủ của nó (đã sửa).
- Ở 360, nhãn «Lời chào» chiếm một cột nên ô chữ hẹp; nhãn chuyển lên trên ô (đã sửa).
- Hết lượt mời mà nút vẫn bấm được, và chỉ báo sau khi đã soạn; nay báo lúc bấm «Kết bạn» và tắt nút (đã sửa, theo lời soi của giám sát).
- Ở 360, thông báo sau khi lưu che nút «Kết bạn» và dòng «Đã mời» vài giây; là cách thông báo hôm nay của cả sản phẩm (để lại).
- Chữ «Thử lại» và «Xem lại trên Zalo» lùi vào một chút khi xuống dòng ở 360 (để lại, xem lại lúc dựng).

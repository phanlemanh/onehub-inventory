---
slug: so-co-zalo-va-ket-ban
at: 2026-12-24T06:25:00Z
route: bản mẫu đã cất ở ban-mau/ (chạy ở /contacts và /inventory với dữ liệu mẫu ngày 24/12, không nối Zalo)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/bh-co-1-1440.jpg · anh/bh-tu-1-1440.jpg · anh/bh-da-moi-1-1440.jpg · anh/bh-qua-han-1-1440.jpg · anh/bh-moi-2-1440.jpg · anh/bh-co-can-1-1440.jpg · anh/bh-trong-1-1440.jpg · anh/bh-het-luot-1-1440.jpg
divergence: open — chờ chủ kho ở Hỏi-1, Hỏi-2, Hỏi-3, Hỏi-4
ds_skill: inventory-ui
states: [zalo-not-connected, zalo-ready, zalo-short-number, zalo-looking, zalo-found, zalo-found-before, zalo-friend, zalo-asked-us, zalo-other-contact, zalo-not-found, zalo-look-failed, zalo-look-full, zalo-expired, zalo-greeting, zalo-invited, zalo-invited-long-ago, zalo-not-gone, zalo-invite-full, zalo-unclear, zalo-still-unclear, zalo-column, zalo-not-owner]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 17
deferred: 3
---
# design-pass — so-co-zalo-va-ket-ban

Bản bấm được chạy trên hai màn thật với dữ liệu mẫu: `/contacts?role=ListAgent&zalo=co` và `/inventory?role=ListAgent&record=…&zalo=co`; thêm `&canh=<cảnh>` thì màn tự
đi tới cảnh ấy, và có bảng chọn 31 cảnh. Mã ở `ban-mau/`: khối (`zalo-proto.tsx.txt`), các cảnh (`zalo-canh.ts.txt`), phần sửa phần «Chủ nhà», bảng Liên hệ và vùng bảng dùng chung
(`*.patch.txt`), sáu ca thử của «Trước», «Sau» (`truoc-sau.test.tsx.txt`), ba lệnh chụp (`chup-bang-hang.mjs.txt`, `chup-lien-he.mjs.txt`, `chup-bang-lien-he.mjs.txt`). Phần Hộp thư vẽ trên bản mẫu ZL-2 đã duyệt (`hop-thu.patch.txt`). Mã bản mẫu không nằm trong mã chạy.

## Ma trận capture

131 ảnh ở `anh/`: 88 của Bảng hàng (`bh-`), 31 của Liên hệ (`lh-`), 12 của Hộp thư (`ht-`). Mọi cảnh có ở 1440 và 360; các cảnh chính thêm nền tối (`-toi`), 414 và 1024. Không trang nào cuộn
ngang, không lỗi trên trang. Chưa chụp «Đang gửi…», «Lời chào dài quá», «Số của chủ nhà đã đổi», và chưa chạy bộ quét trợ năng: các việc ấy thuộc E10.

## Findings

Lượt này, theo lời chủ kho ngày 24/12 và lượt rà cùng Hộp thư:

- Chỉ một trong các nơi có liên hệ mời được; nay cả Liên hệ, Bảng hàng và Hộp thư dùng một khối (đã sửa).
- Chữ và ô viết khác Hộp thư: «Xem trên Zalo», «Thử lại», «Xem lại trên Zalo» (đã sửa).
- Nút tắt khi hết lượt hay hết phiên, trái chuẩn nút của kho; nay một dòng có ổ khoá nói lý do (đã sửa).
- Esc trong ô lời chào đóng luôn hồ sơ; nay chỉ đóng ô (đã sửa).
- Lọc «Chưa tìm», tìm xong một người thì «Trước», «Sau» tắt; nay đi tiếp, và đổi bộ lọc thì vẫn tắt như đã ký (đã sửa ở vùng bảng chung).
- Cách phân biệt đầu tiên của phép ấy đếm số dòng rời, nên sai khi bộ lọc mới chỉ ẩn đúng dòng đang mở; nay so bộ lọc có đổi hay không (đã sửa, theo lượt soát độc lập).
- Trưởng nhóm có nút mời mà không đọc được câu trả lời trong Hộp thư; nay chỉ Đầu chủ đang giữ căn (đã sửa, theo lượt soát độc lập).
- Bấm «Lưu» lúc còn «Đang tìm…» thì mất kết quả; nay kết quả xuống dòng người vừa lưu (đã sửa).
- Lời chào có sẵn mang mã căn: sai với chủ nhà nhiều căn và với số ghi nhầm người; nay một câu chung (đã sửa, theo lời soi của giám sát).
- Lời mời chưa rõ, tìm lại mà Zalo vẫn không cho biết thì hết đường; nay màn nói thế và vẫn mời được (đã sửa, theo lời soi của ZL-2).
- Nút gửi xanh đậm thành nút chính thứ hai của hồ sơ căn; nay là nút phụ (đã sửa).
- Bản mẫu cho mời cả chủ nhà do đồng nghiệp phụ trách mà người xem không giữ căn, trái luật vừa đổi; nay những người ấy là «—», và mọi ảnh màn Liên hệ đã chụp lại (đã sửa, theo lời soi của giám sát).
- Trên điện thoại, hai ảnh bảng Liên hệ ở trang cổng bị thu nhỏ tới mức không đọc được; nay vuốt ngang và mở sẵn ở cột «Zalo» (đã sửa).
- Ở 360, cột «Zalo» nằm ngoài khung nhìn đầu, phải vuốt ngang; «Tìm trên Zalo» vẫn có trong «…» (để lại).
- Ở 360, nút «…» của dòng chủ nhà ở Bảng hàng cao 28 px, có từ trước hàng này (để lại, việc riêng).

Lượt đầu:

- Nút tìm, khối kết quả, chú thích và số đếm dính vào ô (đã sửa, hai chỗ).
- Dòng «Đã mời» nằm gần chủ nhà dưới hơn chủ của nó (đã sửa).
- Ở 360, nhãn «Lời chào» chiếm một cột nên ô chữ hẹp (đã sửa).
- Ở 360, thông báo sau khi gửi che khối vài giây; là cách thông báo hôm nay của cả sản phẩm (để lại).

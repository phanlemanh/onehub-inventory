---
slug: hop-thu-doc-va-tra-loi
at: 2026-12-24T02:50:00Z
route: bản mẫu bấm được, một tệp HTML tự chạy; mã cất ở ban-mau/ (dữ liệu bịa, không nối Zalo)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: evidence/loi-chon.png · anh/cu-A-1440.png
divergence: closed — chủ kho chọn ba vùng 24/12, nguyên văn «Chốt như vậy»
ds_skill: inventory-ui
states: [doc, chon, chua-di, chua-ro, mat, het-phien, het-giu, doi-so, ghi, chua-noi, trong, thieu-tin, tim, het-luot, khong-zalo, khong-khop]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---
# design-pass — hop-thu-doc-va-tra-loi

Bản mẫu đặt trong App Shell thật. Mã nguồn cất ở `ban-mau/` (đuôi `.txt`), không nằm trong mã chạy.

Ba vùng: danh sách, cuộc trò chuyện, cột «Căn của chủ nhà này». Hẹp hơn 1280 thì cột căn thành một dải trên cuộc, bấm vào mở ngăn. Hẹp hơn 768 thì
danh sách và cuộc trò chuyện là hai bước.

Chủ kho xem bản mẫu bấm được và chọn dáng này ngày 24/12. Hai dáng khác đã dựng thử trước đó (hai cột; danh sách rộng với ngăn bên) không dùng.

App Shell hôm nay chưa cho một màn lấp trọn chiều cao còn lại. Bản mẫu thêm vài dòng kiểu để giả lập; bản thật phải mở rộng App Shell.

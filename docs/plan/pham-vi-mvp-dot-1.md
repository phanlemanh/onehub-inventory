# Bản phạm vi MVP đợt 1: bỏ Sheet, gửi link

Một sàn, một khu căn hộ. Lấy từ các chặng 1, 2, 4, 5 và bảng «Cắt gọn cho MVP» của `docs/design-standard-proposal.md`, cùng đợt 1 của `mvp-mo-dan.md` bên Quỹ hàng. Chỉ gồm việc phát triển. Thứ tự giữ theo đề xuất: dựng màn trên dữ liệu mẫu trước, nối dữ liệu thật ở chặng 4.

<!-- <<<PHAM-VI-MA -->

```
dot: mvp-dot-1
dang: chuoi
nguon: wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e

- `F1` — khung ứng dụng đầy đủ: mục đang chọn, lối nhảy tới nội dung chính, tiêu đề tab theo màn, nút chính trên header, điều hướng theo vai, thanh bên thu gọn trên điện thoại
- `F2` — trạng thái toàn trang: lỗi, không tìm thấy, chờ tải, phiên hết hạn
- `F3` — bộ định dạng giá, diện tích, ngày, số điện thoại và màu của sáu trạng thái căn
- `F4` — luật chọn kênh thông báo, báo rõ khi mất mạng không lưu được
- `F5` — giao diện sáng và tối
- `F6` — thành phần trạng thái vùng dữ liệu: chờ tải, trống, tìm không ra, lỗi
- `F7` — ô theo kiểu, đầu vùng, Lưới, tìm lọc và chia trang, luật ô chỉ đọc
- `F8` — cổng chứng minh ở Cổng Phạm vi: bản thật đặt cạnh màn mẫu, bảng lệch có căn cứ, thang Trong kho → ReUI → Vẽ tay, họ màn mới trình hai đến ba hướng, bản đồ khuôn
- `F9` — hồ sơ cạnh bảng, lọc rỗng, chờ tải, lỗi, lưu và hoàn tác chỉ có một cách dựng, màn chỉ khai mình cần gì
- `F10` — bộ bài kiểm trạng thái sinh từ sổ màn, kèm bài phá thử
- `F11` — danh mục ReUI Pro máy đọc được, ghim theo phiên bản
- `F12` — bản số đo mỗi vòng giao diện, báo theo tầng, và mốc đối chứng ba agent
- `N1` — mỗi sàn chỉ đọc và ghi được dữ liệu của mình, mọi truy vấn đi qua một cửa
- `N2` — đăng nhập bằng mã qua email
- `N3` — Quản trị sàn mời người và gán bốn vai Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn
- `N7` — một bảng quyền theo vai, thao tác, phạm vi và trạng thái; API, cơ sở dữ liệu và màn hình cùng đọc từ bảng
- `N8` — Quản trị sàn khoá người đã nghỉ, Trưởng nhóm bàn giao căn và khách của người đó
- `N9` — sửa liên hệ, gỡ căn tạo nhầm, xoá dữ liệu cá nhân theo yêu cầu của chính người đó
- `N10` — trang chỉ đọc vai nào làm được gì và nhật ký đổi vai, đổi cấu hình, mở số
- `N11` — khai danh sách vai và sổ màn cho máy đọc; trang chưa khai hay hợp đồng thiếu vai thì kiểm tra đỏ
- `N12` — bài kiểm trình duyệt chạy theo sổ màn, đủ mọi cặp vai và màn, gồm đường bị từ chối
- `N4` — một sàn mẫu nhãn MAU trên Vinhomes Ocean Park 1, 2, 3, căn và liên hệ nối sẵn với nhau, đủ để dựng và đo các màn
- `N5` — Bảng hàng đọc và ghi dữ liệu thật của sàn qua /api/v1
- `N6` — menu tài khoản và đăng xuất
- `B1` — Bảng hàng bản đọc trên Lưới: ô theo kiểu, đủ trạng thái màn, bốn khổ
- `B2` — hồ sơ căn cạnh bảng
- `B3` — thẻ căn trên điện thoại
- `B4` — sửa giá và trạng thái ngay trên ô
- `B5` — dán một vùng từ Excel vào bảng
- `B6` — câu xác nhận cho hành động nguy hiểm
- `V1` — nhập tệp Excel có xem trước và hoàn tác
- `V2` — thêm căn bằng cách gõ mã căn
- `V3` — tạo căn tay khi danh mục chưa có
- `G1` — số chủ nhà trên hồ sơ căn, lưu dạng rõ ở MVP
- `G2` — Hôm nay một danh sách việc
- `G3` — ghi kết quả cuộc gọi
- `G4` — ảnh của căn
- `G5` — căn đủ điều kiện thì thành Sẵn sàng bán
- `K1` — luồng Gửi: chọn căn, tạo link, người tự bấm gửi qua bảng chia sẻ của thiết bị
- `K2` — trang khách dựng từ luật ẩn
- `K3` — trang khách mở đúng trong trình duyệt của Zalo
- `K4` — màn Đã gửi trên cùng Lưới, dữ liệu mẫu
- `K5` — lưu khách
- `K6` — Đã gửi đọc dữ liệu thật và lượt mở
- `K7` — xem trước link khi gửi trên Zalo: tiêu đề và ảnh
- `K8` — trang khách báo rõ khi link hết hạn hoặc đã thu hồi
- `C1` — Thuế phí của sàn
- `R1` — lược đồ mới và lệnh chuyển dữ liệu một lần từ Quỹ hàng, giải mã số chủ nhà
- `R2` — thu Core Web Vitals từ người dùng thật
- `R3` — một lệnh đọc số đo của đợt bỏ Sheet
- `L1` — chế độ ngoại tuyến: bản đọc trên máy, ghi khi mất mạng, thay đổi chờ gửi, Cần xem
- `L2` — cửa lead, vai Telesales, nhà Liên hệ
- `L3` — xuất bảng, nhóm môi giới, mẫu bài
- `L4` — cách gọi, trạng thái riêng, trường riêng, từ điển theo sàn
- `L5` — nhập có AI, nhớ mẫu nhập
- `L6` — thấp tầng
- `L7` — góc nhìn lưu, sửa hàng loạt, đổi đầu chủ hàng loạt
- `L8` — gọi điều chỉnh giá, ba màn Hôm nay riêng theo vai
- `L9` — ba cờ mở dần và trang vận hành đầy đủ
- `L10` — các loại kết nối khác và xác nhận danh mục
- `L11` — đăng nhập bằng mật khẩu
- `L12` — đổi sàn trong ứng dụng
```

<!-- PHAM-VI-MA>>> -->

## Sửa đổi

Mỗi dòng một lần đổi phạm vi sau khi bản này chốt; không sửa dòng cũ, chỉ thêm.

- 2026-11-12 — `L4`, `L5` không còn hoãn nguyên khối: hàng 7e (lớp riêng của sàn) và hàng 11 mở rộng (ghép khi nhập) đã vào
  lộ trình, chủ kho quyết 2026-11-12; H4 chỉ còn màn Cài đặt đầy đủ, H5 chỉ còn AI.
- 2026-11-13 — `L7` tách một phần: góc nhìn lưu của riêng người lưu ở Bảng hàng là hàng 2c
  (`_acceptance/luu-goc-nhin-cot-hai/`, chủ kho mở hàng riêng 2026-11-12); sửa hàng loạt và đổi đầu chủ hàng loạt vẫn hoãn.
- 2026-12-04 — `L8` tách một phần: gọi điều chỉnh giá vào lộ trình ở hàng 14a «Ghi cuộc gọi» (chế độ cuộc gọi của hồ sơ
  căn) và 14b «Căn cứ trả giá», chủ kho quyết 2026-12-04 «Mở hàng mới»; H8 chỉ còn ba màn Hôm nay riêng theo vai.
- 2026-12-09 — `L5`, `L6` mở lại: chủ kho chốt «Chốt như mẫu» (AI vào MVP theo năm điều kiện) và «Mở thấp tầng trong MVP»
  ở phiên thảo luận Nạp tệp; phần AI là hàng NT-E, phần thấp tầng là hàng NT-F và NT-G của đợt `nap-tep-1`
  (`docs/plan/pham-vi-nap-tep-1.md`). H5 và H6 giữ mã để bảng phủ của đợt này còn đủ, nhưng không còn chờ điều kiện nào.
- 2026-12-11 — bỏ trang khách (quyết định 0078). Chủ kho: «Đối với chia sẻ cho khách chỉ có một đường còn lại đó là chia
  sẻ thông qua zalo hoặc copy để tránh làm phức tạp hoá hệ thống trong khi hiệu quả có thể không cao.», rồi «Chốt, nội bộ
  để chờ». Hàng 17 rời lộ trình; hàng 18 đã bỏ và chỉ còn giữ chỗ tới khi hàng 16a xoá nó.
  - `K2` nay đọc là: luật ẩn áp cho thứ được chép hay gửi cho khách. Ở hàng 16a «Chép cho khách».
  - `K3`, `K8` bỏ: không còn trang khách nên không còn gì để mở trong Zalo hay để báo hết hạn. Hai mã nằm ở `da_bac` của lộ
    trình.
  - `K5`, `K6` giao cùng hàng ZL-8 của đợt `zalo-1` (`docs/plan/pham-vi-zalo-1.md`); mục chờ H15 giữ hai mã cho bảng phủ
    của đợt này. Nửa «lượt mở» của `K6` bỏ vì không còn link để mở.
  - `K1`, `K7` giữ ở hàng 16 đã giao; từ hàng 16a không link mới nào được tạo.
  - Link nội bộ cho người trong sàn là mục chờ H14, không mang mã nào của bản này.
  - Răng phủ của kit không đếm `da_bac`, nên còn báo `K3`, `K8` không có chỗ. Lần sửa này chưa xử lý việc ấy.

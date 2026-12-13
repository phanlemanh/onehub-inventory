---
schema_version: 1
feature: Bảng hàng — bỏ chip Toà và Dự án thì địa chỉ trang thôi mang toà
slug: bo-chip-cho-nha-dia-chi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/bo-chip-cho-nha-dia-chi/design.md
approved_by: Manh Phan
approved_at: 2026-12-12
---

# Acceptance Contract: bo-chip-cho-nha-dia-chi

## Context

Lỗi bộ lọc Bảng hàng từ PR #264 (hàng `dang-nhap-giu-du-bo-loc`, gộp 10/12/2026). Người dùng mở Bảng hàng chưa lọc chỗ
nào, chọn một toà ở cột thứ hai, rồi bỏ hai chip Toà và Dự án: lưới đã thôi lọc theo toà nhưng địa chỉ trang vẫn mang
`place=` của toà ấy; tải lại hay chép đường dẫn thì toà quay về. Gốc lỗi: luật «giữ `place=` chừng nào bộ lọc chỗ còn như
lúc mở» (AC-2 của hàng cũ) so trạng thái HIỆN TẠI với lúc mở; khi lúc mở không có chỗ, bỏ hai chip đưa bộ lọc chỗ về
đúng trạng thái lúc mở, nên luật giữ bật lại và giữ `place=` vừa ghi.

Source input: lời chủ kho tại phiên giám sát đợt macbook, 22:47Z 11/12/2026, nguyên văn «Mở hàng sửa lỗi bộ lọc»; gốc
lỗi do dãy V tìm, giám sát đọc mã xác nhận.

## Criteria

- AC-1: Given một người đã đăng nhập mở Bảng hàng không lọc chỗ nào (địa chỉ không có `place=`) và trang đã sống, When người ấy chọn một toà ở cột thứ hai rồi bỏ chip Toà và chip Dự án, Then địa chỉ trang không còn `place=`, toà vừa chọn thôi sáng ở cột thứ hai (cột sáng lại mục «Tất cả hàng» như lúc chưa chọn toà); tải lại trang thì dải lọc không có chip Toà hay Dự án và lưới đếm đủ mọi căn như lúc chưa chọn toà.
- AC-2: Given Bảng hàng mở từ một địa chỉ mang hai `place=` (hai toà, không quy về một chỗ của cây), When người ấy chỉ đổi bộ lọc khác (giá, trạng thái) mà không chạm bộ lọc Toà hay Dự án, Then địa chỉ vẫn giữ đủ hai `place=` như lúc mở — hành vi AC-2 của hàng `dang-nhap-giu-du-bo-loc` không đổi.
- AC-3: Given Bảng hàng mở từ một địa chỉ mang `place=` mà cây không có, và lúc mở lưới không lọc chỗ nào, When người ấy chỉ đổi bộ lọc khác, Then địa chỉ vẫn giữ `place=` ấy như lúc mở — ca đã ký của hàng `dang-nhap-giu-du-bo-loc` không đổi.
- AC-4: Given bộ lọc Toà hay Dự án đã từng rời trạng thái lúc mở trong lần xem này, When bộ lọc chỗ quay lại đúng như lúc mở mà không quy về một chỗ của cây, Then địa chỉ không còn giữ `place=` cũ — luật giữ chỉ áp chừng nào bộ lọc chỗ CHƯA TỪNG đổi; bộ lọc toà vẫn đi trong `filter=` nên tải lại vẫn ra đúng lưới. (Theo Hỏi-1, dựng theo khuyến nghị lối A. Tiêu chí này sửa một phần lời AC-2 của hàng `dang-nhap-giu-du-bo-loc` cho ca «đổi rồi quay về»; chủ kho chọn lối B thì AC-4 đổi thành «ghi lại các `place=` lúc mở».)

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng không đổi họ, hướng, khối hay chữ của màn nào; chỉ đổi cách Bảng hàng ghi địa chỉ
trang. Không đổi vai nào vào màn nào.

## Coverage

Bỏ quét bằng skill, có tên trong sổ (dòng `descope` «bỏ coverage-scan»): luật là một hàm ba vào một ra. Trục kiểm:

- Lúc mở: {không lọc chỗ · lọc một chỗ của cây · lọc nhiều chỗ (không quy về một chỗ) · `place=` cây không có}.
- Bộ lọc chỗ trong lần xem: {chưa từng đổi · đã đổi và đang khác lúc mở · đã đổi rồi quay về đúng như lúc mở}.
- Chỗ hiện tại: {một chỗ của cây · không chỗ nào · chưa biết}.

Ba trục gộp thành năm lớp tương đương theo bốn điều luật đọc; bảng «Ô của Coverage → hàng E1» ở design.md gán mỗi ô
một lớp và mỗi lớp các hàng của ma trận E1 (14 hàng, 14 phép so). Cờ «đã từng đổi» do bộ ghi tính trên trình duyệt: E2
đo nó bật (chọn toà rồi bỏ chip), E3 và E6 đo nó không bật (chỉ đổi giá: E3 ở ca hai toà, E6 ở ca chỗ cây không có). Bài AC-10 của
`loc-loi-thuong` từng chập chờn vì lỗi này chạy lặp (E4).

## Out of scope

- Đường trình duyệt cho AC-4 (đổi bộ lọc toà rồi gõ lại đúng hai toà): đo ở lớp mã (E1 hàng 8); trên trình duyệt cần
  gõ lại bộ lọc cột Toà, nặng mà không thêm điều gì cờ lịch sử chưa được E2 đo.
- Bài đo gửi link chập chờn (`tests/e2e/gui-link.spec.ts:177`): dãy V mang bản sửa theo lời chủ kho.

## Notes

- Nhật ký wiki của hàng ghi trong hàng (một mục `wiki/log/`); giám sát đã khai vùng ấy với đợt.
- Hỏi-1 (AC-4) và Hỏi-2 (không ảnh màn ở Cổng Bằng chứng) là câu cho chủ kho ở Cổng Phạm vi; sổ ghi khuyến nghị và giá.
- Bản sửa và các bài kiểm đã viết trước cổng trong lúc dãy V giữ máy (giám sát cho, G-1112-137); chưa commit, chưa chạy bài
  trình duyệt nào.
- Hướng sửa đề xuất lúc mở hàng («chỉ giữ khi lúc mở CÓ chỗ») làm đỏ ca đã ký của hàng cũ (AC-3 ở đây): địa chỉ mang
  một `place=` cây không có, lúc mở lưới không lọc chỗ. Vòng sửa theo lịch sử thay vì theo lúc mở — sổ ghi vì sao.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-13:
  - Ngoài-1: Nhật ký chứng minh bài kiểm đỏ khi chưa sửa được ghi trên bản bài kiểm cũ hơn bản đã chấm. Người dùng không bị ảnh hưởng.

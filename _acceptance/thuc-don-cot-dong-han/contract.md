---
schema_version: 1
feature: Bài kiểm ghim hai cột liền nhau chờ thực đơn của cột trước đóng hẳn rồi mới mở thực đơn cột sau, để bộ kiểm trình duyệt thôi đỏ oan; kèm trang hướng dẫn dữ liệu thử viết lại theo các màn hôm nay
slug: thuc-don-cot-dong-han
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci, docs]
status: signed-off
approved_by:
approved_at:
veto_state: mo
veto_opened_at: 2026-12-24T02:24:02Z
---

# Acceptance Contract: thuc-don-cot-dong-han

## Context

Lượt kiểm 51461158122 của GitHub đỏ ở ca «places and groups» của `tests/e2e-db/ma-can-khong-co-day.spec.ts`, khổ 1440, đỏ cả hai
lần thử. Ca này ghim hai cột liền nhau. Ghim xong, thực đơn của cột trước còn mờ dần một nhịp trước khi rời trang. Bài mở ngay thực
đơn của cột sau, nên trang có hai mục «Ghim bên trái» và lệnh bấm không biết chọn mục nào. Lỗi ở bài kiểm: thực đơn luôn tự đóng,
người dùng không gặp gì.

Nhánh còn mang một việc nhỏ khác, theo lời giám sát cho đi chung: trang `docs/van-hanh/du-lieu-thu.md` viết lại theo các màn đang có,
và danh sách bước đi kèm trong `tests/db/du-lieu-thu-buoc.ts` đổi hai câu chữ theo trang ấy.

Source input: lời giao của giám sát đợt macbook ngày 2026-12-24.

## Criteria

- AC-1: Given thực đơn cột mất 2 giây mới rời trang và các thao tác cách nhau 0,2 giây như ở máy chậm, When ca «places and groups»
  chạy ở khổ 1440, Then bài bỏ lời chờ đỏ 3 trên 3 vì thấy hai mục «Ghim bên trái», còn bài hiện tại xanh 3 trên 3.
- AC-2: Given tốc độ thường, When chạy cả tệp kiểm ở bốn khổ và riêng ca ấy năm lượt liền ở 1440, Then mọi lượt xanh, không thử lại.
- AC-3: Given thay đổi của nhánh, When so với nhánh chính, Then bài kiểm chỉ thêm đúng một lời chờ; không dòng nào bị bỏ, không chỗ
  nào chờ lâu hơn, thử lại hay bỏ qua, và không tệp mã sản phẩm nào đổi.
- AC-4: Given trang hướng dẫn dữ liệu thử mới, When đối chiếu với danh sách bước và chạy lại lệnh nạp sau từng bước, Then mọi bước ghi ở
  các dòng «Thử», trừ mục 14, có trong danh sách đúng nguyên văn, và lệnh nạp chạy lại không thêm gì hoặc từ chối trước khi ghi, như
  trước.

## Coverage

Kê tay (dòng `descope` trong sổ): hai bản của bài (có, không có lời chờ) × hai tốc độ (đóng chậm, thường). Đóng chậm → AC-1 cả hai
bản; tốc độ thường, bản hiện tại → AC-2. Bản cũ ở tốc độ thường không đo: nó khi xanh khi đỏ, chính là lỗi.

Đã soát mọi chỗ khác mở thực đơn cột hay bấm «Ghim bên …» trong hai bộ bài kiểm trình duyệt (`sheet`, `dan-tu-excel`, `khung-luoi-3`,
`bang-hang-keo-gian-cot`, `goc-nhin`, `bang-hang-mot-dong-cong-cu` và hai tệp `loc-loi-thuong`): không chỗ nào mở hai thực đơn cột liền nhau mà không chờ.

## Out of scope

- OOS-1 — Mã sản phẩm của thực đơn cột và nhịp mờ dần của nó.
- OOS-2 — Nạp lại sau khi xoá (mục 14 của trang hướng dẫn). Đọc mã thì sau khi xoá một căn mẫu, lệnh nạp không thấy căn ấy và dừng
  với lỗi trùng mã. Trang nay dặn đừng xoá căn mẫu; sửa lệnh nạp và thêm ca kiểm nằm ở danh sách chờ của giám sát.
- OOS-4 — Nạp lại sau khi bấm «Nhận căn», bước nằm ở phần Đăng nhập của trang: chưa có ca kiểm, cùng danh sách chờ ấy.
- OOS-3 — Các hồ sơ đã ký có đo hai tệp kiểm này: chỉ ghim lại nếu lưới trước khi gộp đòi.

## Notes

- AC-1 kéo dài nhịp đóng và giãn các thao tác để lỗi hiện chắc chắn, cho cả hai bản của bài. Chỉ kéo dài nhịp đóng thì chưa đủ: thực
  đơn mới vào trang sau lần bấm khoảng 20 mili giây, máy nhanh tìm mục trước lúc ấy, chỉ thấy mục cũ, chờ nó đi rồi xanh (chạy thử
  ngày 2026-12-24: bản bỏ lời chờ xanh 3 trên 3). GitHub tìm sau lúc ấy nên thấy hai mục. «Năm lượt liền» ở AC-2 chỉ là kiểm khói với một lỗi hiếm; bằng chứng chính là AC-1.
- AC-4 giữ các bước ghi. Những câu mô tả màn khác của trang đã được đọc lại theo mã ngày 2026-12-24, không có phép đo riêng.
- Ngoài-2 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Người dùng sản phẩm không bị ảnh hưởng. Nếu sau này lời chờ trong bài kiểm bị vô hiệu, phép soát phạm vi vẫn có thể báo là còn nguyên và bộ kiểm lại đỏ oan. — `_acceptance/thuc-don-cot-dong-han/rang/vung.mjs`
- Ngoài-3 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Người dùng sản phẩm không bị ảnh hưởng. Phép soát phạm vi có thể báo đạt về một bản bài kiểm khác với bản đang chạy, nếu còn chỗ sửa chưa được lưu vào lịch sử. — `_acceptance/thuc-don-cot-dong-han/rang/vung.mjs`
- Ngoài-5 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Nếu tên một nút trên màn đổi sau này, trang hướng dẫn dùng thử có thể vẫn ghi tên cũ mà không phép kiểm nào báo, người thử phải tự tìm nút. — `tests/db/du-lieu-thu-buoc.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-2: Nếu sau này lời chờ trong bài kiểm bị vô hiệu, phép soát phạm vi vẫn có thể báo là còn nguyên và bộ kiểm lại đỏ oan. Người dùng sản phẩm không bị ảnh hưởng.
  - Ngoài-3: Phép soát phạm vi có thể báo đạt về một bản bài kiểm khác với bản đang chạy, nếu còn chỗ sửa chưa được lưu vào lịch sử. Người dùng sản phẩm không bị ảnh hưởng.
  - Ngoài-5: Nếu tên một nút trên màn đổi sau này, trang hướng dẫn dùng thử có thể vẫn ghi tên cũ mà không phép kiểm nào báo, người thử phải tự tìm nút.

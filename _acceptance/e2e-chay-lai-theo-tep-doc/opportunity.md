---
schema_version: 1
slug: e2e-chay-lai-theo-tep-doc
feature: Lượt sửa không đổi tệp nào bộ bài trình duyệt chung đọc thì không chạy lại bộ ấy, và danh sách tệp ấy có bài gác giữ
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-22T01:30:23Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: CM-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng CM-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10` — chưa có trang: mã CM3
Mốc: Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức — 27/12/2026.

Lượt sửa không đổi tệp nào bộ bài trình duyệt chung đọc thì không chạy lại bộ ấy, và danh sách tệp ấy có bài gác giữ

Vì sao: Trong 51 lần chạy lại bộ bài trình duyệt chung từ 09/12 tới 15/12, 32 lần là chạy đúng (lần sửa chạm thứ bộ bài đọc, lượt trước đỏ, hay lượt trước bỏ bộ bài). Luật mang sang của kit chỉ dùng được khi kho khai `feature_loop.suite_paths`; kho chưa khai, nên bộ bài luôn chạy lại. Với danh sách hẹp 24 đường dẫn đọc ra từ mã, mô phỏng trên sổ chạy cho 7 lần được mang; bộ bài còn đọc hợp đồng của mọi hồ sơ và tệp lộ trình chỉ vì một phép kiểm của máy giữ nút (hàng VP12), tách phép ấy ra bài đơn vị thì được 9 lần, khoảng 4 giờ khoá chấm một tuần. Bản tách đã viết thử ngày 16/12: 9 tệp, 58 trên 58 bài đơn vị đạt, hai bài trình duyệt thật chưa chạy; phiếu hàng và bản vá nằm ở thư mục ghi chú của đợt, ngoài git. Danh sách sót một tệp thì bộ bài bị bỏ oan, nên bài gác phải có trước khi bật khoá. Chủ kho ngày 2026-12-15: «Đưa vào hàng»; ngày 2026-12-16: «Đồng ý thứ tự». Cổng Phạm vi của hàng chọn danh sách hẹp hay rộng và có đưa bản tách vào không

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Khoá bộ bài trình duyệt khai danh sách đường dẫn nó đọc; một bài gác đỏ khi một tệp bộ bài mở lúc chạy nằm ngoài danh sách, và có ca phá chứng minh nó đỏ được; phép kiểm «dòng lệch trỏ hàng đã xong hay mã không có» vẫn đỏ ở hai ca phá sau khi rời bài trình duyệt; hai bài trình duyệt của máy giữ nút chạy thật và xanh; một trang quyết định ghi danh sách và lý do của từng dòng; một lượt chấm thật có lần sửa chỉ đổi giấy tờ được mang kết quả bộ bài, và một lượt có lần sửa chạm `src/` vẫn chạy lại» chưa?
- Kết quả nào là SỐNG: [đề xuất] Khoá bộ bài trình duyệt khai danh sách đường dẫn nó đọc; một bài gác đỏ khi một tệp bộ bài mở lúc chạy nằm ngoài danh sách, và có ca phá chứng minh nó đỏ được; phép kiểm «dòng lệch trỏ hàng đã xong hay mã không có» vẫn đỏ ở hai ca phá sau khi rời bài trình duyệt; hai bài trình duyệt của máy giữ nút chạy thật và xanh; một trang quyết định ghi danh sách và lý do của từng dòng; một lượt chấm thật có lần sửa chỉ đổi giấy tờ được mang kết quả bộ bài, và một lượt có lần sửa chạm `src/` vẫn chạy lại
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Khoá bộ bài trình duyệt khai danh sách đường dẫn nó đọc; một bài gác đỏ khi một tệp bộ bài mở lúc chạy nằm ngoài danh sách, và có ca phá chứng minh nó đỏ được; phép kiểm «dòng lệch trỏ hàng đã xong hay mã không có» vẫn đỏ ở hai ca phá sau khi rời bài trình duyệt; hai bài trình duyệt của máy giữ nút chạy thật và xanh; một trang quyết định ghi danh sách và lý do của từng dòng; một lượt chấm thật có lần sửa chỉ đổi giấy tờ được mang kết quả bộ bài, và một lượt có lần sửa chạm `src/` vẫn chạy lại» khi hết timebox
- Timebox: [đề xuất] 2026-12-27 (mốc Các hạng mục còn lại: Zalo, cụm máy, bảng hàng và nền, rồi lên bản thử và cập nhật bản chính thức)

## Cổng Đáng

Máy hỏi trong phiên sắp mốc lộ trình của Mac Studio (`local_e0d5d6d8-9fad-4581-b85b-b7f235e21fe3`): «Anh cho ghi «build» cả 30 việc, hay chỉ 7 việc của hai mốc «Bản thử» và «Đưa hàng vào» trước?», kèm bảng 30 việc có CM-3. Chủ kho trả lời lúc 2026-12-22T01:30:23Z: «Build cả 30».

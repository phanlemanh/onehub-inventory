# Bản phạm vi đợt bo-cuc-bang-hang: bố cục lại Bảng hàng, một kiểu cột trái cho mọi màn

Lấy từ phiên đánh giá cụm lọc của Bảng hàng ngày 16/12/2026: lời chủ kho ở
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md`, đầu bài có số đo ở `dau-bai.md` cùng thư mục, tóm ở trang đợt
`wiki/dot/bo-cuc-bang-hang.md` của gốc tri thức. Chủ kho gõ sáng 17/12: «Gửi GS yêu cầu cắt».

Chỉ gồm việc phát triển. Mã theo nhóm: `CT` cột trái, `MC` mã căn, `CC` thanh công cụ trên bảng, `KG` kéo giãn cột, `TD` tên
đường, `LH` loại hình. Mã ghi «hỏi ở Cổng 1» là phần chủ kho chưa có lời; lời yêu cầu cắt không phải lời duyệt phần ấy.

<!-- <<<PHAM-VI-MA -->

```
dot: bo-cuc-bang-hang
dang: chuoi
nguon: wiki/dot/bo-cuc-bang-hang.md#405b9a2bff57c286d6f7402459af98e054d1e72c

- `CT1` — cột trái của Bảng hàng giữ ba tầng dự án, phân khu, toà và gập được; không có ô tìm trong cột
- `CT2` — vạch ở mép cột trái: bấm thì gập, kéo thì đổi bề rộng
- `CT3` — nơi đang chọn ở cột trái là phạm vi riêng, không điền ô lọc và không thành chip «Đang lọc» (hỏi ở Cổng 1)
- `CT4` — mọi màn có cột trái dùng một kiểu: tên nhóm in hoa 12 px, biểu tượng hoặc chấm màu, thẳng một lề, không vạch dọc, không ghi số
- `CT5` — sửa lời ba luật thiết kế cho khớp: cột trái là cách chia chính của màn; ngoại lệ viết hoa và ngoại lệ kiểu chữ chỉ cho tên nhóm ở cột trái
- `MC1` — cột Căn hiện trọn mã, căn danh mục và căn chờ khớp cùng một kiểu
- `MC2` — ô lọc Căn và ô tìm ở thanh trên nhận mã đầy đủ; số căn trần, đường dẫn và góc nhìn cũ vẫn chạy
- `MC3` — thẻ điện thoại và hồ sơ căn không lặp phần toà hay dãy đã có trong mã
- `MC4` — nhập lại cùng mã thì tin cũ và tin mới hiện một kiểu
- `CC1` — trên bảng chỉ còn một dòng: trạng thái một bên, Góc nhìn và Hiển thị một bên
- `CC2` — sáu trạng thái nằm trong một nút
- `CC3` — đường kẻ trên đầu bảng như cạnh dưới
- `KG1` — kéo giãn được cột của bảng
- `KG2` — trả cột về bề rộng mặc định, kéo được bằng bàn phím, và chỗ nhớ bề rộng đã kéo (chỗ nhớ: hỏi ở Cổng 1)
- `TD1` — nguồn dữ liệu tên đường của từng căn (khái niệm tên đường: mã KN3 của đợt dung-thu-1512)
- `TD2` — Đường là cột riêng trên Bảng hàng
- `LH1` — thẻ loại hình trên bảng: Tất cả, Căn hộ, Nhà phố, Biệt thự
- `LH2` — mỗi thẻ loại hình có bộ cột riêng
```

<!-- PHAM-VI-MA>>> -->

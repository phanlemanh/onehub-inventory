---
slug: nap-tep-loi-excel-moi
at: 2026-12-22T09:11:23Z
verdict: findings
p0: 1
p1: 4
p2: 2
---

# Phản biện context sạch — nap-tep-loi-excel-moi

Người phản biện đọc sáu tệp hồ sơ, rồi đối chiếu từng câu với mã của Nạp tệp ở main `aa56d4bd` và với trang đặc tả của Microsoft. Máy đã
kiểm lại từng điều trong mã trước khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract, evals | Mã căn ghép từ Toà, Tầng, Căn không hỏi luật ô lỗi | Ô Tầng là #SPILL!: có một căn tên S02-#SPILL!-05 mà mọi phép đo vẫn xanh; ở mười dòng đầu thì Áp bị chặn | Ca ghép mã ở E1 và E3, dòng 2 và dòng 11 | fixed: AC-2 mới; E1 ca (3), E3 ca (2); dòng sổ riêng |
| P1 | design, contract, evals, sổ | Lý do để ngoài chín lỗi là sai: đặc tả của Microsoft có trang cho từng lỗi | Tệp có #FIELD! vẫn hiện lời giải thích của #VALUE!; bộ đọc đúng lại làm phép đo đỏ | Bảng mã theo đặc tả, đo từng mã | fixed: mười mã vào phạm vi, mỗi mã một đường dẫn; E1 ca (4), (5); hai dòng sổ thay dòng cũ |
| P1 | design, contract, evals | Đoán cột tính ô lỗi như một giá trị | Trường mới có lựa chọn tên #SPILL!; cột giá nhiều ô lỗi thành câu hỏi | Đo kết quả đoán cột khi có và không có ô lỗi | fixed: AC-5; E1 ca (7); dòng sổ riêng. Ô tiêu đề mang chữ lỗi để ngoài, ghi rõ |
| P1 | contract, design | Hộp dán từ Excel ở Bảng hàng đổi theo mà không nói | Dòng dán có giá #SPILL! hôm nay bị giữ lại, sau này được thêm với giá trống | Nêu ở hợp đồng, ghim kết quả | fixed: dòng sổ riêng lên thẻ; E1 ca (8) |
| P1 | evals | Năm chỗ kỳ vọng trái mã hay không đỏ được | Đòi giữ chữ ở cột đã bỏ; đếm hai ô khi có ba; câu nghĩa đổi chỗ mà vẫn xanh | Sửa từng kỳ vọng | fixed: E1 ca (1), (10); E2 ca (1); E3 ca (4) ghi là đối chứng; E4 đòi mọi ô lỗi nằm trong mười dòng đầu |
| P2 | evals, rang | Lệnh canh bài cũ sót bài ở src, bài db, bài e2e và bài bị xoá | Bài cũ bị nới hay xoá mà lệnh vẫn xanh | Liệt từ điểm rẽ, so cả cây bài | fixed: chạy 64 tệp, so toàn bộ cây bài; đã thử bốn chiều, ba chiều đỏ một chiều xanh |
| P2 | design | Vài câu nghĩa dễ hiểu lầm | #CALC! đọc như «chờ là xong»; người dùng Google Sheets bị bảo sửa trong Excel | Viết lại, đưa vào Hỏi-1 | fixed: bốn câu viết lại; câu cuối riêng cho #ERROR!; Hỏi-1 nói rõ |

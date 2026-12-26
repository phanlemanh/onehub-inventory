---
slug: so-co-zalo-va-ket-ban
at: 2026-12-24T06:20:00Z
verdict: findings
p0: 0
p1: 8
p2: 2
---

Lượt soát thứ ba, trên commit `a29f78d48`, bởi một tác tử chỉ đọc, không thấy lập luận của phiên soạn, đối chiếu với mã Hộp thư mà ZL-2 đang viết. Hai lượt trước đã xử trọn: lượt một 8 điểm, hai P0 (bảng ở commit
`71a70245f`); lượt hai 12 điểm, một P0 (bảng ở commit `a29f78d48`).

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | design | Người đã thấy trên Zalo mà sàn chưa biết quan hệ thì chưa có luật | Tìm từ Hộp thư trước khi có hàng này: Hộp thư ghi đã thấy mà không có nút nào, cột ở Liên hệ ghi «Chưa tìm» | E5: ba lối tới tình huống ấy | fixed: tính như «không rõ quan hệ», mời được ngay ở cả ba nơi |
| P1 | design | Điều kiện «liên hệ kia đã bỏ số ấy» viết quá rộng | Chủ nhà đổi Zalo sang số mới, đồng nghiệp ghi số mới thành liên hệ mới: tin và ghi chú của người giữ căn cũ bị kéo sang | E5: ca liên hệ kia chưa từng mang số ấy, D còn đủ tin và ghi chú | fixed: chỉ chuyển khi cuộc đang khoá vì đổi số và liên hệ kia không còn mang số đang tìm. Sửa 24/12, sau khi duyệt, theo lời chủ kho «Không giữ dấu»: chỉ chuyển khi liên hệ cũ đã bị xoá; liên hệ cũ chỉ bỏ số thì cuộc ở lại. |
| P1 | design | Điều biết từ một lần tìm không gắn được ai thì không đi theo khi lưu, gộp, xoá | Trưởng nhóm gộp đúng như màn khuyên mà màn vẫn đòi gộp; xoá theo yêu cầu một người từng «không thấy» thì còn một dòng | E1 ca lưu sau khi không thấy; E4 ca gộp; E8 ca xoá | fixed: bảng năm việc của «dòng theo liên hệ»; đã có người Zalo thì dòng ấy thôi tính |
| P1 | trang cổng | Chưa nói máy sẽ tự chuyển cả cuộc trò chuyện sang Đầu chủ khác | Chủ kho ký mà không biết một câu vừa duyệt ở Hộp thư có ngoại lệ | Đọc mục «Máy chọn sẵn» của trang | fixed: một dòng riêng, nói cả cái giá |
| P1 | design | Hai loại người chưa có luật: kiêm hai vai, và hết vai mà còn đứng tên căn | Chủ sàn tự giữ căn thì mất nút dù vẫn đọc được Hộp thư; người đã đổi vai vẫn đọc được dấu Zalo | E7: ma trận 144 ô, có cả hai người ấy | fixed: điều kiện hai vế, vai và căn đang giữ |
| P1 | design | Tìm lại mà không thấy thì khối và cột nói hai điều | Tuần trước thấy, nay họ chặn tìm bằng số: khối ghi không có Zalo, cột ghi «Chưa kết bạn» | E5: năm ô «không thấy sau khi đã thấy» | fixed: điều đã biết giữ nguyên ở cả hai chỗ, riêng người bấm thấy thêm một câu |
| P1 | design | Chuyển cuộc thì mất kết cục của lời mời cũ | Người đã mời ba ngày trước hiện lại «Kết bạn» ở người giữ căn mới | E5: ca chuyển sau khi đã mời | fixed: dòng việc của lời mời chuyển theo |
| P1 | evals | Ca chủ nhà hai số không dựng được như viết | Hộp thư đã thấy một người thì không tra số thứ hai, nên bài luôn xanh | E3: người thứ hai vào bằng số đang gõ, và chiều ngược lại | fixed: đổi lối dựng; thêm câu «ở số khác của chủ nhà này» |
| P2 | evals | Bốn chỗ nhỏ | Dời giờ thiếu thì sản phẩm đúng mà bài đỏ; đổi cách sắp, cách gộp nhóm chưa ai đo; đổi tệp cơ sở dữ liệu mà không phép nào chạy lại; «chưa làm được việc này» không bao giờ hiện | E2, E12, `paths` của mười phép đo, bảng lý do | fixed: cả bốn |
| P2 | trang cổng | Vài câu chưa đủ hoặc khó đọc | Trang kể thiếu thứ được lưu ngay khi tìm; nói cả ba nơi cùng biết trong khi Hộp thư chưa biết lần «không thấy»; có chữ kỹ thuật | Đọc trang | fixed: kể đủ; Hộp thư hiện sẵn câu ấy; viết lại bằng lời thường |

Người soát xác nhận: sàn khác đọc ra 0 dòng (SP-1); câu SP-3 trích đúng lời đã duyệt; bốn câu Hỏi và lối khuyên khớp sổ; 178 hồ sơ là 174 thêm 4. Sổ quyết định còn dòng «Chờ người» của các bản câu hỏi cũ, ví dụ
lời chào có mã căn: sổ chỉ thêm, không xoá; dòng hiện hành là dòng cuối của mỗi câu.

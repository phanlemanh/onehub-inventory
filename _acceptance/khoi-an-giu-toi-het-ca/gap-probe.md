---
slug: khoi-an-giu-toi-het-ca
at: 2026-12-31T08:51:04Z
verdict: findings
p0: 0
p1: 4
p2: 4
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E3 đóng ống đầu ra ngay khi tìm thấy câu cần tìm. | Bộ bài đơn vị bị ngắt giữa chừng, E3 đỏ trên mã đúng. | Chạy thử E3. | fixed: đọc trọn đầu ra rồi mới tìm; bài bị bỏ qua không được tính là đã chạy |
| P1 | evals | E4 không đọc bản hiện tại. | Commit sau gỡ hạn của một ca phá: cả bốn phép vẫn xanh. | So ba tệp từ commit đã ghim tới HEAD. | fixed: E4 đọc HEAD, thêm ba chiều đỏ |
| P1 | contract | Bài đơn vị chỉ ghim con số 5 giây, không đo việc chờ. | Phép kiểm chờ gấp đôi mà con số giữ nguyên: không gì đỏ. | Cho phép kiểm một khối không bao giờ mất, đọc số giây. | fixed: bài đơn vị đo đúng 5.000 ms; E3 thử cả hai cách làm nó chờ lâu hơn |
| P1 | evals | `paths` của E1 và E2 thiếu các tệp mà lượt chạy dựa vào. | Hàng sau đổi tên nhóm bài: hai phép không còn khớp mà hồ sơ vẫn được coi là mới. | Liệt tệp lượt chạy đọc. | fixed: khai cả thư mục bộ khung, bài màn, cấu hình, dấu sẵn sàng và vùng tải |
| P2 | evals | Chiều đỏ của bản cũ ở mức 12 tuỳ tốc độ máy. | Máy nhanh hơn thì bản cũ đạt, E1 đỏ oan. | Quãng muộn cố định. | fixed: phép kiểm tới khối muộn 4 giây, bản cũ đỏ, bản mới xanh |
| P2 | contract | Một phần của AC-2 do phép đo của AC-1 chứng. | Ca ấy hỏng thì báo cáo ghi sai tiêu chí. | Đọc bảng tiêu chí và phép đo. | fixed: chuyển phần ấy sang AC-1 |
| P2 | evals | Chiều đỏ của E4 chỉ thử phép so, và bản kê có thể in từ chính thay đổi. | Commit đã ghim có sẵn một lần bỏ bài thì E4 vẫn xanh. | Tìm riêng dòng nới trong bản kê. | fixed: E4 tìm dòng bỏ câu kiểm, bỏ bài, thử lại; Notes nói bản kê do người đọc |
| P2 | contract | Bảng số đo ghi mười lần mỗi ô nhưng có ô chỉ ba lần. | Người duyệt hiểu sai cỡ mẫu. | Ghi số lần ở từng ô. | fixed: mọi ô ghi số đỏ trên số lần chạy |

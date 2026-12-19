---
slug: nap-tep-ai-siet-bai-canh
at: 2026-12-18T16:08:28Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design, contract, evals | Cách sửa KC6 đổi điều rời máy nhưng sổ không có câu nào về phạm vi. Luật kính ngữ trong redact.ts chạy cả cho ô (redactCell), không chỉ tên cột. E3 chỉ đặt 245 tên người vào tên cột. Dòng Hỏi-2 nói «không bớt che tên người» mà chưa đo ở ô. Không ma trận nào thử tên riêng trùng từ của từ điển tiêu đề. | Từ điển tiêu đề có «Nam», «Đông», «Mai». Ô «Liên hệ chú Nam 0900 000 001» gửi «chú Nam» nguyên chữ. E3 vẫn xanh. Chủ kho bỏ lượt đo AI dựa trên một lời chưa đo. | Một dòng sổ chi-nguoi cho phạm vi (ô hay chỉ tên cột). E3 thêm ma trận giao của từ điển tiêu đề với tên riêng × kính ngữ × tên cột và ô. 245 tên chạy cả ở ô. Sửa câu why của Hỏi-2. | human-gate1: thành Hỏi-3 (khuyên chỉ tên cột, headerToSend). Đã sửa AC-3, E3 (ma trận ở cả tên cột lẫn ô; ca phá «ngoại lệ chạy ở ô» đỏ gọi tên «chú Nam») và thiết kế. Hỏi-2 thay bằng dòng mới có supersedes. |
| P1 | design, evals | Ca của AC-1 sinh từ VIET_SURNAMES, ca của AC-2 sinh từ bảng dấu của luật: bài đọc đúng bảng nó canh. | Xoá một họ hay một dấu khỏi bảng, ca thử mất theo, bài vẫn xanh. Phá thử bằng truyền bảng hỏng đo một kiểu hỏng khác. | Danh sách độc lập viết sẵn, bằng hai chiều với bảng của luật; phá thử sửa chính bảng trên bản sao cây. | fixed: E1, E2 và thiết kế giữ danh sách độc lập 16 họ và các dấu ngăn, đòi bằng hai chiều; phá thử sửa bảng của luật trên bản sao cây. |
| P1 | contract, evals | AC-7 hứa bộ rò rỉ và bộ cách ly vẫn xanh nhưng Đường đo không có dòng, không eval chạy chúng; E7 chỉ có một công ty. | Câu hoàn tác mới đếm «còn tin khác» không giới hạn công ty; kết quả của A đổi theo tin của B. E7 vẫn xanh. | Dòng Đường đo và eval chạy hai bộ; E7 thêm ca hai công ty có đối chứng dương. | fixed: thêm E9 (bộ rò rỉ của NT-E nguyên trạng và db/scripts/cach-ly.sh) cùng hai dòng Đường đo; AC-7 và E7 thêm ca hai công ty, ca phá bỏ giới hạn công ty đỏ gọi tên căn chờ của B. |
| P1 | evals | E3 so 245 tên với bản chép cố định không rõ sinh từ đâu. | Bản chép sinh sau khi sửa luật, dạng hở mới thành chuẩn, bài xanh rỗng. | Bản chép sinh bằng hàm của commit gốc nhánh; bàn chấm dựng lại và diff. | fixed: E3 và AC-3 ghi bản chép sinh bằng redactCell và headerToSend của gốc nhánh; bàn chấm dựng lại trên cây tạm và diff, lệch thì đỏ gọi tên ca. |
| P2 | evals | Bài paths của E8 không có đối chứng dương cho danh sách tự dựng; paths thiếu src/modules/listings/**. | Bộ dựng sót cả một nhóm hay trả rỗng, bài xanh rỗng; hoặc E8 đỏ ngay ở S4 vì thiếu glob listings. | Ghim số tệp tối thiểu mỗi nhóm; thêm glob listings. | fixed: E8 thêm đối chứng dương theo năm nhóm và glob src/modules/listings/**. |

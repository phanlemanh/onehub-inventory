---
slug: hop-hoi-mot-cach-tra-loi
at: 2026-12-27T06:34:56Z
verdict: findings
p0: 5
p1: 9
p2: 1
---

Một tác tử tươi đọc hồ sơ và mã, không thấy hội thoại. Máy soạn đọc lại mã ở các phát hiện P0 trước khi sửa. Hồ sơ đã ký chỉ được tìm theo từ khoá, nên bảng
«Hành vi đã ký bị đổi» có thể còn sót.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract, evals | AC-5 hứa phép so không có ở nhãn, cách viết, tên mẫu, tên trường | B sửa nhãn, A mở lại rồi lưu đè | ca hai người | fixed: AC-5 kê năm chỗ có phép so; phần còn lại vào Out of scope |
| P0 | contract | Chỗ ghi trong hồ sơ cũng mất chữ mà không nêu | Chủ kho tưởng đã phủ hết | lệnh quét | fixed: Hỏi-4 và hai dòng bảng |
| P0 | contract, evals | Gán nhiều căn: rời giữa chừng mà lượt ấy thành thì phần còn lại không ai gửi | 450 căn, 250 không gửi | đếm căn | fixed: AC-3, E4 |
| P0 | contract, design | Hồ sơ đã đóng thì không còn chỗ vẽ hộp | Bấm «Mở lại» không thấy gì | ca đóng hồ sơ | fixed: AC-1, E1, giữ ở cấp màn |
| P0 | contract | Đổi vai lúc mất mạng: đổi hành vi đã ký mà kê vào phần giữ nguyên | Có mạng lại là mất nút | mạng rớt rồi có lại | fixed: bảng «sống tới lúc nào», bảng đã ký |
| P1 | contract, design | Dải đầu màn bị lần lưu khác gỡ nhầm | Nút mất | E2 | fixed: một dòng bảng, design mục 6 |
| P1 | contract, evals | Đóng hộp vừa mở lại không hỏi vì mốc so lấy lúc vẽ | Mất chữ lần hai | E1 | fixed: AC-1, E1, design |
| P1 | evals | Dải nằm dưới nền che | Bấm trúng nền | E5 | fixed: bảng, E5 |
| P1 | contract, evals | Góc nhìn gửi cả cách sắp lưới lúc bấm | Tên cũ, bộ lọc mới | so thân yêu cầu | fixed: AC-1, E1 |
| P1 | design, evals | Lối thêm và lối sửa dựng khác nhau | Đo lối thêm, lối sửa vẫn hỏng | 18 lối | fixed: E1 |
| P1 | evals | Ca phím bấm vào «Thôi» nên luôn xanh | Khoá phím thiếu mà không biết | con trỏ ở nút làm | fixed: AC-7, E8 |
| P1 | contract | Trích sổ dòng 109, đúng là 105 | Đối chiếu ra quyết định khác | — | fixed |
| P1 | contract | Thiếu câu của `ngan-goi-hoi-truoc-khi-bo` | Hai khối khác nhau | bảng đã ký | fixed: thêm dòng |
| P1 | contract, design | Ba câu hỏi không nằm trong hồ sơ; bốn ô bấm thật còn trống | Ký khi thiếu số | — | fixed: mục «Câu chờ chủ kho»; bốn ô nay đã có số, bấm thật 27/12 |
| P2 | contract, evals | Số nơi dùng và đường tệp lệch | Bằng chứng cũ còn giá trị nhầm | — | fixed |

---
slug: cho-ngan-mo-xong-that
at: 2026-12-22T01:30:00Z
verdict: findings
p0: 1
p1: 4
p2: 0
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Dòng sổ d-20261221T171004Z-4 ghi một-lối cho «chỉ bấm khi chưa có khung ngăn», nhưng cách ấy không chặn đúng ca AC-3 tiêm. | Lần bấm đầu bị giữ 2,5 s: trong khoảng ấy chưa có khung, hàm mới vẫn bấm lần hai ở 2000 ms, rồi lần bấm đầu phát lại làm ngăn đóng. Gate 1 duyệt một cách làm không đạt AC của chính nó. | Chạy thử dòng thời gian ca E3; viết lại dòng sổ với lối thật. | fixed: dòng sổ mới d-20261221T171334Z-11 (supersedes -4): chờ dấu data-hydrated rồi bấm đúng một lần, không bấm lại; design bước 1 và AC-3 viết lại |
| P1 | evals | E8 chạy make check, không chạy bài trình duyệt; phép so diff không nằm trong lệnh của E8. | Điều kiện chờ mới kẹt ở một nơi gọi có ngăn hay phần tử khác khuôn mà E8 vẫn xanh. | E8 chạy make e2e trọn bốn khổ, đếm tệp gọi hàm ở gốc, so diff trong lệnh. | fixed: E8 = bàn rang E8 chạy make e2e trọn + git diff trên 42 tệp đếm ở gốc, long_running 50; design nói rõ độ mờ đích của shown và tuỳ chọn { opacity } |
| P1 | contract | Trục «trước khi trang hydrate» không có AC hay eval. | Bỏ hẳn vòng bấm lại cho E3 xanh thì bài gọi openSheet trước hydrate đỏ «ngan khong mo» mà không thước nào bắt. | Thêm vế AC-3 cho lời gọi trước hydrate, kèm đối chứng. | fixed: AC-3 thêm vế gọi ngay sau page.goto; E3 ca (b) dưới CPU chậm bốn lần, đối chứng dương ghi thời điểm dấu chưa có, chiều đỏ bỏ bước chờ dấu |
| P1 | evals | Chiều đỏ của E6 chỉ là thông tin, không có đối chứng dương rằng cấu hình tải tái hiện được lỗi. | Hàm cũ cũng 0 đỏ dưới cấu hình ấy, E6 xanh mà không phân biệt được gì. | Hàm cũ phải đỏ ít nhất N lần, không thì E6 đỏ. | fixed: E6 đòi hàm cũ đỏ ít nhất 1 lần cùng lệnh cùng máy, không thì đỏ 'tai khong tai hien loi' |
| P1 | evals | Bảng quét cả lớp không có mẫu nhận diện và số chốt viết trước; bài canh chỉ so số hàng. | Dạng getAnimations({ subtree }), playState hay hàm trợ giúp cục bộ bị bỏ sót ở cả bảng lẫn bài canh, E7 vẫn xanh. | Ghim mẫu và số đếm ở gốc, đối chứng mỗi dạng, so từng hàng với mã. | fixed: AC-7 và E7 ghim ba dạng và số chốt ở 51ea28c0a (40 dòng getAnimations trong 29 tệp, 37 dòng playState/.finished); bài canh so tệp, dòng và câu lệnh đứng trước; mỗi dạng có đối chứng |

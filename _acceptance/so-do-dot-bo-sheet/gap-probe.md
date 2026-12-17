---
slug: so-do-dot-bo-sheet
at: 2026-12-17T01:47:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | Dữ liệu mẫu viết tay đúng khuôn lệnh đọc, không dòng nào qua đường ghi thật | Đường ghi thật lưu người làm hay lượt mở khác chỗ lệnh đọc; bài viết tay xanh, bản thật ra 0 | Mỗi nguồn có ít nhất một dòng tạo bằng hàm ghi thật, thiếu thì đỏ có thông điệp ghim | fixed: AC-1 và E1 đòi một dòng ghi thật mỗi nguồn trong bốn nguồn, thông điệp 'thieu dong ghi that' |
| P1 | evals | Không ca nào có người thuộc cả hai sàn | Câu đếm người có việc không lọc theo sàn; việc ở B của người thuộc A và B lọt vào số của A | Thêm hàng ma trận người thuộc hai sàn, tử số của A giữ nguyên | fixed: AC-2 và E2 thêm việc của một người thuộc cả A và B |
| P1 | contract | AC-7 chỉ thử hai đường lỗi, không thử lần chạy thành công qua MIGRATE_DATABASE_URL | make in lại dòng lệnh có chuỗi nối mở rộng, mật khẩu hiện trên màn hình | Chạy thành công với chuỗi nhận diện, quét stdout và stderr của make | fixed: AC-7 và E7 thêm ca chạy thành công, quét cả hai luồng |
| P2 | evals | Vế câu ghi bị từ chối có thể đo trên giao dịch bài tự mở | Mã quên read only; bài tự mở giao dịch chỉ đọc nên vẫn xanh | Câu ghi đi qua chính hàm mở giao dịch của lệnh | fixed: AC-4 và E4 đưa câu ghi vào hàm mở giao dịch của lệnh |
| P2 | contract | Dòng ghi chú khi DEN trong quá khứ không có AC, và AC-3 có thể coi nó là vi phạm | Tỉ lệ xác nhận của kỳ cũ đọc như số của đợt mà không lời báo | AC-5 đo có/không dòng ghi chú; AC-3 cho phép dòng ghi chú cố định | fixed: AC-5, E5 thêm vế ghi chú; AC-3, E3 cho phép dòng ghi chú cố định |

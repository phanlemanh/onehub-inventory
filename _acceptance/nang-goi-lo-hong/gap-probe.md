---
slug: nang-goi-lo-hong
at: 2026-12-24T02:41:13Z
verdict: findings
p0: 0
p1: 5
p2: 5
claims_input: ok
---
# Phản biện context sạch — nang-goi-lo-hong

Một tác tử mới đọc hồ sơ, phép đo và các gói đã cài; chạy hai phép đo chỉ đọc.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | rang E1 | Lệnh hỏi npm có thể bỏ gói phát triển theo cài đặt của máy; đối chứng lại là gói thường | Máy để chế độ chạy thật thì báo sạch dù còn cảnh báo | Ép soi đủ mọi loại gói | fixed: ép ba loại gói, đối chứng là gói phát triển; đã chạy lại ở chế độ ấy, vẫn kêu |
| P1 | rang E4, AC-4 | Nói «không có mạng» mà lệnh có gọi ra ngoài | Kho thành phần bên ngoài hỏng thì E4 đỏ oan | Kho giả tại chỗ, chặn mọi địa chỉ khác | fixed |
| P1 | rang E3 | Không đo bước bộ soát tự đi tìm tệp | Một thư mục bị bỏ sót mà bộ kiểm vẫn xanh | So tệp nó mở với tệp trong git | fixed |
| P1 | AC-2, rang E2 | Trang kiểu của sản phẩm lấy một tệp từ `shadcn`, không phép đo nào giữ | Bản khác đổi tệp ấy, giao diện đổi mà không ai thấy | Ghim mã băm của tệp | fixed |
| P1 | rang E2, contract | Chỉ xét tên gói và cận dưới, bản lớn khác vẫn lọt; hợp đồng không kê gói đi theo | `cross-spawn` 8 hay `vite` 9 vào bộ khoá mà E2 xanh | Bảng ghim từng mục, từ bản nào lên bản nào | fixed: bảng 46 mục, hợp đồng kê gói đi theo và hai bản beta |
| P2 | rang E2 | Đoán «đã gộp» từ số bản | PR khác nâng trước thì E2 thôi so mà vẫn xanh | Xét hồ sơ có trên nhánh chính chưa | fixed |
| P2 | rang E2 | Chỉ kiểm bản đã cài của gói thuộc việc này | Gói khác cài lệch, bộ kiểm chạy trên cây sai | Kiểm mọi gói | fixed |
| P2 | rang E2 | Lỗi git trông như tiêu chí sai | Bản sao nông thì đỏ oan | Thoát 2, nói rõ | fixed |
| P2 | evals E1 | Ghim đúng sáu cảnh báo của bản cũ | npm thêm cảnh báo thì người chấm so chữ đánh trượt | Ít nhất một ở mỗi gói | fixed |
| P2 | rang E3 | Đo ba trong sáu nhóm luật, thiếu đuôi tệp và thư mục ngoài git | Nhóm khác thôi khớp mà E3 xanh | Thêm ba nhóm, hai đuôi tệp, tám thư mục | fixed |

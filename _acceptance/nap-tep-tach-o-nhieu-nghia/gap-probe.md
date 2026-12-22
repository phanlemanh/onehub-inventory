---
slug: nap-tep-tach-o-nhieu-nghia
at: 2026-12-20T08:49:52Z
verdict: findings
p0: 1
p1: 4
p2: 0
claims_input: ok
---

# Gap probe — nap-tep-tach-o-nhieu-nghia

Chạy bổ sung ở đầu S3 (hồ sơ soạn ngoài kho, thẻ Cổng 1 báo rơi bậc). Một tác tử context sạch đọc design doc, contract,
evals, decisions và bài học của hồ sơ trước (claim-scan); không đọc mã, không đọc kế hoạch. Kết luận của nó: không điểm nào
đổi nghĩa so với câu trả lời đã duyệt; mọi điểm là siết phép đo.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract, evals | Luật d-20261220T084447Z-10 (bản sao của ô bị che không tách) chưa ở AC-1, ma trận E1 không có trục ấy [d-20261220T070411Z-53] [d-20261220T041412Z-51] | «nguyễn văn mẫu, đã bán» ở dòng khác với tên viết hoa bị che bị tách, tên vào «Ghi chú» bốn vai đọc được, E1 vẫn xanh | AC-1 thêm vế; E1 thêm trục năm biến thể, đối chứng dương, chiều đỏ 'masked twin split' | fixed: AC-1 thêm vế; E1 thêm trục bản sao của ô bị che; Coverage thêm trục |
| P1 | contract, evals | AC-3, AC-4 ghi ở máy chủ mà chỉ có phép đo jsdom | máy chủ tự áp đề xuất hay nhớ câu trả lời, bài jsdom vẫn xanh | nhãn (cross-layer); ba ca SQL qua /api/v1/imports | fixed: AC-3, AC-4 mang nhãn (cross-layer); thêm E9 (AC-3) và E10 (AC-4) ở Postgres |
| P1 | contract, evals | Chưa đo giá trị «Ghi chú» đã ghi khi dòng có cột «Ghi chú» của tệp, hai ô nhiều nghĩa, hay trường đã có; hoàn tác lần nhập sau có thể gỡ trường của lần trước | ghi đè làm mất một đoạn chữ, E2 vẫn xanh vì đếm trước khi ghi | trục đích ghi chú; SQL so đáp án; ca hai lần nhập; chiều đỏ 'note overwritten' | fixed: AC-2 mang nhãn (cross-layer); Coverage thêm trục đích ghi chú; thêm E11. Cách nối đã có trong kế hoạch chủ kho duyệt ở Cổng 1.5 (« · » sau ô «Ghi chú» của tệp, «, » theo thứ tự cột), nên không thành câu hỏi mới |
| P1 | evals | E6 có chiều đỏ không hợp với Hỏi-1 (b) và chuỗi gieo không đi qua đường nạp | luật che đưa giá trị trường riêng ra trang khách mà E6 vẫn xanh | gieo bằng Áp thật; chiều đỏ trên luật che; ca sàn B trong bài | fixed: E6 gieo qua đường nạp, đo cả chữ chép cho khách, chiều đỏ đổi, thêm ca sàn B, layer backend-effect (W4) |
| P1 | contract, evals | AC-3 chưa chép lựa chọn «đã cọc» của Cổng 1.5; không có ui-check cho màn (W8) | bài đỏ oan hay dựng đề xuất không ghi được; Cổng 2 duyệt màn không có phép nhìn | sửa AC-3 và E3; thêm ui-check | fixed: AC-3 chép d-20261220T084447Z-9; E3 thêm vế «đã cọc» và chiều đỏ 'deposit proposed'; thêm E12 (ui-check, ui-observed); bỏ chữ «NHÁP» ở evals.yaml |

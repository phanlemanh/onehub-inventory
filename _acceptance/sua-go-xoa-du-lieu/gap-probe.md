---
slug: sua-go-xoa-du-lieu
at: 2026-12-13T20:39:58Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---

# Gap-probe: sua-go-xoa-du-lieu

Một tác tử mới đọc đúng sáu tệp (thiết kế, hợp đồng, eval, sổ quyết định, bài học từ hồ sơ trước, ô cơ hội), không đọc mã
và không thấy cuộc trao đổi.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Liên hệ đã gỡ vẫn giữ nguyên tên, số, email, ghi chú, nhưng không có lối nào xoá tên và số của nó: «…» trên lưới không với tới dòng đã gỡ, và không câu hỏi nào nêu việc này | P gỡ liên hệ của [Tên] tuần trước; hôm nay [Tên] yêu cầu xoá; T không thấy dòng; tên và số nằm lại trong dữ liệu sàn, Cổng 1 vẫn duyệt | Một câu hỏi chỉ-người cho lối xoá liên hệ đã gỡ; AC-1, E1, E3 có ca L2 đã gỡ, quét có đối chứng dương | human-gate1: thành Hỏi-10 (kho_dao true, khuyên tìm theo số đủ, kết quả gồm cả liên hệ đã gỡ với Trưởng nhóm); AC-1 thêm vế L2 theo Hỏi-10; E1 thêm ca «đã gỡ» ở tests/db và e2e-db |
| P0 | contract | Dòng d-20261213T203423Z-12 (máy quyết, một-lối) bỏ «chặn nhập lại số đã xoá» và «xuất dữ liệu cho chính người ấy», trong khi lối chết chỉ là «đắt hơn», và đây là nghĩa của việc xoá dữ liệu cá nhân [e2e-main-het-gio#F1] | Một lần nhập Excel cũ đưa tên và số của người đã yêu cầu xoá vào lại sàn mà không ai biết; chủ kho ký mà không thấy lựa chọn này | Tách thành câu hỏi chỉ-người, kho_dao true; Out of scope ghi theo Hỏi-n | human-gate1: dòng mới thay -12 chỉ giữ «xoá hàng loạt»; chặn nhập lại và xuất dữ liệu thành Hỏi-11 (kho_dao true, khuyên để sau); Out of scope ghi «theo Hỏi-11» |
| P1 | contract | Lối khuyên của Hỏi-2 dựa vào câu nhắc trong hộp xoá, nhưng câu nhắc không ghim vào AC, bảng trạng thái hay eval nào | Bản dựng không có câu nhắc mà E1, E10, E10U vẫn xanh; ghi chú cuộc gọi chứa tên và số còn lại mà không ai được nhắc | AC-1, bảng trạng thái, E1, E10U có câu nhắc; chiều đỏ bỏ câu nhắc | fixed: AC-1 thêm câu nhắc theo Hỏi-2 (chữ từ labels.yaml); ST-contacts-erase-confirm thêm câu; E1 đo nguyên văn và có chiều đỏ; câu hỏi E10U thêm câu nhắc |
| P1 | evals | Quét phủ định của E3 và E5 không chuẩn hoá chuỗi số và không có đối chứng dương; E5 chỉ bắt console của bài đơn vị, không thấy nhật ký máy chủ thật | Số lưu dạng có dấu cách thì phép tìm trên chuỗi thô luôn xanh; một dòng log ở route thật không bị bắt | Chuẩn hoá chuỗi, đối chứng dương ghim số lần thấy, bắt stdout và stderr của máy chủ trong e2e-db | fixed: E3 và E5 so trên chuỗi đã bỏ ký tự không phải số, có đối chứng dương; E5 thêm e2e-db «dấu vết» bắt nhật ký máy chủ Next; chay.sh E5 chạy thêm e2e-db |
| P1 | evals | Ma trận trạng thái của AC-9 chỉ đo ở bài đơn vị với fixture viết tay; không ca nào tạo link đã gửi bằng bộ ghi thật của sharing rồi DELETE thật | remove.ts kiểm «đã gửi» bằng chỗ mà sharing không ghi; trên Postgres DELETE căn đã gửi vẫn 204, link khách giữ thành trống | tests/db dựng căn qua lệnh thật, DELETE thật trả 409, đối chứng dương 204, chiều đỏ | fixed: E9 thêm tests/db «căn nào xoá được» dựng căn qua lệnh đổi trạng thái và lệnh tạo link gửi thật, đối chứng dương căn Đang bán, chiều đỏ 'shared listing removed'; paths thêm src/modules/sharing/** |

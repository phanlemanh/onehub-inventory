---
slug: cach-ly-khong-do-oan
at: 2026-12-23T20:27:26Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện context sạch — cach-ly-khong-do-oan

Tác tử chung, context sạch, chỉ đọc design.md, contract.md, evals.yaml, decisions.jsonl, tệp bài học cũ và PRODUCT-INVARIANTS.md. Mọi mục đã xử trước thẻ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals E3, AC-3 | Bộ chạy gốc còn cái ống nên tự đỏ oan khoảng 5% lượt; thiết kế chưa nói các ca phiên đăng nhập in ở đâu sau khi dời bước dựng. | E3 đỏ dù bộ chạy mới đúng, hoặc diff khác rỗng ở mọi lượt. | Bộ chạy gốc chỉ thay khối tra tên ca, in phần thay; bước so không in gì khi giống. | fixed: AC-3, E3 và bảng thứ tự trong thiết kế |
| P1 | evals E5, AC-5 | 12 kiểu lệch không phủ ràng buộc, trigger, chỉ mục, sổ migration, quyền cột, search_path, vai của chính sách, dạng xem; dữ liệu chỉ so số dòng. | Hàm so quên một loại mà E5 vẫn xanh; đổi một ô của bảng quyền mà số dòng giữ nguyên thì không ai hay. | Mỗi loại vật có ít nhất một kiểu lệch; so nội dung dòng do migration nạp. | fixed: AC-5 kê 13 loại, E5 thành 24 kiểu, thêm so nội dung dòng |
| P1 | design mục 3, AC-6 | Vai là của cả cụm: cách cũ đặt lại quyền thành viên 53 lần mỗi lượt, cách mới hai lần; phép so không thấy vai. | Một tệp phá thêm sau này cho vai ứng dụng bypassrls rồi để lại; các bản phá sau đỏ hay xanh sai chỗ. | Chụp vai quy_hang_* trước bản phá đầu và sau bản phá cuối, có chiều phá. | fixed: AC-6, E6, thiết kế. Đã đối chiếu: hôm nay không tệp phá nào của bước sao đụng vai |
| P1 | AC-10, E10 | Đo ở ba luồng, nhẹ hơn lượt bốn luồng đã đỏ; lần sao bị từ chối lúc máy tải chưa có phép đo. | Ký xong, Studio chạy bốn luồng thì lại đỏ oan vì một lý do mới. | Đo đúng bốn luồng; 200 lần sao trong lúc tải, đòi 0 lần bị từ chối. | fixed: AC-10 và E10 lên bốn luồng, thêm 200 lần sao; giám sát rút còn hai tệp cách ly dưới ba luồng tải lặp lại, tự đỏ khi tải dừng sớm |
| P2 | decisions 7, 8, 9 | Số 43 giây là của bản thử chưa có bước canh; căn cứ dòng 8 và 9 không quyết lựa chọn; lối chạy song song bị máy loại mà không nêu ở Hỏi-1. | Chủ kho duyệt vì con số mà bản thật có thể khác. | Hỏi-1 nói rõ số của bản thử và nêu lối bị loại. | fixed: ba dòng sổ mới thay ba dòng cũ |

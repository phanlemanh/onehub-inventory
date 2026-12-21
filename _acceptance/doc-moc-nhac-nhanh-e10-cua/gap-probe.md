---
slug: doc-moc-nhac-nhanh-e10-cua
at: 2026-12-21T12:58:00Z
verdict: findings
p0: 3
p1: 2
p2: 0
---

# Phản biện context sạch — doc-moc-nhac-nhanh-e10-cua

Tác tử chung, context sạch, chỉ đọc design.md, contract.md, evals.yaml, decisions.jsonl và tệp bài học cũ. Mọi mục đã xử trước thẻ.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design (sổ Hỏi-1) | Hỏi-1 chạm SP-1 mà sổ ghi `kho_dao:false`, nên bước mặc-ký tự chọn (a) dù lý do của dòng nói chủ kho quyết. | Cổng Phạm vi duyệt (a) không có lời chủ kho; 063 sai ở một bảng ngoài bốn bảng đại diện đi tới môi trường thật. | `kho_dao:true`, dòng mặc-ký bị thay, Hỏi-1 mang lời chủ kho trên thẻ, thẻ nêu số luật và danh sách bảng. | Đã xử: G thêm hồ sơ vào giu-quyen.txt; lệnh mặc-ký ghi dòng «chủ kho giữ quyền»; dòng Hỏi-1 mới (supersedes) mang `kho_dao:true` và con số đúng 50 luật trên 22 bảng; danh sách ở `lop-luat-hoi-quyen-tung-dong.md`; ô quyết để ___. |
| P0 | evals E1, E6 + AC-1, AC-3 | Luật cũ «dựng lại từ pg_policies đã chụp» có thể lấy từ chính DB sau 063 (vòng tròn); ma trận so cũ với mới, không so số ghim, nên hai bên cùng rỗng vẫn bằng nhau; không có chiều đỏ cho 063 làm hỏng vị từ. | 063 đánh rơi vế `company_id`; bài lấy luật cũ từ DB đã hỏng, 88 ô bằng nhau, E1 và E6 xanh. | DB dừng ở 062 làm nguồn; mỗi ô so số dòng ghim trước, khác 0; chiều đỏ 063 mẫu bỏ vế company_id. | Đã xử: AC-1, AC-3 và đầu evals.yaml nay dùng hai DB (migrate dừng ở 062 và migrate trọn); ô đọc so số dòng ghim trước, khác 0 với người có quyền; chiều đỏ 'rows of another company visible: <bảng>.<luật>' ghim ở E1; output nêu nguồn của DB dừng 062. |
| P0 | AC-1, AC-3, Trục 3 + E6 | Ghi (with check) chỉ đo bằng quét chuỗi; AC-3 không so `permissive`, `roles`, `cmd`. | 063 tạo lại một luật RESTRICTIVE mà quên `as restrictive`: luật thành PERMISSIVE, OR với luật theo sàn, mở dữ liệu giữa hai sàn; biểu thức vẫn khớp nên doi-luat xanh. | So đủ bảy cột; ca đỏ RESTRICTIVE→PERMISSIVE; ô ghi chạy thật dưới luật cũ và mới, chặn mã 42501. | Đã xử: AC-3 và E6 so bảy cột với chiều đỏ 'policy changed beyond the sub-select: <bảng>.<luật> permissive'; AC-1 thêm ô thêm, sửa trên listing_events và listings × có quyền, thiếu quyền, sàn kia × hai DB; thiết kế chốt `alter policy`, không drop rồi create; quét lớp xác nhận cả 50 luật là RESTRICTIVE. |
| P1 | E3 + AC-5 | Lệnh E3 chỉ chạy trên Mini, nơi bài đã qua ở 238 ms trước sửa; phần CI chỉ nằm trong chữ. | Bọc sai, câu con vẫn chạy theo dòng; Mini ~230 ms nên E3 đạt, CI vẫn đỏ ~500 ms. | Đòi link run CI đúng sha và dòng trung vị từ log CI; ngưỡng Mini phân biệt được (giảm ≥40%). | Đã xử: AC-5 đổi thành CI < 300 ms trên đúng sha của PR và Mini giảm ít nhất 40% so với 238 ms; E3 đặt n ≤ 143 trên Mini và ghi rõ thiếu link run CI hay dòng trung vị thì E3 không đạt. |
| P1 | E1 quet-luat, E2 + AC-2 | Bài quét chỉ đo chuỗi «(SELECT app.allowed(», không bắt câu con tương quan; mẫu ghim lệch cách PostgreSQL in biểu thức. | Luật bọc bằng câu con có FROM tương quan vẫn khớp chuỗi mà chạy theo dòng; hoặc mẫu sai khiến mọi luật đã bọc bị báo gọi trần. | Chỉ nhận dạng `( SELECT app.allowed('<chữ>'::text) AS allowed)`, không FROM; ca đỏ bọc tương quan; EXPLAIN mỗi bảng không có SubPlan chứa app.allowed. | Đã xử: AC-2, E1, E2 dùng đúng dạng PostgreSQL in ngược, đòi đối số hằng chữ và không FROM; thêm chiều đỏ 'policy wraps app.allowed in a correlated sub-select: <bảng>.<luật>'; mỗi bảng có luật chạy EXPLAIN dưới vai ứng dụng, không được có SubPlan chứa app.allowed. |

---
slug: ghi-cuoc-goi
at: 2026-12-11T14:31:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | evals (sổ d-20261211T134819Z-19) | Dòng d-19 ghi `mot-loi` mà lối «phá thử trên bản sao cây» còn sống; mười hai eval tuyên «Chiều đỏ» trong expected mà không lệnh nào của lượt chấm sinh ra; ba chiều đỏ (E2, E2A, E8c) không có trong danh sách cặp. Tương tự [temp-dir-chi-trong-worker#F1] | Hội đồng S4 đọc vế chiều đỏ, đầu ra lệnh không có dòng đỏ: hoặc trượt oan, hoặc bỏ qua và 19 chiều đỏ không ai chấm | Eval `script` chạy cặp phá thử trên worktree tạm, hằng đếm bằng số cặp | fixed: dòng d-…-36 thay d-19; eval E11 `chay.sh pha-thu` trên worktree tạm dựng từ HEAD, cơ sở dữ liệu riêng cho cặp db, cây chấm không đổi byte nào; 20 cặp (thêm hai-cot-600, bo-nhan-ket-qua, k-gui-muc, go-nhap-xoa-goi), hằng 20; axe (E2A) đổi sang đối chứng trong cùng lượt |
| P0 | design §3.8 | Hai lựa chọn chạm xoá dữ liệu (xoá căn thì cuộc gọi đi theo; bảng không khoá chỉ thêm) không có dòng sổ, không `kho_dao`, không Hỏi-n | Gỡ một lần nhập xoá căn phiên bản 1 — «Không nghe máy» không tăng phiên bản — nên lần gọi hụt của căn mới nhập mất mà chủ kho chưa thấy lựa chọn | Hỏi-8 `chi-nguoi` có `kho_dao`; AC-8 ghim lối chọn; ca db có đối chứng | human-gate1: Hỏi-8 (dòng d-…-39, `kho_dao: true`) lên thẻ, khuyên giữ căn đã có cuộc gọi khi gỡ lần nhập; AC-8 thêm vế theo khuyến nghị; E8 thêm ca `go-nhap-giu-can-co-cuoc-goi` có đối chứng (căn không có cuộc gọi vẫn bị xoá). Kịch bản «sổ việc còn, cuộc gọi mất» không xảy ra: `listing_events` cũng xoá theo căn (030) |
| P1 | contract AC-7 · evals E6, E7 | Ma trận `luu-mot-lan-24-o` đòi một dòng ở cả 24 ô, trái §3.9 (K kèm mục → 400); màn chưa nói làm gì khi đã trả lời mục rồi chọn K | Người dùng trả lời hai mục, chủ không nghe, bấm K rồi lưu: 400 không chỗ báo, cuộc gọi mất | Ma trận có kỳ vọng từng ô; ca `k-bo-muc-thong-tin` | fixed: ma trận 22 ô một dòng + 2 ô 400 và 0 dòng; dòng d-…-38: chọn K khoá khối Còn thiếu, câu trả lời còn hiện nhưng không gửi; AC-7 thêm vế; E6 thêm ca `k-bo-muc-thong-tin`, cặp `pha-thu-k-gui-muc` |
| P1 | contract AC-1 · sổ d-16 và `serves` | Khổ 768 lệch (d-16 nói 1024, AC-1 và E10 nói 768) mà dưới vùng 800 không giữ được cả ngăn 320 và bảng 480; bảy dòng sổ trỏ sai AC | Ở 768 bảng còn khoảng 370, E1 vẫn xanh vì ma trận bắt đầu ở 800; chủ kho sửa Hỏi-5 thì máy sửa nhầm AC | Một ngưỡng chung; ô ma trận dưới 800; sửa `serves` | fixed: dòng d-…-37 thay d-16 — Gọi mở khi vùng làm việc từ 800, hẹp hơn mở ngăn của hàng 14; AC-1, §3.2, E1 (`do-rong-15-o` thêm 688, 700, 799), E10 theo; `serves` sửa bằng dòng thay cho d-12, 13, 14, 22, 25, 26, 28 |
| P1 | evals E10c | Quét chuỗi trong `sharing` không đo quan hệ; ca `vai-doc-bang` giao cho nhóm db nhưng E10c chạy `ra-ngoai` | `sharing` gọi hàm đọc lịch sử đã gộp ghi chú; quét chuỗi vẫn xanh | Quét đồ thị nhập bắc cầu, tập đích suy từ mã, đối chứng dương | fixed: E10c đi theo đồ thị nhập từ `sharing` và bộ dựng chữ chép, tin Zalo tới tập tệp có câu SQL nhắc `owner_calls` (suy từ mã); đối chứng dương từ tệp đọc lịch sử của `listings`; `vai-doc-bang` chuyển sang E8; AC-10 và §3.12 viết lại |

---
slug: pin-reui-source
at: 2026-12-01T17:15:00Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Gap probe: pin-reui-source

Một tác tử tươi chỉ đọc design doc, contract, evals, sổ quyết định và quyết định 0023; không đọc mã, không chạy lệnh.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design (sổ d-6) | Câu trích nối hai dòng của 0023, cắt bậc một, và không nói gì về bộ khởi đầu | Cổng duyệt lựa chọn chính trên căn cứ chưa đủ | Trích đúng một dòng có quyết định: dòng 55 của 0023 | fixed: dòng mới thay d-6 trích nguyên dòng 55 «Kho khởi đầu rỗng, nên lần đầu của mỗi loại (ví dụ App Shell) bắt đầu ở ReUI.» |
| P0 | contract, evals (sổ d-3) | Bỏ quét ghi một lối, nhưng bảng kê thêm bên đọc; bước nhận khối không có phép đo | Bước nhận khối xếp bộ khởi đầu trước ReUI mà mọi phép đo vẫn xanh | Đo phần chỉ đọc của bước nhận khối; ghi lại d-3 với cái giá | fixed: AC-2 thêm bản xem trước của bước nhận khối (intake --dry-run); d-3 thành câu hỏi cho chủ kho |
| P1 | contract AC-2, evals E4 E5 | Đo thứ tự chuỗi «searched» thay cho quan hệ thắng thua với nhu cầu chỉ ReUI có | Bộ khởi đầu khớp hơn lên đầu mà E4 vẫn xanh | Nhu cầu cả hai nguồn đáp; kết quả đầu từ ReUI; ca đỏ after-family | fixed: nhu cầu «app shell frame» (AppFrame của bộ khởi đầu và app-shell-* của ReUI); ca đỏ after-family ghim thông điệp |
| P1 | evals E4 E8 | Plugin đã cài ngoài kho, không ghim phiên bản | Bằng chứng theo máy, không theo nhánh | Tìm plugin qua biến, in phiên bản, đỏ khi khác dấu công cụ | fixed: AC-2, AC-4 đòi plugin cùng phiên bản với design/tool-stamp.json; DA_PLUGIN; ca đỏ plugin khác phiên bản |
| P2 | contract AC-2 | Không kiểm dòng cài chạy được trong kho | components.json không có sổ @reui | Kiểm components.json có registry @reui | fixed: AC-2 kiểm tiền tố @reui; ca đỏ đổi tên sổ |

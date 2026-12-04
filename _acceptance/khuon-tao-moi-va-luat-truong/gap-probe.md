---
slug: khuon-tao-moi-va-luat-truong
at: 2026-12-04T11:00:00Z
verdict: findings
p0: 1
p1: 4
p2: 0
claims_input: ok
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design (sổ d-4) | d-4 ghi `mot-loi` nhưng còn lối thứ ba sống: giữ «Nạp tệp» ở đầu Bảng hàng tới khi hàng 12 gộp | Gộp xong, đầu Bảng hàng thật trống; Đầu chủ mất lối nạp tệp ở màn hằng ngày mà chủ kho không được hỏi | Dòng `chi-nguoi` thay d-4, có khuyến nghị và giá từng lối | human-gate1: Hỏi-2 (d-…-11 supersedes d-4), khuyên giữ «Nạp tệp» tới khi khe lưu có phần; AC-1, E1, E12, design mục 2 viết theo khuyên |
| P1 | evals | E1 và E11 ngược nhau về đầu Bảng hàng thật; E11 chấm cả trạng thái sửa mà gắn AC-3 | Bản đúng AC-1 làm E11 đỏ và ngược lại | E11 chỉ trang thử; ảnh trạng thái sửa tách thành ui-check gắn AC-5 | fixed: E11 chỉ /proto/ho-so-can; E12 mới gắn AC-5 trên /inventory |
| P1 | contract + evals | «mất mạng» không có vế Then; lỗi dưới đúng ô, tải lại, mức đủ thông tin không bài trình duyệt nào đo | Giao diện xoá chữ hay hiện lỗi chung mà E6 vẫn xanh | Vế Then mất mạng; ca e2e cắt yêu cầu và lỗi một phần; tải lại | fixed: AC-6 thêm vế mất mạng; E6 thêm ca cắt mạng, lỗi phần thuộc tính, tải lại và mức đủ thông tin |
| P1 | contract + evals | Cửa ghi mới để «xung đột phiên bản» ở [CE chưa kiểm chứng]; không bài nào chứng `withCompany` | Lần lưu sau ghi đè lần trước; giao dịch ngoài `withCompany` phạm luật số 1 | Hai ca cơ sở dữ liệu: version cũ, sàn khác | fixed: AC-6 thêm hai vế; Coverage đưa hai giá trị vào trục Lưu; E6 thêm hai ca và hai chiều đỏ |
| P1 | evals | E8 chỉ có chiều đỏ cho T1, T10; T4 là kiểm phủ định không đối chứng | Tám luật xanh rỗng | Mười lần phá, thông điệp ghim; T4 đối chứng dương | fixed: E8 liệt mười thông điệp đỏ và đối chứng dương của T4 |

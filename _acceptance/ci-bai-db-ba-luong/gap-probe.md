---
slug: ci-bai-db-ba-luong
at: 2026-12-23T03:05:03Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

## Findings

Một tác tử mới đọc thiết kế, hợp đồng, phép đo và sổ, không đọc mã. Phát hiện 1 đã đối chiếu với mã của các hồ sơ đã ký.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract + sổ | Không nêu phép đo nào của hồ sơ đã ký đếm mười phần hay mười hai bước | Chủ kho duyệt mà tưởng chỉ đỏ tạm một chỗ | Liệt kê từng phép đo; so tên phần với bộ kiểm đã ký | fixed: bảng «Hồ sơ đã ký chịu ảnh hưởng», AC-3, E3, dòng sổ mới. Vế «bộ kiểm đòi bước bai-db» không có thật: nó chỉ đọc tên phần |
| P1 | evals E8 | So `ci.yml` với bản vá viết sau khi duyệt nên luôn khớp; hai tệp được sửa không ai giữ phạm vi | Bản vá có thêm một dòng lạ, hoặc một khẳng định cũ bị bỏ, mà vẫn xanh | So với danh sách dòng viết trước; đếm expect từng khối | fixed: khối diff ở thiết kế, E8 |
| P1 | evals E6 | Lượt CI đã lưu có thể là lượt của mã khác | Ghép `main` có migration mới rồi vẫn nghiệm thu bằng số cũ | So trọn cây giữa commit của lượt và HEAD | fixed: AC-6, E6 đỏ «stale run» |
| P2 | contract | Thứ tự DT-9, hàng này, NT-D không có trong hợp đồng | Chủ kho ký mà không biết NT-D phải chờ | Nêu thứ tự và các lối khác | fixed: Context, Hỏi-1 trên thẻ |
| P2 | contract + E6 + sổ | Hai ngưỡng 60 và 70 chỏi nhau; bảng số đo thiếu một lượt | Đậu hay rớt theo máy GitHub | Một ngưỡng, là số đã quy đổi | fixed: AC-6, E6, bảng đủ mười lượt, dòng sổ thay |

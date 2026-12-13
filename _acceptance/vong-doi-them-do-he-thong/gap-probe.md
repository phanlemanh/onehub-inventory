---
slug: vong-doi-them-do-he-thong
at: 2026-12-12T09:17:51Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ d-20261212T091235Z-4 ghi căn cứ mục tiêu, nhưng câu trích (chú thích dạng qua_luu trong công cụ) chỉ là tiền lệ, không quyết «cửa lưu = ô sửa của Y»; lối «ô thêm hoặc ô sửa của Y» còn sống | Chủ kho ký tưởng luật do mục tiêu buộc; thực thể sinh ra khi tạo cha không khai được, hàng phải mở lại | Đổi dòng thành câu cho chủ kho, nêu lối khác và giá | human-gate1: dòng d-20261212T091710Z-9 thay -4, thành Hỏi-1 (khuyên: ô thêm hoặc ô sửa); design.md mục 2 và AC-2 viết theo khuyến nghị |
| P0 | design | Dòng d-20261212T091235Z-5 ghi một-lối nhưng lối hẹp (chỉ kiểm khối không màn khi có luu_cua) vẫn sống | Chủ kho duyệt «kiểm mọi khối» như việc buộc; một dãy khai sẵn khối cho thực thể chưa lên màn đỏ make check | Đổi dòng thành câu cho chủ kho nêu giá của lối rộng | human-gate1: dòng d-20261212T091710Z-10 thay -5, thành Hỏi-2 (khuyên: kiểm mọi khối; giá ghi trong dòng và design.md mục 3) |
| P1 | contract, evals | Ca AC-2(b) trỏ ListingEvent đỏ vì không có khối, không đo vế «nút ở màn hiện chính Y» | Bản dựng chỉ xét «nút ở bất kỳ màn nào» vẫn qua mọi ca | Tách (b1) không khối và (b2) nút còn mà màn không hiện Y | fixed: AC-2 và E2 có (b1) ListingEvent, (b2) bỏ FeeItem khỏi hien của company-layer giữ nút; đối chứng chạy trên cùng bản sao trước khi phá |
| P1 | contract | Ô «ô sửa của Y là khong» chỉ ghi «cùng nhánh mã», không ca nào dựng | Bản dựng loại trừ cho khong đi qua xanh | Thêm ca (e) Member ô thêm và sửa thành khong | fixed: AC-2(e) và E2(e) ghim 'FeeScheduleVersion.them: luu_cua Member khong co cua luu tren man nao' |
| P2 | evals | paths của E2, E5 trỏ design/screens.yaml (tệp vẽ ra, không trong git) | Dãy khác đổi design/screens/** sau ký mà lượt soát paths không thấy | Trỏ đúng nguồn trong git | fixed: paths E2, E5 đổi sang design/screens/**; AC-2(b2), (c) nói rõ sửa bản sao design/screens.yaml |

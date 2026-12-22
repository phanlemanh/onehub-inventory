---
slug: nap-tep-trang-dau-qua-dai
at: 2026-12-22T08:34:21Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện context sạch — nap-tep-trang-dau-qua-dai

Người phản biện đọc đúng sáu tệp: design doc, contract, evals, sổ quyết định, bài học hồ sơ trước (claim-scan), ô cơ hội.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals, contract | Hỏi-2 ghi bốn điều phải đổi nhưng đó là bốn nhóm; E5 chỉ đỏ khi dòng khẳng định đổi [vong-doi-bao-cao-nhanh-ca#F1]; bài e2e-db không có đường đỏ | Hạ dữ liệu dựng của bài cũ hay thêm skip mà E5 vẫn xanh; chủ kho ký bốn, thực đổi nhiều hơn | Liệt từng điều; mọi dòng đổi ngoài danh sách là đỏ; ghi mã lượt CI và sha | fixed: đếm từng dòng ra mười hai điều, bảng ở hợp đồng; E5 đỏ với mọi dòng đổi ngoài danh sách, ba chiều đỏ; bài e2e-db đọc từ tệp ghi lượt CI, thiếu là đỏ |
| P1 | evals, contract | Trục kiểu ô khai thước là E1 mà E1 không có ca; ca nặng nhất (chữ khác nhau) không có trong E3 | Trang lưu trữ toàn chữ lọt vào bộ đọc đầy đủ, màn đứng, mọi bài vẫn xanh | Ma trận kiểu ô ở E1; thêm tệp chữ khác nhau dưới trần dòng của Excel ở E3 | fixed: E1 ca (9) mười hai ca; E3 ca (1) thêm tệp 900.000 dòng chữ khác nhau; dòng sổ bỏ quét ghi lại lý do đúng |
| P1 | design, contract, evals | Chữ người dùng thấy chưa viết ra; câu nhiều trang chưa rõ | Câu hai trang gán một con số cho cả hai, bài ghim chính câu sai ấy | Nguyên văn câu một, hai, năm trang trong design doc, E2 so đúng từng chữ | fixed: bảng nguyên văn sáu câu ở design doc; E2 ca (3b), (6) so bằng chữ chép tay |
| P1 | design, contract | Đổi hành vi khi trang quá dài chính là trang có căn chỉ nằm ở mục rủi ro | Tệp có Quỹ hàng 60.000 dòng và Ghi chú 12 dòng: máy mở Ghi chú, người đi tiếp | Một dòng sổ riêng và ca đo | fixed: dòng sổ mới trích luật đã ký ở NT-A; AC-1 nói rõ; E2 ca (3c); nêu trong lời trình thẻ |
| P2 | contract, evals | Hai đơn vị đếm lệch nhau ở mốc 50.000 | Trang đúng 50.000 dòng dưới tiêu đề ghi là hơn 50.000 dòng | Nêu đơn vị; ghim nhãn ở mốc | fixed: định nghĩa ở Context; E1 ca (10) ghim nhãn ở 49.999, 50.000 và 50.001 dòng |

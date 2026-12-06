---
slug: chuan-hoa-he-design-3
at: 2026-12-06T16:00:26Z
verdict: findings
p0: 3
p1: 2
p2: 0
---

# Gap-probe — chuan-hoa-he-design-3

Một tác tử ngữ cảnh mới đọc design.md, contract.md, evals.yaml, decisions.jsonl, chung-minh-man.md và bảng quét lời hứa,
tìm lỗ giữa lời hứa và thứ được đo. Không dò lại sau khi sửa (luật một lượt).

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design (sổ d-20261206T155417Z-14) + contract «Đường đo» | Dòng sổ ghi `mot-loi` cho «đang mở góc nhìn đã lưu thì không ghi lọc vào địa chỉ» trong khi hai lối khác còn sống; «Đường đo» nói «mở lại đường dẫn thì ra đúng bộ lọc» mà không có dòng bỏ có tên cho ca này. | Trưởng nhóm đang ở một góc nhìn đã lưu, gõ «<=5» ở Giá chào, chép địa chỉ gửi đi; người nhận thấy góc nhìn gốc. E7 vẫn xanh; chủ kho duyệt thẻ tưởng mọi bộ lọc đã vào đường dẫn. | Dòng bỏ có tên ở «Đường đo» và Out of scope; E7 e2e-db đo đúng lối đã chọn. | fixed: dòng sổ d-20261206T161048Z-24 thay dòng 14, căn cứ là tiêu chí đã ký AC-2 của hàng 2c (trích nguyên văn) — hai lối kia đều phải viết lại AC-2, AC-4 của 2c; thêm OOS-7 và dòng bỏ có tên ở «Đường đo», dòng `descope` d-20261206T161049Z-25 có `revisit`; thẻ Cổng nêu ở mục Ngoài phạm vi để chủ kho phủ quyết nếu khác ý. |
| P0 | design (sổ d-20261206T155417Z-12) | `kho_dao: false` trong khi `cost_if_wrong` nói đường dẫn đã gửi phải đọc được mãi; không eval nào ghim tên trường trong `filter=`. | Vòng sau đổi tên một trường thì mọi đường dẫn đã gửi rơi vào chip «không áp được», không bài nào đỏ. | E7 đơn vị thêm bảng ghim tên trường, số dòng bằng số cột; đổi tên hay thêm trường là đỏ tới khi được xếp. | fixed: E7 thêm bảng ghim tên trường và bảng «giữ hay rời» cho mọi từ của QUERY_WORD; dòng sổ d-20261206T161049Z-26 thay dòng 12 với `cost_if_wrong` nói đúng giá (thêm một dòng dịch đường dẫn cũ). Phần `kho_dao`: rejected — từ của đường dẫn trong kho này đảo được bằng bảng dịch (`OLD_LINK_WORD`, hàng 1v đã đổi sáu từ và giữ đường dẫn cũ mở đúng); các dòng `status=`, `ho-so=` đã ký trước đều xếp `kho_dao: false`; đường dẫn chưa dịch mở ra lưới kèm chip, không hỏng trang. Ghi ở Notes của hợp đồng để thẻ Cổng nêu. |
| P0 | design (sổ d-20261206T155417Z-10) | Hình của dấu ở tiêu đề (chấm) là gu nhìn nhưng sổ ghi máy quyết; câu trích «Hỏi-6: chấm» là của một dấu khác nghĩa ở hồ sơ khác. | Chấm trong ô (hàng 3h) và chấm ở tiêu đề thành một dấu hai nghĩa; chủ kho thấy lần đầu ở Cổng Bằng chứng và trả về. | Câu chỉ-người với khuyến nghị; E5 giữ nguyên phép đo. | human-gate1: dòng sổ d-20261206T161049Z-27 thay dòng 10 thành câu Hỏi-1 (chỉ chủ kho quyết, dễ đảo) — khuyến nghị phễu lọc nhỏ màu chính, lối khác là chấm; AC-5 và design.md nói «một dấu, hình theo Hỏi-1»; E5 đo sự có mặt, kích thước và chữ cho trình đọc màn hình nên không đổi theo câu trả lời. |
| P1 | contract AC-8, AC-7 + evals E8, E7 + design «Đường dẫn» | Lớp «không áp được» được định nghĩa ba kiểu; ca L2 thật (cột có ở người gửi, không có ở người nhận) không eval nào đo; luật số hỏng do người gõ không nơi nào nói bộ ghi có ghi không. | Bộ đọc so với danh sách cột của cả sản phẩm: người nhận mở đường dẫn có lọc trên cột mình không có, lưới hẹp lại, không chip, E8 vẫn xanh. Gõ «5 tỷ» rồi tải lại: chip «chưa đọc được» biến thành «không áp được». | Ma trận sáu lớp × ba cột, bài đếm đúng sáu dòng; một ca e2e với cột người xem không có; một ca E7 gõ luật hỏng rồi tải lại. | fixed: design «Đường dẫn» có bảng sáu lớp × ba cột; AC-8 và AC-7 viết lại cho khớp; E8 đơn vị đếm đúng sáu dòng và so với bộ cột được đưa vào; E8 e2e thêm ca cột Tầng (chỉ có trên lưới khi `columns=five`); E7 e2e thêm ca luật chưa đọc được sống qua tải lại; dòng sổ d-20261206T161049Z-29 thay dòng 17. Ca «vai thiếu một cột» đo bằng `columns=five` vì trên sàn mẫu cột không đổi theo `role=`. |
| P1 | contract Coverage + evals E7 + design (sổ d-20261206T155417Z-13) | Trục «từ tìm của ⌘K» ghi AC-7 phủ nhưng không eval nào đi từ `unit=`, `building=`, `subdivision=`; design và sổ nói hai câu khác nhau về lúc từ tìm rời địa chỉ. | Mở từ ⌘K ra `?unit=<mã>`, sửa ô Căn: địa chỉ có cả `unit=` lẫn `filter=`, tải lại ra mã cũ; hoặc xoá ô Căn mà `unit=` còn, tải lại ra lại bộ lọc vừa bỏ. | Một câu chung ở design và sổ; hai ca e2e đi từ địa chỉ ⌘K thật; ba từ tìm vào bảng «giữ hay rời». | fixed: một câu ở design, AC-7, Coverage và dòng sổ d-20261206T161049Z-28 (thay dòng 13): từ lần ghi đầu tiên địa chỉ bỏ cả ba từ, mỗi cột đúng một nguồn; E7 e2e thêm hai ca đi từ chính ⌘K, E7 đơn vị thêm ba từ vào bảng «giữ hay rời», chiều đỏ có thông điệp ghim. |

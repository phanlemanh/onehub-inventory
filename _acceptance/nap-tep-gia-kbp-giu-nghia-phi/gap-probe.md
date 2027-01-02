---
slug: nap-tep-gia-kbp-giu-nghia-phi
at: 2027-01-02T01:22:09Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện context sạch — nap-tep-gia-kbp-giu-nghia-phi

Một tác tử đọc hợp đồng, kế hoạch đo, sổ quyết định và luật sản phẩm, trước khi có mã. Tác tử không đọc mã; ba chỗ nó nói không kiểm được đã tra lại trong mã của `914a5cf93`.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract AC-1 | Không nói nạp lại vào căn đã có điều kiện phí khác thì sao. | Người sửa tay thành «Bao phí», nạp lại «Giá KBP» thì bị ghi đè. | Ca nạp lại trong E2. | fixed: tra mã thì căn đang có tin bị tệp bỏ qua, không ghi đè; AC-1 nói rõ. Câu «sàn nạp lại» ở phần ngoài phạm vi sai và đã sửa |
| P1 | evals E1, E2, E6 | Lời hứa «mọi cách» không có bảng ca viết trước; «Về tay có số» không bắt được số sai. | Ghi «Không bao phí» cho cả tệp «Giá BP»: bài vẫn xanh. | `rang/bang-ca.tsv`, 31 ca. | fixed: thêm bảng ca, E2 chạy cả hai tên, E6 so đúng số |
| P1 | contract AC-3 | Kết quả nằm ở cơ sở dữ liệu mà chỉ đo ở hàm. | Chỗ ghi đọc lại tên cột đã bị bỏ. | Ca cột bị bỏ trong E2. | fixed: AC-3 mang thẻ (cross-layer), E2 đo |
| P1 | decisions, Hỏi-1 | Câu hỏi không nói lối khuyên không chữa sàn đã bị đổi tên, và không nêu lợi của lối kia. | Chủ kho chọn mà tưởng hết hẳn cảnh ấy. | Đọc câu hỏi. | fixed: viết lại câu hỏi, nêu cả hai |
| P2 | contract AC-2 | Ô «Phí» có chữ không đọc được thì sao. | Ô ghi «2%», người chấm không biết đúng hay sai. | Ca trong E3. | fixed: máy hỏi như hôm nay; để trống câu hỏi thì theo tên cột giá |

## Đã soát và không thấy lỗi

- Năm tiêu chí đều có bài đo. AC-1 và AC-5 trông như trái nhau khi người nạp bỏ đánh dấu mọi ô; E4 có ca đối chứng cho đúng chỗ ấy.
- Không trái luật sản phẩm nào. Phần chia sẻ cho khách không đọc điều kiện phí.
- Bài nhanh: 3.506 ca của 50 tệp xanh với bản vá nháp, không bài nào phải sửa. Bài Postgres cũ chưa chạy với bản vá; E8 đo ở lượt chấm.

## Soi lại sau khi sửa, 02/01/2027

Một tác tử khác đọc năm chỗ đã sửa cùng mã của `914a5cf93`, chỉ đọc, không chạy bài. Hướng sửa đúng với mã; không có P0. Bốn P1 đều ở phép đo, sửa xong trước lượt chấm:

| Sev | Chỗ | Thiếu gì | Xử lý |
|---|---|---|---|
| P1 | E1, E5 | Người chọn lại cột thì ô có đánh dấu sẵn lại không, không ai đo. | fixed: E1 đo; mặc định đổi ở một chỗ cho mọi đường |
| P1 | E4 | Ca đối chứng «bỏ đánh dấu mọi ô» có thể không gửi lời nào cho cột giá, vì ô ấy nay để trống sẵn. | fixed: bài màn bấm hai lần ô giá, rồi kiểm mọi cột đều gửi lời không đặt tên |
| P1 | E2 | Nạp lại mà không có căn mới thì không ghi gì, bài xanh rỗng. | fixed: ba căn cũ cộng một căn mới, đếm số tin |
| P1 | E4 | Không buộc đi qua cửa API; cửa ấy chép từng khoá nên dễ bỏ mất dấu. | fixed: E4 đi ba cửa thật |
| P2 | bảng ca | Thiếu mẫu nhập nhớ «bỏ», cột ghép vào trường khác, tên riêng lệch tên tệp. | fixed: 31 thành 39 ca |
| P2 | E7 | Đổi `mark.ts` mà ảnh cũ vẫn được mang sang. | fixed: thêm vào `paths` |

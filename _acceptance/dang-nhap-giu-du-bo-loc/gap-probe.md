---
slug: dang-nhap-giu-du-bo-loc
at: 2026-12-09T21:47:05Z
verdict: findings
p0: 0
p1: 2
p2: 3
---

# Phản biện context sạch: dang-nhap-giu-du-bo-loc

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | Ma trận E1 không có hàng ghép tham số lặp với ký tự đặc biệt; ca «ky-tu» của E2 chỉ một giá trị mỗi tham số; AC-3 và AC-5 thiếu nhãn cross-layer; lối đổi chữ Việt cũ không có ca giá trị lặp. | Vòng lặp mới nối giá trị thứ hai mà không mã hoá hoặc mã hoá hai lần; đường dẫn hai nơi có dấu về sai mà mọi bài vẫn xanh. | Thêm hàng lặp × ký tự cho filter và place; ca E2 hai giá trị lặp có dấu và «%»; gắn nhãn. | fixed: ma trận E1 lên 18 hàng (design.md «Ma trận E1»), thêm ca englishQuery hai giá trị lặp; E2 thêm ca «ky-tu-lap», giữ «ky-tu-don» làm đối chứng; AC-3 và AC-5 mang nhãn cross-layer |
| P1 | contract | Ba lối và số dòng đếm ở a0fdf1d4, trong khi page.tsx chỉ sửa sau khi #249 gộp và #249 cũng sửa tệp ấy. | #249 thêm một lối chuyển thứ tư; vòng sửa ba lối, năm bài xanh, lối thứ tư vẫn bỏ giá trị lặp. | Đếm lại sau khi nhánh lấy main, trước S3; khác ba thì quay lại cổng. | fixed: Notes của hợp đồng có «Bước đếm lại trước S3»; hai nhật ký chiều đỏ lấy trên main sau #249 |
| P2 | contract | AC hứa «đúng thứ tự của địa chỉ» nhưng trang nhận tham số đã gom theo tên, mất thứ tự xen kẽ giữa các tên; không hàng nào đi qua bộ viết thật; sổ chưa ghi trang tài liệu Next đã đọc. | Đường dẫn place, filter, place về thành place, place, filter: đúng nghĩa, sai câu chữ; E2 so nguyên chuỗi đỏ giả. | Hứa thứ tự trong cùng tên; so getAll theo tên; thêm hàng xen kẽ và hàng từ bộ viết thật. | fixed: AC-1, AC-2, AC-5 hứa thứ tự trong cùng tên, có đoạn giải thích dưới Criteria; E1 và E2 so getAll theo tên; hàng 16–18 của ma trận. deferred: đọc tài liệu Next về searchParams và redirect là bước đầu của S3, ghi trang đã đọc vào sổ |
| P2 | evals | E3 không ghi bộ lọc mong đợi của từng ảnh; khai AC-2 mà không có ảnh hai nơi; đối chứng chỉ ở 1440. | Dải lọc hiện hai mục nhưng sai mục; người chấm không có gì đối chiếu. | Ghi nhãn mong đợi; thêm đối chứng 360; bỏ AC-2 khỏi covers. | fixed: E3 đọc evidence/bo-loc-mong-doi.txt do chính lượt chụp ghi; thêm ảnh mot-bo-loc-360; covers chỉ còn AC-1 |
| P2 | design | Kế hoạch đo không nói chay.sh tìm gốc kho và hộp cơ sở dữ liệu ra sao. | S4 chấm ở worktree khác; lệnh ghi cứng gốc hay cổng thì E2 đỏ cả lượt [d-20261209T110513Z-44]. | Ghi rõ trong design; chạy thử từ thư mục khác trước S4. | fixed: design.md «Lệnh đo chạy ở đâu cũng được» (chay.sh đã lấy gốc từ vị trí của nó, đọc DB_LANE và DB_PORT từ môi trường). deferred: chạy thử E1, E2 từ thư mục khác gốc kho trước S4 |

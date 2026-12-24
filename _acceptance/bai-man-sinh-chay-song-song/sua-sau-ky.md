# Sửa sau ký: `bai-man-sinh-chay-song-song`

## 24/12 — bàn đo đọc lại được gốc so sánh sau khi hàng vào main

Chỉ `rang/chay.sh` đổi: thêm `-s` vào lệnh tìm lần gộp của hàng. Mã sản phẩm, bài kiểm, tiêu chí, `evals.yaml` và số đo
trong `so-do/` giữ nguyên. Chữ ký 23/12 còn nguyên nghĩa. Luật 44 và luật 49.

`git log --diff-merges=first-parent` tự in cả nội dung khác biệt sau mã commit. Nhánh mã này chỉ chạy khi hàng đã vào
main, nên vòng chấm trước khi gộp không thấy lỗi. Sau khi gộp, E2, E4 và E6 đỏ oan.

**Đã chạy trên main `3806429ea`:** E4 và E6 bản cũ thoát 1, bản sửa thoát 0. E2 mở trình duyệt, chạy ở lượt ghim lại.

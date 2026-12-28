# Review findings: han-phan-e2e-db-120 (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa. Cả ba mục mang từ round 1; round 2 không tìm thêm mục nào.

- **Chú thích trong ci.yml còn ghi hạn 90 phút cho mọi việc của e2e-db, trái với giá trị mới 150**
    Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Người đọc cấu hình kiểm tra tự động có thể tưởng mọi phần vẫn bị dừng ở 90 phút, trong khi các phần chạy song song đã được 150 phút.
    Căn cứ: Chỉ là một câu ghi chú đã cũ, không ảnh hưởng tới máy chạy hay dữ liệu, hợp đồng đã cho phép để nguyên, nên ghi nhận là hạn chế đã biết.
    file: `.github/workflows/ci.yml`
    severity: low
    Đề xuất: known-limits

- **Chú thích trong chính tệp bài kiểm được sửa vẫn ghi «ceiling 90 minutes» cho e2e-db**
    Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Người bảo trì đọc ghi chú của bài kiểm có thể tưởng hạn vẫn là 90 phút cho mọi phần.
    Căn cứ: Chỉ là ghi chú cũ, không đổi kết quả kiểm và không chạm dữ liệu; sửa lúc này phải duyệt lại bản thay đổi đã chốt, nên để hàng sau dọn.
    file: `tests/ci-yml-patch.test.ts`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): chiều đỏ «đổi tệp khác» của E2 không đi qua bước đọc danh sách tệp từ git**
    Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Nếu sau này bước liệt kê tệp đã đổi bị hỏng và trả về rỗng, phép kiểm sẽ không báo, và một tệp đổi ngoài phạm vi có thể lọt qua phép đo này.
    Căn cứ: Lần đo này vẫn đúng và không có dữ liệu nào bị lộ hay mất; lỗ hổng chỉ nằm ở khả năng tự phát hiện hỏng của một phép đo dùng cho riêng hàng này.
    file: `_acceptance/han-phan-e2e-db-120/rang/so-sanh.mjs`
    severity: low
    Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).

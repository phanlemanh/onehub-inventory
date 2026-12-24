# Câu hỏi gửi VNRE — chủ kho gửi, máy không tự liên hệ

Gửi cho người phụ trách tài khoản của anh bên VNRE. Chép phần dưới:

> Chào anh/chị, bên em dùng API danh mục dự án (`GET /v1/projects`) trong phần mềm quản lý hàng cho các sàn môi giới. Em muốn hỏi rõ năm
> điều trước khi đưa lên bản chính thức:
>
> 1. Bên em lưu danh sách dự án (mã, tên, phường, chủ đầu tư, số toà) trong cơ sở dữ liệu của mình và cập nhật định kỳ, có được không?
> 2. Nhân viên các sàn dùng phần mềm chọn dự án từ danh sách ấy, và tên dự án hiện trên trang gửi cho khách mua, khách thuê. Hai việc này
>    có nằm trong điều khoản không? Có phải ghi nguồn VNRE không?
> 3. Mã dự án (`projectId`) có giữ nguyên mãi không? Khi hai dự án bị gộp, đổi tên hay bị bỏ, bên em biết bằng cách nào?
> 4. Bên em chỉ cần danh sách dự án. Anh/chị cấp giúp một khoá chỉ mở lớp danh mục (L0), một khoá cho bản thử và một khoá cho bản chính
>    thức được không?
> 5. Khi hết thoả thuận, bên em có phải xoá danh sách dự án đã lưu không?

## Trả lời thì đổi gì

| Câu | Nếu VNRE nói không |
| --- | --- |
| 1, 5 | không đưa danh sách lên bản chính thức; bản thử xoá dự án VNRE chưa có căn |
| 2 | bản chính thức chờ; nếu phải ghi nguồn thì thêm một hàng cho trang khách |
| 3 | giữ cách xử dự án vắng của hàng này |
| 4 | dùng khoá đang có; lệnh nạp vẫn cảnh báo khoá mở rộng hơn cần |

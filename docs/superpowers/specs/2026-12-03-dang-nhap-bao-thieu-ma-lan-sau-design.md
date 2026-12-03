# Màn đăng nhập: câu «mã thiếu số» không theo sang mã mới — thiết kế

Hồ sơ: `_acceptance/dang-nhap-bao-thieu-ma-lan-sau/`. Nguồn: mục Ngoài-3 của hồ sơ `ap-quyet-dinh-thiet-ke-0312`
(PR #168), chủ kho chọn «mở hợp đồng mới» ở Cổng Bằng chứng ngày 03/12/2026.

## Vấn đề

PR #168 áp luật «nút gửi luôn bấm được, chỉ báo thiếu sau khi bấm»: bấm «Đăng nhập» khi mã chưa đủ 6 số thì dưới ô hiện
câu đỏ «Mã gồm 6 chữ số — bạn gõ đủ 6 số rồi bấm lại.». Màn nhớ lần bấm ấy bằng một cờ, nhưng không bao giờ quên nó.
Người bấm «Gửi mã mới» hoặc «Dùng email khác» rồi xin mã lại thì bước nhập mã mới mở ra với ô trống mà câu đỏ đã hiện
sẵn, gợi ý «Gõ hoặc dán 6 chữ số trong thư.» bị thay, ô bị đánh dấu sai. Đăng nhập vẫn được, không mất dữ liệu.

## Cách sửa

Lần bấm thiếu thuộc về một bước nhập mã. Có mã mới là có bước nhập mã mới, nên màn quên lần bấm ở hai chỗ:

- gửi mã thành công (cả lần gửi đầu, «Gửi mã mới», và gửi lại sau khi đổi email);
- quay về bước email («Dùng email khác», và nút cùng tên ở màn «chưa thuộc sàn»).

Gửi mã mới mà lỗi (máy chủ lỗi, quá số lần) thì người vẫn ở bước cũ với các số đã gõ: câu đỏ vẫn đúng nên giữ.

Chỉ đổi `src/app/login/login-form.tsx`; không đụng `src/modules/identity/`.

## Đặc tả UX

Không thêm màn, trạng thái hay chữ mới. Bảng trạng thái của bước nhập mã, phần việc này chạm:

| Trạng thái                                        | Dưới ô mã                                    | Ô mã                      |
| ------------------------------------------------- | -------------------------------------------- | ------------------------- |
| Vừa mở (lần đầu, sau «Gửi mã mới», sau đổi email) | gợi ý «Gõ hoặc dán 6 chữ số trong thư.»      | trống, không đánh dấu sai |
| Bấm với mã thiếu                                  | câu đỏ «Mã gồm 6 chữ số…», tiêu điểm vào ô   | đánh dấu sai              |
| «Gửi mã mới» lỗi                                  | giữ câu đỏ nếu đang có, thêm báo lỗi máy chủ | giữ số đã gõ              |

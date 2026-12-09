# Khuôn dữ liệu với hệ ngoài

Thư mục này giữ khuôn máy đọc được của dữ liệu đi qua một Thoả thuận (`Agreement`) giữa OneHub Inventory và một hệ
khác. Khuôn là JSON Schema bản 2020-12. Hệ bên kia ghim số phiên bản của khuôn và tự kiểm dữ liệu của mình trước khi
gửi; bên nhận từ chối cả lô khi lô không khớp khuôn.

Căn cứ: [quyết định 0065](../../wiki/decisions/0065-noi-invest-hai-chieu.md).

| Khuôn                                                            | Loại Thoả thuận        | Chiều                                        | Ví dụ                                                     |
| ---------------------------------------------------------------- | ---------------------- | -------------------------------------------- | --------------------------------------------------------- |
| [`catalog-source/v1`](catalog-source/v1.schema.json)             | `catalog_source`       | Nguồn danh mục đẩy vào Inventory             | [`v1.example.json`](catalog-source/v1.example.json)       |
| [`catalog-confirmation/v1`](catalog-confirmation/v1.schema.json) | `catalog_confirmation` | Nguồn danh mục kéo từ hộp thư đi của một sàn | [`v1.example.json`](catalog-confirmation/v1.example.json) |

## Luật chung

- Khuôn chưa có mã nào đọc. Cửa nhận, hộp thư đi và phép kiểm khuôn trong `make check` là việc của các hàng sau, nêu ở
  quyết định 0065.
- Mọi đối tượng đóng kín (`additionalProperties: false`). Một trường không có trong khuôn thì không có đường đi: giá,
  trạng thái hàng, chủ nhà, số điện thoại, tên sàn, tên người và chữ tự do không vào được khuôn nào ở đây.
- Tên trường theo RESO Data Dictionary 2.1 khi RESO có khái niệm ấy. Hướng nhà và loại nhà đi bằng giá trị tra của
  RESO (`Southeast`, `Condominium`); mỗi bên tự đổi sang cách mình lưu.
- Khoá toà, trục và căn (`bld_`, `stk_`, `unt_`) do nguồn danh mục đúc. Inventory không đúc khoá của danh mục chung.
- Giá trị không biết thì vắng mặt, không gửi `null`.

## Đổi khuôn

- Thêm một trường không bắt buộc, hay thêm một giá trị vào một danh sách, là đổi trong cùng phiên bản và phải có trong
  mô tả của PR.
- Bỏ trường, đổi nghĩa, hay thêm trường bắt buộc là phiên bản mới: tệp `v2.schema.json` cạnh tệp cũ. Tệp `v1` đã gộp
  thì không sửa nghĩa nữa, và còn hiệu lực tới khi mọi Thoả thuận ghim nó đã chuyển.
- Thêm một lớp dữ liệu mới vào khuôn (số thị trường, hàng công khai đã khớp, bất cứ thứ gì về một người) cần một trang
  quyết định, không chỉ một PR.

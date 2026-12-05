# Thiết kế — Cửa ghi theo cột trong bảng quyền (hàng 9f)

Hàng 9f của lộ trình, đứng trên 3h (tin rao giữ giá trị riêng) và 9a (bảng quyền theo vai). Không có màn.

## Vấn đề

Bảng quyền (`ontology/actions.yaml`, hàng 9a) khai cửa cơ sở dữ liệu theo cả bảng: `table <bảng> <quyền>`. Bài quét
`quyen-csdl-ngoai-bang` hỏi Postgres «vai API có quyền gì trên cả bảng» (`has_table_privilege`). Quyền cấp theo cột
(`grant update (cột) on bảng`) không hiện ở câu hỏi ấy, nên bài quét không thấy nó và bảng quyền không khai nó.

Kho hôm nay có ba quyền theo cột, cả ba vô hình với bài quét:

| Quyền | Migration | Dùng cho |
|---|---|---|
| `update (upi)` trên `listing_units` | 020 (hàng 3h) | «Gắn sang căn khác» — đổi căn mà tin trỏ tới |
| `update (open)` trên `listing_units` | 013 (hàng 10) | trigger `listing_open_sync` giữ cột «đang mở» theo trạng thái tin, chạy bằng quyền người gọi |
| `update (open)` trên `listing_pending_units` | 015 (hàng 11) | cùng trigger, cho liên kết căn chờ khớp |

Cả ba đều đã có luật thu hẹp theo `updateListing` (013, 015), nên vai không có quyền hôm nay vẫn bị chặn đúng. Cái thiếu
là bảng không khai, bài kiểm không đo, và một quyền theo cột mới mở thêm thì không bài nào đỏ.

## Cách làm

1. **Khuôn cửa theo cột.** Cửa cơ sở dữ liệu nhận thêm dạng `table <bảng> <select|insert|update> (<cột>)` — một cột mỗi
   cửa. Một cột mỗi cửa để bài quét nêu đúng tên cột thừa, và để hai cột của cùng bảng thuộc được hai thao tác khác nhau.
   Postgres chỉ cấp theo cột cho select, insert, update (và references, kho không dùng), nên `delete (<cột>)` là sai khuôn.
   Kiểm khuôn của `make ontology` (`tools/ontology_actions.py`) nhận khuôn mới và đỏ với khuôn sai.
2. **Khai ba cửa dưới `updateListing`.** Cả ba cột chỉ ghi được khi luật thu hẹp theo `updateListing` cho qua, nên ô của
   chúng là ô của `updateListing`: Đầu chủ, Đầu khách, Trưởng nhóm toàn sàn; Quản trị sàn không. Không thêm thao tác,
   không đổi ô nào, không cần migration (bản chép `app.permissions` theo thao tác, không theo cửa).
3. **Bài quét thấy quyền theo cột.** `apiRolePrivileges` thêm các cột mà vai API có quyền theo cột trong khi không có quyền
   ấy trên cả bảng (có quyền cả bảng thì mọi cột đã nằm trong cửa của cả bảng). Cửa khai mà không có thật vẫn đỏ như cũ.
4. **Đo vai × cửa cột.** `csdl-theo-bang` đo từng cửa cột với bốn vai và người X: đổi `upi` sang một căn khác của danh mục,
   đặt lại `open` bằng chính nó. Ô của bảng tăng 3 cửa × 4 vai = 12, từ 232 lên 244.
5. **Sàn khác không ghi được (SP-1).** Người chỉ thuộc sàn B, phiên ở sàn B, đổi căn của một tin sàn A dưới vai API: không
   dòng nào đổi. Qua API, lệnh «Gắn sang căn khác» theo đúng ô của `updateListing`: Quản trị sàn nhận `403` và căn không đổi.

PR #181 (VP10-4) đổi một lần lưu hồ sơ căn thành chỉ gửi các ô đã đổi (giá, năm thuộc tính, chi tiết — đều trên `listings`,
cửa `table listings update`); «Gắn sang căn khác» vẫn là một thay đổi riêng (`field: "unit"`) ghi `listing_units.upi`. Luật
của hàng này khớp cả trước lẫn sau #181.

## Không làm

- Luật khoá và phiên bản của việc đổi căn vẫn chỉ ở mã ứng dụng (Ngoài-4 của 3h, chủ kho đã chọn «ghi Known limits»).
- Người có `updateListing` gọi thẳng dưới vai API đặt được `open` khác trạng thái tin (cột trigger giữ). Có từ hàng 10;
  sửa cần đổi trigger sang hàm vượt luật theo dòng, trái luật «không thêm hàm vượt luật» của 9a. Hỏi-1.
- Cửa API mới, màn «Vai nào làm được gì» (hàng 19a), quyền theo cột cho vai khác vai API.

## Luật sản phẩm

SP-1: hàng này chỉ thêm khai báo và phép đo; không thêm quyền, không đổi luật theo dòng, không hàm mới. Ca sàn khác ở bước 5.

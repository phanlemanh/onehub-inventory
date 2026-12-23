---
type: decision
title: Zalo của sàn do một dịch vụ riêng giữ, và dịch vụ ấy chỉ chạm hai bảng qua hai hàm đặc quyền
links:
  [
    wiki/entities/messaging-channel.md,
    ontology/entities/MessagingChannel.yaml,
    db/migrations/064_zalo_cua_san.sql,
    services/zalo/README.md,
  ]
sources:
  [
    "_acceptance/noi-zalo-cua-san/design.md",
    "_acceptance/noi-zalo-cua-san/decisions.jsonl (d-20261222T032140Z-29, d-20261222T033802Z-30, d-20261222T033802Z-31, d-20261222T034708Z-34)",
    "user, 2026-12-22 («Cổng Đáng: làm · duyệt, nhận cả năm khuyến nghị»; «Kế hoạch: duyệt»)",
  ]
---

# 0093 Zalo của sàn do một dịch vụ riêng giữ, và dịch vụ ấy chỉ chạm hai bảng qua hai hàm đặc quyền

## Status

Accepted, 2026-12-22. Chủ kho duyệt Cổng Phạm vi và kế hoạch của hàng ZL-1 (`noi-zalo-cua-san`) cùng ngày.

## Context

Kết nối Zalo của một sàn phải mở suốt ngày. Ứng dụng web chỉ chạy trong lúc trả lời một lời gọi, nên không giữ được kết nối
ấy. Cần một tiến trình riêng, và tiến trình ấy không phải người của sàn nào. Luật của kho nói mọi truy vấn đi qua một cửa,
`withCompany`, dưới một vai không sở hữu bảng, và chỉ mô-đun `identity` được miễn. Với một lời gọi không có người và
không có sàn, luật theo dòng trả về không dòng nào, nên dịch vụ không đọc được việc của mình.

## Decision

- **Dịch vụ `services/zalo` giữ kết nối và chìa phiên.** Chìa phiên nằm trong một tệp mã hoá cho mỗi sàn ở máy đặt dịch vụ.
  Chìa không đi qua sản phẩm, không vào cơ sở dữ liệu, không vào nhật ký. Dịch vụ hỏi sản phẩm mỗi 5 giây; sản phẩm không gọi
  ngược lại, nên máy đặt dịch vụ không phải mở cổng nào ra ngoài.
- **Đây là ngoại lệ thứ hai của luật «mọi truy vấn của sàn đi dưới luật theo dòng»;** ngoại lệ thứ nhất là mô-đun `identity`.
  Nó gồm đúng hai hàm, `app.messaging_service_report` và `app.messaging_service_work`, chạy bằng vai mới `quy_hang_messaging`.
  Vai ấy không đăng nhập được, vượt luật theo dòng, và chỉ có quyền **đọc và sửa** đúng hai bảng `messaging_channels` và
  `messaging_channel_codes`: không thêm, không xoá, không đọc được sàn, liên hệ hay thành viên.
- **Lời gọi hai hàm vẫn đi qua `withCompany`,** không có người và không có sàn, như lúc đăng nhập. Phiên có người hay có sàn mà
  gọi thì hai hàm từ chối.
- **Sàn lấy từ dòng của kênh, không từ lời dịch vụ.** Báo cáo ghi mã sàn khác thì mã ấy bị bỏ qua.
- **Cửa `POST /api/v1/messaging/service` mở bằng một khoá,** so theo thời gian cố định. Sản phẩm chưa đặt khoá, hay khoá ngắn
  hơn 32 ký tự, thì cửa luôn từ chối. Cửa này không nằm trong ô nào của bảng quyền; nó là loại thứ ba của danh sách miễn.
- **Một lúc một bản dịch vụ giữ một kênh,** theo lần thuê 90 giây; bản mất đường tới sản phẩm tự đóng sau 75 giây. Chỉ bản đang
  giữ tệp chìa của đúng lần nối ấy, hoặc chính bản đã đăng nhập, mới được mở lại kết nối. Bản khác đứng chờ và không làm kênh
  thành «Hết phiên».
- **Mỗi số một chủ, một nơi giữ.** Số của sàn chỉ do dịch vụ này giữ; không chương trình nào khác, kể cả máy thu của VNRE, mở
  cùng số.
- Khái niệm `MessagingChannel` và mô-đun `messaging` giữ nó. Mô-đun chỉ phụ thuộc `identity`.
- Trong lúc thử nghiệm, dịch vụ đặt ở Mac mini của chủ kho. Khi có nhiều sàn thì chuyển máy chủ về Việt Nam.

## Consequences

- Thêm hàm đặc quyền cho dịch vụ, hay cho `quy_hang_messaging` chạm bảng thứ ba, là mở SP-1 thêm một lần: phải có lời chủ kho.
  Danh sách ở ca 19 của `db/tests/cach-ly.sql` và bài ma trận quyền ở `tests/db/zalo-cua-san.db.test.ts` giữ điều này.
- Mỗi lượt hỏi việc khoá mọi dòng kênh trong vài mili giây. Vài chục sàn thì không ai thấy; hàng nghìn sàn thì phải chia.
- Mất tệp chìa (hỏng đĩa, đổi máy) thì Quản trị sàn phải quét lại. Kho không giữ bản sao nào của chìa.
- Lộ khoá của dịch vụ thì người ngoài báo sai được trạng thái và xem được ảnh mã đang mở của mọi sàn, nhưng không đọc được chìa
  phiên, tin hay dữ liệu nào khác. Đổi khoá ở hai bên là đóng được.
- Đây là cách nối không chính thức; Zalo có thể hạn chế số của sàn. Màn nói điều ấy trước khi nối.

## Alternatives

- **Giữ kết nối trong ứng dụng web.** Không có tiến trình nào sống đủ lâu. Bỏ.
- **Cho dịch vụ một luật theo dòng viết riêng cho vai của nó.** Bộ kiểm cách ly từ chối mọi luật viết cho một vai, và một vai
  đọc thẳng bảng thì mỗi câu lệnh mới của dịch vụ là một lần phải soi lại. Hai hàm hẹp thì soi một lần. Bỏ.
- **Để dịch vụ lần lượt vào từng sàn như một người của sàn.** Phải bịa ra một người có quyền Quản trị ở mọi sàn. Bỏ.
- **Giữ chìa phiên trong cơ sở dữ liệu, có mã hoá.** Một bản sao lưu lộ ra thì chìa của mọi sàn cùng nằm trong đó. Bỏ.
- **Chỉ dùng tài khoản chính thức (Zalo OA).** Là số khác, khách của sàn đang nhắn vào số thường. Để sau.

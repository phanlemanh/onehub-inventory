# Gói đợt macbook

Đợt Điều phối – Thợ chạy trên MacBook Pro, song song với đợt của Mac Studio. Mac Studio giữ các việc chạm module Bảng
hàng (`src/modules/listings/**`) và cơ sở dữ liệu; đợt này giữ các việc ngoài vùng ấy. Chủ kho duyệt hàng, Cổng Đáng
của từng hàng và quyền tự merge ở thẻ khởi tạo của `/dispatch:open macbook`, không phải ở đây.

Hai máy chỉ gặp nhau qua GitHub: PR nháp cho tệp đang chạm, một bảng trạng thái mỗi máy, phiếu hỏi cho xung đột.
Luật đầy đủ ở `LUAT-rieng.md`, luật 17–24.

## Điều kiện trước khi mở

1. Gói này đã vào `main` trên GitHub.
2. MacBook Pro đã có bản sao kho, `make setup`, Docker đang chạy, trình duyệt Playwright đã cài, và khoá ReUI trong Keychain.
3. MacBook Pro đăng nhập một tài khoản Claude khác với tài khoản Mac Studio đang dùng cho đợt của nó.
4. Hai issue «Bảng máy: MacBook Pro» và «Bảng máy: Mac Studio» và ba nhãn `hoi:mac-studio`, `hoi:macbook`, `can-chu-kho` đã có trên kho.
5. Mở từ một phiên mới ở checkout chính trên MacBook Pro, để nạp gói `dispatch`.

## Dãy

| Dãy                     | Hàng lúc mở | Hàng thêm sau (luật 22) | Vì sao chung dãy                                   |
| ----------------------- | ----------- | ----------------------- | -------------------------------------------------- |
| I · cài đặt và quản trị | IA-1 → IA-2 | 19a, 1x                 | Cùng chạm mục cài đặt và màn quản trị của sàn      |
| V · vận hành và luật    | 22a → V-2   | —                       | Công cụ đưa bản, sổ tay, luật chấm; không chạm màn |
| P · gửi cho khách       | —           | 16 → 17 → 13a → 18 → 20 | Chuỗi gửi link, trang khách và liên hệ             |

Lúc mở, thẻ khởi tạo sẽ in bảy dòng «hàng … của lộ trình chưa có phần thi công (dãy) trong gói — bỏ qua», cho bảy hàng ở
cột «thêm sau». Đó là đúng ý: các hàng ấy chờ việc của Mac Studio gộp, và được thêm từng hàng theo luật 22. Dãy P không có
hàng lúc mở nên không có chip cho tới khi hàng `16` được thêm.

Mỗi hàng khai vùng riêng (`ranh_gioi`) trong `hang-viec.json`, theo luật 25. Bộ phát lịch giữ một hàng khi vùng riêng của
nó trùng tệp của một PR đang mở; hàng `22a` vì thế chờ PR của hàng `15` gộp, không cần ai làm gì. IA-1 chỉ chạm các tệp
`layer-*` trong `src/modules/company-config/ui/`, không chạm các tệp `fee-*` của hàng `19b`.

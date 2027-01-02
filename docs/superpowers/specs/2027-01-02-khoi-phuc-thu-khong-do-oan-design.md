# Khôi phục thử không đỏ oan — thiết kế

Hồ sơ: `_acceptance/khoi-phuc-thu-khong-do-oan/`. Hàng V-4 của lộ trình: «Chạy sao lưu rồi thử khôi phục thì biết ngay bản
sao có dùng được không».

## Vấn đề

Người vận hành làm đúng sổ ([khoi-phuc.md](../../van-hanh/khoi-phuc.md)) thì tệp sao lưu lành vẫn báo đỏ. Một màu đỏ không
nói được «tệp hỏng» hay «lệnh hỏng», nên lúc có sự cố không ai dựa vào nó được. Sổ ghi các lần thử khôi phục hiện còn trống.

## Ba nguyên nhân và cách gỡ

| Nguyên nhân                                                   | Cách gỡ                                                                                                                 | Vì sao không làm cách khác                                                                                                                       |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tệp theo lược đồ có mục tạo `public`, cơ sở nháp đã có sẵn nó | Khi tệp mang mục ấy, bỏ `public` **trống** của cơ sở nháp trước khi khôi phục. Có vật bên trong thì dừng, gọi tên lý do | Bỏ kèm mọi thứ bên trong thì che một cơ sở nháp không sạch. Giữ `public` sẵn có và bỏ qua mục ấy trong tệp cũng làm được: câu hỏi ở Cổng Phạm vi |
| `quy_hang_identity` cần quyền tạo trong lược đồ chứa hàm      | Cho mượn quyền ấy trên cơ sở nháp lúc khôi phục, thu lại ngay sau đó, đúng lối các migration đang làm                   | Khôi phục không kèm chủ thì bản khôi phục khác nguồn, bộ kiểm cách ly chấm nhầm vật                                                              |
| Tệp mang quyền mặc định của `supabase_admin` trên `public`    | Đọc mục lục của tệp, bỏ qua đúng các mục «quyền mặc định» của vai mà vai chủ không đổi được, và in tên vai đã bỏ qua    | Bỏ mọi quyền thì bản khôi phục mất luôn quyền của ta                                                                                             |

Căn cứ của nguyên nhân thứ ba: trang của Supabase
[Can't change the default privileges of supabase_admin in the public schema](https://supabase.com/docs/guides/troubleshooting/cant-change-the-default-privileges-of-supabase_admin-in-the-public-schema)
và mục Consequences của `wiki/decisions/0044-thu-quyen-vai-khoa-cong-khai.md`. Chưa dựng lại trên máy; việc đầu tiên sau khi duyệt là dựng lại nó trên Postgres riêng và thấy đỏ trước khi sửa. Không đỏ thì bỏ
phần ấy và trình lại phạm vi.

Hai ràng buộc cho kế hoạch:

- Công cụ có khi chạy trong container, nơi không thấy tệp của máy. Cách bỏ qua một mục của tệp sao lưu vì thế không được dựa
  vào một tệp danh sách trên máy.
- `public` tạo lại từ tệp không có sẵn quyền dùng cho mọi vai. Ở mọi nguồn của ta điều đó đúng ý: migration 014 đã thu quyền
  ấy. Phép so của AC-4 tính cả quyền cấp chung, nên lệch là đỏ.

## Mật khẩu

Yêu cầu: cả ba lệnh tách mật khẩu khỏi địa chỉ ở một tệp chung, đưa nó qua biến môi trường của đúng tiến trình công cụ; với
container thì chỉ đưa **tên** biến. Địa chỉ không tách chắc được, hay mật khẩu nằm ở chỗ khác, thì dừng trước khi gọi công cụ
nào. Không dùng tệp mật khẩu của Postgres: nó ghi mật khẩu ra đĩa.

## Đã có và còn thiếu

Mã của hai nguyên nhân đầu và phần mật khẩu đã viết ở Mac Studio, đẩy sau khi hợp đồng được duyệt. Còn thiếu: nguyên nhân thứ
ba, mật khẩu ngoài phần `người dùng:mật khẩu@` (chưa biết mã ở Studio đã xét chưa), và các ca, phép phá đi kèm; số ca ghim
trong `rang/pha-bai.mjs` sửa theo lúc ấy.

## Giới hạn

- Phép đo chạy trên Postgres riêng bản 16; bản thử chạy bản 17 của Supabase. Chỉ lần diễn tập trên bản thử mới chứng lệnh
  xanh ở đó. Lần ấy cần mật khẩu nên chủ kho gõ lệnh.
- Lệnh so số bảng và số dòng, không so nội dung từng dòng.
- Người quản trị máy vẫn đọc được biến môi trường của tiến trình.
